"""qBittorrent 适配器：版本分界、危险配置探测、添加回执语义、v2 哈希、分片、会话与 403 熔断。"""
from __future__ import annotations

import json
import re
import unittest
from pathlib import Path
from urllib.parse import parse_qs

import httpx

from peach.pt_clients import (
    ACCEPTED, AUTH_FAILED, CIRCUIT_OPEN, INVALID_ARGUMENT, PENDING_RECONCILE,
    REJECTED, REMOVE_KEEP_FILES, SESSION_EXPIRED, START, STOP, UNKNOWN, UNREACHABLE, VERIFY,
    AddRequest, DownloaderConfig, DownloaderError, QBittorrentAdapter,
)
from peach.pt_types import DownloadState, SeedingState, TrackerState

FIXTURES = Path(__file__).resolve().parent / "fixtures" / "pt_clients"
ENDPOINT = "http://192.0.2.10:8085"
TORRENT_BYTES = b"d4:infod4:name9:synthetic lengthi64eee"
MAGNET = "magnet:?xt=urn:btih:" + "1" * 40


def fixture(name: str):
    return json.loads((FIXTURES / name).read_text(encoding="utf-8"))


def form_fields(request: httpx.Request) -> dict[str, str]:
    return {key: values[0] for key, values in
            parse_qs(request.content.decode("utf-8"), keep_blank_values=True).items()}


def multipart_fields(request: httpx.Request) -> dict:
    """解出 multipart 表单：普通字段给 str，文件字段给原始字节并附 `字段名!filename`。"""
    boundary = request.headers["content-type"].split("boundary=")[1].encode()
    fields: dict = {}
    for part in request.content.split(b"--" + boundary):
        part = part.strip(b"\r\n")
        if not part or part == b"--":
            continue
        headers, _, value = part.partition(b"\r\n\r\n")
        named = re.search(rb'name="([^"]+)"', headers)
        if not named:
            continue
        key = named.group(1).decode()
        filename = re.search(rb'filename="([^"]+)"', headers)
        if filename:
            fields[key] = value
            fields[f"{key}!filename"] = filename.group(1).decode()
        else:
            fields[key] = value.decode("utf-8")
    return fields


class QBittorrentStub:
    """离线 qB Web API 桩：按路径回包并记录每次请求。"""

    def __init__(self, *, webapi: str = "2.9.3", app_version: str = "v4.6.4",
                 prefs: dict | None = None, torrents: list | None = None,
                 files: list | None = None, trackers: list | None = None,
                 login_status: int = 200, login_body: str = "Ok.",
                 login_cookie: str = "SID=test-only; Path=/",
                 add_responses: list | None = None) -> None:
        self.requests: list[httpx.Request] = []
        self.webapi, self.app_version = webapi, app_version
        self.prefs = prefs if prefs is not None else fixture("qb_preferences_safe.json")
        self.torrents = torrents if torrents is not None else fixture("qb_torrent_info_matrix.json")
        self.files = files if files is not None else fixture("qb_files.json")
        self.trackers = trackers if trackers is not None else fixture("qb_trackers.json")
        self.login_status, self.login_body, self.login_cookie = login_status, login_body, login_cookie
        self.add_responses: list[httpx.Response] = list(add_responses or [])
        self.expire_info_once = False
        self.expire_add_once = False

    def calls(self, path: str) -> list[httpx.Request]:
        return [request for request in self.requests if request.url.path == path]

    def __call__(self, request: httpx.Request) -> httpx.Response:
        self.requests.append(request)
        path = request.url.path
        if path == "/api/v2/auth/login":
            headers = {"set-cookie": self.login_cookie} if self.login_cookie else {}
            return httpx.Response(self.login_status, text=self.login_body, headers=headers)
        if path == "/api/v2/app/version":
            return httpx.Response(200, text=self.app_version)
        if path == "/api/v2/app/webapiVersion":
            return httpx.Response(200, text=self.webapi)
        if path == "/api/v2/app/preferences":
            return httpx.Response(200, json=self.prefs)
        if path == "/api/v2/torrents/info":
            if self.expire_info_once:
                self.expire_info_once = False
                return httpx.Response(403, text="Forbidden")
            hashes = request.url.params.get("hashes")
            if hashes is None:
                hashes = form_fields(request).get("hashes")
            rows = self.torrents
            if hashes:
                wanted = set(hashes.split("|"))
                rows = [row for row in self.torrents if row["hash"] in wanted]
            return httpx.Response(200, json=rows)
        if path == "/api/v2/torrents/files":
            return httpx.Response(200, json=self.files)
        if path == "/api/v2/torrents/trackers":
            return httpx.Response(200, json=self.trackers)
        if path == "/api/v2/torrents/add":
            if self.expire_add_once:
                self.expire_add_once = False
                return httpx.Response(401, headers={"Set-Cookie": "SID=; Max-Age=0; Path=/"})
            if self.add_responses:
                return self.add_responses.pop(0)
            return httpx.Response(200, text="Ok.")
        if path.startswith("/api/v2/torrents/"):
            return httpx.Response(200, text="Ok.")
        return httpx.Response(404, text="Unknown endpoint")


