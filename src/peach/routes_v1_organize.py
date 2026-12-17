"""入库整理接口。只接收任务、映射、远端索引与规则版本，禁止传入任意路径。"""
from __future__ import annotations

from datetime import UTC, datetime, timedelta
import threading
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, Path, Request
from pydantic import BaseModel, ConfigDict, Field

from . import pt_organize as engine, pt_receipts, web_v1_common as common
from .pt_sites.base import utc_now_text
from .pt_types import INVALID_INPUT, OrganizationState, V1Error

router = APIRouter(prefix='/api/v1/organization')
_ACCEPT = threading.Lock()
_READ = [Depends(common.require_v1_read)]
_WRITE = [Depends(common.require_v1_write)]
_ID = Annotated[str, Field(pattern=r'^[1-9][0-9]{0,17}$')]
_PLAN_ID = Annotated[int, Path(gt=0, le=2**63-1)]


class Preview(BaseModel):
    """只接受第一版模板与非负远端索引。"""

    model_config = ConfigDict(extra='forbid', strict=True)
    task_id: _ID
    mapping_id: _ID
    strategy: Literal['index_in_place', 'hardlink', 'copy']
    selected_files: list[Annotated[int, Field(ge=0)]] | None = None
    template_revision: int = Field(ge=1, le=1)


def _summary(row):
    """列表不携带文件清单或票据。"""
    return dict(plan_id=str(row['id']), client_task_id=str(row['client_task_id']),
                mapping_id=str(row['mapping_id']), strategy=row['strategy'],
                organization_state=row['organization_state'], conflict_count=row['conflict_count'],
                revision=row['revision'], updated_at=row['updated_at'])


def _detail(request, row, ctx):
    """检查点内部路径、原始指纹与下载器信息不进入 R 级视图。"""
    fields = ('file_index', 'remote_index', 'kind', 'source_rel_path', 'target_rel_path', 'size_bytes',
              'created_here', 'state', 'reason')
    items = [{k: item[k] for k in fields if k in item} for item in ctx['items']]
    return dict(_summary(row), request_id=common.v1_request_id(request), items=items,
                revertible=row['organization_state'] == 'registered' and row['strategy'] != 'index_in_place',
                revert_phase=ctx.get('revert_phase'), conflicts=ctx['conflicts'],
                required_bytes=ctx['required_bytes'], expires_at=ctx['expires_at'])


def _binding(row):
    """绑定最终文件、版本和代次，票据不保存明文内容。"""
    digest = pt_receipts.request_digest('pt.organization.apply',
                                        dict(revision=row['revision'], items=row['items_json']))
    return 'owner', f"organization:{row['id']}", digest


@router.get('/plans', dependencies=_READ)
def plans(request: Request, task_id: _ID | None = None, organization_state: OrganizationState | None = None):
    """按最近变更时间倒序查询当前管理主体的计划。"""
    with request.app.state.database.read_connection() as conn:
        rows = conn.execute("SELECT * FROM pt_organization_plan WHERE (? IS NULL OR client_task_id=?) "
                            "AND (? IS NULL OR organization_state=?) ORDER BY updated_at DESC,id DESC",
                            (task_id, task_id, organization_state, organization_state)).fetchall()
    return common.paginate(request, [_summary(row) for row in rows], scope='organization')


@router.get('/plans/{plan_id}', dependencies=_READ)
def detail(request: Request, plan_id: _PLAN_ID):
    """只读回查不会刷新确认票据。"""
    with request.app.state.database.read_connection() as conn:
        return _detail(request, *engine.plan(conn, plan_id))


