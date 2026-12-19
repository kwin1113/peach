"""`pt_sites.mteam` 的离线契约验收（第 13 章 MT1–MT5、V03/V14）。

全部请求经 ``httpx.MockTransport`` 回放，零真实出网。硬约束：
- 搜索/最新/详情/探测期间零取种（记录器核对只有 ``/torrent/search`` 被请求）；
- ``x-api-key``、取种地址（带令牌的 URL）不出现在任何日志与异常文本里；
- 取种客户端不带凭据头，与 ``genDlToken`` 复用同一代理配置与 User-Agent。
"""
from __future__ import annotations

import json
import logging
import unittest
import uuid
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

import httpx

from peach.pt_types import PromoEndKind
from peach.pt_sites import mteam
from peach.pt_sites.base import (
    USER_AGENT,
    AcquireAttempt,
    PagingMonitor,
    redact_url,
    SiteAuthError,
    SiteConnectionConfig,
    SiteError,
    SiteProtocolDrift,
    SiteRateLimited,
)
from peach.pt_sites.mteam import MTeamAdapter, judge_promotion

API_KEY = "unit-test-api-key-not-real"
DOWNLOAD_TOKEN = "tok-0123456789abcdef"
SHANGHAI = ZoneInfo("Asia/Shanghai")
#: 判定优惠时的固定「当前时间」：2026-12-16 12:00:00 UTC。
NOW = datetime(2026, 12, 16, 12, 0, 0, tzinfo=timezone.utc)
FIXED_EPOCH = NOW.timestamp()


def spec_sample_page(**overrides) -> dict:
    """第 13 章的合成响应样本：字符串数字 + FREE 截止（上海时区）。"""
    row = {"id": "42", "name": "ABC-123 1080p", "smallDescr": "中文字幕", "category": "410",
           "size": "8589934592", "createdDate": "2026-12-16 09:00:00",
           "status": {"seeders": "12", "leechers": "2", "toppingLevel": "0",
                      "discount": "FREE", "discountEndTime": "2026-12-17 09:00:00"}}
    page = {"code": "0", "data": {"pageNumber": "1", "totalPages": "2", "total": "28",
                                  "data": [row]}}
    for key, value in overrides.items():
        page[key] = value
    return page


class Recorder(httpx.MockTransport):
    """按路由表回放响应并记录全部请求（含方法、URL、头与正文）。"""

    def __init__(self, routes: dict[str, list[httpx.Response]] | None = None):
        self.requests: list[httpx.Request] = []
        self.routes = {path: list(responses) for path, responses in (routes or {}).items()}
        super().__init__(self._handle)

    def add(self, path: str, *responses: httpx.Response) -> None:
        self.routes.setdefault(path, []).extend(responses)

    def _handle(self, request: httpx.Request) -> httpx.Response:
        self.requests.append(request)
        segments = request.url.path.split("/")
        for key, queue in self.routes.items():
            if key in segments and queue:
                response = queue.pop(0)
                response.request = request
                return response
        return httpx.Response(404, text="no route")

    def paths(self) -> list[str]:
        return [request.url.path for request in self.requests]

    def last(self) -> httpx.Request:
        return self.requests[-1]


def json_response(payload, status: int = 200, headers: dict | None = None) -> httpx.Response:
    return httpx.Response(status, json=payload, headers=headers)


class MTeamTestCase(unittest.TestCase):
    def make_adapter(self, *, routes=None, profile=None, capabilities=None,
                     credential=API_KEY, budget=None, cooldown=None) -> tuple[MTeamAdapter, Recorder]:
        recorder = Recorder(routes)
        config = self.make_config(profile=profile, capabilities=capabilities,
                                  budget=budget, cooldown=cooldown)
        adapter = MTeamAdapter(
            config, credential, transport=recorder,
            clock=lambda: 1_000_000.0, epoch=lambda: FIXED_EPOCH, sleeper=self._record_sleep)
        return adapter, recorder

    def make_config(self, *, profile=None, capabilities=None, budget=None,
                    cooldown=None) -> SiteConnectionConfig:
        name = f"mt-{uuid.uuid4().hex[:8]}"
        return SiteConnectionConfig(
            site_id="mteam", kind=mteam.ConnectionKind.MTEAM, name=name, label=name,
            account_key=name, profile={"mode": "adult", **(profile or {})},
            capabilities=capabilities or {"mteam": {"timezone_verified": True,
                                                    "indefinite_verified": []}},
            budget=budget or {}, cooldown_until=cooldown, revision=1, enabled=True)

    def setUp(self) -> None:
        mteam._ACCOUNT_PACES.clear()
        self.sleeps: list[float] = []
        self.log_capture = _LogCapture()
        self.log_capture.attach()

    def tearDown(self) -> None:
        self.log_capture.detach()

    def _record_sleep(self, seconds: float) -> None:
        self.sleeps.append(seconds)


