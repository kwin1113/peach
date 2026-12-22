"""任务中心与单资产血缘共用的只读投影。只返回契约允许的字段与路径。"""
from __future__ import annotations

from collections import defaultdict
import json
from pathlib import PureWindowsPath
import re

from starlette.exceptions import HTTPException

from . import pt_import_bindings, pt_replacement, pt_staging, pt_task_actions as actions, web_v1_common as common
from .pt_types import DownloadState, INVALID_INPUT, NOT_FOUND, SeedingState, TrackerState, V1Error

# 所有视图共用同一份血缘。观察任务可能没有意图，清理发布观测也不能丢失资产。
_TASKS = f"""
SELECT t.*, i.reason intent_reason, i.target_id, g.edition_goal,
       json_extract(i.budget_json,'$.rotation') rotation_json,
       json_extract(i.budget_json,'$.remote_id') release_id, i.mapping_id original_mapping,
       alt.submission_state switch_state, d.label,d.enabled,d.generation,d.capabilities_json,
       COALESCE(g.library_id,json_extract(b.binding_json,'$.library_id')) library_id,
       COALESCE(g.code_key,json_extract(b.binding_json,'$.code_key')) code_key,
       g.target_state,b.binding_json,{pt_import_bindings.SHARED},m.source_root_id,m.library_root_id,s.site_id,s.label source_label,
       selected.id mapping_id,selected.mode mapping_mode,json_extract(COALESCE(i.budget_json,b.binding_json),'$.remote_indices') indices,
       (SELECT organization_state FROM pt_organization_plan
         WHERE client_task_id=t.id ORDER BY id DESC LIMIT 1) plan_state
  FROM pt_client_task t JOIN pt_downloader d ON t.downloader_id=d.id
  LEFT JOIN (SELECT client_task_id,MIN(id) intent_id FROM pt_download_intent
             WHERE submission_state='submitted' OR (submission_state='cancelled' AND reason='TASK_REMOVED')
             GROUP BY client_task_id) x ON x.client_task_id=t.id
  LEFT JOIN pt_download_intent i ON i.id=x.intent_id
  LEFT JOIN pt_target g ON g.id=i.target_id
  LEFT JOIN pt_target swap ON swap.library_id=g.library_id AND swap.code_key=g.code_key
       AND swap.edition_goal='replacement:'||t.id
  LEFT JOIN pt_download_intent alt ON alt.target_id=swap.id AND alt.submission_state NOT IN ('cancelled','rejected','pending_confirm')
  LEFT JOIN pt_import_binding b ON b.client_task_id=t.id
  LEFT JOIN pt_path_mapping m ON m.id=COALESCE(i.mapping_id,b.mapping_id)
  LEFT JOIN pt_path_mapping selected ON selected.id=(
       SELECT newer.id FROM pt_path_mapping newer WHERE newer.downloader_id=m.downloader_id
          AND newer.source_root_id=m.source_root_id AND newer.library_root_id=m.library_root_id
          AND newer.remote_root=m.remote_root
          AND COALESCE(json_extract(newer.probe_result_json,'$.generation'),1)=t.downloader_generation
          ORDER BY newer.version DESC LIMIT 1)
  LEFT JOIN pt_release_observation o ON o.id=i.observation_id
  LEFT JOIN pt_site_connection s ON s.id=COALESCE(o.connection_id,json_extract(i.budget_json,'$.connection_id'))
"""
_FILES = """
SELECT f.*,a.medium,a.disposal,a.location,
       (SELECT json_extract(e.value,'$.target_rel_path') FROM pt_organization_plan p, json_each(p.items_json,'$.items') e
        WHERE p.client_task_id=f.client_task_id AND p.organization_state='registered'
        AND json_extract(e.value,'$.file_id')=f.id ORDER BY p.id DESC LIMIT 1) library_rel,
       v.asset_id IS NOT NULL hidden
  FROM pt_task_file f LEFT JOIN asset a ON a.id=f.asset_id
  LEFT JOIN pt_asset_visibility v ON v.asset_id=f.asset_id
"""


def _relative(path):
    """处理旧库与跨平台路径，意外绝对路径、盘符或上跳均不对普通读者展示。"""
    value = PureWindowsPath(path or '')
    if value.anchor or '..' in value.parts or not value.parts:
        return ''
    return value.as_posix()


