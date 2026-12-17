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
