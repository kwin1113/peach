"""Torznab 与 RSS 通道适配器（第 02 章「Torznab 与 RSS 统一解析与兼容合同」）。

Torznab 入口指向局域网或回环上的 Prowlarr / Jackett：所有请求显式
``trust_env=False``，防止本机代理环境变量劫持内网请求。RSS 订阅地址按外网
对待，客户端展开 ``**peach_proxy.client_options()``。

行为要点：
- ``t=caps`` 每站单独获取，缓存 24 小时，连接 ``revision`` 变化即时失效；
- ``t=search`` 按能力传 ``q`` / ``cat`` / ``limit`` / ``offset``；offset 增量
  是收到的原始条数，禁止用过滤后数量；短页、零条、重复页要区分；
- HTTP 200 也可能内嵌 XML 业务 ``<error>``，一律报告接口错误；
- ``guid`` 是入口内不透明 ID；标题、hash、guid 不混作同一种主键，没有站点
  稳定 ID 时仅做入口内去重（派生 ID 会带 ``id_source="derived"``）；
- 只有磁力且站点类型为 PT 时报「缺原始种子」，不调用磁力提交；
- 索引器 API 密钥按它的协议注入查询串，查询串不得进入访问日志。
"""
from __future__ import annotations

import hashlib
import logging
import threading
import time
from collections import OrderedDict
from dataclasses import dataclass
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from typing import Any
from urllib.parse import urlsplit

import httpx

from .. import peach_proxy
from ..pt_types import ConnectionKind, PromoEndKind
from . import xml_parser
from .base import (
    USER_AGENT,
    AcquisitionUnknown,
    AcquireAttempt,
    PagingMonitor,
    ProbeReport,
    SearchPage,
    SiteAdapter,
    SiteConnectionConfig,
    SiteError,
    SiteProtocolDrift,
    SiteRelease,
    TorrentSourceMissing,
    redact_url,
    redact_text,
    utc_now_text,
)
from .xml_parser import FeedBusinessError, FeedItem, FeedRejected

LOGGER = logging.getLogger("peach.pt_sites.torznab")

#: 搜索页长：50 与对端上限的较小值。
DEFAULT_PAGE_SIZE = 50
#: ``t=caps`` 缓存时长。
CAPS_TTL_MS = 24 * 3600 * 1000
#: 取原始种子的响应上限（与严格 Bencode 扫描器的上限一致）。
FETCH_CAP_BYTES = 16 * 1024 * 1024
#: 手动跳转次数上限（每跳重验来源）。
MAX_MANUAL_REDIRECTS = 2
REQUEST_TIMEOUT_S = 30.0

#: Torznab 能力快照的内存缓存：key 为 (endpoint, revision)。
_CAPS_CACHE: dict[tuple[str, int], tuple[int, xml_parser.CapsDoc]] = {}
_CAPS_LOCK = threading.Lock()


@dataclass(frozen=True)
class CapsSnapshot:
    """带采集时间的能力快照；持久化到 ``capabilities_json`` 由调用方负责。"""

    fetched_at_ms: int
    doc: xml_parser.CapsDoc

    def to_json(self) -> dict[str, Any]:
        return {
            "fetched_at_ms": self.fetched_at_ms,
            "search_available": self.doc.search_available,
            "supported_params": list(self.doc.supported_params),
            "categories": [{"id": item.id, "name": item.name} for item in self.doc.categories],
            "limit_max": self.doc.limit_max,
            "limit_default": self.doc.limit_default,
        }


class _ReleaseLinks:
    """每个连接独立保留短时取种地址，敏感链接不进入观测快照或账本。"""

    def __init__(self) -> None:
        """按观测顺序淘汰旧地址，避免长时间订阅无限增长。"""
        self._rows: OrderedDict[str, tuple[float, str]] = OrderedDict()
        self._lock = threading.Lock()

    def observe(self, item: FeedItem, now: float) -> tuple[str, str]:
        """返回入口内发布标识。带凭据的地址型 GUID 也只输出摘要。"""
        guid = item.guid.strip()
        if guid and not _is_http_url(guid) and not guid.startswith("magnet:"):
            key, source = guid, "site"
        else:
            value = guid or item.link or item.enclosure_url or item.title
            if not value:
                return "", "missing"
            key, source = hashlib.sha1(value.encode("utf-8", "replace")).hexdigest(), "derived"
        # 不把详情页当作磁力条目的种子，优先保留原始 enclosure。
        target = "" if _is_magnet(item) else item.enclosure_url or item.link
        with self._lock:
            self._rows.pop(key, None)
            if _is_http_url(target):
                self._rows[key] = (now + 900, target)
            while len(self._rows) > 4096:
                self._rows.popitem(last=False)
        return key, source

    def lookup(self, key: str, now: float) -> str:
        """只读解析已登记引用。重启或地址过期后须重新观测，不能猜测取种地址。"""
        # 兼容旧调用方已登记的直接地址，调用方仍须逐跳核准来源。
        if _is_http_url(key):
            return key
        with self._lock:
            entry = self._rows.get(key)
            if entry and now < entry[0]:
                return entry[1]
            self._rows.pop(key, None)
        raise TorrentSourceMissing("missing or expired enclosure, refresh the release")


