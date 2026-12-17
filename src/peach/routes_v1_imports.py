"""存量接管 C 级入口。候选保存在有界会话中，重启后未确认的预览失效。"""
from __future__ import annotations

from datetime import UTC, datetime, timedelta
import json
import threading
import time
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, Request, Response
from pydantic import BaseModel, ConfigDict, Field

from . import pt_imports, pt_receipts, web_v1_common as common
from .pt_sites.base import utc_now_text
from .pt_types import ACTION_DENIED, INVALID_INPUT, KEY_REUSED, PREVIEW_EXPIRED, V1Error, opaque_id

_LOCK = threading.Lock()
_TTL = 600
_Key = Annotated[str, Field(pattern='^[1-9][0-9]{0,18}$')]


def _no_store(response: Response):
    """候选和票据不允许代理缓存。"""
    response.headers['Cache-Control'] = 'no-store'


router = APIRouter(prefix='/api/v1', dependencies=[Depends(common.require_v1_config), Depends(_no_store)])


class Preview(BaseModel):
    """只接受已配置的对象 ID，绝不接受客户端路径和下载器 URL。"""

    model_config = ConfigDict(strict=True, extra='forbid')
    downloader_id: _Key
    mapping_ids: list[_Key] = Field(min_length=1, max_length=100)


def _get(request, key):
    """读缓存前检查单调时钟，游标缓存寿命不能延长接管会话。"""
    cache = getattr(request.app.state, 'import_previews', {})
    value = cache.get(key)
    if not value or value['deadline'] <= time.monotonic():
        cache.pop(key, None)
        raise V1Error(PREVIEW_EXPIRED, status_code=410)
    return value


def _page(request, key, value):
    """翻页只读取同一份脱敏快照。"""
    return dict(common.paginate(request, value['rows'], scope='imports:'+key),
                preview_id=key, revision=1, expires_at=value['expires_at'], counts=value['counts'])


@router.post('/imports/preview')
def preview(request: Request, body: Preview):
    """预览不签票、不写库，所有候选均需用户另行选择。"""
    ids = list(map(int, body.mapping_ids))
    if max(*ids, int(body.downloader_id)) >= 2**63 or len(set(ids)) != len(ids):
        raise V1Error(INVALID_INPUT, status_code=422)
    state = request.app.state
    stamp, rows, proofs = pt_imports.scan(state, int(body.downloader_id), ids)
    key = opaque_id('import_')
    counts = dict(total=len(rows), review=sum(bool(r['conflicts']) for r in rows),
                  existing=sum(bool(r['existing_task_id']) for r in rows))
    now = time.monotonic()
    value = dict(rows=rows, proofs=proofs, stamp=stamp, counts=counts, deadline=now+_TTL,
                 expires_at=utc_now_text(datetime.now(UTC)+timedelta(seconds=_TTL)))
    with _LOCK:
        if not hasattr(state, 'import_previews'):
            state.import_previews = {}
        cache = state.import_previews
        while cache and (len(cache) >= 16 or cache[next(iter(cache))]['deadline'] <= now):
            cache.pop(next(iter(cache)))
        cache[key] = value
    return _page(request, key, value)


@router.get('/imports/{preview_id}')
def page(request: Request, preview_id: str):
    """分页重新验证配置来源，不重取下载器明细。"""
    with _LOCK:
        value = _get(request, preview_id)
    return _page(request, preview_id, value)


class Choice(BaseModel):
    """每个任务权限独立。控制下载器从无默认授权。"""

    model_config = ConfigDict(strict=True, extra='forbid')
    candidate_id: str = Field(min_length=1, max_length=128)
    ownership: Literal['adopted_observe', 'adopted_index', 'adopted_manage']
    actions: list[Literal['start', 'stop', 'verify', 'remove_keep_files']] = Field(default_factory=list, max_length=4)


class Selection(BaseModel):
    """跨页选择归属于同一预览版本。"""

    model_config = ConfigDict(strict=True, extra='forbid')
    choices: list[Choice] = Field(min_length=1)
    expected_revision: int = Field(gt=0)


class Confirm(Selection):
    """确认参数不可替换为浏览器自行拼装的任务信息。"""

    preview_id: str = Field(max_length=128)
    confirmation_id: str = Field(max_length=128)
    idempotency_key: str


