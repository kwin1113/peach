"""P06 真实迁移库、临时挂载、下载器快照与双会话行为回归。"""
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace

from support.ledger import fresh_ledger
from peach import media_identity, media_libraries, platform, pt_staging
from peach.media import FilesystemBackend
from peach.mount_reachability import MountReachability
from peach.repository import LedgerDatabase
from peach.settings_file import PeachConfig

STAMP = '2026-01-01T00:00:00.000Z'


class StagingTests(unittest.TestCase):
    """只读播放根与可扫描根严格隔离。"""

    def setUp(self):
        """每例独占临时账本与已配置的目标库。"""
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.addCleanup(pt_staging.REGISTRY.clear)
        self.base = Path(tmp.name).resolve()
        self.db = LedgerDatabase(fresh_ledger(self.base))
        self.root = self.base / 'complete'
        self.root.mkdir()
        self.config = PeachConfig(self.base, self.base / 'cfg', present=True,
                                  locations={'local': (r'L:\Library',)},
                                  mounts={'local': (str(self.base / 'library'),)})
        self.library, self.stored = media_identity.catalog(self.config)
        self.monitor = MountReachability([])
        with self.db.write_transaction() as c:
            c.execute("INSERT INTO pt_downloader(id,name,label,driver,endpoint,created_at,updated_at)"
                      " VALUES(1,'d','d','qbittorrent','unused',?,?)", (STAMP, STAMP))
            c.execute("INSERT INTO pt_path_mapping(id,downloader_id,version,remote_root,source_root_id,"
                      "library_root_id,mode,created_at,updated_at) VALUES(1,1,1,'/data','s',?,'index_in_place',?,?)",
                      (next(iter(self.stored)), STAMP, STAMP))

    def refresh(self, root=None):
        """模拟保存映射后的同步刷新。"""
        pt_staging.REGISTRY.refresh(self.db, config=self.config, sources={'s': root or self.root},
                                    monitor=self.monitor)

    def test_live_playback_and_library(self):
        """后端先启动，映射后立即可播且不改普通扫描根。"""
        backend = FilesystemBackend([], self.base)
        self.assertEqual(backend.allowed_roots, ())
        self.refresh()
        movie = self.root / 'A.mp4'
        movie.write_bytes(b'video')
        declared = platform.staging_ledger_path(movie)
        self.assertEqual(platform.translate_ledger_path(declared), movie)
        self.assertEqual(backend.file_for(SimpleNamespace(id=1, path=declared)), movie)
        self.assertEqual(media_identity.ownership(self.config, declared)['library_id'], next(iter(self.library)))
        self.assertNotIn('pt_staging', self.config.locations)
        self.assertEqual(self.monitor.roots[0].path, self.root)
        self.monitor.require_mount_writable(movie)
        with self.db.write_transaction() as c:
            c.execute("INSERT INTO asset(location,path) VALUES('pt_staging',?)", (declared,))
            for key, expected in [(next(iter(self.library)), 1), ('unknown', 0)]:
                clause, params = media_libraries.predicate(self.config, key)
                self.assertEqual(c.execute('SELECT count(*) FROM asset a WHERE ' + clause, params).fetchone()[0], expected)
        pt_staging.REGISTRY.clear()
        self.assertEqual(backend.allowed_roots, ())

    def test_bad_refresh_keeps_snapshot(self):
        """拒绝嵌套与越界，失败后完整保留旧快照。"""
        self.refresh()
        for root in [self.base, self.base / 'library' / 'a']:
            with self.assertRaises(ValueError):
                self.refresh(root)
            self.assertEqual(pt_staging.REGISTRY.source_root('s'), self.root)
        link = self.root / 'bad'
        link.symlink_to(self.base)
        with self.assertRaises(ValueError):
            platform.staging_ledger_path(link / 'bad.mp4')
