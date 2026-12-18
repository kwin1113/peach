"""验证旧版创作者登记仍能在本地临时账本按批撤回，且不会重新注册采集任务。"""
import contextlib
import io
import json
import sqlite3
import tempfile
import unittest
from pathlib import Path

from peach import follow_creators, followups
from scripts import revert_auto_landing
from support.ledger import fresh_ledger


class LegacyCreatorRevertTests(unittest.TestCase):
    def test_rollback_does_not_register_creator_jobs(self):
        """导入旧数据的回退逻辑时，后台不能重新接管创作者建档任务。"""
        self.assertNotIn("follow-creator", followups.REGISTRY)

    def test_revert_unbinds_the_batch_and_keeps_manually_confirmed_creators(self):
        """手动确认的绑定不属于自动批次，撤回不能误清理。"""
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary).resolve()
            db = fresh_ledger(root)
            with contextlib.closing(sqlite3.connect(db)) as connection, connection:
                for number, source in enumerate((follow_creators.SOURCE, "user:follow-creator"), 1):
                    connection.execute(
                        "INSERT INTO entity(id,kind,canonical_name,normalized_name,metadata_json,created_at,updated_at)"
                        " VALUES(?,'creator',?,?,?,'2026','2026')",
                        (number, str(number), str(number), json.dumps({"source": source})))
                    connection.execute(
                        "INSERT INTO follow_source(provider, ref, label, url, semantics, created_at, updated_at, entity_id)"
                        " VALUES('kemono', ?, ?, ?, 'work', '2026', '2026', ?)",
                        (str(number), str(number), f"https://mock.test/{number}", number))
            with contextlib.redirect_stdout(io.StringIO()):
                revert_auto_landing.main(["--db", str(db), "--apply", "--backup", str(root / "backup.db"),
                                          "--source", follow_creators.SOURCE])
            with contextlib.closing(sqlite3.connect(db)) as connection:
                self.assertEqual(connection.execute("SELECT id FROM entity WHERE kind='creator'").fetchall(), [(2,)])
                self.assertEqual(connection.execute("SELECT entity_id FROM follow_source ORDER BY id").fetchall(),
                                 [(None,), (2,)])
                self.assertEqual(connection.execute("PRAGMA foreign_key_check").fetchall(), [])
