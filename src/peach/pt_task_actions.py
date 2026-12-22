"""PT 单任务控制。回执是唯一发送凭据，重启后只核对已开始的外部动作。"""
from __future__ import annotations

from datetime import UTC, datetime, timedelta
import json
import logging
import threading

from . import pt_import_bindings, pt_ingest, pt_receipts, pt_submission
from .pt_capacity import BUDGETER
from .pt_clients import AUTH_FAILED, CIRCUIT_OPEN, INVALID_ARGUMENT, REQUEST_REJECTED, DownloaderError
from .pt_sites.base import utc_now_text
from .pt_types import ACTION_DENIED, NOT_FOUND, OperationState, V1Error

_LOG = logging.getLogger(__name__)
OPERATION = 'pt.task.action'
CONFIRM = ('remove_keep_files', 'release_control')
_RUNNING = ('pending', 'running', 'unknown')
# 每个回执在同一进程内只能有一个消费方，网络等待不持数据库锁或 HTTP 受理锁。
_WORKER = threading.Lock()


def task_row(conn, task_id):
    """读取实际下载实例及其授权状态，禁止把旧代次映射到新实例。"""
    row = conn.execute(
        f"SELECT t.*,b.binding_json,{pt_import_bindings.SHARED},d.generation,d.label,d.enabled,d.capabilities_json FROM pt_client_task t "
        "JOIN pt_downloader d ON d.id=t.downloader_id LEFT JOIN pt_import_binding b ON b.client_task_id=t.id "
        "WHERE t.id=?", (task_id,)).fetchone()
    if not row:
        raise V1Error(NOT_FOUND, status_code=404)
    return row


def pending_actions(conn, *, include_organization=True, exclude_receipt=None):
    """未知外部结果同样占用任务，直到回读确认。"""
    # 换种移除期间同时锁定新旧任务，不允许并发移除新种后又清掉旧种。
    pending = {}
    for receipt in conn.execute(
            "SELECT id,business_ref_json FROM pt_request_receipt WHERE actor='owner' AND operation=? "
            "AND state IN (?,?,?)", (OPERATION, *_RUNNING)):
        if receipt['id'] == exclude_receipt:
            continue
        ref = json.loads(receipt['business_ref_json'])
        pending[ref['task_id']] = ref['action']
        if ref.get('replacement_id'):
            pending[ref['task_id']] = 'replace'
            pending[ref['replacement_id']] = 'receive'
    if include_organization:
        # 整理、撤回和下载器控制必须互斥，否则核验后可能被另一次请求停种或换代。
        pending.update((row[0], 'organize') for row in conn.execute(
            "SELECT p.client_task_id FROM pt_request_receipt r JOIN pt_organization_plan p "
            "ON p.id=json_extract(r.business_ref_json,'$.plan_id') WHERE r.actor='owner' "
            "AND r.operation IN ('pt.organization.apply','pt.organization.revert') "
            "AND r.state IN (?,?,?)", _RUNNING))
    return pending


def busy_ids(conn, *, include_organization=True, exclude_receipt=None):
    """队列展示和互斥检查共用同一批回执，外部调用仍按 ID 集合判断。"""
    return set(pending_actions(conn, include_organization=include_organization, exclude_receipt=exclude_receipt))


def online(row):
    """配置切换、停用和鉴权失效立即使旧观测过时。"""
    return (row['active_flag'] and not row['missing_flag'] and row['enabled']
            and row['generation'] == row['downloader_generation']
            and not json.loads(row['capabilities_json'] or '{}').get('auth_failed'))


def allowed(row):
    """展示、受理与发送共用权限规则。接管任务只能使用明确授权的范围。"""
    if not online(row) or not pt_import_bindings.can_index(row):
        return []
    download, seed = row['download_state'], row['seeding_state']
    if 'unknown' in (download, seed):
        return []
    stopped = download == 'paused' or seed == 'stopped'
    actions = ['start' if stopped else 'stop']
    if download != 'checking':
        actions.append('verify')
    return [a for a in (*actions, *CONFIRM) if _granted(row, a)]


def _granted(row, action):
    """按明示动作逐项授权；只读确认阶段不再用已经改变的启停状态判断授权。"""
    if row['ownership'] == 'peach_managed':
        return True
    grant = pt_import_bindings.grant(row)
    return bool(grant and (action == 'release_control'
                           or row['ownership'] == 'adopted_manage' and not row['import_conflict']
                           and action in grant['actions']))


