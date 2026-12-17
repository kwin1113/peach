"""T003 P02 空挂载离线冻结的行为验收（第 11 章；V12）。

三指标哨兵：`/proc/self/mountinfo` 挂载源、`stat.st_dev` 卷标识与已知样本文件；
空目录可读不再算在线；恢复需连续两次探测通过并经增量对账。全部用临时目录，
不触碰真实挂载。
"""
from __future__ import annotations

import time
import unittest
from os import stat as os_stat
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
from unittest.mock import patch

from peach.mount_reachability import (
    FREEZE_RECOVERY_PASSES,
    MountFrozenError,
    MountReachability,
    MountRoot,
    MountSentinel,
)
from peach.platform import mount_entry_for, root_online, root_status


def _mountinfo_for(root: Path, source: str) -> str:
    """构造覆盖 `root` 的最小挂载表文本（第 11 章第一指标）。"""
    return (f"25 1 0:21 / / rw,relatime - virtfs none rw\n"
            f"36 25 8:1 / {root} rw,relatime - ext4 {source} rw,data=ordered\n")


class _DriftingStat:
    """真实 `os.stat` 的包装：允许测试把某个根的 `st_dev` 掰到别的卷上。"""

    def __init__(self):
        self.overrides: dict[str, int] = {}

    def __call__(self, path):
        real = os_stat(path)
        device = self.overrides.get(str(path))
        if device is None:
            return real
        return SimpleNamespace(st_dev=device, st_mode=real.st_mode)