class _HttpChannel:
    """有界 GET：按连接的出网边界开客户端，日志只出现脱敏地址。"""

    def __init__(self, config: SiteConnectionConfig, *,
                 transport: httpx.BaseTransport | None = None,
                 proxy_root=None, api_key: str | None = None) -> None:
        self._config = config
        self._transport = transport
        self._proxy_root = proxy_root
        self._api_key = api_key or None

    def options(self) -> dict[str, Any]:
        """Torznab 一律局域网直连（``trust_env=False``）；RSS 走外网代理设置。"""
        if self._config.kind == ConnectionKind.RSS:
            if self._transport is not None:
                return {"transport": self._transport, "trust_env": False}
            return peach_proxy.client_options(self._proxy_root)
        return {"trust_env": False, **({"transport": self._transport} if self._transport else {})}

    def fetch(self, url: str, *, cap: int, params: dict[str, str] | None = None) -> bytes:
        """有界流式读取一个文档；异常文本先脱敏再抛。"""
        try:
            with httpx.Client(**self.options(), headers={"User-Agent": USER_AGENT},
                              timeout=REQUEST_TIMEOUT_S) as client:
                with client.stream("GET", url, params=params) as response:
                    return self._read(response, cap)
        except httpx.HTTPError as error:
            raise SiteError(f"indexer request failed: {type(error).__name__}") from error

    def fetch_stream(self, url: str, *, validator, cap: int = FETCH_CAP_BYTES) -> bytes:
        """取原始种子字节：禁自动跳转，每跳经 ``validator`` 重验。"""
        current = url
        try:
            with httpx.Client(**self.options(), headers={"User-Agent": USER_AGENT},
                              timeout=REQUEST_TIMEOUT_S, follow_redirects=False) as client:
                for _hop in range(MAX_MANUAL_REDIRECTS + 1):
                    with client.stream("GET", current) as response:
                        if response.status_code in (301, 302, 303, 307, 308):
                            current = validator(response.headers.get("location", ""))
                            continue
                        if response.status_code != 200:
                            status = response.status_code
                            definite = 400 <= status < 500 and status not in (408, 429)
                            raise AcquisitionUnknown(
                                f"torrent fetch ended with HTTP {status}", definite=definite)
                        return self._read(response, cap)
        except httpx.HTTPError as error:
            raise AcquisitionUnknown(f"torrent fetch failed: {type(error).__name__}") from error
        raise SiteError("torrent address exceeded the manual redirect budget")

    def _read(self, response: httpx.Response, cap: int) -> bytes:
        if response.status_code != 200:
            raise SiteError(f"indexer returned HTTP {response.status_code}")
        chunks: list[bytes] = []
        total = 0
        for chunk in response.iter_bytes(chunk_size=16384):
            total += len(chunk)
            if total > cap:
                raise SiteError(f"indexer response exceeds {cap} bytes")
            chunks.append(chunk)
        return b"".join(chunks)

    def log_url(self, url: str) -> str:
        """给日志用的地址：查询串（含注入的 apikey）一律去掉。"""
        return redact_url(url)


