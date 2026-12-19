"""下载的任务模型：磁力解析、状态机、幂等接管、拉黑、退避、停滞与落地登记。

远端一律是假 provider，账本是临时库。落地那几条用真实的推送发现服务与临时目录：
远端完成之后账本里有没有那个文件，走的是和推送通知同一段登记。
"""
from __future__ import annotations

import json
import os
import sqlite3
import tempfile
import threading
import unittest
from contextlib import closing
from pathlib import Path, PureWindowsPath
from types import SimpleNamespace
from unittest.mock import patch

from peach import background_issues, web_downloads
from peach import downloads as dl
from peach import interface_text
from peach import push_discovery as push
from peach import wants
from peach.follow_secrets import CredentialStore
from peach.repository import LedgerDatabase
from support.ledger import fresh_ledger

HASH = "c9e15763f722f23e98a29decdfae341b98d53056"
MAGNET = f"magnet:?xt=urn:btih:{HASH}&dn=ABC-123"
LEDGER_ROOT = "B:\\"
UNREACHABLE = "Deadline Exceeded"


def unreachable() -> dl.DownloadError:
    """一次瞬时网络故障，渲染出来就是 `UNREACHABLE`。"""
    return dl.DownloadError("network", "errors.downloadsQbittorrent.unreachable",
                            {"action": "查询任务", "details": UNREACHABLE})


class FakeProvider:
    """记下每一次调用；`statuses` 依次吐出，吐完就重复最后一个。"""

    def __init__(self, key="qbittorrent"):
        self.key = key
        self.submitted: list[tuple[str, str]] = []
        self.cancelled: list[int] = []
        self.submit_result: dl.RemoteStatus | Exception = dl.RemoteStatus(dl.RUNNING, "r1", "ABC-123")
        self.statuses: list[dl.RemoteStatus | Exception] = [dl.RemoteStatus(dl.RUNNING, "r1", "ABC-123", 0.2)]
        self.is_landed = False

    def submit(self, magnet, target):
        self.submitted.append((magnet.info_hash, target))
        if isinstance(self.submit_result, Exception):
            raise self.submit_result
        return self.submit_result

    def status(self, task):
        item = self.statuses[0] if len(self.statuses) == 1 else self.statuses.pop(0)
        if isinstance(item, Exception):
            raise item
        return item

    def landed(self, task):
        return self.is_landed

    def cancel(self, task):
        self.cancelled.append(task.id)


class Clock:
    def __init__(self, start=1_800_000_000.0):
        self.now = start

    def __call__(self):
        return self.now

    def advance(self, seconds):
        self.now += seconds


class MagnetTests(unittest.TestCase):
    def test_payload_exposes_a_display_code_without_changing_the_task(self):
        task = dl.DownloadTask(id=1, info_hash=HASH, provider="qbittorrent", source_uri=MAGNET,
                               display_name="ABC-123.mp4", target="/local", state=dl.SUBMITTED)
        self.assertEqual(task.payload()["display_code"], "ABC-123")
        self.assertIsNone(task.code)
        task.remote_name = "XYZ-999.mp4"
        self.assertIsNone(task.payload()["display_code"])
        task.remote_name = None
        task.display_name = "无编号作品.mp4"
        self.assertIsNone(task.payload()["display_code"])

    def test_hex_and_base32_spellings_are_one_key(self):
        base32 = "ZHQVOY7XELZD5GFCTXWN7LRUDOMNKMCW"
        self.assertEqual(dl.normalise_info_hash(base32), HASH)
        self.assertEqual(dl.parse_magnet(f"magnet:?xt=urn:btih:{base32}").info_hash, HASH)
        self.assertEqual(dl.parse_magnet(HASH.upper()).info_hash, HASH)

    def test_the_display_name_comes_from_dn(self):
        magnet = dl.parse_magnet(MAGNET)
        self.assertEqual((magnet.info_hash, magnet.name, magnet.uri), (HASH, "ABC-123", MAGNET))

    def test_scrambled_trackers_are_dropped_before_submission(self):
        # DASD-911 的原始磁力：最后一个 tracker 被打乱，保留其余正常参数。
        good = "&tr=udp%3A%2F%2Ftracker.opentrackr.org%3A1337%2Fannounce"
        raw = f"magnet:?xt=urn:btih:{HASH}&dn=ABC-123{good}&tr=udp%3A%2F%2FexoduecnuonnaF2%9696A3%moc.cnysed.s"
        self.assertEqual(dl.parse_magnet(raw).uri, f"magnet:?xt=urn:btih:{HASH}&dn=ABC-123{good}")
        self.assertEqual(dl.parse_magnet(MAGNET).uri, MAGNET)

    def test_links_without_a_btih_are_refused(self):
        for bad in ("", "magnet:?dn=x", "magnet:?xt=urn:btmh:1220abcd", "https://example.com/a",
                    "abc"):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                dl.parse_magnet(bad)

    def test_remote_messages_are_sorted_into_the_twelve_kinds(self):
        cases = {
            "No space left on device": ("storage", False),
            "something else": ("rejected", False),
        }
        for message, (failure, block) in cases.items():
            with self.subTest(message=message):
                error = dl.classify_remote_message(message)
                self.assertEqual((error.failure, error.block), (failure, block))
        self.assertEqual(set(dl.FAILURE_KINDS), {
            "config", "quota", "storage", "rejected", "invalid_link", "no_source", "duplicate",
            "not_landed", "mismatch", "network", "not_accepted", "removed"})
        self.assertEqual([key for key, kind in dl.FAILURE_KINDS.items() if kind.retryable],
                         ["network"])