class _LogCapture:
    """收集 pt_sites 全部日志，供「零凭据泄露」断言使用。"""

    def __init__(self) -> None:
        self.records: list[str] = []
        self.handler = logging.Handler()
        self.handler.emit = lambda record: self.records.append(record.getMessage())

    def attach(self) -> None:
        logging.getLogger("peach.pt_sites").addHandler(self.handler)
        logging.getLogger("peach.pt_sites").setLevel(logging.DEBUG)

    def detach(self) -> None:
        logging.getLogger("peach.pt_sites").removeHandler(self.handler)

    def assert_absent(self, *secrets: str) -> None:
        joined = "\n".join(self.records)
        for secret in secrets:
            assert secret not in joined, f"secret leaked into logs: {secret}"


class SearchContractTests(MTeamTestCase):
    def test_native_labels(self):
        """新字段优先，旧格式兼容可读文本；丢弃位掩码、空值和异常标签。"""
        page = spec_sample_page()
        base = page['data']['data'][0]
        page['data']['data'] = [
            dict(base, labelsNew=[' 中字 ', 'AI破解', 'AI破解', 'HDR10+', 'hdr10+', 2, {}, ''], labels='过时'),
            dict(base, id='43', labels='中字, AI 破解|4K'),
            dict(base, id='44', labelsNew=None, labels='65536'),
            dict(base, id='45', labelsNew=['https://site.invalid/key', 'passkey=secret', 'x' * 130]),
        ]
        adapter, recorder = self.make_adapter(routes={'search': [json_response(page)]})
        rows = adapter.search('ABC-123').releases
        self.assertEqual([r.site_labels for r in rows], [
            ('中字', 'AI破解', 'HDR10+'), ('中字', 'AI 破解', '4K'), (), ()])
        self.assertEqual(len(recorder.requests), 1)

    def test_search_sends_authorization_mode_and_paging(self):
        adapter, recorder = self.make_adapter(routes={"search": [json_response(spec_sample_page())]})
        page = adapter.search("ABC-123", categories=("410",))
        request = recorder.last()
        self.assertEqual(request.url.path, "/api/torrent/search")
        self.assertEqual(request.headers["x-api-key"], API_KEY)
        self.assertEqual(request.headers["user-agent"], USER_AGENT)
        self.assertEqual(request.headers["accept"], "application/json")
        body = json.loads(request.content)
        self.assertEqual(body["mode"], "adult")
        self.assertEqual(body["keyword"], "ABC-123")
        self.assertEqual(body["categories"], ["410"])
        self.assertEqual((body["pageNumber"], body["pageSize"], body["visible"]), (1, 25, 1))
        self.assertEqual(page.returned_page, 1)
        self.assertEqual(page.total_pages, 2)
        self.assertEqual(page.total_results, 28)
        self.assertEqual(page.raw_count, 1)
        self.assertFalse(page.complete)

    def test_search_accepts_numeric_strings_and_plain_ints(self):
        int_page = {"code": 0, "data": {"pageNumber": 2, "totalPages": 3, "total": 70,
                                        "data": [{"id": 7, "name": "int row",
                                                  "size": 1024, "status": {}}]}}
        adapter, _ = self.make_adapter(routes={"search": [json_response(int_page)]})
        page = adapter.search("kw", page=2)
        self.assertEqual((page.returned_page, page.total_pages, page.total_results), (2, 3, 70))
        self.assertEqual(page.releases[0].size_bytes, 1024)

    def test_first_page_with_zero_total(self):
        """M-Team 无结果可能返回第 1 页、共 0 页，站点和聚合两层都要能正常结束。"""
        empty = {"code": "0", "data": {"pageNumber": "1", "totalPages": "0", "total": "0", "data": []}}
        adapter, _ = self.make_adapter(routes={"search": [json_response(empty)]})
        page = adapter.search("kw", monitor=PagingMonitor())
        self.assertTrue(page.complete)
        self.assertEqual((page.releases, page.total_results), ((), 0))
        PagingMonitor().observe(requested_page=1, returned_page=page.returned_page,
                                item_ids=[], total_pages=page.total_pages)

    def test_search_zero_results_page_is_complete(self):
        empty = {"code": "0", "data": {"pageNumber": "5", "totalPages": "4", "total": "0",
                                       "data": []}}
        adapter, _ = self.make_adapter(routes={"search": [json_response(empty)]})
        page = adapter.search("kw", page=5)
        self.assertEqual(page.releases, ())
        self.assertTrue(page.complete)

    def test_search_never_requests_download_endpoints(self):
        adapter, recorder = self.make_adapter(routes={
            "search": [json_response(spec_sample_page()), json_response(spec_sample_page())]})
        adapter.search("ABC-123")
        adapter.latest()
        self.assertEqual(set(recorder.paths()), {"/api/torrent/search"})

    def test_missing_or_nonnumeric_page_number_is_drift(self):
        broken = {"code": "0", "data": {"totalPages": "2", "data": []}}
        adapter, _ = self.make_adapter(routes={"search": [json_response(broken)]})
        with self.assertRaises(SiteProtocolDrift):
            adapter.search("kw")
        textual = {"code": "0", "data": {"pageNumber": "first", "data": []}}
        adapter, _ = self.make_adapter(routes={"search": [json_response(textual)]})
        with self.assertRaises(SiteProtocolDrift):
            adapter.search("kw")

    def test_page_mismatch_and_repeated_pages_pause_paging(self):
        adapter, _ = self.make_adapter(routes={"search": [json_response(spec_sample_page())]})
        monitor = PagingMonitor()
        adapter.search("kw", page=1, monitor=monitor)
        wrong = spec_sample_page()
        wrong["data"]["pageNumber"] = "3"
        adapter, _ = self.make_adapter(routes={"search": [json_response(wrong)]})
        with self.assertRaises(SiteProtocolDrift):
            adapter.search("kw", page=2, monitor=monitor)

    def test_html_login_page_is_auth_error_not_empty_result(self):
        adapter, _ = self.make_adapter(routes={"search": [httpx.Response(200, text="<html>login</html>")]})
        with self.assertRaises(SiteAuthError):
            adapter.search("kw")

    def test_http_and_business_errors_map_to_site_errors(self):
        adapter, _ = self.make_adapter(routes={"search": [httpx.Response(401, text="denied")]})
        with self.assertRaises(SiteAuthError):
            adapter.search("kw")
        adapter, _ = self.make_adapter(routes={"search": [json_response({"code": 9, "message": "no access"})]})
        with self.assertRaises(SiteError) as caught:
            adapter.search("kw")
        self.assertIn("code=9", str(caught.exception))

    def test_429_waits_for_the_later_of_server_and_local_budget(self):
        adapter, _ = self.make_adapter(
            routes={"search": [httpx.Response(429, text="slow down",
                                              headers={"Retry-After": "120"})]})
        with self.assertRaises(SiteRateLimited) as caught:
            adapter.search("kw")
        self.assertGreaterEqual(caught.exception.retry_after_ms, 120_000)

    def test_topping_level_marks_pinned_releases(self):
        sample = spec_sample_page()
        sample["data"]["data"][0]["status"]["toppingLevel"] = "2"
        adapter, _ = self.make_adapter(routes={"search": [json_response(sample)]})
        page = adapter.search("kw")
        self.assertEqual(page.releases[0].topping_level, 2)

    def test_invalid_numbers_stay_unknown_and_real_zero_is_kept(self):
        sample = spec_sample_page()
        sample["data"]["data"][0].update({"size": "", "id": "43"})
        sample["data"]["data"][0]["status"].update({"seeders": 0, "leechers": "n/a"})
        adapter, _ = self.make_adapter(routes={"search": [json_response(sample)]})
        release = adapter.search("kw").releases[0]
        self.assertIsNone(release.size_bytes)
        self.assertEqual(release.seeders, 0)
        self.assertIsNone(release.leechers)

    def test_rows_without_usable_id_are_dropped_but_counted(self):
        sample = spec_sample_page()
        sample["data"]["data"].append({"name": "no id row", "status": {}})
        adapter, _ = self.make_adapter(routes={"search": [json_response(sample)]})
        page = adapter.search("kw")
        self.assertEqual(page.raw_count, 2)
        self.assertEqual([item.remote_id for item in page.releases], ["42"])

    def test_latest_sorts_by_created_date_desc(self):
        adapter, recorder = self.make_adapter(routes={"search": [json_response(spec_sample_page())]})
        adapter.latest()
        body = json.loads(recorder.last().content)
        self.assertEqual(body["sortField"], "CREATED_DATE")
        self.assertEqual(body["sortDirection"], "DESC")
        self.assertNotIn("keyword", body)


