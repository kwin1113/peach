"""本地文件变更经过去抖、稳定性检查与持久化重试后定向入库。"""
from __future__ import annotations

import json
import logging
import os
import sqlite3
import sys
import threading
import time
from dataclasses import dataclass, field
from pathlib import Path, PureWindowsPath
from typing import Callable

from .fsutil import atomic_write_text
from .repository import in_background
from .discovery_rules import system_path
from . import interface_text, media_io
from .user_messages import UserValueError

LOGGER = logging.getLogger(__name__)

#: 最后一次事件之后至少静置这么久才第一次探测。
DEBOUNCE_SECONDS = 5.0
#: 两次大小探测之间隔多久。相等才算写完。
SETTLE_SECONDS = 4.0
#: 一条路径最多在队列里待这么久。一直在长大的大文件由全量扫描接手。
SETTLE_TIMEOUT_SECONDS = 1800.0
#: 队列里最多存这么多条待办。事件风暴（整目录移动、批量下载完成）会一次送来几万条，
#: 超出之后新键直接丢弃并计数——丢掉的那些正是全量扫描存在的理由。
MAX_PENDING = 4096
#: 登记的并发上限：一个工作线程，串行调 `ingest_path`。账本是单写者，放开并发只会
#: 把 SQLite 的写锁冲突搬到这里来。
MAX_WORKERS = 1
#: 待办清单落盘的最短间隔。事件风暴时每来一条就重写一遍几千条的清单不值得；进程被强行结束时
#: 最多丢这么久之内收下的。
JOURNAL_SECONDS = 2.0
#: 设置页保存后最多等本地监视起好这么久再回话；每个来源判在线要起一个读取子进程。
LOCAL_START_WAIT_SECONDS = 5.0
#: 待办清单的落点，与设置同在状态目录。
PENDING_FILENAME = "push-discovery-pending.json"

#: 下载中、转码中或编辑器留下的半成品。这些名字不该进账本，等它改成最终名字再说。
IGNORED_SUFFIXES = frozenset({
    ".tmp", ".temp", ".part", ".partial", ".crdownload", ".download", ".downloading",
    ".!qb", ".!ut", ".aria2", ".bak", ".swp",
})
SETTINGS_FILENAME = "push-discovery.json"
def ignored(path: str) -> bool:
    """系统目录、系统文件与半成品不进入登记队列。"""
    from .pt_protection import is_transient_media_file
    if system_path(path) or is_transient_media_file(path):
        return True
    lowered = PureWindowsPath(path).name.casefold()
    return os.path.splitext(lowered)[1] in IGNORED_SUFFIXES



# ---------------------------------------------------------------- 去抖队列


@dataclass
class _Pending:
    location: str
    path: str
    #: 最早可以探测的时刻。每来一次同路径的事件就往后推。
    due: float
    #: 上一次探测到的大小；`None` 表示还没探测过。
    size: int | None = None
    first_seen: float = 0.0
    move_from: str | None = None


@dataclass
class QueueCounters:
    submitted: int = 0
    ingested: int = 0
    missing: int = 0
    dropped: int = 0
    timed_out: int = 0
    failed: int = 0


