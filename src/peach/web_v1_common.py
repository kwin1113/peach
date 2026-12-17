"""`/api/v1` 的通用 HTTP 依赖、错误信封与一次性确认票据（第 15 章）。

路由模块互不 import，共享依赖集中在这里；业务模型在 `pt_types.py`。
P00 只交付底座：R/W/C 三档依赖、修订乐观锁、60 秒一次性票据、请求 ID
与兜底 404。PT 业务路由由 P07 起在 `api.py` 平铺挂载。

鉴权与代理来源都不在本模块重复实现：组合根（`api.py`）把 `routes_auth`
的鉴权器注入 `app.state.v1_authenticator`；P02 在 `app.state.v1_verify_config_source`
注入按请求执行的来源校验器 `verifier(request)`。注入缺失时按拒绝处理，不放宽。
"""
from __future__ import annotations

from collections import OrderedDict
import threading
import time
from typing import Any, Callable

from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse

from .pt_types import (
    ACTION_DENIED,
    CONFIG_SOURCE_UNVERIFIED,
    NOT_FOUND,
    READ_ONLY_REPLICA,
    REASON_MESSAGE_CODES,
    REVISION_CONFLICT,
    RETRYABLE_STATUSES,
    V1Error,
    opaque_id,
)

#: `/api/v1` 的路径前缀；异常与中间件按它分流，不影响旧 `/api` 形状。
V1_PREFIX = "/api/v1/"

#: v1 业务路由的平铺挂载点：P07 起的 `routes_v1_*` 与它同前缀，在 `api.py`
#: 中先于兜底路由和旧 catch-all 挂载。
v1_router = APIRouter(prefix="/api/v1")

#: 兜底路由：未知 `/api/v1` 路径也必须回嵌套错误信封，不落回旧格式。
v1_fallback_router = APIRouter(prefix="/api/v1")


def is_v1_path(path: str) -> bool:
    return path.startswith(V1_PREFIX)


def v1_request_id(request: Request) -> str:
    """本次请求的 `req_` ID：首取生成，之后同一请求复用同一个值。"""
    existing = getattr(request.state, "v1_request_id", None)
    if existing is None:
        existing = opaque_id("req_")
        request.state.v1_request_id = existing
    return existing


def error_body(request: Request, reason: str, *, status: int,
               message_code: str | None = None, params: dict | None = None,
               retryable: bool | None = None, next_action: str | None = None,
               current_revision: int | None = None) -> dict[str, Any]:
    """嵌套 `error` 对象：字段集合冻结（第 15 章），未知端不得增删。"""
    body: dict[str, Any] = {
        "code": reason,
        "message_code": message_code or REASON_MESSAGE_CODES.get(reason) or f"errors.pt.{_camel_case(reason)}",
        "message_params": dict(params or {}),
        "retryable": (status in RETRYABLE_STATUSES) if retryable is None else retryable,
        "next_action": next_action,
        "request_id": v1_request_id(request),
    }
    if current_revision is not None:
        body["current_revision"] = current_revision
    return body


def _camel_case(reason: str) -> str:
    head, *rest = reason.lower().split("_")
    return head + "".join(part.capitalize() for part in rest)


def v1_error_response(request: Request, reason: str, *, status: int,
                      message_code: str | None = None, params: dict | None = None,
                      retryable: bool | None = None, next_action: str | None = None,
                      current_revision: int | None = None,
                      headers: dict | None = None) -> JSONResponse:
    """`/api/v1` 错误响应：嵌套信封 + `Retry-After` 等头原样透传。"""
    return JSONResponse(
        {"error": error_body(request, reason, status=status, message_code=message_code,
                             params=params, retryable=retryable, next_action=next_action,
                             current_revision=current_revision)},
        status_code=status, headers=dict(headers or {}))


def require_v1_read(request: Request) -> None:
    """R 档：已认证的管理主体。鉴权器由组合根注入，缺失即拒绝。"""
    authenticator: Callable | None = getattr(request.app.state, "v1_authenticator", None)
    if authenticator is None:
        raise V1Error(ACTION_DENIED, status_code=403)
    authenticator(request)


def require_v1_write(request: Request) -> None:
    """W 档：R 加账本可写。只读副本上的写入回 409 READ_ONLY_REPLICA。"""
    require_v1_read(request)
    sync = getattr(request.app.state, "sync", None)
    if sync is not None and getattr(sync, "read_only", False):
        raise V1Error(READ_ONLY_REPLICA, status_code=409)


def require_v1_config(request: Request) -> None:
    """C 档：R 加按请求执行的来源校验（第 11 章）；变更、探测与接管写法再过 W。

    来源校验器 `app.state.v1_verify_config_source` 由 P02 注入，签名
    `verifier(request)`，不通过时由校验器自己抛 403。它必须逐请求执行：
    同一进程会同时收到局域网直连与公网隧道的请求，进程级静态结论不够用。
    P02 接入前校验器缺失，一律拒绝配置管理——先收紧，验证就绪后再放开。
    """
    require_v1_read(request)
    if request.method not in {"GET", "HEAD", "OPTIONS"}:
        require_v1_write(request)
    verifier = getattr(request.app.state, "v1_verify_config_source", None)
    if verifier is None:
        raise V1Error(CONFIG_SOURCE_UNVERIFIED, status_code=403)
    verifier(request)