class PromoJudgmentTests(MTeamTestCase):
    def judge(self, status, *, timezone_verified=True, indefinite=()) -> object:
        return judge_promotion(status, now=NOW, site_tz=SHANGHAI,
                               timezone_verified=timezone_verified,
                               indefinite_verified=frozenset(indefinite))

    def test_spec_sample_free_with_end_becomes_fixed_in_utc(self):
        judgment = self.judge({"discount": "FREE", "discountEndTime": "2026-12-17 09:00:00"})
        self.assertEqual(judgment.end_kind, PromoEndKind.FIXED)
        self.assertEqual(judgment.promo_until, "2026-12-17T01:00:00.000Z")
        self.assertEqual((judgment.download_factor, judgment.upload_factor), ("0", "1"))

    def test_expired_promotion_is_immediately_invalid(self):
        judgment = self.judge({"discount": "FREE", "discountEndTime": "2026-12-15 09:00:00"})
        self.assertEqual(judgment.end_kind, PromoEndKind.NONE)
        self.assertEqual(judgment.reason, "expired")

    def test_null_end_is_unknown_until_the_combination_is_verified(self):
        status = {"discount": "FREE", "discountEndTime": None}
        self.assertEqual(self.judge(status).reason, "null_end_unverified")
        verified = self.judge(status, indefinite={"FREE"})
        self.assertEqual(verified.end_kind, PromoEndKind.INDEFINITE)
        self.assertEqual((verified.download_factor, verified.upload_factor), ("0", "1"))

    def test_missing_empty_invalid_and_unknown_enums_stay_unknown(self):
        cases = {
            "missing": ({}, "discount_missing"),
            "empty": ({"discount": ""}, "discount_empty"),
            "bad_date": ({"discount": "FREE", "discountEndTime": "not-a-date"}, "unparseable_end"),
            "naive_unverified": ({"discount": "FREE", "discountEndTime": "2026-12-17 09:00:00"},
                                 "timezone_unverified"),
            "unknown_enum": ({"discount": "PERCENT_30", "discountEndTime": "2026-12-17 09:00:00"},
                             "unknown_enum"),
        }
        for name, (status, reason) in cases.items():
            with self.subTest(name=name):
                judgment = self.judge(status, timezone_verified=False)
                self.assertEqual(judgment.end_kind, PromoEndKind.UNKNOWN)
                self.assertEqual(judgment.reason, reason)

    def test_explicit_offset_parses_even_without_verified_timezone(self):
        judgment = self.judge({"discount": "_2X_FREE",
                               "discountEndTime": "2026-12-18T10:00:00+08:00"},
                              timezone_verified=False)
        self.assertEqual(judgment.end_kind, PromoEndKind.FIXED)
        self.assertEqual(judgment.promo_until, "2026-12-18T02:00:00.000Z")
        self.assertEqual((judgment.download_factor, judgment.upload_factor), ("0", "2"))

    def test_factor_table_for_every_documented_enum(self):
        expected = {"NORMAL": ("1", "1"), "FREE": ("0", "1"), "PERCENT_50": ("0.5", "1"),
                    "PERCENT_70": ("0.3", "1"), "_2X_FREE": ("0", "2"),
                    "_2X_PERCENT_50": ("0.5", "2"), "_2X": ("1", "2")}
        end = "2026-12-20 09:00:00"
        for enum, factors in expected.items():
            with self.subTest(enum=enum):
                judgment = self.judge({"discount": enum, "discountEndTime": end})
                self.assertEqual((judgment.download_factor, judgment.upload_factor), factors)
                if enum == "NORMAL":
                    self.assertEqual(judgment.end_kind, PromoEndKind.NONE)

    def test_normal_without_end_is_none_not_unknown(self):
        judgment = self.judge({"discount": "NORMAL"})
        self.assertEqual(judgment.end_kind, PromoEndKind.NONE)
        self.assertEqual((judgment.download_factor, judgment.upload_factor), ("1", "1"))
        self.assertEqual(judgment.reason, "no_promotion")

    def test_personal_promotions_override_only_when_confirmed(self):
        ongoing = {"discount": "NORMAL",
                   "mallSingleFree": {"status": "ONGOING",
                                      "startTime": "2026-12-16 00:00:00",
                                      "endTime": "2026-12-20 00:00:00"}}
        applied = self.judge(ongoing)
        self.assertEqual(applied.download_factor, "0")
        self.assertEqual(applied.end_kind, PromoEndKind.INDEFINITE)
        self.assertEqual(applied.reason, "mall_single_free")
        stale = dict(ongoing, mallSingleFree={"status": "DONE"})
        self.assertEqual(self.judge(stale).reason, "mall_unverified")
        past = dict(ongoing, mallSingleFree={"status": "ONGOING",
                                             "startTime": "2026-12-01 00:00:00",
                                             "endTime": "2026-12-02 00:00:00"})
        self.assertEqual(self.judge(past).reason, "mall_window_past")
        rule = {"discount": "FREE", "discountEndTime": "2026-12-20 09:00:00",
                "promotionRule": {"type": "PERSONAL"}}
        self.assertEqual(self.judge(rule).reason, "promotion_rule_unverified")

    def test_evidence_keeps_raw_fields_for_the_observation_row(self):
        judgment = self.judge({"discount": "FREE", "discountEndTime": "2026-12-17 09:00:00"})
        self.assertEqual(judgment.evidence["raw_discount"], "FREE")
        self.assertTrue(judgment.evidence["end_field_present"])
        self.assertIn("observed_at", judgment.evidence)


