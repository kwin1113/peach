"""本地媒体库下载渠道只读取受支持的客户端凭据。"""
from types import SimpleNamespace
import unittest
from unittest.mock import Mock

from peach.downloads_channels import LibraryChannels


class LibraryChannelTests(unittest.TestCase):
    def setUp(self):
        """用本机配置快照构造渠道，无需访问下载器。"""
        self.names = {}
        self.credentials = Mock()
        self.service = SimpleNamespace(credentials=self.credentials, landing=SimpleNamespace())
        self.catalog = LibraryChannels(self.service, lambda: self.names)

    def test_qbittorrent_channel_uses_the_declared_local_root_and_save_path(self):
        from peach.downloads import DownloadConfig
        self.service.config = DownloadConfig(
            qbittorrent_address="http://192.0.2.10:8085",
            qbittorrent_save_path="/vol1/media/Peach",
            qbittorrent_media_root="R:\\media")
        self.service.landing.declared_roots = {"local": ("R:\\media",)}
        self.names["R:\\media"] = "本地库"

        def load(provider):
            if provider == "download-qbittorrent":
                return SimpleNamespace(values={"username": "admin", "password": "test-only"})
            self.assertIn(provider, {"download-transmission", "download-aria2"})
            return None

        self.credentials.load.side_effect = load
        result = self.catalog()
        channel = next(row for row in result["providers"] if row["key"] == "qbittorrent")
        self.assertEqual((channel["kind"], channel["local_root"], channel["root"], channel["target"]),
                         ("local", "/vol1/media/Peach", "R:\\media",
                          "/vol1/media/Peach"))
        self.assertEqual(channel["label"], "本地库 · qBittorrent")