def expect_revision(expected: int | None, current: int) -> int:
    """乐观锁：`expected_revision` 与受影响行的当前修订不符即 409。"""
    if expected is None or int(expected) != int(current):
        raise V1Error(REVISION_CONFLICT, {"expected": expected, "current": current},
                      status_code=409, current_revision=int(current))
    return int(current)


#: 一次性确认票据的有效期（秒）：破坏性动作预览后 60 秒内确认。
CONFIRMATION_TTL_SECONDS = 60.0


class ConfirmationTickets:
    """内存一次性票据：绑定主体、对象作用域与最终参数摘要。

    消费在进程内互斥区完成，一次有效；事务失败不消费（调用方在提交后再
    consume）。重启即失效，已受理的回执仍可查询（第 15 章）。
    """

    def __init__(self, ttl: float = CONFIRMATION_TTL_SECONDS):
        self._ttl = ttl
        self._lock = threading.Lock()
        self._tickets: dict[str, tuple[float, tuple[str, str, str]]] = {}

    def issue(self, actor: str, scope: str, digest: str) -> str:
        token = opaque_id("cfm_")
        with self._lock:
            self._sweep()
            self._tickets[token] = (time.monotonic() + self._ttl, (actor, scope, digest))
        return token

    def valid(self, token: str, actor: str, scope: str, digest: str) -> bool:
        """事务前只验绑定，受理失败的请求仍可在有效期内重试。"""
        with self._lock:
            self._sweep()
            entry = self._tickets.get(token)
            return entry is not None and entry[1] == (actor, scope, digest)

    def consume(self, token: str, actor: str, scope: str, digest: str) -> bool:
        """消费一张票据；绑定不符时不烧毁，留待持正确参数的那次调用。

        调用时序：先在互斥区外完成权限与回执准备，受理事务提交成功后才
        consume（第 15 章「事务失败不消费」）。过期票据在命中绑定时一并移除。
        """
        with self._lock:
            self._sweep()
            entry = self._tickets.get(token)
            if entry is None or entry[1] != (actor, scope, digest):
                return False
            del self._tickets[token]
        return entry[0] >= time.monotonic()

    def _sweep(self) -> None:
        now = time.monotonic()
        for token, (expires, _binding) in list(self._tickets.items()):
            if expires < now:
                del self._tickets[token]


def confirmation_tickets(request: Request) -> ConfirmationTickets:
    """票据实例挂在 app 上：测试里每个 app 各自一份，互不串票。"""
    tickets = getattr(request.app.state, "v1_confirmation_tickets", None)
    if tickets is None:
        tickets = ConfirmationTickets()
        request.app.state.v1_confirmation_tickets = tickets
    return tickets


@v1_fallback_router.api_route("/{path:path}", methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
                              include_in_schema=False, dependencies=[Depends(require_v1_read)])
def _v1_unmatched(path: str, request: Request) -> None:
    """未知 v1 路径的兜底：已认证主体拿到 404 信封，未认证先过 401，不泄露路径存在性。"""
    raise V1Error(NOT_FOUND, {"path": path}, status_code=404)


_PAGE_LOCK = threading.Lock()


def paginate(request: Request, items, *, scope: str) -> dict:
    """只缓存已脱敏的有序快照。每一页仍经路由鉴权，游标不能跨资源、筛选条件或应用复用。"""
    from .pt_sites.base import utc_now_text

    query = request.query_params
    raw = query.get("limit", "30")
    if not raw.isascii() or not raw.isdecimal() or len(raw) > 3 or not 1 <= int(raw) <= 100:
        raise V1Error("INVALID_INPUT", status_code=422)
    size = int(raw)
    binding = ("owner", scope, sorted((k, v) for k, v in query.multi_items() if k not in {"cursor", "limit"}))
    now = time.monotonic()
    token = query.get("cursor")
    with _PAGE_LOCK:
        state = request.app.state
        if not hasattr(state, "v1_pages"):
            state.v1_pages = OrderedDict()
        cache = state.v1_pages
        while cache and next(iter(cache.values()))[0] <= now:
            cache.popitem(last=False)
        if token is None:
            stamp, offset = utc_now_text(), 0
            rows = tuple(items)
            key = opaque_id("page_")
        else:
            key, _, pos = token.partition(".")
            snapshot = cache.get(key)
            if not snapshot or snapshot[1] != binding or pos not in snapshot[4]:
                raise V1Error("CURSOR_EXPIRED", status_code=410)
            _, _, stamp, rows, positions = snapshot
            offset = positions[pos]
        end = offset + size
        following = None
        if end < len(rows):
            if token is None:
                # 同一快照只存一次，限制进程保留的快照总量。重启或逐出后从首页重新取数。
                while cache and (len(cache) >= 64 or sum(len(v[3]) for v in cache.values()) + len(rows) > 50000):
                    cache.popitem(last=False)
                positions = {}
                cache[key] = now + 900, binding, stamp, rows, positions
            positions[str(end)] = end
            following = f"{key}.{end}"
    return {"items": list(rows[offset:end]), "next_cursor": following, "as_of": stamp,
            "request_id": v1_request_id(request)}