class DiscoveryQueue:
    """两条通道共用的去抖队列。

    `tick` 是纯粹的推进一步：调用方给当前时刻，它把到期的那些探测一遍、该登记的登记。
    工作线程只是按 `tick` 报回的下一次到期时间去睡，所以整套判定在测试里可以用假时钟
    一格一格走完，不必真的等几秒。
    """

    def __init__(
        self, ingest: Callable[[str, str], bool], probe: Callable[[str, str], int | None], *,
        debounce: float = DEBOUNCE_SECONDS, settle: float = SETTLE_SECONDS,
        timeout: float = SETTLE_TIMEOUT_SECONDS, max_pending: int = MAX_PENDING,
        journal: Path | None = None, journal_seconds: float = JOURNAL_SECONDS,
        probe_many: Callable[[list[tuple[str, str]]], list] | None = None,
    ):
        self.ingest = ingest
        self.probe = probe
        #: 一次探一批，按序回大小、None 或 OSError；给了就不再逐条调 `probe`。
        self.probe_many = probe_many
        self.debounce = debounce
        self.settle = settle
        self.timeout = timeout
        self.max_pending = max_pending
        #: 待办清单落盘的文件；`None` 时只在内存里（测试与只读端）。
        self.journal = Path(journal) if journal is not None else None
        self.journal_seconds = journal_seconds
        self.counters = QueueCounters()
        self._pending: dict[tuple[str, str], _Pending] = {}
        self._lock = threading.Lock()
        self._wake = threading.Condition(self._lock)
        self._thread: threading.Thread | None = None
        self._stopping = False
        #: 内存里的待办与上次落盘的不一样了。
        self._dirty = False
        self._flushed_at = float("-inf")
        self.last_path = ""
        self.last_ingested_at: float | None = None
        self.last_error = ""

    # -- 入口

    def submit(self, location: str, path: str, now: float, *, move_from=None) -> bool:
        """放一条待办进来；同一条路径再来只是把到期时间往后推。"""
        # 文件事件及重启恢复共用此入口。旧版队列可能仍有外部通知。
        if location != "local":
            return False
        key = (location, path)
        with self._wake:
            if move_from:
                original = self._pending.pop((location, move_from), None)
                move_from = original.move_from or move_from if original else move_from
            entry = self._pending.get(key)
            if entry is None:
                if len(self._pending) >= self.max_pending:
                    self.counters.dropped += 1
                    return False
                self._pending[key] = _Pending(location, path, now + self.debounce,
                                              first_seen=now, move_from=move_from)
                self._dirty = True
            else:
                # 又写了一次：静置窗口重新开始，大小也重新测。
                entry.due = now + self.debounce
                entry.size = None
                if move_from:
                    entry.move_from = move_from
            # 改名会摘掉旧路径那一条、也可能改写这一条的来处，清单都要重写。
            self._dirty = self._dirty or move_from is not None
            self.counters.submitted += 1
            self._wake.notify()
        return True

    # -- 推进

    def due_at(self) -> float | None:
        with self._lock:
            return min((entry.due for entry in self._pending.values()), default=None)

    def tick(self, now: float) -> int:
        """把到期的待办推进一步，返回这一轮实际登记的条数。"""
        with self._lock:
            ready = [entry for entry in self._pending.values() if entry.due <= now]
        live = []
        for entry in ready:
            if now - entry.first_seen > self.timeout:
                self._forget(entry)
                self.counters.timed_out += 1
            else:
                live.append(entry)
        done = 0
        for entry, size in zip(live, self._sizes(live)):
            done += self._advance(entry, now, size)
        return done

    def _sizes(self, entries: list[_Pending]) -> list:
        """这一轮到期各条的大小：数字、None（明确不在）或 OSError（没答上）。"""
        if self.probe_many is not None:
            return self.probe_many([(entry.location, entry.path) for entry in entries])
        sizes = []
        for entry in entries:
            try:
                sizes.append(self.probe(entry.location, entry.path))
            except OSError as error:
                sizes.append(error)
        return sizes

    def _advance(self, entry: _Pending, now: float, size) -> int:
        if isinstance(size, OSError):
            # 读不了、超时：不知道文件在不在，不当成没了。隔一个静置窗口再测，
            # 一直答不上就由 `timeout` 交回全量扫描。
            with self._lock:
                entry.size = None
                entry.due = now + self.settle
            return 0
        if size is None:
            self._forget(entry)
            self.counters.missing += 1
            return 0
        if entry.size != size:
            # 还在写：记下这次的大小，隔一个静置窗口再测。
            with self._lock:
                entry.size = size
                entry.due = now + self.settle
            return 0
        self._forget(entry)
        return self._ingest(entry)

    def _ingest(self, entry: _Pending) -> int:
        try:
            wrote = (self.ingest(entry.location, entry.path, entry.move_from) if entry.move_from
                     else self.ingest(entry.location, entry.path))
        except Exception as error:  # 一条路径失败不该带走整条队列
            LOGGER.exception("Push discovery registration failed: %s", entry.path)
            self.counters.failed += 1
            self.last_error = str(error)
            return 0
        if not wrote:
            self.counters.missing += 1
            return 0
        self.counters.ingested += 1
        self.last_path = entry.path
        self.last_ingested_at = time.time()
        self.last_error = ""
        return 1

    def _forget(self, entry: _Pending) -> None:
        with self._lock:
            if self._pending.pop((entry.location, entry.path), None) is not None:
                self._dirty = True

    # -- 落盘

    def restore(self, now: float) -> int:
        """把上次落盘的待办放回队列，返回放回几条。去抖与稳定判定从头来：上次记的时刻是
        上一个进程的单调时钟，搬过来没有意义。"""
        if self.journal is None:
            return 0
        try:
            rows = json.loads(self.journal.read_text(encoding="utf-8"))
        except FileNotFoundError:
            return 0
        except (OSError, ValueError):
            LOGGER.warning("Could not read the push discovery queue, skipping: %s", self.journal)
            return 0
        restored = 0
        for row in rows if isinstance(rows, list) else ():
            if not isinstance(row, dict):
                continue
            location, path = row.get("location"), row.get("path")
            move_from = row.get("move_from")
            if not (isinstance(location, str) and isinstance(path, str) and location and path):
                continue
            restored += self.submit(location, path, now,
                                    move_from=move_from if isinstance(move_from, str) and move_from else None)
        return restored

    def flush(self, now: float | None = None) -> None:
        """有变化就把待办清单整份写下；队列空了就删掉文件。"""
        if self.journal is None:
            return
        with self._lock:
            if not self._dirty:
                return
            rows = [{"location": entry.location, "path": entry.path,
                     **({"move_from": entry.move_from} if entry.move_from else {})}
                    for entry in self._pending.values()]
            self._dirty = False
            self._flushed_at = time.monotonic() if now is None else now
        try:
            if rows:
                atomic_write_text(self.journal, json.dumps(rows, ensure_ascii=False))
            else:
                self.journal.unlink(missing_ok=True)
        except OSError:
            LOGGER.warning("Could not write the push discovery queue: %s", self.journal, exc_info=True)
            with self._lock:
                self._dirty = True

    def _flush_due(self, now: float) -> float | None:
        """下一次该落盘的时刻；没有变化返回 None。调用方持锁。"""
        if self.journal is None or not self._dirty:
            return None
        return self._flushed_at + self.journal_seconds

    # -- 工作线程

    def start(self) -> None:
        if self._thread is not None:
            return
        self._stopping = False
        self._thread = threading.Thread(
            target=in_background(self._loop), name="PeachPushDiscovery", daemon=True)
        self._thread.start()

    def stop(self) -> None:
        thread = self._thread
        if thread is None:
            return
        with self._wake:
            self._stopping = True
            self._wake.notify_all()
        thread.join(timeout=5)
        self._thread = None
        self.flush()

    def _loop(self) -> None:
        while True:
            with self._wake:
                if self._stopping:
                    return
                now = time.monotonic()
                due = min((entry.due for entry in self._pending.values()), default=None)
                moments = [moment for moment in (due, self._flush_due(now)) if moment is not None]
                delay = max(0.0, min(moments) - now) if moments else None
                if delay is None or delay > 0:
                    self._wake.wait(delay)
                if self._stopping:
                    return
            now = time.monotonic()
            self.tick(now)
            with self._lock:
                flush_at = self._flush_due(now)
            if flush_at is not None and flush_at <= now:
                self.flush(now)

    def snapshot(self) -> dict:
        with self._lock:
            pending = len(self._pending)
        return {
            "pending": pending,
            "submitted": self.counters.submitted,
            "ingested": self.counters.ingested,
            "missing": self.counters.missing,
            "dropped": self.counters.dropped,
            "timed_out": self.counters.timed_out,
            "failed": self.counters.failed,
            "last_path": self.last_path,
            "last_ingested_at": self.last_ingested_at,
            "last_error": self.last_error,
        }


