"""S0 网盘解耦：禁用 grpc/protobuf 时的启动、本地下载与旧云任务只读回归（V02）。

单测内用 `sys.modules` 哨兵阻断 `grpc` 与 `google.protobuf`（连同云模块本体），任何意外
导入都会在导入期炸掉；在此基础上验证 `create_app()` 冷启动、本地 qB/TR/aria2 校验保存、
磁力搜索与本地下载提交、旧云任务重启零轮询但历史与播放记录仍可读。
"""
from __future__ import annotations

import importlib
import json
import os
import sys
import tempfile
import unittest
from contextlib import contextmanager
from pathlib import Path
from unittest import mock

from fastapi.testclient import TestClient

from peach import web_resource_search
from peach.downloads import (
    CLOUDDRIVE_CREDENTIAL, PIKPAK_CREDENTIAL, SETTINGS_FILENAME, SUBMITTED, DownloadError, RemoteStatus, RUNNING,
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


def cloud_off_environment(extra: dict | None = None):
    """云下载停用的环境：显式关掉开关，避免宿主机环境干扰。"""
    return mock.patch.dict(os.environ, {"PEACH_ENABLE_CLOUD_DOWNLOADS": "0", **(extra or {})})


class CloudOffApp(unittest.TestCase):
    """云下载停用（开关关闭 + 云依赖阻断）下的应用基类。"""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        self.enterContext(cloud_off_environment())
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


class ZeroCloudStartupTests(CloudOffApp):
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
        self.assertFalse(catalog["cloud_enabled"])
        self.assertLessEqual({row["kind"] for row in catalog["providers"]}, {"local"})

    def test_cloud_provider_keys_are_refused_without_imports(self):
        for key in ("115", "pikpak", "clouddrive:guangya:x"):
            with self.subTest(key=key), self.assertRaises(DownloadError) as caught:
                self.service.providers(key)
            self.assertEqual(caught.exception.code, "errors.cloud.disabled")

    def test_jav_browser_keeps_working_when_cloud_is_off(self):
        jav = self.app.state.jav_browser
        self.assertIs(jav.downloads, self.service)
        self.assertTrue(jav.downloads.available, "cloud off must not flip downloads.available")
        jav.search = mock.Mock(return_value={"items": [{"name": "ABC-001 1080p", "uri": MAGNET}]})
        enabled = self.local.post("/api/configuration/jav-browser", headers={"X-Token": "admin-secret"},
                                  json={"action": "enable"})
        self.assertEqual(enabled.status_code, 200, enabled.text)
        token = enabled.json()["token"]
        response = self.local.get("/api/jav-browser", params={"code": "ABC-001"},
                                  headers={"Authorization": f"Bearer {token}"})
        self.assertEqual(response.status_code, 200, response.text)


class LocalClientConfigTests(CloudOffApp):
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
        # 本地派发只读本地配置。让通用查询直接失败，确保触发的是挂载保护而非云端探测。
        with (
            mock.patch.object(self.service.channel_catalog, "local_snapshot", return_value={"providers": [channel]}),
            mock.patch.object(self.service, "channel_snapshot", side_effect=AssertionError("本地 BT 不应探测云端")),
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

    def test_edition_preferences_survive_cloud_off_and_feed_magnet_search(self):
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


class DisabledCloudRoutesTests(CloudOffApp):
    """具名云路由在停用时的明确回应：不炸、不导入云依赖、走 message_code。"""

    def assert_disabled(self, response, status=503):
        self.assertEqual(response.status_code, status, response.text)
        self.assertEqual(response.json()["message_code"], "errors.cloud.disabled")

    def test_cloud_proxies_are_disabled(self):
        self.assert_disabled(self.local.get("/api/configuration/cloud-proxies"))
        self.assert_disabled(self.local.post("/api/configuration/cloud-proxies", json={}))

    def test_external_cache_is_disabled(self):
        self.assert_disabled(self.local.get("/api/configuration/storage/external-cache"))

    def test_clouddrive_local_probe_is_disabled(self):
        self.assert_disabled(self.local.get("/api/configuration/downloads/clouddrive/local"))

    def test_cloud_check_returns_disabled_report(self):
        response = self.local.get("/api/configuration/downloads/check")
        self.assertEqual(response.status_code, 200, response.text)
        report = response.json()
        self.assertFalse(report["ok"])
        self.assertEqual([row["code"] for row in report["problem_codes"]], ["errors.cloud.disabled"])
        posted = self.local.post("/api/configuration/downloads/check", json={"clouddrive_address": QB_ADDRESS})
        self.assertEqual(posted.status_code, 200, posted.text)
        self.assertFalse(posted.json()["ok"])

    def test_folder_creation_is_disabled(self):
        self.assert_disabled(self.local.post("/api/configuration/downloads/folder", json={"path": "/x"}), status=400)

    def test_pikpak_routes_are_disabled_and_credentials_stay(self):
        self.service.credentials.save(PIKPAK_CREDENTIAL, {"refresh_token": "legacy-rt", "username": "legacy-user"})
        self.assert_disabled(self.local.post("/api/configuration/downloads/pikpak/login", json={}))
        self.assert_disabled(self.local.post("/api/configuration/downloads/pikpak/browser-login"))
        self.assert_disabled(self.local.post("/api/configuration/downloads/pikpak/browser-login/cancel"))
        self.assert_disabled(self.local.post("/api/configuration/downloads/pikpak/logout"))
        status = self.local.get("/api/configuration/downloads/pikpak/browser-login")
        self.assertEqual(status.status_code, 200, status.text)
        payload = status.json()
        self.assertFalse(payload["cloud_enabled"])
        self.assertFalse(payload["pikpak"]["logged_in"])
        self.assertEqual(payload["pikpak"]["username"], "legacy-user")
        self.assertIn("download-pikpak.json", self.secrets(), "old cloud credentials stay for read-only trace")

    def test_clouddrive_webhook_rejects_with_disabled_code(self):
        response = self.local.post("/api/inbox/clouddrive", json={"path": "/115/legacy"})
        self.assertEqual(response.status_code, 404, response.text)
        self.assertEqual(response.json()["message_code"], "errors.cloud.disabled")

    def test_mount_dependencies_skip_clouddrive(self):
        from peach import media_configuration
        rows = media_configuration.mount_dependencies(system="darwin")
        self.assertTrue(rows)
        self.assertNotIn("CloudDrive", [row["name"] for row in rows])

    def test_legacy_save_freezes_cloud_config_but_keeps_common_preferences(self):
        settings = self.root / "state" / SETTINGS_FILENAME
        settings.parent.mkdir(parents=True, exist_ok=True)
        settings.write_text(json.dumps({
            "clouddrive_address": "http://192.0.2.20:19798", "targets": {"115": "/115/legacy"},
            "wait_hours": 48, "edition_preferences": ["censored"]}), encoding="utf-8")
        self.service.config = self.service.settings.load()
        self.service.credentials.save(CLOUDDRIVE_CREDENTIAL, {"token": "legacy-token"})
        response = self.local.post("/api/configuration/downloads", json={
            "clouddrive_address": "http://192.0.2.21:19798", "token": "new-token",
            "edition_preferences": ["uncensored"]})
        self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual(self.service.config.clouddrive_address, "http://192.0.2.20:19798")
        self.assertEqual(self.service.config.targets, {"115": "/115/legacy"})
        self.assertEqual(self.service.config.edition_preferences, ("uncensored",))
        stored = self.secrets()["download-clouddrive2.json"]
        self.assertNotIn("new-token", stored, "cloud-off save must not touch cloud credentials")
        self.assertIn("legacy-token", stored)


class LegacyLedgerTests(CloudOffApp):
    """V02：旧云任务重启零轮询，历史与播放记录仍可读。"""

    def make_database(self) -> Path:
        return legacy_cloud_ledger(self.root)

    def test_history_stays_readable(self):
        response = self.local.get("/api/downloads", params={"limit": 50})
        self.assertEqual(response.status_code, 200, response.text)
        providers = {row["provider"] for row in response.json()["tasks"]}
        self.assertTrue({"115", "pikpak", "qbittorrent", "transmission"} <= providers)
        with self.service.store.database.read_connection() as connection:
            row = connection.execute("SELECT play_count,last_played FROM asset WHERE code='ABC-001'").fetchone()
        self.assertEqual(row["play_count"], 2)
        self.assertIsNotNone(row["last_played"])

    def test_restart_schedules_no_cloud_polling(self):
        cloud_providers = {entry[1] for entry in LEGACY_TASKS
                           if entry[1] not in {"qbittorrent", "transmission"}}
        due_with_cloud = self.service.store.due(0.0, cloud=True)
        self.assertTrue(any(task.provider in cloud_providers for task in due_with_cloud),
                        "fixture must contain tracked cloud tasks that legacy rules would poll")
        scheduled = self.service.store.due(0.0, cloud=False)
        self.assertEqual([task for task in scheduled if task.provider in cloud_providers], [])
        self.assertIsNone(self.service.store.next_due(0.0, cloud=False))

    def test_poll_once_advances_nothing_and_touches_no_provider(self):
        before = {task.id: (task.state, task.next_check_at) for task in self.service.store.recent(50)}

        def no_providers(key):
            raise AssertionError(f"provider construction attempted while cloud is off: {key}")

        self.service.providers = no_providers
        self.assertEqual(self.service.poll_once(), 0)
        after = {task.id: (task.state, task.next_check_at) for task in self.service.store.recent(50)}
        self.assertEqual(before, after)

    def test_cancel_marks_local_state_without_remote_removal(self):
        adopted_remote_id = next(index for index, entry in enumerate(LEGACY_TASKS, start=1)
                                 if entry[4] == "adopted_remote")
        submitted_cloud_id = next(index for index, entry in enumerate(LEGACY_TASKS, start=1)
                                  if entry[1] == "pikpak")
        for task_id in (adopted_remote_id, submitted_cloud_id):
            cancelled = self.service.cancel(task_id)
            self.assertEqual(cancelled.state, "cancelled")
            self.assertIsNone(self.service.store.get(task_id).next_check_at)


class CancelAdoptionTests(unittest.TestCase):
    """接管任务（adopted_remote）取消时不向远端删种；云开关不影响这一保护。"""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        self.enterContext(mock.patch.dict(os.environ, {"PEACH_ENABLE_CLOUD_DOWNLOADS": "1"}))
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
            id=0, info_hash=HASH, provider="115", source_uri=MAGNET, display_name="ABC-001",
            target="/115/legacy", state=SUBMITTED, code="ABC-001"))

    def record(self, task, outcome: str):
        self.service.store.record_submission(task=task, outcome=outcome, now=0.0)

    def test_adopted_remote_task_is_not_cancelled_remotely(self):
        task = self.submitted_task()
        self.record(task, "adopted_remote")
        cancelled = self.service.cancel(task.id)
        self.assertEqual(cancelled.state, "cancelled")
        self.remote.cancel.assert_not_called()

    def test_own_submission_still_cancels_remotely(self):
        task = self.submitted_task()
        self.record(task, "submitted")
        cancelled = self.service.cancel(task.id)
        self.assertEqual(cancelled.state, "cancelled")
        self.remote.cancel.assert_called_once()


class SwitchDefaultTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()

    def test_explicit_environment_value_wins(self):
        from peach.downloads import cloud_downloads_enabled
        cases = {"1": True, "true": True, "0": False, "false": False, "": False, "off": False}
        for value, expected in cases.items():
            with self.subTest(value=value), mock.patch.dict(os.environ, {"PEACH_ENABLE_CLOUD_DOWNLOADS": value}):
                self.assertEqual(cloud_downloads_enabled(), expected)

    def test_docker_distribution_defaults_off(self):
        from peach.downloads import cloud_downloads_enabled
        with mock.patch.dict(os.environ, {"PEACH_DISTRIBUTION": "docker", "PEACH_ENABLE_CLOUD_DOWNLOADS": ""}):
            self.assertFalse(cloud_downloads_enabled())
        with mock.patch.dict(os.environ, {"PEACH_DISTRIBUTION": "docker", "PEACH_ENABLE_CLOUD_DOWNLOADS": "1"}):
            self.assertTrue(cloud_downloads_enabled())

    def test_desktop_and_source_runs_keep_legacy_default(self):
        from peach.downloads import cloud_downloads_enabled
        environment = dict(os.environ)
        environment.pop("PEACH_ENABLE_CLOUD_DOWNLOADS", None)
        environment.pop("PEACH_DISTRIBUTION", None)
        with mock.patch.dict(os.environ, environment, clear=True):
            self.assertTrue(cloud_downloads_enabled())

    def test_docker_default_starts_without_cloud_dependencies(self):
        environment = mock.patch.dict(os.environ, {"PEACH_DISTRIBUTION": "docker"})
        with environment:
            os.environ.pop("PEACH_ENABLE_CLOUD_DOWNLOADS", None)
            with cloud_imports_blocked() as sentinels:
                app = create_app(PeachSettings(
                    db_path=fresh_ledger(self.root), configured=True, token="",
                    follow_state_root=self.root / "state", secrets_root=self.root / "secrets"))
                self.addCleanup(app.state.http_transport.close)
                self.assertIs(sys.modules.get("peach.downloads_clouddrive"), sentinels["peach.downloads_clouddrive"])
                with self.assertRaises(DownloadError) as caught:
                    app.state.downloads.providers("115")
                self.assertEqual(caught.exception.code, "errors.cloud.disabled")
                self.assertFalse(any(entry.touched for entry in sentinels.values()))

    def test_mount_dependencies_advertise_clouddrive_when_enabled(self):
        from peach import media_configuration
        with mock.patch.dict(os.environ, {"PEACH_ENABLE_CLOUD_DOWNLOADS": "1"}), \
                mock.patch("peach.media_configuration._windows_installed_names", return_value=[]), \
                mock.patch("peach.media_configuration.shutil.which", return_value=None):
            rows = media_configuration.mount_dependencies(system="win32")
        self.assertEqual([row["name"] for row in rows], ["CloudDrive", "WinFsp"])


if __name__ == "__main__":
    unittest.main()