def adapter(stub: QBittorrentStub, *, password: str = "test-only", prefer_post: bool = False,
            downloader_id: int = 9201) -> QBittorrentAdapter:
    config = DownloaderConfig(downloader_id=downloader_id, driver="qbittorrent",
                              endpoint=ENDPOINT, name="qb-main", label="nas-qb",
                              username="admin", password=password)
    return QBittorrentAdapter(config, transport=httpx.MockTransport(stub), prefer_post=prefer_post)


class ProbeTests(unittest.TestCase):
    def test_probe_reuses_confirmed_qb53_session_on_empty_204(self):
        """5.3.1 仅首次登录签发 Cookie，连续探测仍须读取受保护的版本和偏好。"""
        stub = QBittorrentStub(login_status=204, login_body="", login_cookie="QBT_SID_18082=test-only; Path=/")
        unit = adapter(stub)
        self.assertTrue(unit.probe().ok)
        stub.login_cookie = ""
        self.assertTrue(unit.probe().ok)
        self.assertEqual(len(stub.calls("/api/v2/app/preferences")), 2)
        # 新实例没有已验证会话，空响应不能作为登录成功的证据。
        self.assertFalse(adapter(stub).probe().ok)
        stub.login_status = 403
        self.assertFalse(unit.probe().ok)

    def test_probe_reports_versions_save_path_and_legacy_capabilities(self):
        stub = QBittorrentStub()
        report = adapter(stub).probe()
        self.assertTrue(report.ok)
        self.assertEqual((report.app_version, report.protocol_version), ("v4.6.4", "2.9.3"))
        self.assertEqual(report.default_save_path, "/downloads")
        self.assertEqual(report.capabilities, ("pause_resume", "v2_infohash"))
        self.assertEqual(report.risks, ())
        # 登录发生在读取之前，且带实例匹配的 Origin/Referer。
        login = stub.calls("/api/v2/auth/login")
        self.assertEqual(form_fields(login[0]), {"username": "admin", "password": "test-only"})
        self.assertEqual(stub.requests[0].headers["origin"], ENDPOINT)

    def test_probe_at_the_2_8_4_boundary_passes_without_v2_infohash(self):
        report = adapter(QBittorrentStub(webapi="2.8.4")).probe()
        self.assertTrue(report.ok)
        self.assertEqual(report.capabilities, ("pause_resume",))

    def test_probe_below_the_minimum_reports_version_unsupported(self):
        report = adapter(QBittorrentStub(webapi="2.8.3")).probe()
        self.assertFalse(report.ok)
        self.assertEqual(report.error.kind, "version_unsupported")
        self.assertEqual(report.protocol_version, "2.8.3")

    def test_probe_at_2_11_0_switches_to_start_stop(self):
        report = adapter(QBittorrentStub(webapi="2.11.0", app_version="v5.0.0")).probe()
        self.assertTrue(report.ok)
        self.assertEqual(report.capabilities, ("start_stop", "v2_infohash"))

    def test_probe_flags_preferences_that_remove_torrents_skip_files_or_stage_elsewhere(self):
        report = adapter(QBittorrentStub(prefs=fixture("qb_preferences_risky.json"))).probe()
        self.assertTrue(report.ok)
        self.assertEqual([risk.code for risk in report.risks],
                         ["share_limit_removes_torrent", "share_limit_removes_torrent",
                          "excluded_file_names", "temp_path"])
        self.assertEqual(report.risks[-1].params["path"], "/incomplete-part")

    def test_probe_flags_the_4x_spelling_of_the_share_limit_action(self):
        prefs = {**fixture("qb_preferences_safe.json"), "max_ratio_act": 1}
        report = adapter(QBittorrentStub(prefs=prefs)).probe()
        self.assertEqual([risk.code for risk in report.risks], ["share_limit_removes_torrent"])

    def test_probe_separates_login_failure_from_version_and_config_problems(self):
        report = adapter(QBittorrentStub(login_status=403)).probe()
        self.assertFalse(report.ok)
        self.assertEqual(report.error.kind, AUTH_FAILED)
        self.assertIsNone(report.app_version)


