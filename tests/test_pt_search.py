"""T003 P05 搜索与决策，临时账本与离线站点。"""
import json
import time
import unittest
from dataclasses import replace
from datetime import UTC, datetime, timedelta
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Event

import httpx

from support.ledger import fresh_ledger
from peach.pt_sites import MTeamAdapter, SiteConnectionConfig
from peach.pt_types import ConnectionKind

from peach.pt_decision import decide, rank_key
from peach.pt_search import SearchService
from peach.pt_sites.base import SearchPage, SiteRateLimited, SiteRelease, utc_now_text
from peach.pt_types import V1Error
from peach.repository import LedgerDatabase


class DecisionTests(unittest.TestCase):
    """自动与手动使用同样的硬规则和排序。"""

    def test_hard_filters_and_end_evidence(self):
        """无截止只放行已核实的枚举，严格模式仍要求时间。"""
        now = datetime.now(UTC)
        rule = {"require": {"min_seeders": 3, "free_only": True, "promo_margin_s": 300}}
        release = SiteRelease("77", utc_now_text(), title="ABC-123 1080p", seeders=3,
                              download_factor="0", promo_end_kind="indefinite")
        self.assertNotEqual(decide(release, rule, now=now).outcome, "eligible")
        release = replace(release, promo_evidence={"reason": "indefinite_verified"})
        self.assertEqual(decide(release, rule, now=now).outcome, "eligible")
        rule["require"]["require_known_end_time"] = True
        self.assertNotEqual(decide(release, rule, now=now).outcome, "eligible")
        release = replace(release, promo_end_kind="fixed",
                          promo_until=utc_now_text(now + timedelta(seconds=301)))
        self.assertEqual(decide(release, rule, now=now).outcome, "eligible")
        self.assertIn("MISSING_EVIDENCE", decide(replace(release, seeders=None), rule).reasons)
        self.assertIn("LOW_SEEDERS", decide(replace(release, seeders=0), rule).reasons)
        self.assertIn("NOT_FREE", decide(replace(release, download_factor="0.5"), rule).reasons)
        self.assertNotEqual(decide(release, rule, now=now + timedelta(seconds=2)).outcome, "eligible")
        self.assertNotEqual(decide(release, rule, now=now + timedelta(minutes=10)).outcome, "eligible")

    def test_code_exact_and_stable_sort(self):
        """编号边界、字幕版优先和体积升降序都不能依赖结果返回顺序。"""
        release = SiteRelease("3", utc_now_text(), title="ABC-1234 4K", size_bytes=80)
        self.assertIn("CODE_CONFLICT", decide(release, {}, code="ABC-123").reasons)
        a = replace(release, title="ABC-123-C 1080p", remote_id="1", size_bytes=40)
        b = replace(a, remote_id="2", size_bytes=20)
        for rows in ([a, b, release], [release, b, a]):
            for order, expected in [("size_asc", [b, a, release]), ("size_desc", [a, b, release])]:
                rule = {"prefer": ["chinese-subtitles", order]}
                self.assertEqual(sorted(rows, key=lambda r: rank_key(r, rule)), expected)


class FakeSource:
    """按需挂起以验证异步返回、局部失败和重试。"""

    def __init__(self):
        self.calls = []
        self.ready = Event()
        self.ready.set()
        self.fail = False

    def search(self, keyword, *, categories, page, **kwargs):
        """同一发布跨站同 ID，第二页更新原发布并追加一条。"""
        self.calls.append((keyword, categories, page))
        self.ready.wait(3)
        if self.fail:
            raise SiteRateLimited("test", retry_after_ms=1000)
        release = SiteRelease("42", utc_now_text(), title="ABC-123 1080p", size_bytes=10, seeders=page)
        rows = (release,) if page == 1 else (release, replace(release, remote_id="43"))
        return SearchPage(rows, "fake", requested_page=page, complete=page > 1, raw_count=len(rows))

    def resolve(self, *_args):
        """搜索行为绝不能触发取种。"""
        raise AssertionError("no resolve during search")


