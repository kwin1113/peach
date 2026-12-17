"""P06 原件保护行为矩阵，全部使用真实临时账本和本机临时目录。"""
import json
import os
from pathlib import Path
import sqlite3
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from support.ledger import fresh_ledger

from peach import pt_protection as pt


class ProtectionTests(unittest.TestCase):
    """模拟意图与真实文件交接，拒绝路径、父目录与硬链接旁路。"""

    def setUp(self):
        """临时库包含一条已失联的下载任务及独立下载根。"""
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.db = fresh_ledger(self.root)
        self.conn = sqlite3.connect(self.db)
        self.conn.row_factory = sqlite3.Row
        self.addCleanup(self.conn.close)
        self.conn.executescript("""
        PRAGMA foreign_keys=ON;
        INSERT INTO pt_downloader(name,label,driver,endpoint,created_at,updated_at)
          VALUES('q','q','qbittorrent','http://192.0.2.1','t','t');
        INSERT INTO pt_path_mapping(downloader_id,version,remote_root,source_root_id,
                library_root_id,mode,created_at,updated_at)
          VALUES(1,1,'/remote','src','dest','hardlink','t','t');
        INSERT INTO pt_target(library_id,code_key,edition_goal,target_state,created_at,updated_at)
          VALUES('lib','ABC-123','default','waiting_match','t','t');
        INSERT INTO pt_client_task(downloader_id,downloader_generation,info_hash,ownership,
                download_state,seeding_state,observed_at,created_at,updated_at,missing_flag)
          VALUES(1,1,'HASH','adopted_observe','unknown','unknown','t','t','t',1);
        """)
        self.source = self.root / 'complete' / 'test.mp4'
        self.source.parent.mkdir()
        self.source.write_bytes(b'original')
        self.library = self.root / 'library'
        self.library.mkdir()
        self.copy = self.library / 'other.mp4'
        self.copy.write_bytes(b'other')
        pt.configure(self.db, {'src': self.source.parent}.__getitem__)
        self.addCleanup(pt.reset)

    def register(self, path):
        """将已落地的文件绑定到保种任务，交易完成后立即生效。"""
        with self.conn:
            self.conn.execute("INSERT INTO asset(id,location,path,name,medium) VALUES(1,'local',?,?,'video')",
                              (str(path), path.name))
            self.conn.execute("INSERT INTO pt_task_file(client_task_id,file_index,source_abs_path,"
                              "source_rel_path,asset_id,created_at,updated_at) VALUES(1,0,?,?,1,'t','t')",
                              (str(path), path.name))

    def test_intent_through_handoff_and_missing(self):
        """提交未知时保护清单，失联后保护映射外原件及关联资产。"""
        with self.conn:
            self.conn.execute("INSERT INTO pt_download_intent(target_id,downloader_id,downloader_generation,"
                              "mapping_id,submission_state,strategy,manifest_json,created_at,updated_at) "
                              "VALUES(1,1,1,1,'submit_unknown','hardlink',?,'t','t')",
                              (json.dumps({'files': [{'source_rel_path': self.source.name}]}),))
        self.assertTrue(pt.FileProtectionGuard().protected(self.source))
        self.assertTrue(pt.FileProtectionGuard().protected(self.root))
        self.assertFalse(pt.FileProtectionGuard().protected(self.copy))
        self.register(self.copy)
        with self.conn:
            self.conn.execute("UPDATE pt_download_intent SET submission_state='submitted',client_task_id=1")
        self.assertTrue(pt.FileProtectionGuard().protected(self.copy))
        self.assertTrue(pt.FileProtectionGuard().protected(self.library))
        self.assertTrue(pt.FileProtectionGuard().protected(None, asset_id=1))
        self.copy.unlink()
        self.assertTrue(pt.FileProtectionGuard().protected(self.copy))

    def test_identity_link_tree_and_snapshot_errors(self):
        """未知链接、目录中隐藏的链接、不可读文件及失效数据库均禁止。"""
        alias = self.library / 'alias.mp4'
        os.link(self.source, alias)
        guard = pt.FileProtectionGuard()
        self.assertTrue(guard.protected(alias))
        self.assertTrue(guard.protected(self.library, recursive=True))
        self.assertFalse(guard.protected(self.library / 'missing.mp4'))
        with patch.object(Path, 'stat', side_effect=PermissionError):
            self.assertTrue(guard.protected(self.copy))
        self.assertTrue(pt.FileProtectionGuard(self.root / 'absent.db').protected(self.copy))
        pt.configure(self.db, {}.__getitem__)
        self.assertTrue(pt.FileProtectionGuard().protected(self.copy))

    def contract(self):
        """用真实 WebContract 验证服务端路径，禁用无关缓存清理。"""
        from peach.web_state import WebContract
        app = WebContract(self.db, avatar_root=self.root / 'avatars', candidate_root=self.root / 'generated')
        app.resource_cleanup_enabled = False
        return app

    def test_junk_and_download_postprocessing_leave_attachment_in_place(self):
        """入口 1。最强隔离证据也不能把受管下载的附件变为垃圾。"""
        from peach import download_postprocess, junk
        self.register(self.copy)
        row = dict(self.conn.execute("SELECT * FROM asset").fetchone(), score=junk.AUTO_TRASH_SCORE)
        with (patch.object(junk, 'scored_candidates', return_value=([row], set())),
              patch.object(junk, '_confirmed_promo_copy', return_value=True),
              patch.object(junk, '_can_isolate', return_value=True)):
            self.assertEqual(download_postprocess._isolate_ads(self.contract(), 2, [1]), 0)
            self.assertEqual(junk.isolate(self.db, asset_ids=[1])['ids'], [])
        self.assertIsNone(self.conn.execute('SELECT disposal FROM asset').fetchone()[0])

    def test_performer_and_entity_delete_report_protection(self):
        """入口 2、3。真实预览票据及删除接口均返回逐项拒绝，保留原件与关系。"""
        from peach import web_entity_batch as entity, web_performer_delete as performer
        self.register(self.copy)
        self.conn.executescript("""
        INSERT INTO entity(id,kind,canonical_name,normalized_name,created_at,updated_at)
            VALUES(1,'performer','person','person','t','t');
        INSERT INTO asset_entity(asset_id,entity_id,role,source) VALUES(1,1,'performer','user:manual');
        """)
        app = self.contract()
        reviewed = performer.q_performer_delete_plan(app, {'ids': '1'})
        one = performer.w_performer_delete(app, {'entity_ids': [1], 'plan': reviewed['plan']})
        plan = entity.q_entity_batch_plan(app, {'operation': 'delete', 'ids': '1'})
        two = entity.w_entity_batch(app, {'operation': 'delete', 'entity_ids': [1], 'token': plan['token'],
                                          'mode': 'purge'})
        for result in (one, two):
            self.assertEqual(result['purged'], 0)
            self.assertEqual(result['blocked'][0]['reason_code'], pt.PROTECTED)
        self.assertEqual(self.copy.read_bytes(), b'other')
        self.assertEqual(self.conn.execute('SELECT count(*) FROM asset_entity').fetchone()[0], 1)

    def test_purge_refuses_before_rename_protects_parents(self):
        """入口 4。包含未落地清单的目录及其上级，即使完全为空也不能被清除。"""
        from peach import web_batch
        self.register(self.copy)
        with patch.object(web_batch, '_quarantine_media') as quarantine:
            result = web_batch.stage_purge(self.conn.execute("SELECT * FROM asset").fetchall())
        quarantine.assert_not_called()
        self.assertEqual(result['blocked'][0]['reason_code'], pt.PROTECTED)
        self.copy.unlink()
        self.assertEqual(web_batch._remove_empty_ancestors_bounded([self.library], [self.root]), [])
        self.assertTrue(self.library.is_dir())

    def test_file_browser_directory_move_and_rename_are_denied(self):
        """入口 5。移动、改名和移入回收站共用一个物理入口，检查后代与目标位置。"""
        from peach import file_browser_io, web_file_browser
        self.register(self.copy)
        app = self.contract()
        root = {'id': 'files', 'name': 'library', 'mount': str(self.root), 'ledger_root': r'R:\media', 'location': 'local'}
        with patch.object(web_file_browser, 'media_roots', return_value=[root]):
            for operation in ('rename', 'move', 'trash'):
                result = web_file_browser.w_file_browser(app, {
                    'root': 'files', 'operation': operation, 'destination': 'elsewhere',
                    'name': 'renamed', 'entries': [{'name': 'library', 'directory': True}]})
                self.assertFalse(result['items'][0]['ok'])
                self.assertEqual(result['items'][0]['message_code'], pt.PROTECTED)
        with self.assertRaises(PermissionError):
            file_browser_io.change_directory(str(self.root), False, 'move', ('library',), ('renamed',), True)
        self.assertEqual(self.copy.read_bytes(), b'other')

    def test_organize_does_not_rename(self):
        """入口 6。库内整理连同回滚共用改名入口。"""
        from peach import organize
        self.register(self.copy)
        with patch.object(organize, '_relocate') as relocate:
            result = organize._move_one(self.conn, 1, str(self.copy), str(self.root / 'new.mp4'))
        relocate.assert_not_called()
        self.assertEqual(result.code, pt.PROTECTED)
        self.assertTrue(self.copy.exists())

    def test_index_repair_never_replaces_an_original_or_link(self):
        """入口 7。只读端不得发起修复，原件与共享 inode 均不得替换。"""
        from peach import mp4recover, web_media_repair, web_router
        self.assertNotIn('/api/media-repair', web_router.READ_ONLY_POST_ROUTES)
        self.register(self.copy)
        self.assertFalse(web_media_repair._recover(self.contract(), None, 1, str(self.copy), (None,) * 3))
        alias = self.library / 'alias.mp4'
        os.link(self.source, alias)
        repaired = self.root / 'new.mp4'
        repaired.write_bytes(b'repair')
        for path in (self.copy, alias):
            with self.assertRaises(PermissionError):
                mp4recover.replace_original(path, repaired)
        self.assertEqual(self.source.read_bytes(), b'original')
        self.assertEqual(self.copy.read_bytes(), b'other')

    def test_resource_sync_ignores_missing_and_empty_protected_locations(self):
        """入口 8。下载器失联不能把文件标为消失或删除目录。"""
        from peach import web_resource_sync as sync
        self.register(self.copy)
        self.copy.unlink()
        app = self.contract()
        self.assertFalse(sync._source_available(app, 'pt_staging'))
        with (patch.object(sync, 'configured_resource_locations', return_value=['local']),
              patch.object(sync, '_source_available', return_value=True)):
            self.assertEqual(sync._recheck_vanished(app, [1]), [])
        self.assertEqual(sync._remove_empty_directories([self.library], [self.root]), (0, 0))
        self.assertTrue(self.library.is_dir())

    def test_scan_and_push_ignore_in_flight_video_and_subtitles(self):
        """入口 9。校验在途文件与字幕均不落库，正常片仍可入库。"""
        from peach import push_discovery, scan
        for name in ('movie.!qB', 'movie.part', 'movie.tmp', '.peach-copy-abc.tmp', 'downloads/incomplete/a.mp4'):
            self.assertTrue(push_discovery.ignored(name))
        sub = self.copy.with_suffix('.srt')
        sub.touch()
        stable = self.library / 'stable.mp4'
        stable.write_bytes(b'finished')
        items = [{'target_path': str(p)} for p in (self.copy, sub)]
        with self.conn:
            self.conn.execute("INSERT INTO pt_organization_plan(client_task_id,mapping_id,strategy,"
                              "organization_state,items_json,created_at,updated_at)"
                              " VALUES(1,1,'copy','writing',?,'t','t')", (json.dumps(items),))
        root = r'R:\media'
        args = {'declared_roots': {'local': (root,)}, 'mounts': {'local': (self.library,)}, 'windows': False}
        self.assertFalse(scan.ingest_path(self.db, 'local', root + r'\other.mp4', **args).found)
        result = scan.scan_location(self.db, 'local', root, report=lambda _: None, **args)
        self.assertEqual(result.files, 1)
        self.assertEqual(self.conn.execute("SELECT name FROM asset").fetchone()[0], stable.name)
        self.assertEqual(self.conn.execute("SELECT count(*) FROM asset_subtitle").fetchone()[0], 0)

    def test_unready_and_partial_schema_cannot_be_used_as_authority(self):
        """无快照、账本未初始化、映射不可读、迁移只读时全部闭锁。"""
        pt.reset()
        self.assertTrue(pt.FileProtectionGuard().protected(self.copy))
        self.assertTrue(pt.FileProtectionGuard(self.db).protected(self.copy))
        blank = self.root / 'blank.db'
        blank.touch()
        self.assertTrue(pt.FileProtectionGuard(blank).protected(self.copy))
        pt.configure(self.db, {'src': self.source.parent}.__getitem__)
        with patch.dict(os.environ, {'PEACH_READONLY_RECOVERY': '1'}):
            self.assertTrue(pt.FileProtectionGuard().protected(self.copy))

    def test_only_owned_derived_link_can_be_removed(self):
        """入口 4。先拒绝未知硬链接，再以真实创建证据仅删除库内目录项。"""
        from peach import web_batch
        self.register(self.source)
        self.copy.unlink()
        os.link(self.source, self.copy)
        with self.conn:
            self.conn.execute("UPDATE asset SET path=? WHERE id=1", (str(self.copy),))
            self.conn.execute("UPDATE pt_task_file SET library_path=?", (str(self.copy),))
        rows = self.conn.execute("SELECT * FROM asset").fetchall()
        self.assertEqual(len(web_batch.stage_purge(rows)['blocked']), 1)
        with self.conn:
            self.conn.execute("UPDATE pt_task_file SET created_here=1")
        result = web_batch.stage_purge(rows)
        self.assertEqual(result['blocked'], [])
        self.assertFalse(self.copy.exists())
        self.assertEqual(len(result['_staged']), 1)
        web_batch._drop_quarantine(result['_staged'][0][1])
        self.assertEqual(self.source.read_bytes(), b'original')
        self.assertEqual(self.source.stat().st_nlink, 1)

    def test_direct_dispose_and_batch_dispose_are_consistent(self):
        """不通过回收站模拟隐藏，避免重扫自动恢复或后续物理清理。"""
        from peach import web_activity, web_batch
        self.register(self.copy)
        app = self.contract()
        with self.assertRaises(PermissionError):
            web_activity.w_feedback(app, {'id': 1, 'kind': 'dispose'})
        with self.assertRaises(PermissionError):
            web_batch.w_batch(app, {'ids': [1], 'operation': 'dispose'})
        self.assertIsNone(self.conn.execute('SELECT disposal FROM asset').fetchone()[0])