# ---------------------------------------------------------------- 本地监听设置


@dataclass(frozen=True)
class PushDiscoveryConfig:
    # 新安装默认监听，损坏的配置保守停用。
    enabled: bool = False
    #: 本地来源的文件系统事件通道。
    watch_local: bool = True
    def payload(self) -> dict:
        return {
            "enabled": self.enabled, "watch_local": self.watch_local,
        }


class PushDiscoverySettings:
    """只读取本地开关，忽略旧版本留下的通知配置。"""

    def __init__(self, state_root: Path):
        self.path = Path(state_root) / SETTINGS_FILENAME

    def load(self, declared_roots) -> PushDiscoveryConfig:
        try:
            payload = json.loads(self.path.read_text(encoding="utf-8"))
        except FileNotFoundError:
            return PushDiscoveryConfig(enabled=True)
        except (OSError, ValueError):
            LOGGER.warning("Could not read push discovery settings, using defaults: %s", self.path)
            return PushDiscoveryConfig()
        if not isinstance(payload, dict):
            return PushDiscoveryConfig()
        return PushDiscoveryConfig(
            enabled=payload.get("enabled") is True,
            watch_local=payload.get("watch_local") is not False,
        )

    def save(self, body: dict, declared_roots) -> PushDiscoveryConfig:
        if not isinstance(body, dict):
            raise ValueError("settings must be an object")
        config = PushDiscoveryConfig(
            enabled=body.get("enabled") is True,
            watch_local=body.get("watch_local") is not False,
        )
        atomic_write_text(
            self.path,
            json.dumps(config.payload(), ensure_ascii=False, indent=2) + "\n")
        return config