class SnapshotTests(unittest.TestCase):
    def test_rotation_only_moves_the_selected_idle_torrent(self):
        """真实协议字段与提交表单，复核后有流量、无候补或强制下载都不得写。"""
        row = dict(hash='1'*40, state='stalledDL', dlspeed=0, priority=3, progress=0.2, completed=20,
                   downloaded=21, amount_left=80, force_start=False, added_on=1700000000, save_path='/data')
        waiter = dict(row, hash='2'*40, state='queuedDL', priority=6)
        stub = QBittorrentStub(torrents=[row, waiter])
        unit = adapter(stub)
        snap = unit.list_torrents()[0]
        self.assertEqual((snap.queue_position, snap.completed_bytes, snap.downloaded_bytes), (3, 20, 21))
        for change in ({'force_start': True}, {'force_start': None}, {'priority': 0}, {'state': 'uploading'},
                       {'state': 'forcedDL'}, {'state': 'stoppedDL'}, {'downloaded': 22},
                       {'amount_left': 0}, {'dlspeed': 1}, {'added_on': 1700000001}):
            stub.torrents = [dict(row, **change), waiter]
            self.assertFalse(unit.move_to_back(snap))
        stub.torrents = [row]
        self.assertFalse(unit.move_to_back(snap))
        stub.torrents = [row, waiter]
        self.assertTrue(unit.move_to_back(snap))
        posts = [r for r in stub.requests if r.method == 'POST' and '/torrents/' in r.url.path]
        self.assertEqual([(r.url.path, form_fields(r)) for r in posts],
                         [('/api/v2/torrents/bottomPrio', {'hashes': row['hash']})])

    def test_queue_transfer_metrics(self):
        """qB 速度和剩余时间沿用列表字段，未知时间不能显示成数十天。"""
        client = adapter(QBittorrentStub())
        row = dict(hash='1'*40, state='downloading', dlspeed=4096, eta=180, size=9999)
        snap = client._snapshot_from_row(row)
        self.assertEqual((snap.download_bps, snap.eta_seconds, snap.total_size), (4096, 180, 9999))
        for eta in (8640000, -1, None):
            self.assertIsNone(client._snapshot_from_row(dict(row, eta=eta)).eta_seconds)

    def test_list_classifies_hash_versions_and_normalizes_states(self):
        snapshots = {item.info_hash: item for item in adapter(QBittorrentStub()).list_torrents()}
        pure_v1 = snapshots["1" * 40]
        self.assertEqual((pure_v1.hash_version, pure_v1.download_state, pure_v1.seeding_state),
                         (1, DownloadState.COMPLETED, SeedingState.UPLOADING))
        self.assertEqual((pure_v1.content_root, pure_v1.save_root), ("pure-v1-release", "/downloads/media"))
        self.assertEqual((pure_v1.ratio, pure_v1.uploaded, pure_v1.seeding_seconds), (2.0, 8192, 3600))
        self.assertIsNotNone(pure_v1.added_at)
        hybrid = snapshots["2" * 40]
        self.assertEqual((hybrid.hash_version, hybrid.infohash_v1 is not None,
                          hybrid.infohash_v2 is not None), (3, True, True))
        self.assertEqual((hybrid.download_state, hybrid.seeding_state),
                         (DownloadState.COMPLETED, SeedingState.STALLED))
        pure_v2 = snapshots["3" * 40]
        self.assertEqual((pure_v2.hash_version, pure_v2.infohash_v1, pure_v2.infohash_v2),
                         (2, None, "3" * 64))
        self.assertEqual((pure_v2.download_state, pure_v2.seeding_state),
                         (DownloadState.COMPLETED, SeedingState.STOPPED))
        paused = snapshots["4" * 40]
        self.assertEqual((paused.download_state, paused.seeding_state),
                         (DownloadState.PAUSED, SeedingState.NOT_READY))
        broken = snapshots["5" * 40]
        self.assertEqual((broken.download_state, broken.seeding_state, broken.error_kind),
                         (DownloadState.ERROR, SeedingState.UNKNOWN, "client_error"))
        legacy = snapshots["6" * 40]
        self.assertEqual((legacy.hash_version, legacy.download_state), (1, DownloadState.DOWNLOADING))
        self.assertIsNone(legacy.seeding_seconds, "seeding_time=-1 表示从未做种")

    def test_inspect_reads_files_by_index_and_filters_synthetic_trackers(self):
        snapshot = adapter(QBittorrentStub()).inspect("1" * 40)
        self.assertIsNotNone(snapshot)
        self.assertEqual([entry.index for entry in snapshot.files], [0, 1, 2])
        main = snapshot.files[0]
        self.assertEqual((main.name, main.size, main.completed, main.selected, main.priority),
                         ("pure-v1-release/main/movie.mkv", 3000, 1500, True, 7))
        sample = snapshot.files[1]
        self.assertEqual((sample.name, sample.selected), ("pure-v1-release/extra/sample.mkv", False))
        self.assertEqual(snapshot.selected_size, 3096)
        urls = [tracker.url for tracker in snapshot.trackers]
        self.assertEqual(urls, ["https://tracker.mteam.test/announce.php",
                                "https://backup.example.test/announce"])
        # URL 与脱敏期望逐字相等，即证明 passkey 查询串没有进入快照行。
        self.assertEqual(snapshot.task_row()["trackers"][0]["url"],
                         "https://tracker.mteam.test/announce.php")
        self.assertEqual([tracker.status for tracker in snapshot.trackers],
                         [TrackerState.WORKING, TrackerState.FAILED])

    def test_private_tracker_placeholders_on_qb_531(self):
        """qB 5.3.1 对私有任务返回带星号的伪节点，不能拿它们与 Tracker 白名单比较。"""
        rows = [dict(url=f"** [{name}] **", status=0, tier=-1) for name in ("DHT", "PeX", "LSD")]
        rows.append(dict(url="https://tracker.example.test/announce", status=2, tier=0))
        snapshot = adapter(QBittorrentStub(trackers=rows)).inspect("1" * 40)
        self.assertEqual([row.url for row in snapshot.trackers], ["https://tracker.example.test/announce"])

    def test_inspect_marks_tracker_error_when_every_real_tracker_failed(self):
        trackers = [{"url": "https://tracker.mteam.test/announce", "status": 4, "tier": 0}]
        torrents = [row for row in fixture("qb_torrent_info_matrix.json") if row["state"] == "stalledUP"]
        snapshot = adapter(QBittorrentStub(torrents=torrents, trackers=trackers)).inspect("2" * 40)
        self.assertEqual(snapshot.seeding_state, SeedingState.TRACKER_ERROR)

    def test_inspect_returns_none_only_when_the_instance_has_no_such_row(self):
        self.assertIsNone(adapter(QBittorrentStub()).inspect("f" * 40))
        with self.assertRaises(DownloaderError) as caught:
            adapter(QBittorrentStub()).inspect("not-a-hash")
        self.assertEqual(caught.exception.kind, INVALID_ARGUMENT)