class SearchTests(unittest.TestCase):
    """多站并行搜索保留每个来源的失败与进度。"""

    def setUp(self):
        """准备两个独立连接的站点。"""
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.db = LedgerDatabase(fresh_ledger(Path(tmp.name)))
        with self.db.write_transaction() as con:
            for i in (1, 2):
                con.execute("INSERT INTO pt_site_connection(id,site_id,kind,name,label,account_key,"
                            "created_at,updated_at) VALUES(?,'test','mteam',?,'site',?,'t','t')",
                            (i, f"site{i}", str(i)))
        self.sources = {i: FakeSource() for i in (1, 2)}
        self.magnets = []
        self.service = SearchService(self.db.db_path, site=lambda i, **kw: self.sources[i],
                                     magnets=lambda q: self.magnets.append(q) or [])
        self.addCleanup(self.service.close)
        self.params = dict(library_id="lib", query="ABC-123", query_type="code", scope="pt",
                           idempotency_key="search-session-0001")

    def wait(self, sid):
        """限定等待异步结果的时间。"""
        until = time.monotonic() + 4
        while time.monotonic() < until:
            result = self.service.get(sid)
            if result["state"] != "running":
                return result
            time.sleep(0.01)
        self.fail("search did not complete")

    def test_site_labels(self):
        """同一番号按发布保留站点原标签，标题推断不能混入原生标签。"""
        first = SiteRelease("51", utc_now_text(), title="ABC-123", size_bytes=10,
                            site_labels=("中字", "AI破解", "https://x.invalid/dl?passkey=secret"))
        second = replace(first, remote_id="52", title="ABC-123-C", subtitle="【VR】", site_labels=())
        self.sources[1].search = lambda *_a, **_kw: SearchPage((first, second), "fake", raw_count=2)
        sid = self.service.start(**self.params, connection_ids=["1"])["search_id"]
        rows = {item["release_id"]: item for item in self.wait(sid)["items"]}
        self.assertEqual(rows["51"]["site_labels"], ["中字", "AI破解"])
        self.assertTrue(rows["51"]["chinese_subtitles"])
        self.assertEqual(rows["52"]["site_labels"], [])
        self.assertEqual(rows["51"]["video_format"], "unknown")
        self.assertEqual(rows["52"]["video_format"], "vr")
        self.assertTrue(rows["52"]["chinese_subtitles"])

    def test_batch_recommendation_evidence(self):
        """只公开推荐所需特征。未核实的零倍率不能冒充免费。"""
        base = SiteRelease("51", utc_now_text(), title="ABC-123-C 4K", size_bytes=10,
                           promo_end_kind="indefinite", download_factor="0")
        verified = replace(base, remote_id="52", promo_evidence={"reason": "indefinite_verified"})
        self.sources[1].search = lambda *_a, **_kw: SearchPage((base, verified), "fake", raw_count=2)
        sid = self.service.start(**self.params, connection_ids=["1"])["search_id"]
        rows = {item["release_id"]: item for item in self.wait(sid)["items"]}
        self.assertEqual(rows["51"]["height"], 2160)
        self.assertTrue(rows["51"]["chinese_subtitles"])
        self.assertFalse(rows["51"]["verified_free"])
        self.assertTrue(rows["52"]["verified_free"])
        self.assertNotIn("promo_evidence", rows["52"])

    def test_gateway_unavailable_is_not_an_empty_match(self):
        """真实适配器经网关返回 502 或 521，必须允许手动重试并保留其他来源。"""
        def gateway(request):
            """仅模拟上游网关，不回显其正文。"""
            self.assertEqual(json.loads(request.content)["keyword"], "ABC-123")
            calls.append(request)
            return httpx.Response(status, json={"detail": "private-gateway-info"})

        calls = []
        for i, status in enumerate((502, 521), 1):
            cfg = SiteConnectionConfig(site_id="test", kind=ConnectionKind.MTEAM, name=str(i),
                                       label="test", account_key=f"offline-{i}", profile={"mode": "normal"},
                                       capabilities={}, budget={}, cooldown_until=None, revision=1, enabled=True)
            self.sources[i] = MTeamAdapter(cfg, "test-only", transport=httpx.MockTransport(gateway))
            sid = self.service.start(**dict(self.params, query="ABC123", connection_ids=[str(i)],
                                            idempotency_key=f"gateway-search-{i}"))["search_id"]
            result = self.wait(sid)
            self.assertEqual(result["state"], "failed")
            self.assertEqual(result["sources"][0]["reason"], "SITE_GATEWAY_ERROR")
            self.assertNotIn("private-gateway-info", str(result))
        self.assertEqual(len(calls), 2)

    def test_stage_per_connection_and_cached_search(self):
        """独立连接的状态不混用，缓存命中不得伪造新的检测时间。"""
        def read():
            """按连接读取脱敏观测。"""
            with self.db.read_connection() as con:
                return [json.loads(row[0] or "{}")["activity"]["search"] for row in
                        con.execute("SELECT capabilities_json FROM pt_site_connection ORDER BY id")]

        self.sources[2].fail = True
        self.wait(self.service.start(**self.params)["search_id"])
        good, bad = read()
        self.assertEqual(good["state"], "verified")
        self.assertEqual(bad["reason"], "RATE_LIMITED")
        self.wait(self.service.start(**dict(self.params, connection_ids=["1"],
                                            idempotency_key="another-search-0001"))["search_id"])
        self.assertEqual(good, read()[0])

    def test_reserved_candidate_only_for_replacement(self):
        """已有下载时可以重搜另一个种，普通提交仍受占用保护。"""
        first = self.wait(self.service.start(**self.params)["search_id"])["items"][0]
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_target SET target_state='reserved' WHERE id=?", (first["target_id"],))
        result = self.wait(self.service.start(**dict(self.params, idempotency_key="replace-search-0001"))["search_id"])
        item = result["items"][0]
        with self.assertRaises(V1Error):
            self.service.candidate(item["candidate_id"])
        self.assertEqual(self.service.candidate(item["candidate_id"], replacement=True)["remote_id"], "42")

    def test_pages_isolation_and_expiry(self):
        """慢站不挡快站，失败重试、翻页、短缓存与候选权限隔离。"""
        self.sources[2].ready.clear()
        self.sources[2].fail = True
        sid = self.service.start(**self.params)["search_id"]
        self.assertEqual(sid, self.service.start(**self.params)["search_id"])
        self.assertEqual(self.service.get(sid)["state"], "running")
        self.sources[2].ready.set()
        result = self.wait(sid)
        self.assertEqual(result["state"], "partial")
        self.assertEqual(len(result["items"]), 1)
        self.assertEqual(self.magnets, [])
        self.assertEqual(result["sources"][1]["status"], "rate_limited")
        first = result["items"][0]["candidate_id"]
        self.assertEqual(self.service.candidate(first)["library_id"], "lib")
        token = result["sources"][0]["source_cursor"]
        with self.assertRaises(V1Error):
            self.service.page(sid, connection_id="2", source_cursor=token, idempotency_key="wrong-token-0001")
        self.service.page(sid, connection_id="1", source_cursor=token, idempotency_key="right-token-0001")
        result = self.wait(sid)
        self.assertEqual(len(result["items"]), 2)
        self.assertEqual(result["items"][0]["candidate_id"], first)
        self.assertEqual(result["items"][0]["seeders"], 2)
        cursor = self.service.get(sid, limit=1)["next_cursor"]
        self.assertEqual(len(self.service.get(sid, cursor=cursor)["items"]), 1)
        self.assertEqual(len(self.sources[1].calls), 2)
        with self.db.read_connection() as con:
            self.assertEqual(con.execute("SELECT count(*) FROM pt_release_observation").fetchone()[0], 2)
            budget = json.loads(con.execute("SELECT budget_json FROM pt_site_connection WHERE id=1").fetchone()[0])
            self.assertEqual(len(budget["events"]["search"]), 2)
        with self.assertRaises(V1Error) as err:
            self.service.get("expired")
        self.assertEqual(err.exception.reason, "SEARCH_EXPIRED")
        with self.assertRaises(V1Error) as err:
            self.service.get(sid, cursor="bogus")
        self.assertEqual(err.exception.reason, "CURSOR_EXPIRED")

    def test_public_magnet_uses_only_the_server_candidate(self):
        """公开源允许选择下载器，仅传完整哈希，不使用来自前端的 URI 或站点身份。"""
        release = SiteRelease("a"*40, utc_now_text(), title="ABC-123 1080p", size_bytes=42, magnet_only=True)
        self.service.magnets = lambda query: [release]
        sid = self.service.start(**dict(self.params, scope="magnet"))["search_id"]
        item, = self.wait(sid)["items"]
        self.assertEqual(item["allowed_actions"], ["magnet", "select"])
        internal = self.service.candidate(item["candidate_id"])
        self.assertEqual(internal["info_hash"], "a"*40)
        self.assertEqual(internal["size_bytes"], 42)
        self.assertEqual(internal["transport"], "magnet")
        self.assertIsNone(internal["connection_id"])
        self.assertEqual(internal["code"], "ABC-123")
        self.assertNotIn("uri", internal)

    def test_site_magnet_is_not_a_public_submission(self):
        """私站的磁力条目不得越过取种校验借用公共通道。"""
        remote = SiteRelease("b"*40, utc_now_text(), title="ABC-123", size_bytes=42, magnet_only=True)
        for source in self.sources.values():
            source.search = lambda *a, **kw: SearchPage((remote,), "test", 1, 1, 1, 1, 1, complete=True)
        sid = self.service.start(**self.params)["search_id"]
        items = self.wait(sid)["items"]
        self.assertTrue(items)
        for item in items:
            self.assertNotIn("select", item["allowed_actions"])
            with self.assertRaises(V1Error):
                self.service.candidate(item["candidate_id"])

    def test_two_sources_and_magnet_no_short_circuit(self):
        """同一发布 ID 在两个入口中不混同，缓存不跨类别。"""
        self.params["scope"] = "all"
        first = self.service.start(**self.params)
        result = self.wait(first["search_id"])
        self.assertEqual(len(result["items"]), 2)
        self.assertEqual(len(self.magnets), 1)
        self.params["idempotency_key"] = "search-session-0002"
        self.wait(self.service.start(**self.params)["search_id"])
        self.assertEqual(len(self.sources[1].calls), 1)

    def test_custom_search_limit_blocks_before_outbound_without_site_cooldown(self):
        """自定义搜索额度只限制搜索。不能把本地等待当作服务器的 429。"""
        limits = dict(search_day=1, detail_hour=80, acquire_hour=80, acquire_day=800)
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET budget_json=? WHERE id=1",
                        (json.dumps({"limits": limits, "events": {"search": [int(time.time()*1000)]}}),))
        result = self.wait(self.service.start(**self.params)["search_id"])
        self.assertEqual(result["sources"][0]["status"], "rate_limited")
        self.assertFalse(self.sources[1].calls)
        with self.db.read_connection() as con:
            self.assertIsNone(con.execute("SELECT cooldown_until FROM pt_site_connection WHERE id=1").fetchone()[0])

    def test_account_budget_counts_disabled_connections(self):
        """同一账号下，停用分区过去一天的请求也占用总额度。"""
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET enabled=0,account_key='1',budget_json=? WHERE id=2",
                        (json.dumps({"events": {"search": [int(time.time()*1000)] * 800}}),))
        result = self.wait(self.service.start(**self.params)["search_id"])
        self.assertEqual(result["sources"][0]["status"], "rate_limited")
        self.assertFalse(self.sources[1].calls)

    def test_retry_first_page_and_invalidated_candidate(self):
        """首屏失败仅重试指定来源。会话终止后候选不能重用。"""
        self.sources[1].fail = True
        sid = self.service.start(**self.params)["search_id"]
        self.assertEqual(self.wait(sid)["state"], "partial")
        self.sources[1].fail = False
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET cooldown_until=NULL WHERE id=1")
        self.service.page(sid, connection_id="1", source_cursor=None, idempotency_key="retry-first-0001")
        result = self.wait(sid)
        self.assertEqual(len(result["items"]), 2)
        self.assertEqual(len(self.sources[2].calls), 1)
        self.service.close()
        with self.assertRaises(V1Error) as err:
            self.service.candidate(result["items"][0]["candidate_id"])
        self.assertEqual(err.exception.reason, "CANDIDATE_EXPIRED")

    def test_uses_and_categories_never_widen(self):
        """仅订阅连接不参与搜索，未授权分类不会发送请求，也不会禁用连接。"""
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET profile_json=? WHERE id=1",
                        (json.dumps({"uses": ["latest"]}),))
            con.execute("UPDATE pt_site_connection SET profile_json=? WHERE id=2",
                        (json.dumps({"categories": ["410"]}),))
        result = self.wait(self.service.start(**self.params, categories=["6000"])["search_id"])
        self.assertEqual(len(result["sources"]), 1)
        self.assertEqual(result["sources"][0]["status"], "denied")
        self.assertFalse(self.sources[1].calls)
        self.assertFalse(self.sources[2].calls)
        self.params["idempotency_key"] = "category-test-0001"
        sid = self.service.start(**self.params, categories=["410"])["search_id"]
        self.assertEqual(self.wait(sid)["state"], "complete")
        self.assertEqual(self.sources[2].calls[0][1], ("410",))
