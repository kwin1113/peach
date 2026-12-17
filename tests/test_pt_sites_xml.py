"""`pt_sites.xml_parser` 与 `pt_sites.torznab` 的行为验收（V03/V14）。

统一解析器：8 MiB 上限、拒绝 DOCTYPE/ENTITY（防 XXE）、total/offset、
enclosure、倍率全解析、命名空间前缀无关、HTTP 200 内嵌业务 error。
Torznab 适配器：``t=caps`` 24h 缓存、q 支持声明、offset 按原始条数推进、
短页/零条/重复页区分、apikey 注入且日志只见脱敏地址、磁力条目报缺原种、
局域网显式 ``trust_env=False``。RSS 通道共用解析器，只声明增量发现。
"""
from __future__ import annotations

import unittest
import uuid
from pathlib import Path

import httpx

from peach.pt_types import ConnectionKind, PromoEndKind
from peach.pt_sites import torznab, xml_parser
from peach.pt_sites.base import (
    AcquisitionUnknown,
    AcquireAttempt,
    PagingMonitor,
    SiteConnectionConfig,
    SiteError,
    SiteProtocolDrift,
    TorrentSourceMissing,
)
from peach.pt_sites.torznab import RssFeedAdapter, TorznabAdapter
from peach.pt_sites.xml_parser import FeedBusinessError, FeedRejected, parse_caps, parse_feed

FIXTURES = Path(__file__).resolve().parent / "fixtures" / "pt_sites"
INDEXER = "http://192.0.2.10:9696/prowlarr/1/api"
API_KEY = "torznab-unit-key"
#: RFC 5737 地址是文档保留段，测试里模拟局域网索引器。


class Router(httpx.MockTransport):
    """按路径段回放响应队列并记录请求（同一路径依次出队）。"""

    def __init__(self, routes: dict[str, list[httpx.Response] | httpx.Response] | None = None):
        self.requests: list[httpx.Request] = []
        self.routes = {key: ([value] if isinstance(value, httpx.Response) else list(value))
                       for key, value in (routes or {}).items()}
        super().__init__(self._handle)

    def add(self, key: str, *responses: httpx.Response) -> None:
        self.routes.setdefault(key, []).extend(responses)

    def _handle(self, request: httpx.Request) -> httpx.Response:
        self.requests.append(request)
        segments = request.url.path.split("/")
        for key, queue in self.routes.items():
            if key in segments and queue:
                response = queue.pop(0)
                response.request = request
                return response
        return httpx.Response(404, text="no route")


def fixture_response(name: str, status: int = 200) -> httpx.Response:
    return httpx.Response(status, content=(FIXTURES / name).read_bytes(),
                          headers={"Content-Type": "application/xml"})


def torznab_config(**profile) -> SiteConnectionConfig:
    name = f"tz-{uuid.uuid4().hex[:8]}"
    merged = {"endpoint": INDEXER, **profile}
    return SiteConnectionConfig(site_id="torznab:192.0.2.10", kind=ConnectionKind.TORZNAB,
                                name=name, label=name, account_key=name,
                                endpoint_profile=INDEXER, profile=merged)


def rss_config(**profile) -> SiteConnectionConfig:
    name = f"rss-{uuid.uuid4().hex[:8]}"
    merged = {"endpoint": "https://rss.example-test.net/feed", **profile}
    return SiteConnectionConfig(site_id="rss:rss.example-test.net", kind=ConnectionKind.RSS,
                                name=name, label=name, account_key=name,
                                endpoint_profile=merged["endpoint"], profile=merged)