class DetailTests(MTeamTestCase):
    def test_detail_posts_form_encoded_id_and_matches_response(self):
        detail = {"code": "0", "data": {"id": "42", "name": "ABC-123 1080p",
                                        "size": "8589934592",
                                        "status": {"discount": "FREE",
                                                   "discountEndTime": "2026-12-17 09:00:00"}}}
        adapter, recorder = self.make_adapter(routes={"detail": [json_response(detail)]})
        release = adapter.detail("42")
        request = recorder.last()
        self.assertEqual(request.url.path, "/api/torrent/detail")
        self.assertIn("application/x-www-form-urlencoded", request.headers["content-type"])
        self.assertEqual(request.content, b"id=42")
        self.assertEqual(release.promo_end_kind, PromoEndKind.FIXED)

    def test_detail_id_mismatch_is_protocol_drift(self):
        wrong = {"code": "0", "data": {"id": "99"}}
        adapter, _ = self.make_adapter(routes={"detail": [json_response(wrong)]})
        with self.assertRaises(SiteProtocolDrift):
            adapter.detail("42")

    def test_detail_query_encoding_profile(self):
        detail = {"code": "0", "data": {"id": "42"}}
        adapter, recorder = self.make_adapter(
            routes={"detail": [json_response(detail)]}, profile={"id_encoding": "query"})
        adapter.detail("42")
        request = recorder.last()
        self.assertIn("id=42", str(request.url))
        self.assertEqual(request.content, b"")


