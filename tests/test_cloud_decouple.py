"""仅本地下载器可提交任务。升级后旧记录保留，停用来源不能重试、轮询或取消。"""
from __future__ import annotations

import importlib
import sys
import tempfile
import unittest
from contextlib import contextmanager
from pathlib import Path
from unittest import mock

from fastapi.testclient import TestClient

from peach import web_resource_search
from peach.user_messages import UserValueError
from peach.downloads import (
    SUBMITTED, DownloadError, RemoteStatus, RUNNING,
)
from peach.api import create_app
from peach.config import PeachSettings
from support.ledger import fresh_ledger
from support.legacy_ledger import LEGACY_TASKS, legacy_cloud_ledger

HASH = "c9e15763f722f23e98a29decdfae341b98d53056"
MAGNET = f"magnet:?xt=urn:btih:{HASH}&dn=ABC-001"
#: RFC 5737 文档网段：夹具里的下载器地址一律用它，不出现私网 IP。
RPC_ADDRESS = "http://192.0.2.10:9091"
QB_ADDRESS = "http://192.0.2.11:8080"

#: 阻断名单：gRPC/protobuf 本体与直连它们的 Peach 云模块。
BLOCKED_MODULES = (
    "grpc", "google", "google.protobuf", "google.protobuf.empty_pb2",
    "peach.downloads_clouddrive", "peach.downloads_clouddrive_pb2", "peach.downloads_channels_cloud",
    "peach.clouddrive_proxy", "peach.storage_external_cache", "peach.file_browser_clouddrive",
    "peach.organize_clouddrive", "peach.organize_cloud_batch", "peach.downloads_pikpak",
    "peach.downloads_pikpak_browser",
)


class _Blocked:
    """哨兵模块：任何属性访问（即真实导入尝试）立刻报错并留下记录。"""

    def __init__(self, name: str):
        object.__setattr__(self, "name", name)
        object.__setattr__(self, "touched", False)

    def __getattr__(self, attr: str):
        object.__setattr__(self, "touched", True)
        raise ImportError(f"cloud dependency is blocked in this test: {self.name}")


@contextmanager
def cloud_imports_blocked():
    """移除云模块缓存并装上哨兵；退出时恢复原状。"""
    saved = {name: sys.modules.get(name) for name in BLOCKED_MODULES}
    sentinels = {}
    for name in BLOCKED_MODULES:
        sys.modules.pop(name, None)
        sentinel = _Blocked(name)
        sys.modules[name] = sentinel
        sentinels[name] = sentinel
    try:
        yield sentinels
    finally:
        for name, module in saved.items():
            if module is None:
                sys.modules.pop(name, None)
            else:
                sys.modules[name] = module


class LocalDownloadApp(unittest.TestCase):
    """使用临时数据库和虚拟下载器启动，无需外部服务。"""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        self.sentinels = self.enterContext(cloud_imports_blocked())
        self.app = create_app(self.new_app_settings(self.make_database()))
        self.service = self.app.state.downloads
        self.app.state.push_discovery.declared_roots = {"local": ("/media",)}
        self.service.landing.declared_roots = {"local": ("/media",)}
        self.local = TestClient(self.app, client=("127.0.0.1", 50000), base_url="http://127.0.0.1",
                                 headers={"X-Token": "admin-secret"})
        self.addCleanup(self.app.state.http_transport.close)

    def assert_cloud_modules_never_loaded(self):
        """哨兵仍在位（真实云模块没被加载），且没有任何属性访问。"""
        for name in ("peach.downloads_clouddrive", "peach.downloads_channels_cloud",
                     "peach.downloads_pikpak", "peach.clouddrive_proxy", "grpc", "google.protobuf"):
            entry = sys.modules.get(name)
            self.assertIs(entry, self.sentinels.get(name, entry), f"{name} was replaced by a real import")
            if isinstance(entry, _Blocked):
                self.assertFalse(entry.touched, f"{name} was actually used")

    def make_database(self) -> Path:
        return fresh_ledger(self.root)

    def new_app_settings(self, database: Path) -> PeachSettings:
        return PeachSettings(
            db_path=database, configured=True, token="admin-secret",
            follow_state_root=self.root / "state", secrets_root=self.root / "secrets")

    def secrets(self) -> dict:
        folder = self.root / "secrets" / "follow"
        return {path.name: path.read_text(encoding="utf-8") for path in folder.glob("*.json")}