class MountSentinelTests(unittest.TestCase):
    """三指标哨兵：空挂载、样本缺失、st_dev 漂移、挂载源变化与恢复门槛。"""

    def setUp(self):
        self.tmp = TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name).resolve() / "storage"
        (self.root / "library").mkdir(parents=True)
        self.sample = self.root / "library" / "movie.mkv"
        self.sample.write_bytes(b"known sample")
        self.mountinfo = _mountinfo_for(self.root, "/dev/sda1")
        self.stat = _DriftingStat()

    def sentinel(self, **kwargs) -> MountSentinel:
        return MountSentinel([self.root], stat=self.stat,
                             read_mountinfo=lambda: self.mountinfo, **kwargs)

    def test_baseline_is_online_and_query_interface_reports_it(self):
        sentinel = self.sentinel()
        self.assertEqual(sentinel.probe(), {str(self.root): "online"})
        state = sentinel.freeze_state()
        self.assertEqual(state["state"], "online")
        self.assertFalse(state["frozen"])
        self.assertEqual(state["roots"][0]["root"], str(self.root))
        sentinel.require_writable(self.root / "library" / "new-file.bin")

    def test_empty_mount_freezes_even_though_the_directory_is_readable(self):
        sentinel = self.sentinel()
        sentinel.probe()
        self.sample.unlink()
        # 根上还剩空目录：目录可读不代表挂载正常，样本缺失即冻结（V12）。
        self.assertEqual(root_status(self.root), "ok")
        self.assertEqual(sentinel.probe(), {str(self.root): "sample_missing"})
        self.assertTrue(sentinel.freeze_state()["frozen"])
        with self.assertRaises(MountFrozenError):
            sentinel.require_writable(self.root / "library" / "next.bin")

    def test_a_root_with_no_entries_at_all_is_not_online(self):
        bare = Path(self.tmp.name).resolve() / "dropped"
        bare.mkdir()
        self.assertEqual(root_status(bare), "empty")
        self.assertFalse(root_online(bare), "掉盘后剩下的空根不算在线（V12）")
        (bare / "sample.bin").write_bytes(b"x")
        self.assertEqual(root_status(bare), "ok")
        self.assertTrue(root_online(bare))

    def test_missing_root_and_permission_loose_their_baseline(self):
        sentinel = self.sentinel()
        sentinel.probe()
        with patch.object(sentinel, "_stat", side_effect=FileNotFoundError(2, "gone")):
            self.assertEqual(sentinel.probe(), {str(self.root): "missing"})
        self.assertEqual(sentinel.freeze_state()["state"], "frozen")
        with patch.object(sentinel, "_stat", side_effect=PermissionError(13, "denied")):
            self.assertEqual(sentinel.probe(), {str(self.root): "unreachable"})

    def test_st_dev_drift_freezes_immediately(self):
        sentinel = self.sentinel()
        sentinel.probe()
        self.stat.overrides[str(self.root)] = 987654
        self.assertEqual(sentinel.probe(), {str(self.root): "st_dev_drift"})
        self.assertEqual(sentinel.freeze_state()["state"], "frozen")
        self.assertIn("st_dev", sentinel.freeze_state()["roots"][0]["detail"])

    def test_mount_source_change_freezes_until_reconciled(self):
        sentinel = self.sentinel()
        sentinel.probe()
        self.mountinfo = _mountinfo_for(self.root, "/dev/sdb1")
        self.assertEqual(sentinel.probe(), {str(self.root): "mountinfo_mismatch"})
        self.assertTrue(sentinel.freeze_state()["frozen"])
        # 挂载源复原后仍需连续两次探测通过，且在增量对账前保持阻断。
        self.mountinfo = _mountinfo_for(self.root, "/dev/sda1")
        self.assertEqual(sentinel.probe(), {str(self.root): "recovering"})
        with self.assertRaises(MountFrozenError):
            sentinel.require_writable(self.root)
        self.assertEqual(sentinel.probe(), {str(self.root): "pending_reconciliation"})
        with self.assertRaises(MountFrozenError):
            sentinel.require_writable(self.root)
        sentinel.note_reconciled()
        self.assertEqual(sentinel.freeze_state()["state"], "online")
        sentinel.require_writable(self.root)

    def test_recovery_needs_two_consecutive_passes(self):
        sentinel = self.sentinel()
        sentinel.probe()
        self.sample.unlink()
        sentinel.probe()
        self.sample.write_bytes(b"known sample")
        sentinel.probe()
        self.assertEqual(sentinel.freeze_state()["state"], "recovering")
        sentinel.probe()
        self.assertEqual(sentinel.freeze_state()["state"], "pending_reconciliation")
        self.assertEqual(FREEZE_RECOVERY_PASSES, 2)
        sentinel.note_reconciled()
        self.assertEqual(sentinel.freeze_state()["state"], "online")

    def test_root_that_was_empty_at_baseline_rejects_an_empty_root(self):
        empty_root = Path(self.tmp.name).resolve() / "fresh"
        empty_root.mkdir()
        mountinfo = _mountinfo_for(empty_root, "/dev/sdc1")
        sentinel = MountSentinel([empty_root], read_mountinfo=lambda: mountinfo)
        sentinel.probe()
        self.assertEqual(sentinel.freeze_state()["state"], "online")
        # 空根运行期仍是空：不许把零文件当作正常（第 11 章）。
        self.assertEqual(sentinel.probe(), {str(empty_root): "sample_missing"})
        self.assertTrue(sentinel.freeze_state()["frozen"])

    def test_pre_write_check_on_unregistered_path_has_no_opinion(self):
        sentinel = self.sentinel()
        sentinel.probe()
        outside = Path(self.tmp.name).resolve() / "elsewhere" / "file.bin"
        sentinel.require_writable(outside)

    def test_reachability_snapshot_maps_empty_to_reachable_and_keeps_sentinel(self):
        monitor = MountReachability(
            [MountRoot("local", "Local", "R:/media", self.root)], probe=lambda _path: "empty",
            retry_delay=0)
        self.addCleanup(monitor.stop)
        deadline = time.monotonic() + 2
        state = None
        while time.monotonic() < deadline:
            monitor.tick()
            state = monitor.summary()["sources"][0]["state"]
            if state != "checking":
                break
            time.sleep(0.005)
        self.assertEqual(state, "ok", "空根在可达性快照里仍是可读（冻结由哨兵裁决）")
        monitor.sentinel.probe()
        self.assertEqual(monitor.freeze_state()["state"], "online")
        self.assertEqual([str(root) for root in monitor.sentinel.roots], [str(self.root)])


class MountInfoParsingTests(unittest.TestCase):
    """挂载表解析：最深覆盖、八进制转义与没有覆盖行时的空结果。"""

    def test_deepest_mount_entry_wins_and_escapes_decode(self):
        text = ("25 1 0:21 / / rw - virtfs none rw\n"
                "36 25 8:1 /vol /storage rw - ext4 /dev/sda1 rw\n"
                "37 36 8:2 /dir /storage\\040library rw - ext4 /dev/sda2 rw\n")
        # `\\040` 解码成空格：挂载点是 "storage library"，目标要按解码后的路径匹配。
        self.assertEqual(mount_entry_for(Path("/storage library/x"), text),
                         (Path("/storage library"), "/dev/sda2"))
        self.assertEqual(mount_entry_for(Path("/storage/other"), text),
                         (Path("/storage"), "/dev/sda1"))
        self.assertEqual(mount_entry_for(Path("/etc/passwd"), text), (Path("/"), "none"))

    def test_entries_without_separator_are_ignored(self):
        self.assertIsNone(mount_entry_for(Path("/storage"), "not a mountinfo line"))


if __name__ == "__main__":  # pragma: no cover
    unittest.main()
