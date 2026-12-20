"""Transmission 适配器：协议协商、会话缓存、Base64 原种提交、完成度字段与状态归一。"""
from __future__ import annotations

import base64
import json
import math
import unittest
from pathlib import Path

import httpx

from peach.pt_clients import (
    ACCEPTED, AUTH_FAILED, BAD_REPLY, DUPLICATE, PENDING_RECONCILE, REJECTED,
    REMOVE_KEEP_FILES, REQUEST_REJECTED, START, STOP, UNREACHABLE, VERIFY,
    AddRequest, DownloaderConfig, DownloaderError, TransmissionAdapter,
)
from peach.pt_types import DownloadState, SeedingState, TrackerState

FIXTURES = Path(__file__).resolve().parent / "fixtures" / "pt_clients"
ENDPOINT = "http://198.51.100.7:9091"
TORRENT_BYTES = b"d4:infod4:name9:synthetic lengthi64eee"
MAGNET = "magnet:?xt=urn:btih:" + "7" * 40


def fixture(name: str):
    return json.loads((FIXTURES / name).read_text(encoding="utf-8"))


class TransmissionStub:
    """离线 TR RPC 桩：会话头握手、双协议回包并记录每次请求。"""

    def __init__(self, *, session: dict | None = None, rpc_semver_header: str | None = None,
                 jsonrpc_capable: bool = False, drop_session_header: bool = False) -> None:
        self.requests: list[httpx.Request] = []
        self.session_id = "SESSION-TEST-1"
        self.session = session if session is not None else fixture("tr_session_legacy.json")
        self.rpc_semver_header = rpc_semver_header
        self.jsonrpc_capable = jsonrpc_capable
        self.drop_session_header = drop_session_header
        self.torrent_rows: list[dict] = fixture("tr_torrent_states.json")["arguments"]["torrents"]
        self.add_receipt: dict = {"torrent-added": {"hashString": "7" * 40, "name": "added-name"}}
        self.auth_failure = False
        self.always_conflict = False

    @staticmethod
    def _body(request: httpx.Request) -> dict:
        try:
            return json.loads(request.content)
        except ValueError:
            return {}

    def __call__(self, request: httpx.Request) -> httpx.Response:
        self.requests.append(request)
        if self.auth_failure:
            return httpx.Response(401, text="Unauthorized")
        if self.always_conflict:
            return self._conflict(drop_header=self.drop_session_header)
        header = request.headers.get("X-Transmission-Session-Id")
        if header != self.session_id:
            return self._conflict()
        body = self._body(request)
        if body.get("jsonrpc") and not self.jsonrpc_capable:
            return httpx.Response(400, text="jsonrpc not enabled")
        method = str(body.get("method") or "")
        result = self._dispatch(method, body.get("arguments") or body.get("params") or {})
        if body.get("jsonrpc"):
            return httpx.Response(200, json={"result": result, "error": None, "id": body.get("id")})
        return httpx.Response(200, json={"result": "success", "arguments": result})

    def _conflict(self, *, drop_header: bool = False) -> httpx.Response:
        headers = {}
        if not drop_header:
            headers["X-Transmission-Session-Id"] = self.session_id
        if self.rpc_semver_header:
            headers["X-Transmission-Rpc-Version"] = self.rpc_semver_header
        return httpx.Response(409, headers=headers)

    def _dispatch(self, method: str, arguments: dict) -> dict:
        if method.replace("_", "-") == "session-get":
            return {key.replace("-", "_"): value for key, value in self.session["arguments"].items()}
        if method.replace("_", "-") == "torrent-add":
            return {key.replace("_", "-"): value for key, value in self.add_receipt.items()}
        if method.replace("_", "-") == "torrent-get":
            ids = arguments.get("ids")
            rows = [row for row in self.torrent_rows
                    if not ids or str(row.get("hashString", row.get("hash_string", ""))).lower()
                    in [str(item).lower() for item in ids]]
            return {"torrents": rows}
        return {}

    def rotate_session(self, new_id: str) -> None:
        self.session_id = new_id