class TorznabAdapter(SiteAdapter):
    """一个 Torznab 入口（Prowlarr / Jackett 单站出口）的适配器。"""

    kind = ConnectionKind.TORZNAB

    def __init__(self, config: SiteConnectionConfig, api_key: str | None, *,
                 transport: httpx.BaseTransport | None = None,
                 proxy_root=None, now_ms=time.time, sleeper=time.sleep) -> None:
        self._config = config
        self._api_key = api_key or None
        self._channel = _HttpChannel(config, transport=transport, proxy_root=proxy_root,
                                     api_key=self._api_key)
        self._now_ms = now_ms
        self._links = _ReleaseLinks()
        self._sleeper = sleeper
        self._endpoint = str(config.profile.get("endpoint") or config.endpoint_profile)

    # -- 能力 --------------------------------------------------------------

    def caps(self, *, force: bool = False) -> CapsSnapshot:
        """``t=caps``：24 小时缓存，连接版本变化即时失效。"""
        key = (self._endpoint, self._config.revision)
        now = int(self._now_ms() * 1000)
        with _CAPS_LOCK:
            cached = _CAPS_CACHE.get(key)
        if cached and not force and now - cached[0] < CAPS_TTL_MS:
            return CapsSnapshot(cached[0], cached[1])
        body = self._channel.fetch(self._endpoint, cap=xml_parser.MAX_FEED_BYTES,
                                   params=self._params({"t": "caps"}))
        try:
            doc = xml_parser.parse_caps(body)
        except FeedRejected as error:
            raise SiteProtocolDrift(f"caps rejected: {error.reason}") from error
        except FeedBusinessError as error:
            raise SiteError(redact_text(str(error), [self._api_key])) from error
        with _CAPS_LOCK:
            _CAPS_CACHE[key] = (now, doc)
        return CapsSnapshot(now, doc)

    def invalidate_caps(self) -> None:
        """连接重新配置后清缓存（revision 变化本身也会换 key）。"""
        with _CAPS_LOCK:
            _CAPS_CACHE.pop((self._endpoint, self._config.revision), None)

    # -- 适配器契约 --------------------------------------------------------

    def probe(self, *, keyword: str | None = None) -> ProbeReport:
        """测试连接 = 拉 ``t=caps``；不取种。"""
        try:
            snapshot = self.caps(force=True)
        except SiteError as error:
            return ProbeReport(source=self._config.name, search="blocked",
                               message=redact_text(str(error), [self._api_key]))
        search = "verified" if snapshot.doc.search_available else "unsupported"
        return ProbeReport(source=self._config.name, auth="verified", search=search)

    def search(self, keyword: str, *, categories: tuple[str, ...] = (),
               page: int = 1, page_size: int | None = None,
               monitor: PagingMonitor | None = None,
               offset: int | None = None) -> SearchPage:
        """``t=search``：一页原始条数推进 offset，重复页与短页要区分。"""
        snapshot = self.caps()
        params = {"t": "search"}
        if keyword:
            if "q" not in snapshot.doc.supported_params:
                raise SiteError("indexer does not declare q in supportedParams")
            params["q"] = keyword
        if categories:
            params["cat"] = ",".join(str(item) for item in categories)
        limit = page_size or DEFAULT_PAGE_SIZE
        if snapshot.doc.limit_max:
            limit = min(limit, snapshot.doc.limit_max)
        params["limit"] = str(limit)
        start = offset if offset is not None else max(0, (int(page) - 1) * limit)
        params["offset"] = str(start)
        body = self._channel.fetch(self._endpoint, cap=xml_parser.MAX_FEED_BYTES,
                                   params=self._params(params))
        feed = self._parse_search_body(body)
        releases = tuple(self._item_to_release(item) for item in feed.items)
        if monitor is not None:
            monitor.observe_offset(start, start + len(feed.items),
                                   [item.guid for item in feed.items])
        total = feed.total
        # total 已知：按「已取数 >= total」判定结束；total 缺失：短页即结束。
        complete = ((total is not None and start + len(feed.items) >= total)
                    or (total is None and len(feed.items) < limit))
        return SearchPage(releases=releases, source=self._config.name,
                          requested_page=int(page), raw_count=len(feed.items),
                          total_results=total, next_offset=start + len(feed.items),
                          complete=complete)

    def latest(self, *, page: int = 1, monitor: PagingMonitor | None = None) -> SearchPage:
        """Torznab 的最新列表：无关键词搜索即最近发布。"""
        return self.search("", page=page, monitor=monitor)

    def detail(self, remote_id: str) -> SiteRelease:
        """Torznab 无独立详情端点：按 ID 在已观测条目里复核属调用方职责。"""
        raise SiteError("torznab detail is served from cached observations")

    def resolve(self, attempt: AcquireAttempt) -> bytes:
        """按登记的取种尝试取回原始种子：重验来源与跳转，磁力一律拒绝。"""
        if not isinstance(attempt, AcquireAttempt) or not attempt.attempt_id:
            raise SiteError("resolve requires a registered acquire attempt")
        if attempt.connection_name != self._config.name:
            raise SiteError("acquire attempt belongs to a different connection")
        if attempt.remote_id.startswith("magnet:"):
            raise TorrentSourceMissing("indexer only offers a magnet link")
        target = self._links.lookup(attempt.remote_id, self._now_ms())
        validated = self._validate_source(target)
        return self._channel.fetch_stream(validated, validator=self._validate_source)

    def account(self) -> None:
        return None

    # -- 内部 --------------------------------------------------------------

    def _params(self, base: dict[str, str]) -> dict[str, str]:
        params = dict(base)
        if self._api_key:
            params["apikey"] = self._api_key
        return params

    def _parse_search_body(self, body: bytes):
        try:
            return xml_parser.parse_feed(body)
        except FeedRejected as error:
            raise SiteProtocolDrift(f"feed rejected: {error.reason}") from error
        except FeedBusinessError as error:
            # HTTP 200 也可能内嵌业务错误：报告接口错误，不当成空结果。
            raise SiteError(redact_text(str(error), [self._api_key])) from error

    def _item_to_release(self, item: FeedItem) -> SiteRelease:
        observed = utc_now_text(datetime.fromtimestamp(self._now_ms(), tz=timezone.utc))
        magnet_only = _is_magnet(item)
        remote_id, source = self._links.observe(item, self._now_ms())
        # Torznab 的倍率来自索引器翻译，截止语义（fixed/indefinite）无从判定：
        # 一律 unknown，不放行依赖优惠截止的自动任务（第 03 章仅免费规则）。
        return SiteRelease(
            remote_id=remote_id,
            observed_at=observed,
            id_source=source,
            title=item.title,
            size_bytes=item.size_bytes,
            seeders=item.seeders,
            leechers=item.leechers,
            published_at=_normalize_pub_date(item.published_at),
            download_factor=item.download_factor,
            upload_factor=item.upload_factor,
            promo_end_kind=PromoEndKind.UNKNOWN,
            promo_evidence={"factors_from": "torznab:attr",
                            "factor_present": item.download_factor is not None},
            magnet_only=magnet_only,
        )

    def _validate_source(self, url: str) -> str:
        """取种前重验来源：仅 http/https、无用户信息、主机在登记的入口集合内。"""
        try:
            parts = urlsplit(url)
        except ValueError as error:
            raise SiteProtocolDrift("enclosure address is unparseable") from error
        host = (parts.hostname or "").lower()
        allowed = self._allowed_hosts()
        host_ok = any(host == entry or host.endswith(f".{entry}") for entry in allowed)
        if parts.scheme not in ("http", "https") or not host or not host_ok \
                or parts.username or parts.password:
            raise SiteProtocolDrift(
                f"enclosure address outside the registered indexer surface ({redact_url(url)})")
        return url

    def _allowed_hosts(self) -> tuple[str, ...]:
        hosts = self._config.profile.get("allowed_hosts")
        if isinstance(hosts, (list, tuple)) and hosts:
            return tuple(str(item).lower() for item in hosts)
        host = urlsplit(self._endpoint).hostname if self._endpoint else None
        return (host.lower(),) if host else ()


