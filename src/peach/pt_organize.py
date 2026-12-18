"""PT 入库整理。计划只冻结已授权的映射与远端文件清单，路径从不由浏览器提供。"""
from __future__ import annotations

from datetime import UTC, datetime, timedelta
import errno
import json
import ntpath
import os
import threading
from pathlib import Path, PureWindowsPath
import re
import unicodedata

from . import media_identity, pt_import_bindings, pt_ingest, pt_staging, pt_submission, pt_task_actions, settings_file
from .file_identity import fingerprint
from .pt_capacity import BUDGETER, DERIVATIVE
from .pt_sites.base import utc_now_text
from .pt_types import ACTION_DENIED, INVALID_INPUT, NOT_FOUND, TARGET_BUSY, OperationState, V1Error
from . import pt_organize_catalog as catalog, pt_organize_files as files, pt_receipts

APPLY = 'pt.organization.apply'
REVERT = 'pt.organization.revert'
_WORKER = threading.Lock()


def plan(conn, plan_id):
    """取回计划和私有检查点，公开响应必须再按白名单投影。"""
    row = conn.execute('SELECT * FROM pt_organization_plan WHERE id=?', (plan_id,)).fetchone()
    if not row:
        raise V1Error(NOT_FOUND, status_code=404)
    ctx = json.loads(row['items_json'])
    # 早期计划总是选择全部配对字幕，升级时无须为其推断任何新文件或创建权限。
    ctx.setdefault('omitted', [])
    return row, ctx


def authorize(conn, task_id, mapping_id, strategy):
    """新映射限相同下载实例、保存目录、源根和目标库，代次与写探测必须有效。"""
    task = pt_task_actions.task_row(conn, task_id)
    if (not pt_task_actions.online(task) or not pt_import_bindings.can_index(task)
            or task['ownership'] != 'peach_managed' and task['import_conflict']
            or task['download_state'] != 'completed' or task_id in pt_task_actions.busy_ids(conn, include_organization=False)):
        raise V1Error(ACTION_DENIED, status_code=403)
    mapping = pt_submission.mapping_for(conn, task['downloader_id'], mapping_id)
    old = conn.execute("SELECT m.* FROM pt_download_intent i JOIN pt_path_mapping m ON i.mapping_id=m.id "
                       "WHERE i.client_task_id=? AND i.submission_state='submitted'", (task_id,)).fetchone()
    if not old and pt_import_bindings.grant(task):
        old = conn.execute("SELECT m.* FROM pt_import_binding b JOIN pt_path_mapping m ON b.mapping_id=m.id "
                           "WHERE b.client_task_id=?", (task_id,)).fetchone()
    if not old or any(old[k] != mapping[k] for k in ('source_root_id', 'remote_root', 'library_root_id')):
        raise V1Error('MAPPING_STALE', status_code=409)
    probe = json.loads(mapping['probe_result_json'] or '{}')
    passed = {item['name'] for item in probe.get('checks', []) if item['state'] == 'ok'}
    if strategy != 'index_in_place':
        required = {'hardlink', 'ownership'} if strategy == 'hardlink' else {'write'}
        # 仅显式开启自动硬链接的映射允许延后样本检查。publish 仍逐文件核实属主和读权限。
        if strategy == 'hardlink' and pt_submission.auto_hardlink(mapping):
            required = {'hardlink'}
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
    if not spec['code_key']:
        raise V1Error('SOURCE_CHANGED', status_code=409)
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


def _artwork(source, videos):
    """只采纳同目录中能明确归属的本地说明与封面，不枚举下载器清单以外的文件。"""
    name = source.path.name.casefold()
    suffix = source.path.suffix.casefold()
    for video in videos:
        original = Path(video['source_path'])
        if original.parent != source.path.parent:
            continue
        target = Path(video['target_rel_path'])
        if name == 'movie.nfo' or (suffix in ('.jpg', '.jpeg', '.png', '.tbn')
                                   and source.path.stem.casefold() in ('poster', 'cover', 'folder')):
            return target.with_name(name).as_posix()
        stem = original.stem.casefold()
        if name == stem + '.nfo':
            return target.with_suffix('.nfo').as_posix()
        if name == stem + '-poster' + suffix and suffix in ('.jpg', '.jpeg', '.png', '.tbn'):
            return target.with_name(target.stem + '-poster' + suffix).as_posix()
    return None