@dataclass
class ChannelState:
    """一条通道此刻在不在，以及为什么不在。"""
    running: bool = False
    message: str = ""
    roots: tuple[str, ...] = field(default_factory=tuple)
    #: `message` 那一句的 code 与参数（ADR-0159）；`message` 是 zh-CN 原文。
    message_code: str = ""
    message_params: dict = field(default_factory=dict)

    @classmethod
    def stopped(cls, name: str, **params) -> "ChannelState":
        code = f"labels.pushDiscovery.{name}"
        return cls(False, interface_text.text(f"server:{code}", params), message_code=code, message_params=params)


class PushDiscoveryService:
    """管理本地监听、待写队列和定向登记。

    `start()` 自己判断开关：调用方（`api.lifespan`）无条件调用它，开关关着就什么也不做。
    """

    def __init__(
        self, *, state_root: Path, db_path: Path,
        declared_roots, mounts, available: bool = True,
        debounce: float = DEBOUNCE_SECONDS, settle: float = SETTLE_SECONDS,
        ffprobe: Callable[[], object] | None = None,
        after_ingest: Callable[[], None] | None = None,
    ):
        self.settings = PushDiscoverySettings(state_root)
        #: 取 ffprobe 的回调，登记完视频当场探时长用；每次现取，装上 FFmpeg 不必重启。
        self.ffprobe = ffprobe
        #: 登记落库之后调一次。入库走 `scan` 自己的连接，不经过 `write_transaction`，
        #: 服务里的聚合缓存靠它作废，新文件才会立刻出现在统计与复核里。
        self.after_ingest = after_ingest
        self.db_path = Path(db_path)
        self.declared_roots = {key: tuple(value) for key, value in declared_roots.items() if key == "local"}
        self.mounts = {key: tuple(value) for key, value in mounts.items() if key == "local"}
        self.available = bool(available)
        self.config = self.settings.load(self.declared_roots)
        self.queue = DiscoveryQueue(
            self._ingest, self._probe, debounce=debounce, settle=settle,
            journal=Path(state_root) / PENDING_FILENAME, probe_many=self._probe_many)
        self.local_channel = ChannelState()
        self._observer = None
        self._lock = threading.Lock()
        #: 后台起本地监视那一次的线程；`_generation` 在每次 `stop` 时加一，
        #: 起完时代数已经变了，说明这一份监视没人要了。
        self._opening: threading.Thread | None = None
        self._generation = 0
        self._local_lock = threading.Lock()


    # -- 出口：两条通道最后都走这里

    def _local_directory(self, location: str, path: str):
        """账本路径所在目录的本机形态（`Path` 或 SMB 目录）。"""
        from .scan import walk_root_for
        return walk_root_for(location, str(PureWindowsPath(path).parent),
                             declared_roots=self.declared_roots, mounts=self.mounts)

    def _local_path(self, location: str, path: str) -> Path:
        return self._local_directory(location, path) / PureWindowsPath(path).name

    def _probe(self, location: str, path: str) -> int | None:
        """文件大小；明确不在回 None。读不了、超时照常抛 OSError，由队列过一会儿再测。

        stat 放进可终止的子进程：无响应的挂载只拖住这一条，队列线程到期就回来。
        """
        try:
            return media_io.file_stat(self._local_path(location, path)).st_size
        except (FileNotFoundError, NotADirectoryError, ValueError):
            return None

    def _probe_many(self, items: list[tuple[str, str]]) -> list:
        """一轮到期的几条一起探：同一目录里有两条以上就列一次目录拿大小，其余逐条 stat。

        每次读取都起一个子进程；整目录批量落地时逐条 stat 会让队列排上几十秒。
        目录里按名字找不到的那条（大小写、Unicode 形态不一）再单独 stat 一次，不据此判它不在。
        """
        sizes: list = [None] * len(items)
        groups: dict[str, tuple[object, list[tuple[int, str, str]]]] = {}
        for index, (location, path) in enumerate(items):
            try:
                directory = self._local_directory(location, path)
            except ValueError:
                continue
            groups.setdefault(str(directory), (directory, []))[1].append((index, location, path))
        for directory, members in groups.values():
            found = {}
            if len(members) > 1:
                try:
                    found = {entry.name: entry for entry in media_io.directory_entries(directory)}
                except (FileNotFoundError, NotADirectoryError):
                    continue
                except OSError as error:
                    for index, _location, _path in members:
                        sizes[index] = error
                    continue
            for index, location, path in members:
                entry = found.get(PureWindowsPath(path).name)
                try:
                    if entry is None:
                        sizes[index] = self._probe(location, path)
                    elif not entry.is_dir():
                        sizes[index] = entry.stat().st_size
                except OSError as error:
                    sizes[index] = error
        return sizes

    def _ingest(self, location: str, path: str, move_from=None, *, notify: bool = True) -> bool:
        from .record_rehome import reattach_in
        from .scan import ingest_path
        result = ingest_path(self.db_path, location, path,
                             declared_roots=self.declared_roots, mounts=self.mounts, move_from=move_from)
        # 附属文件按「处理完了」计：文件在，只是按规则不登记，不是「文件不在」。
        if result.found and not result.sidecar:
            self._measure(location, path)
            # 登记时已按番号接回过一轮；探到时长之后，要靠时长分辨的那几条再判一次。
            reattach_in(self.db_path, [result.asset_id] if result.new else [])
            if notify and result.new and not move_from and result.asset_id:
                self._notify(result.asset_id)
        if result.found and self.after_ingest:
            self.after_ingest()
        return result.found

    def _notify(self, asset_id: int) -> None:
        """新登记的是一部影片时记一条入库通知，页面据此弹 toast（`ingest_notices`）。

        只为仍被本地下载器跟踪的任务去重，历史任务不能压掉新文件通知。
        """
        from contextlib import closing
        from .downloads import LOCAL_TASK_SQL

        from .catalog_rules import normalise_code_key, release_code_from_filename
        from .ingest_notices import NOTICES
        with closing(sqlite3.connect(self.db_path)) as connection:
            row = connection.execute("SELECT code,path FROM asset WHERE id=? AND medium='video'",
                                     (asset_id,)).fetchone()
            if row is None:
                return
            # 刚登记时番号还没采集，按文件名认。
            name = PureWindowsPath(row[1]).name
            code = row[0] or release_code_from_filename(name) or ""
            downloading = bool(code) and any(
                normalise_code_key(task_code) == normalise_code_key(code) for (task_code,) in connection.execute(
                    "SELECT code FROM download_task WHERE code IS NOT NULL AND code<>''"
                    f" AND {LOCAL_TASK_SQL} AND state NOT IN ('failed','cancelled')"))
        if not downloading:
            NOTICES.add("discovered", int(asset_id), code or PureWindowsPath(name).stem)

    def _measure(self, location: str, path: str) -> None:
        """登记完顺手探时长与分辨率。探不成不影响这一条已经入库，全量扫描还会再补。"""
        from .media_probe import probe_path
        choice = self.ffprobe() if self.ffprobe else None
        try:
            probe_path(self.db_path, str(choice.path) if choice else None, location, path)
        except sqlite3.Error:
            LOGGER.exception("Push discovery duration probe failed: %s", path)

    def submit(self, location: str, path: str) -> bool:
        if ignored(path):
            return False
        return self.queue.submit(location, path, time.monotonic())

    def submit_move(self, location, old, new, *, directory=False):
        if location != "local" or ignored(new):
            return
        if directory:
            from .media_folders import path_predicate
            from contextlib import closing
            scope, parameters = path_predicate(location, old)
            with closing(sqlite3.connect(self.db_path)) as connection:
                paths = [row[0] for row in connection.execute('SELECT a.path FROM asset a WHERE '+scope, parameters)]
            for path in paths:
                tail = PureWindowsPath(path).relative_to(PureWindowsPath(old))
                self.submit_move(location, path, str(PureWindowsPath(new) / tail))
            return
        self.queue.submit(location, new, time.monotonic(), move_from=old)

    def ingest_now(self, location: str, path: str) -> bool:
        """定向登记一条路径，不经去抖队列，开关关着也照样登记。

        下载完成时可主动调用，文件不存在返回假。
        """
        if location != "local" or ignored(path):
            return False
        # 整理完成时另有通知。
        return self._ingest(location, path, notify=False)

    def _local_roots(self) -> list[tuple[str, str, Path]]:
        """匹配本机可监听的目录，网络共享继续使用扫描。"""
        from .scan import walk_root_for
        found: list[tuple[str, str, Path]] = []
        for root in self.declared_roots.get("local", ()):
            try:
                directory = walk_root_for(
                    "local", root, declared_roots=self.declared_roots, mounts=self.mounts)
            except ValueError:
                continue
            from .smb_media import SmbResource
            if isinstance(directory, SmbResource):
                continue
            if os.name == 'nt':
                import ctypes
                if ctypes.windll.kernel32.GetDriveTypeW(str(Path(directory).anchor)) == 4:
                    continue
            try:
                online = media_io.root_online(directory)
            except OSError:
                # 挂死的挂载到期没答上：这一处先不监视，其余来源照常。
                online = False
            if online:
                found.append(("local", root, directory))
        return found

    def start(self) -> None:
        if not (self.available and self.config.enabled):
            return
        self.queue.restore(time.monotonic())
        self.queue.start()
        self._start_local()

    def _start_local(self) -> None:
        """本地监视在后台线程里起：判来源在线、`schedule` 与 `start` 都要碰来源目录，
        挂死的挂载不能拖住服务启动与设置页保存。"""
        if not self.config.watch_local:
            self.local_channel = ChannelState.stopped("localOff")
            return
        with self._local_lock:
            generation = self._generation
        opening = threading.Thread(target=in_background(self._open_local), args=(generation,),
                                   name="PeachPushDiscoveryWatch", daemon=True)
        self._opening = opening
        opening.start()

    def _open_local(self, generation: int) -> None:
        observer, state = self._watch()
        with self._local_lock:
            current = generation == self._generation
            if current:
                self._observer = observer
                self.local_channel = state
        if observer is not None and not current:
            # 起到一半服务已经停了或换了设置：这一份没人要。
            observer.stop()
            observer.join(timeout=5)

    def _watch(self):
        """起本地监视，返回 `(observer 或 None, 通道状态)`。"""
        roots = self._local_roots()
        if not roots:
            return None, ChannelState.stopped("noLocalRoots")
        try:
            from watchdog.observers import Observer
        except ImportError as error:  # 打包漏装时不该让整条服务起不来
            return None, ChannelState.stopped("watchUnavailable", error=str(error))
        handler = _LocalEventHandler(self)
        observer = Observer()
        try:
            for location, root, directory in roots:
                handler.register(location, root, directory)
                observer.schedule(handler, str(directory), recursive=True)
            observer.start()
        except OSError as error:
            return None, ChannelState.stopped("watchFailed", error=str(error))
        return observer, ChannelState(True, "", tuple(root for _location, root, _ in roots))

    def wait_local(self, timeout: float) -> bool:
        """等本地监视那一次起完（起来了或停在某个原因上），最多 `timeout` 秒；没在起返回真。"""
        opening = self._opening
        if opening is None:
            return True
        opening.join(timeout)
        return not opening.is_alive()

    def stop(self) -> None:
        with self._local_lock:
            self._generation += 1
            observer, self._observer = self._observer, None
            self.local_channel = ChannelState()
        self._opening = None
        if observer is not None:
            observer.stop()
            observer.join(timeout=5)
        self.queue.stop()

    # -- 设置

    def save(self, body: dict) -> dict:
        if not self.available:
            raise UserValueError("errors.pushDiscovery.writerOnly")
        with self._lock:
            self.config = self.settings.save(body, self.declared_roots)
            self.stop()
            self.start()
        # 来源正常时本地监视一眨眼就起好，回话里直接是新状态；卡住的挂载不等，页面下次读到。
        self.wait_local(LOCAL_START_WAIT_SECONDS)
        return self.snapshot()

    def snapshot(self) -> dict:
        """汇总本地监听和队列状态。"""
        payload = self.config.payload()
        payload.update({
            "available": self.available,
            "local_running": self.local_channel.running,
            "local_message": self.local_channel.message,
            "local_message_code": self.local_channel.message_code,
            "local_message_params": self.local_channel.message_params,
            "local_roots": list(self.local_channel.roots),
            "queue": self.queue.snapshot(),
            "media_roots": [root for roots in self.declared_roots.values() for root in roots],
        })
        return payload