class XmlParserTests(unittest.TestCase):
    def test_torznab_search_fixture_maps_every_field(self):
        feed = parse_feed((FIXTURES / "torznab-search.xml").read_bytes())
        self.assertEqual(feed.total, 2)
        self.assertEqual(feed.offset, 0)
        first, second = feed.items
        self.assertEqual(first.guid, "indexer-item-41")
        self.assertEqual(first.size_bytes, 8589934592)
        self.assertEqual((first.seeders, first.leechers), (12, 2))
        self.assertEqual(first.infohash, "0123456789abcdef0123456789abcdef01234567")
        self.assertEqual((first.download_factor, first.upload_factor), ("0", "1"))
        self.assertEqual(first.category, "6040")
        self.assertEqual(first.enclosure_url.endswith("item41.torrent"), True)
        self.assertFalse(second.infohash)
        self.assertEqual((second.download_factor, second.upload_factor), ("1", "2"))

    def test_namespace_prefix_change_does_not_break_attr_parsing(self):
        feed = parse_feed((FIXTURES / "torznab-search-prefixed.xml").read_bytes())
        # 命名空间前缀变化：通道级 total/offset 是元素，attr 前缀换成 tz:。
        self.assertEqual(feed.total, 1)
        self.assertEqual(feed.offset, 0)
        item = feed.items[0]
        self.assertEqual(item.seeders, 7)
        self.assertEqual(item.download_factor, "0.5")

    def test_doctype_and_entity_are_rejected_before_parsing(self):
        doctype = b'<?xml version="1.0"?><!DOCTYPE rss [<!ENTITY xxe SYSTEM "file:///etc/passwd">]>' \
                  b'<rss version="2.0"><channel><title>&xxe;</title></channel></rss>'
        for payload in (doctype, doctype.replace(b"DOCTYPE", b"doctype")):
            with self.subTest(markup="doctype"):
                with self.assertRaises(FeedRejected) as caught:
                    parse_feed(payload)
                self.assertEqual(caught.exception.reason, xml_parser.DTD_REJECTED)

    def test_oversized_and_malformed_input_is_rejected(self):
        with self.assertRaises(FeedRejected) as caught:
            parse_feed(b"<rss>" + b"x" * 64, max_bytes=32)
        self.assertEqual(caught.exception.reason, xml_parser.TOO_LARGE)
        with self.assertRaises(FeedRejected) as caught:
            parse_feed(b"not xml at all <")
        self.assertEqual(caught.exception.reason, xml_parser.MALFORMED)
        with self.assertRaises(FeedRejected) as caught:
            parse_feed(b"<unexpected><root/></unexpected>")
        self.assertEqual(caught.exception.reason, xml_parser.UNSUPPORTED_ROOT)

    def test_error_root_raises_the_business_error(self):
        with self.assertRaises(FeedBusinessError) as caught:
            parse_feed((FIXTURES / "torznab-error.xml").read_bytes())
        self.assertIn("Invalid API key", str(caught.exception))

    def test_caps_fixture_parses_ability_params_and_limits(self):
        caps = parse_caps((FIXTURES / "torznab-caps.xml").read_bytes())
        self.assertTrue(caps.search_available)
        self.assertEqual(caps.supported_params, ("q", "cat", "limit", "offset"))
        self.assertEqual((caps.limit_max, caps.limit_default), (100, 25))
        self.assertEqual([item.id for item in caps.categories], ["2000", "5000", "6000", "6040"])
        self.assertEqual(caps.categories[2].name, "Adult")


