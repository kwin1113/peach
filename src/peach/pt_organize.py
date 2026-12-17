"""PT 入库整理。计划只冻结已授权的映射与远端文件清单，路径从不由浏览器提供。"""
from __future__ import annotations

from datetime import UTC, datetime, timedelta
import json
import ntpath
import threading
from pathlib import Path, PureWindowsPath
import re
import unicodedata

from . import media_identity, pt_ingest, pt_staging, pt_submission, pt_task_actions, settings_file
from .file_identity import fingerprint
from .pt_capacity import BUDGETER
from .pt_sites.base import utc_now_text
from .pt_types import ACTION_DENIED, INVALID_INPUT, NOT_FOUND, TARGET_BUSY, OperationState, V1Error
from . import pt_organize_catalog as catalog, pt_organize_files as files, pt_receipts

APPLY = 'pt.organization.apply'
_WORKER = threading.Lock()


def plan(conn, plan_id):
    """取回计划和私有检查点，公开响应必须再按白名单投影。"""
    row = conn.execute('SELECT * FROM pt_organization_plan WHERE id=?', (plan_id,)).fetchone()
    if not row:
        raise V1Error(NOT_FOUND, status_code=404)
    return row, json.loads(row['items_json'])


def authorize(conn, task_id, mapping_id, strategy):
    """新映射限相同下载实例、保存目录、源根和目标库，代次与写探测必须有效。"""
    task = pt_task_actions.task_row(conn, task_id)
    if (not pt_task_actions.online(task) or task['ownership'] != 'peach_managed'
            or task['download_state'] != 'completed' or task_id in pt_task_actions.busy_ids(conn)):
        raise V1Error(ACTION_DENIED, status_code=403)
    mapping = pt_submission.mapping_for(conn, task['downloader_id'], mapping_id)
    old = conn.execute("SELECT m.* FROM pt_download_intent i JOIN pt_path_mapping m ON i.mapping_id=m.id "
                       "WHERE i.client_task_id=? AND i.submission_state='submitted'", (task_id,)).fetchone()
    if not old or any(old[k] != mapping[k] for k in ('source_root_id', 'remote_root', 'library_root_id')):
        raise V1Error('MAPPING_STALE', status_code=409)
    probe = json.loads(mapping['probe_result_json'] or '{}')
    passed = {item['name'] for item in probe.get('checks', []) if item['state'] == 'ok'}
    if strategy != 'index_in_place':
        required = {'hardlink', 'ownership'} if strategy == 'hardlink' else {'write'}
        if mapping['mode'] != strategy or not required <= passed:
            raise V1Error(ACTION_DENIED, status_code=403)
    return task, mapping


def _safe(value):
    """模板值只允许一个可移植的文件名组件，禁止点段、设备名和静默截断。"""
    value = unicodedata.normalize('NFC', value)
    if (not re.fullmatch(r'[\w.-]+', value) or value.startswith('.') or value.endswith('.')
            or ntpath.isreserved(value) or len(value.encode()) > 255):
        raise V1Error(INVALID_INPUT, status_code=422)
    return value


def _root(state, mapping, spec):
    """每次从当前媒体库配置解析真实路径，核对根归属和挂载状态。"""
    _, stored = media_identity.catalog(settings_file.active())
    library = stored.get(mapping['library_root_id'])
    if not library or library['library_id'] != spec['library_id']:
        raise V1Error('MAPPING_STALE', status_code=409)
    source = pt_staging.REGISTRY.source_root(mapping['source_root_id'])
    target = Path(library.get('mount') or '')
    if not target.is_absolute() or target.resolve(strict=True) != target or not target.is_dir():
        raise V1Error('MAPPING_STALE', status_code=409)
    if target.is_relative_to(source) or source.is_relative_to(target):
        raise V1Error('MAPPING_STALE', status_code=409)
    for path in (source, target):
        state.mount_reachability.require_mount_writable(path)
    return dict(source=str(source), target=str(target), declared=library['root'], location=library['location'],
                roots=[[p.stat().st_dev, p.stat().st_ino] for p in (source, target)])


def _snapshot(state, task):
    """读取真实下载器的完整清单。仅接受与原始 T3 清单、目录、添加时间全部一致的任务。"""
    client = state.pt.adapters.client(task['downloader_id'], generation=task['downloader_generation'])
    snap = client.inspect(task['info_hash'])
    spec, files = pt_ingest.binding(state.database, task['id'])
    if (not spec or not snap or snap.info_hash != task['info_hash'] or snap.hash_version != task['hash_version']
            or snap.download_state != 'completed' or snap.error_kind or snap.raw_state == 'moving'
            or not pt_ingest.consistent(spec, files, snap)):
        raise V1Error('SOURCE_CHANGED', status_code=409)
    return spec, files, snap