class FakeLocalClient:
    """`downloads_rpc` 下载器协议的替身：校验返回版本，提交回进行中。"""

    key = "transmission"
    label = "Transmission"
    cancelled: list[int] = []

    def __init__(self, config):
        self.config = config

    def check(self):
        return "4.0.0", "/downloads"

    def submit(self, magnet, target):
        return RemoteStatus(RUNNING, magnet.info_hash, magnet.name)

    def status(self, task):
        return RemoteStatus(RUNNING)

    def landed(self, task):
        return False

    def cancel(self, task):
        self.cancelled.append(task.id)


class ZeroCloudStartupTests(LocalDownloadApp):
    def test_create_app_starts_without_cloud_dependencies(self):
        self.assertIsNotNone(self.service)
        self.assertTrue(self.service.available)
        self.assert_cloud_modules_never_loaded()
        response = self.local.get("http://127.0.0.1/healthz")
        self.assertEqual(response.status_code, 200)

    def test_local_channel_module_imports_without_grpc(self):
        sys.modules.pop("peach.downloads_channels", None)
        module = importlib.import_module("peach.downloads_channels")
        self.assertTrue(hasattr(module, "LibraryChannels"))
        self.assert_cloud_modules_never_loaded()

    def test_channel_catalog_lists_local_channels_only(self):
        catalog = self.service.channel_snapshot()
        self.assertNotIn("cloud_enabled", catalog)
        self.assertLessEqual({row["kind"] for row in catalog["providers"]}, {"local"})

    def test_cloud_provider_keys_are_refused_without_imports(self):
        for key in ("115", "pikpak", "clouddrive:guangya:x"):
            with self.subTest(key=key), self.assertRaises(DownloadError) as caught:
                self.service.providers(key)
            self.assertEqual(caught.exception.code, "errors.webDownloads.unknownChannel")

    def test_browser_can_access_local_downloads(self):
        jav = self.app.state.jav_browser
        self.assertIs(jav.downloads, self.service)
        self.assertTrue(jav.downloads.available)
        jav.search = mock.Mock(return_value={"items": [{"name": "ABC-001 1080p", "uri": MAGNET}]})
        enabled = self.local.post("/api/configuration/jav-browser", headers={"X-Token": "admin-secret"},
                                  json={"action": "enable"})
        self.assertEqual(enabled.status_code, 200, enabled.text)
        token = enabled.json()["token"]
        response = self.local.get("/api/jav-browser", params={"code": "ABC-001"},
                                  headers={"Authorization": f"Bearer {token}"})
        self.assertEqual(response.status_code, 200, response.text)


