"""Web 请求的本机访问判断；配置与本地播放器共用。"""
from __future__ import annotations

import ipaddress
import os
from urllib.parse import urlsplit

from fastapi import Request

from . import distribution, listening, proxy_trust, tunnel

from .ai_endpoints import is_private_lan


def managed_configuration() -> bool:
    """托盘或无桌面入口负责消费配置保存后的重载标记。"""
    return (distribution.standalone() or os.environ.get("PEACH_TRAY_MANAGED") == "1"
            or os.environ.get("PEACH_HEADLESS_MANAGED") == "1")


def actual_source(request: Request) -> str | None:
    """实际来源主机：经可信代理时是转发链解析出的来源，否则是原始对端。

    第 11 章要求登录限流、同源检查与登录 Cookie 共用这一份结果；
    `proxy_trust` 的中间件在每个请求上只解析一次。
    """
    return proxy_trust.verdict_for(request).actual


def original_client_host(request: Request) -> str | None:
    """代理头改写之前的原始对端；诊断与登录限流取证用。"""
    return proxy_trust.original_peer(request)


def trusted_proxy_request(request: Request) -> bool:
    """请求是否经可信网关转发（来源判定可用，不含信任开关与私网要求）。"""
    return proxy_trust.verdict_for(request).via_trusted_proxy


def approved_external_origin(request: Request) -> tuple[str, str, int | None] | None:
    """核准的外部 Origin 三元组（协议, 主机, 端口）；仅可信链且无冲突时存在。"""
    return proxy_trust.verdict_for(request).external_origin


def tunnel_forwarded(request: Request) -> bool:
    """隧道转发请求按公网来源处理。"""
    return tunnel.from_edge(getattr(request.app.state, "tunnel", None), request.headers)


def loopback_client(request: Request) -> bool:
    """只认直接连接本机回环地址的请求，不把代理连接算作本机操作。"""
    if not request.client or tunnel_forwarded(request):
        return False
    if any(header.startswith("x-forwarded-") or header in {"forwarded", "cf-connecting-ip"}
           for header in request.headers):
        return False
    try:
        return (ipaddress.ip_address(request.client.host).is_loopback
                and listening.is_loopback(request.url.hostname or ""))
    except ValueError:
        return False


def _ai_local_address(host: str) -> bool:
    try:
        address = ipaddress.ip_address(host)
    except ValueError:
        return False
    if isinstance(address, ipaddress.IPv6Address) and address.ipv4_mapped:
        address = address.ipv4_mapped
    return address.is_loopback or address.is_link_local or is_private_lan(address)


def private_ai_client(request: Request) -> bool:
    """Saved AI connections require a direct private peer and a private entry point."""
    if (not request.client or not _ai_local_address(request.client.host) or tunnel_forwarded(request)
            or any(header == "forwarded" or header.startswith(("x-forwarded-", "cf-")) for header in request.headers)):
        return False
    settings = request.app.state.settings
    mdns = (getattr(settings, "mdns_name", "") or "").lower().rstrip(".").removesuffix(".local")
    public = (getattr(settings, "tunnel_hostname", "") or "").lower().rstrip(".")

    def private_host(host):
        host = (host or "").lower().rstrip(".")
        return host != public and (host == "localhost" or (bool(mdns) and host == mdns + ".local") or _ai_local_address(host))

    try:
        if not private_host(request.url.hostname):
            return False
        for header in ("origin", "referer"):
            value = request.headers.get(header)
            if value and value != "null" and not private_host(urlsplit(value).hostname):
                return False
    except ValueError:
        return False
    return True


def host_ai_client(request: Request) -> bool:
    """Recognize the host's own browser on either loopback or its bound LAN address."""
    if loopback_client(request):
        return True
    server = request.scope.get("server")
    return bool(request.client and server and request.client.host == server[0] and local_client(request))


def local_client(request: Request) -> bool:
    """桌面限本机，Docker 允许本机与私有网络，拒绝代理转发。"""
    if not request.client or tunnel_forwarded(request):
        return False
    server = request.scope.get("server")
    try:
        peer = ipaddress.ip_address(request.client.host)
        bound = ipaddress.ip_address(server[0]) if server else None
    except ValueError:
        bound = None
        try:
            peer = ipaddress.ip_address(request.client.host)
        except ValueError:
            return False
    if os.environ.get("PEACH_HEADLESS_MANAGED") == "1":
        if any(header.startswith("x-forwarded-") or header in {"forwarded", "cf-connecting-ip"}
               for header in request.headers):
            return False
        return peer.is_loopback or (peer.is_private and not any((
            peer.is_link_local, peer.is_reserved, peer.is_unspecified, peer.is_multicast,
        )))
    if not peer.is_loopback and (peer != bound or peer.is_unspecified):
        return False
    # Host 由客户端填写，不能证明调用方在本机：本机判定只看上面的连接地址，
    # 这里只核对入口是托盘配置的域名或绑定地址。
    if managed_configuration():
        name = request.app.state.settings.mdns_name.lower().removesuffix(".local")
        hosts = {"127.0.0.1", "localhost", "::1", f"{name}.local"}
        if bound and not bound.is_unspecified:
            hosts.add(str(bound))
        if (request.url.hostname or "").lower().rstrip(".") not in hosts:
            return False
    return True