def _item(ctx, row, native, remote_index, kind, target, asset_id):
    """有明确原地登记证据的项目才可派生；同时保存账本路径和本机路径。"""
    target = row['source_rel_path'] if ctx['strategy'] == 'index_in_place' else target
    return dict(file_index=row['file_index'], remote_index=remote_index, file_id=row['id'], kind=kind,
                asset_id=asset_id, source_rel_path=row['source_rel_path'], source_path=str(native.path),
                source_ledger=native.ledger_path, source_id=fingerprint(native.info),
                size_bytes=native.info.st_size, target_rel_path=target,
                target_abs_path=str(Path(ctx['target']) / target) if ctx['strategy'] != 'index_in_place'
                else str(native.path), target_ledger=str(PureWindowsPath(ctx['declared']) / target)
                if ctx['strategy'] != 'index_in_place' else native.ledger_path,
                created_here=False, state='planned')


def _videos(ctx, spec, rows, sources, selected):
    """按真实远端索引选片，多卷必须整组确认，不能将样片或填充文件充当正片。"""
    code = _safe(spec['code_key'])
    indices = json.loads(spec['budget_json'])['remote_indices']
    mains = [r for r in rows if r['is_main'] and r['asset_id']]
    if not mains or any(r['id'] not in sources for r in mains):
        raise V1Error('SOURCE_CHANGED', status_code=409)
    chosen = {indices[str(r['file_index'])] for r in mains}
    if selected is not None and (not chosen <= set(selected) or not set(selected) <= set(indices.values())):
        raise V1Error(INVALID_INPUT, status_code=422)
    result = []
    for row in mains:
        native = sources[row['id']]
        marker = pt_ingest.catalog_rules.part_marker(native.path.name)
        part = f'.CD{int(marker)}' if marker and marker.isdecimal() else ''
        name = _safe(code + part + native.path.suffix)
        result.append(_item(ctx, row, native, indices[str(row['file_index'])], 'video',
                            f'{code}/{name}', row['asset_id']))
    return result


def _companions(conn, ctx, rows, sources, videos, indices):
    """只使用原地已配对的字幕，按对应分卷重命名，避免同编号不同卷串轨。"""
    paired = {v['asset_id']: v for v in videos}
    result = []
    for row in rows:
        source = sources.get(row['id'])
        if not source or row['asset_id']:
            continue
        sub = conn.execute("SELECT asset_id FROM asset_subtitle WHERE path=? AND location='pt_staging'",
                           (source.ledger_path,)).fetchone()
        if not sub or sub['asset_id'] not in paired:
            continue
        video = paired[sub['asset_id']]
        stem = Path(video['source_rel_path']).stem
        name = source.path.name
        suffix = name[len(stem):] if name.casefold().startswith(stem.casefold()+'.') else source.path.suffix
        target = Path(video['target_rel_path'])
        rel = target.with_name(_safe(target.stem + suffix)).as_posix()
        result.append(_item(ctx, row, source, indices[str(row['file_index'])], 'subtitle', rel, sub['asset_id']))
    return result


def preview(state, task_id, mapping_id, strategy, selected, template_revision):
    """冻结十分钟预览；只读核验目录和客户端，不创建派生目录项。"""
    if not getattr(state, 'pt', None) or state.pt.paused():
        raise V1Error(ACTION_DENIED, status_code=403)
    with state.database.read_connection() as conn:
        task, mapping = authorize(conn, task_id, mapping_id, strategy)
    spec, rows, snap = _snapshot(state, task)
    ctx = _root(state, mapping, spec)
    ctx.update(strategy=strategy, template_revision=template_revision, task_revision=task['revision'],
               generation=task['downloader_generation'], task_generation=task['task_generation'],
               expires_at=utc_now_text(datetime.now(UTC) + timedelta(minutes=10)), conflicts=[])
    # 原地资产已经经两轮间隔五秒的完成观测，再用本轮实际文件状态核对。
    sources = {item.file_id: item for item in pt_ingest.inspect_sources(pt_staging.REGISTRY, spec, rows, snap)}
    videos = _videos(ctx, spec, rows, sources, selected)
    with state.database.read_connection() as conn:
        ctx['items'] = videos + _companions(conn, ctx, rows, sources, videos,
                                             json.loads(spec['budget_json'])['remote_indices'])
    ctx['required_bytes'] = sum(i['size_bytes'] for i in ctx['items']) if strategy == 'copy' else 0
    BUDGETER.require(ctx['target'], ctx['required_bytes'])
    now = utc_now_text()
    with state.database.write_transaction(notify=False) as conn:
        conn.execute('BEGIN IMMEDIATE')
        current, _ = authorize(conn, task_id, mapping_id, strategy)
        if current['revision'] != task['revision']:
            raise V1Error(TARGET_BUSY, status_code=409)
        key = conn.execute("INSERT INTO pt_organization_plan(client_task_id,mapping_id,strategy,"
                           "organization_state,items_json,created_at,updated_at) VALUES(?,?,?,'planned',?,?,?)",
                           (task_id, mapping_id, strategy, json.dumps(ctx), now, now)).lastrowid
        return plan(conn, key)