class LocalClientConfigTests(LocalDownloadApp):
    """本地 qB/TR/aria2 的校验与保存在零云依赖下照常。"""

    def test_qbittorrent_check_and_save(self):
        report = {"ok": True, "version": "v5.0.1", "webapi_version": "2.11.2", "save_path": "/downloads",
                  "problems": [], "problem_codes": []}
        with mock.patch("peach.downloads_qbittorrent.check", return_value=report):
            checked = self.local.post("/api/configuration/downloads/qbittorrent/check", json={
                "qbittorrent_address": QB_ADDRESS, "qbittorrent_username": "local-user"})
            self.assertEqual(checked.status_code, 200, checked.text)
            self.assertTrue(checked.json()["ok"])
            saved = self.local.post("/api/configuration/downloads/local/qbittorrent/save", json={
                "qbittorrent_address": QB_ADDRESS, "qbittorrent_username": "local-user",
                "qbittorrent_password": "local-pass", "qbittorrent_save_path": "/downloads",
                "qbittorrent_media_root": "/media"})
        self.assertEqual(saved.status_code, 200, saved.text)
        payload = saved.json()
        self.assertEqual(payload["qbittorrent"]["address"], QB_ADDRESS)
        self.assertTrue(payload["qbittorrent"]["password_set"])
        self.assertTrue(payload["qbittorrent_report"]["ok"])
        self.assertIn("download-qbittorrent.json", self.secrets())

    def test_rpc_client_check_and_save(self):
        from peach.downloads_rpc import RPC_PROVIDERS
        with mock.patch.dict(RPC_PROVIDERS, {"transmission": FakeLocalClient}):
            saved = self.local.post("/api/configuration/downloads/local/transmission/save", json={
                "address": RPC_ADDRESS, "password": "rpc-secret", "save_path": "/downloads",
                "media_root": "/media"})
            self.assertEqual(saved.status_code, 200, saved.text)
            self.assertEqual(saved.json()["local_clients"]["transmission"]["address"], RPC_ADDRESS)
            checked = self.local.post("/api/configuration/downloads/local/transmission/check", json={
                "address": RPC_ADDRESS, "password": "rpc-secret"})
        self.assertEqual(checked.status_code, 200, checked.text)
        self.assertEqual((checked.json()["ok"], checked.json()["version"]), (True, "4.0.0"))

    def test_frozen_local_download_is_never_submitted(self):
        """可读的空目录不能接收新任务，验证配置、服务和挂载哨兵的实际连接。"""
        from peach.mount_reachability import MountRoot, MountSentinel, MountFrozenError
        empty = self.root / "offline"
        empty.mkdir()
        monitor = self.app.state.mount_reachability
        monitor.roots = (MountRoot("local", "Local", "/media", empty),)
        monitor.sentinel = MountSentinel([empty])
        channel = dict(key="transmission", target="/downloads", root="/media",
                       source="local", kind="local", configured=True)
        # 提供已配置的本地渠道，确认挂载失效时会在访问实际下载器之前拦截。
        with (
            mock.patch.object(self.service, "channel_snapshot", return_value={"providers": [channel]}),
            mock.patch.object(self.service, "providers") as provider,
        ):
            with self.assertRaises(MountFrozenError):
                self.service.submit(source=MAGNET, provider="transmission")
            provider.assert_not_called()

    def test_magnet_submit_and_listing_via_local_client(self):
        from peach.downloads_rpc import RPC_PROVIDERS
        with mock.patch.dict(RPC_PROVIDERS, {"transmission": FakeLocalClient}):
            saved = self.local.post("/api/configuration/downloads/local/transmission/save", json={
                "address": RPC_ADDRESS, "password": "rpc-secret", "save_path": "/downloads",
                "media_root": "/media"})
            self.assertEqual(saved.status_code, 200, saved.text)
            submitted = self.local.post("/api/downloads", json={
                "magnet": MAGNET, "provider": "transmission", "code": "ABC-001", "title": "legacy local"})
        self.assertEqual(submitted.status_code, 200, submitted.text)
        body = submitted.json()
        self.assertEqual(body["outcome"], "submitted")
        self.assertEqual(body["task"]["provider"], "transmission")
        listed = self.local.get("/api/downloads").json()
        self.assertIn(body["task"]["id"], [row["id"] for row in listed["tasks"]])

    def test_edition_preferences_feed_magnet_search(self):
        saved = self.local.post("/api/configuration/downloads", json={
            "edition_preferences": ["uncensored", "chinese-subtitles"]})
        self.assertEqual(saved.status_code, 200, saved.text)
        self.assertEqual(self.service.config.edition_preferences, ("uncensored", "chinese-subtitles"))
        seen = {}

        def direct_search(_root, _code, **options):
            seen.update(options)
            return {"items": [{"info_hash": HASH, "name": "ABC-001 1080p", "uri": MAGNET,
                               "size": 5 * 1024 ** 3, "resolution": 1080, "source": "fixture",
                               "protocol": "magnet", "seeders": 10, "promo_files": 0,
                               "origins": [], "file_list": [], "file_count": 0}],
                    "warnings": [], "trace": [], "next_sources": [], "reference_only": False,
                    "complete": True, "unfetched_sources": [], "source_failures": [],
                    "connection_checks": []}

        search_mock = mock.Mock()
        search_mock.run.return_value = {"items": [], "state": "unavailable", "ok": False, "warnings": []}
        with mock.patch.object(web_resource_search, "direct_search", direct_search), \
                mock.patch.object(web_resource_search, "Indexers",
                                  mock.Mock(return_value=mock.Mock(load=lambda: []))), \
                mock.patch.object(web_resource_search, "_SEARCH", search_mock):
            result = web_resource_search.auto_resource_search(self.app.state.web_contract, {"code": "ABC-001"})
        self.assertEqual(seen.get("edition_preferences"), ("uncensored", "chinese-subtitles"))
        self.assertEqual(len(result["items"]), 1)