class TorznabAdapterTests(unittest.TestCase):
    def setUp(self) -> None:
        torznab._CAPS_CACHE.clear()

    def make(self, routes=None, **profile) -> tuple[TorznabAdapter, Router]:
        router = Router(routes)
        adapter = TorznabAdapter(torznab_config(**profile), API_KEY,
                                 transport=router, now_ms=lambda: 1_000.0)
        return adapter, router

    def caps_then(self, router: Router, *responses: httpx.Response) -> None:
        router.add("api", fixture_response("torznab-caps.xml"), *responses)

    def test_probe_requests_caps_with_apikey_and_reports_verified(self):
        adapter, router = self.make({"api": [fixture_response("torznab-caps.xml")]})
        report = adapter.probe()
        self.assertEqual((report.auth, report.search), ("verified", "verified"))
        request = router.requests[0]
        self.assertEqual(request.url.params["t"], "caps")
        self.assertEqual(request.url.params["apikey"], API_KEY)
        # 日志地址只剩 scheme://host/path：注入的 apikey 不进任何日志面。
        self.assertEqual(adapter._channel.log_url(str(request.url)),
                         "http://192.0.2.10:9696/prowlarr/1/api")

    def test_caps_are_cached_for_24h_and_invalidated_by_revision(self):
        adapter, router = self.make()
        self.caps_then(router, fixture_response("torznab-caps.xml"),
                       fixture_response("torznab-caps.xml"))
        first = adapter.caps()
        adapter.caps()
        self.assertEqual(len(router.requests), 1)
        changed = SiteConnectionConfig(
            site_id="torznab:192.0.2.10", kind=ConnectionKind.TORZNAB,
            name=adapter._config.name, label=adapter._config.label,
            account_key=adapter._config.account_key, endpoint_profile=INDEXER,
            profile={"endpoint": INDEXER}, revision=2)
        refreshed = TorznabAdapter(changed, API_KEY, transport=router, now_ms=lambda: 1_000.0)
        refreshed.caps()
        self.assertEqual(len(router.requests), 2)
        self.assertTrue(first.doc.search_available)

    def test_search_passes_supported_params_and_advances_offset_by_raw_count(self):
        adapter, router = self.make()
        self.caps_then(router, fixture_response("torznab-search.xml"))
        page = adapter.search("ABC", categories=("6040",))
        request = router.requests[-1]
        self.assertEqual(request.url.params["t"], "search")
        self.assertEqual(request.url.params["q"], "ABC")
        self.assertEqual(request.url.params["cat"], "6040")
        self.assertEqual(request.url.params["limit"], "50")
        self.assertEqual(request.url.params["offset"], "0")
        self.assertEqual(page.next_offset, 2)
        self.assertEqual(page.raw_count, 2)
        self.assertEqual(page.releases[0].remote_id, "indexer-item-41")
        self.assertEqual(page.releases[0].download_factor, "0")
        self.assertEqual(page.releases[0].promo_end_kind, PromoEndKind.UNKNOWN)

    def test_full_page_with_unreached_total_is_not_complete(self):
        more = (FIXTURES / "torznab-search.xml").read_bytes().replace(b'total="2"', b'total="9"')
        adapter, router = self.make()
        self.caps_then(router, httpx.Response(200, content=more))
        page = adapter.search("kw")
        self.assertEqual(page.total_results, 9)
        self.assertFalse(page.complete)

    def test_short_page_and_zero_page_are_distinguished_from_more_results(self):
        one_item = (
            '<?xml version="1.0" encoding="UTF-8"?>'
            '<rss version="2.0" xmlns:torznab="http://torznab.com/schemas/2015/feed">'
            "<channel><title>i</title>"
            "<item><title>only one</title><guid>g1</guid></item>"
            "</channel></rss>").encode()
        empty = b'<?xml version="1.0"?><rss version="2.0"><channel><title>e</title></channel></rss>'
        adapter, router = self.make()
        self.caps_then(router, httpx.Response(200, content=one_item),
                       httpx.Response(200, content=empty))
        short = adapter.search("kw")  # 请求 limit=50，只回了 1 条：短页即结束。
        self.assertEqual(short.raw_count, 1)
        self.assertTrue(short.complete)
        zero = adapter.search("kw", offset=10)
        self.assertEqual(zero.releases, ())
        self.assertTrue(zero.complete)

    def test_duplicate_offset_page_is_protocol_drift(self):
        adapter, router = self.make()
        self.caps_then(router, fixture_response("torznab-search.xml"),
                       fixture_response("torznab-search.xml"))
        monitor = PagingMonitor()
        adapter.search("kw", monitor=monitor)
        with self.assertRaises(SiteProtocolDrift):
            adapter.search("kw", offset=0, monitor=monitor)

    def test_keyword_search_requires_declared_q_support(self):
        no_q = FIXTURES.joinpath("torznab-caps.xml").read_bytes().replace(
            b'supportedParams="q,cat,limit,offset"', b'supportedParams="cat,limit,offset"')
        adapter, router = self.make({"api": [httpx.Response(200, content=no_q),
                                             fixture_response("torznab-search.xml")]})
        with self.assertRaises(SiteError):
            adapter.search("keyword")
        adapter.search("")  # 无关键词的最近列表不受影响
        self.assertEqual(len(router.requests), 2)

    def test_http_200_with_embedded_error_reports_the_interface_error(self):
        adapter, router = self.make()
        self.caps_then(router, fixture_response("torznab-error.xml"))
        with self.assertRaises(SiteError) as caught:
            adapter.search("kw")
        self.assertIn("Invalid API key", str(caught.exception))

    def test_items_without_guid_get_entry_scoped_derived_ids(self):
        body = ((FIXTURES / "torznab-search.xml").read_bytes()
                .replace(b"<guid", b"<guid-x").replace(b"</guid>", b"</guid-x>"))
        adapter, router = self.make()
        self.caps_then(router, httpx.Response(200, content=body))
        page = adapter.search("kw")
        self.assertEqual({item.id_source for item in page.releases}, {"derived"})
        self.assertTrue(all(len(item.remote_id) == 40 for item in page.releases))
        router.add("download", httpx.Response(200, content=b"derived"))
        row = page.releases[0]
        self.assertEqual(adapter.resolve(AcquireAttempt(
            "att", row.remote_id, row.observed_at, adapter._config.name)), b"derived")

    def test_release_id_resolves_only_a_fresh_observed_enclosure(self):
        """搜索不下载文件。凭据链接只在当前实例内短时有效。"""
        adapter, router = self.make({"download": httpx.Response(200, content=b"torrent")})
        # 在运行时生成临时令牌，只检查解析后对外暴露的发布对象和实际下载请求。
        token = uuid.uuid4().hex
        address = f"http://192.0.2.10:9696/download/item41.torrent?token={token}"
        body = (f"<rss><channel><item><title>ABC</title><guid>entry-41</guid>"
                f'<enclosure url="{address}" /></item></channel></rss>')
        self.caps_then(router, httpx.Response(200, text=body))
        row = adapter.search("ABC").releases[0]
        self.assertEqual(row.remote_id, "entry-41")
        self.assertNotIn(token, repr(row))
        self.assertEqual(len(router.requests), 2)
        attempt = AcquireAttempt("att", row.remote_id, row.observed_at, adapter._config.name)
        self.assertEqual(adapter.resolve(attempt), b"torrent")
        self.assertEqual(router.requests[-1].url.params["token"], token)
        adapter._now_ms = lambda: 100000.0
        with self.assertRaises(TorrentSourceMissing):
            adapter.resolve(attempt)
        self.assertEqual(len(router.requests), 3)

    def test_lan_requests_never_inherit_environment_proxies(self):
        adapter, _ = self.make({"api": fixture_response("torznab-caps.xml")})
        options = adapter._channel.options()
        self.assertIs(options.get("trust_env"), False)

    def test_rss_channel_expands_the_external_proxy_options(self):
        import tempfile

        with tempfile.TemporaryDirectory() as folder:
            adapter = RssFeedAdapter(rss_config(), proxy_root=Path(folder), now_ms=lambda: 1.0)
            options = adapter._channel.options()
        # 外网 RSS：展开 peach_proxy 的选项（空存储 = 跟随系统环境）。
        self.assertEqual(options, {"trust_env": True})

    def test_resolve_validates_the_indexer_surface_and_streams_bytes(self):
        adapter, router = self.make({"download": [httpx.Response(200, content=b"torrent-bytes")]})
        payload = adapter.resolve(AcquireAttempt("att", "http://192.0.2.10:9696/download/item41",
                                                 "2026-12-16T12:00:00.000Z", adapter._config.name))
        self.assertEqual(payload, b"torrent-bytes")
        off_surface = AcquireAttempt("att", "http://203.0.113.9:9696/download/item41",
                                     "2026-12-16T12:00:00.000Z", adapter._config.name)
        with self.assertRaises(SiteProtocolDrift):
            adapter.resolve(off_surface)
        with_credentials = AcquireAttempt("att", "http://user:pw@192.0.2.10:9696/download/x",
                                          "2026-12-16T12:00:00.000Z", adapter._config.name)
        with self.assertRaises(SiteProtocolDrift):
            adapter.resolve(with_credentials)
        self.assertEqual(len(router.requests), 1)

    def test_magnet_only_entries_report_missing_original_torrent(self):
        adapter, _ = self.make()
        attempt = AcquireAttempt("att", "magnet:?xt=urn:btih:0123456789abcdef0123456789abcdef01234567",
                                 "2026-12-16T12:00:00.000Z", adapter._config.name)
        with self.assertRaises(TorrentSourceMissing):
            adapter.resolve(attempt)

    def test_resolve_requires_registered_attempt(self):
        adapter, _ = self.make()
        with self.assertRaises(SiteError):
            adapter.resolve(None)  # type: ignore[arg-type]
        with self.assertRaises(SiteError):
            adapter.resolve(AcquireAttempt("", "x", "", adapter._config.name))

    def test_fetch_failure_is_acquisition_unknown(self):
        def break_transport(request):
            raise httpx.ConnectError("reset")
        adapter = TorznabAdapter(torznab_config(), API_KEY,
                                 transport=httpx.MockTransport(break_transport),
                                 now_ms=lambda: 1.0)
        with self.assertRaises(AcquisitionUnknown):
            adapter.resolve(AcquireAttempt("att", "http://192.0.2.10:9696/download/x",
                                           "t", adapter._config.name))


