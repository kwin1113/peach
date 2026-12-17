"""P10 公开磁力使用与 PT 相同的持久事务，不借道站点取种。"""
import json
import unittest
from dataclasses import replace

import test_pt_intents

from peach.pt_types import V1Error


class MagnetTests(unittest.TestCase):
    """复用 P05 双客户端、独立临时账本。"""

    def setUp(self):
        """公开磁力无需站点，保留两台客户端以检查全池去重。"""
        self.fx = fx = test_pt_intents.IntentTests()
        self.addCleanup(fx.doCleanups)
        fx.setUp()
        with fx.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET enabled=0")
        self.candidate = dict(transport="magnet", info_hash=fx.digest, library_id="lib",
                              code="ABC-123", size_bytes=None, target_id="1")

    def submit(self, target=1, downloader=1, **kwargs):
        """只传公开候选索引和用户授权，不把可控 URI 透传给下载器。"""
        return self.fx.engine.create_intent(candidate_id="public", target_id=target,
            downloader_id=downloader, mapping_id=downloader, strategy="index_in_place",
            candidate_lookup=lambda *_a, **_kw: self.candidate,
            idempotency_key=f"public-intent-key-{target}", **kwargs)

    def test_public_magnet(self):
        """无站点也能派发，先停再启动，重放与不同实例竞争不会添加第二次。"""
        fx = self.fx
        result = self.submit()
        self.assertEqual(self.submit(), result)
        self.candidate.update(target_id=2)
        with self.assertRaises(V1Error):
            self.submit(2, 2)
        fx.engine.tick()
        self.assertEqual(fx.engine.get(1)["submission_state"], "submitted")
        self.assertFalse(fx.resolves)
        self.assertEqual(len(fx.adds), 1)
        self.assertEqual(fx.adds[0].magnet_uri, "magnet:?xt=urn:btih:" + fx.digest)
        self.assertTrue(fx.adds[0].paused)
        self.assertEqual(fx.starts, [(1, "start", fx.digest)])
        row = fx.rows("pt_download_intent")[0]
        self.assertIsNone(row["observation_id"])
        self.assertNotIn("magnet:?", row["budget_json"])
        self.assertEqual(json.loads(row["budget_json"])["file_sizes"], {"0": 12})

    def test_validate_target_and_provenance(self):
        """不可把 PT 候选、错库、错编号、伪造哈希或未授权启动混入公开链。"""
        for field, value in (("connection_id", 1), ("target_id", 2), ("library_id", "other"),
                             ("code", "ABC-456"), ("info_hash", self.fx.digest + "&tr=secret")):
            original = self.candidate.copy()
            self.candidate[field] = value
            with self.subTest(field=field), self.assertRaises(V1Error):
                self.submit()
            self.candidate = original
        with self.assertRaises(V1Error):
            self.submit(start_mode="hold")
        self.assertFalse(self.fx.rows("pt_download_intent"))
        self.submit()
        with self.fx.db.write_transaction() as con:
            con.execute("UPDATE pt_downloader SET generation=2 WHERE id=1")
        self.fx.engine.tick()
        self.assertEqual(self.fx.engine.get(1)["submission_state"], "blocked")
        self.assertFalse(self.fx.adds)

    def test_no_metadata(self):
        """远端需启动后才能取得真实元数据。即便仍显示暂停和再次启动进程也不重复控制。"""
        fx = self.fx
        self.submit()
        fx.lookup_down = True
        fx.engine.tick()
        fx.lookup_down = False
        snapshot = replace(fx.mock[1, fx.digest], trackers=())
        fx.mock[1, fx.digest] = replace(snapshot, files=())
        fx.engine.reconcile(1)
        self.assertFalse(fx.starts)
        for _ in range(2):
            fx.engine = fx.build()
            fx.engine.recover()
            fx.engine.tick()
            self.assertEqual(len(fx.starts), 1)
            self.assertFalse(fx.rows("pt_task_file"))
        fx.mock[1, fx.digest] = snapshot
        fx.engine.reconcile(1)
        self.assertEqual(fx.engine.get(1)["submission_state"], "submitted")
        self.assertEqual(len(fx.adds), 1)
        self.assertEqual(len(fx.starts), 1)

    def test_lost_receipt_does_not_claim_foreign_task(self):
        """未知添加结果且仅同哈希不能拿到写权限，也不回落第二个实例。"""
        fx = self.fx
        self.submit()
        fx.fault = "after_receive"
        with self.assertRaises(test_pt_intents.Crash):
            fx.engine.tick()
        fx.mock[1, fx.digest] = replace(fx.mock[1, fx.digest], tags=(), trackers=())
        fx.engine = fx.build()
        fx.engine.recover()
        fx.engine.tick()
        self.assertFalse(fx.starts)
        self.assertEqual(fx.rows("pt_client_task")[0]["ownership"], "adopted_observe")
        self.assertEqual(len(fx.adds), 1)

    def test_metadata_ready_requires_durable_task_before_start(self):
        """客户端已经给出真实清单时，必须等 T3 落库才启动。"""
        fx = self.fx
        self.submit()
        fx.fault = "during_t3"
        with self.assertRaises(test_pt_intents.Crash):
            fx.engine.tick()
        self.assertFalse(fx.rows("pt_client_task"))
        self.assertFalse(fx.starts)
        fx.engine = fx.build()
        fx.engine.recover()
        fx.engine.tick()
        self.assertEqual(len(fx.adds), 1)
        self.assertEqual(len(fx.starts), 1)

    def test_cancel_while_awaiting_metadata(self):
        """授权已落库而启停复核尚未完成时取消，不能继续发送未执行的启动。"""
        fx = self.fx
        self.submit()
        fx.lookup_down = True
        fx.engine.tick()
        fx.lookup_down = False
        fx.mock[1, fx.digest] = replace(fx.mock[1, fx.digest], files=(), trackers=())
        fx.engine = fx.build()
        fx.engine.recover()

        def pause_gate():
            """模拟另一合法客户端在控制请求前由当前态读取修订号并取消。"""
            row = fx.rows("pt_download_intent")[0]
            data = json.loads(row["budget_json"])
            if data.get("start_attempted") and not data.get("cancel_requested"):
                fx.engine.action(1, action="cancel", expected_revision=row["revision"],
                                 idempotency_key="stop-before-metadata")
            return False

        fx.engine.paused = pause_gate
        fx.engine.tick()
        self.assertFalse(fx.starts)
        self.assertEqual(fx.engine.get(1)["reason"], "CANCEL_REQUESTED")
        self.assertEqual(len(fx.adds), 1)

    def test_transmission_receipt_cannot_authorize_replaced_task(self):
        """Transmission 的新增回执只属于本次请求，后续同哈希异代任务不可启动。"""
        fx = self.fx

        def client(idx, **kw):
            """模拟 Transmission 回执带哈希，重启后同哈希任务的新增时间发生变化。"""
            adapter = fx.client(idx, **kw)
            add = adapter.add

            def receive(request):
                """远端明确返回新增回执。"""
                return replace(add(request), info_hash=fx.digest)

            adapter.add = receive
            return adapter

        fx.engine.client = client
        fx.lookup_down = True
        self.submit()
        fx.engine.tick()
        fx.lookup_down = False
        fx.mock[1, fx.digest] = replace(fx.mock[1, fx.digest], tags=(), added_at="2099-01-01T00:00:00Z")
        fx.engine = fx.build()
        fx.engine.recover()
        fx.engine.tick()
        self.assertFalse(fx.starts)
        self.assertEqual(len(fx.adds), 1)
        self.assertEqual(fx.rows("pt_client_task")[0]["ownership"], "adopted_observe")