class ResolveTests(MTeamTestCase):
    def attempt(self, adapter: MTeamAdapter, remote_id: str = "42") -> AcquireAttempt:
        return AcquireAttempt(attempt_id="att-1", remote_id=remote_id,
                              created_at="2026-12-16T12:00:00.000Z",
                              connection_name=adapter._config.name)

    def token_response(self, url: str) -> httpx.Response:
        return json_response({"code": "0", "data": url})

    def test_resolve_requires_a_registered_attempt(self):
        adapter, recorder = self.make_adapter()
        with self.assertRaises(SiteError):
            adapter.resolve(None)  # type: ignore[arg-type]
        with self.assertRaises(SiteError):
            adapter.resolve(AcquireAttempt("", "42", "", adapter._config.name))
        with self.assertRaises(SiteError):
            adapter.resolve(AcquireAttempt("att", "42", "", "other-connection"))
        self.assertEqual(recorder.requests, [])

    def test_resolve_fetches_without_credential_headers(self):
        torrent_bytes = b"d4:infod...e e" * 10
        adapter, recorder = self.make_adapter(routes={
            "genDlToken": [self.token_response("https://dl.m-team.cc/download/42/" + DOWNLOAD_TOKEN)],
            "42": [httpx.Response(200, content=torrent_bytes)],
        })
        payload = adapter.resolve(self.attempt(adapter))
        self.assertEqual(payload, torrent_bytes)
        token_request, fetch_request = recorder.requests
        self.assertEqual(token_request.url.path, "/api/torrent/genDlToken")
        self.assertEqual(token_request.headers["x-api-key"], API_KEY)
        self.assertEqual(token_request.content, b"id=42")
        # 取原始种子的独立客户端：不带 x-api-key、Cookie、Referer，UA 与申请端一致。
        self.assertNotIn("x-api-key", fetch_request.headers)
        self.assertNotIn("cookie", fetch_request.headers)
        self.assertNotIn("referer", fetch_request.headers)
        self.assertEqual(fetch_request.headers["user-agent"], USER_AGENT)
        self.assertEqual(fetch_request.url.host, "dl.m-team.cc")
        self.log_capture.assert_absent(API_KEY, DOWNLOAD_TOKEN)

    def test_mteam_api_redirects_to_signed_delivery_host(self):
        """复现 NAS 上 API 跳往无路径的签名交付地址，取种不携带站点凭据。"""
        target = "https://fr1.halomt.com?ticket=" + DOWNLOAD_TOKEN
        adapter, recorder = self.make_adapter(routes={
            "genDlToken": [self.token_response("https://api.m-team.cc/download?ticket=example")],
            "download": [httpx.Response(302, headers={"Location": target})],
            "": [httpx.Response(200, content=b"fixture")],
        })
        self.assertEqual(adapter.resolve(self.attempt(adapter)), b"fixture")
        self.assertEqual(len(recorder.requests), 3)
        self.assertEqual(recorder.last().url.host, "fr1.halomt.com")
        self.assertEqual(recorder.last().url.query, ("ticket=" + DOWNLOAD_TOKEN).encode())
        for key in ("x-api-key", "cookie", "referer"):
            self.assertNotIn(key, recorder.last().headers)
        self.log_capture.assert_absent(API_KEY, DOWNLOAD_TOKEN)

    def test_delivery_host_is_not_a_general_download_or_redirect_permission(self):
        """限制入口、目标、端口和自定义授权，拒绝时绝不请求目标或回显签名。"""
        api = "https://api.m-team.cc/start"
        cdn = "https://fr1.halomt.com"
        for source, target, profile in (
            (None, cdn, {}), ("https://other.m-team.cc/start", cdn, {}),
            (api, cdn, {"download_hosts": ["api.m-team.cc"]}),
            (api, cdn + ".example", {}), (api, "https://sub.fr1.halomt.com", {}),
            (api, "http://fr1.halomt.com", {}), (api, "https://name@fr1.halomt.com", {}),
            (api, cdn + ":444", {}), (api, cdn + ":bad", {}), (api, cdn + ":0", {}),
        ):
            with self.subTest(source=source, target=target, profile=profile):
                signed = target + "?ticket=" + DOWNLOAD_TOKEN
                adapter, recorder = self.make_adapter(profile=profile, routes={
                    "genDlToken": [self.token_response(source or signed)],
                    "start": [httpx.Response(302, headers={"Location": signed})],
                })
                with self.assertRaises(SiteProtocolDrift) as caught:
                    adapter.resolve(self.attempt(adapter))
                self.assertEqual(len(recorder.requests), 2 if source else 1)
                self.assertNotIn(DOWNLOAD_TOKEN, str(caught.exception))
                self.assertEqual(caught.exception.v1_reason, "DOWNLOAD_ADDRESS_REJECTED")
        self.log_capture.assert_absent(API_KEY, DOWNLOAD_TOKEN)

    def test_resolve_rejects_addresses_outside_the_approved_surface(self):
        for address in ("http://dl.m-team.cc/download/42",      # 非 HTTPS
                        "https://evil.example-test.net/x",      # 未登记主机
                        "https://user:pw@dl.m-team.cc/x"):      # 携带用户信息
            with self.subTest(address=redact_url(address)):
                adapter, _ = self.make_adapter(
                    routes={"genDlToken": [self.token_response(address)]})
                with self.assertRaises(SiteProtocolDrift):
                    adapter.resolve(self.attempt(adapter))

    def test_resolve_follows_at_most_two_revalidated_redirects(self):
        adapter, recorder = self.make_adapter(routes={
            "genDlToken": [self.token_response("https://dl.m-team.cc/hop1")],
            "hop1": [httpx.Response(302, headers={"Location": "https://dl.m-team.cc/hop2"})],
            "hop2": [httpx.Response(302, headers={"Location": "https://dl.m-team.cc/final"})],
            "final": [httpx.Response(302, headers={"Location": "https://dl.m-team.cc/hop4"})],
        })
        with self.assertRaises(SiteError):
            adapter.resolve(self.attempt(adapter))
        # 两次手动跳转后再来一跳：超过手动验证预算。
        self.assertEqual(len(recorder.requests), 4)
        self.log_capture.assert_absent(DOWNLOAD_TOKEN)

    def test_each_redirect_hop_is_revalidated_against_the_allowlist(self):
        adapter, _ = self.make_adapter(routes={
            "genDlToken": [self.token_response("https://dl.m-team.cc/hop1")],
            "hop1": [httpx.Response(302, headers={"Location": "https://evil.example-test.net/x"})],
        })
        with self.assertRaises(SiteProtocolDrift):
            adapter.resolve(self.attempt(adapter))

    def test_two_verified_redirects_still_deliver(self):
        final = "https://cdn.m-team.cc/final/" + DOWNLOAD_TOKEN
        adapter, recorder = self.make_adapter(routes={
            "genDlToken": [self.token_response("https://dl.m-team.cc/hop1")],
            "hop1": [httpx.Response(302, headers={"Location": "https://dl.m-team.cc/hop2"})],
            "hop2": [httpx.Response(302, headers={"Location": final})],
            "final": [httpx.Response(200, content=b"payload")],
        })
        self.assertEqual(adapter.resolve(self.attempt(adapter)), b"payload")
        self.assertEqual(len(recorder.requests), 4)

    def test_fetch_failures_become_acquisition_unknown(self):
        adapter, _ = self.make_adapter(routes={
            "genDlToken": [self.token_response("https://dl.m-team.cc/download/42")],
            "42": [httpx.Response(404, text="gone")],
        })
        with self.assertRaises(mteam.AcquisitionUnknown) as caught:
            adapter.resolve(self.attempt(adapter))
        self.assertTrue(caught.exception.definite)

    def test_network_failures_are_unknown_but_not_definite(self):
        def break_transport(request):
            raise httpx.ConnectError("connection reset")
        recorder = httpx.MockTransport(break_transport)
        config = self.make_config()
        adapter = MTeamAdapter(config, API_KEY, transport=recorder,
                               clock=lambda: 1_000_000.0, epoch=lambda: FIXED_EPOCH,
                               sleeper=self._record_sleep)
        with self.assertRaises(mteam.AcquisitionUnknown) as caught:
            adapter.resolve(AcquireAttempt("att", "42", "", config.name))
        self.assertFalse(caught.exception.definite)

    def test_acquire_budget_blocks_resolve_before_any_request(self):
        events = {"events": {"acquire": [int(FIXED_EPOCH * 1000)] * 80}}
        adapter, recorder = self.make_adapter(budget=events)
        with self.assertRaises(SiteRateLimited):
            adapter.resolve(self.attempt(adapter))
        self.assertEqual(recorder.requests, [])


