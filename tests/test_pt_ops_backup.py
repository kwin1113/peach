"""T003 P02 备份编排的行为验收（第 11 章；V01/V13 的容器外离线部分）。

覆盖：只读预检、同批打包（账本 + 配置/路径映射 + 凭据 + 下载器只读快照）、
SHA-256 清单与版本/迁移号元数据、清单被篡改后的校验失败、以及隔离目录里的
演练恢复（迁到当前结构 + 完整性 + 外键核验，不触碰在用账本）。
"""
from __future__ import annotations

import json
import shutil
import unittest
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

from peach import migrations, pt_backup
from peach.user_messages import UserFacingError

from support.ledger import fresh_ledger

MIGRATIONS = Path(__file__).resolve().parents[1] / "migrations"


def _seed_download_task(db: Path) -> None:
    """给账本补一条可回读的下载任务，演练恢复后核对它还在。"""
    with closing(sqlite3_connect(db)) as connection, connection:
        connection.execute(
            "INSERT INTO download_task(id, provider, source_uri, target, state, remote_id, updated_at) "
            "VALUES(1, 'qbittorrent', 'magnet:?xt=test', 'R:/downloads', 'completed', "
            "'test-hash', '2026-12-17T00:00:00Z')")


def sqlite3_connect(db: Path):
    import sqlite3
    return sqlite3.connect(db)


