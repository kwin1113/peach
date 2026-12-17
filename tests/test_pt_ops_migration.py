"""T003 P02 启动迁移失败熔断的行为验收（第 11 章）。

同一目标版本迁移失败后写熔断标记，重启不再重复全量备份与重试；
`PEACH_READONLY_RECOVERY=1` 只读恢复模式跳过迁移写入。全部用临时目录。
"""
from __future__ import annotations

import json
import os
import sqlite3
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from peach import migrations
from peach.user_messages import UserFacingError


class MigrationCircuitTests(unittest.TestCase):
    """同版本迁移失败熔断：重启不重复备份与重试；只读恢复开关跳过迁移。"""

    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        self.db = self.root / "ledger.db"
        self.dir = self.root / "migrations"
        self.dir.mkdir()

    def _write(self, name: str, sql: str) -> None:
        (self.dir / name).write_text(sql, encoding="utf-8")

    def test_failed_migration_breaks_the_circuit_before_any_backup(self):
        self._write("0001_base.sql", "CREATE TABLE t(id INTEGER PRIMARY KEY);")
        migrations.upgrade(self.db, self.dir)
        self._write("0002_broken.sql", "THIS IS NOT SQL;")
        backups = [self.root / f"backup-{index}.db" for index in range(2)]
        with self.assertRaises(sqlite3.OperationalError):
            migrations.upgrade(self.db, self.dir, backups[0])
        marker = migrations.read_circuit_marker(self.db)
        self.assertIsNotNone(marker)
        self.assertEqual(marker["version"], "0002")
        # 重启（restart: unless-stopped）：再次 upgrade 在任何备份之前熔断。
        with self.assertRaises(migrations.MigrationCircuitOpen) as raised:
            migrations.upgrade(self.db, self.dir, backups[1])
        self.assertEqual(raised.exception.code, "errors.pt.ops.migrationCircuitOpen")
        self.assertEqual(raised.exception.params["version"], "0002")
        self.assertFalse(backups[1].exists(), "熔断后不得再写全量备份")
        self.assertIn("0002", json.dumps(marker))

    def test_marker_breaks_until_an_admin_clears_it(self):
        self._write("0001_base.sql", "CREATE TABLE t(id INTEGER PRIMARY KEY);")
        migrations.upgrade(self.db, self.dir)
        self._write("0002_broken.sql", "THIS IS NOT SQL;")
        with self.assertRaises(sqlite3.OperationalError):
            migrations.upgrade(self.db, self.dir)
        fixed = self.root / "fixed"
        fixed.mkdir()
        (fixed / "0001_base.sql").write_text("CREATE TABLE t(id INTEGER PRIMARY KEY);", encoding="utf-8")
        (fixed / "0002_fixed.sql").write_text("ALTER TABLE t ADD COLUMN name TEXT;", encoding="utf-8")
        # 同版本即使换了内容也保持熔断：版本号是熔断键。
        with self.assertRaises(migrations.MigrationCircuitOpen):
            migrations.upgrade(self.db, fixed)
        # 管理员排障或恢复备份后清除标记，修好的迁移正常执行。
        migrations.clear_circuit_marker(self.db)
        applied = migrations.upgrade(self.db, fixed)
        self.assertEqual([item.version for item in applied], ["0002"])
        self.assertIsNone(migrations.read_circuit_marker(self.db))

    def test_readonly_recovery_skips_migration_entirely(self):
        self._write("0001_base.sql", "CREATE TABLE t(id INTEGER PRIMARY KEY);")
        with patch.dict(os.environ, {"PEACH_READONLY_RECOVERY": "1"}):
            self.assertTrue(migrations.readonly_recovery_active())
            with self.assertRaises(UserFacingError) as raised:
                migrations.upgrade(self.db, self.dir, self.root / "should-not-exist.db")
        self.assertEqual(raised.exception.code, "errors.pt.ops.readonlyRecovery")
        self.assertFalse((self.root / "should-not-exist.db").exists())
        self.assertFalse(self.db.exists(), "只读恢复模式不得创建或迁移账本")

    def test_readonly_current_ledger_rejects_writes_and_background_services(self):
        """已完成迁移也必须拒绝普通写入，保留诊断与授权恢复入口。"""
        from unittest.mock import Mock
        from fastapi.testclient import TestClient
        from peach.api import create_app, _start_ledger_services
        from peach.config import PeachSettings
        from peach.repository import LedgerDatabase, ledger_write
        from support.ledger import fresh_ledger

        db = fresh_ledger(self.root)
        settings = PeachSettings(db_path=db, configured=True, follow_state_root=self.root / "state",
                                 secrets_root=self.root / "secrets")
        with patch.dict(os.environ, {"PEACH_READONLY_RECOVERY": "1"}):
            app = create_app(settings)
            worker = Mock()
            self.assertFalse(_start_ledger_services(settings, app.state.web_contract, [worker]))
            worker.start.assert_not_called()
            with self.assertRaises(UserFacingError), ledger_write(db):
                self.fail("恢复模式不应创建写连接")
            with self.assertRaises(UserFacingError):
                LedgerDatabase(db).connect(write=True)
            with TestClient(app) as client:
                self.assertFalse(app.state.ledger_background_ready)
                self.assertFalse(app.state.downloads.available)
                health = client.get("/healthz").json()
                self.assertTrue(health["ledger_read_only"])
                self.assertEqual(health["ledger_read_only_message_code"], "errors.pt.ops.readonlyRecovery")
                self.assertEqual(client.post("/api/configuration/downloads").status_code, 503)
                self.assertEqual(client.post("/api/v1/intents").status_code, 503)
                self.assertNotEqual(client.post("/api/configuration/ledger-backups/restore").status_code, 503)

    def test_readonly_recovery_flag_only_accepts_one(self):
        self.assertFalse(migrations.readonly_recovery_active({"PEACH_READONLY_RECOVERY": ""}))
        self.assertFalse(migrations.readonly_recovery_active({"PEACH_READONLY_RECOVERY": "0"}))
        self.assertTrue(migrations.readonly_recovery_active({"PEACH_READONLY_RECOVERY": "1"}))


if __name__ == "__main__":  # pragma: no cover
    unittest.main()