def _digest(key, body):
    """勾选顺序和票据本身不改变业务摘要。"""
    choices = sorted((dict(candidate_id=c.candidate_id, ownership=c.ownership, actions=sorted(c.actions))
                      for c in body.choices), key=lambda c: c['candidate_id'])
    return pt_receipts.request_digest(pt_imports.OPERATION, dict(preview_id=key, choices=choices,
                                                                revision=body.expected_revision))


def _selected(value, body):
    """只信任服务端快照，拒绝重复、跨页拼接其他预览、以观察权限夹带控制等请求。"""
    common.expect_revision(body.expected_revision, 1)
    selected = {choice.candidate_id: choice for choice in body.choices}
    if len(selected) != len(body.choices) or not selected.keys() <= value['proofs'].keys():
        raise V1Error(INVALID_INPUT, status_code=422)
    rows = []
    for row in value['rows']:
        choice = selected.get(row['candidate_id'])
        if not choice:
            continue
        if (choice.ownership not in row['allowed_ownership']
                or bool(choice.actions) != (choice.ownership == pt_imports.MANAGE)
                or len(set(choice.actions)) != len(choice.actions)
                or not set(choice.actions) <= set(row['allowed_actions'])):
            raise V1Error(ACTION_DENIED, status_code=403)
        rows.append(row)
    return rows


@router.post('/imports/{preview_id}/confirmation')
def confirmation(request: Request, preview_id: str, body: Selection):
    """最终改选替换旧票，影响范围包括共享文件和其他受影响的任务。"""
    with _LOCK:
        value = _get(request, preview_id)
        rows = _selected(value, body)
        with request.app.state.database.read_connection() as conn:
            pt_imports.recheck(conn, value['stamp'])
        digest = _digest(preview_id, body)
        token = common.confirmation_tickets(request).issue('owner', pt_imports.OPERATION, digest)
        value['token'] = token
    impact = {level: sum(c.ownership == 'adopted_'+level for c in body.choices)
              for level in ('observe', 'index', 'manage')}
    impact.update(total=len(rows), actions=sorted({a for c in body.choices for a in c.actions}),
                  shared_files=sorted({f for r in rows for f in r['shared_files']}),
                  affected_tasks=sorted({k for r in rows for k in r['affected_tasks']}))
    expires = datetime.now(UTC)+timedelta(seconds=common.CONFIRMATION_TTL_SECONDS)
    return dict(impact=impact, confirmation_id=token, expires_at=utc_now_text(expires),
                request_id=common.v1_request_id(request))


def _accept(request, body):
    """受理只落地可恢复的任务指纹与授权范围。先查重，提交成功后再消耗票据。"""
    state = request.app.state
    key = pt_receipts.validate_idempotency_key(body.idempotency_key)
    digest = _digest(body.preview_id, body)
    tickets = common.confirmation_tickets(request)
    binding = ('owner', pt_imports.OPERATION, digest)
    with state.database.write_transaction(notify=False) as conn:
        conn.execute('BEGIN IMMEDIATE')
        old = pt_receipts.find(conn, 'owner', pt_imports.OPERATION, key)
        if old:
            if old['request_digest'] != digest:
                raise V1Error(KEY_REUSED, status_code=409)
            return json.loads(old['response_json'])
        value = _get(request, body.preview_id)
        if value.get('token') != body.confirmation_id or not tickets.valid(body.confirmation_id, *binding):
            raise V1Error(PREVIEW_EXPIRED, status_code=410)
        _selected(value, body)
        pt_imports.recheck(conn, value['stamp'])
        items = [dict(c.model_dump(), proof=value['proofs'][c.candidate_id]) for c in body.choices]
        response = dict(operation_id=pt_receipts.issue_operation_id())
        pt_receipts.accept(conn, actor='owner', operation=pt_imports.OPERATION, idempotency_key=key,
                           digest=digest, response=response, operation_id=response['operation_id'],
                           now=utc_now_text(), business_ref=dict(stamp=value['stamp'], items=items))
    tickets.consume(body.confirmation_id, *binding)
    value['token'] = None
    return response


@router.post('/imports/confirm', status_code=202)
def confirm(request: Request, body: Confirm):
    """同一请求即使响应丢失，也只触发一份可恢复的本地接管。"""
    with _LOCK:
        response = _accept(request, body)
    request.app.state.pt.imports.set()
    return dict(response, request_id=common.v1_request_id(request))