def adapter(stub: TransmissionStub, *, downloader_id: int = 9301,
            username: str = "tr-user", password: str = "test-only") -> TransmissionAdapter:
    config = DownloaderConfig(downloader_id=downloader_id, driver="transmission",
                              endpoint=ENDPOINT, name="tr-main", label="nas-tr",
                              username=username, password=password)
    return TransmissionAdapter(config, transport=httpx.MockTransport(stub))


class NegotiationTests(unittest.TestCase):
    def test_legacy_negotiation_caches_the_session_id_and_reports_the_version(self):
        stub = TransmissionStub()
        unit = adapter(stub)
        report = unit.probe()
        self.assertTrue(report.ok)
        self.assertEqual((report.app_version, report.protocol_profile),
                         ("4.0.6", "legacy-rpc"))
        self.assertEqual(report.protocol_version, "16 (4.0.6)")
        self.assertEqual(report.default_save_path, "/downloads/tr")
        self.assertIn("legacy-rpc", report.capabilities)
        # 后续调用带会话头，不再触发 409。
        unit.list_torrents()
        conflicts = [request for request in stub.requests[2:]
                     if request.headers.get("X-Transmission-Session-Id") != stub.session_id]
        self.assertEqual(conflicts, [])

    def test_rpc_versions_below_16_are_reported_as_unsupported(self):
        old = fixture("tr_session_legacy.json")
        old["arguments"]["rpc-version"] = 15
        report = adapter(TransmissionStub(session=old)).probe()
        self.assertFalse(report.ok)
        self.assertEqual(report.error.kind, "version_unsupported")

    def test_semver_6_servers_negotiate_jsonrpc_20_and_keep_using_it(self):
        stub = TransmissionStub(rpc_semver_header="6.0.0", jsonrpc_capable=True)
        unit = adapter(stub)
        report = unit.probe()
        self.assertTrue(report.ok)
        self.assertEqual(report.protocol_profile, "jsonrpc-2.0")
        rows = unit.list_torrents(["8" * 40])
        self.assertEqual(len(rows), 1)
        calls = [TransmissionStub._body(request) for request in stub.requests]
        jsonrpc_calls = [body for body in calls if body.get("jsonrpc") == "2.0"]
        self.assertGreaterEqual(len(jsonrpc_calls), 1, "协商后继续使用 JSON-RPC 2.0")
        get_call = next(body for body in jsonrpc_calls if body.get("method") == "torrent_get")
        self.assertIn("download_dir", get_call["params"]["fields"], "字段名用 snake_case")
        self.assertEqual(get_call["params"]["ids"], ["8" * 40])

    def test_servers_that_decline_jsonrpc_fall_back_to_legacy(self):
        stub = TransmissionStub(rpc_semver_header="6.0.0", jsonrpc_capable=False)
        report = adapter(stub).probe()
        self.assertTrue(report.ok)
        self.assertEqual(report.protocol_profile, "legacy-rpc")
        self.assertEqual(len(adapter(stub).list_torrents()), 5)

    def test_a_rotated_session_id_updates_the_cache_and_replays_once(self):
        stub = TransmissionStub()
        unit = adapter(stub)
        self.assertTrue(unit.probe().ok)
        stub.rotate_session("SESSION-TEST-2")
        self.assertEqual(len(unit.list_torrents()), 5, "409 后重取会话头并重放一次")
        with_id = [request for request in stub.requests
                   if request.headers.get("X-Transmission-Session-Id") == "SESSION-TEST-2"]
        self.assertGreaterEqual(len(with_id), 1)

    def test_repeated_409s_are_not_treated_as_a_handshake(self):
        stub = TransmissionStub()
        stub.always_conflict = True
        report = adapter(stub).probe()
        self.assertFalse(report.ok)
        self.assertEqual(report.error.kind, BAD_REPLY)

    def test_409s_without_a_session_header_are_rejected(self):
        stub = TransmissionStub(drop_session_header=True)
        stub.always_conflict = True
        report = adapter(stub).probe()
        self.assertFalse(report.ok)
        self.assertEqual(report.error.kind, BAD_REPLY)

    def test_http_auth_failures_surface_as_auth_errors(self):
        stub = TransmissionStub()
        stub.auth_failure = True
        report = adapter(stub).probe()
        self.assertFalse(report.ok)
        self.assertEqual(report.error.kind, AUTH_FAILED)