class _Deployment(unittest.TestCase):
    """临时账本和本地下载器目录映射。"""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        self.db = fresh_ledger(self.root)
        self.media = self.root / "media"
        (self.media / "下载").mkdir(parents=True)
        if os.name == "nt":
            self.declared, self.mounts = {"local": (str(self.media),)}, {}
        else:
            self.declared, self.mounts = {"local": (LEDGER_ROOT,)}, {"local": (str(self.media),)}
        self.push = push.PushDiscoveryService(
            state_root=self.root / "state", db_path=self.db,
            declared_roots=self.declared, mounts=self.mounts)
        self.addCleanup(self.push.stop)
        self.provider = FakeProvider()
        self.clock = Clock()
        self.credentials = CredentialStore(self.root / "secrets")
        self.service = dl.DownloadService(
            database=LedgerDatabase(self.db), state_root=self.root / "state",
            credentials=self.credentials, providers=lambda key: self.provider,
            landing=dl.Landing(self.push), clock=self.clock)
        self.service.channel_catalog = lambda: {"providers": [{
            "key": "qbittorrent", "kind": "local", "label": "qBittorrent", "configured": True,
            "target": "/local/下载", "root": self.ledger("下载"), "local_root": "/local/下载"}], "problems": []}
        self.service.landing.channel_catalog = self.service.channel_snapshot

    def ledger(self, *parts) -> str:
        return str(PureWindowsPath(self.declared["local"][0]).joinpath(*parts))

    def submissions(self) -> list[tuple]:
        connection = sqlite3.connect(self.db)
        try:
            return connection.execute(
                "SELECT outcome,failure,provider,origin FROM download_submission ORDER BY id").fetchall()
        finally:
            connection.close()

    def submit(self, **overrides):
        body = {"magnet": MAGNET, "provider": "qbittorrent", "origin": "paste", **overrides}
        return dl.submit_offline_download(self.service, **body)

    def tick(self, seconds):
        self.clock.advance(seconds)
        return self.service.poll_once()


