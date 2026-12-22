"""v1 任务、操作回执、资产血缘与独立隐藏入口。"""
from __future__ import annotations

from datetime import UTC, datetime, timedelta
import json
import threading
from typing import Annotated, Literal

from fastapi import APIRouter, BackgroundTasks, Depends, Path, Request, Response
from pydantic import BaseModel, ConfigDict, Field

from . import pt_ingest, pt_receipts, pt_task_actions as actions, web_v1_common as common, web_v1_tasks as views
from .pt_sites.base import utc_now_text
from .pt_types import ACTION_DENIED, INVALID_INPUT, KEY_REUSED, NOT_FOUND, TARGET_BUSY, V1Error, VisibilityRequest

_ACCEPT = threading.Lock()
_DBID = Annotated[int, Path(gt=0, le=2**63 - 1)]


def _no_store(response: Response):
    """绝对路径、确认票据与操作回执均不得在代理中缓存。"""
    response.headers['Cache-Control'] = 'no-store'


router = APIRouter(prefix='/api/v1', dependencies=[Depends(_no_store)])
_READ = [Depends(common.require_v1_read)]
_WRITE = [Depends(common.require_v1_write)]


class Preview(BaseModel):
    """客户端只能选择公开动作，禁止传入哈希、原始 RPC 参数或删文件开关。"""

    model_config = ConfigDict(strict=True, extra='forbid')
    action: Literal['start', 'stop', 'verify', 'remove_keep_files', 'release_control']
    expected_revision: int = Field(gt=0, le=2**63 - 1)


class Command(Preview):
    """幂等键标识业务请求，票据仅证明本次授权。"""

    idempotency_key: str
    confirmation_id: str | None = Field(default=None, max_length=128)


class ActionLookup(BaseModel):
    """只接收原命令的请求键，不接受动作、授权票据或客户端指定的操作编号。"""

    model_config = ConfigDict(strict=True, extra='forbid')
    idempotency_key: str


class Visibility(VisibilityRequest):
    """禁止字符串真值或未知字段被当作隐藏命令。"""

    model_config = ConfigDict(strict=True, extra='forbid')
    reason: str | None = Field(default=None, max_length=500)


def _response(request, payload):
    """同一受理回执可重放，每个 HTTP 请求仍使用自己的追踪号。"""
    return dict(payload, request_id=common.v1_request_id(request))


@router.get('/tasks', dependencies=_READ)
def tasks(request: Request):
    """按当前会话和筛选条件分页返回任务中心的 PT 任务。"""
    return views.list_tasks(request)


@router.get('/tasks/{task_id}', dependencies=_READ)
def task(request: Request, task_id: _DBID):
    """查询单任务与相对文件名。"""
    return _response(request, views.detail(request, task_id))


def _authorize(request, conn, task_id, body):
    """重新读取当前代次和最终影响范围，不能信任客户端缓存的 allowed_actions。"""
    row = actions.task_row(conn, task_id)
    common.expect_revision(body.expected_revision, row['revision'])
    if task_id in actions.busy_ids(conn):
        raise V1Error(TARGET_BUSY, status_code=409)
    _, _, writable = views.observed_status(request.app.state, row)
    if not writable or body.action not in actions.allowed(row):
        raise V1Error(ACTION_DENIED, status_code=403)
    files = conn.execute("SELECT asset_id FROM pt_task_file WHERE client_task_id=?", (task_id,)).fetchall()
    impact = dict(task_id=str(task_id), action=body.action, downloader_label=row['label'],
                  asset_ids=sorted({f['asset_id'] for f in files if f['asset_id'] is not None}),
                  file_count=len(files), keep_files=True, remote_change=body.action != 'release_control')
    ref = dict(task_id=task_id, revision=row['revision'], action=body.action, downloader_id=row['downloader_id'],
               generation=row['generation'], task_generation=row['task_generation'], info_hash=row['info_hash'])
    digest = pt_receipts.request_digest(actions.OPERATION, dict(ref=ref, impact=impact))
    return impact, ref, ('owner', f'task:{task_id}', digest)


@router.post('/tasks/{task_id}/preview', dependencies=_WRITE)
def preview(request: Request, task_id: _DBID, body: Preview):
    """预览仅用于解除控制或保留文件移除任务，不触发网络操作。"""
    if body.action not in actions.CONFIRM:
        raise V1Error(INVALID_INPUT, status_code=422)
    with request.app.state.database.read_connection() as conn:
        conn.execute('BEGIN')
        impact, _, binding = _authorize(request, conn, task_id, body)
    deadline = datetime.now(UTC) + timedelta(seconds=common.CONFIRMATION_TTL_SECONDS)
    with _ACCEPT:
        token = common.confirmation_tickets(request).issue(*binding)
    return _response(request, dict(impact=impact, confirmation_id=token, expires_at=utc_now_text(deadline)))