class SnapshotTests(unittest.TestCase):
    def test_queue_transfer_metrics(self):
        """Transmission 对未知剩余时间使用负数，保留零速与无数据的区别。"""
        client = adapter(TransmissionStub())
        row = dict(hash_string='1'*40, status=4, rate_download=2048, eta=60, left_until_done=2048)
        snap = client._snapshot(row, detail=False)
        self.assertEqual((snap.download_bps, snap.eta_seconds), (2048, 60))
        idle = client._snapshot(dict(row, rate_download=0, eta=-2), detail=False)
        self.assertEqual((idle.download_bps, idle.eta_seconds), (0, None))

    def test_list_normalizes_the_documented_status_table(self):
        snapshots = {item.info_hash: item for item in adapter(TransmissionStub()).list_torrents()}
        stopped_download = snapshots["8" * 40]
        self.assertEqual((stopped_download.download_state, stopped_download.seeding_state),
                         (DownloadState.PAUSED, SeedingState.NOT_READY))
        stopped_download = snapshots["8" * 40]
        self.assertIsNone(stopped_download.ratio, "uploadRatio=-1 表示无数据")
        stopped_seeding = snapshots["9" * 40]
        self.assertEqual((stopped_seeding.download_state, stopped_seeding.seeding_state),
                         (DownloadState.COMPLETED, SeedingState.STOPPED))
        self.assertEqual(stopped_seeding.ratio, math.inf, "uploadRatio=-2 显式映射为无穷大")
        local_error = snapshots["a" * 40]
        self.assertEqual((local_error.download_state, local_error.error_kind),
                         (DownloadState.ERROR, "local_error"))
        self.assertIn("[url]", local_error.error_string)
        self.assertNotIn("https://", local_error.error_string)
        checking = snapshots["b" * 40]
        self.assertEqual((checking.download_state, checking.seeding_state),
                         (DownloadState.CHECKING, SeedingState.NOT_READY))
        flat = snapshots["c" * 40]
        self.assertEqual((flat.download_state, flat.seeding_state, flat.content_root),
                         (DownloadState.COMPLETED, SeedingState.SEEDING, None),
                         "轻量列表不读文件清单，content_root 留空")
        self.assertEqual(flat.ratio, 1.25)

    def test_inspect_matches_files_by_index_and_keeps_the_renamed_root(self):
        stub = TransmissionStub()
        stub.torrent_rows = fixture("tr_torrent_detail.json")["arguments"]["torrents"]
        snapshot = adapter(stub).inspect("7" * 40)
        self.assertIsNotNone(snapshot)
        self.assertEqual(snapshot.name, "display-name-after-rename")
        self.assertEqual(snapshot.content_root, "renamed-root", "以文件清单为准，兼容改名种子")
        self.assertEqual([entry.index for entry in snapshot.files], [0, 1, 2])
        main = snapshot.files[0]
        self.assertEqual((main.name, main.size, main.completed, main.selected),
                         ("renamed-root/main/movie.mkv", 2000, 2000, True))
        self.assertFalse(snapshot.files[2].selected)
        self.assertEqual(snapshot.selected_size, 2500)
        self.assertEqual((snapshot.uploaded, snapshot.seeding_seconds), (9000, 7200))
        self.assertEqual(snapshot.seeding_state, SeedingState.UPLOADING, "status=6 且 rateUpload>0")
        self.assertIsNone(snapshot.ratio, "uploadRatio=-1 映射为无数据")

    def test_upload_ratio_infinity_is_mapped_explicitly(self):
        from peach.pt_clients.transmission import map_upload_ratio

        self.assertIsNone(map_upload_ratio(-1))
        self.assertEqual(map_upload_ratio(-2), math.inf)
        self.assertEqual(map_upload_ratio(1.5), 1.5)

    def test_flat_multifile_torrents_use_the_save_root_itself(self):
        from peach.pt_clients.transmission import _content_root

        self.assertEqual(_content_root(["movie-a.mkv", "movie-b.srt"]), "")
        self.assertEqual(_content_root(["root/a.mkv", "root/b.srt"]), "root")
        self.assertEqual(_content_root(["deep/root/a.mkv", "deep/root/b.srt"]), "deep/root")
        self.assertEqual(_content_root(["single.mkv"]), "")
        with self.assertRaises(DownloaderError):
            _content_root(["../escape.mkv"])

    def test_inspect_tracker_summaries_strip_keys_and_map_states(self):
        stub = TransmissionStub()
        stub.torrent_rows = fixture("tr_torrent_detail.json")["arguments"]["torrents"]
        snapshot = adapter(stub).inspect("7" * 40)
        self.assertEqual([tracker.url for tracker in snapshot.trackers],
                         ["https://tracker.mteam.test/announce.php",
                          "https://backup.example.test/announce"])
        self.assertEqual([tracker.status for tracker in snapshot.trackers],
                         [TrackerState.WORKING, TrackerState.FAILED])
        self.assertEqual(snapshot.trackers[0].seeds, 33)
        # URL 与期望的脱敏形式逐字相等，即证明 passkey 查询串没有进入快照行。
        self.assertEqual(snapshot.task_row()["trackers"][0]["url"],
                         "https://tracker.mteam.test/announce.php")

    def test_inspect_returns_none_for_unknown_hashes_and_rejects_bad_ones(self):
        self.assertIsNone(adapter(TransmissionStub()).inspect("e" * 40))
        with self.assertRaises(DownloaderError):
            adapter(TransmissionStub()).inspect("nope")