def _trackers(row):
    """只返回状态、有效主机名和时间，不把种子地址与客户端错误传给浏览器。"""
    result = []
    for item in json.loads(row['trackers_json']):
        if not isinstance(item, dict):
            continue
        host = str(item.get('host') or '')
        state = item.get('status')
        result.append(dict(site_id=host if re.fullmatch(r'[A-Za-z0-9.:-]+', host) else None,
                           state=state if state in TrackerState else 'unknown',
                           observed_at=item.get('observed_at', row['observed_at']),
                           last_success_at=item.get('last_success_at')))
    return result


def _metadata(conn):
    """资料采集与下载结果独立。取每份资产最后一张回执，忽略退避进度的私有字段。"""
    return {row[0]: row[1] for row in conn.execute(
        "SELECT json_extract(business_ref_json,'$.asset_id'),state FROM pt_request_receipt "
        "WHERE actor='owner' AND operation='pt.metadata.collect' ORDER BY id")}


def _metadata_state(metadata, ids):
    """多卷完成度不一致时呈现部分完成。"""
    states = {metadata.get(key) for key in ids}
    if not states or states == {None}:
        return 'none'
    if states == {'succeeded'}:
        return 'ready'
    if 'succeeded' in states or 'partial' in states:
        return 'partial'
    return 'pending' if states.intersection(('pending', 'running', 'unknown')) else 'failed'


def _media(state, row, bound):
    """播放可用性依据已登记的视频与挂载巡检，不能用下载成功、资料齐全代替。"""
    if not bound:
        return ('review' if row['target_state'] == 'review' else 'unbound'), False, False
    hidden = all(file['hidden'] for file in bound)
    candidates = [f for f in bound if f['medium'] == 'video' and not f['disposal']]
    playable = bool(candidates)
    if candidates and all(f['location'] == pt_staging.LOCATION for f in candidates):
        try:
            root = pt_staging.REGISTRY.source_root(row['source_root_id'])
            monitor = getattr(state, 'mount_reachability', None)
            playable = not monitor or not monitor.freeze_state(root)['frozen']
        except KeyError:
            playable = False
    media = 'hidden' if hidden else ('registered' if playable else 'offline')
    return media, playable, hidden


def observed_status(state, row):
    """旧快照供展示，配置变化、失联和只读端均不提供控制入口。"""
    runtime = getattr(state, 'pt', None)
    # 停用、鉴权失效、代次变化和已确认缺失必须立即告警。保留已有进度。
    sample = runtime.reconciler.status(row['id']) if runtime and row['active_flag'] else {}
    if not actions.online(row):
        sample = dict(sample, stale=True, syncing=False)
    stale = bool(sample.get('stale', True))
    writable = (not stale and not getattr(getattr(state, 'sync', None), 'read_only', False)
                and not runtime.paused())
    return sample, stale, writable