class SubmitTests(_Deployment):
    def test_a_submission_is_recorded_and_checked_after_ten_seconds(self):
        result = self.submit(code="ABC-123")
        self.assertEqual(result["outcome"], "submitted")
        task = result["task"]
        self.assertEqual((task["state"], task["info_hash"], task["target"], task["code"]),
                         (dl.SUBMITTED, HASH, "/local/下载", "ABC-123"))
        self.assertEqual(self.provider.submitted, [(HASH, "/local/下载")])
        self.assertEqual(self.tick(9), 0)
        self.assertEqual(self.tick(1), 1)
        self.assertEqual(self.service.store.get(task["id"]).state, dl.REMOTE_RUNNING)
        self.assertEqual(self.submissions(), [("submitted", None, "qbittorrent", "paste")])

    def test_the_same_infohash_is_taken_over_instead_of_submitted_again(self):
        first = self.submit()
        second = self.submit(magnet=HASH, origin="wishlist:7")
        self.assertEqual(second["outcome"], "adopted")
        self.assertEqual(second["task"]["id"], first["task"]["id"])
        self.assertEqual(len(self.provider.submitted), 1)
        self.assertEqual([row[0] for row in self.submissions()], ["submitted", "adopted"])

    def test_a_task_already_in_the_remote_folder_is_adopted_without_repeating_submission(self):
        self.provider.submit_result = dl.RemoteStatus(dl.RUNNING, "r9", "ABC-123", adopted=True)
        self.assertEqual(self.submit()["outcome"], "adopted_remote")

    def test_a_failed_task_can_be_submitted_again_and_keeps_one_row(self):
        self.provider.submit_result = dl.DownloadError("rejected", "errors.downloads.remoteRejectedNoReason")
        failed = self.submit()
        self.assertEqual((failed["outcome"], failed["task"]["state"], failed["task"]["failure"]),
                         ("failed", dl.FAILED, "rejected"))
        self.assertTrue(failed["task"]["resubmittable"])
        self.provider.submit_result = dl.RemoteStatus(dl.RUNNING, "r1", "ABC-123")
        again = self.submit()
        self.assertEqual((again["outcome"], again["task"]["id"]), ("submitted", failed["task"]["id"]))
        self.assertIsNone(again["task"]["failure"])
        self.assertEqual([row[:2] for row in self.submissions()],
                         [("failed", "rejected"), ("submitted", None)])

    def test_full_storage_raises_a_channel_alert_until_the_next_successful_submission(self):
        self.provider.submit_result = dl.classify_remote_message("no space left on device")
        failed = self.submit()
        self.assertEqual(failed["task"]["failure"], "storage")
        alerts = self.service.snapshot()["channel_alerts"]
        self.assertEqual([(alert["provider"], alert["provider_label"], alert["failure"], alert["message_code"])
                          for alert in alerts], [("qbittorrent", "qBittorrent", "storage", "errors.downloads.remoteStorageFull")])
        # 资源本身的问题不算渠道告警，也不撤掉已有的告警。
        self.provider.submit_result = dl.classify_remote_message("链接无效")
        self.submit(magnet="b" * 40)
        self.assertEqual(self.service.channel_alert("qbittorrent")["failure"], "storage")
        self.provider.submit_result = dl.RemoteStatus(dl.RUNNING, "r1", "ABC-123")
        self.assertEqual(self.submit()["outcome"], "submitted")
        self.assertIsNone(self.service.channel_alert("qbittorrent"))
        self.assertEqual(self.service.snapshot()["channel_alerts"], [])

    def test_broken_settings_and_an_unreachable_service_are_channel_alerts_but_timeouts_are_not(self):
        self.provider.submit_result = dl.DownloadError("config", "errors.downloadsQbittorrent.credentialsMissing")
        self.submit()
        self.assertEqual(self.service.channel_alert("qbittorrent")["failure"], "config")
        self.provider.submit_result = unreachable()
        self.submit(magnet="b" * 40)
        self.assertEqual(self.service.channel_alert("qbittorrent")["failure"], "config")
        self.provider.submit_result = dl.DownloadError(
            "network", "errors.downloadsQbittorrent.unreachable", {"action": "查离线任务", "details": "Connection refused"},
            channel_down=True)
        pending = self.submit(magnet="c" * 40)
        self.assertEqual((pending["outcome"], self.service.channel_alert("qbittorrent")["failure"]), ("deferred", "network"))
        # 未知回执只轮询，不自动重提。
        self.tick(dl.POLL_DELAYS[1])
        self.assertEqual(self.service.store.get(pending["task"]["id"]).state, dl.REMOTE_RUNNING)
        self.assertEqual(len(self.provider.submitted), 3)

    def test_failure_reasons_keep_their_code_in_the_ledger_for_the_interface_language(self):
        from peach import interface_text
        self.provider.submit_result = dl.DownloadError("rejected", "errors.downloads.remoteRejectedNoReason")
        task_id = self.submit()["task"]["id"]
        stored = self.service.store.get(task_id).payload()
        self.assertEqual(stored["failure_detail_code"], "errors.downloads.remoteRejectedNoReason")
        self.assertEqual(interface_text.text(f"server:{stored['failure_detail_code']}", stored["failure_detail_params"], "en"),
                         "The remote side rejected this task without giving a reason")
        submitted = self.service.store.submissions(task_id)[-1]
        self.assertEqual((submitted["detail"], submitted["detail_code"]),
                         (stored["failure_detail"], "errors.downloads.remoteRejectedNoReason"))

    def test_reconciliation_during_a_slow_submission_does_not_mark_it_accepted(self):
        # 对账与提交并发时不能自动重发。
        entered, release = threading.Event(), threading.Event()
        result = {}

        def slow_submit(magnet, target):
            self.provider.submitted.append((magnet.info_hash, target))
            entered.set()
            release.wait(5)
            raise unreachable()

        def status_while_submitting(task):
            release.set()
            worker.join(5)
            return dl.RemoteStatus(dl.MISSING)

        self.provider.submit, self.provider.status = slow_submit, status_while_submitting
        worker = threading.Thread(target=lambda: result.update(self.submit()))
        worker.start()
        self.assertTrue(entered.wait(5))
        self.service.poll_once()
        release.set()
        worker.join(5)
        task_id = result["task"]["id"]
        self.assertEqual(self.service.store.get(task_id).state, dl.SUBMITTED)
        self.provider.submit = FakeProvider.submit.__get__(self.provider)
        self.provider.status = FakeProvider.status.__get__(self.provider)
        self.tick(dl.POLL_DELAYS[1])
        self.assertEqual(self.service.store.get(task_id).state, dl.REMOTE_RUNNING)
        self.assertEqual(len(self.provider.submitted), 1)

    def test_a_task_waiting_to_be_submitted_again_is_cancelled_locally(self):
        self.provider.submit_result = unreachable()
        task_id = self.submit()["task"]["id"]
        self.assertEqual(self.service.cancel(task_id).state, dl.CANCELLED)
        self.assertEqual(self.provider.cancelled, [])
        self.assertEqual(self.tick(dl.POLL_DELAYS[-1]), 0)
        self.assertEqual(len(self.provider.submitted), 1)

    def test_a_blocked_infohash_is_refused_forever(self):
        self.provider.submit_result = dl.DownloadError("rejected", "errors.downloads.remoteRejectedNoReason", block=True)
        blocked = self.submit()
        self.assertTrue(blocked["task"]["blocked"])
        self.assertFalse(blocked["task"]["resubmittable"])
        self.assertEqual(self.submit()["outcome"], "refused")
        self.assertEqual(len(self.provider.submitted), 1)

    def test_bad_input_is_refused_before_anything_is_recorded(self):
        for overrides in ({"magnet": "not a magnet"}, {"provider": "thunder"},
                          {"target": "/"}, {"target": "/a/../b"}):
            with self.subTest(overrides=overrides), self.assertRaises(ValueError):
                self.submit(**overrides)
        self.assertEqual(self.submissions(), [])

    def test_the_reader_never_submits(self):
        self.service.available = False
        with self.assertRaisesRegex(ValueError, "只在允许修改数据库的设备上可用"):
            self.submit()