class AddTests(unittest.TestCase):
    def test_unchanged_session_never_replays_add(self):
        """同号冲突不能作为重送写操作的依据。"""
        stub = TransmissionStub()
        client = adapter(stub)
        self.assertTrue(client.probe().ok)
        stub.requests.clear()
        stub.always_conflict = True
        client.add(AddRequest(save_path="/d", torrent_bytes=TORRENT_BYTES))
        self.assertEqual([stub._body(r)["method"] for r in stub.requests], ["torrent-add"])

    def test_bad_receipt_requires_reconciliation(self):
        """写入已发出后，残缺或错配的回执不能触发自动补发。"""
        for response in (httpx.Response(200, content=b"{"), httpx.Response(200, json={}),
                         httpx.Response(200, json={"tag": -1, "result": "failure"})):
            stub = TransmissionStub()

            def incomplete(request, stub=stub, response=response):
                """正常握手，只替换写回执。"""
                if stub._body(request).get("method") == "torrent-add":
                    return response
                return stub(request)

            result = adapter(incomplete).add(AddRequest(save_path="/d", torrent_bytes=TORRENT_BYTES))
            self.assertEqual(result.outcome.value, "unknown")

    def test_add_encodes_the_original_bytes_as_standard_base64_metainfo(self):
        stub = TransmissionStub()
        result = adapter(stub).add(AddRequest(save_path="/downloads/tr/media",
                                              torrent_bytes=TORRENT_BYTES))
        self.assertEqual(result.outcome, ACCEPTED)
        body = TransmissionStub._body(stub.requests[-1])
        arguments = body["arguments"]
        self.assertEqual(base64.b64decode(arguments["metainfo"]), TORRENT_BYTES)
        self.assertEqual(arguments["download-dir"], "/downloads/tr/media")
        self.assertIs(arguments["paused"], True)
        self.assertNotIn("filename", arguments)
        self.assertEqual((result.info_hash, result.name), ("7" * 40, "added-name"))

    def test_jsonrpc_mode_submits_snake_case_params(self):
        stub = TransmissionStub(rpc_semver_header="6.0.0", jsonrpc_capable=True)
        unit = adapter(stub, downloader_id=9302)
        self.assertTrue(unit.probe().ok)
        result = unit.add(AddRequest(save_path="/downloads/tr", torrent_bytes=TORRENT_BYTES))
        self.assertEqual(result.outcome, ACCEPTED)
        body = TransmissionStub._body(stub.requests[-1])
        self.assertEqual(body["method"], "torrent_add")
        self.assertEqual(body["params"]["download_dir"], "/downloads/tr")
        self.assertEqual(base64.b64decode(body["params"]["metainfo"]), TORRENT_BYTES)

    def test_add_magnets_use_the_filename_argument(self):
        stub = TransmissionStub()
        adapter(stub).add(AddRequest(save_path="/downloads/tr", magnet_uri=MAGNET))
        arguments = TransmissionStub._body(stub.requests[-1])["arguments"]
        self.assertEqual(arguments["filename"], MAGNET)

    def test_duplicate_receipts_are_not_failures(self):
        stub = TransmissionStub()
        stub.add_receipt = {"torrent-duplicate": {"hashString": "7" * 40, "name": "dup"}}
        result = adapter(stub).add(AddRequest(save_path="/d", torrent_bytes=TORRENT_BYTES))
        self.assertEqual(result.outcome, DUPLICATE)
        self.assertEqual(result.info_hash, "7" * 40)

    def test_unrecognized_receipts_keep_the_attempt_for_reconciliation(self):
        stub = TransmissionStub()
        stub.add_receipt = {}
        result = adapter(stub).add(AddRequest(save_path="/d", torrent_bytes=TORRENT_BYTES))
        self.assertEqual(result.outcome, PENDING_RECONCILE)

    def test_rpc_level_rejections_map_to_a_rejected_outcome(self):
        def rejecting(request):
            return httpx.Response(200, json={"result": "error: unrecognized info", "arguments": {}})
        config = DownloaderConfig(downloader_id=9303, driver="transmission", endpoint=ENDPOINT,
                                  username="tr", password="test-only", label="nas-tr")
        unit = TransmissionAdapter(config, transport=httpx.MockTransport(rejecting))
        result = unit.add(AddRequest(save_path="/d", torrent_bytes=TORRENT_BYTES))
        self.assertEqual(result.outcome, REJECTED)
        self.assertEqual(result.error.kind, REQUEST_REJECTED)

    def test_network_failures_stay_unknown(self):
        def broken(request):
            raise httpx.ConnectError("connection refused")
        config = DownloaderConfig(downloader_id=9304, driver="transmission", endpoint=ENDPOINT,
                                  username="tr", password="test-only", label="nas-tr")
        result = TransmissionAdapter(config, transport=httpx.MockTransport(broken)).add(
            AddRequest(save_path="/d", torrent_bytes=TORRENT_BYTES))
        self.assertEqual((result.outcome.value, result.error.kind), ("unknown", UNREACHABLE))


