"""JAV 预览和 STRM 播放的共用上游请求，每一跳都重新校验目标。"""

from __future__ import annotations

import urllib.parse
from dataclasses import dataclass
from typing import Mapping

import httpx

from .user_agent import USER_AGENT
from .http import public_https_url, resolves_publicly

class FollowProxyError(RuntimeError):
    """上游存在但这一次代理不成立：状态码不对、重定向出界或传输失败。

    仅记录上游状态，向页面返回受控错误。
    """

    def __init__(self, message: str, *, status_code: int | None = None):
        super().__init__(message)
        self.status_code = status_code


@dataclass(frozen=True)
class ResolvedFollowMedia:
    """经调用方授权的播放地址与凭据范围。"""
    url: str
    referer: str | None = None
    headers: Mapping[str, str] | None = None
    #: (高度, URL) 按播放优先级排列；Iwara 的 Source 原画可以没有已知高度。
    #: 没有多档的来源留空，播放器据此只显示「原画」。
    qualities: tuple[tuple[int, str], ...] = ()
    #: 这条媒体允许落到哪些主机后缀。解析时已经按它校验过 `url`，代理层跟重定向
    #: 时还要再按它校验每一跳：`headers` 里可能带 Cookie / Bearer token，一旦上游
    #: 把我们指到别的主机，那些凭据就跟着送出去了。空表示不允许代理。
    allowed_hosts: tuple[str, ...] = ()
    #: 允许落到任意公网主机。给帖子里贴的第三方图床用：图站有几十家，白名单追不上；
    #: 这类媒体不带凭据取，跳到哪个公网主机都泄露不了什么，所以它与 `headers` 互斥。
    #: 边界由 `http.public_https_url` 与 `http.resolves_publicly` 守：明文、IP 字面量、
    #: 本机与局域网名字、解析到内网地址的主机仍然拒收。
    public_hosts: bool = False

    def __post_init__(self) -> None:
        if self.public_hosts and self.headers:
            raise ValueError("media with credentials cannot allow arbitrary public hosts")


# 历史条目可能还保存着第三方文件地址。该列表仅用于拒绝旧记录，不从正文提取链接。
_RETIRED_FILE_HOSTS = frozenset({
    "gofile.io", "mega.nz", "mega.io", "mediafire.com", "pixeldrain.com",
    "workupload.com", "catbox.moe", "1fichier.com", "dropbox.com",
    "drive.google.com", "docs.google.com", "1drv.ms", "onedrive.live.com",
    "sendspace.com", "bunkr.site", "bunkrr.su", "cyberdrop.me",
    "krakenfiles.com", "buzzheavier.com", "saint2.su", "swisstransfer.com",
    "wetransfer.com", "we.tl", "ufile.io", "zippyshare.com", "anonfiles.com",
    "qiwi.gg", "mixdrop.co", "gigafile.nu", "xgf.nu", "firestorage.jp",
    "terabox.com", "1024terabox.com", "pan.baidu.com", "123pan.com",
    "aliyundrive.com", "alipan.com", "pan.quark.cn", "lanzou.com",
    "lanzoui.com", "lanzoux.com", "yadi.sk", "disk.yandex.ru",
    "disk.yandex.com", "fileditch.com",
})


def is_retired_resource_url(url: str) -> bool:
    """按域名边界过滤旧文件分发地址和站内转发页，不访问目标网址。"""
    try:
        parsed = urllib.parse.urlsplit(str(url or ""))
        host = (parsed.hostname or "").casefold().rstrip(".")
    except ValueError:
        return False
    if host == "f95zone.to" or host.endswith(".f95zone.to"):
        return parsed.path.casefold().startswith("/masked/")
    return any(host == domain or host.endswith("." + domain) for domain in _RETIRED_FILE_HOSTS)


def _allowed_resource(url: str, hosts: tuple[str, ...]) -> bool:
    try:
        parsed = urllib.parse.urlsplit(url)
    except ValueError:
        return False
    host = (parsed.hostname or "").casefold()
    return (parsed.scheme == "https" and not parsed.username and not parsed.password
            and any(host == suffix or host.endswith("." + suffix) for suffix in hosts))