def accept_replacement(request, runtime, replacement, params):
    """与普通移除共用预览票据锁。幂等重放不重复消费，校验失败不影响原任务。"""
    tickets = common.confirmation_tickets(request)
    token = replacement.confirmation_id
    binding = None

    def authorize(conn):
        """在意图受理事务中重新验证影响范围、权限、修订和有效期。"""
        nonlocal binding
        preview = Preview(action='remove_keep_files', expected_revision=replacement.expected_revision)
        impact, _, binding = _authorize(request, conn, replacement.task_id, preview)
        if impact['asset_ids'] or not tickets.valid(token, *binding):
            raise V1Error('PREVIEW_EXPIRED', status_code=410)
        return replacement.expected_revision

    with _ACCEPT:
        result = runtime.intents.create_intent(candidate_lookup=runtime.search.candidate, **params,
                                               replace_task_id=replacement.task_id, authorize_replace=authorize)
        if binding:
            tickets.consume(token, *binding)
        return result


def _accept(request, task_id, body):
    """单进程互斥区内先判定重放，再核票、提交和消费。回滚时保留原票。"""
    key = pt_receipts.validate_idempotency_key(body.idempotency_key)
    digest = pt_receipts.request_digest(actions.OPERATION, dict(task_id=task_id, action=body.action,
                                                               expected_revision=body.expected_revision))
    with _ACCEPT:
        tickets = common.confirmation_tickets(request)
        with request.app.state.database.write_transaction(notify=False) as conn:
            conn.execute('BEGIN IMMEDIATE')
            old = pt_receipts.find(conn, 'owner', actions.OPERATION, key)
            if old is not None:
                if old['request_digest'] != digest:
                    raise V1Error(KEY_REUSED, status_code=409)
                return json.loads(old['response_json']), False
            _, ref, binding = _authorize(request, conn, task_id, body)
            confirmed = body.action in actions.CONFIRM
            if confirmed and not body.confirmation_id:
                raise V1Error(ACTION_DENIED, status_code=403)
            if confirmed and not tickets.valid(body.confirmation_id, *binding):
                raise V1Error('PREVIEW_EXPIRED', status_code=410)
            operation_id = pt_receipts.issue_operation_id()
            response = dict(operation_id=operation_id)
            pt_receipts.accept(conn, actor='owner', operation=actions.OPERATION, idempotency_key=key,
                               digest=digest, response=response, operation_id=operation_id,
                               now=utc_now_text(), business_ref=ref)
        if confirmed:
            tickets.consume(body.confirmation_id, *binding)
    return response, True


@router.post('/tasks/{task_id}/actions', dependencies=_WRITE, status_code=202)
def submit(request: Request, task_id: _DBID, body: Command, background: BackgroundTasks):
    """202 只代表已提交回执，控制结果须由操作查询确认。"""
    result, created = _accept(request, task_id, body)
    if created:
        background.add_task(actions.recover, request.app.state, result['operation_id'])
    return _response(request, result)


@router.post('/tasks/{task_id}/actions/lookup', dependencies=_READ)
def lookup_action(request: Request, task_id: _DBID, body: ActionLookup):
    """受理响应丢失时按原键查回操作编号。只查本机，不重新投递下载器命令。"""
    key = pt_receipts.validate_idempotency_key(body.idempotency_key)
    with request.app.state.database.read_connection() as conn:
        receipt = pt_receipts.find(conn, 'owner', actions.OPERATION, key)
    if not receipt or json.loads(receipt['business_ref_json'])['task_id'] != task_id:
        raise V1Error('NOT_FOUND', status_code=404)
    return _response(request, dict(operation_id=receipt['operation_id']))


@router.get('/assets/{asset_id}/lineage', dependencies=_READ)
def lineage(request: Request, asset_id: _DBID):
    """逐请求校验配置来源，普通读会话不返回绝对路径。"""
    return _response(request, views.lineage(request, asset_id))


@router.put('/assets/{asset_id}/visibility', dependencies=_WRITE)
def visibility(request: Request, asset_id: _DBID, body: Visibility):
    """仅对已有 PT 血缘的资产更改隐藏行，不接触回收站、文件与远端任务。"""
    database = request.app.state.database
    with database.write_transaction(notify=False) as conn:
        conn.execute('BEGIN IMMEDIATE')
        if not conn.execute("SELECT 1 FROM pt_task_file WHERE asset_id=?", (asset_id,)).fetchone():
            raise V1Error(NOT_FOUND, status_code=404)
        changed = pt_ingest.apply_visibility(conn, asset_id, body.hidden, body.reason)
    if changed:
        database.after_commit()
    return _response(request, dict(asset_id=asset_id, hidden=body.hidden))


@router.get('/operations/{operation_id}', dependencies=_READ)
def operation(request: Request, operation_id: str):
    """查询管理主体自己的操作。"""
    return _response(request, views.operation(request, operation_id))
