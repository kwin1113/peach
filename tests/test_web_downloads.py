"""下载的 Web 一侧：任务列表与提交取消的路由、设置块的形状与凭据去向。

应用用临时账本与临时凭据目录建，远端换成假 provider，不起 `lifespan`。
"""
from __future__ import annotations

import tempfile
import unittest
from pathlib import Path
from unittest import mock

from fastapi.testclient import TestClient

from peach import download_postprocess, entities
from peach import downloads as dl
from peach import web_downloads
from peach.api import create_app
from peach.config import PeachSettings
from support.ledger import fresh_ledger

HASH = "c9e15763f722f23e98a29decdfae341b98d53056"


class FakeProvider:
    key = "qbittorrent"

    def __init__(self):
        self.submitted = []
        self.cancelled = []

    def submit(self, magnet, target):
        self.submitted.append((magnet.info_hash, target))
        return dl.RemoteStatus(dl.RUNNING, "r1", magnet.name)

    def status(self, task):
        return dl.RemoteStatus(dl.RUNNING, "r1")

    def landed(self, task):
        return False

    def cancel(self, task):
        self.cancelled.append(task.id)


class _App(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        self.app = create_app(PeachSettings(
            db_path=fresh_ledger(self.root), configured=True, token="",
            follow_state_root=self.root / "state", secrets_root=self.root / "secrets"))
        self.addCleanup(self.app.state.http_transport.close)
        self.service = self.app.state.downloads
        self.provider = FakeProvider()
        self.service.providers = lambda key: self.provider
        self.service.channel_catalog = lambda: {"providers": [
            {"key": key, "label": label, "configured": True, "target": "/local"}
            for key, label in [("qbittorrent", "qBittorrent")]], "problems": []}
        self.client = TestClient(self.app)

    def secrets(self) -> dict:
        folder = self.root / "secrets" / "follow"
        return {path.name: path.read_text(encoding="utf-8") for path in folder.glob("*.json")}


class RouteTests(_App):
    def test_download_artwork_uses_local_library_images_after_ingestion(self):
        from PIL import Image

        contract = self.app.state.web_contract
        contract.cover_root = self.root / "covers"
        contract.avatar_root = self.root / "avatars"
        contract.cover_root.mkdir()
        contract.avatar_root.mkdir()
        Image.new("RGB", (640, 360), "white").save(contract.cover_root / "ABC-123.jpg")
        with self.service.store.database.write_transaction() as connection:
            asset_id = connection.execute(
                "INSERT INTO asset(location,path,name,medium,code) VALUES(?,?,?,?,?)",
                ("local", "B:\\下载\\ABC-123.mp4", "ABC-123.mp4", "video", "ABC-123"),
            ).lastrowid
            performer_id = entities.upsert_asset_entity(
                connection, kind="performer", name="测试女优", asset_id=asset_id,
                role="performer", source="test:downloads")
        Image.new("RGB", (128, 128), "white").save(
            contract.avatar_root / f"performer-{performer_id}.img", format="JPEG")
        task = self.service.store.save(dl.DownloadTask(
            id=0, info_hash="d" * 40, provider="qbittorrent", source_uri="magnet:?xt=urn:btih:" + HASH,
            display_name="ABC-123", code="ABC-123", target="/下载", state=dl.REMOTE_RUNNING,
            asset_id=asset_id))
        self.assertIsNone(self.client.get("/api/downloads").json()["tasks"][0]["artwork"])
        task.state = dl.INGESTED
        self.service.store.save(task)
        artwork = self.client.get("/api/downloads").json()["tasks"][0]["artwork"]
        self.assertTrue(artwork["has_cover"])
        self.assertEqual(artwork["cover_key"], "ABC-123")
        self.assertEqual([(ref["name"], ref["has_image"]) for ref in artwork["performer_entities"]],
                         [("测试女优", True)])
        self.assertEqual(self.provider.submitted, [])

    def test_the_contract_and_the_app_share_one_service(self):
        self.assertIs(self.app.state.web_contract.downloads, self.service)

    def test_a_pasted_magnet_is_submitted_listed_and_cancelled(self):
        response = self.client.post("/api/downloads", json={
            "magnet": f"magnet:?xt=urn:btih:{HASH}&dn=ABC-123", "provider": "qbittorrent",
            "target": "/local/下载", "code": "ABC-123"})
        self.assertEqual(response.status_code, 200, response.text)
        body = response.json()
        self.assertEqual((body["outcome"], body["task"]["origin"]), ("submitted", "paste"))
        listed = self.client.get("/api/downloads").json()
        self.assertEqual([task["info_hash"] for task in listed["tasks"]], [HASH])
        self.assertEqual([row["key"] for row in listed["providers"]], ["qbittorrent"])
        cancelled = self.client.post("/api/downloads/cancel", json={"id": body["task"]["id"]})
        self.assertEqual(cancelled.json()["task"]["state"], dl.CANCELLED)
        self.assertEqual(self.provider.cancelled, [])

    def test_bad_input_is_a_400_with_the_reason(self):
        response = self.client.post("/api/downloads", json={"magnet": "nope", "provider": "qbittorrent",
                                                            "target": "/local/a"})
        self.assertEqual(response.status_code, 400)
        self.assertIn("infohash", response.text)
        self.assertEqual(self.client.post("/api/downloads/cancel", json={}).status_code, 400)

    def test_download_pages_return_a_cursor_and_reject_invalid_positions(self):
        for number in range(3):
            self.service.store.save(dl.DownloadTask(
                id=0, info_hash=f"{number:040x}", provider="qbittorrent", source_uri="magnet:?xt=urn:btih:" + HASH,
                display_name="ABC-123.mp4", target="/local/下载", state=dl.SUBMITTED))
        first = self.client.get("/api/downloads?limit=2").json()
        self.assertTrue(first["has_more"])
        self.assertEqual(first["tasks"][0]["display_code"], "ABC-123")
        last = self.client.get(f"/api/downloads?limit=2&before_id={first['next_before_id']}").json()
        self.assertEqual(len(last["tasks"]), 1)
        self.assertFalse(last["has_more"])
        numbered = self.client.get('/api/downloads?limit=2&page=2').json()
        self.assertEqual([row['id'] for row in numbered['tasks']], [row['id'] for row in last['tasks']])
        self.assertEqual(numbered['total'], 3)
        self.assertEqual(numbered['page'], 2)
        beyond = self.client.get('/api/downloads?limit=2&page=99').json()
        self.assertEqual(beyond['page'], 2)
        for page in ('0', '-1', 'invalid'):
            self.assertEqual(self.client.get(f'/api/downloads?page={page}').status_code, 400)
        for position in ("nope", "0", "-1"):
            self.assertEqual(self.client.get(f"/api/downloads?before_id={position}").status_code, 400)

    def test_download_titles_use_bound_work_metadata_without_changing_saved_tasks(self):
        with self.service.store.database.write_transaction() as connection:
            asset_id = connection.execute(
                "INSERT INTO asset(location,path,name,medium,code,catalog_title) VALUES(?,?,?,?,?,?)",
                ("local", "B:\\下载\\ABC-123.mp4", "ABC-123.mp4", "video", "ABC-123", "制作记录与访谈"),
            ).lastrowid
        bound = self.service.store.save(dl.DownloadTask(
            id=0, info_hash="a" * 40, provider="qbittorrent", source_uri="magnet:?xt=urn:btih:" + HASH,
            display_name="ABC-123", target="/下载", state=dl.INGESTED,
            title="ABC-123", asset_id=asset_id))
        named = self.service.store.save(dl.DownloadTask(
            id=0, info_hash="b" * 40, provider="qbittorrent", source_uri="magnet:?xt=urn:btih:" + HASH,
            display_name="XYZ-456 制作花絮.mp4", target="/下载", state=dl.FAILED, code="XYZ-456"))
        listed = {task["id"]: task for task in self.client.get("/api/downloads").json()["tasks"]}
        self.assertEqual((listed[bound.id]["display_code"], listed[bound.id]["display_title"]),
                         ("ABC-123", "制作记录与访谈"))
        self.assertEqual((listed[named.id]["display_code"], listed[named.id]["display_title"]),
                         ("XYZ-456", "制作花絮"))
        self.assertEqual(self.service.store.get(bound.id).title, "ABC-123")
        self.assertIsNone(self.service.store.get(bound.id).code)
        with self.service.store.database.write_transaction() as connection:
            connection.execute("UPDATE asset SET catalog_title=NULL,original_title=? WHERE id=?",
                               ("原始作品标题", asset_id))
        self.assertEqual(self.client.get("/api/downloads").json()["tasks"][1]["display_title"], "原始作品标题")
        bound.code = "DEF-456"
        bound.title = "提交时的标题"
        self.service.store.save(bound)
        conflicted = self.client.get("/api/downloads").json()["tasks"][1]
        self.assertEqual((conflicted["display_code"], conflicted["display_title"]), ("DEF-456", "提交时的标题"))

    def test_failed_postprocess_can_be_requeued_without_resubmitting(self):
        result = self.service.submit(
            source=f"magnet:?xt=urn:btih:{HASH}&dn=ABC-123", provider="qbittorrent",
            target="/local/下载", code="ABC-123")
        result.task.state = dl.INGESTED
        result.task.postprocess_state = dl.POSTPROCESS_FAILED
        self.service.store.save(result.task)
        queued = []
        self.service.after_ingest = lambda task: queued.append(task.id)
        response = self.client.post("/api/downloads/postprocess", json={"id": result.task.id})
        self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual(response.json()["task"]["postprocess_state"], dl.POSTPROCESS_PENDING)
        self.assertEqual(queued, [result.task.id])

    def test_postprocess_enqueue_is_persisted_and_adopts_an_existing_queue_row(self):
        result = self.service.submit(
            source=f"magnet:?xt=urn:btih:{HASH}&dn=ABC-123", provider="qbittorrent",
            target="/local/下载", code="ABC-123")
        result.task.state = dl.INGESTED
        result.task.next_check_at = None
        result.task.postprocess_state = dl.POSTPROCESS_PENDING
        self.service.store.save(result.task)
        contract = self.app.state.web_contract
        wake = mock.patch.object(contract.followups, "wake")
        wake.start()
        self.addCleanup(wake.stop)
        first = download_postprocess.enqueue(contract, result.task)
        self.assertIsNotNone(first)
        self.assertEqual(self.service.store.get(result.task.id).postprocess_state,
                         dl.POSTPROCESS_QUEUED)
        self.service.store.postprocess(result.task.id, dl.POSTPROCESS_PENDING)
        second = download_postprocess.enqueue(contract, self.service.store.get(result.task.id))
        self.assertEqual(second, first)
        self.assertEqual(self.service.store.get(result.task.id).postprocess_run_id, first)

    def test_postprocess_cancelled_before_enqueue_returns_stays_cancelled_and_can_be_retried(self):
        task = self.service.store.save(dl.DownloadTask(
            id=0, info_hash=HASH, provider="qbittorrent", source_uri="", display_name="ABC-123",
            target="/local/下载", state=dl.INGESTED, postprocess_state=dl.POSTPROCESS_PENDING))
        contract = self.app.state.web_contract
        enqueue = contract.task_runs.enqueue_followups

        def cancel_after_enqueue(*args, **kwargs):
            result = enqueue(*args, **kwargs)
            run_id = result["queued"][0]
            response = self.client.post(f"/api/tasks/{run_id}/control", json={"action": "cancel"})
            self.assertEqual(response.status_code, 200, response.text)
            self.assertEqual(contract.task_runs.get(run_id).status, "cancelled")
            return result

        with mock.patch.object(contract.followups, "wake"), \
                mock.patch.object(contract.task_runs, "enqueue_followups", side_effect=cancel_after_enqueue):
            run_id = download_postprocess.enqueue(contract, task)
        payload = self.client.get("/api/downloads").json()["tasks"][0]
        self.assertEqual((payload["postprocess_state"], payload["postprocess_run_id"]),
                         (dl.POSTPROCESS_CANCELLED, run_id))
        self.assertEqual(payload["postprocess_label_code"], "download.state.cancelled")
        self.assertFalse(payload["postprocess_active"])
        self.assertTrue(payload["postprocess_retryable"])
        self.assertIsNone(payload["postprocess_retry_at"])
        self.assertEqual(self.service.poll_once(), 0)
        self.assertIsNone(download_postprocess.enqueue(contract, task))

        queued = []
        self.service.after_ingest = lambda item: queued.append(item.id)
        response = self.client.post("/api/downloads/postprocess", json={"id": task.id})
        self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual(response.json()["task"]["postprocess_state"], dl.POSTPROCESS_PENDING)
        self.assertEqual(queued, [task.id])
        self.assertEqual(self.provider.submitted, [])

    def test_start_recovers_older_download_postprocess_with_a_cancelled_run(self):
        task = self.service.store.save(dl.DownloadTask(
            id=0, info_hash=HASH, provider="qbittorrent", source_uri="", display_name="ABC-123",
            target="/local/下载", state=dl.INGESTED, postprocess_state=dl.POSTPROCESS_PENDING))
        contract = self.app.state.web_contract
        with mock.patch.object(contract.followups, "wake"):
            run_id = download_postprocess.enqueue(contract, task)
        with contract.database.write_transaction() as connection:
            # 模拟旧版只结算任务中心、下载卡片仍显示排队。
            connection.execute("UPDATE task_run SET status='cancelled',finished_at=? WHERE id=?",
                               ("2026-11-17T10:00:00Z", run_id))
        other = self.service.store.save(dl.DownloadTask(
            id=0, info_hash="2" * 40, provider="qbittorrent", source_uri="", display_name="DEF-456",
            target="/local/下载", state=dl.INGESTED, postprocess_state=dl.POSTPROCESS_QUEUED,
            postprocess_run_id=run_id))
        self.service.after_ingest = mock.Mock()
        self.addCleanup(self.service.stop)
        with mock.patch.object(self.service, "_loop"):
            self.service.start()
        repaired = self.service.store.get(task.id)
        self.assertEqual((repaired.postprocess_state, repaired.postprocessed_at),
                         (dl.POSTPROCESS_CANCELLED, "2026-11-17T10:00:00Z"))
        self.assertEqual(self.service.store.get(other.id).postprocess_state, dl.POSTPROCESS_QUEUED)
        self.service.after_ingest.assert_not_called()


class SettingsBlockTests(_App):
    """在临时实例验证本地下载器设置，不连接真实服务。"""

    def test_qbittorrent_password_is_stored_but_never_returned(self):
        from peach import web_downloads
        self.app.state.push_discovery.declared_roots = {"local": ("R:\\media",)}
        self.service.channel_catalog = lambda: {"providers": [], "problems": []}
        client = TestClient(self.app, client=("127.0.0.1", 50000), base_url="http://127.0.0.1")
        with mock.patch.object(web_downloads, "check_qbittorrent", return_value={
                "ok": True, "address": "http://192.0.2.10:8085", "version": "v4.6.4",
                "webapi_version": "2.9.3", "save_path": "/vol1/media/Peach",
                "media_root": "R:\\media", "problems": []}):
            response = client.post("/api/configuration/downloads", json={
                "qbittorrent_address": "http://192.0.2.10:8085",
                "qbittorrent_save_path": "/vol1/media/Peach",
                "qbittorrent_media_root": "R:\\media",
                "qbittorrent_username": "admin",
                "qbittorrent_password": "test-only-password",
            })
        self.assertEqual(response.status_code, 200, response.text)
        body = response.json()
        self.assertEqual(body["qbittorrent"]["username"], "admin")
        self.assertTrue(body["qbittorrent"]["password_set"])
        self.assertEqual(body["qbittorrent"]["save_path"], "/vol1/media/Peach")
        self.assertNotIn("test-only-password", response.text)
        self.assertIn("test-only-password", self.secrets()["download-qbittorrent.json"])

    def test_qbittorrent_check_without_configuration_reports_the_missing_fields(self):
        client = TestClient(self.app, client=("127.0.0.1", 50000), base_url="http://127.0.0.1")
        response = client.get("/api/configuration/downloads/qbittorrent/check")
        self.assertEqual(response.status_code, 200, response.text)
        body = response.json()
        self.assertFalse(body["ok"])
        self.assertIn("地址", " ".join(body["problems"]))

    def test_qbittorrent_check_can_discover_an_unsaved_default_directory(self):
        from peach import downloads_qbittorrent
        self.app.state.push_discovery.declared_roots = {"local": ("R:\\media",)}
        client = TestClient(self.app, client=("127.0.0.1", 50000), base_url="http://127.0.0.1")
        with mock.patch.object(downloads_qbittorrent, "check", return_value={
                "ok": True, "version": "v5.1.0", "webapi_version": "2.11.3",
                "save_path": "/downloads", "problems": []}):
            response = client.post("/api/configuration/downloads/qbittorrent/check", json={
                "qbittorrent_address": "http://192.0.2.10:8085", "qbittorrent_save_path": "",
                "qbittorrent_media_root": "R:\\media", "qbittorrent_username": "admin",
                "qbittorrent_password": "test-only-password"})
        self.assertEqual(response.status_code, 200, response.text)
        self.assertTrue(response.json()["ok"])
        self.assertEqual(response.json()["save_path"], "/downloads")
        self.assertEqual(self.service.config.qbittorrent_save_path, "")

    def roots(self):
        return {"local": ("R:/media",)}

    def test_qbittorrent_check_without_mapping_scopes_password_to_account(self):
        self.service.save_settings({"qbittorrent_address": "host.invalid"}, self.roots())
        self.service.credentials.save(dl.QBITTORRENT_CREDENTIAL, {"username": "alice", "password": "first"})
        with mock.patch("peach.downloads_qbittorrent.check", return_value={
                "ok": True, "version": "v5.1.0", "save_path": "/downloads"}) as check:
            args = {"qbittorrent_address": "new.invalid", "qbittorrent_username": "alice"}
            report = web_downloads.check_qbittorrent(self.service, args, self.roots())
            self.assertTrue(report["ok"])
            self.assertEqual(report["media_root"], "")
            self.assertEqual(check.call_args.args, ("http://new.invalid", "alice", ""))
            args.update(qbittorrent_address="host.invalid", qbittorrent_username="bob")
            web_downloads.check_qbittorrent(self.service, args, self.roots())
            self.assertEqual(check.call_args.args, ("http://host.invalid", "bob", ""))
            args["qbittorrent_username"] = "alice"
            web_downloads.check_qbittorrent(self.service, args, self.roots())
            self.assertEqual(check.call_args.args, ("http://host.invalid", "alice", "first"))

    def test_forgetting_a_bt_account_preserves_its_mapping_and_other_accounts(self):
        from peach.web_downloads import configure_local_client
        roots = {"local": ("/library",)}
        config = {"address": "one.invalid", "media_root": "/library", "save_path": "/dl"}
        for name in ("alice", "bob"):
            configure_local_client(self.service, roots, "transmission", "save", {**config, "username": name, "password": name})
        configure_local_client(self.service, roots, "transmission", "forget", {**config, "username": "alice"})
        for name, has_password in (("alice", False), ("bob", True)):
            got = configure_local_client(self.service, roots, "transmission", "profile", {**config, "username": name})
            self.assertEqual((got["password_set"], got["media_root"]), (has_password, "/library"))

class ResourceIndexerRoutes(_App):
    URL = "/api/configuration/indexers"

    def setUp(self):
        super().setUp()
        self.local = TestClient(self.app, base_url="http://127.0.0.1", client=("127.0.0.1", 123))

    def test_credentials_are_local_and_origin_guarded(self):
        body = {"indexers": [{"key": "one", "name": "测试源", "url": "http://indexer.test/api",
                              "api_key": "private-test-key", "enabled": True}]}
        self.assertEqual(self.client.post(self.URL, json=body).status_code, 403)
        self.assertEqual(self.local.post(self.URL, json=body,
                                        headers={"origin": "https://other.invalid"}).status_code, 403)
        response = self.local.post(self.URL, json=body)
        self.assertEqual(response.status_code, 200, response.text)
        self.assertNotIn("private-test-key", response.text)
        self.assertTrue(self.local.get(self.URL).json()["indexers"][0]["api_key_set"])
        self.assertEqual(self.client.get(self.URL).status_code, 403)

    def test_search_endpoint_passes_saved_config_and_returns_candidates(self):
        from peach.resource_search import Indexers
        Indexers(self.service.credentials).save({"indexers": [{
            "key": "one", "name": "测试源", "url": "http://indexer.test/api", "enabled": True}]})
        with mock.patch("peach.web_resource_search.direct_search", return_value={
                "items": [], "warnings": ["JavDB：未取得"], "trace": [], "unfetched_sources": ["JavDB"],
                "retry_after": 900.0, "next_sources": [], "reference_only": []}) as direct, \
             mock.patch("peach.web_resource_search._SEARCH.run", return_value={
                "ok": True, "state": "ready", "items": [], "warnings": [], "error": ""}) as search:
            response = self.client.get("/api/resources/search?code=ABC-123&goal=chinese")
        self.assertEqual(response.status_code, 200, response.text)
        # 索引器答复了，整体仍是 ready；没查成的直连来源单独列出，供浏览器添加等来源恢复。
        body = response.json()
        self.assertEqual((body["state"], body["unfetched_sources"], body["retry_after"]), ("ready", ["JavDB"], 900.0))
        args = search.call_args.args
        self.assertEqual((args[0][0]["key"], args[1], args[2].goal), ("one", "ABC-123", "chinese"))
        self.assertEqual(direct.call_args.kwargs["goal"], "chinese")
        self.assertEqual(self.client.get("/api/resources/search?code=ABC-123&min_size=-1").status_code, 400)

    def test_missing_fallback_indexer_keeps_complete_empty_searches_distinct_from_source_failures(self):
        baseline = {"items": [], "warnings": [], "trace": [], "next_sources": [], "reference_only": []}
        with mock.patch("peach.web_resource_search.direct_search",
                        return_value={**baseline, "complete": True}):
            complete = self.client.get("/api/resources/search?code=ABC-123").json()
        self.assertEqual((complete["state"], complete["error"]), ("ready", ""))

        with mock.patch("peach.web_resource_search.direct_search", return_value={
                **baseline, "complete": False, "unfetched_sources": ["sukebei"], "connection_checks": ["sukebei"]}):
            failed = self.client.get("/api/resources/search?code=ABC-123").json()
        self.assertEqual(failed["state"], "unavailable")
        self.assertEqual(failed["error_code"], "labels.resourceSearch.noIndexer")
        self.assertEqual(failed["connection_checks"], ["sukebei"])

    def test_resource_retry_calls_only_the_selected_source(self):
        from peach.resource_search import Indexers
        Indexers(self.service.credentials).save({"indexers": [
            {"key": key, "name": key, "enabled": True, "url": f"http://{key}.test/api"}
            for key in ("one", "two")
        ]})
        baseline = {"items": [], "warnings": [], "state": "ready"}
        endpoint = "/api/resources/search?code=ABC-123&retry_source="
        with mock.patch("peach.web_resource_search.direct_search", return_value=baseline) as direct, \
             mock.patch("peach.web_resource_search._SEARCH.run", return_value=baseline) as indexed:
            self.assertEqual(self.client.get(endpoint + "javdb").status_code, 200)
            self.assertEqual(direct.call_args.kwargs["retry_source"], "javdb")
            indexed.assert_not_called()
            direct.reset_mock()

            self.assertEqual(self.client.get(endpoint + "indexer:two").status_code, 200)
            self.assertEqual([row["key"] for row in indexed.call_args.args[0]], ["two"])
            self.assertTrue(indexed.call_args.kwargs["retry"])
            direct.assert_not_called()
            self.assertEqual(self.client.get(endpoint + "indexer:missing").status_code, 400)

    def test_switching_magnets_searches_every_source_and_drops_skipped_hashes(self):
        from peach.web_resource_search import q_resource_search
        failed, other = "a" * 40, "b" * 40
        hd = {"source": "manko.fun", "resolution": 1080, "info_hash": failed, "name": "ABC-123"}
        fallback = {"source": "sukebei", "resolution": 1080, "info_hash": other, "name": "ABC-123 FHD"}
        with mock.patch("peach.web_resource_search.direct_search", return_value={
                "items": [hd, fallback], "warnings": [], "trace": [], "next_sources": [], "reference_only": []}) as direct, \
             mock.patch("peach.web_resource_search._SEARCH.run", return_value={
                "ok": True, "state": "ready", "items": [], "warnings": [], "error": ""}) as search, \
             mock.patch("peach.web_resource_search.rank_candidates", side_effect=lambda rows, goal, **kwargs: rows):
            result = q_resource_search(self.app.state.web_contract, {"code": "ABC-123", "skip": [failed]})
            self.assertFalse(direct.call_args.kwargs["stop_on_preferred"])
            self.assertIn(failed, search.call_args.args[3])
            self.assertEqual([row["info_hash"] for row in result["items"]], [other])
            q_resource_search(self.app.state.web_contract, {"code": "ABC-123", "skip": "not-a-list"})
            self.assertTrue(direct.call_args.kwargs["stop_on_preferred"])


if __name__ == "__main__":
    unittest.main()
