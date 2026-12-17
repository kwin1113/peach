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

    def seed_bound(self):
        """一份已有播放进度的资产以及为其做种的任务。"""
        with self.db.write_transaction() as c:
            c.execute("INSERT INTO asset(id,location,path,name,medium,code,play_count,release_date) "
                      "VALUES(1,'local','a.mp4','Alpha.mp4','video','ABC-123',4,'2026-01-01')")
            c.execute("INSERT INTO pt_client_task(id,downloader_id,downloader_generation,info_hash,ownership,"
                      "download_state,seeding_state,observed_at,created_at,updated_at)"
                      " VALUES(1,1,1,?,'peach_managed','completed','seeding',?,?,?)",
                      ('a'*40, STAMP, STAMP, STAMP))
            c.execute("INSERT INTO pt_task_file(client_task_id,file_index,source_rel_path,source_abs_path,"
                      "asset_id,created_at,updated_at) VALUES(1,0,'a.mp4','/data/a.mp4',1,?,?)", (STAMP, STAMP))
            c.executemany("INSERT INTO entity(id,kind,canonical_name,normalized_name,created_at,updated_at)"
                          " VALUES(?,'performer',?,?,?,?)",
                          [(i, name, name.lower(), STAMP, STAMP) for i, name in [(1, 'Alice'), (2, 'Bob')]])
            c.execute("INSERT INTO asset_entity(asset_id,entity_id,role,source) VALUES(1,1,'performer','local')")

    def test_two_catalog_sessions(self):
        """隐藏前预热两份缓存，另一端的聚合和 FTS 必须同步更新。"""
        from peach import pt_ingest, web_catalog, web_entity
        from peach.web_state import WebContract

        self.seed_bound()
        sessions = [WebContract(self.db.db_path, self.base) for _ in range(2)]
        for web in sessions:
            self.addCleanup(web.stop_background_jobs)

        def check(expected):
            """从不同视图读取同一可见集合。"""
            for web in sessions:
                for args in [{}, {'q': 'Alpha'}, {'summary_only': '1'}]:
                    self.assertEqual(web_catalog.q_items(web, args)['total'], expected)
                self.assertEqual(len(web_catalog._catalog_group_rows(web)), expected)
                self.assertEqual(len(web_entity.q_entity_latest(web, {'ids': '1'})['items']), expected)
        check(1)
        self.assertTrue(pt_ingest.set_visibility(sessions[0].database, 1, True))
        check(0)
        before = sessions[1].ledger_revision(('pt_asset_visibility',))
        self.assertFalse(pt_ingest.set_visibility(sessions[1].database, 1, True))
        self.assertEqual(before, sessions[1].ledger_revision(('pt_asset_visibility',)))
        self.assertTrue(pt_ingest.set_visibility(sessions[1].database, 1, False))
        check(1)
        with self.db.read_connection() as c:
            self.assertEqual(tuple(c.execute("SELECT play_count,disposal FROM asset").fetchone()), (4, None))

    def test_rehome_and_revert_hidden(self):
        """两端已有隐藏理由时保留目标标记，回退恢复原血缘和两个标记。"""
        from peach import record_rehome
        self.seed_bound()
        with self.db.write_transaction() as c:
            c.execute("UPDATE asset SET disposal='vanished'")
            c.execute("INSERT INTO asset(id,location,path,name,medium) VALUES(2,'local','b.mp4','b.mp4','video')")
            c.executemany("INSERT INTO pt_asset_visibility VALUES(?,?,?)", [(1,'a',STAMP), (2,'b',STAMP)])
            rid = record_rehome.move(c, 1, 2, source='manual', rule='manual')
            self.assertEqual(c.execute('SELECT asset_id FROM pt_task_file').fetchone()[0], 2)
            self.assertEqual(c.execute('SELECT hidden_reason FROM pt_asset_visibility').fetchone()[0], 'b')
            record_rehome.revert_one(c, rid)
            self.assertEqual(c.execute('SELECT asset_id FROM pt_task_file').fetchone()[0], 1)
            self.assertEqual(c.execute('SELECT count(*) FROM pt_asset_visibility').fetchone()[0], 2)
            self.assertEqual(c.execute('PRAGMA foreign_key_check').fetchall(), [])

    def test_conflicting_rules_pause_and_merge_target(self):
        """同站同类规则需要复核，不能在合并后触发双份自动订阅。"""
        from peach import entities
        self.seed_bound()
        with self.db.write_transaction() as c:
            c.execute("INSERT INTO pt_site_connection(id,site_id,kind,name,label,created_at,updated_at)"
                      " VALUES(1,'s','rss','s','s',?,?)", (STAMP, STAMP))
            c.executemany("INSERT INTO pt_subscription_rule(connection_id,entity_id,kind,rule_json,created_at,updated_at)"
                          " VALUES(1,?,'performer','{}',?,?)", [(1,STAMP,STAMP),(2,STAMP,STAMP)])
            c.execute("INSERT INTO pt_target(library_id,code_key,target_state,entity_id,created_at,updated_at)"
                      " VALUES('l','ABC-123','review',1,?,?)", (STAMP, STAMP))
            entities.merge_entity(c, source_id=1, target_id=2, source_name='Alice', alias_source='local')
            self.assertEqual(c.execute('SELECT entity_id FROM pt_target').fetchone()[0], 2)
            self.assertEqual([tuple(row) for row in c.execute('SELECT entity_id,enabled FROM pt_subscription_rule '
                                                             'ORDER BY id')], [(2, 0), (2, 1)])
            self.assertEqual(c.execute('PRAGMA foreign_key_check').fetchall(), [])