def _companions(conn, ctx, rows, sources, videos, indices):
    """只使用原地已配对的字幕，按对应分卷重命名，避免同编号不同卷串轨。"""
    paired = {v['asset_id']: v for v in videos}
    result = []
    for row in rows:
        source = sources.get(row['id'])
        if not source or row['asset_id']:
            continue
        artwork = _artwork(source, videos)
        if artwork:
            result.append(_item(ctx, row, source, indices[str(row['file_index'])], 'sidecar', artwork, None))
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


def _conflict(ctx, reason, item=None):
    """仅暴露业务原因和相对目标，异常文本不得回传。"""
    detail = dict(reason=reason)
    if item:
        detail.update(target_rel_path=item['target_rel_path'])
    ctx['conflicts'].append(detail)


def _inspect_targets(ctx):
    """生成预览时逐文件确认既有目标和容量，不能在持有数据库写锁时访问 NAS。"""
    ctx['required_bytes'] = 0
    seen = set()
    if ctx['strategy'] == 'index_in_place':
        return
    for item in ctx['items']:
        key = item['target_abs_path'].casefold()
        if key in seen:
            _conflict(ctx, 'FILE_CONFLICT', item)
        seen.add(key)
        try:
            item['existing'] = files.existing(ctx, item)
            if not item['existing'] and files.independent(ctx, item):
                ctx['required_bytes'] += item['size_bytes']
        except (OSError, V1Error):
            _conflict(ctx, 'FILE_CONFLICT', item)
    if not BUDGETER.check(ctx['target'], ctx['required_bytes']).allowed:
        _conflict(ctx, 'INSUFFICIENT_SPACE')


def _reserve(conn, task_id, ctx, now):
    """同一目标只允许一份活跃计划；未受理的旧预览可被用户重算取代。"""
    keys = {i['target_abs_path'].casefold() for i in ctx['items']}
    active = conn.execute("SELECT * FROM pt_organization_plan WHERE organization_state IN "
                          "('planned','writing','verified','registered')").fetchall()
    for row in active:
        data = json.loads(row['items_json'])
        status = row['organization_state']
        same = row['client_task_id'] == task_id
        if status == 'planned' and (same or data['expires_at'] <= now):
            save(conn, row['id'], data, 'failed')
            continue
        if status == 'registered' and row['strategy'] == 'index_in_place':
            continue
        if same and status == 'registered' and not data.get('revert_phase') and not data.get('post'):
            if row['strategy'] == ctx['strategy']:
                return row, data
        if same:
            raise V1Error(TARGET_BUSY, status_code=409)
        if any(i['target_abs_path'].casefold() in keys for i in data['items']):
            _conflict(ctx, TARGET_BUSY)
    for item in ctx['items']:
        if conn.execute('SELECT 1 FROM asset WHERE location=? AND path=? COLLATE NOCASE',
                        (ctx['location'], item['target_ledger'])).fetchone():
            _conflict(ctx, 'FILE_CONFLICT', item)
    return None


def preview(state, task_id, mapping_id, strategy, selected, template_revision, *, automatic=False):
    """核实目录与下载快照。人工预览冻结十分钟，预授权任务另在同一事务内登记执行回执。"""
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
    sources = {item.file_id: item for item in pt_ingest.inspect_sources(pt_staging.REGISTRY, spec, rows, snap, sidecars=True)}
    videos = _videos(ctx, spec, rows, sources, selected)
    with state.database.read_connection() as conn:
        companions = _companions(conn, ctx, rows, sources, videos, json.loads(spec['budget_json'])['remote_indices'])
    selected_set = set(selected or ())
    all_items = videos + companions
    if selected is not None and (len(selected_set) != len(selected)
                                 or not selected_set.issubset(i['remote_index'] for i in all_items)):
        raise V1Error(INVALID_INPUT, status_code=422)
    ctx['items'] = [i for i in all_items if selected is None or i['remote_index'] in selected_set
                    or i['kind'] == 'sidecar']
    ctx['omitted'] = [i for i in companions if i not in ctx['items']]
    _inspect_targets(ctx)
    now = utc_now_text()
    with state.database.write_transaction(notify=False) as conn:
        conn.execute('BEGIN IMMEDIATE')
        current, route = authorize(conn, task_id, mapping_id, strategy)
        if automatic:
            # 只消费管理员预授权的新任务。人工预览、冲突、失败和撤回均优先，不能静默重建。
            if (strategy != 'hardlink' or not pt_submission.auto_hardlink(route)
                    or not _eligible(conn, task_id, mapping_id)):
                raise V1Error(ACTION_DENIED, status_code=403)
            ctx['automatic'] = True
        if current['revision'] != task['revision']:
            raise V1Error(TARGET_BUSY, status_code=409)
        previous = _reserve(conn, task_id, ctx, now)
        if previous:
            return previous
        status = 'conflict' if ctx['conflicts'] else 'planned'
        key = conn.execute("INSERT INTO pt_organization_plan(client_task_id,mapping_id,strategy,"
                           "organization_state,items_json,conflict_count,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)",
                           (task_id, mapping_id, strategy, status, json.dumps(ctx),
                            len(ctx['conflicts']), now, now)).lastrowid
        if automatic and status == 'planned':
            # 计划和回执同事务提交。断电后由既有整理执行器恢复，无需伪造用户预览票据。
            params = dict(plan_id=key, expected_revision=1)
            operation_id = pt_receipts.issue_operation_id()
            save(conn, key, ctx, 'writing')
            pt_receipts.accept(conn, actor='owner', operation=APPLY, digest=pt_receipts.request_digest(APPLY, params),
                               idempotency_key='auto-link-' + operation_id, operation_id=operation_id,
                               response=dict(operation_id=operation_id), business_ref=params, now=now)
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
    # 根权限在预览之后可能被撤销；旧子目录仍可写也不能越过根授权。
    if ctx['strategy'] != 'index_in_place' and not os.access(ctx['target'], os.W_OK | os.X_OK):
        raise V1Error(ACTION_DENIED, status_code=403)
    if any(ctx[key] != value for key, value in current.items()) or state.pt.paused():
        raise V1Error('MAPPING_STALE', status_code=409)
    complete = {f.index for f in snap.files if f.selected and f.completed == f.size}
    if any(i['remote_index'] not in complete for i in ctx['items']):
        raise V1Error('SOURCE_CHANGED', status_code=409)


