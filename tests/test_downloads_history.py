"""已移除的下载器仅供历史查询，不得重新投递到本地下载器。"""
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock

from peach import downloads as dl, web_downloads
from peach.follow_secrets import CredentialStore
from peach.repository import LedgerDatabase
from support.ledger import fresh_ledger


class LocalDownloadsTests(unittest.TestCase):
    """旧版配置和待处理任务升级后的隔离行为。"""

    def setUp(self):
        """在临时库中构造混合配置，不连接实际下载器。"""
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name)
        self.file = root / dl.SETTINGS_FILENAME
        self.file.write_text(json.dumps({"clouddrive_address": "retired", "targets": {"115": "/old"},
                                         "pikpak_root": "P:", "wait_hours": 12}), encoding="utf-8")
        self.provider = Mock(side_effect=AssertionError("历史任务不能访问下载器"))
        self.service = dl.DownloadService(database=LedgerDatabase(fresh_ledger(root)), state_root=root,
                                          credentials=CredentialStore(root / "secret"),
                                          providers=self.provider, landing=dl.Landing(None))

    def test_old_settings_do_not_reappear_or_create_a_channel(self):
        """加载时不改写原文件，保存时只写本地字段。"""
        self.assertEqual(self.service.config.payload(), {"wait_hours": 12})
        self.assertIn("retired", self.file.read_text(encoding="utf-8"))
        payload = web_downloads.save_settings(self.service, {"wait_hours": 24}, {})
        self.assertEqual(json.loads(self.file.read_text(encoding="utf-8")), {"wait_hours": 24})
        self.assertFalse(any(row["configured"] for row in payload["providers"]))

    def test_old_credentials_stay_private_and_separate_from_local_profiles(self):
        """旧凭据不在设置响应中出现，保存偏好也不清除已有下载器凭据。"""
        secrets = self.service.credentials
        secrets.save("download-pikpak", {"username": "retired-user", "refresh_token": "secret-only"})
        secrets.save("download-transmission", {"username": "local-user", "password": "local-secret",
                                                "address": "http://127.0.0.1", "save_path": "/complete",
                                                "media_root": "/media"})
        payload = web_downloads.save_settings(
            self.service, {"wait_hours": 36, "edition_preferences": ["uncensored-crack"]}, {"local": ("/media",)})
        self.assertNotIn("retired-user", json.dumps(payload))
        self.assertNotIn("secret-only", json.dumps(payload))
        self.assertNotIn("local-secret", json.dumps(payload))
        self.assertEqual(payload["local_clients"]["transmission"]["username"], "local-user")
        self.assertEqual(secrets.load("download-pikpak").values["refresh_token"], "secret-only")
        with self.assertRaises(ValueError):
            web_downloads.configure_local_client(self.service, {}, "pikpak", "profile", {})

    def test_history_is_read_only_even_on_direct_calls(self):
        """调度、手动操作和同哈希重提均不能接管旧记录。"""
        # 即使存在可写的本地下载器，同哈希提交也不能复用历史记录。
        self.service.channel_catalog = lambda: {"providers": [
            {"key": "qbittorrent", "kind": "local", "configured": True, "target": "/local"}]}
        store = self.service.store
        for i, provider in enumerate(("115", "pikpak", "clouddrive:old", "unknown"), start=1):
            with self.subTest(provider=provider):
                info_hash = f"{i:040x}"
                task = store.save(dl.DownloadTask(id=None, info_hash=info_hash, provider=provider,
                    source_uri=info_hash, display_name="old", target="/old", state=dl.SUBMIT_PENDING))
                self.assertEqual(store.due(0), [])
                self.assertIsNone(store.next_due(0))
                self.assertFalse(task.payload()["cancellable"])
                with self.assertRaises(ValueError):
                    self.service.cancel(task.id)
                self.service.advance(task)
                self.assertEqual(store.get(task.id), task)
                task.state = dl.FAILED
                store.save(task)
                self.assertFalse(task.payload()["resubmittable"])
                with self.assertRaises(ValueError):
                    self.service.submit(source=info_hash, provider="qbittorrent", target="/local")
                task.state, task.postprocess_state = dl.INGESTED, dl.POSTPROCESS_FAILED
                store.save(task)
                self.assertFalse(task.payload()["postprocess_retryable"])
                with self.assertRaises(ValueError):
                    self.service.retry_postprocess(task.id)
                task.postprocess_state = dl.POSTPROCESS_PENDING
                store.save(task)
                self.assertFalse(task.payload()["postprocess_active"])
                store.postprocess(task.id, dl.POSTPROCESS_RUNNING)
                self.assertEqual(store.get(task.id).postprocess_state, dl.POSTPROCESS_PENDING)
        # 原始行仍在库内，但不占用列表、搜索与游标分页名额。
        with store.database.read_connection() as connection:
            self.assertEqual(connection.execute("SELECT count(*) FROM download_task").fetchone()[0], 4)
        self.assertEqual(store.count(), 0)
        self.assertEqual(store.count("old"), 0)
        self.assertEqual(store.page(2, before_id=5), [])
        self.assertEqual(store.page(2, q="old"), [])
        self.assertEqual(store.pending_postprocess(), [])
        self.assertEqual(self.service.poll_once(), 0)
        self.assertIsNone(store.next_due(0))
        self.provider.assert_not_called()