def _target(row, ref, *, removing=False):
    """代次、授权与目标指纹在发送前重新核验；后续只读核对允许采样变化。"""
    # 移除后的只读核对仍允许已标为失踪的任务，避免慢回读与轮询竞争后永远无法结算。
    available = (row['active_flag'] and row['enabled'] and row['generation'] == row['downloader_generation']
                 if removing else online(row))
    return (available and _granted(row, ref['action'])
            and row['generation'] == ref['generation'] and row['task_generation'] == ref['task_generation']
            and row['downloader_id'] == ref['downloader_id'] and row['info_hash'] == ref['info_hash'])


def _same(database, task, snap):
    """完整哈希、创建时间、目录和文件逐项绑定才视为同一远端任务。"""
    if not snap or snap.info_hash != task['info_hash'] or snap.hash_version != task['hash_version']:
        return False
    spec, files = pt_ingest.binding(database, task['id'])
    return bool(spec and pt_ingest.consistent(spec, files, snap))


def _matches(action, snap):
    """协议受理不能替代动作后的实际状态。无法证明完成时继续保留未知。"""
    if action == 'remove_keep_files':
        return snap is None
    if snap is None:
        return False
    if action == 'verify':
        return snap.download_state == 'checking'
    if action == 'stop':
        return snap.download_state == 'paused' or snap.seeding_state == 'stopped'
    if action == 'start':
        return (snap.download_state in ('pending', 'downloading')
                or snap.seeding_state in ('seeding', 'uploading', 'stalled', 'tracker_error')
                or (snap.download_state == 'completed' and snap.seeding_state == 'not_ready'))
    return False


def _finish(conn, receipt, ref, status, reason=None):
    """只保存匿名业务结果，绝不抄录下载器的 URL、错误或带密钥的原始响应。"""
    result = dict(task_id=str(ref['task_id']), action=ref['action'], state=status.value)
    if reason:
        result['reason'] = reason
    if status == OperationState.UNKNOWN:
        # 只读回查可以从网络错误恢复为等待状态，原因没变化时不要反复增加版本。
        payload = json.dumps([result])
        conn.execute("UPDATE pt_request_receipt SET state='unknown',results_json=?,revision=revision+1 "
                     "WHERE id=? AND (state='running' OR (state='unknown' AND results_json IS NOT ?))",
                     (payload, receipt['id'], payload))
    else:
        pt_receipts.finalize(conn, receipt['id'], state=status, results=[result])


def _claim(state, receipt, ref):
    """发送前提交不可重试的检查点。仅释放授权不发网络，可在本事务直接完成。"""
    with state.database.write_transaction(notify=False) as conn:
        conn.execute('BEGIN IMMEDIATE')
        if not conn.execute("SELECT 1 FROM pt_request_receipt WHERE id=? AND state='pending'",
                            (receipt['id'],)).fetchone():
            return False
        row = task_row(conn, ref['task_id'])
        if (not _target(row, ref) or row['revision'] != ref['revision']
                or ref['action'] not in allowed(row) or state.pt.paused()):
            _finish(conn, receipt, ref, OperationState.FAILED, ACTION_DENIED)
            return False
        claimed = conn.execute("UPDATE pt_request_receipt SET state='running',revision=revision+1 "
                               "WHERE id=? AND state='pending'", (receipt['id'],)).rowcount
        if not claimed:
            return False
        if ref['action'] == 'release_control':
            pt_import_bindings.revoke(conn, row['id'], utc_now_text())
            conn.execute("UPDATE pt_client_task SET ownership='adopted_observe',revision=revision+1,"
                         "updated_at=? WHERE id=?", (utc_now_text(), row['id']))
            _finish(conn, receipt, ref, OperationState.SUCCEEDED)
            return False
        return True


def release_removed_target(conn, task_id: int) -> bool:
    """在调用方的写事务中解除已确认移除的未完成任务，也供逐条修复历史占用。"""
    # 仅凭 inactive、暂停或缺失都不能证明用户已移除。历史回执必须匹配同一任务代次和哈希。
    intent = conn.execute("""
        SELECT i.* FROM pt_download_intent i
        JOIN pt_client_task c ON c.id=i.client_task_id
        JOIN pt_target t ON t.id=i.target_id
        WHERE c.id=? AND c.active_flag=0 AND c.ownership='peach_managed'
          AND c.download_state IN ('pending','downloading','paused','error') AND c.seeding_state IN ('not_ready','stopped')
          AND t.target_state='reserved' AND i.submission_state='submitted'
          AND i.downloader_id=c.downloader_id AND i.downloader_generation=c.downloader_generation
          AND (i.info_hash IS NULL OR i.info_hash=c.info_hash)
          AND NOT EXISTS (SELECT 1 FROM pt_task_file f WHERE f.client_task_id=c.id AND f.asset_id IS NOT NULL)
          AND NOT EXISTS (SELECT 1 FROM pt_organization_plan p WHERE p.client_task_id=c.id
                          AND p.organization_state IN ('writing','verified','registered'))
          AND EXISTS (
            SELECT 1 FROM pt_request_receipt r
            WHERE r.actor='owner' AND r.operation=? AND r.state='succeeded' AND r.finalized_at IS NOT NULL
              AND json_extract(r.business_ref_json,'$.action')='remove_keep_files'
              AND json_extract(r.business_ref_json,'$.task_id')=c.id
              AND json_extract(r.business_ref_json,'$.downloader_id')=c.downloader_id
              AND json_extract(r.business_ref_json,'$.generation')=c.downloader_generation
              AND json_extract(r.business_ref_json,'$.task_generation')=c.task_generation
              AND json_extract(r.business_ref_json,'$.info_hash')=c.info_hash)
    """, (task_id, OPERATION)).fetchone()
    if not intent:
        return False
    # submitted 也受活跃目标唯一索引约束。复用取消事务同时释放目标，保留原请求回执与文件关联。
    from .pt_replacement import transfer
    pt_submission.change(conn, dict(intent), 'cancelled', reason='TASK_REMOVED')
    transfer(conn, intent)
    return True


