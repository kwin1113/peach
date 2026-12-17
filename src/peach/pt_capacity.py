"""实时容量预算器（T003 第 11 章「资源预算」）。

可用预算按真实文件系统 `stat.st_dev` 逐卷合并计算，公式：

    可用预算 = 卷实时可用字节 − 用户安全保留 − 在途剩余字节合计 − 临时文件预算

不维护独立的 `reservation` 预留账本表：下载器外部删种会让预留永久泄漏，在途
剩余由内存中的 `Demand` 登记表达，任务事实由账本侧（P05/P06）在恢复时重建。

扣减规则：

- T3 之前由意图（``intent``）占用，绑定后经 `handoff` 交给任务（``task``），
  交接只保留一条登记，同一对象不重复扣减。
- 派生副本（``derivative``）按计划的剩余写入量单列；已反映在卷实时可用里的
  实际分配（原件已在盘上）不再重复扣减。
- 登记的根当前读不出 `st_dev`（卷离线、重挂未完成）时进入保守桶：对每一次
  校验都计入它的剩余量——预分配不明时用保守上限。
- 挂载代次变化（同一根重挂后 `st_dev` 改变）不需要迁移登记：每次校验都按
  登记根的**当前**卷号重新归桶，剩余量自动跟随新卷。
"""
from __future__ import annotations

import os
import threading
from dataclasses import dataclass, replace
from pathlib import Path

from .pt_types import TARGET_BUSY, V1Error

#: 在途占用的三类来源：意图（T3 前）、任务（绑定后）与派生副本（复制/重校验）。
INTENT = "intent"
TASK = "task"
DERIVATIVE = "derivative"
_KINDS = frozenset({INTENT, TASK, DERIVATIVE})


@dataclass(frozen=True)
class Demand:
    """一条在途占用：计划写入位置与剩余写入字节。"""

    key: str
    root: Path
    remaining: int
    kind: str = TASK


@dataclass(frozen=True)
class Availability:
    """一次预算校验的结果；`available` 允许为负以暴露缺口。"""

    volume: int | None
    free: int
    safety_reserve: int
    temporary_budget: int
    in_flight: int
    available: int
    needed: int

    @property
    def allowed(self) -> bool:
        return self.available >= self.needed

    @property
    def deficit(self) -> int:
        return max(0, self.needed - self.available)


class CapacityInsufficient(V1Error):
    """卷可用预算不足：暂停新分配，已有做种保留（第 11 章故障表）。"""

    def __init__(self, availability: Availability):
        super().__init__(TARGET_BUSY, {
            "needed": availability.needed,
            "available": availability.available,
            "volume": availability.volume if availability.volume is not None else -1,
        }, status_code=409, message_code="errors.pt.ops.capacityInsufficient")


def _positive(remaining: int) -> int:
    return max(0, int(remaining))


