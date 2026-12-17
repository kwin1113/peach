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
            target=target, origin="browser:https://secret.invalid/", dedupe_code=browser, code="ABC-123")

    def test_explicit_cutover(self):
        """冻结不自动放行。切换成功后旧 ID 和日志可读，旧调度器不执行。"""
        self.assertFalse(pt_legacy.bindings(self.service))
        with self.assertRaises(V1Error):
            self.switch("v1", 0)
        self.assertEqual(self.switch("frozen", 0)["revision"], 1)
        with self.assertRaises(ValueError):
            self.submit()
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