def save(conn, plan_id, ctx, status):
    """按文件落盘检查点；只有当前执行器能推进已受理计划。"""
    conn.execute("UPDATE pt_organization_plan SET organization_state=?,items_json=?,conflict_count=?,"
                 "revision=revision+1,updated_at=? WHERE id=?",
                 (status, json.dumps(ctx), len(ctx['conflicts']), utc_now_text(), plan_id))


def _validate(state, row, ctx):
    """恢复与提交前都要回读实例和实际清单，不凭旧的完成快照直接切换。"""
    with state.database.read_connection() as conn:
        task, mapping = authorize(conn, row['client_task_id'], row['mapping_id'], row['strategy'])
    spec, _, snap = _snapshot(state, task)
    current = _root(state, mapping, spec)
    if any(ctx[key] != value for key, value in current.items()) or state.pt.paused():
        raise V1Error('MAPPING_STALE', status_code=409)
    complete = {f.index for f in snap.files if f.selected and f.completed == f.size}
    if any(i['remote_index'] not in complete for i in ctx['items']):
        raise V1Error('SOURCE_CHANGED', status_code=409)


def _apply(state, row, ctx, checkpoint):
    """登记写入、逐文件证明与最终短事务之间不持有账本写锁。"""
    _validate(state, row, ctx)
    for item in ctx['items']:
        if state.pt.paused():
            raise V1Error(ACTION_DENIED, status_code=403)
        if item['state'] != 'verified':
            files.publish(ctx, item)
            checkpoint('writing')
    checkpoint('verified')
    _validate(state, row, ctx)
    stats = {}
    for item in ctx['items']:
        files.verify(ctx, item, source=True)
        stats[item['file_id']] = files.verify(ctx, item)
    with state.database.write_transaction() as conn:
        conn.execute('BEGIN IMMEDIATE')
        authorize(conn, row['client_task_id'], row['mapping_id'], row['strategy'])
        catalog.switch(conn, ctx, stats, utc_now_text())
        save(conn, row['id'], ctx, 'registered')


def _run(state, receipt):
    """操作回执只记业务结果；运行时进度通过 task_run 暴露。"""
    plan_id = json.loads(receipt['business_ref_json'])['plan_id']
    with state.database.read_connection() as conn:
        row, ctx = plan(conn, plan_id)
    store = state.web_contract.task_runs
    run = store.start('pt-organize', trigger='manual', total=len(ctx['items']))
    if not run:
        return
    with state.database.write_transaction(notify=False) as conn:
        pt_receipts.bind_run(conn, receipt['id'], run.id)
        conn.execute("UPDATE pt_request_receipt SET state='running' WHERE id=?", (receipt['id'],))

    def checkpoint(status):
        """在下一次文件操作前持久化当前结果及创建证据。"""
        with state.database.write_transaction(notify=False) as conn:
            save(conn, plan_id, ctx, status)
        store.progress(run.id, current=sum(i['state'] == 'verified' for i in ctx['items']), throttle=0)

    outcome = 'interrupted'
    try:
        if row['organization_state'] != 'registered':
            _apply(state, row, ctx, checkpoint)
        catalog.refresh(state, ctx, lambda: checkpoint('registered'))
        with state.database.write_transaction(notify=False) as conn:
            pt_receipts.finalize(conn, receipt['id'], state=OperationState.SUCCEEDED,
                                 results=[dict(plan_id=str(plan_id), organization_state='registered')])
        outcome = 'succeeded'
    finally:
        store.finish(run.id, outcome)


def recover(state):
    """串行处理已受理的整理任务；未确认的预览绝不执行。"""
    if state.pt.paused() or not _WORKER.acquire(blocking=False):
        return
    try:
        with state.database.read_connection() as conn:
            pending = conn.execute("SELECT * FROM pt_request_receipt WHERE actor='owner' AND operation=? "
                                   "AND state IN ('pending','running') ORDER BY id", (APPLY,)).fetchall()
        for receipt in pending:
            if state.pt.paused():
                return
            _run(state, receipt)
    finally:
        _WORKER.release()