class ControlTests(unittest.TestCase):
    def test_control_targets_a_single_hash_and_never_deletes_local_data(self):
        stub = TransmissionStub()
        unit = adapter(stub)
        for action in (START, STOP, VERIFY, REMOVE_KEEP_FILES):
            result = unit.control(action, "7" * 40)
            self.assertTrue(result.accepted)
        methods = [TransmissionStub._body(request)["method"] for request in stub.requests]
        # 协商本身 = 一次无会话头的探测 + 一次带会话头的重放，共两个 session-get。
        self.assertEqual(methods, ["session-get", "session-get", "torrent-start", "torrent-stop",
                                   "torrent-verify", "torrent-remove"])
        remove = TransmissionStub._body(stub.requests[-1])
        self.assertEqual(remove["arguments"],
                         {"ids": ["7" * 40], "delete-local-data": False})

    def test_unknown_actions_are_refused_before_any_request(self):
        stub = TransmissionStub()
        with self.assertRaises(DownloaderError) as caught:
            adapter(stub).control("purge", "7" * 40)
        self.assertEqual(caught.exception.kind, "invalid_argument")
        self.assertEqual(stub.requests, [])


class SessionRiskTests(unittest.TestCase):
    def test_probe_flags_incomplete_dirs_share_limits_and_torrent_file_trashing(self):
        stub = TransmissionStub(session=fixture("tr_session_risky.json"))
        report = adapter(stub, downloader_id=9305).probe()
        self.assertTrue(report.ok)
        self.assertEqual([risk.code for risk in report.risks],
                         ["incomplete_dir", "seed_ratio_limit", "trash_original_torrent_files"])
        self.assertEqual(report.risks[0].params["path"], "/incomplete-staging")
        self.assertTrue(report.session["incomplete_dir_enabled"])
        self.assertTrue(report.session["rename_partial_files"])

    def test_safe_sessions_report_no_risks(self):
        report = adapter(TransmissionStub(), downloader_id=9306).probe()
        self.assertEqual(report.risks, ())


if __name__ == "__main__":
    unittest.main()