class RssFeedAdapterTests(unittest.TestCase):
    def make_feed(self) -> tuple[RssFeedAdapter, Router]:
        router = Router({"feed": [fixture_response("rss-feed.xml"),
                                  fixture_response("rss-feed.xml")]})
        adapter = RssFeedAdapter(rss_config(), transport=router, now_ms=lambda: 1.0)
        return adapter, router

    def test_latest_returns_new_items_and_dedupes_within_the_entry(self):
        adapter, router = self.make_feed()
        first = adapter.latest()
        self.assertEqual([item.remote_id for item in first.releases], ["rss-item-9", "rss-item-10"])
        self.assertTrue(first.releases[1].magnet_only)
        second = adapter.latest()
        self.assertEqual(second.releases, ())
        self.assertEqual(second.raw_count, 2)
        self.assertEqual(len(router.requests), 2)

    def test_rss_id_survives_deduplication_without_exposing_links(self):
        """增量去重仍刷新取种引用，纯磁力不能误当作 HTTP 地址。"""
        adapter, router = self.make_feed()
        first, second = adapter.latest().releases
        self.assertFalse(adapter.latest().releases)
        router.add("download", httpx.Response(200, content=b"rss"))
        attempt = AcquireAttempt("att", first.remote_id, first.observed_at, adapter._config.name)
        self.assertEqual(adapter.resolve(attempt), b"rss")
        with self.assertRaises(TorrentSourceMissing):
            adapter.resolve(AcquireAttempt("att", second.remote_id, "t", adapter._config.name))
        self.assertEqual(len(router.requests), 3)

    def test_published_dates_are_normalised_to_utc_text(self):
        adapter, _ = self.make_feed()
        page = adapter.latest()
        self.assertEqual(page.releases[0].published_at, "2026-12-16T07:30:00.000Z")
        self.assertIsNone(page.releases[0].download_factor)

    def test_search_is_not_declared_for_rss_channels(self):
        adapter, _ = self.make_feed()
        with self.assertRaises(SiteError):
            adapter.search("kw")

    def test_resolve_keeps_the_enclosure_within_the_feed_origin(self):
        router = Router({"download": [httpx.Response(200, content=b"rss-bytes")],
                         "feed": [fixture_response("rss-feed.xml")]})
        adapter = RssFeedAdapter(rss_config(), transport=router, now_ms=lambda: 1.0)
        attempt = AcquireAttempt("att", "https://rss.example-test.net/download/9.torrent",
                                 "t", adapter._config.name)
        self.assertEqual(adapter.resolve(attempt), b"rss-bytes")
        off_origin = AcquireAttempt("att", "https://other.example-test.net/download/9.torrent",
                                    "t", adapter._config.name)
        with self.assertRaises(SiteProtocolDrift):
            adapter.resolve(off_origin)
        self.assertEqual(len(router.requests), 1)

    def test_probe_reports_incremental_discovery_only(self):
        adapter, _ = self.make_feed()
        report = adapter.probe()
        self.assertEqual(report.auth, "verified")
        self.assertEqual(report.search, "unsupported")


if __name__ == "__main__":
    unittest.main()
