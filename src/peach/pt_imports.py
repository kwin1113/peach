"""存量任务只读清点。配置、预览和实际远端身份分别校验，绝不按标签认领。"""
from __future__ import annotations

from collections import defaultdict
from dataclasses import replace
import json
import logging
from pathlib import Path
import re
import threading

from . import catalog_rules, pt_import_bindings, pt_receipts, pt_submission
from .platform import staging_ledger_path
from .pt_clients.base import HASH_HYBRID, HASH_V2, relative_file_name
from .pt_staging import REGISTRY
from .pt_types import DEPENDENCY_OFFLINE, INVALID_INPUT, MAPPING_STALE, OperationState, V1Error, opaque_id

OPERATION = 'pt.import.confirm'
OBSERVE, INDEX, MANAGE = 'adopted_observe', 'adopted_index', 'adopted_manage'
ACTIONS = ('start', 'stop', 'verify', 'remove_keep_files')


def configuration(conn, downloader_id, ids):
    """授权快照只保存配置主键、版本和代次，不读取或保存凭据。"""
    client = pt_submission.destination(conn, downloader_id)
    mappings = {}
    for key in ids:
        row = pt_submission.mapping_for(conn, downloader_id, key)
        if row['remote_root'].rstrip('/') in mappings:
            raise V1Error(INVALID_INPUT, status_code=422)
        mappings[row['remote_root'].rstrip('/')] = dict(row)
    stamp = dict(downloader_id=downloader_id, generation=client['generation'], revision=client['revision'],
                 mappings={str(m['id']): [m['revision'], m['version']] for m in mappings.values()})
    return stamp, mappings


def _inspect_files(snap, root):
    """路径在已登记的根内逐项解析，拒绝重名、符号链接逃逸及路径歧义。"""
    names, indices, files, codes = set(), set(), [], set()
    for item in snap.files:
        name = relative_file_name(item.name)
        if (name != item.name or name.casefold() in names or item.index in indices
                or item.index < 0 or item.size < 0 or '\x00' in name):
            raise ValueError('invalid remote file')
        staging_ledger_path(root / name)
        names.add(name.casefold())
        indices.add(item.index)
        files.append(dict(remote_index=item.index, source_rel_path=name, size_bytes=item.size))
        if item.selected and (root / name).suffix.lower() in catalog_rules.VIDEO_EXTENSIONS:
            code = catalog_rules.release_code_from_filename(name)
            if code:
                codes.add(catalog_rules.normalise_code_key(code))
    return files, next(iter(codes)) if len(codes) == 1 else None


def _candidate(snap, mapping, existing):
    """不保存客户端的标题、标签、Tracker URL 或错误原文，标题取相对文件名。"""
    root = next((r for r in REGISTRY.roots() if r.root_id == mapping['source_root_id']), None)
    if root is None:
        raise V1Error(MAPPING_STALE, status_code=409)
    conflicts = []
    try:
        files, code = _inspect_files(snap, root.path)
    except (ValueError, V1Error, OSError):
        files, code = [], None
    if not files:
        conflicts.append('invalid_path')
    if snap.hash_version == HASH_V2:
        conflicts.append('pure_v2')
    if (not snap.added_at or not re.fullmatch('[a-f0-9]{40}', snap.info_hash)
            or snap.hash_version == HASH_HYBRID and (snap.infohash_v1 != snap.info_hash
                or not re.fullmatch('[a-f0-9]{64}', snap.infohash_v2 or ''))):
        conflicts.append('missing_identity')
    if snap.error_kind or snap.download_state in ('unknown', 'error'):
        conflicts.append('client_error')
    if not code:
        conflicts.append('ambiguous_code')
    if existing and existing['ownership'] == 'peach_managed':
        conflicts.append('existing_managed')
    else:
        conflicts.append('unknown_source')
    row = dict(candidate_id=opaque_id('cand_'), title=files[0]['source_rel_path'] if files else '',
               mapping_id=str(mapping['id']), existing_task_id=str(existing['id']) if existing else None,
               ownership=existing['ownership'] if existing else OBSERVE, hash_version=snap.hash_version,
               download_state=snap.download_state, seeding_state=snap.seeding_state, files=files,
               conflicts=conflicts, shared_files=[], affected_tasks=[])
    proof = dict(info_hash=snap.info_hash, hash_version=snap.hash_version, infohash_v2=snap.infohash_v2,
                 task_added_at=snap.added_at, mapping_id=mapping['id'], code_key=code, library_id=root.library_id,
                 files=files, selected=[f.index for f in snap.files if f.selected],
                 task_id=existing['id'] if existing else None, revision=existing['revision'] if existing else None)
    return row, proof