class BundleLifecycleTests(unittest.TestCase):
    """打包 → 清单核对 → 演练恢复的完整链路。"""

    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        self.ledger = fresh_ledger(self.root)
        _seed_download_task(self.ledger)
        self.config = self.root / "config.toml"
        self.config.write_text(
            '[media.locations]\nlocal = ["R:\\\\media"]\n\n[media.mounts]\nlocal = ["/storage/media"]\n',
            encoding="utf-8")
        self.credentials = self.root / "secrets"
        (self.credentials / "sites").mkdir(parents=True)
        (self.credentials / "sites" / "mteam.json").write_text(
            json.dumps({"x-api-key": "redacted"}), encoding="utf-8")
        self.snapshots: list[dict] = []

        def snapshot_writer(path: Path) -> None:
            payload = {"torrents": [{"hash": "test-hash", "state": "stalledUP"}],
                       "read_only": True}
            path.write_text(json.dumps(payload), encoding="utf-8")
            self.snapshots.append(payload)

        self.snapshot_writer = snapshot_writer
        self.destination = self.root / "backups"

    def test_pre_pt_upgrade_repeat_and_rollback_with_external_delta(self):
        """从旧版迁移集合建库。回退时另取原备份，并清点新账本之外的下载器增量。"""
        old = self.root / "before.db"
        previous = self.root / "previous"
        previous.mkdir()
        for script in MIGRATIONS.glob("*.sql"):
            if script.name[:4] <= "0060":
                shutil.copyfile(script, previous / script.name)
        migrations.upgrade(old, previous)
        _seed_download_task(old)
        bundle = pt_backup.create_bundle(
            self.destination, ledger=old, extra_files={"config.toml": self.config},
            snapshot_writers={"downloaders.json": self.snapshot_writer}).directory
        self.assertTrue(pt_backup.verify_bundle(bundle)["ok"])
        trial = self.root / "trial"
        report = pt_backup.rehearsal_restore(bundle, trial, migrations_dir=MIGRATIONS)
        self.assertEqual(report["migrated"][:3], ["0061", "0062", "0063"])
        self.assertEqual(report["foreign_keys"], "ok")
        db = trial / pt_backup.LEDGER_NAME
        self.assertFalse(migrations.upgrade(db, MIGRATIONS))
        # 模拟冻结前另一端新到达的任务。不能仅靠恢复后的数据库推断它是否存在。
        remote = {"test-hash", "new-hash"}
        with closing(sqlite3_connect(db)) as con, con:
            con.execute("UPDATE download_task SET state='failed' WHERE id=1")
            self.assertEqual(con.execute("PRAGMA integrity_check").fetchone(), ("ok",))
            self.assertEqual(con.execute("PRAGMA foreign_key_check").fetchall(), [])
        restored = self.root / "rollback"
        rollback = pt_backup.rehearsal_restore(bundle, restored, migrations_dir=previous)
        self.assertEqual(rollback["migrated"], [])
        for file in (old, restored / pt_backup.LEDGER_NAME):
            self.assertEqual(pt_backup.migration_version(file), "0060")
            with closing(sqlite3_connect(file)) as con:
                rows = con.execute("SELECT id,remote_id,state,target FROM download_task").fetchall()
                self.assertEqual(rows, [(1, "test-hash", "completed", "R:/downloads")])
        snapshot = json.loads((bundle / "downloaders.json").read_text())
        self.assertEqual(remote - {row["hash"] for row in snapshot["torrents"]}, {"new-hash"})
        self.assertEqual((bundle / "config.toml").read_bytes(), self.config.read_bytes())
        self.assertTrue(pt_backup.verify_bundle(bundle)["ok"])

    def test_create_bundle_packs_everything_with_manifest(self):
        result = pt_backup.create_bundle(
            self.destination, ledger=self.ledger,
            extra_files={"config.toml": self.config},
            snapshot_writers={"downloaders.json": self.snapshot_writer},
            credentials_dirs=(self.credentials,))
        roles = {item.role for item in result.files}
        self.assertEqual(roles, {"ledger", "config", "credentials", "snapshot"})
        manifest = json.loads((result.directory / pt_backup.MANIFEST_NAME).read_text(encoding="utf-8"))
        self.assertEqual(manifest["version"], result.version)
        self.assertEqual(manifest["migration_version"], pt_backup.migration_version(self.ledger))
        names = {item.name for item in result.files}
        self.assertIn("downloaders.json", names)
        self.assertIn(Path("secrets/sites/mteam.json").as_posix(), names,
                      "凭据恢复材料按相对路径进清单")
        self.assertTrue(self.snapshots and self.snapshots[0]["read_only"])
        verified = pt_backup.verify_bundle(result.directory)
        self.assertTrue(verified["ok"], verified)

    def test_preflight_is_read_only_and_reports_problems(self):
        problems = pt_backup.preflight(self.ledger / "missing.db", extra_files={"config.toml": self.config})
        codes = {problem["code"] for problem in problems}
        self.assertIn("errors.pt.ops.backupLedgerMissing", codes)
        self.assertFalse((self.root / "backups").exists(), "预检不得创建备份目录")
        problems = pt_backup.preflight(self.ledger, extra_files={"config.toml": self.root / "gone.toml"})
        self.assertEqual(problems[0]["code"], "errors.pt.ops.backupSourceMissing")
        self.assertEqual(pt_backup.preflight(self.ledger), [], "健康账本预检无问题")

    def test_preflight_failure_blocks_bundle_creation(self):
        with self.assertRaises(UserFacingError) as raised:
            pt_backup.create_bundle(self.destination, ledger=self.ledger / "missing.db")
        self.assertEqual(raised.exception.code, "errors.pt.ops.backupPreflightFailed")
        self.assertFalse(self.destination.exists())

    def test_manifest_must_prove_one_ledger_before_restore(self):
        """缺失、重复、冒名或无效摘要的账本都不能进入恢复阶段。"""
        bundle = pt_backup.create_bundle(self.destination, ledger=self.ledger,
                                         extra_files={"config.toml": self.config}).directory
        path = bundle / pt_backup.MANIFEST_NAME
        manifest = json.loads(path.read_text())
        ledger, config = manifest["files"]
        for files in ([], [config], [ledger, ledger], [dict(ledger, role="config")],
                      [dict(ledger, sha256="")], [ledger, dict(config, name="../config.toml")]):
            with self.subTest(files=files):
                path.write_text(json.dumps(dict(manifest, files=files)), encoding="utf-8")
                with self.assertRaises(pt_backup.BackupRejected):
                    pt_backup.verify_bundle(bundle)
                with self.assertRaises(pt_backup.BackupRejected):
                    pt_backup.rehearsal_restore(bundle, self.root / "restore", migrations_dir=self.root)
                self.assertFalse((self.root / "restore").exists())

    def test_tampered_file_fails_manifest_verification(self):
        result = pt_backup.create_bundle(
            self.destination, ledger=self.ledger, extra_files={"config.toml": self.config})
        config_copy = result.directory / "config.toml"
        config_copy.write_text("tampered", encoding="utf-8")
        verified = pt_backup.verify_bundle(result.directory)
        self.assertFalse(verified["ok"])
        broken = [row for row in verified["files"] if not row["ok"]]
        self.assertEqual(broken[0]["name"], "config.toml")
        self.assertEqual(broken[0]["reason"], "digest")

    def test_rehearsal_restore_recovers_into_an_isolated_target(self):
        result = pt_backup.create_bundle(
            self.destination, ledger=self.ledger,
            extra_files={"config.toml": self.config},
            snapshot_writers={"downloaders.json": self.snapshot_writer})
        target = self.root / "rehearsal"
        report = pt_backup.rehearsal_restore(result.directory, target, migrations_dir=MIGRATIONS)
        self.assertTrue(report["ok"])
        self.assertEqual(report["integrity"], "ok")
        self.assertEqual(report["foreign_keys"], "ok")
        with closing(sqlite3_connect(target / "ledger.db")) as connection:
            row = connection.execute(
                "SELECT provider, remote_id FROM download_task WHERE id=1").fetchone()
        self.assertEqual(row, ("qbittorrent", "test-hash"), "备份里的数据在演练恢复后可回读")
        self.assertTrue(self.ledger.is_file(), "在用账本不受演练影响")

    def test_rehearsal_restore_refuses_tampered_or_dirty_targets(self):
        result = pt_backup.create_bundle(self.destination, ledger=self.ledger)
        (result.directory / "ledger.db").write_bytes(b"damaged")
        with self.assertRaises(UserFacingError) as raised:
            pt_backup.rehearsal_restore(result.directory, self.root / "rehearsal",
                                        migrations_dir=MIGRATIONS)
        self.assertEqual(raised.exception.code, "errors.pt.ops.backupVerifyFailed")
        clean = pt_backup.create_bundle(self.destination, ledger=self.ledger)
        target = self.root / "dirty"
        target.mkdir()
        (target / "existing.txt").write_text("keep me", encoding="utf-8")
        with self.assertRaises(UserFacingError) as raised:
            pt_backup.rehearsal_restore(clean.directory, target, migrations_dir=MIGRATIONS)
        self.assertEqual(raised.exception.code, "errors.pt.ops.backupTargetNotEmpty")
        self.assertTrue((target / "existing.txt").is_file())

    def test_list_bundles_reports_newest_first_and_unreadable_entries(self):
        pt_backup.create_bundle(self.destination, ledger=self.ledger)
        second = pt_backup.create_bundle(self.destination, ledger=self.ledger)
        rows = pt_backup.list_bundles(self.destination)
        self.assertEqual(rows[0]["name"], second.directory.name)
        self.assertTrue(all(row.get("readable") for row in rows))
        (second.directory / pt_backup.MANIFEST_NAME).unlink()
        broken = pt_backup.list_bundles(self.destination)
        self.assertFalse(next(row for row in broken if row["name"] == second.directory.name)["readable"])

    def test_migration_version_reads_the_latest_applied(self):
        version = pt_backup.migration_version(self.ledger)
        self.assertIsNotNone(version)
        self.assertGreaterEqual(int(version), 61, "P00 的 0061 迁移应当在位")
        self.assertIsNone(pt_backup.migration_version(self.root / "missing.db"))


if __name__ == "__main__":  # pragma: no cover
    unittest.main()