class BudgetAndPaceTests(MTeamTestCase):
    def test_mteam_budget_defaults_and_custom_windows(self):
        """旧连接有历史计数时也应用新额度，调低额度须等到真正腾出名额。"""
        now = int(FIXED_EPOCH * 1000)
        adapter, recorder = self.make_adapter(
            routes={"search": [json_response(spec_sample_page())]},
            budget={"events": {"search": [now] * 799}})
        adapter.search("kw")
        with self.assertRaises(SiteRateLimited):
            adapter.search("kw")
        self.assertEqual(len(recorder.requests), 1)
        self.assertEqual([w.limit for w in adapter.budget.windows], [800, 80, 80, 800])
        limits = dict(search_day=8, detail_hour=3, acquire_hour=2, acquire_day=4)
        adapter, _ = self.make_adapter(budget={"limits": limits, "events": {
            "acquire": [now-7200000, now-3000, now-2000, now-1000]}})
        self.assertEqual(adapter.budget.check("acquire", now), 86400000-7200000)
        adapter.budget.state["events"]["acquire"].pop(0)
        self.assertEqual(adapter.budget.check("acquire", now), 3600000-2000)

    def test_search_budget_exhaustion_blocks_without_request(self):
        events = {"events": {"search": [int(FIXED_EPOCH * 1000)] * 800}}
        adapter, recorder = self.make_adapter(
            routes={"search": [json_response(spec_sample_page())]}, budget=events)
        with self.assertRaises(SiteRateLimited):
            adapter.search("kw")
        self.assertEqual(recorder.requests, [])

    def test_min_interval_sleeps_between_requests_of_the_same_account(self):
        adapter, recorder = self.make_adapter(routes={
            "search": [json_response(spec_sample_page()), json_response(spec_sample_page())]})
        adapter.search("kw")
        self.assertEqual(self.sleeps, [])
        adapter.search("kw")
        self.assertEqual(len(self.sleeps), 1)
        self.assertGreater(self.sleeps[0], 0)
        self.assertLessEqual(self.sleeps[0], mteam.MIN_REQUEST_INTERVAL_S)

    def test_cooldown_until_the_future_blocks_without_request(self):
        adapter, recorder = self.make_adapter(
            routes={"search": [json_response(spec_sample_page())]},
            cooldown="2999-01-01T00:00:00.000Z")
        with self.assertRaises(SiteRateLimited):
            adapter.search("kw")
        self.assertEqual(recorder.requests, [])

    def test_budget_state_round_trips_through_json(self):
        adapter, _ = self.make_adapter(routes={"search": [json_response(spec_sample_page())]})
        adapter.search("kw")
        state = adapter.budget_state()
        json.loads(json.dumps(state))
        self.assertEqual(len(state["events"]["search"]), 1)