def _hop_allowed(target: ResolvedFollowMedia, url: str) -> bool:
    """代理的每一跳（含第一跳）都过这一关：白名单主机直接放行；公网模式还要域名字面
    像公网、解析出来也全是公网地址。解析放在连接前而不是解析时，是因为存量行的
    地址可能躺了几个月，域名早已换主。"""
    # 同样限制重定向目标，拒绝后无需查询 DNS 或发送任何凭据。
    if is_retired_resource_url(url):
        return False
    if _allowed_resource(url, tuple(target.allowed_hosts)):
        return True
    if not target.public_hosts or not public_https_url(url):
        return False
    return resolves_publicly(urllib.parse.urlsplit(url).hostname or "")


#: 代理层允许跟几跳重定向。归档站的主域会 302 到实际取文件的节点（2026-08-30 实测
#: kemono → n1.、coomer → n4.），所以必须跟；但每一跳都要重新过白名单。
MAX_PROXY_REDIRECTS = 3
_REDIRECT_STATUSES = frozenset({301, 302, 303, 307, 308})


def proxy_request_headers(target: ResolvedFollowMedia,
                          incoming: Mapping[str, str]) -> dict[str, str]:
    """代理请求要带的头。只透传范围请求相关的那两个，别的一律由这里决定。"""
    headers = {
        "User-Agent": USER_AGENT,
        "Accept": incoming.get("accept") or "*/*",
        "Accept-Encoding": "identity",
    }
    if target.referer:
        headers["Referer"] = target.referer
    headers.update(target.headers or {})
    for name in ("range", "if-range"):
        value = incoming.get(name)
        if value:
            headers[name.title()] = value
    return headers


def open_upstream(client: httpx.Client, method: str, target: ResolvedFollowMedia, *,
                  incoming: Mapping[str, str], allowed=None, accepted_statuses=(),
                  strip_credentials=False) -> httpx.Response:
    """打开上游媒体流；只在拿到可转发的 2xx 时返回。

    这里自己跟重定向而不是交给 client 的 `follow_redirects`：`target.headers` 可能
    带着 Cookie 或 Bearer token，httpx 跟跳时会把请求头一路带过去，上游只要回一个
    指向别处的 Location 就能把凭据换走。所以每一跳都重新过 `target.allowed_hosts`，
    出界直接失败，绝不带着凭据再发一次。

    非 2xx 同样在这里终止：上游的 403 页面、限流提示或错误 JSON 转发给播放器毫无
    用处，只会把上游的状态与正文（可能含主机名、提示语）原样交给浏览器。
    """
    if allowed is None and not target.allowed_hosts and not target.public_hosts:
        raise FollowProxyError("this media has no host allowlist for proxying")
    url = target.url
    headers = proxy_request_headers(target, incoming)
    response: httpx.Response | None = None
    for _ in range(MAX_PROXY_REDIRECTS + 1):
        if not (allowed(url) if allowed is not None else _hop_allowed(target, url)):
            raise FollowProxyError("media URL is outside the proxyable hosts" if url == target.url
                                   else "upstream redirected the media to an untrusted URL")
        request = client.build_request(method, url, headers=headers)
        if strip_credentials:
            for name in ('cookie', 'authorization', 'proxy-authorization'):
                request.headers.pop(name, None)
        response = client.send(request, stream=True, follow_redirects=False)
        if response.status_code not in _REDIRECT_STATUSES:
            break
        location = response.headers.get("location") or ""
        response.close()
        response = None
        url = urllib.parse.urljoin(url, location)
    if response is None:
        raise FollowProxyError("too many upstream redirects")
    if not 200 <= response.status_code < 300 and response.status_code not in accepted_statuses:
        status = response.status_code
        response.close()
        raise FollowProxyError(f"upstream returned HTTP {status}", status_code=status)
    return response
