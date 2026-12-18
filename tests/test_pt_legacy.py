"""P10 兼容入口通过旧公开 API 提交，账本与远端均为进程内隔离样本。"""
import unittest

import test_downloads_local
import test_pt_intents

from peach import downloads as dl
from peach import pt_legacy
from peach.follow_secrets import CredentialStore
from peach.pt_types import V1Error


class DispatchTests(unittest.TestCase):
    """同时运行旧提供方和 v1 引擎，按各自边界收到的请求计数。"""

    def setUp(self):
        """两台同协议客户端只能显式绑定其中一台。"""
        self.fx = fx = test_pt_intents.IntentTests()
        self.addCleanup(fx.doCleanups)
        fx.setUp()
        self.provider = test_downloads_local.FakeProvider()
        self.channel = dict(key="qbittorrent", library_id="lib", root=str(fx.root), kind="local",
                            label="qB", configured=True, target="/complete")
        self.service = dl.DownloadService(
            database=fx.db, state_root=fx.root / "state", credentials=CredentialStore(fx.root / "secrets"),
            providers=lambda key: self.provider, landing=None,
            channel_catalog=lambda: dict(providers=[self.channel], problems=[]))
        self.service.pt_engine = lambda: fx.engine

    def switch(self, owner, rev, entry="web", idx=1):
        """模拟管理员明确给出旧入口、目标实例、映射和修订。"""
        return pt_legacy.switch(self.service, library_id="lib", entry=entry, provider="qbittorrent",
                                downloader_id=str(idx), mapping_id=str(idx), owner=owner, expected_revision=rev)

    def submit(self, digest=None, browser=False, target=None):
        """普通入口即便伪造浏览器来源也只能使用 Web 绑定。"""
        return dl.submit_offline_download(self.service, magnet="magnet:?xt=urn:btih:" +
            (digest or self.fx.digest) + "&tr=https://secret.invalid/passkey", provider="qbittorrent",
            target=target, origin="browser:https://secret.invalid/", dedupe_code=browser, code="ABC-123",
            entry="browser" if browser else "web")

    def test_legacy_dispatch_inherits_authorized_automatic_link(self):
        """旧网页磁力入口切到 v1 后，同样遵循目标目录的整理授权。"""
        with self.fx.db.write_transaction() as con:
            con.execute("""UPDATE pt_path_mapping SET mode='hardlink',
                           probe_result_json='{"generation":1,"auto_hardlink":true,"checks":[{"name":"hardlink","state":"ok"}]}'
                           WHERE id=1""")
        self.switch("frozen", 0)
        self.switch("v1", 1)
        self.submit()
        self.assertEqual(self.fx.rows("pt_download_intent")[0]["strategy"], "hardlink")

    def test_explicit_cutover(self):
        """冻结不自动放行。切换成功后旧 ID 和日志可读，旧调度器不执行。"""
        self.assertFalse(pt_legacy.bindings(self.service))
        with self.assertRaises(V1Error):
            self.switch("v1", 0)
        self.assertEqual(self.switch("frozen", 0)["revision"], 1)
        with self.assertRaises(ValueError) as blocked:
            self.submit()
        self.assertEqual(blocked.exception.code, "errors.pt.ownershipConflict")
        with self.assertRaises(V1Error):
            self.switch("frozen", 0, idx=2)
        self.switch("v1", 1)
        with self.assertRaises(ValueError):
            self.submit(target="/complete/unmapped")
        result = self.submit()
        task = result["task"]
        self.assertEqual(task["intent_id"], "1")
        self.assertFalse(task["cancellable"])
        self.assertEqual(self.submit()["outcome"], "adopted")
        self.assertFalse(self.service.store.due(9999999999))
        self.assertIsNone(self.service.store.next_due(9999999999))
        self.assertRaises(ValueError, self.service.cancel, task["id"])
        self.fx.engine.tick()
        self.assertEqual(len(self.fx.adds), 1)
        self.assertFalse(self.fx.resolves)
        self.assertFalse(self.provider.submitted)
        self.assertEqual(self.fx.rows("pt_client_task")[0]["legacy_download_task_id"], task["id"])
        self.assertEqual(self.service.snapshot()["tasks"][0]["client_task_id"], "1")
        self.assertEqual(len(self.service.store.submissions(task["id"])), 2)
        self.assertNotIn("secret.invalid", str(self.fx.rows("download_submission")))

    def test_unknown_legacy_cannot_cut_over(self):
        """存量轮询保留旧归属，未观察到接收不能接管，重新冻结才可查看差异。"""
        task = self.submit("f"*40)["task"]
        frozen = self.switch("frozen", 0)
        self.assertEqual(frozen["snapshot"]["unresolved_ids"], [task["id"]])
        for owner in ("legacy", "v1"):
            with self.assertRaises(V1Error):
                self.switch(owner, 1)
        self.service.advance(self.service.store.get(task["id"]))
        self.assertEqual(self.switch("frozen", 1)["snapshot"]["unresolved_ids"], [])
        self.switch("v1", 2)
        self.assertEqual(self.submit("f"*40)["task"]["id"], task["id"])
        self.assertEqual(len(self.provider.submitted), 1)
        self.assertFalse(self.fx.rows("pt_download_intent"))

    def test_rollback_and_restarts(self):
        """重启回读旧入口对应版本；回退后只能提交新任务，未知结果只可对账。"""
        self.switch("frozen", 0)
        self.switch("v1", 1)
        self.submit()
        self.fx.lookup_down = True
        self.fx.engine.tick()
        self.assertEqual(self.switch("frozen", 2)["snapshot"]["unresolved_intent_ids"], ["1"])
        with self.assertRaises(V1Error):
            self.switch("legacy", 3)
        self.fx.lookup_down = False
        self.fx.engine = self.fx.build()
        self.fx.engine.recover()
        self.fx.engine.tick()
        self.switch("legacy", 3)
        self.assertEqual(pt_legacy.bindings(self.service)[0]["owner"], "legacy")
        self.assertEqual(self.submit()["outcome"], "adopted")
        self.submit("e"*40)
        self.assertEqual(len(self.fx.adds), 1)
        self.assertEqual(len(self.provider.submitted), 1)

    def test_browser_does_not_fall_back(self):
        """浏览器入口独立。未开启 PT 或绑定换代时旧网页仍可用，脚本不触发站点。"""
        self.switch("frozen", 0, "browser")
        self.switch("v1", 1, "browser")
        self.service.pt_engine = lambda: None
        with self.assertRaises(ValueError):
            self.submit(browser=True)
        self.assertFalse(self.provider.submitted)
        self.service.pt_engine = lambda: self.fx.engine
        with self.fx.db.write_transaction() as con:
            con.execute("UPDATE pt_downloader SET generation=2 WHERE id=1")
        with self.assertRaises(ValueError):
            self.submit(browser=True)
        self.submit()
        self.assertEqual(len(self.provider.submitted), 1)
        self.assertFalse(self.fx.adds)
        self.assertFalse(self.fx.resolves)

    def test_direct_v1_reservation_prevents_parallel_legacy_dispatch(self):
        """直接 v1 入口已占用的哈希，即使旧渠道尚未切换也不能重发。"""
        self.fx.engine.create_intent(candidate_id="public", target_id=1,
            downloader_id=1, mapping_id=1, strategy="index_in_place",
            candidate_lookup=lambda *_a, **_kw: dict(transport="magnet", info_hash=self.fx.digest,
                                                     library_id="lib", target_id=1),
            idempotency_key="public-intent-key-1")
        with self.assertRaises(ValueError):
            self.submit()
        self.assertFalse(self.provider.submitted)
        self.assertFalse(self.fx.rows("download_task"))

    def test_linked_views_are_single_and_read_only(self):
        """旧日志、脚本、资产来源和后台告警合并同一关联，只读历史不被新状态覆盖。"""
        from types import SimpleNamespace

        from peach import background_issues, jav_browser, web_catalog, web_downloads

        fx = self.fx
        contract = SimpleNamespace(database=fx.db, downloads=self.service, follow_state_root=fx.root,
                                   read_connection=fx.db.read_connection,
                                   cached_until_changed=lambda _key, load, *_a, **_kw: load())
        browser = jav_browser.JavBrowser(contract, search=lambda *_a: self.fail("不应再搜索"))
        self.switch("frozen", 0, "browser")
        self.switch("v1", 1, "browser")
        task = self.submit(browser=True)["task"]
        fx.engine.tick()
        with fx.db.write_transaction() as con:
            con.execute("UPDATE pt_client_task SET missing_flag=1")
            con.execute("UPDATE download_task SET failure_detail='old'")
        issues = background_issues._downloads(None, contract, None)
        self.assertEqual([(r.key, r.title_params) for r in issues], [("pt-downloads", {"count": 1})])
        self.assertEqual(browser.status("ABC-123")["task_id"], task["id"])
        self.assertEqual(web_downloads.q_downloads(contract, {})["total"], 1)
        self.assertEqual(web_catalog.group_inputs(contract), ((),))
        with fx.db.write_transaction() as con:
            con.execute("UPDATE pt_client_task SET missing_flag=0,download_state='completed'")
            con.execute("INSERT INTO asset(id,location,path,name,medium,code) "
                        "VALUES(1,'local','abc.mkv','abc.mkv','video','ABC-123')")
            con.execute("UPDATE pt_task_file SET asset_id=1,is_main=1")
        self.assertEqual(browser.status("ABC-123")["asset_id"], 1)
        self.assertFalse(background_issues._downloads(None, contract, None))
        self.assertEqual(web_catalog.group_inputs(contract), (((1, ("ABC-123.mkv",)),),))
        self.assertEqual(fx.rows("download_task")[0]["state"], "submitted")

    def test_source_revision_ignores_polling_but_tracks_rebinding(self):
        """同资产的任务来源改名也应刷新版次，轮询和未入库文件不能推动目录版本。"""
        self.switch("frozen", 0)
        self.switch("v1", 1)
        self.submit()
        self.fx.engine.tick()
        with self.fx.db.write_transaction() as con:
            def revision():
                """沿用媒体库现有版本，通知已打开的列表和详情页重新查询。"""
                return con.execute("SELECT n FROM ledger_revision WHERE tbl='asset_catalog'").fetchone()[0]

            con.execute("INSERT INTO asset(id,location,path,name,medium) "
                        "VALUES(1,'local','test.mkv','test.mkv','video')")
            first = revision()
            con.execute("UPDATE pt_client_task SET missing_flag=1")
            con.execute("UPDATE pt_task_file SET is_main=1")
            self.assertEqual(revision(), first)
            con.execute("UPDATE pt_task_file SET asset_id=1")
            self.assertGreater(revision(), first)
            bound = revision()
            con.execute("UPDATE pt_task_file SET asset_id=asset_id")
            con.execute("UPDATE pt_client_task SET missing_flag=0")
            self.assertEqual(revision(), bound)
            con.execute("UPDATE pt_task_file SET source_rel_path='new.mkv'")
            self.assertGreater(revision(), bound)
            renamed = revision()
            con.execute("UPDATE pt_task_file SET asset_id=NULL")
            self.assertGreater(revision(), renamed)

    def test_browser_recognises_unlinked_v1_without_exposing_identifiers(self):
        """受限脚本只能获知作品已在途，不可通过旧编号读到 PT 站点、下载器、意图或任务。"""
        from types import SimpleNamespace

        from peach.jav_browser import JavBrowser

        fx = self.fx
        fx.submit()
        contract = SimpleNamespace(database=fx.db, downloads=self.service, follow_state_root=fx.root)
        browser = JavBrowser(contract, search=None)
        status = browser.status("ABC-123")
        self.assertEqual(status["state"], "submitted")
        for key in ("intent_id", "client_task_id", "task_id", "connection_id", "downloader_id"):
            self.assertNotIn(key, status)
        self.assertFalse(fx.resolves)

    def test_address_or_channel_root_changes_require_a_new_freeze(self):
        """同名旧渠道变更地址、目录或库，不能静默沿用冻结时的确认或回落旧路径。"""
        from dataclasses import replace

        self.service.config = replace(self.service.config, qbittorrent_address="https://one.invalid")
        self.switch("frozen", 0)
        self.service.config = replace(self.service.config, qbittorrent_address="https://two.invalid")
        with self.assertRaises(V1Error):
            self.switch("v1", 1)
        self.switch("frozen", 1)
        self.switch("v1", 2)
        original = self.channel.copy()
        for field, changed in [("root", "/different"), ("library_id", "other"), ("target", "/elsewhere")]:
            self.channel[field] = changed
            with self.subTest(field=field), self.assertRaises(ValueError):
                self.submit()
            self.channel.update(original)
        self.service.config = replace(self.service.config, qbittorrent_address="https://three.invalid")
        with self.assertRaises(ValueError):
            self.submit()
        self.assertFalse(self.fx.rows("pt_download_intent"))
        self.assertFalse(self.provider.submitted)
        self.assertNotIn("invalid", str(pt_legacy.bindings(self.service)))

    def test_local_cancel_does_not_clear_unresolved_submission(self):
        """旧 BT 取消只是不再跟踪，不能把远端是否已收单未知变成可重发。"""
        task = self.submit()["task"]
        self.service.cancel(task["id"])
        snapshot = self.switch("frozen", 0)["snapshot"]
        self.assertEqual(snapshot["unresolved_ids"], [task["id"]])
        with self.assertRaises(V1Error):
            self.switch("v1", 1)

    def test_concurrent_freeze_and_legacy_order(self):
        """先后受理顺序只能落成两种可解释的账本，不能跨过快照后再走旧派发。"""
        from concurrent.futures import ThreadPoolExecutor
        from threading import Barrier

        ready = Barrier(2)

        def order():
            """与冻结同时竞争旧入口锁。"""
            ready.wait()
            try:
                return self.submit()["task"]["id"]
            except ValueError:
                return None

        with ThreadPoolExecutor(max_workers=2) as pool:
            accepted = pool.submit(order)
            ready.wait()
            snapshot = self.switch("frozen", 0)["snapshot"]
            idx = accepted.result()
        self.assertEqual(snapshot["legacy_ids"], [idx] if idx else [])
        self.assertEqual(len(self.provider.submitted), int(bool(idx)))
        self.assertFalse(self.fx.rows("pt_download_intent"))