def _record(state, receipt, ref, snap, reason):
    """回读确认后与回执同事务更新镜像，移除任务只解除关联并保留血缘及原件。"""
    with state.database.write_transaction(notify=False) as conn:
        conn.execute('BEGIN IMMEDIATE')
        row = task_row(conn, ref['task_id'])
        if not _target(row, ref, removing=ref['action'] == 'remove_keep_files'):
            reason = 'CLIENT_TASK_CHANGED'
        if reason:
            _finish(conn, receipt, ref, OperationState.UNKNOWN, reason)
            return
        stamp = utc_now_text()
        if snap is None:
            conn.execute("UPDATE pt_client_task SET active_flag=0,revision=revision+1,updated_at=? WHERE id=?",
                         (stamp, row['id']))
        else:
            conn.execute("UPDATE pt_client_task SET download_state=?,seeding_state=?,revision=revision+1,"
                         "observed_at=?,updated_at=? WHERE id=?",
                         (snap.download_state, snap.seeding_state, stamp, stamp, row['id']))
        _finish(conn, receipt, ref, OperationState.SUCCEEDED)
        if snap is None and ref['action'] == 'remove_keep_files':
            release_removed_target(conn, ref['task_id'])
    if snap is None:
        BUDGETER.release(f"task:{row['id']}")


def _send(client, action, info_hash):
    """仅明确拒绝属于已知失败，响应丢失或格式错误须等待只读回查。"""
    try:
        result = client.control(action, info_hash)
        return result.accepted
    except DownloaderError as exc:
        return exc.kind not in (AUTH_FAILED, CIRCUIT_OPEN, INVALID_ARGUMENT, REQUEST_REJECTED)
    except (V1Error, OSError, ValueError):
        return True


def _missed_verify(state, receipt, task, snap):
    """错过短暂校验态时，只有原任务仍完整且稳定、身份未变才能终结本次核验。"""
    if (receipt['state'] != 'unknown' or not snap or snap.download_state != 'completed'
            or snap.error_kind or snap.raw_state == 'moving' or snap.seeding_state == 'unknown'
            or datetime.now(UTC) - datetime.fromisoformat(receipt['created_at']) < timedelta(seconds=60)):
        return False
    return _same(state.database, task, snap) and all(
        entry.completed == entry.size for entry in snap.files if entry.selected)