def _permissions(row):
    """客户端可以降低授权范围，不能开放服务端禁止的权限。"""
    blocked = set(row['conflicts']) - {'unknown_source', 'ambiguous_code'}
    allowed = [] if blocked & {'invalid_path', 'existing_managed'} else [OBSERVE]
    if not blocked:
        if 'ambiguous_code' not in row['conflicts']:
            allowed.append(INDEX)
        allowed.append(MANAGE)
    row.update(allowed_ownership=allowed, allowed_actions=list(ACTIONS) if MANAGE in allowed else [])


def _identities(path):
    """路径覆盖尚未落盘的下载，设备号和 inode 同时识别同一原件的多个硬链接。"""
    yield str(path).casefold()
    try:
        info = path.stat(follow_symlinks=False)
    except OSError:
        return
    if info.st_ino:
        yield info.st_dev, info.st_ino


def _group(rows, proofs, mappings, peers):
    """与本次候选和其他实例的在管任务交叉核对，不将同一任务的两份观测算成冲突。"""
    hashes, names = defaultdict(set), defaultdict(set)
    roots = {str(m['id']): REGISTRY.source_root(m['source_root_id']) for m in mappings.values()}
    for peer in peers:
        key = str(peer['id'])
        hashes[peer['info_hash']].add(key)
        if peer['source_abs_path']:
            for identity in _identities(Path(peer['source_abs_path'])):
                names[identity].add(key)
    paths = {}
    for row in rows:
        candidate = row['candidate_id']
        key = row['existing_task_id'] or candidate
        hashes[proofs[candidate]['info_hash']].add(key)
        paths[candidate] = {}
        for entry in row['files']:
            name = entry['source_rel_path']
            keys = tuple(_identities(roots[row['mapping_id']] / name))
            paths[candidate][name] = keys
            for identity in keys:
                names[identity].add(key)
    for row in rows:
        candidate = row['candidate_id']
        key = row['existing_task_id'] or candidate
        affected = hashes[proofs[candidate]['info_hash']] - {key}
        if affected:
            row['conflicts'].append('hash_conflict')
        for name, keys in paths[candidate].items():
            shared = set().union(*(names[k] for k in keys)) - {key}
            if shared:
                row['shared_files'].append(name)
                affected.update(shared)
        if row['shared_files']:
            row['conflicts'].append('shared_files')
        row['affected_tasks'] = sorted(affected)
        proofs[candidate]['shared_with'] = sorted(int(v) for v in affected if v.isdecimal())
        _permissions(row)


def scan(state, downloader_id, mapping_ids, *, snapshots=None):
    """先校验下载器版本，只取匹配映射的明细，网络与文件系统读取不占写锁。"""
    with state.database.read_connection() as conn:
        stamp, mappings = configuration(conn, downloader_id, mapping_ids)
        occupied = pt_import_bindings.occupied_hashes(conn)
        peers = conn.execute("SELECT t.id,t.info_hash,f.source_abs_path FROM pt_client_task t "
                             "LEFT JOIN pt_task_file f ON t.id=f.client_task_id WHERE t.active_flag=1").fetchall()
        existing = {r['info_hash']: r for r in conn.execute(
            'SELECT * FROM pt_client_task WHERE downloader_id=? AND active_flag=1', (downloader_id,))}
    client = state.pt.adapters.client(downloader_id, generation=stamp['generation'])
    if not client.probe().ok:
        raise V1Error(DEPENDENCY_OFFLINE, status_code=503)
    rows, proofs = [], {}
    for summary in client.list_torrents():
        mapping = mappings.get((summary.save_root or '').rstrip('/'))
        if mapping is None:
            continue
        try:
            snap = client.inspect(summary.info_hash)
        except (V1Error, OSError, ValueError):
            # 禁止把协议错误文本或不完整的清单写入授权。仍可观察其他任务。
            snap = replace(summary, error_kind=DEPENDENCY_OFFLINE, files=())
        if not snap or snap.info_hash != summary.info_hash or snap.save_root != summary.save_root:
            continue
        previous = existing.get(snap.info_hash)
        row, proof = _candidate(snap, mapping, previous)
        if previous and previous['downloader_generation'] != stamp['generation']:
            proof['previous_generation'] = previous['downloader_generation']
            row['conflicts'].append('hash_conflict')
        rows.append(row)
        proofs[row['candidate_id']] = proof
        if snapshots is not None:
            snapshots[snap.info_hash] = (snap, row, proof, mapping)
    _group(rows, proofs, mappings, peers)
    for row in rows:
        proof = proofs[row['candidate_id']]
        if 'previous_generation' in proof:
            row['affected_tasks'].append(row['existing_task_id'])
        if proof['info_hash'] in occupied:
            if 'hash_conflict' not in row['conflicts']:
                row['conflicts'].append('hash_conflict')
            row.update(allowed_ownership=[], allowed_actions=[])
    return stamp, rows, proofs