class BatchQueryTests(unittest.TestCase):
    def test_bulk_lookups_are_chunked_at_fifty_hashes(self):
        rows = [{"hash": f"{index:040x}", "infohash_v1": f"{index:040x}", "infohash_v2": "",
                 "name": f"t{index}", "state": "stalledUP", "progress": 1.0, "size": 1,
                 "save_path": "/downloads", "content_path": "/downloads", "ratio": 0.0}
                for index in range(120)]
        stub = QBittorrentStub(torrents=rows)
        snapshots = adapter(stub).list_torrents([row["hash"] for row in rows])
        self.assertEqual(len(snapshots), 120)
        queries = stub.calls("/api/v2/torrents/info")
        self.assertEqual(len(queries), 3)
        for request in queries:
            self.assertLessEqual(len(request.url.params["hashes"].split("|")), 50)

    def test_bulk_lookups_can_use_the_post_endpoint(self):
        stub = QBittorrentStub()
        adapter(stub, prefer_post=True).list_torrents(["1" * 40, "2" * 40])
        post = [request for request in stub.calls("/api/v2/torrents/info") if request.method == "POST"]
        self.assertEqual(len(post), 1)
        self.assertEqual(len(form_fields(post[0])["hashes"].split("|")), 2)


class AddTests(unittest.TestCase):
    def test_add_sends_the_original_bytes_with_original_layout_and_autoTMM_off(self):
        stub = QBittorrentStub(webapi="2.11.0")
        result = adapter(stub).add(AddRequest(save_path="/downloads/media", torrent_bytes=TORRENT_BYTES))
        self.assertEqual(result.outcome, ACCEPTED)
        request = stub.calls("/api/v2/torrents/add")[0]
        fields = multipart_fields(request)
        self.assertEqual(fields["torrents"], TORRENT_BYTES, "multipart 必须原样携带种子字节")
        self.assertEqual(fields["torrents!filename"], "peach-download.torrent")
        for field, expected in (("contentLayout", "Original"), ("autoTMM", "false"),
                                ("savepath", "/downloads/media"), ("stopped", "true")):
            self.assertEqual(fields[field], expected, field)
        self.assertNotIn("paused", fields, "2.11.0 起用 stopped，不再传 paused")

    def test_add_on_older_servers_falls_back_to_paused(self):
        stub = QBittorrentStub(webapi="2.8.4")
        adapter(stub).add(AddRequest(save_path="/downloads/media", torrent_bytes=TORRENT_BYTES))
        fields = multipart_fields(stub.calls("/api/v2/torrents/add")[0])
        self.assertEqual(fields["paused"], "true")
        self.assertNotIn("stopped", fields)

    def test_add_magnets_use_the_urls_field(self):
        stub = QBittorrentStub()
        adapter(stub).add(AddRequest(save_path="/downloads/media", magnet_uri=MAGNET, paused=False))
        request = stub.calls("/api/v2/torrents/add")[0]
        fields = form_fields(request)
        self.assertEqual((fields["urls"], fields["paused"]), (MAGNET, "false"))

    def test_add_can_carry_verified_tags(self):
        stub = QBittorrentStub()
        adapter(stub).add(AddRequest(save_path="/d", torrent_bytes=TORRENT_BYTES, tags=("peach", "pt")))
        self.assertEqual(multipart_fields(stub.calls("/api/v2/torrents/add")[0])["tags"], "peach,pt")

    def test_202_and_409_route_to_reconciliation_instead_of_rejection(self):
        for status, text in ((202, ""), (409, "Torrent is already seeded")):
            with self.subTest(status=status):
                stub = QBittorrentStub(add_responses=[httpx.Response(status, text=text)])
                result = adapter(stub).add(AddRequest(save_path="/d", torrent_bytes=TORRENT_BYTES))
                self.assertEqual(result.outcome, PENDING_RECONCILE)
                self.assertEqual(result.raw_status, status)

    def test_unsupported_torrents_and_failure_bodies_are_rejections(self):
        cases = [httpx.Response(415, text="Unsupported torrent format"),
                 httpx.Response(200, text="Fails.")]
        for response in cases:
            with self.subTest(status=response.status_code):
                stub = QBittorrentStub(add_responses=[response])
                result = adapter(stub).add(AddRequest(save_path="/d", torrent_bytes=TORRENT_BYTES))
                self.assertEqual(result.outcome, REJECTED)

    def test_unrecognized_success_bodies_and_errors_keep_the_attempt(self):
        for response in (httpx.Response(200, text="added, maybe"),
                         httpx.Response(500, text="boom")):
            with self.subTest(status=response.status_code):
                stub = QBittorrentStub(add_responses=[response])
                result = adapter(stub).add(AddRequest(save_path="/d", torrent_bytes=TORRENT_BYTES))
                self.assertEqual(result.outcome, PENDING_RECONCILE
                                 if response.status_code == 200 else UNKNOWN)
                self.assertIsNotNone(result.raw_detail)

    def test_network_failures_during_add_stay_unknown_for_reconciliation(self):
        def broken(request):
            raise httpx.ConnectError("connection refused")
        config = DownloaderConfig(downloader_id=9202, driver="qbittorrent", endpoint=ENDPOINT,
                                  username="admin", password="test-only", label="nas-qb")
        broken_adapter = QBittorrentAdapter(config, transport=httpx.MockTransport(broken))
        result = broken_adapter.add(AddRequest(save_path="/d", torrent_bytes=TORRENT_BYTES))
        self.assertEqual(result.outcome, UNKNOWN)
        self.assertEqual(result.error.kind, UNREACHABLE)