def _apply(state, row, ctx, checkpoint):
    """登记写入、逐文件证明与最终短事务之间不持有账本写锁。"""
    _validate(state, row, ctx)
    key = f"organization:{row['id']}"
    try:
        # 恢复时只占用尚待写入的容量，已落盘的分卷已计入磁盘使用量。
        todo = [item for item in ctx['items'] if item['state'] not in ('verified', 'pending')]
        remaining = sum(i['size_bytes'] for i in todo if not i.get('existing') and files.independent(ctx, i))
        BUDGETER.require(ctx['target'], remaining)
        for item in todo:
            if state.pt.paused():
                raise V1Error(ACTION_DENIED, status_code=403)
            BUDGETER.occupy(key, ctx['target'], remaining, DERIVATIVE)
            BUDGETER.require(ctx['target'], 0)
            try:
                files.publish(ctx, item, row['id'], lambda: checkpoint('writing'))
            except PermissionError:
                if item['kind'] != 'subtitle':
                    raise
                # 附属字幕的独立权限故障只挂待补记录，不能让已通过的分卷丢失可用性。
                item.update(state='pending', reason=ACTION_DENIED)
            checkpoint('writing')
            if not item.get('existing') and files.independent(ctx, item):
                remaining = max(0, remaining - item['size_bytes'])
    finally:
        BUDGETER.release(key)
    checkpoint('verified')
    _validate(state, row, ctx)
    stats = {}
    for item in ctx['items']:
        if item['state'] == 'pending':
            continue
        files.verify(ctx, item, source=True)
        if ctx['strategy'] != 'index_in_place':
            stats[item['file_id']] = files.verify(ctx, item)
    with state.database.write_transaction() as conn:
        conn.execute('BEGIN IMMEDIATE')
        authorize(conn, row['client_task_id'], row['mapping_id'], row['strategy'])
        if ctx['strategy'] == 'index_in_place':
            ctx['post'] = []
        else:
            catalog.switch(conn, ctx, stats, utc_now_text())
        save(conn, row['id'], ctx, 'registered')


def busy(conn, plan_id):
    """未结算的正向或撤回命令排斥另一份授权。"""
    return conn.execute("SELECT 1 FROM pt_request_receipt WHERE actor='owner' AND operation IN (?,?) "
                        "AND state IN ('pending','running','unknown') AND json_extract(business_ref_json,"
                        "'$.plan_id')=?", (APPLY, REVERT, plan_id)).fetchone() is not None