class PollingTests(_Deployment):
    def test_the_poll_interval_backs_off_and_caps(self):
        self.assertEqual([dl.poll_delay(n) for n in (0, 1, 2, 6, 40)], [10, 30, 60, 900, 900])
        self.assertEqual(dl.poll_delay(40, ceiling=dl.LOCAL_POLL_CEILING), 60)
        task_id = self.submit()["task"]["id"]
        for _ in range(4):
            self.tick(dl.POLL_DELAYS[-1])
        task = self.service.store.get(task_id)
        self.assertEqual(task.checks, 4)
        self.assertEqual(dl.parse_iso(task.next_check_at) - self.clock(), dl.poll_delay(4, ceiling=dl.LOCAL_POLL_CEILING))

    def test_a_network_blip_is_retried_and_other_failures_stop(self):
        task_id = self.submit()["task"]["id"]
        self.provider.statuses = [unreachable(),
                                  dl.RemoteStatus(dl.ERROR, "r1", "ABC-123", 0.1, "种子无人做种")]
        self.tick(10)
        self.assertEqual(self.service.store.get(task_id).state, dl.SUBMITTED)
        self.tick(30)
        task = self.service.store.get(task_id)
        self.assertEqual((task.state, task.failure), (dl.FAILED, "rejected"))

    def test_a_network_blip_reason_lasts_only_until_the_next_good_poll(self):
        task_id = self.submit()["task"]["id"]
        contract = SimpleNamespace(downloads=self.service)
        issues = background_issues.IssueLog()

        def recovery_state():
            notices = issues.collect(None, contract, None, (background_issues._downloads,))
            waiting = web_downloads.q_downloads(contract, {"reconciliation": "1"})
            return [row["href"] for row in notices], [task["id"] for task in waiting["tasks"]]

        self.assertEqual(recovery_state(), ([], []))
        self.provider.statuses = [unreachable(), dl.RemoteStatus(dl.MISSING)]
        self.tick(10)
        task = self.service.store.get(task_id)
        self.assertEqual((task.state, task.failure), (dl.SUBMITTED, None))
        self.assertIn(UNREACHABLE, task.failure_detail)
        self.assertEqual(recovery_state(), (["/downloads?downloads=reconciliation#downloads"], [task_id]))
        # 远端列表里暂时没有、还在宽限期里：这一次查通了，上一次的连不上不再是现状。
        self.tick(30)
        task = self.service.store.get(task_id)
        self.assertEqual((task.state, task.failure_detail), (dl.SUBMITTED, None))
        self.assertEqual(recovery_state(), ([], []))
        self.assertEqual(web_downloads.q_downloads(contract, {})["tasks"][0]["id"], task_id)

    def test_a_failure_reported_without_remote_text_keeps_the_channel_reason(self):
        task_id = self.submit()["task"]["id"]
        code = "errors.downloads.remoteRejectedNoReason"
        self.provider.statuses = [dl.RemoteStatus(dl.ERROR, "r1", "", None, "ignored", message_code=code)]
        self.tick(10)
        task = self.service.store.get(task_id)
        self.assertEqual((task.state, task.failure), (dl.FAILED, "rejected"))
        self.assertTrue(task.failure_detail)

    def test_a_task_that_never_finishes_stalls_after_the_wait_limit(self):
        self.service.save_settings({"wait_hours": 1},
                                   self.declared)
        task_id = self.submit()["task"]["id"]
        self.tick(10)
        self.tick(3600)
        task = self.service.store.get(task_id)
        self.assertEqual((task.state, task.failure), (dl.STALLED, "no_source"))

    def test_a_stalled_task_that_finishes_later_still_lands(self):
        self.service.save_settings({"wait_hours": 1},
                                   self.declared)
        task_id = self.submit()["task"]["id"]
        self.tick(10)
        self.tick(3600)
        # 判停滞之后不再按秒级轮询，六小时看一眼。
        self.provider.statuses = [dl.RemoteStatus(dl.DONE, "r1", "ABC-123", 1.0)]
        self.assertEqual(self.tick(dl.STALL_RECHECK - 1), 0)
        self.tick(1)
        task = self.service.store.get(task_id)
        self.assertEqual((task.state, task.failure, task.finished_at), (dl.REMOTE_DONE, None, None))

    def test_stalled_rechecks_stop_after_the_horizon(self):
        self.service.save_settings({"wait_hours": 1},
                                   self.declared)
        task_id = self.submit()["task"]["id"]
        self.tick(10)
        self.tick(3600)
        checks = 0
        while self.service.store.get(task_id).next_check_at:
            checks += self.tick(dl.STALL_RECHECK)
        self.assertEqual(checks, int(dl.STALL_RECHECK_HORIZON // dl.STALL_RECHECK))
        self.assertEqual(self.service.store.get(task_id).state, dl.STALLED)

    def test_a_task_stalled_before_rechecks_existed_is_picked_up_within_the_horizon(self):
        """升级前判停滞的旧任务没有复查时间；停滞还没满期限的照样复查，满了的不再碰。"""
        self.service.save_settings({"wait_hours": 1},
                                   self.declared)
        recent, old = (self.submit(code=code, magnet=f"magnet:?xt=urn:btih:{digest}")["task"]["id"]
                       for code, digest in (("ABC-123", "a" * 40), ("ABC-456", "b" * 40)))
        self.tick(10)
        self.tick(3600)
        for task_id, age in ((recent, 3600.0), (old, dl.STALL_RECHECK_HORIZON)):
            task = self.service.store.get(task_id)
            self.assertEqual(task.state, dl.STALLED)
            task.next_check_at = None
            task.finished_at = dl.iso(self.clock() - age)
            self.service.store.save(task)
        self.assertEqual(self.service.store.next_due(self.clock()), 0.0)
        self.provider.statuses = [dl.RemoteStatus(dl.DONE, "r1", "ABC-123", 1.0)]
        self.assertEqual(self.tick(1), 1)
        self.assertEqual(self.service.store.get(recent).state, dl.REMOTE_DONE)
        untouched = self.service.store.get(old)
        self.assertEqual((untouched.state, untouched.next_check_at), (dl.STALLED, None))
        self.assertNotIn(old, [task.id for task in self.service.store.due(self.clock() + dl.STALL_RECHECK)])

    def test_a_task_the_client_never_listed_waits_longer_then_fails_as_not_accepted(self):
        self.provider.submit_result = dl.RemoteStatus(dl.RUNNING, name="ABC-123")
        task_id = self.submit()["task"]["id"]
        self.provider.statuses = [dl.RemoteStatus(dl.MISSING)]
        self.tick(10)
        self.tick(dl.MISSING_GRACE)
        self.assertEqual(self.service.store.get(task_id).state, dl.SUBMITTED)
        self.tick(dl.UNSEEN_GRACE)
        task = self.service.store.get(task_id)
        self.assertEqual((task.state, task.failure), (dl.FAILED, "not_accepted"))

    def test_a_listed_task_that_disappears_fails_as_removed(self):
        task_id = self.submit()["task"]["id"]
        self.provider.statuses = [dl.RemoteStatus(dl.RUNNING, "r1", "ABC-123", 0.2), dl.RemoteStatus(dl.MISSING)]
        self.tick(10)
        self.assertEqual(self.service.store.get(task_id).state, dl.REMOTE_RUNNING)
        self.tick(dl.MISSING_GRACE)
        self.tick(dl.MISSING_GRACE)
        self.assertEqual(self.service.store.get(task_id).failure, "removed")

    def test_a_task_missing_from_the_list_with_files_in_the_folder_counts_as_done(self):
        task_id = self.submit()["task"]["id"]
        self.provider.statuses = [dl.RemoteStatus(dl.MISSING)]
        self.provider.is_landed = True
        self.tick(10)
        self.assertEqual(self.service.store.get(task_id).state, dl.REMOTE_DONE)

    def test_cancelling_keeps_the_remote_and_ends_tracking(self):
        task_id = self.submit()["task"]["id"]
        task = self.service.cancel(task_id)
        self.assertEqual((task.state, self.provider.cancelled), (dl.CANCELLED, []))
        self.assertEqual(self.tick(900), 0)
        with self.assertRaisesRegex(ValueError, "已经结束"):
            self.service.cancel(task_id)

    def test_cancellation_wins_over_a_queued_reconciliation_snapshot(self):
        task_id = self.submit()["task"]["id"]
        due = self.service.store.get(task_id)
        self.service.cancel(task_id)
        with patch.object(self.provider, 'status') as status, patch.object(self.service.landing, 'ingest') as ingest:
            self.service.advance(due)
        status.assert_not_called()
        ingest.assert_not_called()
        self.assertEqual(self.service.store.get(task_id).state, dl.CANCELLED)


class LandingTests(_Deployment):
    def test_metadata_subtrees_and_files_do_not_consume_the_landing_limit(self):
        folder = self.media / '下载' / 'package'
        (folder / '.AppleDouble').mkdir(parents=True)
        (folder / '.AppleDouble' / 'movie.mp4').write_bytes(b'metadata')
        (folder / '._movie.mp4').write_bytes(b'metadata')
        (folder / '@creator').mkdir()
        (folder / '@creator' / '.hidden.mp4').write_bytes(b'media')
        from peach import media_io
        original = media_io.directory_entries
        visited = []

        def scandir(path):
            visited.append(Path(path).name)
            return original(path)

        with patch.object(dl, 'MAX_LANDED_FILES', 1), patch.object(media_io, 'directory_entries', side_effect=scandir):
            self.assertTrue(self.service.landing.ingest('local', self.ledger('下载', 'package')))
        self.assertIn('package', visited)
        self.assertNotIn('.AppleDouble', visited)
        with closing(sqlite3.connect(self.db)) as connection:
            self.assertEqual(connection.execute('SELECT path FROM asset').fetchall(),
                             [(self.ledger('下载', 'package', '@creator', '.hidden.mp4'),)])

    def test_a_hung_mount_does_not_hold_the_reconciliation_thread(self):
        """本地挂载在本进程里一碰就卡住：判类型、列目录与登记都走读取子进程，对账照常登记。"""
        folder = self.media / '下载' / 'ABC-123'
        folder.mkdir()
        (folder / 'ABC-123.mp4').write_bytes(b'main')
        release = threading.Event()
        prefix = os.path.normcase(str(self.media))

        def hang(real):
            def call(path, *args, **kwargs):
                if isinstance(path, (str, os.PathLike)) and os.path.normcase(os.fspath(path)).startswith(prefix):
                    release.wait(60)
                return real(path, *args, **kwargs)
            return call
        outcome = []
        worker = threading.Thread(target=lambda: outcome.append(
            self.service.landing.ingest('local', self.ledger('下载', 'ABC-123'))), daemon=True)
        with patch.object(os, 'stat', hang(os.stat)), patch.object(os, 'scandir', hang(os.scandir)), \
                patch.object(os.path, 'isdir', hang(os.path.isdir)), \
                patch.object(os.path, 'isfile', hang(os.path.isfile)):
            try:
                worker.start()
                worker.join(30)
                self.assertFalse(worker.is_alive(), '下载对账卡在了本进程的读盘上')
            finally:
                release.set()
                worker.join(30)
        self.assertEqual(outcome, [True])
        with closing(sqlite3.connect(self.db)) as connection:
            self.assertEqual(connection.execute('SELECT path FROM asset').fetchall(),
                             [(self.ledger('下载', 'ABC-123', 'ABC-123.mp4'),)])

    def test_a_system_directory_download_target_is_not_traversed(self):
        (self.media / '下载' / '@eaDir').mkdir()
        with patch('peach.scan._walk') as walk:
            self.assertFalse(self.service.landing.ingest('local', self.ledger('下载', '@eaDir')))
        walk.assert_not_called()

    def finish(self):
        task_id = self.submit()["task"]["id"]
        self.provider.statuses = [dl.RemoteStatus(dl.DONE, "r1", "ABC-123", 1.0)]
        self.tick(10)
        self.assertEqual(self.service.store.get(task_id).state, dl.REMOTE_DONE)
        return task_id

    def test_a_folder_the_push_channel_missed_is_registered_after_the_grace(self):
        task_id = self.finish()
        folder = self.media / "下载" / "ABC-123"
        folder.mkdir()
        (folder / "ABC-123.mp4").write_bytes(b"0" * 8)
        (folder / "ABC-123.nfo").write_bytes(b"x")
        self.tick(dl.LANDING_GRACE)
        task = self.service.store.get(task_id)
        self.assertEqual((task.state, task.ledger_path), (dl.INGESTED, self.ledger("下载", "ABC-123")))
        connection = sqlite3.connect(self.db)
        try:
            paths = [row[0] for row in connection.execute("SELECT path FROM asset")]
        finally:
            connection.close()
        self.assertEqual(paths, [self.ledger("下载", "ABC-123", "ABC-123.mp4")])
        self.assertEqual(task.asset_id is not None, True)

    def test_a_remote_refresh_exposes_the_folder_before_ingesting(self):
        task_id = self.finish()
        refreshed = []

        def landed(task):
            refreshed.append(task.id)
            folder = self.media / '下载' / 'ABC-123'
            folder.mkdir()
            (folder / 'ABC-123.mp4').write_bytes(b'main')
            return True

        self.provider.landed = landed
        self.tick(dl.LANDING_GRACE)
        task = self.service.store.get(task_id)
        self.assertEqual(refreshed, [task_id])
        self.assertEqual(task.state, dl.INGESTED)
        self.assertIsNotNone(task.asset_id)

    def test_the_main_video_is_bound_instead_of_the_first_promo_file(self):
        task_id = self.submit(code="ABC-123")["task"]["id"]
        self.provider.statuses = [dl.RemoteStatus(dl.DONE, "r1", "ABC-123", 1.0)]
        self.tick(10)
        folder = self.media / "下载" / "ABC-123"
        folder.mkdir()
        (folder / "manko.fun.mp4").write_bytes(b"ad")
        (folder / "ABC-123.mp4").write_bytes(b"main")
        self.tick(dl.LANDING_GRACE)
        task = self.service.store.get(task_id)
        with closing(sqlite3.connect(self.db)) as connection:
            name = connection.execute("SELECT name FROM asset WHERE id=?", (task.asset_id,)).fetchone()[0]
        self.assertEqual(name, "ABC-123.mp4")
        self.assertEqual(task.postprocess_state, dl.POSTPROCESS_PENDING)

    def test_folder_assets_include_attachments_without_treating_them_as_the_main_video(self):
        task_id = self.submit(code="ABC-123")["task"]["id"]
        self.provider.statuses = [dl.RemoteStatus(dl.DONE, "r1", "ABC-123", 1.0)]
        self.tick(10)
        folder = self.media / "下载" / "ABC-123"
        folder.mkdir()
        (folder / "ABC-123.mp4").write_bytes(b"main")
        self.tick(dl.LANDING_GRACE)
        task = self.service.store.get(task_id)
        attachment = self.ledger("下载", "ABC-123", "推广页.url")
        with closing(sqlite3.connect(self.db)) as connection:
            connection.execute(
                "INSERT INTO asset(location,path,name,medium,size) VALUES(?,?,?,?,?)",
                ("local", attachment, "推广页.url", "other", 128))
            connection.commit()
        rows = self.service.store.assets_under("local", task.ledger_path)
        self.assertEqual({row["medium"] for row in rows}, {"video", "other"})
        self.assertEqual(self.service.store.asset_under("local", task.ledger_path, "ABC-123"),
                         task.asset_id)

    def test_a_wishlist_download_that_lands_marks_the_want_acquired(self):
        with closing(sqlite3.connect(self.db)) as connection:
            want_id = wants.add_code(connection, "ABC-123")["id"]
            connection.commit()
        task_id = self.submit(code="ABC-123", origin=f"wishlist:{want_id}")["task"]["id"]
        self.provider.statuses = [dl.RemoteStatus(dl.DONE, "r1", "ABC-123", 1.0)]
        self.tick(10)
        folder = self.media / "下载" / "ABC-123"
        folder.mkdir()
        (folder / "ABC-123.mp4").write_bytes(b"0" * 8)
        self.tick(dl.LANDING_GRACE)
        task = self.service.store.get(task_id)
        self.assertEqual((task.state, task.origin), (dl.INGESTED, f"wishlist:{want_id}"))
        with closing(sqlite3.connect(self.db)) as connection:
            connection.row_factory = sqlite3.Row
            want = wants.get(connection, want_id)
        self.assertEqual((want["state"], want["acquired_asset_id"], want["acquired_source"]),
                         (wants.ACQUIRED, task.asset_id, wants.AUTO_SOURCE))

    def test_a_file_already_registered_by_the_push_channel_is_not_registered_twice(self):
        task_id = self.finish()
        folder = self.media / "下载" / "ABC-123"
        folder.mkdir()
        (folder / "a.mp4").write_bytes(b"0" * 8)
        self.assertTrue(self.push.ingest_now("local", self.ledger("下载", "ABC-123", "a.mp4")))
        calls = []
        original = self.push.ingest_now
        self.push.ingest_now = lambda *args: calls.append(args) or original(*args)
        self.tick(dl.LANDING_GRACE)
        self.assertEqual(self.service.store.get(task_id).state, dl.INGESTED)
        self.assertEqual(calls, [])

    def test_a_file_that_never_appears_ends_as_not_landed(self):
        task_id = self.finish()
        self.tick(dl.LANDING_GRACE)
        self.assertEqual(self.service.store.get(task_id).state, dl.REMOTE_DONE)
        self.tick(dl.LANDING_TIMEOUT)
        self.assertEqual(self.service.store.get(task_id).failure, "not_landed")

    def test_a_removed_mapping_is_reported_not_guessed(self):
        task_id = self.finish()
        self.service.channel_catalog = lambda: {"providers": [], "problems": []}
        self.tick(dl.LANDING_GRACE)
        task = self.service.store.get(task_id)
        self.assertEqual((task.state, task.failure), (dl.FAILED, "not_landed"))


class SettingsTests(_Deployment):
    def test_service_addresses_validate_ports_and_preserve_supported_hosts(self):
        for address in ("http://127.0.0.1:abc", "http://localhost:0", "http://localhost:65536",
                        "http://localhost:", "http://localhost:19798#fragment", "http://[::1",
                        "http://127.0.0.1:19 798", "http://@localhost:19798", "http://localhost\x00:19798",
                        "C:\\qBittorrent\\qBittorrent.exe"):
            with self.subTest(address=address), self.assertRaises(ValueError):
                dl.clean_address(address)
        for source, expected in (("localhost:19798", "http://localhost:19798"),
                                 ("http://[::1]:19798", "http://[::1]:19798"),
                                 ("https://example.test", "https://example.test")):
            with self.subTest(source=source):
                self.assertEqual(dl.clean_address(source), expected)

    def test_invalid_saved_address_is_editable_and_preserves_other_preferences(self):
        path = self.service.settings.path
        path.parent.mkdir(parents=True, exist_ok=True)
        stored = {"qbittorrent_address": "http://localhost:bad-port", "wait_hours": 48,
                  "qbittorrent_media_root": "", "qbittorrent_save_path": ""}
        payload = json.dumps(stored).encode()
        path.write_bytes(payload)
        loaded = self.service.settings.load()
        self.assertEqual(loaded.payload(), stored)
        self.assertIn("端口", loaded.problems[0])
        self.assertEqual(dl.problem_codes(loaded.problems),
                         [{"code": "errors.downloads.addressPortInvalidIpv6", "params": {"label": "qBittorrent"}}])
        self.assertEqual(path.read_bytes(), payload)
        corrected = self.service.settings.save({**stored, "qbittorrent_address": "localhost:19798"}, None)
        self.assertEqual(corrected.problems, ())
        self.assertEqual(corrected.wait_hours, 48)

    def test_a_scheduled_postprocess_retry_is_labelled_with_its_attempt(self):
        task = dl.DownloadTask(1, HASH, "qbittorrent", "magnet:", "", "/local", dl.INGESTED,
                               postprocess_state=dl.POSTPROCESS_PENDING, next_check_at="2026-11-13T00:00:00+00:00",
                               postprocess_retries=1)
        payload = task.payload()
        self.assertEqual(payload["postprocess_label"], f"等待自动重试（1/{len(dl.RETRY_DELAYS)}）")
        self.assertEqual((payload["postprocess_label_code"], payload["postprocess_label_params"]),
                         ("labels.downloads.postprocessRetrying", {"retries": 1, "limit": len(dl.RETRY_DELAYS)}))
        english = interface_text.text(f"server:{payload['postprocess_label_code']}",
                                      payload["postprocess_label_params"], language="en")
        self.assertEqual(english, f"Waiting to retry automatically (1/{len(dl.RETRY_DELAYS)})")

    def test_snapshot_hides_remote_cancel_when_the_channel_cannot_cancel(self):
        task_id = self.submit()["task"]["id"]
        self.service.channel_catalog = lambda: {"providers": [{
            "key": "qbittorrent", "label": "影片库", "can_cancel": False}], "problems": []}
        task = self.service.snapshot()["tasks"][0]
        self.assertEqual(task["provider_label"], "影片库")
        self.assertFalse(task["cancellable"])
        stored = self.service.store.get(task_id)
        stored.state = dl.REMOTE_DONE
        self.service.store.save(stored)
        self.assertTrue(self.service.snapshot()["tasks"][0]["cancellable"])

    def test_an_address_with_a_path_or_credentials_is_refused(self):
        for bad in ("http://u:p@127.0.0.1:19798", "http://127.0.0.1:19798/api", "ftp://x"):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                self.service.save_settings({"qbittorrent_address": bad}, self.declared)

    def test_edition_preferences_preserve_legacy_settings_and_legacy_saves(self):
        path = self.service.settings.path
        path.parent.mkdir(parents=True, exist_ok=True)
        previous = {"wait_hours": 36}
        path.write_text(json.dumps(previous), encoding="utf-8")
        self.assertEqual(self.service.settings.load().edition_preferences, ())

        order = ["uncensored-crack", "chinese-subtitles"]
        self.service.settings.save({**previous, "edition_preferences": order}, self.declared)
        updated = self.service.settings.save({**previous, "wait_hours": 48}, self.declared)
        self.assertEqual(updated.payload()["edition_preferences"], order)
        self.assertEqual(updated.wait_hours, 48)
        for invalid in ("uncensored", ["uncensored", "uncensored"], ["unknown"], [None]):
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                self.service.settings.save({**previous, "edition_preferences": invalid}, self.declared)
        self.assertEqual(self.service.settings.load(), updated)
        cleared = self.service.settings.save({**previous, "edition_preferences": []}, self.declared)
        self.assertEqual(cleared.edition_preferences, ())

    def test_snapshot_pages_keep_submission_order_during_status_updates(self):
        for number in range(5):
            self.service.store.save(dl.DownloadTask(
                id=0, info_hash=f"{number:040x}", provider="qbittorrent", source_uri=MAGNET,
                display_name="ABC-123", target="/local", state=dl.SUBMITTED))
        first = self.service.snapshot(2)
        self.assertEqual([row["id"] for row in first["tasks"]], [5, 4])
        self.assertTrue(first["has_more"])
        changed = self.service.store.get(3)
        changed.updated_at = "2099-01-01T00:00:00Z"
        self.service.store.save(changed)
        second = self.service.snapshot(2, before_id=first["next_before_id"])
        self.assertEqual([row["id"] for row in second["tasks"]], [3, 2])
        last = self.service.snapshot(2, before_id=second["next_before_id"])
        self.assertEqual([row["id"] for row in last["tasks"]], [1])
        self.assertFalse(last["has_more"])

    def test_reconciliation_list_and_pages_contain_only_tracked_tasks_with_errors(self):
        for number, (state, detail) in enumerate([(dl.SUBMITTED, "timeout"), (dl.FAILED, "failed"),
                                                  (dl.REMOTE_RUNNING, None), (dl.REMOTE_DONE, "network")]):
            self.service.store.save(dl.DownloadTask(
                id=0, info_hash=f"{number:040x}", provider="qbittorrent", source_uri=MAGNET,
                display_name=f"file-{number}", target="/local", state=state, failure_detail=detail))
        first = self.service.snapshot(1, reconciliation=True)
        self.assertEqual((first["total"], first["tasks"][0]["id"]), (2, 4))
        self.assertEqual(self.service.snapshot(1, page=2, reconciliation=True)["tasks"][0]["id"], 1)
        self.assertEqual(self.service.snapshot(q="file-0", reconciliation=True)["total"], 1)
        self.assertEqual(self.service.snapshot(q="file-1", reconciliation=True)["total"], 0)

    def test_snapshot_search_matches_code_title_and_names_and_pages_within_the_matches(self):
        for number, (name, code, title) in enumerate([
                ("ABC-123 1080p", "ABC-123", "示例作品"), ("random_file", "XYZ-900", "另一部"),
                ("abc-123 字幕", "ABC-123", ""), ("100%_off", None, None), ("plain", None, None)]):
            self.service.store.save(dl.DownloadTask(
                id=0, info_hash=f"{number:040x}", provider="qbittorrent", source_uri=MAGNET,
                display_name=name, target="/local", state=dl.SUBMITTED, code=code, title=title))
        found = self.service.snapshot(1, q=" abc-123 ")
        self.assertEqual((found["total"], [row["id"] for row in found["tasks"]], found["has_more"]), (2, [3], True))
        older = self.service.snapshot(1, before_id=found["next_before_id"], q="abc-123")
        self.assertEqual(([row["id"] for row in older["tasks"]], older["has_more"]), ([1], False))
        self.assertEqual([row["id"] for row in self.service.snapshot(q="另一部")["tasks"]], [2])
        # `%` 与 `_` 是文件名里的普通字符，不当通配符。
        self.assertEqual([row["id"] for row in self.service.snapshot(q="0%_o")["tasks"]], [4])
        self.assertEqual(self.service.snapshot(q="_")["total"], 2)
        self.assertEqual(self.service.snapshot(q="没有这一条")["total"], 0)
        self.assertEqual(self.service.snapshot()["total"], 5)


class CredentialSaveTests(unittest.TestCase):
    def test_saving_overwrites_the_local_copy_and_drops_empty_fields(self):
        with tempfile.TemporaryDirectory() as tmp:
            store = CredentialStore(Path(tmp))
            store.save("download-transmission", {"username": "a", "password": "p"})
            store.save("download-transmission", {"username": "b", "password": ""})
            self.assertEqual(store.load("download-transmission").values, {"username": "b"})


if __name__ == "__main__":
    unittest.main()
