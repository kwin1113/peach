"""媒体挂载的周期快照与空挂载离线冻结；目录调用在有界的后台线程中执行。

节律和在途去重参考 OpenAver 8cc17e5 的 source_reachability（MIT，见 THIRD_PARTY_NOTICES.md）。
目录语义使用 platform.root_status；快照不替代播放与扫描的即时访问检查。

T003 第 11 章新增 `MountSentinel`：对每个已映射根在启动、每 60 秒与写前同时核验
三项指标——`/proc/self/mountinfo` 挂载源、`stat.st_dev` 卷标识、已知样本文件。任一
异常即刻进入离线冻结态，恢复需连续两次探测通过并经增量对账（`note_reconciled`）。
扫描、入库整理、资源同步与新任务提交的消费方通过 `freeze_state` /
`require_mount_writable` 查询，不得把零文件当作全库删除。
"""
from __future__ import annotations

import os
import threading
import time
from collections import Counter
from concurrent.futures import Future
from dataclasses import dataclass
from itertools import islice
from pathlib import Path, PureWindowsPath

from . import interface_text
from .platform import mount_entry_for, root_status
from .platform import read_mountinfo as default_read_mountinfo
from .pt_types import DEPENDENCY_OFFLINE, V1Error

HEALTHY_INTERVAL = 600.0
DEGRADED_INTERVAL = 60.0
PROBE_TIMEOUT = 5.0
MAX_PENDING = 4
#: 各状态给人看的说明（ADR-0159）；文字在语言资源里。
MESSAGE_CODES = {
    "ok": "labels.mountReachability.ok", "permission_denied": "labels.mountReachability.permission_denied",
    "missing": "labels.mountReachability.missing", "not_directory": "labels.mountReachability.not_directory",
    "unavailable": "labels.mountReachability.unavailable", "unmapped": "labels.mountReachability.unmapped",
    "checking": "labels.mountReachability.checking", "timeout": "labels.mountReachability.timeout",
}
SOURCE_MESSAGE_CODE = "labels.mountReachability.sourceState"


def _text(code, params=None):
    return interface_text.text(f"server:{code}", params)
FAILURES = frozenset({"permission_denied", "missing", "not_directory", "unavailable", "unmapped"})


@dataclass(frozen=True)
class MountRoot:
    location: str
    label: str
    declared: str
    path: Path | None
    root_id: str = ""
    library_id: str = ""


def source_roots() -> list[MountRoot]:
    """沿用数据库路径前缀与平台路径转换；构造检查对象时不访问挂载目录。"""
    from .config import LOCATION_ROOT_DECLARATIONS
    from .media_configuration import SOURCE_OPTIONS
    from .platform import is_unmapped, translate_ledger_path
    from . import media_identity, settings_file

    labels = dict(SOURCE_OPTIONS)
    roots = []
    for location, declared_roots in LOCATION_ROOT_DECLARATIONS.items():
        for declared in declared_roots:
            from .smb_media import resolve
            resolved = resolve(declared) or translate_ledger_path(declared)
            roots.append(MountRoot(location, labels.get(location, location), declared,
                                   None if is_unmapped(resolved) else resolved,
                                   **media_identity.ownership(settings_file.active(), declared)))
    return roots


#: 空挂载哨兵的巡检间隔与恢复所需的连续通过次数（第 11 章）。
FREEZE_INTERVAL = 60.0
FREEZE_RECOVERY_PASSES = 2
#: 一次样本搜索最多遍历的目录项与子目录数，保证巡检有界。
_SAMPLE_ENTRY_LIMIT = 256
_SAMPLE_DIR_LIMIT = 32
#: 视为离线冻结的真实失败判定；`baselining`（尚未建立基线）不算冻结——
#: 写入口有同步探测兜底，启动瞬间的未基线不应让全部消费方停摆。
FREEZE_FAILURES = frozenset({
    "missing", "unreachable", "st_dev_drift", "mountinfo_mismatch", "sample_missing"})


class MountFrozenError(V1Error):
    """挂载处于离线冻结态：扫描、整理、资源同步与新任务提交都被阻断。"""

    def __init__(self, root: Path, state: str, detail: str = ""):
        super().__init__(DEPENDENCY_OFFLINE, {"root": str(root), "state": state, "detail": detail},
                         status_code=503, message_code="errors.pt.ops.mountFrozen", retryable=True)