@router.post('/preview', dependencies=_WRITE)
def preview(request: Request, body: Preview):
    """生成十分钟计划和六十秒一次性确认，冲突计划不发票。"""
    try:
        row, ctx = engine.preview(request.app.state, int(body.task_id), int(body.mapping_id),
                                  body.strategy, body.selected_files, body.template_revision)
    except (ValueError, KeyError, OSError) as exc:
        raise V1Error(INVALID_INPUT, status_code=422) from exc
    result = _detail(request, row, ctx)
    if row['organization_state'] != 'planned':
        return dict(result, confirmation_id=None, confirmation_expires_at=None)
    deadline = datetime.now(UTC) + timedelta(seconds=common.CONFIRMATION_TTL_SECONDS)
    token = common.confirmation_tickets(request).issue(*_binding(row))
    return dict(result, confirmation_id=token, confirmation_expires_at=utc_now_text(deadline))


class Revert(BaseModel):
    """撤回只需要计划修订与新的业务键。"""

    model_config = ConfigDict(strict=True, extra='forbid')
    expected_revision: int = Field(gt=0)
    idempotency_key: str


class Apply(Revert):
    """确认既有计划时额外提供对象与预览票据。"""

    plan_id: _ID
    confirmation_id: str


@router.post('/apply', dependencies=_WRITE, status_code=202)
def apply(request: Request, body: Apply):
    """确认最终预览，成功提交后消费票据并唤醒独立工作线程。"""
    return _submit(request, int(body.plan_id), body, engine.APPLY)


@router.post('/plans/{plan_id}/revert', dependencies=_WRITE, status_code=202)
def revert(request: Request, plan_id: _PLAN_ID, body: Revert):
    """回切后中断的计划仅允许继续清理，不再执行正向整理。"""
    return _submit(request, plan_id, body, engine.REVERT)


def _validate(conn, row, ctx, operation, tickets, body):
    """校验修订、当前授权以及未完成操作，撤回不重签原预览票据。"""
    common.expect_revision(body.expected_revision, row['revision'])
    if operation == engine.REVERT:
        if (row['organization_state'] != 'registered' or row['strategy'] == 'index_in_place'
                or engine.busy(conn, row['id'])):
            raise V1Error('REVERT_BLOCKED', status_code=409)
        return None
    binding = _binding(row)
    if (row['organization_state'] != 'planned' or ctx['expires_at'] <= utc_now_text()
            or not tickets.valid(body.confirmation_id, *binding)):
        raise V1Error('PREVIEW_EXPIRED', status_code=410)
    task, _ = engine.authorize(conn, row['client_task_id'], row['mapping_id'], row['strategy'])
    common.expect_revision(ctx['task_revision'], task['revision'])
    return binding


def _submit(request, plan_id, body, operation):
    """重放先于验票，SQLite 提交成功才消耗单次授权。"""
    state = request.app.state
    key = pt_receipts.validate_idempotency_key(body.idempotency_key)
    params = dict(plan_id=plan_id, expected_revision=body.expected_revision)
    digest = pt_receipts.request_digest(operation, params)
    tickets = common.confirmation_tickets(request)
    with _ACCEPT:
        with state.database.write_transaction(notify=False) as conn:
            conn.execute('BEGIN IMMEDIATE')
            old = pt_receipts.find(conn, 'owner', operation, key)
            if old:
                if old['request_digest'] != digest:
                    raise V1Error('KEY_REUSED', status_code=409)
                return dict(operation_id=old['operation_id'], request_id=common.v1_request_id(request))
            row, ctx = engine.plan(conn, plan_id)
            binding = _validate(conn, row, ctx, operation, tickets, body)
            if not getattr(state, 'pt', None) or state.pt.paused():
                raise V1Error('ACTION_DENIED', status_code=403)
            operation_id = pt_receipts.issue_operation_id()
            engine.save(conn, plan_id, ctx, 'writing' if binding else 'registered')
            pt_receipts.accept(conn, actor='owner', operation=operation, digest=digest, idempotency_key=key,
                               response=dict(operation_id=operation_id), now=utc_now_text(),
                               operation_id=operation_id, business_ref=params)
        if binding:
            tickets.consume(body.confirmation_id, *binding)
    state.pt.organize.set()
    return dict(operation_id=operation_id, request_id=common.v1_request_id(request))
