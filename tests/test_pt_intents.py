"""T003 P05 V04/V05，使用临时账本、无效域名与进程内离线适配器。"""
import json
import sqlite3
import unittest
from unittest.mock import patch
import time
from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from pathlib import Path
from tempfile import TemporaryDirectory

import bencode2

from support.ledger import fresh_ledger

from peach.pt_capacity import CapacityBudgeter
from peach.pt_clients.base import (
    AddOutcome, AddResult, DownloaderConfig, FileEntry, TorrentSnapshot, TrackerSummary,
)
from peach.pt_intents import IntentEngine
from peach.pt_search import save_observation
from peach.pt_sites.base import SiteProtocolDrift, SiteRateLimited, SiteRelease, utc_now_text
from peach.pt_sites.mteam import DownloadAddressRejected
from peach.pt_sites.bencode_strict import validate_torrent
from peach.pt_types import DownloadState, SeedingState, TrackerState, V1Error
from peach.repository import LedgerDatabase


class Crash(BaseException):
    """模拟进程消失，跳过所有面向普通异常的补偿。"""


class IntentTests(unittest.TestCase):
    """模拟两台客户端，测试断点、预算、并发与未知状态。"""

    def setUp(self):
        """构建可复验的私有样本及两个独立实例，数据库开启外键。"""
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.db = LedgerDatabase(fresh_ledger(self.root))
        self.mock = {}
        self.adds = []
        self.starts = []
        self.resolves = []
        self.fault = ""
        self.lost = False
        self.lookup_down = False
        self.checks = 0
        self.add_outcome = AddOutcome.ACCEPTED
        self.release = SiteRelease("42", utc_now_text(), title="ABC-123 1080p", size_bytes=12)
        self.torrent = bencode2.bencode({b"announce": b"https://tracker.example/announce?token=redacted",
            b"info": {b"name": b"ABC-123.mkv", b"length": 12, b"private": 1,
                      b"piece length": 1024, b"pieces": b"a" * 20}})
        self.digest = validate_torrent(self.torrent).info_hash
        with self.db.write_transaction() as con:
            con.execute("INSERT INTO pt_site_connection(id,site_id,kind,name,label,profile_json,"
                        "created_at,updated_at) VALUES(1,'site','mteam','test','test',?,'t','t')",
                        (json.dumps({"tracker_hosts": ["tracker.example"]}),))
            save_observation(con, 1, self.release)
            for idx in (1, 2, 3, 4):
                con.execute("INSERT INTO pt_target(id,library_id,code_key,edition_goal,target_state,"
                            "created_at,updated_at) VALUES(?,'lib','ABC-123',?,'waiting_match','t','t')",
                            (idx, str(idx)))
            for idx in (1, 2):
                con.execute("INSERT INTO pt_downloader(id,name,label,driver,endpoint,created_at,updated_at) "
                            "VALUES(?,?,'fake','qbittorrent','https://client.example','t','t')", (idx, str(idx)))
                con.execute("INSERT INTO pt_path_mapping(id,downloader_id,version,remote_root,source_root_id,"
                            "library_root_id,mode,created_at,updated_at) "
                            "VALUES(?,?,1,'/complete','downloads','lib','local','t','t')", (idx, idx))
        self.engine = self.build()

    def build(self):
        """复用离线远端状态，但重建引擎、锁与进程内容量表。"""
        return IntentEngine(self.db.db_path, site=lambda *_a, **_kw: self, client=self.client,
                            source_root=lambda _: self.root, capacity=CapacityBudgeter(),
                            checkpoint=self.checkpoint)

    def checkpoint(self, name):
        """精准在事务两侧模拟中止。"""
        if name == self.fault:
            self.fault = ""
            raise Crash()

    def no_write_lock(self):
        """每次站点和下载器调用时，另开写事务验证没有持有 SQLite 写锁。"""
        with self.db.write_transaction(notify=False, timeout=0) as con:
            con.execute("BEGIN IMMEDIATE")

    def detail(self, remote_id):
        """复核详情不取种。"""
        self.no_write_lock()
        return self.release

    def resolve(self, attempt):
        """取种前直接读取本次尝试与预算。"""
        self.no_write_lock()
        self.resolves.append(attempt)
        if isinstance(self.fault, SiteProtocolDrift):
            raise self.fault
        return self.torrent

    def client(self, idx, **kw):
        """同一个离线下载器也可以模拟响应在远端接收后丢失。"""
        owner = self

        class Client:
            config = DownloaderConfig(idx, "qbittorrent", "https://client.example")

            def inspect(self, info_hash):
                """通过哈希查重或回读，不存在时返回空。"""
                owner.no_write_lock()
                if owner.lookup_down and owner.adds:
                    raise TimeoutError()
                row = owner.mock.get((idx, info_hash))
                if row and owner.checks:
                    owner.checks -= 1
                    return replace(row, download_state=DownloadState.CHECKING)
                return row

            def add(self, request):
                """先建立远端任务，再根据注入的故障返回结果。"""
                owner.no_write_lock()
                owner.adds.append(request)
                if owner.add_outcome != AddOutcome.REJECTED:
                    owner.mock[idx, owner.digest] = TorrentSnapshot(
                        owner.digest, 1, DownloadState.PAUSED, SeedingState.STOPPED, utc_now_text(),
                        save_root=request.save_path, tags=request.tags, added_at=utc_now_text(),
                        trackers=(TrackerSummary(bencode2.bdecode(owner.torrent)[b"announce"].decode(), TrackerState.WORKING),),
                        files=(FileEntry(0, bencode2.bdecode(owner.torrent)[b"info"][b"name"].decode(), 12, 0, True),))
                owner.checkpoint("after_receive")
                if owner.lost:
                    raise TimeoutError()
                return AddResult(owner.add_outcome)

            def control(self, action, info_hash):
                """记录所有控制操作，确保未知任务不会重发或强制删除。"""
                owner.no_write_lock()
                owner.starts.append((idx, action, info_hash))

        return Client()

    def submit(self, target=1, downloader=1, key="intent-request-0001", release_id="42", observation=1, revision=1,
               code="ABC-123", **kwargs):
        """模拟由服务端从会话解析候选，HTTP 请求中不携带发布身份。"""
        def lookup(_cid, **_kw):
            return {"observation_id": observation, "target_id": target, "library_id": "lib",
                    "connection_id": 1, "connection_revision": revision, "remote_id": release_id,
                    "code": code, "rule": {}}
        return self.engine.create_intent(candidate_id=f"C{target}", candidate_lookup=lookup,
                                         target_id=str(target), downloader_id=str(downloader),
                                         strategy="index_in_place", idempotency_key=key, **kwargs)

    def rows(self, table):
        """按主键检查数据库事实。"""
        with self.db.read_connection() as con:
            return [dict(r) for r in con.execute(f"SELECT * FROM {table} ORDER BY id")]

    def activity(self):
        """只读取持久观测，模拟重新打开站点管理页。"""
        return json.loads(self.rows("pt_site_connection")[0]["capabilities_json"] or "{}")["activity"]

    def test_download_labels_survive_detail_and_restart(self):
        """发布详情没有标签时，保留搜索选中版本。后续重搜不能改掉旧任务。"""
        with self.db.write_transaction() as con:
            save_observation(con, 1, replace(self.release, site_labels=("中字", "4K")))
        self.submit()
        self.engine.tick()
        with self.db.write_transaction() as con:
            save_observation(con, 1, replace(self.release, site_labels=("其他",)))
        self.build().recover()
        row = self.rows("pt_download_intent")[0]
        self.assertEqual(row["submission_state"], "submitted")
        self.assertEqual(json.loads(row["budget_json"])["resource_labels"], ["中字", "4K"])

    def test_detail_can_supply_missing_labels(self):
        """首次搜索无标签时，使用已通过远端发布身份核对的详情，不增加请求。"""
        self.submit()
        self.release = replace(self.release, site_labels=("AI破解",))
        self.engine.tick()
        self.assertEqual(json.loads(self.rows("pt_download_intent")[0]["budget_json"])["resource_labels"],
                         ["AI破解"])

    def test_backfill_only_exact_release(self):
        """旧任务只接受同一连接、同一发布的标签，补录后即使观测被删除也能保留。"""
        self.submit()
        self.engine.tick()
        with self.db.write_transaction() as con:
            other = save_observation(con, 1, replace(self.release, remote_id="43", site_labels=("错误版本",)))
            save_observation(con, 1, replace(self.release, site_labels=("中字",)))
            con.execute("UPDATE pt_download_intent SET budget_json=json_remove(budget_json,'$.resource_labels'),"
                        "observation_id=?", (other,))
        self.build().recover()
        self.assertFalse(json.loads(self.rows("pt_download_intent")[0]["budget_json"]).get("resource_labels"))
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_download_intent SET observation_id=1")
        self.build().recover()
        with self.db.write_transaction() as con:
            con.execute("DELETE FROM pt_release_observation")
        self.build().recover()
        self.assertEqual(json.loads(self.rows("pt_download_intent")[0]["budget_json"])["resource_labels"], ["中字"])

    def test_rate_limit_waits_across_restart(self):
        """额度不足时不浪费详情请求，重启保留时间，到期只取一次。"""
        self.submit()
        now = int(time.time() * 1000)
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET budget_json=?",
                        (json.dumps({"events": {"acquire": [now] * 80}}),))
        with patch.object(self, "detail", wraps=self.detail) as detail:
            self.engine.tick()
            waiting = self.engine.get(1)
            self.assertEqual((waiting["submission_state"], waiting["reason"]), ("queued", "RATE_LIMITED"))
            self.assertGreater(waiting["retry_at"], utc_now_text())
            self.assertEqual(waiting["attempt_count"], 0)
            engine = self.build()
            engine.recover()
            engine.tick()
            self.assertEqual(engine.get(1)["revision"], waiting["revision"])
            detail.assert_not_called()
            self.assertFalse(self.resolves)
        # 在临时账本模拟时间窗口已过，不修改系统时间。
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET budget_json='{}',cooldown_until=NULL")
            con.execute("UPDATE pt_download_intent SET budget_json=json_set(budget_json,'$.retry_at',?)",
                        ("2000-01-01T00:00:00.000Z",))
        engine.tick()
        engine.tick()
        self.assertEqual(engine.get(1)["submission_state"], "submitted")
        self.assertNotIn("retry_at", engine.get(1))
        self.assertEqual((len(self.adds), len(self.resolves)), (1, 1))

    def test_detail_limit_and_uncertain_resolve(self):
        """详情限流可等待，取种已发出后结果未知必须停止，不能自动重复取种。"""
        self.submit()
        error = SiteRateLimited("limited", retry_after_ms=90000)
        with patch.object(self, "detail", side_effect=error):
            self.engine.tick()
        waiting = self.engine.get(1)
        self.assertEqual(waiting["reason"], "RATE_LIMITED")
        self.assertGreater(waiting["retry_at"], utc_now_text())
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET cooldown_until=NULL")
            con.execute("UPDATE pt_download_intent SET budget_json=json_remove(budget_json,'$.retry_at')")
        with patch.object(self, "resolve", side_effect=error) as resolve:
            self.engine.tick()
            self.engine.tick()
            resolve.assert_called_once()
        self.assertEqual(self.engine.get(1)["submission_state"], "acquisition_unknown")
        self.assertFalse(self.adds)

    def test_stage_transitions_retry_and_recovery(self):
        """取种不确定与下载器未核实相互独立，重启回读不得再发送。"""
        self.fault = DownloadAddressRejected("sensitive-address")
        self.submit()
        self.engine.tick()
        first = self.activity()
        self.assertEqual(first["resolve"]["state"], "uncertain")
        self.assertEqual(first["resolve"]["reason"], "DOWNLOAD_ADDRESS_REJECTED")
        self.assertNotIn("receive", first)
        self.assertNotIn("sensitive-address", str(first))
        self.fault = ""
        self.lost = self.lookup_down = True
        self.engine.action(1, action="retry_acquire", expected_revision=self.engine.get(1)["revision"],
                           idempotency_key="retry-stage-0001")
        self.engine.tick()
        second = self.activity()
        self.assertEqual(second["resolve"]["state"], "verified")
        self.assertEqual(second["receive"]["state"], "uncertain")
        self.lookup_down = False
        self.engine = self.build()
        self.engine.recover()
        self.engine.tick()
        self.assertEqual(self.activity()["resolve"], second["resolve"])
        self.assertEqual(self.activity()["receive"]["state"], "verified")
        self.assertTrue(self.activity()["receive"]["checked_at"])
        self.assertEqual((len(self.resolves), len(self.adds)), (2, 1))

    def test_mteam_without_saved_tracker_can_submit_builtin_tracker(self):
        """历史连接未写入 Tracker 时仅使用站点预设，模拟 qB 回读同一主机。"""
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET profile_json='{}'")
        content = bencode2.bdecode(self.torrent)
        content[b"announce"] = b"https://tracker.m-team.cc/announce"
        self.torrent = bencode2.bencode(content)
        self.submit()
        self.engine.tick()
        self.assertEqual(self.engine.get(1)["submission_state"], "submitted")
        self.assertEqual(len(self.adds), 1)

    def test_custom_tracker_replaces_preset_and_foreign_hosts_stay_blocked(self):
        """已有自定义名单不扩大授权，即便来自官方预设也须拒绝。"""
        content = bencode2.bdecode(self.torrent)
        content[b"announce-list"] = [[b"https://tracker.m-team.cc/announce"]]
        self.torrent = bencode2.bencode(content)
        self.submit()
        self.engine.tick()
        self.assertEqual(self.engine.get(1)["submission_state"], "blocked")
        self.assertFalse(self.adds)

    def test_auto_mteam_preset_rejects_unlisted_tracker(self):
        """即使已经授权自动投递，未知 Tracker 也不能进下载器。"""
        self.automatic(use_preset=True)
        self.engine.tick()
        self.assertEqual(len(self.resolves), 1)
        self.assertEqual(self.engine.get(1)["submission_state"], "blocked")
        self.assertFalse(self.adds)

    def test_manual_submission_inherits_authorized_automatic_link(self):
        """手动任务沿用管理员在当前映射上的自动整理选择。"""
        with self.db.write_transaction() as con:
            con.execute("""UPDATE pt_path_mapping SET mode='hardlink',
                           probe_result_json='{"generation":1,"auto_hardlink":true,"checks":[{"name":"hardlink","state":"ok"}]}'
                           WHERE id=1""")
        self.submit()
        self.assertEqual(self.rows("pt_download_intent")[0]["strategy"], "hardlink")

    def test_double_click_and_timeout(self):
        """重复点击只接受一次，网络丢响应也只允许一项远端任务。"""
        with ThreadPoolExecutor(max_workers=4) as pool:
            responses = list(pool.map(lambda _: self.submit(), range(8)))
        self.assertTrue(all(response == responses[0] for response in responses))
        self.assertEqual(len(self.rows("pt_request_receipt")), 1)
        self.assertEqual(self.engine.lookup("intent-request-0001"), responses[0])
        with self.assertRaises(V1Error) as err:
            self.submit(downloader=2)
        self.assertEqual(err.exception.reason, "KEY_REUSED")
        with self.assertRaises(V1Error) as err:
            self.submit(downloader=2, key="intent-request-0002")
        self.assertEqual(err.exception.reason, "TARGET_BUSY")
        self.lost = True
        self.lookup_down = True
        self.engine.tick()
        self.assertEqual(self.engine.get(1)["submission_state"], "submit_unknown")
        self.assertFalse(self.rows("pt_client_task"))
        self.assertEqual(self.adds[0].torrent_bytes, self.torrent)
        self.lookup_down = False
        self.engine = self.build()
        self.engine.recover()
        self.engine.tick()
        self.assertEqual(self.engine.get(1)["submission_state"], "submitted")
        self.assertEqual(len(self.adds), 1)
        self.assertEqual(len(self.resolves), 1)
        self.assertEqual(len(self.rows("pt_task_file")), 1)
        self.assertIsNone(self.rows("pt_download_intent")[0]["manifest_json"])
        data = json.loads(self.rows("pt_download_intent")[0]["budget_json"])
        self.assertEqual(data["file_sizes"], {"0": 12})
        self.assertEqual(data["remote_indices"], {"0": 0})
        self.assertEqual(data["task_added_at"], self.mock[1, self.digest].added_at)
        self.assertEqual(self.rows("pt_client_task")[0]["ownership"], "peach_managed")
        self.assertEqual(self.engine.capacity.snapshot()[0]["key"], "task:1")
        self.assertNotIn("redacted", str(self.rows("pt_download_intent")))

    def test_pending_confirmation_and_rejection(self):
        """待确认不占容量，确认后才投递，明确拒绝且查无任务才释放。"""
        self.submit(pending_confirm=True)
        self.engine.tick()
        self.assertFalse(self.resolves)
        self.assertEqual(self.engine.capacity.snapshot(), [])
        request = dict(action="confirm", expected_revision=1, idempotency_key="confirm-test-001")
        response = self.engine.action(1, **request)
        self.assertEqual(self.engine.action(1, **request), response)
        self.assertEqual(self.engine.get(1)["submission_state"], "queued")
        self.add_outcome = AddOutcome.REJECTED
        self.engine.tick()
        self.assertEqual(self.engine.get(1)["submission_state"], "rejected")
        self.assertEqual(self.engine.capacity.snapshot(), [])

    def alternative(self):
        """模拟同一作品的独立发布，原任务保持在下载器中。"""
        self.submit()
        self.engine.tick()
        self.original = self.digest
        self.release = replace(self.release, remote_id="43")
        with self.db.write_transaction() as con:
            observation = save_observation(con, 1, self.release)
        self.torrent = self.torrent.replace(b"ABC-123.mkv", b"ALT-123.mkv")
        self.digest = validate_torrent(self.torrent).info_hash
        return dict(release_id="43", observation=observation, key="replace-intent-0001",
                    replace_task_id=1, authorize_replace=lambda con: 1)

    def test_replace_api(self):
        """真实搜索、队列、预览及意图入口共用同一账本，伪造票据不发单，重放不重复取种。"""
        from types import SimpleNamespace
        from fastapi import FastAPI
        from fastapi.testclient import TestClient
        from peach import routes_v1_core, routes_v1_tasks, web_v1_common
        from peach.pt_search import SearchService
        from peach.pt_sites.base import SearchPage
        self.alternative()
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_target SET edition_goal='default' WHERE id=1")
        source = SimpleNamespace(search=lambda *a, **k: SearchPage((self.release,), "fake", requested_page=1,
                                                                   complete=True, raw_count=1))
        search = SearchService(self.db.db_path, site=lambda *a, **k: source)
        self.addCleanup(search.close)
        app = FastAPI()
        app.include_router(routes_v1_tasks.router)
        app.include_router(routes_v1_core.router)
        app.state.database = self.db
        app.state.v1_authenticator = lambda req: None
        app.state.pt = SimpleNamespace(intents=self.engine, search=search, paused=lambda: False,
                                       reconciler=SimpleNamespace(status=lambda _: dict(stale=False)))
        @app.exception_handler(V1Error)
        async def error(request, exc):
            """将领域拒绝转换为 HTTP 状态。"""
            return web_v1_common.v1_error_response(request, exc.reason, status=exc.status_code)
        client = TestClient(app, base_url="http://testserver/api/v1/")
        self.addCleanup(client.close)
        task = client.get("activity-downloads?view=queue").json()["client_tasks"]["items"][0]
        self.assertEqual(task["replacement"], dict(site_id="site", release_id="42", target_id="1"))
        sid = search.start(library_id="lib", query=task["title"], query_type="code", scope="pt",
                           idempotency_key="switch-search-0001")["search_id"]
        for _ in range(100):
            results = search.get(sid)
            if results["state"] != "running":
                break
            time.sleep(0.01)
        candidate = results["items"][0]
        body = dict(candidate_id=candidate["candidate_id"], target_id=candidate["target_id"], downloader_id="1",
                    strategy="index_in_place", mapping_id="1", idempotency_key="switch-api-create-001",
                    replacement=dict(task_id=1, expected_revision=1, confirmation_id="bad"))
        self.assertEqual(client.post("intents", json=body).status_code, 410)
        preview = client.post("tasks/1/preview", json=dict(expected_revision=1, action="remove_keep_files")).json()
        body["replacement"]["confirmation_id"] = preview["confirmation_id"]
        created = client.post("intents", json=body)
        self.assertEqual(created.status_code, 202, created.text)
        self.assertEqual(client.post("intents", json=body).json(), created.json())
        self.assertEqual(client.post("intents", json=dict(body, idempotency_key="switch-api-create-002")).status_code, 410)
        original = client.get("activity-downloads?view=queue").json()["client_tasks"]["items"][0]
        self.assertEqual(original["switch_state"], "queued")
        self.assertIsNone(original["replacement"])
        self.assertEqual(len(self.resolves), 1)

        # 新种已写入账本，但 qB 仍在校验或启动，不能抢先告诉用户移除失败。
        starting = []
        launch = self.engine._start_verified

        def observe(*args):
            """在真实交接窗口内从队列接口读取一次，不改变下载器行为。"""
            rows = client.get("activity-downloads?view=queue").json()["client_tasks"]["items"]
            starting.append(next(t for t in rows if t["id"] == "1")["pending_action"])
            launch(*args)

        with patch.object(self.engine, "_start_verified", side_effect=observe):
            self.engine.tick()
        self.assertEqual(starting, ["starting_replacement"])
        rows = client.get("activity-downloads?view=queue").json()["client_tasks"]["items"]
        self.assertEqual({t["id"]: t["pending_action"] for t in rows}, {"1": "replace", "2": "receive"})

    def test_replace_same_path(self):
        """不同哈希同文件名，即使暂存区尚未移动，也不能写入旧文件。"""
        self.submit(**self.alternative())
        self.torrent = self.torrent.replace(b"ALT-123.mkv", b"ABC-123.mkv").replace(b"a"*20, b"b"*20)
        self.digest = validate_torrent(self.torrent).info_hash
        self.engine.tick()
        self.assertEqual(self.engine.get(2)["reason"], "PATH_CONFLICT")
        self.assertEqual(len(self.adds), 1)

    def test_replace_paused(self):
        """新种未启动时保留原种。"""
        self.check_retained(finished=False)

    def test_replace_finished(self):
        """原种刚完成时也必须保留做种任务。"""
        self.check_retained(finished=True)

    def check_retained(self, *, finished):
        """新种未启动、原种已完成时，任何一种都不能移除原种。"""
        from types import SimpleNamespace
        from peach import pt_task_actions
        self.submit(**self.alternative())
        self.engine.tick()
        receipt = next(r for r in self.rows("pt_request_receipt") if r["operation"] == pt_task_actions.OPERATION)
        runtime = SimpleNamespace(paused=lambda: False, adapters=SimpleNamespace(client=self.client))
        state = SimpleNamespace(database=self.db, pt=runtime)
        if finished:
            self.mock[1, self.digest] = replace(self.mock[1, self.digest], download_state=DownloadState.DOWNLOADING)
            self.mock[1, self.original] = replace(self.mock[1, self.original], download_state=DownloadState.COMPLETED,
                                                  seeding_state=SeedingState.SEEDING, progress=1)
        with self.db.read_connection() as con:
            self.assertEqual(pt_task_actions.busy_ids(con), {1, 2})
        with patch.object(pt_task_actions, "_send") as send:
            pt_task_actions._execute(state, receipt)
            send.assert_not_called()
        self.assertEqual(self.rows("pt_request_receipt")[-1]["state"], "failed")

    def test_replace_after_start(self):
        """新任务启动回读成功才允许保留文件移除旧任务，确认后原目标交给新任务。"""
        from types import SimpleNamespace
        from peach import pt_task_actions
        args = self.alternative()
        accepted = self.submit(**args)
        self.assertEqual(self.submit(**args), accepted)
        with self.assertRaises(V1Error):
            self.submit(**dict(args, key="replace-intent-0002"))
        self.engine.tick()
        self.assertEqual(len(self.adds), 2)
        self.assertEqual([r["active_flag"] for r in self.rows("pt_client_task")], [1, 1])
        self.mock[1, self.digest] = replace(self.mock[1, self.digest], download_state=DownloadState.PENDING,
                                             seeding_state=SeedingState.NOT_READY)
        receipt = next(r for r in self.rows("pt_request_receipt") if r["operation"] == pt_task_actions.OPERATION)
        client = self.client(1)
        def remove(action, info_hash):
            """只接受旧哈希，并模拟远端移除成功。"""
            self.assertEqual((action, info_hash), ("remove_keep_files", self.original))
            self.mock.pop((1, info_hash))
            return SimpleNamespace(accepted=True)
        client.control = remove
        runtime = SimpleNamespace(paused=lambda: False, adapters=SimpleNamespace(client=lambda *a, **k: client))
        pt_task_actions._execute(SimpleNamespace(database=self.db, pt=runtime), receipt)
        self.assertEqual([r["active_flag"] for r in self.rows("pt_client_task")], [0, 1])
        old, new = self.rows("pt_download_intent")
        self.assertEqual((old["submission_state"], new["target_id"]), ("cancelled", 1))
        self.assertEqual(self.rows("pt_target")[0]["target_state"], "reserved")

    def test_replace_rejected_and_guarded(self):
        """同发布、跨目标、修订过期或已完成均拒绝，下载器拒绝也不移除原任务。"""
        args = self.alternative()
        for bad in (dict(release_id="42", observation=1), dict(target=2), dict(authorize_replace=lambda con: 99)):
            with self.assertRaises(V1Error):
                self.submit(**dict(args, **bad))
        self.add_outcome = AddOutcome.REJECTED
        self.submit(**args)
        self.engine.tick()
        self.assertEqual([i["submission_state"] for i in self.rows("pt_download_intent")], ["submitted", "rejected"])
        self.assertEqual(len(self.mock), 1)
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_client_task SET download_state='completed'")
        with self.assertRaises(V1Error):
            self.submit(**dict(args, key="replace-intent-0002"))
        self.assertFalse(any(r["operation"] == "pt.task.action" for r in self.rows("pt_request_receipt")))

    def test_repair_removed_and_submit_same_release_again(self):
        """模拟旧版已确认移除的残留记录。修复后同一个发布能重新受理，幂等键不重放。"""
        from peach import pt_receipts, pt_task_actions
        from peach.pt_types import OperationState
        self.submit()
        self.engine.tick()
        task = self.rows('pt_client_task')[0]
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_client_task SET active_flag=0")
            ref = dict(action='remove_keep_files', task_id=task['id'], info_hash=task['info_hash'],
                       generation=task['downloader_generation'], task_generation=task['task_generation'],
                       downloader_id=task['downloader_id'])
            receipt = pt_receipts.accept(con, actor='owner', operation=pt_task_actions.OPERATION,
                                         idempotency_key='verified-removal-001', digest='test',
                                         response={}, business_ref=ref, now=utc_now_text())
            pt_receipts.finalize(con, receipt['id'], state=OperationState.SUCCEEDED)
            self.assertTrue(pt_task_actions.release_removed_target(con, task['id']))
            self.assertFalse(pt_task_actions.release_removed_target(con, task['id']))
        self.assertEqual(self.submit(key='new-intent-after-removal')['submission_state'], 'queued')
        self.assertEqual(len(self.resolves), 1)
        self.assertEqual(len(self.adds), 1)
        self.mock.clear()
        self.engine.tick()
        self.assertEqual(self.engine.get(2)['submission_state'], 'submitted')
        self.assertEqual([r['active_flag'] for r in self.rows('pt_client_task')], [0, 1])
        self.assertEqual([r['task_generation'] for r in self.rows('pt_client_task')], [1, 2])

    def test_same_release_across_searches_and_restart(self):
        """不同候选、目标、下载器和请求键均不得再次消费同一发布的额度。"""
        self.submit()
        self.fault = DownloadAddressRejected("private")
        for phase in ("queued", "acquisition_unknown", "submitted"):
            with self.subTest(phase=phase):
                self.assertEqual(self.engine.get(1)["submission_state"], phase)
                self.engine = self.build()
                self.engine.recover()
                with self.assertRaises(V1Error) as err:
                    self.submit(2, 2, key="second-search-0002")
                self.assertEqual(err.exception.reason, "RELEASE_ALREADY_REQUESTED")
                self.assertEqual(len(self.rows("pt_download_intent")), 1)
                if phase == "acquisition_unknown":
                    self.fault = ""
                    self.engine.action(1, action="retry_acquire", expected_revision=self.engine.get(1)["revision"],
                                       idempotency_key="retry-original-0001")
                self.engine.tick()
        self.assertEqual((len(self.resolves), len(self.adds)), (2, 1))

    def test_release_scope_survives_reprobe_but_not_new_account(self):
        """同账号复测后仍拦截，账号切换后不暴露旧账号的请求。"""
        self.submit()
        self.engine.tick()
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET revision=2,capabilities_json="
                        "json_set(capabilities_json,'$.identity_since',1)")
        with self.assertRaises(V1Error) as err:
            self.submit(2, revision=2, key="second-account-0002")
        self.assertEqual(err.exception.reason, "RELEASE_ALREADY_REQUESTED")
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET revision=3,capabilities_json=?", (json.dumps({"identity_since": 3}),))
        self.assertEqual(self.submit(2, revision=3, key="second-account-0003")["submission_state"], "queued")
        self.assertEqual(len(self.resolves), 1)

    def test_two_titles_in_one_batch_share_client_but_not_receipts(self):
        """两个目标排进同一台模拟 qB，丢失回执后按原键重试仍只有两份任务。"""
        other = replace(self.release, remote_id="43", title="ABC-124 1080p")
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_target SET code_key='ABC-124' WHERE id=2")
            observation = save_observation(con, 1, other)
        first = self.release
        original = self.torrent

        def detail(remote_id):
            """按正在处理的站点发布切换本地合成种子和模拟 qB 预期哈希。"""
            self.torrent = original if remote_id == "42" else original.replace(b"ABC-123", b"ABC-124")
            self.digest = validate_torrent(self.torrent).info_hash
            return first if remote_id == "42" else other

        self.detail = detail
        self.submit()
        params = dict(target=2, key="intent-request-0002", release_id="43", observation=observation, code="ABC-124")
        receipt = self.submit(**params)
        self.engine.tick()
        self.assertEqual(self.submit(**params), receipt)
        self.engine.tick()
        self.assertEqual([self.engine.get(i)["submission_state"] for i in (1, 2)], ["submitted", "submitted"])
        self.assertEqual(len(self.rows("pt_client_task")), 2)
        self.assertEqual(len(self.resolves), 2)
        self.assertEqual(len(self.adds), 2)

    def test_same_hash_conflict_and_hold(self):
        """两个目标选不同下载器，获取后发现同哈希时只保留第一份。"""
        self.submit(start_mode="hold")
        # 用两个不同发布返回相同原种，确保独立覆盖取种后的跨实例哈希拦截。
        other = replace(self.release, remote_id="43")
        with self.db.write_transaction() as con:
            observation = save_observation(con, 1, other)
        self.detail = lambda remote_id: other if remote_id == "43" else self.release
        self.submit(2, 2, key="intent-request-0002", release_id="43", observation=observation)
        self.engine.tick()
        self.assertEqual(len(self.adds), 1)
        self.assertFalse(self.starts)
        self.assertEqual(len(self.resolves), 2)
        self.assertEqual(self.engine.get(2)["submission_state"], "blocked")
        self.assertIsNone(self.rows("pt_download_intent")[1]["submit_attempt_id"])

    def test_capacity_rolls_back_receipt(self):
        """实时预算不足时不签发成功回执。"""
        self.engine.capacity.safety_reserve = 1 << 62
        with self.assertRaises(V1Error):
            self.submit()
        self.assertFalse(self.rows("pt_request_receipt"))
        self.assertFalse(self.rows("pt_download_intent"))

    def test_crash_boundaries(self):
        """中止前未提交的更改全回滚。恢复时不重新申请地址、也不重发。"""
        cases = (("before_t1a", 0, 0, "submitted"), ("after_t1a", 0, 0, "acquisition_unknown"),
                 ("before_t2", 1, 0, "acquisition_unknown"), ("after_t2", 1, 0, "submit_unknown"),
                 ("after_receive", 1, 1, "submitted"), ("during_t3", 1, 1, "submitted"))
        for point, acquired, sent, expected in cases:
            with self.subTest(point=point):
                self.setUp()
                self.fault = point
                self.submit()
                with self.assertRaises(Crash):
                    self.engine.tick()
                self.assertEqual(len(self.resolves), acquired)
                self.assertEqual(len(self.adds), sent)
                self.assertFalse(self.rows("pt_task_file"))
                self.assertFalse(self.rows("pt_client_task"))
                self.engine = self.build()
                self.engine.recover()
                self.engine.tick()
                self.assertEqual(self.engine.get(1)["submission_state"], expected)
                self.assertEqual(len(self.resolves), acquired + int(point == "before_t1a"))
                self.assertEqual(len(self.adds), sent + int(point == "before_t1a"))
                self.assertEqual(len(self.rows("pt_client_task")), int(expected == "submitted"))

    def test_archive_three_generations(self):
        """确认退出的历史不占当前代唯一键，活跃时不允许同哈希重复登记。"""
        for generation in range(1, 5):
            self.submit(generation, key=f"generation-request-{generation}")
            self.engine.tick()
            row = self.rows("pt_client_task")[-1]
            self.assertEqual(row["task_generation"], generation)
            if generation < 4:
                self.mock.clear()
                with self.db.write_transaction() as con:
                    con.execute("UPDATE pt_client_task SET active_flag=0 WHERE id=?", (row["id"],))
        with self.assertRaises(sqlite3.IntegrityError), self.db.write_transaction() as con:
            con.execute("UPDATE pt_client_task SET active_flag=1 WHERE id=1")

    def test_promo_drift_and_cancel(self):
        """发布身份变化时停在复核，取消后允许同目标重新下单。"""
        self.submit()
        self.release = replace(self.release, remote_id="43")
        self.engine.tick()
        response = self.engine.get(1)
        self.assertEqual(response["submission_state"], "blocked")
        self.assertFalse(self.resolves)
        self.engine.action(1, action="cancel", expected_revision=response["revision"],
                           idempotency_key="cancel-request-0001")
        self.assertEqual(self.engine.get(1)["submission_state"], "cancelled")
        self.assertEqual(self.submit(key="intent-request-0002")["submission_state"], "queued")

    def test_observe_unknown_and_duplicate_without_claiming(self):
        """通用成功没有唯一凭证时不得启动，duplicate 更不能覆盖用户既有暂停任务。"""
        for outcome in (AddOutcome.ACCEPTED, AddOutcome.DUPLICATE):
            with self.subTest(outcome=outcome):
                self.setUp()
                self.add_outcome = outcome
                self.lookup_down = True
                self.submit()
                self.engine.tick()
                self.lookup_down = False
                row = self.mock[1, self.digest]
                self.mock[1, self.digest] = replace(row, tags=() if outcome == AddOutcome.ACCEPTED else row.tags)
                self.engine = self.build()
                self.engine.recover()
                self.engine.tick()
                self.assertEqual(self.rows("pt_client_task")[0]["ownership"], "adopted_observe")
                # 只读观察的同哈希任务不能证明是本次投递成功。
                self.assertEqual(self.activity()["receive"]["state"], "uncertain")
                self.assertEqual(self.starts, [])
                self.assertEqual(len(self.adds), 1)

    def test_mapping_drift_and_stale_client_block(self):
        """跨库映射或站点复核期间更换客户端代次均不得发出调用。"""
        self.engine.mapping_check = lambda _key, _library: False
        with self.assertRaises(V1Error):
            self.submit()
        self.assertFalse(self.rows("pt_download_intent"))
        self.engine.mapping_check = lambda key, library: key == "downloads" and library == "lib"
        self.submit()
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_downloader SET generation=generation+1 WHERE id=1")
        self.engine.tick()
        self.assertEqual(self.engine.get(1)["submission_state"], "blocked")
        self.assertEqual(self.resolves, [])
        self.assertFalse(self.adds)

    def test_unapproved_extra_download_source_rejected(self):
        """即使 Tracker 合法，未经核准的附带网络源也不应交给下载器。"""
        content = bencode2.bdecode(self.torrent)
        content[b"url-list"] = [b"https://elsewhere.example/"]
        self.torrent = bencode2.bencode(content)
        self.submit()
        self.engine.tick()
        self.assertEqual(self.engine.get(1)["submission_state"], "blocked")
        self.assertFalse(self.adds)

    def test_acquisition_protocol_error_is_not_offline(self):
        """无法解析取种响应时显示站点响应异常，不回传底层消息，不自动再取。"""
        self.fault = SiteProtocolDrift("sensitive-response")
        self.submit()
        self.engine.tick()
        self.engine.tick()
        result = self.engine.get(1)
        self.assertEqual(result["reason"], "SOURCE_INCOMPLETE")
        self.assertNotIn("sensitive-response", str(result))
        self.assertEqual(len(self.resolves), 1)
        self.assertFalse(self.adds)

    def test_redirect_failure_retries_once_on_original_intent(self):
        """不允许的跳转不得投递，人工同键重放只产生一次重新取种和一次添加。"""
        self.fault = DownloadAddressRejected("sensitive-address")
        self.submit()
        self.engine.tick()
        current = self.engine.get(1)
        self.assertEqual(current["reason"], "DOWNLOAD_ADDRESS_REJECTED")
        self.assertEqual(current["submission_state"], "acquisition_unknown")
        self.assertNotIn("sensitive-address", str(current))
        self.assertFalse(self.adds)
        self.fault = ""
        for _ in range(2):
            self.engine.action(1, action="retry_acquire", expected_revision=current["revision"],
                               idempotency_key="retry-redirect-0001")
            self.engine.tick()
        self.assertEqual(self.engine.get(1)["submission_state"], "submitted")
        self.assertEqual((len(self.resolves), len(self.adds)), (2, 1))

    def test_existing_files_and_conflicting_tracker(self):
        """未知同名文件保持原样。外部回包来源不匹配时保护未决路径。"""
        filename = self.root / "ABC-123.mkv"
        filename.write_bytes(b"existing")
        self.submit()
        self.engine.tick()
        self.assertEqual(self.engine.get(1)["reason"], "PATH_CONFLICT")
        self.assertFalse(self.adds)
        self.assertEqual(filename.read_bytes(), b"existing")
        filename.unlink()
        self.engine.action(1, action="retry_acquire", expected_revision=self.engine.get(1)["revision"],
                           idempotency_key="retry-acquire-0001")
        self.lookup_down = True
        self.engine.tick()
        self.lookup_down = False
        snap = self.mock[1, self.digest]
        tracker = TrackerSummary("https://unexpected.example/announce", TrackerState.WORKING)
        self.mock[1, self.digest] = replace(snap, trackers=(tracker,))
        self.engine = self.build()
        self.engine.recover()
        self.engine.tick()
        self.assertEqual(self.engine.get(1)["submission_state"], "blocked")
        self.assertIsNotNone(self.rows("pt_download_intent")[0]["manifest_json"])
        self.assertFalse(self.rows("pt_client_task"))
        self.assertEqual(self.engine.capacity.snapshot()[0]["key"], "intent:1")
        self.assertEqual(len(self.adds), 1)

    def test_cancel_during_acquire_or_add(self):
        """确认取消后禁止继续取种或启动，已经发出的 add 必须核对。"""
        for stage in ("after_t1a", "after_receive"):
            with self.subTest(stage=stage):
                self.setUp()
                self.submit()

                def cancel(name, current=stage):
                    """在指定边界模拟用户取消。"""
                    if name == current:
                        self.engine.action(1, action="cancel", expected_revision=self.engine.get(1)["revision"],
                                           idempotency_key="cancel-mid-flight")

                self.engine.checkpoint = cancel
                self.checkpoint = cancel
                self.engine.tick()
                self.engine.tick()
                if stage == "after_t1a":
                    self.assertEqual(self.engine.get(1)["submission_state"], "cancelled")
                    self.assertFalse(self.resolves)
                    self.assertFalse(self.adds)
                else:
                    self.assertEqual(self.engine.get(1)["submission_state"], "submitted")
                    self.assertEqual(len(self.adds), 1)
                self.assertFalse(self.starts)

    def test_after_verify_waits_for_checking_then_starts_once(self):
        """新增 qB 任务的首帧及再次回读均可能在校验，等待停止后才执行唯一启动。"""
        self.checks = 3
        self.submit()
        self.engine.tick()
        self.assertEqual(self.starts, [(1, "start", self.digest)])
        self.engine = self.build()
        self.engine.recover()
        self.engine.tick()
        self.assertEqual(len(self.starts), 1)
        self.assertEqual(len(self.adds), 1)

    def test_managed_acquisition_verifies_only_the_matching_connection_revision(self):
        """P09 只有归属确认的手动投递可为当前连接提供自动授权前提。"""
        self.submit()
        self.engine.tick()
        self.assertEqual(json.loads(self.rows("pt_site_connection")[0]["capabilities_json"] or "{}")
                         .get("verified_submission"), 1)

    def automatic(self, size=12, *, use_preset=False, **extra):
        """以真实意图引擎和离线 PT 协议模拟已经过用户确认的单作品规则。"""
        from types import SimpleNamespace
        from unittest.mock import patch
        config = SimpleNamespace(storage_roots={"lib":{"library_id":"lib"}})
        settings = patch("peach.settings_file.active",return_value=config)
        settings.start()
        self.addCleanup(settings.stop)
        from peach.pt_sites.base import SearchPage
        from peach.pt_subscriptions import Subscriptions
        self.release = replace(self.release,size_bytes=size)
        rule = dict(library_id='lib',object=dict(type='work',code='ABC-123'),history='missing',
                    search_connections=['1'],latest_connections=[],transports=['torrent'],timezone='Asia/Shanghai',
                    downloader_id='1',mapping_id='1',strategy='index_in_place',daily_count=2,daily_bytes=12,
                    binding=dict(sources={'1':1},route=[1,1,1],auto_allowed=True))
        rule.update(extra)
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET capabilities_json=?,profile_json=?",
                        (json.dumps(dict(probe=dict(ok=True),verified_submission=1)),
                         json.dumps(dict(uses=['search','auto'], tracker_hosts=[] if use_preset else ['tracker.example']))))
            con.execute("INSERT INTO pt_subscription_rule(connection_id,kind,rule_json,mode,preview_digest,"
                        "created_at,updated_at) VALUES(1,'work',?,'auto','ok','t','t')",(json.dumps(rule),))
        class Site:
            """只读搜索，详情与取种仍走已有意图适配器。"""
            def search(inner, query, **kwargs):
                """按授权单作品返回一条发布。"""
                return SearchPage((self.release,), "test", 1,1,1,1,1,complete=True)
        Subscriptions(self.db,site=lambda *a,**kw:Site(),intents=self.engine).tick()

    def test_auto_t2_checks_actual_size_before_submitting(self):
        """实际 12 字节超过预估和预算，已取种不能向下载器发送。"""
        self.automatic(size=10,daily_bytes=11)
        self.engine.tick()
        self.assertEqual(len(self.resolves),1)
        self.assertEqual(self.adds,[])
        self.assertEqual(self.rows("pt_download_intent")[0]["reason"],"BUDGET_EXHAUSTED")

    def test_auto_actual_size_rechecks_hard_cap_even_within_daily_budget(self):
        """每日额度允许，但实际单个资源超过用户设定上限，不能按预估小体积放行。"""
        self.automatic(size=10,require={"max_bytes":11})
        self.engine.tick()
        self.assertEqual(self.adds,[])
        self.assertEqual(self.rows("pt_download_intent")[0]["reason"],"TOO_LARGE")

    def test_auto_restart_before_queued_delivery_and_paused_revision(self):
        """T1 后重启，暂停规则使尚未执行的决定取消，目标可供人工处理。"""
        self.automatic()
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_subscription_rule SET enabled=0,revision=revision+1")
        engine=self.build()
        engine.recover()
        engine.tick()
        self.assertFalse(self.resolves)
        self.assertEqual(self.rows("pt_download_intent")[0]["submission_state"],"cancelled")
        self.assertEqual(self.rows("pt_target")[-1]["target_state"],"waiting_match")
