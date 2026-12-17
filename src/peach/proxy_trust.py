"""反向代理转发链的信任判定（T003 第 11 章「代理来源与配置权限」）。

入口处只解析一次可信链：ASGI 中间件在代理头改写 `scope["client"]` 之前保留原始
对端，随后按 `FORWARDED_ALLOW_IPS` 判定网关可信性、从右向左取第一个不受信任的
来源作为实际来源，并核对外部协议/主机/端口与登记入口的一致性。结果作为一个
`SourceVerdict` 存进请求 scope，登录限流、同源检查、HTTPS Cookie 与 PT 配置权限
都读这一份，不在下游重复解析。

判据要点：

- ``FORWARDED_ALLOW_IPS`` 只接受明确的地址或最小网段，``*`` 一律拒绝（解析期报错）。
- 直连地址不可信时忽略转发身份；携带转发头的直连请求不得回退为直连管理请求。
- 全为代理、来源缺失或与登记入口冲突时，配置与首次引导按拒绝处理（浏览不受影响）。
- 未登记外部入口（``PEACH_EXTERNAL_ORIGIN`` 未设置）时，可信链内的转发协议与
  ``Host`` 头即外部入口；``X-Forwarded-Host`` 与 ``Host`` 不一致视为冲突。
"""
from __future__ import annotations

import ipaddress
import os
import threading
from collections.abc import Mapping
from dataclasses import dataclass
from functools import lru_cache
from urllib.parse import urlsplit

from .ai_endpoints import is_private_lan

#: 可信网关清单环境变量；与 uvicorn 的同名变量保持一致。
FORWARDED_ALLOW_IPS_ENV = "FORWARDED_ALLOW_IPS"
#: 经可信代理执行配置动作的显式开关（第 11 章表格第三行）。
TRUST_PROXY_FOR_CONFIG_ENV = "PEACH_TRUST_PROXY_FOR_CONFIG"
#: 登记的外部入口，如 ``https://peach.example.test:8443``；未设置时不做登记核对。
EXTERNAL_ORIGIN_ENV = "PEACH_EXTERNAL_ORIGIN"

DEFAULT_TRUSTED_PROXIES = "127.0.0.1"

#: scope 里存放判定结果的键；中间件写入，下游用 `verdict_for` 读取。
SCOPE_VERDICT_KEY = "peach.proxy_source"
#: 代理头改写之前的原始对端（`(host, port)`）。
SCOPE_ORIGINAL_CLIENT_KEY = "peach.original_client"

_FORWARD_HEADER_NAMES = ("x-forwarded-for", "x-forwarded-proto", "x-forwarded-host",
                         "x-forwarded-port")
_SCHEMES = {"http", "https", "ws", "wss"}
_DEFAULT_PORTS = {"http": 80, "https": 443, "ws": 80, "wss": 443}


class TrustConfigurationError(ValueError):
    """受信网关清单无法安全使用（``*``、格式错误等），启动时应中止。"""


@lru_cache(maxsize=8)
def trusted_networks(raw: str) -> tuple:
    """解析逗号分隔的地址/网段清单；``*`` 与无法解析的条目直接报错。"""
    networks = []
    for item in raw.split(","):
        text = item.strip()
        if not text:
            continue
        if text == "*":
            raise TrustConfigurationError(
                "FORWARDED_ALLOW_IPS must list explicit gateways or subnets; '*' is not allowed")
        try:
            networks.append(ipaddress.ip_network(text, strict=False))
        except ValueError as exc:
            raise TrustConfigurationError(f"FORWARDED_ALLOW_IPS: invalid entry {text!r}") from exc
    return tuple(networks)


def trusted_networks_from_environ(environ: Mapping[str, str] | None = None) -> tuple:
    environment = os.environ if environ is None else environ
    return trusted_networks(environment.get(FORWARDED_ALLOW_IPS_ENV, DEFAULT_TRUSTED_PROXIES))


@lru_cache(maxsize=8)
def _registered_origin(raw: str) -> tuple | None:
    text = raw.strip()
    if not text:
        return None
    return origin_triple(*_split_url(text))


def _split_url(text: str) -> tuple[str, str, int | None]:
    try:
        parsed = urlsplit(text)
        port = parsed.port
    except ValueError:
        return "", "", None
    return parsed.scheme, parsed.hostname or "", port


