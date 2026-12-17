"""`pt_sites.legacy_indexers_bridge` 的行为验收（第 02 章 P03 迁移四步）。

旧 ``resource-indexers.json``（超过旧 4 项上限的样本）平滑导入
``pt_site_connection`` + ``CredentialStore``：URL 内嵌授权参数拆到凭据、
幂等重跑、端点漂移记冲突、并发修改中止、备份受保护、回退只停用不删除。
账本写入走 ``repository.ledger_write``（P00a 外键开启写连接）。
"""
from __future__ import annotations

import json
import sqlite3
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from support.ledger import fresh_ledger

from peach.follow_secrets import CredentialStore
from peach.pt_sites import legacy_indexers_bridge as bridge

FIXTURES = Path(__file__).resolve().parent / "fixtures" / "pt_sites"
NOW = "2026-12-17T00:00:00.000Z"


def legacy_payload(rows: list[dict] | None = None) -> str:
    if rows is None:
        return json.loads((FIXTURES / "resource-indexers.json").read_text())["indexers"]
    return json.dumps(rows, ensure_ascii=False)


class BridgeTestCase(unittest.TestCase):
    def setUp(self) -> None:
        self.holder = TemporaryDirectory()
        self.addCleanup(self.holder.cleanup)
        self.root = Path(self.holder.name).resolve()
        self.store = CredentialStore(self.root)
        self.db = Path(fresh_ledger(self.root))

    def seed_legacy(self, rows: list[dict] | None = None) -> None:
        self.store.save(bridge.LEGACY_PROVIDER, {"indexers": legacy_payload(rows)})

    def connections(self) -> list[sqlite3.Row]:
        with sqlite3.connect(self.db) as connection:
            connection.row_factory = sqlite3.Row
            return connection.execute(
                "SELECT * FROM pt_site_connection ORDER BY name").fetchall()

    def secret(self, key: str) -> str:
        credential = self.store.load(f"{bridge.CREDENTIAL_PREFIX}{key}")
        return credential.values.get("api_key", "") if credential else ""