class CapacityBudgeter:
    """按 `st_dev` 逐卷计算实时可用预算；登记与校验线程安全。"""

    def __init__(self, *, statvfs=None, stat=None, safety_reserve: int = 0,
                 temporary_budget: int = 0):
        self._statvfs = statvfs or os.statvfs
        self._stat = stat or os.stat
        self.safety_reserve = _positive(safety_reserve)
        self.temporary_budget = _positive(temporary_budget)
        self._demands: dict[str, Demand] = {}
        self._lock = threading.RLock()

    # —— 登记侧 ——————————————————————————————————————————

    def occupy(self, key: str, root, remaining: int, kind: str = TASK) -> Demand:
        """登记一条在途占用；同键重复登记按最后一次为准。"""
        if kind not in _KINDS:
            raise ValueError(f"unknown demand kind: {kind}")
        demand = Demand(str(key), Path(root), _positive(remaining), kind)
        with self._lock:
            self._demands[demand.key] = demand
        return demand

    def handoff(self, from_key: str, to_key: str, *, root=None, remaining: int | None = None,
                kind: str = TASK) -> Demand:
        """意图 → 任务交接：一条登记换键，剩余量与卷归属不重复扣减。

        `root` 缺省沿用原登记（下载目录未变），`remaining` 缺省沿用原剩余；
        交接后原键立即失效，同对象始终只有一条占用。
        """
        with self._lock:
            source = self._demands.get(str(from_key))
            if source is None:
                raise KeyError(f"no in-flight demand for {from_key!r}")
            handed = replace(source, key=str(to_key),
                             root=Path(root) if root is not None else source.root,
                             remaining=_positive(remaining) if remaining is not None else source.remaining,
                             kind=kind)
            self._demands.pop(str(from_key), None)
            self._demands[handed.key] = handed
            return handed

    def release(self, key: str) -> None:
        with self._lock:
            self._demands.pop(str(key), None)

    def snapshot(self) -> list[dict]:
        """当前全部在途占用（调试与状态接口用）；不触碰文件系统。"""
        with self._lock:
            return [{"key": demand.key, "root": str(demand.root),
                     "remaining": demand.remaining, "kind": demand.kind}
                    for demand in sorted(self._demands.values(), key=lambda item: item.key)]

    # —— 预算侧 ——————————————————————————————————————————

    def volume_of(self, path) -> int | None:
        """路径当前所在卷的 `st_dev`；读不出时返回 `None`（保守处理）。"""
        try:
            return self._stat(Path(path)).st_dev
        except OSError:
            return None

    def free_bytes(self, path) -> int:
        """卷实时可用字节（`statvfs` 的普通用户可用额度）。"""
        try:
            usage = self._statvfs(Path(path))
            return int(usage.f_bavail) * int(usage.f_frsize)
        except OSError:
            return 0

    def _buckets(self) -> tuple[dict[int, int], int]:
        """按登记根的当前卷号归桶；读不出卷号的进保守桶（对每次校验都计入）。"""
        per_volume: dict[int, int] = {}
        unknown = 0
        with self._lock:
            demands = tuple(self._demands.values())
        for demand in demands:
            device = self.volume_of(demand.root)
            if device is None:
                unknown += demand.remaining
            else:
                per_volume[device] = per_volume.get(device, 0) + demand.remaining
        return per_volume, unknown

    def in_flight(self, path) -> int:
        """目标所在卷的在途剩余合计（含保守桶）。"""
        per_volume, unknown = self._buckets()
        device = self.volume_of(path)
        counted = (per_volume.get(device, 0) if device is not None else 0) + unknown
        return counted

    def available(self, path) -> int:
        """第 11 章公式：卷实时可用 − 安全保留 − 在途剩余 − 临时预算。"""
        per_volume, unknown = self._buckets()
        device = self.volume_of(path)
        counted = (per_volume.get(device, 0) if device is not None else 0) + unknown
        return self.free_bytes(path) - self.safety_reserve - counted - self.temporary_budget

    def check(self, path, needed: int) -> Availability:
        """校验一次预算是否放行 `needed` 字节的新增写入。"""
        per_volume, unknown = self._buckets()
        device = self.volume_of(path)
        counted = (per_volume.get(device, 0) if device is not None else 0) + unknown
        free = self.free_bytes(path)
        available = free - self.safety_reserve - counted - self.temporary_budget
        return Availability(volume=device, free=free, safety_reserve=self.safety_reserve,
                            temporary_budget=self.temporary_budget, in_flight=counted,
                            available=available, needed=_positive(needed))

    def require(self, path, needed: int) -> Availability:
        """预算不足时抛 `CapacityInsufficient`（409，`errors.pt.ops.capacityInsufficient`）。"""
        availability = self.check(path, needed)
        if not availability.allowed:
            raise CapacityInsufficient(availability)
        return availability


#: 进程级默认预算器：P05/P06/P08 挂载时按需替换安全保留与临时预算参数。
BUDGETER = CapacityBudgeter()