def registered_origin_from_environ(environ: Mapping[str, str] | None = None) -> tuple | None:
    environment = os.environ if environ is None else environ
    return _registered_origin(environment.get(EXTERNAL_ORIGIN_ENV, ""))


def origin_triple(scheme: str, host: str, port: int | str | None) -> tuple[str, str, int | None] | None:
    """归一化协议/主机/端口成可比较三元组：默认端口折叠为 ``None``，非法输入返回 ``None``。"""
    if not scheme or not host:
        return None
    scheme_text = str(scheme).strip().lower()
    if scheme_text not in _SCHEMES:
        return None
    host_text = str(host).strip().rstrip(".").lower()
    if host_text.startswith("[") and host_text.endswith("]"):
        host_text = host_text[1:-1]
    try:
        port_number = int(port) if port not in (None, "") else None
    except (TypeError, ValueError):
        return None
    if port_number is not None and not 1 <= port_number <= 65535:
        return None
    if port_number == _DEFAULT_PORTS.get(scheme_text):
        port_number = None
    return scheme_text, host_text, port_number


def is_private_source(host: str) -> bool:
    """实际来源是否本机或私网管理段：回环、链路本地、RFC1918 与 ULA。"""
    try:
        address = ipaddress.ip_address((host or "").strip().strip("[]"))
    except ValueError:
        return False
    if isinstance(address, ipaddress.IPv6Address) and address.ipv4_mapped is not None:
        address = address.ipv4_mapped
    return bool(address.is_loopback or address.is_link_local or is_private_lan(address))


def _host_in_networks(host: str, networks) -> bool:
    try:
        address = ipaddress.ip_address((host or "").strip().strip("[]"))
    except ValueError:
        return False
    return any(address in network for network in networks)


def _optional_port(text: str) -> int | None:
    if text and text.isdigit() and 1 <= int(text) <= 65535:
        return int(text)
    return None


def _parse_entry(text: str) -> tuple[str, int | None]:
    text = text.strip()
    if text.startswith("[") and "]" in text:
        host, _, tail = text.partition("]")
        return host[1:], _optional_port(tail[1:])
    if text.count(":") == 1:
        host, _, port_text = text.partition(":")
        if _optional_port(port_text) is not None or port_text.isdigit():
            return host, _optional_port(port_text)
        return text, None
    return text, None


def parse_forwarded_for(raw: str) -> tuple[tuple[str, int | None], ...]:
    """``X-Forwarded-For`` 的逐项 ``(host, port)``；空白条目丢弃。"""
    return tuple(parsed for parsed in (_parse_entry(chunk) for chunk in raw.split(",")) if parsed[0])


def _host_port_of(header_value: str) -> tuple[str, int | None]:
    return _parse_entry((header_value or "").strip())


@dataclass(frozen=True)
class SourceVerdict:
    """一次请求的来源判定结果；字段集合是内部契约，仅供本模块与 Web 层读取。"""

    original: str
    actual: str
    port: int | None = None
    via_trusted_proxy: bool = False
    forwarded_present: bool = False
    untrusted_forwarded: bool = False
    all_proxy: bool = False
    source_missing: bool = False
    entry_conflict: bool = False
    external_scheme: str | None = None
    external_host: str | None = None
    external_port: int | None = None

    @property
    def actual_private(self) -> bool:
        return is_private_source(self.actual)

    @property
    def identity_usable(self) -> bool:
        """实际来源能否作为身份依据（不可信转发头或来源缺失都不可）。

        登记入口冲突（``entry_conflict``）不影响身份本身：它只拒绝配置与首次
        引导（第 11 章第 2 条），浏览与读取照常。
        """
        return not (self.untrusted_forwarded or self.source_missing)

    @property
    def config_usable(self) -> bool:
        """来源链能否进入配置级判定（第 11 章表格；冲突与全为代理同样拒绝）。"""
        if not self.identity_usable or self.entry_conflict:
            return False
        return not (self.via_trusted_proxy and self.all_proxy)

    @property
    def external_origin(self) -> tuple[str, str, int | None] | None:
        """核准的外部 Origin 三元组；仅可信链且无冲突时存在。"""
        if not self.via_trusted_proxy or self.entry_conflict or not self.external_host:
            return None
        scheme = (self.external_scheme or "http").replace("ws", "http")
        return origin_triple(scheme, self.external_host, self.external_port)