@dataclass(frozen=True)
class RootBaseline:
    """首次成功探测时记录的基线：卷标识、挂载源与已知样本文件。"""

    st_dev: int | None
    mount_point: Path | None
    mount_source: str | None
    sample: Path | None


@dataclass
class _RootWatch:
    verdict: str = "baselining"
    detail: str = ""
    checked_at: float | None = None
    consecutive_ok: int = 0
    baseline: RootBaseline | None = None


def _find_sample(root: Path) -> Path | None:
    """有界广度优先搜索，支持多层媒体目录，不跟随符号链接。"""
    directories = [root]
    for folder in directories:
        try:
            with os.scandir(folder) as entries:
                for item in islice(entries, _SAMPLE_ENTRY_LIMIT):
                    if item.is_file(follow_symlinks=False) and os.access(item.path, os.R_OK):
                        return Path(item.path)
                    if len(directories) < _SAMPLE_DIR_LIMIT and item.is_dir(follow_symlinks=False):
                        directories.append(Path(item.path))
        except OSError:
            continue
    return None


def _sample_readable(sample: Path | None) -> bool:
    if sample is None:
        return False
    try:
        return sample.is_file() and os.access(sample, os.R_OK)
    except OSError:
        return False


class MountSentinel:
    """空挂载三指标哨兵（第 11 章）：启动、每 60 秒、写前核验，异常即离线冻结。

    三项指标：`/proc/self/mountinfo` 覆盖挂载点的挂载源设备是否与基线一致、
    `stat.st_dev` 卷标识有无漂移、已知样本文件是否存在且可读。首次没有样本即冻结。
    挂载表不可用的平台跳过第一项，其余两项照常。恢复需连续
    `FREEZE_RECOVERY_PASSES` 次探测通过，再由消费方完成增量对账后
    `note_reconciled` 才回到在线。
    """

    def __init__(self, roots, *, interval: float = FREEZE_INTERVAL, stat=None,
                 read_mountinfo=None, clock=time.monotonic, wall_clock=time.time):
        self.roots = tuple(dict.fromkeys(Path(root) for root in roots))
        self.interval = interval
        self._stat = stat or os.stat
        self._read_mountinfo = read_mountinfo or default_read_mountinfo
        self.clock, self.wall_clock = clock, wall_clock
        self._watch: dict[Path, _RootWatch] = {root: _RootWatch() for root in self.roots}
        self._lock = threading.RLock()
        # 同根巡检与写前探测串行，避免慢探测覆盖更新的冻结状态；不同卷互不等待。
        self._probe_locks = {root: threading.Lock() for root in self.roots}
        self._stop = threading.Event()
        self._wake = threading.Event()
        self._thread: threading.Thread | None = None

    # —— 探测与状态机 ——————————————————————————————————————

    def set_roots(self, roots) -> None:
        """增量注册，保持既有根的冻结状态和探测锁，允许旧一轮在途探测结束。"""
        with self._lock:
            updated = tuple(dict.fromkeys(roots))
            for path in updated:
                self._watch.setdefault(path, _RootWatch())
                self._probe_locks.setdefault(path, threading.Lock())
            self.roots = updated
            self._wake.set()

    def _probe_root(self, root: Path, watch: _RootWatch) -> tuple[str, str, RootBaseline | None]:
        """执行三指标校验；返回 (判定, 说明, 新基线)。基线只在首次成功时建立。"""
        try:
            st_dev = self._stat(root).st_dev
        except FileNotFoundError:
            return "missing", "root disappeared", None
        except OSError as exc:
            return "unreachable", str(exc), None
        mountinfo_text = self._read_mountinfo()
        entry = mount_entry_for(root, mountinfo_text) if mountinfo_text else None
        if watch.baseline is None:
            sample = _find_sample(root)
            if not _sample_readable(sample):
                return "sample_missing", "no readable sample at startup", None
            return "ok", "baseline established", RootBaseline(
                st_dev, entry[0] if entry else None, entry[1] if entry else None, sample)
        baseline = watch.baseline
        if st_dev != baseline.st_dev:
            return "st_dev_drift", f"st_dev {baseline.st_dev} -> {st_dev}", None
        if baseline.mount_source is not None:
            # 启动后丢失原有挂载表证据也要冻结；不具备挂载表的平台不建立该指标。
            if entry is None or entry != (baseline.mount_point, baseline.mount_source):
                current = entry[1] if entry else None
                return "mountinfo_mismatch", f"mount source {baseline.mount_source} -> {current}", None
        if not _sample_readable(baseline.sample):
            return "sample_missing", "known sample is gone or unreadable", None
        return "ok", "", None

    def _apply(self, root: Path, verdict: str, detail: str, baseline: RootBaseline | None) -> None:
        watch = self._watch[root]
        watch.detail, watch.checked_at = detail, self.wall_clock()
        if verdict != "ok":
            watch.verdict, watch.consecutive_ok = verdict, 0
            return
        if watch.baseline is None and baseline is not None:
            # 若初次探测已经失败，样本出现后仍须通过恢复计数和增量对账。
            watch.baseline = baseline
        if watch.verdict in ("online", "baselining"):
            watch.verdict = "online"
            watch.consecutive_ok = min(watch.consecutive_ok + 1, FREEZE_RECOVERY_PASSES)
            return
        watch.consecutive_ok += 1
        if watch.consecutive_ok >= FREEZE_RECOVERY_PASSES:
            watch.verdict = "pending_reconciliation"
        else:
            watch.verdict = "recovering"

    def _refresh(self, root: Path) -> tuple[str, str]:
        """在状态锁外访问文件系统；巡检和写前检查共用同一份基线。"""
        with self._probe_locks[root]:
            with self._lock:
                snapshot = _RootWatch(baseline=self._watch[root].baseline)
            verdict, detail, baseline = self._probe_root(root, snapshot)
            with self._lock:
                self._apply(root, verdict, detail, baseline)
                return self._watch[root].verdict, detail

    def probe(self) -> dict[str, str]:
        """同步探测每个注册根。"""
        return {str(root): self._refresh(root)[0] for root in self.roots}

    def note_reconciled(self, root: Path | None = None) -> None:
        """增量对账完成：`pending_reconciliation` 的根回到在线，其余状态不动。"""
        with self._lock:
            targets = [root] if root is not None else list(self._watch)
            for target in targets:
                watch = self._watch.get(target)
                if watch is not None and watch.verdict == "pending_reconciliation":
                    watch.verdict, watch.consecutive_ok = "online", FREEZE_RECOVERY_PASSES

    # —— 查询接口（供扫描/整理/资源同步调用） ————————————————

    def freeze_state(self, root: Path | None = None) -> dict:
        """冻结查询接口：整体状态、逐根判定与最近探测时间。"""
        with self._lock:
            rows = [{"root": str(target), "state": watch.verdict, "detail": watch.detail,
                     "checked_at": watch.checked_at}
                    for target, watch in sorted(self._watch.items(), key=lambda item: str(item[0]))
                    if target in self.roots and (root is None or target == root)]
            verdicts = [row["state"] for row in rows]
        if not rows:
            overall = "online"
        elif any(state in FREEZE_FAILURES for state in verdicts):
            overall = "frozen"
        elif "recovering" in verdicts:
            overall = "recovering"
        elif "pending_reconciliation" in verdicts:
            overall = "pending_reconciliation"
        elif "baselining" in verdicts:
            overall = "baselining"
        else:
            overall = "online"
        return {"state": overall, "frozen": overall != "online", "roots": rows}

    def _covering(self, path: Path) -> Path | None:
        """覆盖 `path` 的已注册根（最长前缀）；未注册返回 `None`（本哨兵不设意见）。"""
        best: Path | None = None
        for root in self.roots:
            if path == root or root in path.parents:
                if best is None or len(root.parts) > len(best.parts):
                    best = root
        return best

    def require_writable(self, path, *, reconcile: bool = False) -> None:
        """普通写入只允许在线根。待对账时仅允许对整个注册根做增量核对。"""
        target = self._covering(Path(path))
        if target is None:
            return
        state, detail = self._refresh(target)
        if reconcile and Path(path) == target and state == "pending_reconciliation":
            return
        if state != "online":
            raise MountFrozenError(target, state, detail)

    # —— 周期巡检 ——————————————————————————————————————————

    def start(self) -> None:
        with self._lock:
            if self._thread is not None or self._stop.is_set():
                return
            self._thread = threading.Thread(target=self._loop, name="PeachMountSentinel", daemon=True)
            self._thread.start()

    def stop(self) -> None:
        self._stop.set()
        self._wake.set()
        thread = self._thread
        if thread is not None:
            thread.join(timeout=2)

    def _loop(self) -> None:
        while not self._stop.is_set():
            self._wake.clear()
            try:
                self.probe()
            except Exception:  # noqa: BLE001 - 巡检异常不能杀死哨兵线程
                pass
            self._wake.wait(self.interval)