def _view(state, row, files, metadata, busy):
    """统一单条任务与任务中心的状态，禁止拼入配置、原始回执或绝对路径。"""
    sample, stale, writable = observed_status(state, row)
    bound = [file for file in files if file['asset_id'] is not None]
    ids = sorted({file['asset_id'] for file in bound})
    media, playable, hidden = _media(state, row, bound)
    title = row['code_key'] or (_relative(files[0]['source_rel_path']) if files else '')
    # 保留原番号与文件列表。已移除任务的旧快照不能再展示成暂停中的活跃下载。
    removed = not row['active_flag'] and row['intent_reason'] == 'TASK_REMOVED'
    # 失联仍可查看最后进度，但不能把上次的速率和剩余时间当作实时数据。
    live = not stale and row['download_state'] == 'downloading'
    speed = sample.get('download_bps') if live else None
    # 仅暴露原发布的公开标识供排除，取种地址、哈希与站点凭据不进入列表。
    replacement = None
    if (writable and row['id'] not in busy and pt_replacement.eligible(row) and not ids
            and row['target_state'] == 'reserved' and row['edition_goal'] == 'default'
            and row['site_id'] and row['release_id'] and not title.startswith('manual:')
            and row['mapping_id'] and row['mapping_id'] == row['original_mapping'] and not row['switch_state']):
        replacement = dict(target_id=str(row['target_id']), site_id=row['site_id'], release_id=row['release_id'])
    # 仅显示确认的历史和本轮观察时长。内部检查点、字节基线与代次不进入接口。
    rotation = None
    job = getattr(getattr(state, 'pt', None), 'rotation', None)
    record = json.loads(row['rotation_json'] or '{}')
    enabled = bool(job and job.target == (row['downloader_id'], row['downloader_generation'])
                   and row['ownership'] == 'peach_managed' and actions.online(row))
    if enabled or record.get('count'):
        since = sample.get('idle_since') if enabled and not stale and live else None
        rotation = dict(count=record.get('count', 0), streak=record.get('streak', 0),
                        last_at=record.get('last_at'), enabled=enabled,
                        idle_minutes=int((job.clock() - since) // 60) if since is not None else None)
    # 持久回执优先。若进程中断且没有创建移除回执，队列会提示原任务仍保留。
    pending_action = busy.get(row['id'])
    engine = getattr(getattr(state, 'pt', None), 'intents', None)
    if (not pending_action and row['switch_state'] == 'submitted'
            and getattr(engine, 'starting_replacement', None) == row['id']):
        pending_action = 'starting_replacement'
    return dict(replacement=replacement, switch_state=row['switch_state'], rotation=rotation,
                pending_action=pending_action,
                id=str(row['id']), revision=row['revision'], title=title, removed=removed, library_id=row['library_id'],
                size_bytes=sample.get('size_bytes'), download_bps=speed,
                eta_seconds=sample.get('eta_seconds') if speed else None,
                downloader_id=str(row['downloader_id']), downloader_label=row['label'],
                mapping_id=str(row['mapping_id']) if row['mapping_id'] else None, mapping_mode=row['mapping_mode'],
                ownership=row['ownership'], observed_at=row['observed_at'], stale=stale,
                syncing=bool(stale and sample.get('syncing')),
                download_state=row['download_state'], seeding_state=row['seeding_state'],
                trackers=_trackers(row), progress=sample.get('progress'), hidden=hidden,
                organization_state=row['plan_state'] or ('registered' if ids else 'waiting'),
                media=media, playable=playable, metadata_state=_metadata_state(metadata, ids), asset_ids=ids,
                allowed_actions=actions.allowed(row) if writable and row['id'] not in busy else [])


def _filters(request):
    """过滤字段由固定映射选择，用户值只进入 SQLite 参数。"""
    clauses, args = [], []
    for name, expression, enum in (
        ('library_id', "COALESCE(g.library_id,json_extract(b.binding_json,'$.library_id'))", None), ('downloader_id', 't.downloader_id', None),
        ('download_state', 't.download_state', DownloadState), ('seeding_state', 't.seeding_state', SeedingState),
    ):
        value = request.query_params.get(name)
        if value is None:
            continue
        if not value or (enum and value not in enum):
            raise V1Error(INVALID_INPUT, status_code=422)
        clauses.append(expression + '=?')
        args.append(value)
    return (' WHERE ' + ' AND '.join(clauses) if clauses else ''), args


def list_tasks(request, *, paginate_result=True):
    """任务中心复用未分页版本。按更新时间与 ID 降序，分页快照保证采样不改变页序。"""
    state = request.app.state
    where, args = _filters(request)
    with state.database.read_connection() as conn:
        conn.execute('BEGIN')
        tasks = conn.execute(_TASKS + where + ' ORDER BY t.updated_at DESC,t.id DESC', args).fetchall()
        files = defaultdict(list)
        for file in conn.execute(_FILES + ' ORDER BY f.client_task_id,f.file_index'):
            files[file['client_task_id']].append(file)
        metadata, busy = _metadata(conn), actions.pending_actions(conn)
    items = [_view(state, row, files[row['id']], metadata, busy) for row in tasks]
    return common.paginate(request, items, scope='tasks') if paginate_result else items


def _selection_kinds(conn, row, files):
    """按 T3 既有绑定识别可整理的正片和字幕，不按扩展名猜测样片或未配对字幕。"""
    paired = {r[0] for r in conn.execute(
        "SELECT s.path FROM asset_subtitle s JOIN pt_task_file f ON f.asset_id=s.asset_id "
        "WHERE f.client_task_id=? AND f.is_main=1 AND s.location='pt_staging'", (row['id'],))}
    root = next((r for r in pt_staging.REGISTRY.roots() if r.root_id == row['source_root_id']), None)
    result = {}
    for file in files:
        kind = 'other'
        if file['is_main'] and file['asset_id']:
            kind = 'video'
        elif root and paired and not file['is_padding']:
            # 这里只比较账本路径，执行时另行向下载器和文件系统核对原件身份。
            name = _relative(file['source_rel_path'])
            if name and str(PureWindowsPath(root.declared) / name) in paired:
                kind = 'subtitle'
        result[file['file_index']] = kind
    return result


def detail(request, task_id):
    """任务详情附相对文件清单，绝对路径只能从通过 C 验证的资产血缘取得。"""
    state = request.app.state
    with state.database.read_connection() as conn:
        conn.execute('BEGIN')
        row = conn.execute(_TASKS + ' WHERE t.id=?', (task_id,)).fetchone()
        if not row:
            raise V1Error(NOT_FOUND, status_code=404)
        files = conn.execute(_FILES + ' WHERE f.client_task_id=? ORDER BY f.file_index', (task_id,)).fetchall()
        result = _view(state, row, files, _metadata(conn), actions.pending_actions(conn))
        kinds = _selection_kinds(conn, row, files)
    # 填充项可被下载器省略，前端选片应传真实远端索引。
    indices = json.loads(row['indices'] or '{}')
    result['files'] = [dict(file_index=f['file_index'], kind=kinds[f['file_index']],
                            remote_index=indices.get(str(f['file_index'])),
                            source_rel_path=_relative(f['source_rel_path']),
                            is_main=bool(f['is_main']), is_padding=bool(f['is_padding']),
                            asset_id=f['asset_id'], created_here=bool(f['created_here'])) for f in files]
    return result


def _path(row, file, absolute):
    """普通访问仅见逻辑根与相对名，已整理的库内路径无法锚定时只露文件名。"""
    library = file['library_path']
    result = dict(source_root=row['source_root_id'], source_rel_path=_relative(file['source_rel_path']),
                  library_root=row['library_root_id'] if library else None,
                  library_rel_path=(_relative(file['library_rel']) or PureWindowsPath(library).name) if library else None,
                  created_here=bool(file['created_here']))
    if absolute:
        result.update(source_abs_path=file['source_abs_path'], library_abs_path=library)
    return result


def lineage(request, asset_id):
    """多任务共享资产时优先返回当前代，不将其他资产的路径误并入结果。"""
    state = request.app.state
    try:
        common.require_v1_config(request)
        absolute = True
    except (V1Error, HTTPException) as exc:
        if exc.status_code != 403:
            raise
        absolute = False
    with state.database.read_connection() as conn:
        conn.execute('BEGIN')
        row = conn.execute(_TASKS + ' WHERE t.id IN (SELECT client_task_id FROM pt_task_file WHERE asset_id=?)'
                           ' ORDER BY t.active_flag DESC,t.id DESC LIMIT 1', (asset_id,)).fetchone()
        if not row:
            raise V1Error(NOT_FOUND, status_code=404)
        files = conn.execute(_FILES + ' WHERE f.asset_id=? AND f.client_task_id=? ORDER BY f.file_index',
                             (asset_id, row['id'])).fetchall()
        view = _view(state, row, files, _metadata(conn), actions.pending_actions(conn))
    source = dict(site_id=row['site_id'], label=row['source_label']) if row['site_id'] else None
    result = {k: view[k] for k in ('downloader_id', 'download_state', 'seeding_state', 'trackers',
                                   'organization_state', 'playable', 'metadata_state', 'hidden', 'observed_at', 'stale', 'syncing')}
    return dict(result, asset_id=asset_id, source=source, client_task_id=view['id'], revision=view['revision'],
                paths=[_path(row, f, absolute) for f in files])


def operation(request, operation_id):
    """运行记录只提供进度，业务状态来自回执，运行过期后仍能读到确定结果。"""
    with request.app.state.database.read_connection() as conn:
        row = conn.execute(
            "SELECT r.state,r.revision,r.results_json,t.progress_current,t.progress_total "
            "FROM pt_request_receipt r LEFT JOIN task_run t ON t.id=r.run_id "
            "WHERE r.actor='owner' AND r.operation_id=?", (operation_id,)).fetchone()
    if not row:
        raise V1Error(NOT_FOUND, status_code=404)
    current, total = row['progress_current'], row['progress_total']
    progress = min(1, max(0, current / total)) if current is not None and total and total > 0 else None
    raw = json.loads(row['results_json'] or '[]')
    # 回执的内部业务引用和执行器诊断仅用于后端核对，不能透传给 R 读者。
    public = {'task_id', 'client_task_id', 'action', 'state', 'reason', 'asset_id', 'intent_id',
              'file_index', 'plan_id', 'organization_state', 'ownership', 'candidate_id', 'next_action'}
    results = [{k: v for k, v in item.items() if k in public and isinstance(v, (str, int, float, type(None)))}
               for item in raw if isinstance(item, dict)] if isinstance(raw, list) else []
    reason = next((item.get('reason') for item in results if item.get('reason')), None)
    return dict(state=row['state'], revision=row['revision'], progress=progress, results=results,
                reason=reason, next_action='poll' if row['state'] in ('pending', 'running', 'unknown') else None)