def _execute(state, receipt):
    """只允许 pending 发出一次 RPC。提交检查点后即便进程中断，也只能核对。"""
    ref = json.loads(receipt['business_ref_json'])
    pending = receipt['state'] == 'pending'
    if pending and ref['action'] == 'release_control':
        _claim(state, receipt, ref)
        return
    with state.database.read_connection() as conn:
        task = task_row(conn, ref['task_id'])
    try:
        if not _target(task, ref, removing=not pending and ref['action'] == 'remove_keep_files'):
            raise V1Error(ACTION_DENIED, status_code=403)
        client = state.pt.adapters.client(task['downloader_id'], generation=ref['generation'])
        if pending:
            if new_id := ref.get('replacement_id'):
                # 新种必须仍是已核验的本机任务且已经排队、传输或完成，暂停或失联都保留旧种。
                with state.database.read_connection() as conn:
                    new = task_row(conn, new_id)
                    busy = new_id in busy_ids(conn, exclude_receipt=receipt['id'])
                if (busy or not online(new) or new['ownership'] != 'peach_managed'
                        or new['downloader_id'] != task['downloader_id'] or new['info_hash'] == task['info_hash']):
                    raise V1Error(ACTION_DENIED, status_code=403)
                live = client.inspect(new['info_hash'])
                if (not _same(state.database, new, live) or live.download_state not in ('pending', 'downloading', 'completed')
                        or live.error_kind):
                    raise V1Error(ACTION_DENIED, status_code=403)
            before = client.inspect(task['info_hash'])
            if ref.get('replacement_id') and (not before or before.download_state not in ('pending', 'downloading', 'paused', 'error')
                                               or before.seeding_state not in ('not_ready', 'stopped')):
                raise V1Error(ACTION_DENIED, status_code=403)
            if not _same(state.database, task, before) or _matches(ref['action'], before):
                raise V1Error(ACTION_DENIED, status_code=403)
            # 预览与执行间可能刚好下完。禁止依据过期的未完成状态删除已开始做种的任务。
            if (ref['action'] == 'remove_keep_files' and task['download_state'] != 'completed'
                    and (before.download_state == 'completed' or (before.progress or 0) >= 1)):
                raise V1Error(ACTION_DENIED, status_code=403)
            if 'unknown' in (before.download_state, before.seeding_state):
                raise V1Error(ACTION_DENIED, status_code=403)
    except (V1Error, OSError, ValueError, KeyError):
        with state.database.write_transaction(notify=False) as conn:
            _finish(conn, receipt, ref, OperationState.FAILED if pending else OperationState.UNKNOWN, ACTION_DENIED)
        return
    if pending:
        if not _claim(state, receipt, ref):
            return
        if not _send(client, ref['action'], task['info_hash']):
            with state.database.write_transaction(notify=False) as conn:
                _finish(conn, receipt, ref, OperationState.FAILED, ACTION_DENIED)
            return
    try:
        snap = client.inspect(task['info_hash'])
        if ref['action'] == 'verify' and _missed_verify(state, receipt, task, snap):
            # 校验不改变任务身份。回读仅能证明当前文件完整，不能把协议受理当作校验成功。
            with state.database.write_transaction(notify=False) as conn:
                conn.execute('BEGIN IMMEDIATE')
                if _target(task_row(conn, ref['task_id']), ref):
                    _finish(conn, receipt, ref, OperationState.FAILED, 'VERIFY_UNCONFIRMED')
            return
        # 下载器接单后可能仍返回旧状态。读到同一个任务、读不到任务和通信失败需要区分。
        reason = None
        if snap is not None and not _same(state.database, task, snap):
            reason = 'CLIENT_TASK_CHANGED'
        elif not _matches(ref['action'], snap):
            reason = 'CLIENT_STATE_PENDING' if snap is not None else 'CLIENT_TASK_MISSING'
    except (V1Error, OSError, ValueError, KeyError):
        snap, reason = None, 'CLIENT_READ_FAILED'
    _record(state, receipt, ref, snap, reason)


def _run(state, receipt):
    """首次执行绑定一个运行。未知只标记执行中断，不向运行表写业务状态。"""
    store = state.web_contract.task_runs
    run_id = receipt['run_id']
    if receipt['state'] == 'pending' and not run_id:
        run = store.start('pt-task-action', trigger='manual', total=1)
        if not run:
            return
        run_id = run.id
        with state.database.write_transaction(notify=False) as conn:
            pt_receipts.bind_run(conn, receipt['id'], run_id)
    try:
        _execute(state, receipt)
    finally:
        # 恢复期间运行可能已被清理；只读回执始终是操作查询的权威来源。
        if run_id and receipt['state'] != 'unknown':
            with state.database.read_connection() as conn:
                current = conn.execute("SELECT state FROM pt_request_receipt WHERE id=?",
                                       (receipt['id'],)).fetchone()
            outcome = current[0] if current else None
            if outcome in ('succeeded', 'failed'):
                store.progress(run_id, current=1, throttle=0)
            else:
                outcome = 'interrupted'
            store.finish(run_id, outcome)


def recover(state, operation_id=None):
    """后台线程定期恢复未决操作，HTTP 提交后也可单独唤醒一个操作。"""
    if not getattr(state, 'pt', None) or state.pt.paused() or not _WORKER.acquire(blocking=False):
        return
    try:
        with state.database.read_connection() as conn:
            rows = conn.execute(
                "SELECT * FROM pt_request_receipt WHERE actor='owner' AND operation=? AND state IN (?,?,?) "
                "AND (? IS NULL OR operation_id=?) ORDER BY state!='pending',id",
                (OPERATION, *_RUNNING, operation_id, operation_id)).fetchall()
        for receipt in rows:
            if state.pt.paused():
                break
            try:
                _run(state, receipt)
            except Exception as error:
                # 一个实例的异常不能阻塞其他任务；重试路径由持久检查点决定。
                _LOG.warning('PT task operation %d deferred (%s)', receipt['id'], type(error).__name__)
    finally:
        _WORKER.release()