def _referenced(conn, row, ctx, item):
    """清理前复核其他计划、PT 血缘和普通媒体的引用。"""
    target = item['target_abs_path']
    path = item['target_ledger']
    if conn.execute("SELECT 1 FROM pt_task_file WHERE library_path=? OR source_abs_path=?",
                    (target, target)).fetchone():
        return True
    if conn.execute("SELECT 1 FROM asset WHERE location=? AND path=? COLLATE NOCASE UNION ALL "
                    "SELECT 1 FROM asset_subtitle WHERE location=? AND path=? COLLATE NOCASE",
                    (ctx['location'], path, ctx['location'], path)).fetchone():
        return True
    return conn.execute("SELECT 1 FROM pt_organization_plan p,json_each(p.items_json,'$.items') i "
                        "WHERE p.id!=? AND p.organization_state NOT IN ('failed','conflict','reverted') "
                        "AND json_extract(i.value,'$.target_abs_path')=? COLLATE NOCASE",
                        (row['id'], target)).fetchone() is not None


def _revert(state, row, ctx, checkpoint):
    """先核验全部原件再成组回切，提交成功后才分项清理。"""
    _validate(state, row, ctx)
    ctx['conflicts'] = []
    if ctx.get('revert_phase') != 'cleanup':
        stats = {i['file_id']: (files.verify(ctx, i, source=True) if i['state'] == 'pending'
                                else files.original(ctx, i)) for i in ctx['items']}
        for item in ctx['omitted']:
            stats[item['file_id']] = files.verify(ctx, item, source=True)
        with state.database.write_transaction() as conn:
            conn.execute('BEGIN IMMEDIATE')
            authorize(conn, row['client_task_id'], row['mapping_id'], row['strategy'])
            catalog.switch(conn, ctx, stats, utc_now_text(), reverse=True)
            save(conn, row['id'], ctx, 'registered')
    catalog.refresh(state, ctx, lambda: checkpoint('registered'))
    for item in ctx['items']:
        if item['state'] in ('removed', 'retained', 'pending'):
            continue
        for root in (ctx['source'], ctx['target']):
            state.mount_reachability.require_mount_writable(Path(root))
        with state.database.read_connection() as conn:
            if state.pt.paused() or _referenced(conn, row, ctx, item):
                raise V1Error('REVERT_BLOCKED', status_code=409)
        files.cleanup(ctx, item)
        checkpoint('registered')
    ctx.pop('revert_phase', None)


def _run(state, receipt):
    """操作回执只记业务结果；运行时进度通过 task_run 暴露。"""
    plan_id = json.loads(receipt['business_ref_json'])['plan_id']
    with state.database.read_connection() as conn:
        row, ctx = plan(conn, plan_id)
    store = state.web_contract.task_runs
    run = store.start('pt-organize', trigger='scheduled' if ctx.get('automatic') and receipt['operation'] == APPLY else 'manual',
                      total=len(ctx['items']))
    if not run:
        return
    with state.database.write_transaction(notify=False) as conn:
        pt_receipts.bind_run(conn, receipt['id'], run.id)
        conn.execute("UPDATE pt_request_receipt SET state='running' WHERE id=?", (receipt['id'],))

    def checkpoint(status):
        """在下一次文件操作前持久化当前结果及创建证据。"""
        with state.database.write_transaction(notify=False) as conn:
            save(conn, plan_id, ctx, status)
        # 正向按落盘进度计数，撤回按已清理或已确认保留的项目计数。
        done = {'removed', 'retained'} if receipt['operation'] == REVERT else {'verified'}
        store.progress(run.id, current=sum(i['state'] in done for i in ctx['items']), throttle=0)

    outcome = 'interrupted'
    try:
        status = 'registered'
        if receipt['operation'] == REVERT:
            _revert(state, row, ctx, checkpoint)
            status = 'reverted'
        else:
            if row['organization_state'] != 'registered':
                _apply(state, row, ctx, checkpoint)
            catalog.refresh(state, ctx, lambda: checkpoint('registered'))
        with state.database.write_transaction(notify=False) as conn:
            save(conn, plan_id, ctx, status)
            pending = [item for item in ctx['items'] if item['state'] == 'pending' and status == 'registered']
            results = [dict(plan_id=str(plan_id), organization_state=status)]
            results.extend(dict(file_index=i['file_index'], state='pending', reason=i['reason']) for i in pending)
            pt_receipts.finalize(conn, receipt['id'], results=results,
                                 state=OperationState.PARTIAL if pending else OperationState.SUCCEEDED)
        store.progress(run.id, current=len(ctx['items']), throttle=0)
        outcome = 'succeeded'
    except (V1Error, OSError, ValueError, KeyError) as exc:
        _fail(state, receipt, plan_id, exc)
        outcome = 'failed'
    finally:
        store.finish(run.id, outcome)