class LegacyLedgerTests(LocalDownloadApp):
    """旧任务不再轮询或展示，原始记录和播放历史需完整保留。"""

    def make_database(self) -> Path:
        return legacy_cloud_ledger(self.root)

    def test_history_stays_readable(self):
        response = self.local.get("/api/downloads", params={"limit": 50})
        self.assertEqual(response.status_code, 200, response.text)
        providers = {row["provider"] for row in response.json()["tasks"]}
        self.assertEqual(providers, {"qbittorrent", "transmission"})
        self.assertEqual(response.json()["total"], 2)
        # 先过滤再分页，分页信息不能暴露已停用渠道的旧任务。
        pages = [self.local.get("/api/downloads", params={"limit": 1, "page": i}).json() for i in (1, 2)]
        self.assertEqual([page["has_more"] for page in pages], [True, False])
        self.assertEqual({page["tasks"][0]["provider"] for page in pages}, providers)
        self.assertIsNone(pages[-1]["next_before_id"])
        cursor = self.local.get("/api/downloads", params={"before_id": pages[0]["next_before_id"]}).json()
        self.assertEqual([item["id"] for item in cursor["tasks"]], [pages[1]["tasks"][0]["id"]])
        # 旧任务仍在数据库中，按其专有番号搜索也不能把它带回页面。
        hidden = self.local.get("/api/downloads", params={"q": "ABC-001"}).json()
        self.assertEqual((hidden["total"], hidden["tasks"]), (0, []))
        with self.service.store.database.read_connection() as connection:
            self.assertEqual(connection.execute("SELECT COUNT(*) FROM download_task").fetchone()[0], len(LEGACY_TASKS))
            row = connection.execute("SELECT play_count,last_played FROM asset WHERE code='ABC-001'").fetchone()
        self.assertEqual(row["play_count"], 2)
        self.assertIsNotNone(row["last_played"])

    def test_restart_schedules_no_legacy_polling(self):
        """保留旧账本行用于恢复，调度器永不访问这些下载来源。"""
        self.assertEqual(self.service.store.due(0.0), [])
        self.assertIsNone(self.service.store.next_due(0.0))

    def test_poll_once_advances_nothing_and_touches_no_provider(self):
        before = {task.id: (task.state, task.next_check_at) for task in self.service.store.recent(50)}

        def no_providers(key):
            raise AssertionError(f"不应为旧渠道构建下载器: {key}")

        self.service.providers = no_providers
        self.assertEqual(self.service.poll_once(), 0)
        after = {task.id: (task.state, task.next_check_at) for task in self.service.store.recent(50)}
        self.assertEqual(before, after)

    def test_legacy_cancel_is_refused_without_mutation(self):
        """即使知道旧任务 ID，也不能通过取消入口改写其状态或删除远端内容。"""
        self.service.providers = mock.Mock(side_effect=AssertionError("不能为旧任务实例化下载器"))
        for task_id, entry in enumerate(LEGACY_TASKS, start=1):
            if entry[1] in {"qbittorrent", "transmission"}:
                continue
            with self.subTest(task_id=task_id):
                before = self.service.store.get(task_id)
                self.assertIsNotNone(before)
                with self.assertRaises(UserValueError):
                    self.service.cancel(task_id)
                self.assertEqual(self.service.store.get(task_id), before)
        self.service.providers.assert_not_called()


class CancelAdoptionTests(unittest.TestCase):
    """没有删种授权，取消任务只停止跟踪。"""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        self.app = create_app(PeachSettings(
            db_path=fresh_ledger(self.root), configured=True, token="",
            follow_state_root=self.root / "state", secrets_root=self.root / "secrets"))
        self.addCleanup(self.app.state.http_transport.close)
        self.service = self.app.state.downloads
        self.remote = mock.Mock()
        self.remote.submit.return_value = RemoteStatus(RUNNING, "remote-1", "adopted")
        self.service.providers = lambda key: self.remote

    def submitted_task(self):
        from peach.downloads import DownloadTask
        return self.service.store.save(DownloadTask(
            id=0, info_hash=HASH, provider="qbittorrent", source_uri=MAGNET, display_name="ABC-001",
            target="/local/downloads", state=SUBMITTED, code="ABC-001"))

    def record(self, task, outcome: str):
        self.service.store.record_submission(task=task, outcome=outcome, now=0.0)

    def test_adopted_remote_task_is_not_cancelled_remotely(self):
        task = self.submitted_task()
        self.record(task, "adopted_remote")
        cancelled = self.service.cancel(task.id)
        self.assertEqual(cancelled.state, "cancelled")
        self.remote.cancel.assert_not_called()

    def test_own_submission_only_stops_tracking(self):
        task = self.submitted_task()
        self.record(task, "submitted")
        cancelled = self.service.cancel(task.id)
        self.assertEqual(cancelled.state, "cancelled")
        self.remote.cancel.assert_not_called()