def _walk_chain(entries, networks) -> tuple[str, int | None, bool]:
    """从右向左取第一个不受信任的来源；全为代理时回退最左一项并标记。"""
    for host, port in reversed(entries):
        if not _host_in_networks(host, networks):
            return host, port, False
    host, port = entries[0]
    return host, port, True


def _entry_pieces(headers: Mapping[str, str]) -> tuple[str, str, str, str, int | None]:
    proto = (headers.get("x-forwarded-proto") or "").split(",")[0].strip().lower()
    forwarded_host = (headers.get("x-forwarded-host") or "").split(",")[0].strip()
    port_text = (headers.get("x-forwarded-port") or "").split(",")[0].strip()
    host_header = (headers.get("host") or "").strip()
    host_name, host_port = _host_port_of(host_header)
    return proto, forwarded_host, port_text, host_name, host_port


def _resolve_external(headers, registered, scope_scheme: str) -> tuple[str | None, str | None, int | None, bool]:
    """计算外部入口三元组并核对登记一致性；返回冲突标记。"""
    proto, forwarded_host, port_text, host_name, host_port = _entry_pieces(headers)
    scheme = proto if proto in _SCHEMES else None
    external_host = host_name or (forwarded_host or "")
    if not external_host:
        external_host = None
    external_port = _optional_port(port_text) or host_port
    if registered is None:
        # 未登记入口：可信链内的转发协议与 Host 即外部入口；XFH 与 Host 不一致视为冲突。
        if forwarded_host:
            forwarded_name, _ = _host_port_of(forwarded_host)
            if host_name and forwarded_name and forwarded_name.lower() != host_name.lower():
                return scheme, external_host, external_port, True
        return scheme or scope_scheme, external_host, external_port, False
    registered_scheme, registered_host, registered_port = registered
    conflicts = []
    if scheme is not None and (scheme, registered_host, registered_port) != registered:
        conflicts.append("proto")
    if forwarded_host:
        forwarded_name, forwarded_port = _host_port_of(forwarded_host)
        triple = origin_triple(registered_scheme, forwarded_name, forwarded_port)
        if triple is not None and triple != registered:
            conflicts.append("forwarded-host")
    if host_name:
        triple = origin_triple(registered_scheme, host_name, external_port if external_port else registered_port)
        if triple is not None and triple != registered:
            conflicts.append("host")
    return (scheme or registered_scheme), (external_host or registered_host), external_port, bool(conflicts)


def resolve_source(original: str | None, headers: Mapping[str, str], networks,
                   registered: tuple | None = None, *, scope_scheme: str = "http") -> SourceVerdict:
    """纯函数判定：原始对端 + 请求头 + 受信网段 + 登记入口 → 来源判定。"""
    original_host = (original or "").strip()
    forwarded_present = any(headers.get(name) for name in _FORWARD_HEADER_NAMES) or bool(headers.get("forwarded"))
    if not _host_in_networks(original_host, networks):
        # 直连地址不可信：忽略转发身份，也不把这种请求当成直连管理请求。
        return SourceVerdict(original=original_host, actual=original_host,
                             forwarded_present=forwarded_present, untrusted_forwarded=forwarded_present,
                             external_scheme=scope_scheme)
    entries = parse_forwarded_for(headers.get("x-forwarded-for") or "")
    if not entries:
        # 可信对端但没有任何来源可用：携带转发头时按来源缺失拒绝配置判定。
        return SourceVerdict(original=original_host, actual=original_host,
                             via_trusted_proxy=forwarded_present, forwarded_present=forwarded_present,
                             source_missing=forwarded_present, external_scheme=scope_scheme)
    actual, port, all_proxy = _walk_chain(entries, networks)
    scheme, host, external_port, conflict = _resolve_external(headers, registered, scope_scheme)
    return SourceVerdict(original=original_host, actual=actual, port=port,
                         via_trusted_proxy=True, forwarded_present=True, all_proxy=all_proxy,
                         source_missing=not actual, entry_conflict=conflict,
                         external_scheme=scheme, external_host=host, external_port=external_port)


