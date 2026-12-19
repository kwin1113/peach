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

    def test_home_default_filter_includes_local_staging(self):
        """首页的本地范围应包含暂存视频，云盘筛选无权夹带本地内容。"""
        from peach import web_catalog, pt_ingest
        from peach.web_state import WebContract

        self.refresh()
        name = pt_staging.REGISTRY.roots()[0].declared + r'\ABC-125.mp4'
        with self.db.write_transaction() as c:
            c.execute("INSERT INTO asset(id,location,path,name,medium,code) "
                      "VALUES(1,'pt_staging',?,'ABC-125.mp4','video','ABC-125')", (name,))
        web = WebContract(self.db.db_path, self.base)
        self.addCleanup(web.stop_background_jobs)
        for selected, count in [('local,115', 1), ('local', 1), ('115', 0)]:
            self.assertEqual(web_catalog.q_items(web, {'loc': selected})['total'], count)
        pt_ingest.set_visibility(self.db, 1, True)
        self.assertEqual(web_catalog.q_items(web, {'loc': 'local,115'})['total'], 0)
        pt_ingest.set_visibility(self.db, 1, False)
        self.assertEqual(web_catalog.q_items(web, {'loc': 'local,115'})['total'], 1)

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

    def make_worker(self, names=None):
        """用真实写事务创建 T3 文件血缘，只替换下载器的网络传输。"""
        import json
        from peach.pt_clients import FileEntry, TorrentSnapshot, TrackerSummary
        from peach.pt_reconciler import Reconciler
        from peach.pt_types import DownloadState, SeedingState, TrackerState
        self.refresh()
        self.callbacks = []
        self.clock = 0
        self.remote = FakeDownloader(self.db)
        names = names or ['Pack/ABC-123-CD1.mp4', 'Pack/ABC-123-CD2.mp4', 'Pack/ABC-123-CD1.chs.srt',
                          'Pack/ABC-123-sample.mp4', 'Pack/README.txt']
        entries = tuple(FileEntry(i, name, 4, 4, True) for i, name in enumerate(names))
        self.snapshot = TorrentSnapshot('b'*40, 1, DownloadState.COMPLETED, SeedingState.SEEDING, STAMP,
                                        added_at=STAMP, save_root='/data', files=entries, trackers=(
                                            TrackerSummary('https://tracker.test/passkey/secret', TrackerState.WORKING),))
        self.remote.snapshot = self.snapshot
        sizes = {}
        with self.db.write_transaction() as c:
            c.execute("INSERT INTO pt_client_task(id,downloader_id,downloader_generation,info_hash,ownership,"
                      "download_state,seeding_state,observed_at,created_at,updated_at)"
                      " VALUES(5,1,1,?,'peach_managed','downloading','not_ready',?,?,?)",
                      (self.snapshot.info_hash, STAMP, STAMP, STAMP))
            c.execute("INSERT INTO pt_target(id,library_id,code_key,target_state,created_at,updated_at)"
                      " VALUES(1,?,'ABC-123','reserved',?,?)", (next(iter(self.library)), STAMP, STAMP))
            for i, name in enumerate(names):
                native = self.root / name
                native.parent.mkdir(exist_ok=True)
                native.write_bytes(b'file')
                sizes[str(i)] = 4
                c.execute("INSERT INTO pt_task_file(client_task_id,file_index,source_rel_path,source_abs_path,"
                          "created_at,updated_at) VALUES(5,?,?,?,?,?)", (i, name, str(native), STAMP, STAMP))
            c.execute("INSERT INTO pt_download_intent(target_id,downloader_id,downloader_generation,mapping_id,"
                      "submission_state,strategy,manifest_json,budget_json,client_task_id,created_at,updated_at)"
                      " VALUES(1,1,1,1,'submitted','index_in_place',NULL,?,5,?,?)",
                      (json.dumps({'task_added_at': STAMP, 'file_sizes': sizes,
                                   'remote_indices': {str(i): i for i in range(len(names))}}), STAMP, STAMP))
        return Reconciler(self.db, lambda _: self.remote, on_ingested=self.callbacks.append, clock=lambda: self.clock)

    def test_slow_bulk_poll_publishes_fresh_tasks_with_one_commit(self):
        """模拟 55 个活跃任务和耗时超过旧有效期的首轮；下轮只需一份轻量列表。"""
        from dataclasses import replace
        from unittest.mock import patch
        from peach.pt_types import DownloadState, SeedingState
        worker = self.make_worker()
        with self.db.write_transaction() as c:
            c.executemany("INSERT INTO pt_client_task(id,downloader_id,downloader_generation,info_hash,ownership,"
                          "download_state,seeding_state,observed_at,created_at,updated_at)"
                          " VALUES(?,1,1,?,'adopted_observe','pending','not_ready',?,?,?)",
                          [(i, f'{i:040x}', STAMP, STAMP, STAMP) for i in range(6, 60)])
        hashes = [self.snapshot.info_hash] + [f'{i:040x}' for i in range(6, 60)]
        items = {h: replace(self.snapshot, info_hash=h, download_state=DownloadState.PENDING,
                            seeding_state=SeedingState.NOT_READY) for h in hashes}

        def slow_detail(info_hash):
            """每项延迟一秒，通过虚拟时钟推进，不占用真实时间。"""
            self.assertFalse(self.db.write_lock.locked())
            self.clock += 1
            return items[info_hash]

        self.remote.inspect = slow_detail
        self.remote.list_torrents = lambda subset: [replace(v, files=(), trackers=()) for v in items.values()]
        with patch.object(self.db, 'write_transaction', wraps=self.db.write_transaction) as writes:
            worker.tick()
            self.assertTrue(all(not worker.status(i)['stale'] for i in range(5, 60)))
            self.assertEqual(writes.call_count, 1)
            self.clock += 15
            # 心跳不查文件清单，批次内不能重复建连逐条提交。
            with patch.object(self.db, 'read_connection', wraps=self.db.read_connection) as reads:
                worker.tick()
                self.assertLessEqual(reads.call_count, 2)
            self.assertEqual(writes.call_count, 2)
        self.assertEqual(self.clock, 70)
        self.clock += 31
        self.assertTrue(worker.status(5)['stale'])
        self.assertTrue(worker.status(5)['syncing'])
        self.clock += 180
        self.assertFalse(worker.status(5)['syncing'])

    def test_revision_change_during_poll_invalidates_old_controls(self):
        """模拟用户在详情回读期间暂停下载，旧快照不得覆盖新状态或继续授权。"""
        worker = self.make_worker()
        worker.tick()
        self.assertFalse(worker.status(5)['stale'])

        def changed(info_hash):
            """模拟先完成的控制请求写回暂停结果。"""
            with self.db.write_transaction() as c:
                c.execute("UPDATE pt_client_task SET download_state='paused',revision=revision+1 WHERE id=5")
            return self.snapshot

        self.remote.inspect = changed
        worker.tick(force=True)
        with self.db.read_connection() as c:
            self.assertEqual(c.execute("SELECT download_state FROM pt_client_task WHERE id=5").fetchone()[0], 'paused')
        self.assertTrue(worker.status(5)['stale'])
        self.assertTrue(worker.status(5)['syncing'])
        self.assertEqual(self.callbacks, [])

    def test_rolled_back_heartbeat_never_publishes_or_ingests(self):
        """提交前失败必须回滚，下一轮成功才开始文件稳定性计时。"""
        from contextlib import contextmanager
        from unittest.mock import patch
        worker = self.make_worker()
        write = self.db.write_transaction

        @contextmanager
        def rollback(**options):
            """模拟底层写入在提交前失败。"""
            with write(**options) as con:
                yield con
                raise OSError('failed to commit')

        with patch.object(self.db, 'write_transaction', rollback):
            worker.tick()
        self.assertTrue(worker.status(5)['stale'])
        self.assertNotIn('progress', worker.status(5))
        with self.db.read_connection() as c:
            self.assertEqual(c.execute("SELECT observed_at FROM pt_client_task WHERE id=5").fetchone()[0], STAMP)
        self.clock = 61
        worker.tick()
        self.assertFalse(worker.status(5)['stale'])
        self.assertFalse(self.callbacks)

    def test_stable_multipart_ingest_and_trackers(self):
        """至少两轮核验，每卷一条，字幕和样片不生成资产，重复轮询无媒体通知。"""
        worker = self.make_worker()
        commits = []
        self.db.after_commit = lambda: commits.append(True)
        worker.tick()
        self.clock = 4
        worker.tick()
        self.assertEqual(self.callbacks, [])
        self.clock = 5
        worker.tick()
        self.assertEqual(len(self.callbacks), 2)
        self.clock = 306
        worker.tick()
        self.assertEqual(len(commits), 1)
        self.assertEqual(len(self.callbacks), 2)
        with self.db.read_connection() as c:
            assets = list(c.execute("SELECT id,location,path,name,medium FROM asset ORDER BY id"))
            self.assertEqual(len(assets), 2)
            for aid, loc, path, name, medium in assets:
                self.assertEqual((loc, medium), ('pt_staging', 'video'))
                self.assertEqual(platform.translate_ledger_path(path), self.root / 'Pack' / name)
                self.assertIn(aid, self.callbacks)
            sub = c.execute("SELECT asset_id,location FROM asset_subtitle").fetchone()
            self.assertEqual(tuple(sub), (assets[0][0], 'pt_staging'))
            self.assertEqual(c.execute("SELECT count(*) FROM pt_task_file WHERE is_main").fetchone()[0], 2)
            self.assertEqual(c.execute("SELECT target_state FROM pt_target").fetchone()[0], 'satisfied')
            trackers = c.execute("SELECT trackers_json FROM pt_client_task").fetchone()[0]
            self.assertNotIn('secret', trackers)
            self.assertIn('tracker.test', trackers)
            self.assertEqual(c.execute('PRAGMA foreign_key_check').fetchall(), [])

    def test_another_generation_is_not_automatically_adopted(self):
        """同哈希但添加时间变化，立刻降级而不沿用控制授权。"""
        from dataclasses import replace
        worker = self.make_worker()
        self.remote.snapshot = replace(self.snapshot, added_at='2026-01-02T00:00:00.000Z')
        worker.tick()
        with self.db.read_connection() as c:
            self.assertEqual(c.execute('SELECT ownership FROM pt_client_task').fetchone()[0], 'adopted_observe')
        self.assertFalse(self.callbacks)

    def test_quality_gap_held(self):
        """质量和中字后缀不能掩盖缺卷。"""
        worker = self.make_worker(['ABC-123-CD1-C.mp4', 'ABC-123-CD3-C.mp4'])
        worker.tick()
        self.clock = 306
        worker.tick()
        self.assertFalse(self.callbacks)
        with self.db.read_connection() as con:
            self.assertEqual(con.execute("SELECT target_state FROM pt_target").fetchone()[0], 'review')

    def test_ambiguous_or_non_contiguous_movies_held(self):
        """分卷不连续，禁止最大文件法误判。"""
        worker = self.make_worker(['ABC-123-CD1.mkv', 'ABC-123-CD3.mkv'])
        worker.tick()
        self.clock = 306
        worker.tick()
        self.assertEqual(self.callbacks, [])
        with self.db.read_connection() as c:
            self.assertEqual(c.execute("SELECT target_state FROM pt_target").fetchone()[0], 'review')

    def test_omitted_padding_does_not_consume_next_video_index(self):
        """客户端省略填充项后，对照表中的下载器索引与种子索引不再相同。"""
        import json
        worker = self.make_worker(['ABC-123.mp4'])
        with self.db.write_transaction() as c:
            c.execute("UPDATE pt_task_file SET file_index=1")
            c.execute("INSERT INTO pt_task_file(client_task_id,file_index,source_rel_path,source_abs_path,"
                      "is_padding,created_at,updated_at) VALUES(5,0,'pad','/data/pad',1,?,?)", (STAMP, STAMP))
            c.execute('UPDATE pt_download_intent SET budget_json=?',
                      (json.dumps({'file_sizes': {'0': 8, '1': 4}, 'remote_indices': {'1': 0}}),))
        worker.tick()
        self.clock = 6
        worker.tick()
        self.assertEqual(len(self.callbacks), 1)

    def test_manifest_mismatch_demotes_and_never_indexes(self):
        """同一哈希的回读长度与 T3 不一致，拒绝沿用管理权限。"""
        from dataclasses import replace
        worker = self.make_worker(['ABC-123.mp4'])
        self.remote.snapshot = replace(self.snapshot, files=(replace(self.snapshot.files[0], size=10),))
        worker.tick()
        with self.db.read_connection() as c:
            self.assertEqual(c.execute('SELECT ownership FROM pt_client_task').fetchone()[0], 'adopted_observe')
        self.assertFalse(self.callbacks)

    def test_local_rename_cannot_rebind_tracked_asset(self):
        """即使原件暂时消失，普通扫描也不得抢占 PT 血缘。"""
        from peach.file_identity import FileIdentityIndex
        self.seed_bound()
        path = self.root / 'other.mp4'
        path.write_bytes(b'test')
        with self.db.write_transaction() as c:
            self.assertFalse(FileIdentityIndex(self.db.db_path).relocate(
                c, 'local', 'other.mp4', path, path.stat(), previous=('local', 'a.mp4', self.root / 'a.mp4')))

    def test_rehome_failure_rollback(self):
        """在改绑后故意阻止删除，检查目标隐藏、原血缘和旧资产同事务回滚。"""
        import sqlite3
        from peach import record_rehome
        self.seed_bound()
        with self.db.write_transaction() as c:
            c.execute("UPDATE asset SET disposal='vanished'")
            c.execute("INSERT INTO asset(id,location,path,name,medium) VALUES(2,'local','b.mp4','b.mp4','video')")
            c.execute("INSERT INTO pt_asset_visibility VALUES(1,'hidden',?)", (STAMP,))
        with self.assertRaises(sqlite3.IntegrityError), self.db.write_transaction() as c:
            c.execute("CREATE TEMP TRIGGER fail_rehome BEFORE DELETE ON asset "
                      "BEGIN SELECT RAISE(ABORT,'stop'); END")
            record_rehome.move(c, 1, 2, source='manual', rule='manual')
        with self.db.read_connection() as c:
            self.assertEqual(c.execute('SELECT asset_id FROM pt_task_file').fetchone()[0], 1)
            self.assertEqual(c.execute('SELECT asset_id FROM pt_asset_visibility').fetchone()[0], 1)
            self.assertEqual(c.execute('SELECT count(*) FROM asset').fetchone()[0], 2)

    def test_missing_requires_second_successful_scan(self):
        """断网不算缺失，成功两次查无也保留做种原件血缘。"""
        from peach.pt_clients import DownloaderError, UNREACHABLE
        worker = self.make_worker()
        self.remote.snapshot = None
        worker.tick()
        self.clock = 29
        worker.tick()
        self.remote.error = DownloaderError(UNREACHABLE)
        self.clock = 30
        worker.tick()
        with self.db.read_connection() as c:
            self.assertFalse(c.execute('SELECT missing_flag FROM pt_client_task').fetchone()[0])
        self.remote.error = None
        self.clock = 91
        worker.tick()
        with self.db.read_connection() as c:
            self.assertEqual(tuple(c.execute("SELECT missing_flag,download_state FROM pt_client_task").fetchone()),
                             (1, 'unknown'))
            self.assertEqual(c.execute('SELECT count(*) FROM pt_task_file').fetchone()[0], 5)

    def test_credentials_failure_survives_restart(self):
        """首次认证失败后停轮询，重启也不能再次登录。"""
        from peach.pt_clients import AUTH_FAILED, DownloaderError
        from peach.pt_reconciler import Reconciler
        worker = self.make_worker()
        self.remote.error = DownloaderError(AUTH_FAILED)
        worker.tick()
        self.clock = 99999
        worker.tick()
        Reconciler(self.db, lambda _: self.remote).tick()
        self.assertEqual(len(self.remote.calls), 1)


class FakeDownloader:
    """非模拟数据库的可变只读下载器，禁用写锁内 I/O。"""

    def __init__(self, database):
        """保留查询参数便于验证节流与熔断。"""
        self.database = database
        self.snapshot = None
        self.error = None
        self.calls = []

    def list_torrents(self, hashes=None):
        """支持完整枚举和限定哈希列表。"""
        if self.database.write_lock.locked():
            raise AssertionError('write lock during request')
        self.calls.append(hashes)
        if self.error:
            raise self.error
        return [self.snapshot] if self.snapshot else []

    def inspect(self, info_hash):
        """回读指定哈希的完整清单。"""
        return next(iter(self.list_torrents([info_hash])), None)