def recheck(conn, stamp):
    """绑定整批下载器代次和映射版本，任何漂移都要求重新预览。"""
    current, mappings = configuration(conn, stamp['downloader_id'], map(int, stamp['mappings']))
    if current != stamp:
        raise V1Error(MAPPING_STALE, status_code=409)
    return mappings


_WORKER = threading.Lock()
_LOG = logging.getLogger(__name__)


def _current(state, stamp):
    """每批在执行前再次清点，避免签票后新增的共享文件绕开权限检查。"""
    snapshots = {}
    try:
        with state.database.read_connection() as conn:
            recheck(conn, stamp)
        scan(state, stamp['downloader_id'], map(int, stamp['mappings']), snapshots=snapshots)
        return snapshots, None
    except (V1Error, ValueError, OSError, KeyError) as exc:
        return {}, getattr(exc, 'reason', DEPENDENCY_OFFLINE)


def _process(state, stamp, item, receipt_id, results, current):
    """每项只读回查，不与远端产生控制副作用。单项失败不回滚其他已确认项。"""
    proof = item['proof']
    result = dict(candidate_id=item['candidate_id'], ownership=item['ownership'])
    try:
        snapshots, reason = current
        if reason or proof['info_hash'] not in snapshots:
            raise V1Error(reason or 'SOURCE_CHANGED', status_code=409)
        snap, row, actual, mapping = snapshots[proof['info_hash']]
        if snap.error_kind == DEPENDENCY_OFFLINE and not snap.files:
            raise V1Error(DEPENDENCY_OFFLINE, status_code=503)
        if actual != proof or item['ownership'] not in row['allowed_ownership']:
            raise V1Error('SOURCE_CHANGED', status_code=409)
        with state.database.write_transaction(notify=False) as conn:
            conn.execute('BEGIN IMMEDIATE')
            recheck(conn, stamp)
            task_id = pt_import_bindings.apply(conn, stamp, mapping, item, snap)
            result.update(state='succeeded', task_id=str(task_id))
            # 每一项的授权和结果必须在同一事务落地。崩溃后从下一项继续。
            _checkpoint(conn, receipt_id, [*results, result])
    except (V1Error, ValueError, OSError, KeyError) as exc:
        result.update(state='failed', reason=getattr(exc, 'reason', DEPENDENCY_OFFLINE))
        with state.database.write_transaction(notify=False) as conn:
            _checkpoint(conn, receipt_id, [*results, result])
    results.append(result)


def _checkpoint(conn, receipt_id, results):
    """对外进度修订与业务结果同步递增。"""
    conn.execute('UPDATE pt_request_receipt SET results_json=?,revision=revision+1 WHERE id=?',
                 (json.dumps(results), receipt_id))


def _run(state, receipt):
    """重启后从已提交的逐项结果恢复，旧预览与确认票据均无需保留。"""
    ref = json.loads(receipt['business_ref_json'])
    results = json.loads(receipt['results_json'] or '[]')
    store = state.web_contract.task_runs
    run = store.start('pt-imports', trigger='manual', total=len(ref['items']))
    if not run:
        return
    outcome = 'interrupted'
    try:
        with state.database.write_transaction(notify=False) as conn:
            pt_receipts.bind_run(conn, receipt['id'], run.id)
            conn.execute("UPDATE pt_request_receipt SET state='running' WHERE id=?", (receipt['id'],))
        current = _current(state, ref['stamp'])
        for item in ref['items'][len(results):]:
            if state.pt.paused():
                return
            _process(state, ref['stamp'], item, receipt['id'], results, current)
            store.progress(run.id, current=len(results), throttle=0)
        succeeded = sum(item['state'] == 'succeeded' for item in results)
        status = OperationState.SUCCEEDED if succeeded == len(results) else (
            OperationState.PARTIAL if succeeded else OperationState.FAILED)
        with state.database.write_transaction(notify=False) as conn:
            pt_receipts.finalize(conn, receipt['id'], state=status, results=results)
        outcome = 'succeeded' if succeeded else 'failed'
        if succeeded:
            state.pt.reconciler.tick(force=True)
    finally:
        store.finish(run.id, outcome)


def recover(state):
    """服务启动与后台事件共用一个消费入口。未完成的回执是唯一续跑依据。"""
    if not state.pt or state.pt.paused() or not _WORKER.acquire(blocking=False):
        return
    try:
        with state.database.read_connection() as conn:
            pending = conn.execute("SELECT * FROM pt_request_receipt WHERE actor='owner' AND operation=? "
                                   "AND state IN ('pending','running') ORDER BY id", (OPERATION,)).fetchall()
        for receipt in pending:
            if state.pt.paused():
                return
            try:
                _run(state, receipt)
            except Exception as exc:
                # 原始异常可能含本地路径或远端凭据。只记录类型，保留回执下轮恢复。
                _LOG.warning('PT import %d interrupted (%s)', receipt['id'], type(exc).__name__)
    finally:
        _WORKER.release()