def _fail(state, receipt, plan_id, exc):
    """只按最后一次持久检查点收束失败；已提交的 T4 不能被后处理失败覆盖。"""
    reason = getattr(exc, 'reason', 'SOURCE_CHANGED')
    if isinstance(exc, OSError):
        reason = {errno.EXDEV: 'LINK_UNAVAILABLE', errno.ENOSPC: 'INSUFFICIENT_SPACE',
                  errno.EEXIST: 'FILE_CONFLICT', errno.EROFS: ACTION_DENIED,
                  errno.EPERM: ACTION_DENIED, errno.EACCES: ACTION_DENIED}.get(exc.errno, 'SOURCE_CHANGED')
    with state.database.write_transaction(notify=False) as conn:
        row, data = plan(conn, plan_id)
        if receipt['operation'] == REVERT:
            status, reason = 'registered', 'REVERT_BLOCKED'
        elif row['organization_state'] == 'registered':
            return
        else:
            status = 'conflict' if reason == 'FILE_CONFLICT' else 'failed'
        _conflict(data, reason)
        save(conn, plan_id, data, status)
        pt_receipts.finalize(conn, receipt['id'], state=OperationState.FAILED,
                             results=[dict(plan_id=str(plan_id), organization_state=status, reason=reason)])


def _expire_previews(database):
    """到期的未确认计划释放扫描占用。只在存在过期项时获取写锁，再核对是否已经受理。"""
    expired = "organization_state='planned' AND json_extract(items_json,'$.expires_at')<=?"
    now = utc_now_text()
    with database.read_connection() as conn:
        if not conn.execute('SELECT 1 FROM pt_organization_plan WHERE ' + expired + ' LIMIT 1', (now,)).fetchone():
            return
    with database.write_transaction(notify=False) as conn:
        conn.execute("UPDATE pt_organization_plan SET organization_state='failed',revision=revision+1,"
                     "updated_at=? WHERE " + expired, (now, now))


def _eligible(conn, task_id=None, mapping_id=None):
    """只选取已完成稳定登记、没有任何整理历史的受管任务。二次核验在受理事务内进行。"""
    return conn.execute(
        "SELECT t.id, i.mapping_id FROM pt_download_intent i "
        "JOIN pt_client_task t ON t.id=i.client_task_id JOIN pt_target g ON g.id=i.target_id "
        "JOIN pt_path_mapping m ON m.id=i.mapping_id JOIN pt_downloader d ON d.id=t.downloader_id "
        "WHERE i.strategy='hardlink' AND i.submission_state='submitted' AND g.target_state='satisfied' "
        "AND m.mode='hardlink' AND json_extract(m.probe_result_json,'$.auto_hardlink')=1 "
        "AND t.active_flag=1 AND t.missing_flag=0 AND t.ownership='peach_managed' AND t.download_state='completed' "
        "AND d.enabled=1 AND d.generation=t.downloader_generation AND t.downloader_generation=i.downloader_generation "
        "AND (? IS NULL OR (t.id=? AND m.id=?)) "
        "AND NOT EXISTS(SELECT 1 FROM pt_organization_plan p WHERE p.client_task_id=t.id) "
        "AND NOT EXISTS(SELECT 1 FROM pt_path_mapping n WHERE n.downloader_id=m.downloader_id "
        "AND n.source_root_id=m.source_root_id AND n.library_root_id=m.library_root_id AND n.version>m.version) "
        "ORDER BY t.id", (task_id, task_id, mapping_id)).fetchall()


def _schedule_links(state):
    """在独立整理线程重新读取下载器，跳过暂不可用的任务，避免阻塞其他任务的正常恢复。"""
    with state.database.read_connection() as conn:
        candidates = _eligible(conn)
    for task in candidates:
        if state.pt.paused():
            return
        try:
            preview(state, task['id'], task['mapping_id'], 'hardlink', None, 1, automatic=True)
        except (V1Error, OSError, ValueError, KeyError):
            # 还未生成计划时保留原地登记，下一轮将在新的下载器快照上重试。
            continue


def recover(state):
    """串行处理已受理的整理任务；未确认的预览绝不执行。"""
    if state.pt.paused() or not _WORKER.acquire(blocking=False):
        return
    try:
        _expire_previews(state.database)
        _schedule_links(state)
        with state.database.read_connection() as conn:
            pending = conn.execute("SELECT * FROM pt_request_receipt WHERE actor='owner' AND operation IN (?,?) "
                                   "AND state IN ('pending','running') ORDER BY id", (APPLY, REVERT)).fetchall()
        for receipt in pending:
            if state.pt.paused():
                return
            _run(state, receipt)
    finally:
        _WORKER.release()