def _scope_headers(scope) -> dict[str, str]:
    collected: dict[str, list[str]] = {}
    for name, value in scope.get("headers") or []:
        key = name.decode("latin1").lower()
        collected.setdefault(key, []).append(value.decode("latin1"))
    return {key: ", ".join(values) for key, values in collected.items()}


class ProxyTrustMiddleware:
    """在应用边界解析一次转发链：保留原始对端、按可信链还原实际来源与外部入口。

    语义与 uvicorn 的 `ProxyHeadersMiddleware` 对齐（受信时改写 `client` 与
    `scheme`，全为代理回退最左一项），在此之上补齐原始对端保留、登记入口核对与
    判定结果落 scope。可信网段支持 CIDR，``*`` 在解析期即被拒绝。
    """

    def __init__(self, app, *, networks=None, registered=None):
        self.app = app
        self._networks = networks
        self._registered = registered

    async def __call__(self, scope, receive, send):
        if scope["type"] not in ("http", "websocket"):
            await self.app(scope, receive, send)
            return
        scope[SCOPE_ORIGINAL_CLIENT_KEY] = scope.get("client")
        verdict = self._verdict(scope)
        scope[SCOPE_VERDICT_KEY] = verdict
        if verdict.via_trusted_proxy and verdict.actual:
            original_port = (scope.get("client") or (None, None))[1]
            scope["client"] = (verdict.actual, verdict.port if verdict.port is not None else original_port)
            scheme = verdict.external_scheme
            if scheme in _SCHEMES:
                if scope["type"] == "websocket":
                    scheme = scheme.replace("http", "ws")
                scope["scheme"] = scheme
        await self.app(scope, receive, send)

    def _verdict(self, scope) -> SourceVerdict:
        client = scope.get("client") or (None, None)
        networks = self._networks if self._networks is not None else trusted_networks_from_environ()
        registered = self._registered if self._registered is not None else registered_origin_from_environ()
        return resolve_source(client[0], _scope_headers(scope), networks, registered,
                              scope_scheme=scope.get("scheme") or "http")


def verdict_for(request) -> SourceVerdict:
    """读取当前请求的来源判定；中间件未覆盖时按原始对端现场推导（不放宽）。

    兼容没有 `scope` 的鸭子类型请求（部分内部调用与旧测试直接拼请求对象）：
    此时按 `client` 属性与请求头现场推导，结论与中间件同一套规则。
    """
    scope = getattr(request, "scope", None)
    if isinstance(scope, dict):
        verdict = scope.get(SCOPE_VERDICT_KEY)
        if isinstance(verdict, SourceVerdict):
            return verdict
        client = scope.get(SCOPE_ORIGINAL_CLIENT_KEY) or scope.get("client") or (None, None)
        return resolve_source(client[0], dict(request.headers), trusted_networks_from_environ(),
                              registered_origin_from_environ(),
                              scope_scheme=scope.get("scheme") or "http")
    client = getattr(request, "client", None) or (None, None)
    return resolve_source(client[0], dict(getattr(request, "headers", {}) or {}),
                          trusted_networks_from_environ(), registered_origin_from_environ())


def original_peer(request) -> str | None:
    """代理头改写之前的原始对端主机；未经过中间件时退回当前 `client`。"""
    scope = getattr(request, "scope", None)
    client = None
    if isinstance(scope, dict):
        client = scope.get(SCOPE_ORIGINAL_CLIENT_KEY) or scope.get("client")
    if client is None:
        client = getattr(request, "client", None)
    return client[0] if client else None


#: 启动期校验受信清单：解析失败（含 ``*``）时给出明确错误，而不是静默放宽。
_BOOTSTRAP_LOCK = threading.Lock()


def validate_environment(environ: Mapping[str, str] | None = None) -> None:
    """部署引导时校验转发信任相关环境变量；无法安全使用时抛 `TrustConfigurationError`。"""
    with _BOOTSTRAP_LOCK:
        trusted_networks_from_environ(environ)
        registered = registered_origin_from_environ(environ)
        if registered is None:
            raw = (os.environ if environ is None else environ).get(EXTERNAL_ORIGIN_ENV, "")
            if raw.strip():
                raise TrustConfigurationError(
                    f"{EXTERNAL_ORIGIN_ENV}: cannot parse {raw!r} into an external origin")