class RssFeedAdapter(SiteAdapter):
    """RSS 增量通道：同一解析器（``xml_parser``），只声明增量发现能力。

    RSS 没有关键词搜索：``search`` 抛不支持；``latest`` 拉取整份订阅并按
    guid 在入口内去重。倍率字段缺失时保持 unknown，不放行依赖优惠的自动任务。
    """

    kind = ConnectionKind.RSS

    def __init__(self, config: SiteConnectionConfig, *, transport: httpx.BaseTransport | None = None,
                 proxy_root=None, now_ms=time.time) -> None:
        self._config = config
        self._channel = _HttpChannel(config, transport=transport, proxy_root=proxy_root)
        self._now_ms = now_ms
        self._links = _ReleaseLinks()
        self._endpoint = str(config.profile.get("endpoint") or config.endpoint_profile)
        self._seen: set[str] = set()

    def probe(self, *, keyword: str | None = None) -> ProbeReport:
        try:
            body = self._channel.fetch(self._endpoint, cap=xml_parser.MAX_FEED_BYTES)
            xml_parser.parse_feed(body)
        except (SiteError, FeedRejected, FeedBusinessError) as error:
            return ProbeReport(source=self._config.name, search="unsupported",
                               message=redact_text(str(error)))
        return ProbeReport(source=self._config.name, auth="verified",
                           search="unsupported", detail="unsupported",
                           resolve="unsupported")

    def search(self, keyword: str, *, categories: tuple[str, ...] = (),
               page: int = 1, page_size: int | None = None,
               monitor: PagingMonitor | None = None) -> SearchPage:
        raise SiteError("rss connections only declare incremental discovery")

    def latest(self, *, page: int = 1, monitor: PagingMonitor | None = None,
               full_page: bool = False) -> SearchPage:
        """持久订阅需要完整页以支持回滚和同 GUID 更新，旧入口仍按 GUID 增量返回。"""
        body = self._channel.fetch(self._endpoint, cap=xml_parser.MAX_FEED_BYTES)
        try:
            feed = xml_parser.parse_feed(body)
        except FeedRejected as error:
            raise SiteProtocolDrift(f"feed rejected: {error.reason}") from error
        except FeedBusinessError as error:
            raise SiteError(str(error)) from error
        # 去重只影响返回值。即使发布已见过，也刷新服务端的短时链接。
        fresh = []
        for item in feed.items:
            release = self._item_to_release(item)
            if full_page:
                fresh.append(release)
            elif release.remote_id and release.remote_id not in self._seen:
                self._seen.add(release.remote_id)
                fresh.append(release)
        return SearchPage(releases=tuple(fresh), source=self._config.name,
                          requested_page=1, returned_page=1, raw_count=len(feed.items),
                          complete=True)

    def detail(self, remote_id: str) -> SiteRelease:
        raise SiteError("rss connections do not provide release detail")

    def resolve(self, attempt: AcquireAttempt) -> bytes:
        """RSS 的 enclosure 受同一限制：重验来源后经注册主机取原始种子。"""
        if not isinstance(attempt, AcquireAttempt) or not attempt.attempt_id:
            raise SiteError("resolve requires a registered acquire attempt")
        if attempt.connection_name != self._config.name:
            raise SiteError("acquire attempt belongs to a different connection")
        target = self._links.lookup(attempt.remote_id, self._now_ms())
        validated = self._validate_source(target)
        return self._channel.fetch_stream(validated, validator=self._validate_source)

    def _item_to_release(self, item: FeedItem) -> SiteRelease:
        observed = utc_now_text(datetime.fromtimestamp(self._now_ms(), tz=timezone.utc))
        remote_id, source = self._links.observe(item, self._now_ms())
        return SiteRelease(
            remote_id=remote_id, id_source=source,
            observed_at=observed,
            title=item.title,
            size_bytes=item.size_bytes,
            published_at=_normalize_pub_date(item.published_at),
            magnet_only=_is_magnet(item),
            promo_evidence={"factors_from": "rss-no-promo-fields"},
        )

    def _validate_source(self, url: str) -> str:
        try:
            parts = urlsplit(url)
        except ValueError as error:
            raise SiteProtocolDrift("enclosure address is unparseable") from error
        host = (parts.hostname or "").lower()
        origin = urlsplit(self._endpoint).hostname if self._endpoint else None
        origin_host = (origin or "").lower()
        if parts.scheme not in ("http", "https") or not host or not origin_host \
                or (host != origin_host and not host.endswith(f".{origin_host}")) \
                or parts.username or parts.password:
            raise SiteProtocolDrift(
                f"enclosure address outside the registered feed origin ({redact_url(url)})")
        return url


def _is_magnet(item: FeedItem) -> bool:
    return (item.enclosure_url or item.link).startswith("magnet:")


def _is_http_url(value: str) -> bool:
    try:
        parts = urlsplit(value)
    except ValueError:
        return False
    return parts.scheme in ("http", "https") and bool(parts.hostname)


def _normalize_pub_date(value: str | None) -> str | None:
    """RSS 的 RFC 822 日期转账本时间；解析失败保持 None。"""
    if not value:
        return None
    try:
        moment = parsedate_to_datetime(value)
    except (TypeError, ValueError):
        return None
    if moment.tzinfo is None:
        moment = moment.replace(tzinfo=timezone.utc)
    return utc_now_text(moment.astimezone(timezone.utc))
