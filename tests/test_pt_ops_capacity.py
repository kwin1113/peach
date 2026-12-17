"""T003 P02 实时容量预算器的行为验收（第 11 章「资源预算」）。

公式：可用 = 卷实时可用 − 安全保留 − 在途剩余 − 临时预算；按 `st_dev` 逐卷合并，
意图→任务交接只扣一次，覆盖同卷复制、已完成原件再复制、跨卷与挂载代次变化四场景。
"""
from __future__ import annotations

import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest.mock import patch

from peach import pt_capacity

GIB = 1024 ** 3


class CapacityBudgetTests(unittest.TestCase):
    """第 11 章公式与四场景：同卷复制、已完成再复制、跨卷、挂载代次变化。"""

    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve()
        self.volume_a = self.root / "downloads"
        self.volume_b = self.root / "media"
        self.volume_a.mkdir()
        self.volume_b.mkdir()
        self.devices = {str(self.volume_a): 11, str(self.volume_b): 22}
        self.free = {11: 80 * GIB, 22: 40 * GIB}
        self.stat_calls = _DriftingStat()
        self.stat_calls.overrides.update(self.devices)
        self.statvfs_calls = {str(self.volume_a): 11, str(self.volume_b): 22}

    def budgeter(self, **kwargs) -> pt_capacity.CapacityBudgeter:
        return pt_capacity.CapacityBudgeter(
            stat=self.stat_calls,
            statvfs=self._statvfs,
            safety_reserve=20 * GIB, temporary_budget=5 * GIB, **kwargs)

    def _statvfs(self, path):
        device = self.statvfs_calls.get(str(path), 99)
        return SimpleNamespace(f_bavail=self.free.get(device, 0), f_frsize=1)

    def test_formula_subtracts_every_term(self):
        budgeter = self.budgeter()
        self.assertEqual(budgeter.available(self.volume_a), 80 * GIB - 20 * GIB - 5 * GIB)
        budgeter.occupy("other", self.volume_a, 25 * GIB)
        self.assertEqual(budgeter.available(self.volume_a), 30 * GIB)

    def test_download_then_same_volume_copy_needs_both_writes(self):
        budgeter = self.budgeter()
        budgeter.occupy("other", self.volume_a, 25 * GIB)
        # 从零下载 18 GiB 后同卷复制：同卷合计 36 GiB，可用 30 GiB 应暂停。
        result = budgeter.check(self.volume_a, 36 * GIB)
        self.assertFalse(result.allowed)
        with self.assertRaises(pt_capacity.CapacityInsufficient):
            budgeter.require(self.volume_a, 36 * GIB)
        # 原件已下载完成后的同卷复制：只需 18 GiB，可以继续。
        self.assertTrue(budgeter.check(self.volume_a, 18 * GIB).allowed)

    def test_intent_handoff_deducts_once(self):
        budgeter = self.budgeter()
        budgeter.occupy("intent-1", self.volume_a, 18 * GIB, kind=pt_capacity.INTENT)
        before = budgeter.available(self.volume_a)
        budgeter.handoff("intent-1", "task-1", kind=pt_capacity.TASK)
        self.assertEqual(budgeter.available(self.volume_a), before)
        self.assertEqual([item["key"] for item in budgeter.snapshot()], ["task-1"])
        with self.assertRaises(KeyError):
            budgeter.handoff("intent-1", "task-2")

    def test_cross_volume_copy_is_checked_independently(self):
        budgeter = self.budgeter()
        budgeter.occupy("download", self.volume_a, 18 * GIB)
        self.free[22] = 60 * GIB
        # 跨卷：下载卷只核下载剩余量，媒体卷单独校验复制需求（第 11 章表格第三行）。
        self.assertTrue(budgeter.check(self.volume_a, 18 * GIB).allowed)
        media = budgeter.check(self.volume_b, 18 * GIB)
        self.assertTrue(media.allowed)
        self.assertEqual(media.volume, 22)
        self.assertEqual(media.in_flight, 0, "跨卷时不把下载卷的在途量算进媒体卷")

    def test_mount_generation_change_follows_the_current_device(self):
        budgeter = self.budgeter()
        budgeter.occupy("download", self.volume_a, 18 * GIB)
        self.assertEqual(budgeter.in_flight(self.volume_a), 18 * GIB)
        self.assertEqual(budgeter.in_flight(self.volume_b), 0)
        # 重挂后同一根落到新卷（st_dev 改变）：剩余量自动跟随新卷归桶。
        self.stat_calls.overrides[str(self.volume_a)] = 33
        self.statvfs_calls[str(self.volume_a)] = 33
        self.free[33] = 80 * GIB
        self.assertEqual(budgeter.in_flight(self.volume_b), 0)
        self.assertEqual(budgeter.in_flight(self.volume_a), 18 * GIB)
        # 根读不出卷号时进保守桶：对每一次校验都计入（预分配不明用保守上限）。
        with patch("peach.pt_capacity.CapacityBudgeter.volume_of", return_value=None):
            self.assertEqual(budgeter.in_flight(self.volume_b), 18 * GIB)

    def test_derivative_demands_are_tracked_separately(self):
        budgeter = self.budgeter()
        budgeter.occupy("task", self.volume_a, 10 * GIB, kind=pt_capacity.TASK)
        budgeter.occupy("copy", self.volume_a, 8 * GIB, kind=pt_capacity.DERIVATIVE)
        self.assertEqual(budgeter.in_flight(self.volume_a), 18 * GIB)
        self.assertEqual(budgeter.available(self.volume_a), 80 * GIB - 25 * GIB - 18 * GIB)
        budgeter.release("copy")
        self.assertEqual(budgeter.in_flight(self.volume_a), 10 * GIB)

    def test_insufficient_error_carries_message_code_and_numbers(self):
        budgeter = self.budgeter()
        try:
            budgeter.require(self.volume_b, 30 * GIB)
        except pt_capacity.CapacityInsufficient as exc:
            self.assertEqual(exc.reason, "TARGET_BUSY")
            self.assertEqual(exc.code, "errors.pt.ops.capacityInsufficient")
            self.assertEqual(exc.params["needed"], 30 * GIB)
            self.assertEqual(exc.params["available"], 40 * GIB - 25 * GIB)
        else:  # pragma: no cover - 防御
            self.fail("预算不足应当抛 CapacityInsufficient")

    def test_unknown_kind_is_rejected(self):
        budgeter = self.budgeter()
        with self.assertRaises(ValueError):
            budgeter.occupy("x", self.volume_a, 1, kind="reservation")


class _DriftingStat:
    """真实 `os.stat` 的包装：允许测试把某个根的 `st_dev` 掰到别的卷上。"""

    def __init__(self):
        self.overrides: dict[str, int] = {}

    def __call__(self, path):
        import os
        real = os.stat(path)
        device = self.overrides.get(str(path))
        if device is None:
            return real
        return SimpleNamespace(st_dev=device, st_mode=real.st_mode)


if __name__ == "__main__":  # pragma: no cover
    unittest.main()