class ProbeTests(MTeamTestCase):
    def test_probe_lights_auth_and_search_only(self):
        adapter, _ = self.make_adapter(routes={"search": [json_response(spec_sample_page())]})
        report = adapter.probe()
        self.assertEqual((report.auth, report.search), ("verified", "verified"))
        self.assertEqual(report.detail, "unknown")
        self.assertEqual(report.resolve, "unknown")

    def test_probe_uses_page_size_one_and_the_configured_keyword(self):
        adapter, recorder = self.make_adapter(
            routes={"search": [json_response(spec_sample_page())]},
            profile={"probe_keyword": "TEST-001"})
        adapter.probe()
        body = json.loads(recorder.last().content)
        self.assertEqual((body["keyword"], body["pageSize"]), ("TEST-001", 1))

    def test_probe_reports_auth_blockade_without_leaking_the_key(self):
        adapter, _ = self.make_adapter(routes={"search": [httpx.Response(403, text="forbidden")]})
        report = adapter.probe()
        self.assertEqual(report.auth, "blocked")
        self.log_capture.assert_absent(API_KEY)


class ConstructionTests(MTeamTestCase):
    def test_missing_or_invalid_mode_is_rejected(self):
        config = self.make_config(profile={"mode": "unknown-zone"})
        with self.assertRaises(SiteProtocolDrift):
            MTeamAdapter(config, API_KEY, clock=lambda: 0.0, epoch=lambda: FIXED_EPOCH)
        bare = SiteConnectionConfig(site_id="mteam", kind=mteam.ConnectionKind.MTEAM,
                                    name="mt-bare", label="mt-bare")
        with self.assertRaises(SiteProtocolDrift):
            MTeamAdapter(bare, API_KEY, clock=lambda: 0.0, epoch=lambda: FIXED_EPOCH)

    def test_from_connection_reads_the_credential_from_the_store(self):
        import tempfile
        from pathlib import Path

        from peach.follow_secrets import credential_store_for
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            store = credential_store_for(root)
            store.save("pt-site-mt-main", {"x_api_key": "stored-key-value"})
            config = self.make_config()
            config = SiteConnectionConfig(
                site_id=config.site_id, kind=config.kind, name=config.name,
                label=config.label, account_key=config.account_key,
                profile=config.profile, capabilities=config.capabilities,
                credential_ref="pt-site-mt-main")
            adapter = MTeamAdapter.from_connection(config, secrets_root=root,
                                                   clock=lambda: 0.0, epoch=lambda: FIXED_EPOCH)
            self.assertEqual(adapter._credential, "stored-key-value")

    def test_missing_credential_fails_the_request_not_the_construction(self):
        adapter, recorder = self.make_adapter(credential=None)
        with self.assertRaises(mteam.SiteCredentialMissing):
            adapter.search("kw")
        self.assertEqual(recorder.requests, [])


if __name__ == "__main__":
    unittest.main()