@dataclass
class _Probe:
    state: str = "checking"
    checked_at: float | None = None
    due: float = float("-inf")
    started: float = 0.0
    pending: Future | None = None


class MountReachability:
    """正常十分钟、异常一分钟；一次否定结果隔一秒复查后才确认故障。"""

    def __init__(self, roots, *, probe=root_status, clock=time.monotonic,
                 wall_clock=time.time, retry_delay=1.0, timeout=PROBE_TIMEOUT,
                 sentinel: MountSentinel | None = None):
        self.roots = tuple(roots)
        self.probe, self.clock, self.wall_clock = probe, clock, wall_clock
        self.retry_delay, self.timeout = retry_delay, timeout
        self._states = {root.path: _Probe() for root in self.roots if root.path is not None}
        self._lock = threading.RLock()
        self._stop = threading.Event()
        #: 探测完成或停止时叫醒调度线程；其余时间睡到最近的到期点或超时点。
        self._wake = threading.Event()
        self._thread: threading.Thread | None = None
        #: 空挂载三指标哨兵（第 11 章）；可达性快照照旧，冻结判定以它为准。
        self.sentinel = sentinel if sentinel is not None else MountSentinel(
            # 原生 SMB 资源无本机 st_dev，沿用其专用可达性处理。
            root.path for root in self.roots if isinstance(root.path, Path))

    def start(self) -> None:
        with self._lock:
            if self._thread is not None or self._stop.is_set():
                return
            self._thread = threading.Thread(target=self._loop, name="PeachMountStatus", daemon=True)
            self._thread.start()
        self.sentinel.start()

    def stop(self) -> None:
        self._stop.set()
        self._wake.set()
        thread = self._thread
        if thread is not None:
            thread.join(timeout=2)
        self.sentinel.stop()

    def freeze_state(self, root: Path | None = None) -> dict:
        """空挂载离线冻结的查询接口；扫描、整理与资源同步在动作前调用。"""
        return self.sentinel.freeze_state(root)

    def set_staging_roots(self, roots) -> None:
        """更新下载监控根，播放后端与挂载监控使用同一快照。"""
        with self._lock:
            base = tuple(root for root in self.roots if root.location != 'pt_staging')
            staged = tuple(MountRoot('pt_staging', 'PT', item.declared, item.path,
                                     item.root_id, item.library_id) for item in roots)
            self.roots = base + staged
            self._states = {root.path: self._states.get(root.path, _Probe())
                            for root in self.roots if root.path is not None}
            self.sentinel.set_roots(self._states)
            self._wake.set()

    def require_source_writable(self, location: str, declared: str = "") -> None:
        """按来源和可选账本根匹配真实挂载，下载器端路径不能当成本机路径。"""
        for root in self.roots:
            if root.location != location:
                continue
            if declared and PureWindowsPath(root.declared) != PureWindowsPath(declared):
                continue
            if root.path is None:
                raise MountFrozenError(Path(root.declared), "unmapped")
            if isinstance(root.path, Path):
                self.require_mount_writable(root.path)

    def require_mount_writable(self, path) -> None:
        """写前三指标校验；冻结或恢复未完成时抛 `MountFrozenError`（503，可重试）。"""
        self.sentinel.require_writable(path)

    def _loop(self) -> None:
        while not self._stop.is_set():
            # 先清再算：计算期间完成的探测会让下面的等待立即返回。
            self._wake.clear()
            self._wake.wait(self.tick())

    def _read(self, path: Path, future: Future) -> None:
        try:
            state = self.probe(path)
            if state != "ok" and not self._stop.wait(self.retry_delay):
                state = self.probe(path)
            if state not in FAILURES and state != "ok":
                state = "unavailable"
            future.set_result(state)
        except Exception:
            # 未知异常不能直接作为两次文件系统失败的证据。
            future.set_result("checking")

    def tick(self) -> float | None:
        """收集完成的结果并启动到期探测；文件系统操作始终不占此线程。

        返回距最近到期点或超时点的秒数；没有可等的时间点时返回 None，等探测完成叫醒。
        """
        with self._lock:
            if self._stop.is_set():
                return None
            now = self.clock()
            for entry in self._states.values():
                if entry.pending is None:
                    continue
                if entry.pending.done():
                    entry.state = entry.pending.result()
                    entry.checked_at = self.wall_clock()
                    entry.pending = None
                    interval = HEALTHY_INTERVAL if entry.state == "ok" else DEGRADED_INTERVAL
                    entry.due = now + interval
                elif now - entry.started >= self.timeout:
                    # 保留 future；底层 scandir 未返回时绝不开第二个同路径探测。
                    entry.state = "timeout"
            slots = MAX_PENDING - sum(entry.pending is not None for entry in self._states.values())
            for path, entry in self._states.items():
                if slots <= 0:
                    break
                if entry.pending is not None or now < entry.due:
                    continue
                future = Future()
                future.add_done_callback(lambda _future: self._wake.set())
                entry.pending, entry.started = future, now
                worker = threading.Thread(target=self._read, args=(path, future),
                                          name="PeachMountProbe", daemon=True)
                try:
                    worker.start()
                except RuntimeError:
                    entry.pending = None
                    entry.state = "checking"
                    entry.due = now + DEGRADED_INTERVAL
                slots -= 1
            wake = None
            for entry in self._states.values():
                if entry.pending is not None:
                    # 已超时的探测只等它完成时的回调。
                    moment = entry.started + self.timeout if entry.state != "timeout" else None
                else:
                    # 名额占满时，到期的根要等某个探测完成腾出名额，同样由回调叫醒。
                    moment = entry.due if slots > 0 else None
                if moment is not None and (wake is None or moment < wake):
                    wake = moment
            return None if wake is None else max(0.0, wake - now)

    def sources(self) -> list[dict]:
        """纯内存读取；来源接口保留数据库路径前缀，公开健康摘要不携带路径。"""
        grouped: dict[str, dict] = {}
        with self._lock:
            for root in self.roots:
                entry = self._states.get(root.path)
                state = entry.state if entry is not None else "unmapped"
                online = True if state == "ok" else False if state in FAILURES else None
                row = grouped.setdefault(root.location, {
                    "location": root.location, "label": root.label, "roots": [],
                })
                row["roots"].append({
                    "root_id": root.root_id, "library_id": root.library_id,
                    "declared": root.declared,
                    "resolved": str(root.path) if root.path is not None else None,
                    "mapped": root.path is not None, "online": online, "state": state,
                    "message": _text(MESSAGE_CODES[state]), "message_code": MESSAGE_CODES[state],
                    "checked_at": entry.checked_at if entry else None,
                })
        for row in grouped.values():
            roots = row["roots"]
            failed = next((root for root in roots if root["online"] is False), None)
            unknown = next((root for root in roots if root["online"] is None), None)
            status = failed or unknown
            # 来源名是用户起的，原样作参数；状态说明嵌成另一句，按同一语言渲染。
            params = {"label": row["label"], "state": {"code": status["message_code"]}} if status else {}
            row.update(mapped=all(root["mapped"] for root in roots),
                       online=True if any(root["online"] is True for root in roots) else None if unknown else False,
                       state=status["state"] if status else "ok",
                       message=_text(SOURCE_MESSAGE_CODE, params) if status else "",
                       message_code=SOURCE_MESSAGE_CODE if status else None, message_params=params,
                       checked_at=min((root["checked_at"] for root in roots
                                       if root["checked_at"] is not None), default=None))
        return list(grouped.values())

    def summary(self) -> dict:
        rows = [{key: row[key] for key in ("location", "label", "online", "state", "message", "message_code",
                                           "message_params", "checked_at")}
                for row in self.sources()]
        failed = [row for row in rows if row["state"] in FAILURES]
        return {"state": "degraded" if failed else "checking" if any(
            row["online"] is None for row in rows) else "ok", "sources": rows,
            "warnings": [row["message"] for row in failed],
            "warning_codes": [{"code": row["message_code"], "params": row["message_params"]} for row in failed]}

    def status_counts(self) -> dict[str, int]:
        """Snapshot root outcomes without serializing paths or user-defined source names."""
        with self._lock:
            return dict(Counter(self._states[root.path].state if root.path in self._states else "unmapped"
                                for root in self.roots))