class _LocalEventHandler:
    """watchdog 的事件回调。

    只认「有个文件在这里出现了」这一类：新建、改完、移动过来。删除不进队列——账本
    不因为一次事件删行，这是扫描层早就定下的边界（本次没扫到只会让 `last_seen`
    落后，去留由资源同步对账决定）。
    """

    def __init__(self, service: PushDiscoveryService):
        self.service = service
        self.roots: list[tuple[str, PureWindowsPath, Path]] = []
        self.started_at = time.time_ns()

    def register(self, location: str, declared_root: str, directory: Path) -> None:
        self.roots.append((location, PureWindowsPath(declared_root), directory))

    def dispatch(self, event) -> None:
        if not self._current_event(event) or self._move_event(event) or getattr(event, "is_directory", False):
            return
        for attribute in ("dest_path", "src_path"):
            raw = getattr(event, attribute, "")
            if raw and getattr(event, "event_type", "") in _LOCAL_EVENTS:
                self._offer(raw)
                return

    def _current_event(self, event) -> bool:
        # FSEvents 会补送启动前的事件；只检查事件命中的文件，不为此遍历整个来源。
        if sys.platform != 'darwin':
            return True
        raw = getattr(event, 'dest_path', '') or getattr(event, 'src_path', '')
        try:
            return bool(raw) and Path(os.fsdecode(raw)).stat().st_ctime_ns >= self.started_at
        except OSError:
            return False

    def _move_event(self, event) -> bool:
        if getattr(event, 'event_type', '') != 'moved':
            return False
        old = self._mapped(getattr(event, 'src_path', ''))
        new = self._mapped(getattr(event, 'dest_path', ''))
        if old and new and old[0] == new[0]:
            self.service.submit_move(old[0], old[1], new[1], directory=getattr(event, 'is_directory', False))
            return True
        return False

    def _offer(self, raw: str) -> None:
        mapped = self._mapped(raw)
        if mapped:
            self.service.submit(*mapped)

    def _mapped(self, raw):
        local = Path(os.fsdecode(raw))
        for location, declared_root, directory in self.roots:
            try:
                tail = local.relative_to(directory).parts
            except ValueError:
                continue
            if not tail:
                return
            return location, str(declared_root.joinpath(*tail))


#: 只有这几类事件算「有个文件在这里出现了」。`deleted` 不在里面。
_LOCAL_EVENTS = frozenset({"created", "modified", "moved", "closed"})