class ControlTests(unittest.TestCase):
    def test_control_uses_start_stop_above_2_11_and_single_hashes(self):
        stub = QBittorrentStub(webapi="2.11.0")
        unit = adapter(stub)
        unit.control(START, "1" * 40)
        unit.control(STOP, "1" * 40)
        unit.control(VERIFY, "1" * 40)
        unit.control(REMOVE_KEEP_FILES, "1" * 40)
        self.assertEqual([request.url.path for request in stub.requests if request.method == "POST"],
                         ["/api/v2/auth/login", "/api/v2/torrents/start", "/api/v2/torrents/stop",
                          "/api/v2/torrents/recheck", "/api/v2/torrents/delete"])
        remove = stub.calls("/api/v2/torrents/delete")[0]
        self.assertEqual(form_fields(remove), {"hashes": "1" * 40, "deleteFiles": "false"})

    def test_control_falls_back_to_resume_pause_below_2_11(self):
        stub = QBittorrentStub(webapi="2.8.4")
        unit = adapter(stub)
        unit.control(START, "1" * 40)
        unit.control(STOP, "1" * 40)
        self.assertEqual([request.url.path for request in stub.requests][-2:],
                         ["/api/v2/torrents/resume", "/api/v2/torrents/pause"])

    def test_unknown_actions_and_bad_hashes_are_refused_before_any_request(self):
        stub = QBittorrentStub()
        unit = adapter(stub)
        with self.assertRaises(DownloaderError) as caught:
            unit.control("purge", "1" * 40)
        self.assertEqual(caught.exception.kind, INVALID_ARGUMENT)
        with self.assertRaises(DownloaderError):
            unit.control(START, "nope")
        self.assertEqual(stub.requests, [])

    def test_control_failures_report_the_action(self):
        def denied(request):
            if request.url.path == "/api/v2/app/webapiVersion":
                return httpx.Response(200, text="2.11.0")
            if request.url.path in ("/api/v2/torrents/add", "/api/v2/torrents/start"):
                return httpx.Response(403, text="Forbidden")
            return httpx.Response(200, text="Ok.")
        config = DownloaderConfig(downloader_id=9203, driver="qbittorrent", endpoint=ENDPOINT,
                                  username="admin", password="test-only", label="nas-qb")
        unit = QBittorrentAdapter(config, transport=httpx.MockTransport(denied))
        # 普通 403 即刻熔断，不能把后续控制请求发出去。
        with self.assertRaises(DownloaderError) as denied_add:
            unit.add(AddRequest(save_path="/d", torrent_bytes=TORRENT_BYTES))
        self.assertEqual(denied_add.exception.kind, AUTH_FAILED)
        with self.assertRaises(DownloaderError) as caught:
            unit.control(START, "1" * 40)
        self.assertEqual(caught.exception.kind, CIRCUIT_OPEN)