class ImportTests(BridgeTestCase):
    def test_six_legacy_indexers_import_past_the_old_four_cap(self):
        self.seed_legacy()
        report = bridge.apply_import(db_path=self.db, store=self.store, now_text=NOW)
        self.assertFalse(report.aborted)
        self.assertEqual([item.status for item in report.items], [bridge.IMPORTED] * 6)
        rows = self.connections()
        self.assertEqual(len(rows), 6)
        kinds = {row["kind"] for row in rows}
        self.assertEqual(kinds, {"torznab"})
        self.assertTrue(all(row["name"].startswith("legacy-") for row in rows))

    def test_url_embedded_apikey_is_split_into_the_credential_store(self):
        self.seed_legacy()
        bridge.apply_import(db_path=self.db, store=self.store, now_text=NOW)
        row = next(item for item in self.connections() if item["name"] == "legacy-prowlarr-a")
        # 入口地址不带授权参数，密钥只存凭据区，连接行只留 credential_ref。
        self.assertNotIn("apikey", row["endpoint_profile"])
        self.assertNotIn("seed-alpha", row["endpoint_profile"])
        self.assertIn("t=torznab", row["endpoint_profile"])
        self.assertEqual(row["credential_ref"], "pt-site-legacy-prowlarr-a")
        self.assertEqual(self.secret("prowlarr-a"), "seed-alpha")
        # 旧文件原样保留（只读回退继续可用），无凭据出现在 profile_json。
        self.assertIn("seed-alpha", self.store.load(bridge.LEGACY_PROVIDER).values["indexers"])
        profile = json.loads(row["profile_json"])
        self.assertEqual(profile["legacy_key"], "prowlarr-a")
        self.assertEqual(profile["imported_from"], "resource-indexers")

    def test_row_level_api_key_and_enabled_state_map_through(self):
        self.seed_legacy()
        bridge.apply_import(db_path=self.db, store=self.store, now_text=NOW)
        by_name = {row["name"]: row for row in self.connections()}
        self.assertEqual(self.secret("jackett-b"), "seed-beta")
        self.assertEqual(by_name["legacy-jackett-b"]["enabled"], 0)
        self.assertEqual(by_name["legacy-prowlarr-c"]["enabled"], 1)
        self.assertEqual(by_name["legacy-jackett-b"]["label"], "Jackett B")
        # 名称缺失的条目用主机名当显示名。
        self.assertEqual(by_name["legacy-jackett-d"]["label"], "192.0.2.13")

    def test_reimport_is_idempotent_and_keeps_the_first_backup(self):
        self.seed_legacy()
        first = bridge.apply_import(db_path=self.db, store=self.store, now_text=NOW)
        backup = Path(first.backup_path)
        original = backup.read_text(encoding="utf-8")
        second = bridge.apply_import(db_path=self.db, store=self.store, now_text=NOW)
        self.assertEqual([item.status for item in second.items], [bridge.SKIPPED] * 6)
        self.assertEqual(len(self.connections()), 6)
        self.assertEqual(backup.read_text(encoding="utf-8"), original)
        self.assertEqual(backup.stat().st_mode & 0o777, 0o600)

    def test_changed_endpoint_is_a_conflict_not_an_overwrite(self):
        rows = [{"key": "prowlarr-a", "name": "Prowlarr A",
                 "url": "http://192.0.2.10:9696/prowlarr/1/api", "api_key": "k", "enabled": True}]
        self.seed_legacy(rows)
        bridge.apply_import(db_path=self.db, store=self.store, now_text=NOW)
        moved = [dict(rows[0], url="http://192.0.2.99:9696/prowlarr/2/api")]
        self.store.save(bridge.LEGACY_PROVIDER, {"indexers": legacy_payload(moved)})
        report = bridge.apply_import(db_path=self.db, store=self.store, now_text=NOW)
        self.assertEqual([item.status for item in report.items], [bridge.CONFLICT])
        self.assertIn("192.0.2.10", self.connections()[0]["endpoint_profile"])

    def test_unsplittable_rows_are_reported_and_do_not_block_the_rest(self):
        rows = [
            {"key": "bad one!", "name": "x", "url": "http://192.0.2.10:1/api", "api_key": "", "enabled": True},
            {"key": "ftp-only", "name": "y", "url": "ftp://192.0.2.10/feed", "api_key": "", "enabled": True},
            {"key": "good", "name": "z", "url": "http://192.0.2.10:9696/api", "api_key": "k", "enabled": True},
        ]
        self.seed_legacy(rows)
        report = bridge.apply_import(db_path=self.db, store=self.store, now_text=NOW)
        statuses = {item.key: item.status for item in report.items}
        self.assertEqual(statuses["good"], bridge.IMPORTED)
        self.assertEqual(statuses["ftp-only"], bridge.INVALID)
        self.assertEqual(len(self.connections()), 1)

    def test_concurrent_legacy_change_aborts_without_writing(self):
        from unittest import mock

        self.seed_legacy()
        original = bridge.read_inventory

        def racing(store):
            rows = original(store)
            # 盘点之后、写入之前：旧文件被并发修改（stat 修订号变化）。
            self.seed_legacy([{"key": rows[0].key, "name": rows[0].name,
                               "url": "http://192.0.2.77:9696/api",
                               "api_key": rows[0].api_key, "enabled": rows[0].enabled}])
            return rows

        with mock.patch.object(bridge, "read_inventory", racing):
            report = bridge.apply_import(db_path=self.db, store=self.store, now_text=NOW)
        self.assertTrue(report.aborted)
        self.assertEqual(report.reason, "legacy_config_changed")
        self.assertEqual(self.connections(), [])
        self.assertEqual(report.backup_path, "")

    def test_foreign_keys_are_enforced_on_the_write_connection(self):
        self.seed_legacy()
        bridge.apply_import(db_path=self.db, store=self.store, now_text=NOW)
        connection_id = self.connections()[0]["id"]
        with sqlite3.connect(self.db) as connection:
            connection.execute("PRAGMA foreign_keys=ON")
            with self.assertRaises(sqlite3.IntegrityError):
                connection.execute(
                    "INSERT INTO pt_release_observation(connection_id, remote_release_id, "
                    "promo_end_kind, observed_at, created_at) VALUES(99999, 'x', 'unknown', ?, ?)",
                    (NOW, NOW))
            connection.execute(
                "INSERT INTO pt_release_observation(connection_id, remote_release_id, "
                "promo_end_kind, observed_at, created_at) VALUES(?, '42', 'unknown', ?, ?)",
                (connection_id, NOW, NOW))
            connection.rollback()

    def test_missing_legacy_file_is_an_empty_inventory(self):
        self.assertEqual(bridge.read_inventory(self.store), [])
        report = bridge.apply_import(db_path=self.db, store=self.store, now_text=NOW)
        self.assertFalse(report.aborted)
        self.assertEqual(report.items, ())
        self.assertEqual(self.connections(), [])


class RollbackTests(BridgeTestCase):
    def test_rollback_disables_imported_connections_but_keeps_rows(self):
        self.seed_legacy()
        bridge.apply_import(db_path=self.db, store=self.store, now_text=NOW)
        disabled = bridge.disable_imported_connections(self.db, now_text=NOW)
        self.assertEqual(disabled, 6)
        rows = self.connections()
        self.assertEqual(len(rows), 6)
        self.assertTrue(all(row["enabled"] == 0 for row in rows))
        # 凭据不动：旧读取路径与重新启用都还在。
        self.assertEqual(self.secret("prowlarr-c"), "seed-gamma")

    def test_rollback_can_target_single_connections(self):
        self.seed_legacy()
        bridge.apply_import(db_path=self.db, store=self.store, now_text=NOW)
        disabled = bridge.disable_imported_connections(
            self.db, names=("legacy-prowlarr-a",), now_text=NOW)
        self.assertEqual(disabled, 1)
        by_name = {row["name"]: row for row in self.connections()}
        self.assertEqual(by_name["legacy-prowlarr-a"]["enabled"], 0)
        self.assertEqual(by_name["legacy-jackett-b"]["enabled"], 0)  # 原本就是停用
        self.assertEqual(by_name["legacy-prowlarr-c"]["enabled"], 1)


if __name__ == "__main__":
    unittest.main()
