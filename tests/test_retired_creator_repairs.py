"""创作者采集下线，历史修复回执仍可查看，不能再次调度。"""
import tempfile
import unittest
from pathlib import Path

from peach import legacy_repairs, repair_center
from peach.repository import LedgerDatabase
from support.ledger import fresh_ledger


class RetiredCreatorRepairTests(unittest.TestCase):
    def test_repairs_keep_prior_receipts_without_creator_jobs(self):
        """页面不再提供旧快照清理或自动补填，同时保留 JAV 修复项及旧回执。"""
        placed = [item for item, _, _ in repair_center.ITEMS]
        self.assertEqual(len(placed), len(set(placed)))
        self.assertLessEqual({rule.item for rule in (*legacy_repairs.RULES, *legacy_repairs.CONFIRMS)}, set(placed))
        self.assertEqual({item for item, mode, _ in repair_center.ITEMS if mode == "confirm"},
                         {rule.item for rule in legacy_repairs.CONFIRMS})
        self.assertFalse({"rule34video-characters", "rule34-details", "follow-evidence"}.intersection(placed))
        with tempfile.TemporaryDirectory() as directory:
            database = LedgerDatabase(fresh_ledger(Path(directory)))
            with database.write_transaction() as connection:
                connection.executemany("INSERT INTO ledger_upgrade_repair(id,applied_at,result_json) VALUES(?,?,?)", [
                    ("feed-bluray-duplicates-1", "1", '{"changed": 3}'),
                    ("interface-text-codes-1", "2", '{"rows": [1]}'),
                    ("follow-evidence-reclaim-1", "3", '{"files": 4}'),
                    ("rule34-details-1", "4", '{"changed": 1}'),
                ])
            with database.read_connection() as connection:
                center = repair_center.snapshot(connection, {})
        self.assertEqual([(row["group"], row["id"], row["state"]) for row in center["items"]], [
            ("follow", "bluray-duplicates", "done"), ("records", "interface-text", "done")])
        self.assertEqual([row["rule"] for row in center["history"][:2]], ["rule34-details", "follow-evidence-reclaim"])