class SessionAndBreakerTests(unittest.TestCase):
    def test_cold_add_logs_in_before_version_probe(self):
        """未经过 probe 的首次添加也需要有效会话。"""
        for version in ("2.9.3", "2.11.0"):
            stub = QBittorrentStub(webapi=version)
            adapter(stub).add(AddRequest(save_path="/d", torrent_bytes=TORRENT_BYTES))
            self.assertEqual([r.url.path for r in stub.requests],
                             ["/api/v2/auth/login", "/api/v2/app/webapiVersion", "/api/v2/torrents/add"])

    def test_a_login_happens_once_and_the_cookie_is_reused(self):
        stub = QBittorrentStub()
        unit = adapter(stub)
        unit.list_torrents()
        unit.inspect("1" * 40)
        self.assertEqual(len(stub.calls("/api/v2/auth/login")), 1)
        for request in stub.requests[1:]:
            self.assertIn("SID=test-only", request.headers.get("cookie", ""))

    def test_natural_session_expiry_relogs_in_once_and_replays_reads(self):
        stub = QBittorrentStub()
        def expired(request):
            """只有会话被明确清除时允许只读重登一次。"""
            response = stub(request)
            if response.status_code == 403:
                return httpx.Response(401, headers={"Set-Cookie": "SID=; Max-Age=0; Path=/"})
            return response
        stub.expire_info_once = True
        snapshots = adapter(expired).list_torrents()
        self.assertEqual(len(snapshots), 6)
        self.assertEqual(len(stub.calls("/api/v2/auth/login")), 2, "过期后只读请求重登一次")
        self.assertEqual(len(stub.calls("/api/v2/torrents/info")), 2, "原请求重放一次")

    def test_expiry_before_a_write_keeps_the_attempt_without_replaying(self):
        stub = QBittorrentStub()
        stub.expire_add_once = True
        unit = adapter(stub)
        result = unit.add(AddRequest(save_path="/d", torrent_bytes=TORRENT_BYTES))
        self.assertEqual(result.outcome, UNKNOWN)
        self.assertEqual(result.error.kind, SESSION_EXPIRED)
        self.assertEqual(len(stub.calls("/api/v2/torrents/add")), 1, "写请求不自动重放")
        # 未熔断：同一实例的后续读取仍会发起。
        stub.torrents = []
        self.assertEqual(unit.list_torrents(), [])

    def test_the_first_real_auth_failure_trips_the_instance_breaker(self):
        stub = QBittorrentStub()
        unit = adapter(stub)
        unit.list_torrents()
        cached, observed_at = unit.cached_torrents()
        self.assertEqual(len(cached), 6)
        self.assertIsNotNone(observed_at)
        stub.login_status, stub.login_body = 403, "Forbidden"
        stub.expire_info_once = True
        with self.assertRaises(DownloaderError) as caught:
            unit.list_torrents()
        self.assertEqual(caught.exception.kind, AUTH_FAILED)
        # 熔断期内：写操作被拒、读操作也不再发起，最后已知快照仍可读。
        with self.assertRaises(DownloaderError) as write_denied:
            unit.add(AddRequest(save_path="/d", torrent_bytes=TORRENT_BYTES))
        self.assertEqual(write_denied.exception.kind, CIRCUIT_OPEN)
        with self.assertRaises(DownloaderError):
            unit.inspect("1" * 40)
        served, still_at = unit.cached_torrents()
        self.assertEqual((len(served), still_at), (6, observed_at))
        self.assertEqual(len(stub.calls("/api/v2/auth/login")), 1, "熔断后没有自动重试登录")
        # 凭据修复并复检成功后才恢复轮询。
        stub.login_status, stub.login_body = 200, "Ok."
        self.assertTrue(unit.probe().ok)
        self.assertEqual(len(unit.list_torrents()), 6)

    def test_anonymous_access_trips_on_the_first_403_without_a_login(self):
        stub = QBittorrentStub()
        stub.expire_info_once = True
        unit = adapter(stub, password="")
        with self.assertRaises(DownloaderError) as caught:
            unit.list_torrents()
        self.assertEqual(caught.exception.kind, AUTH_FAILED)
        self.assertEqual(stub.calls("/api/v2/auth/login"), [])
        with self.assertRaises(DownloaderError):
            unit.list_torrents()
        self.assertEqual(len(stub.calls("/api/v2/torrents/info")), 1, "熔断后不再发请求")


if __name__ == "__main__":
    unittest.main()
