"""本地下载器的任务状态、失败分类、历史记录与后台对账。"""
from __future__ import annotations

import base64
import binascii
import json
import logging
import re
import sqlite3
import stat
import threading
import time
from contextlib import nullcontext
from dataclasses import dataclass, field, replace
from weakref import WeakValueDictionary
from datetime import datetime, timezone
from pathlib import Path, PurePosixPath, PureWindowsPath
from typing import Any, Callable, Mapping, Protocol
from urllib.parse import parse_qs, unquote, urlsplit

from .catalog_vocabulary import EDITION_ORDER
from .content_words import LOCAL_STORAGE_FULL, PROMO_NAME
from .follow_secrets import CredentialError, CredentialStore
from .fsutil import atomic_write_text
from . import interface_text, pt_legacy
from .coded_text import Said, coded, columns, from_error, restored
from .user_messages import UserFacingError, UserValueError
from .repository import LedgerDatabase, in_background
from .task_retry import RETRY_DELAYS, retry_delay

LOGGER = logging.getLogger(__name__)

# ---------------------------------------------------------------- 状态与失败

CANDIDATE = "candidate"
SELECTED = "selected"
SUBMITTED = "submitted"
REMOTE_RUNNING = "remote_running"
REMOTE_DONE = "remote_done"
LANDED = "landed"
INGESTED = "ingested"
FAILED = "failed"
CANCELLED = "cancelled"
STALLED = "stalled"
#: 旧版提交未得到回执的状态，升级后仅轮询确认，避免重复提交。
SUBMIT_PENDING = "submit_pending"

POSTPROCESS_NOT_REQUESTED = "not_requested"
POSTPROCESS_PENDING = "pending"
POSTPROCESS_QUEUED = "queued"
POSTPROCESS_RUNNING = "running"
POSTPROCESS_COMPLETE = "complete"
POSTPROCESS_FAILED = "failed"
POSTPROCESS_CANCELLED = "cancelled"
POSTPROCESS_STATES = (POSTPROCESS_NOT_REQUESTED, POSTPROCESS_PENDING, POSTPROCESS_QUEUED, POSTPROCESS_RUNNING,
                      POSTPROCESS_COMPLETE, POSTPROCESS_FAILED, POSTPROCESS_CANCELLED)
POSTPROCESS_RETRYABLE = (POSTPROCESS_FAILED, POSTPROCESS_CANCELLED)
STATES = (CANDIDATE, SELECTED, SUBMITTED, REMOTE_RUNNING, REMOTE_DONE, LANDED, INGESTED, FAILED, CANCELLED, STALLED,
          SUBMIT_PENDING)

def state_label(state: str) -> str:
    """下载状态的名字，在 `server:download.state.<state>`（ADR-0159）；认不得的状态照原样。"""
    return interface_text.label(f"server:download.state.{state}", state)


def postprocess_label_key(state: str) -> str:
    if state == POSTPROCESS_CANCELLED:
        return "download.state.cancelled"
    return f"download.postprocess.{state}"
#: 轮询要看的状态。远端完成与已落地还在等账本里出现那个文件，回执未知的只轮询状态。
TRACKED_STATES = frozenset({SUBMIT_PENDING, SUBMITTED, REMOTE_RUNNING, REMOTE_DONE, LANDED})
#: 可以再提交一次的状态。已入库的不必，在跑的接管就行。
RESUBMITTABLE_STATES = frozenset({FAILED, CANCELLED, STALLED})


@dataclass(frozen=True)
class FailureKind:
    key: str
    retryable: bool = False

    @property
    def label(self) -> str:
        """失败类别的名字，在 `server:download.failure.<key>`。"""
        return interface_text.text(f"server:download.failure.{self.key}")


FAILURE_KINDS: dict[str, FailureKind] = {kind.key: kind for kind in (
    FailureKind("config"), FailureKind("quota"), FailureKind("storage"), FailureKind("rejected"), FailureKind("invalid_link"),
    FailureKind("no_source"), FailureKind("not_accepted"), FailureKind("removed"), FailureKind("duplicate"),
    FailureKind("not_landed"), FailureKind("mismatch"), FailureKind("network", retryable=True),
)}


#: 目录空间不足、配置或登录失效时，渠道中的其他任务也受影响。
CHANNEL_FAILURES = frozenset({"quota", "storage", "config"})
STORAGE_FULL = re.compile(LOCAL_STORAGE_FULL, re.I)


def storage_full(text: object) -> bool:
    """识别本地下载器或文件系统返回的空间不足错误。"""
    return bool(STORAGE_FULL.search(str(text or "")))


def never_seen(task: "DownloadTask") -> bool:
    """提交后从没在下载器任务列表里见过：没有远端编号，也没读到过进度。名字不算，提交时就取自磁力。"""
    return task.progress is None and not task.remote_id


class DownloadError(UserFacingError, RuntimeError):
    """一次远端操作失败。`failure` 是故障类别；原因写成 code 与参数，不含凭据。

    `detail` 是按 zh-CN 渲染的那一句（`Said`，带着 code），任务行的失败原因与设置页的检查报告照旧读它。
    `channel_down` 表示整个渠道连不上（服务没在运行、地址不通），不是一次超时。
    """

    def __init__(self, failure: str, code: str, params: Mapping[str, Any] | None = None, *,
                 block: bool = False, channel_down: bool = False):
        if failure not in FAILURE_KINDS:
            raise ValueError(f"unknown failure kind: {failure}")
        super().__init__(code, params)
        self.failure = failure
        self.detail = from_error(self)
        self.block = block
        self.channel_down = channel_down

    @property
    def channel_wide(self) -> bool:
        """这次失败说明整个渠道暂时用不了，交给它的其他任务也会一样失败。"""
        return self.failure in CHANNEL_FAILURES or self.channel_down

    @property
    def retryable(self) -> bool:
        return FAILURE_KINDS[self.failure].retryable


class Problem(str):
    """设置块与检查报告里的一条问题（ADR-0159）：值是按 zh-CN 渲染的原句，`code`、`params` 给页面取译文。

    仍是 `str`：去重、比对与老前端读 `problems` 都照旧；`problem_codes` 把它们并行列给页面。
    """

    code: str
    params: dict

    def __new__(cls, code: str, params: Mapping[str, Any] | None = None) -> "Problem":
        values = dict(params or {})
        problem = super().__new__(cls, interface_text.text(f"server:{code}", values))
        problem.code, problem.params = code, values
        return problem

    @classmethod
    def of(cls, error: UserFacingError) -> "Problem":
        return cls(error.code, error.params)


def problem_codes(problems) -> list[dict]:
    """与 `problems` 一一对应的 code 与参数；不带 code 的旧原句给空 code，页面照原文显示。"""
    return [{"code": getattr(problem, "code", ""), "params": dict(getattr(problem, "params", {}))}
            for problem in problems]


def classify_remote_message(message: str) -> DownloadError:
    """远端只给一句话时按字面归类。认不出的归「资源被拒」，原文照抄给用户。"""
    text = str(message or "").strip()
    if not text:
        return DownloadError("rejected", "errors.downloads.remoteRejectedNoReason")
    if storage_full(text):
        return DownloadError("storage", "errors.downloads.remoteStorageFull")
    return DownloadError("rejected", "errors.downloads.remoteRejected", {"text": text})


# ---------------------------------------------------------------- 磁力


@dataclass(frozen=True)
class Magnet:
    info_hash: str
    uri: str
    name: str = ""


_HEX40 = re.compile(r"^[0-9a-f]{40}$")
_BASE32 = re.compile(r"^[a-z2-7]{32}$")


def normalise_info_hash(raw: str) -> str:
    """小写 40 位十六进制。32 位 base32（BEP 9 允许）先换成十六进制，两种写法才是同一个键。"""
    text = str(raw or "").strip().lower()
    if _HEX40.match(text):
        return text
    if _BASE32.match(text):
        try:
            return base64.b32decode(text.upper()).hex()
        except binascii.Error:
            pass
    raise UserValueError("errors.downloads.infohashInvalid")


_TRACKER = re.compile(r"^(?:udp|https?|wss?)://[A-Za-z0-9.\-]+(?::\d{1,5})?(?:/[!-~]*)?$")


def clean_magnet(text: str) -> str:
    """去掉无法解析的 tracker 参数，其余原样保留。"""
    split = urlsplit(text)
    kept = []
    for part in split.query.split("&"):
        key, _, value = part.partition("=")
        if key == "tr":
            try:
                decoded = unquote(value, errors="strict")
            except UnicodeDecodeError:
                continue
            if not _TRACKER.match(decoded):
                continue
        if part:
            kept.append(part)
    return f"{split.scheme}:?{'&'.join(kept)}"


def parse_magnet(raw: str) -> Magnet:
    """解析用户粘贴的磁力，或一个裸 infohash。只认 `urn:btih`，v2 的 `btmh` 不在幂等键口径内。"""
    text = str(raw or "").strip()
    if not text:
        raise UserValueError("errors.downloads.magnetRequired")
    if not text.casefold().startswith("magnet:"):
        info_hash = normalise_info_hash(text)
        return Magnet(info_hash, f"magnet:?xt=urn:btih:{info_hash}")
    query = parse_qs(urlsplit(text).query)
    for value in query.get("xt", []):
        if value.casefold().startswith("urn:btih:"):
            info_hash = normalise_info_hash(value[len("urn:btih:"):])
            name = (query.get("dn") or [""])[0].strip()
            return Magnet(info_hash, clean_magnet(text), name[:300])
    raise UserValueError("errors.downloads.magnetNotBittorrent")


def magnet_info_hash(uri: str) -> str:
    """远端只回了原始链接时，从里面取 infohash；取不到返回空串。"""
    try:
        return parse_magnet(uri).info_hash
    except ValueError:
        return ""


# ---------------------------------------------------------------- 远端接口


@dataclass(frozen=True)
class RemoteStatus:
    """远端任务此刻的样子。`state` 只有四种：在跑、完成、失败、列表里找不到。"""
    state: str
    remote_id: str = ""
    name: str = ""
    progress: float | None = None
    message: str = ""
    #: 提交时远端目录里已有同一 infohash 的任务，接过来跟踪，没有调提交接口。
    adopted: bool = False
    #: 远端只报失败、没给原文时，渠道自己写的原因 code；有它就不再按 `message` 的字面归类。
    message_code: str = ""
    #: 原因 code 的插值参数，随 `message_code` 一起交给失败详情。
    message_params: dict = field(default_factory=dict)
    #: 接管时远端任务的实际保存目录；新提交留空，由调用方用自己的目标。
    target: str = ""

    def failure(self) -> "DownloadError":
        if self.message_code:
            return DownloadError("rejected", self.message_code, self.message_params)
        return classify_remote_message(self.message)


RUNNING, DONE, ERROR, MISSING = "running", "done", "error", "missing"


class OfflineProvider(Protocol):
    key: str

    def submit(self, magnet: Magnet, target: str) -> RemoteStatus: ...

    def status(self, task: "DownloadTask") -> RemoteStatus: ...

    def landed(self, task: "DownloadTask") -> bool: ...

    def cancel(self, task: "DownloadTask") -> None: ...


LOCAL_PROVIDER_LABELS = {"qbittorrent": "qBittorrent", "transmission": "Transmission", "aria2": "aria2"}

def add_problem(report: dict, problem: Problem) -> None:
    """往检查报告里加一条问题：原句与 code 两侧一起长（ADR-0159）。"""
    report["problems"].append(problem)
    report.setdefault("problem_codes", []).extend(problem_codes([problem]))


def edition_preferences(service) -> tuple[str, ...]:
    """磁力搜索、想要与 PT 统一从这里读取版本偏好。

    `service` 缺席（下载服务未装配）时回空序，排序退回默认规则。
    """
    config = getattr(service, "config", None)
    return tuple(getattr(config, "edition_preferences", ()) or ())


# ---------------------------------------------------------------- 时间


def iso(ts: float) -> str:
    return datetime.fromtimestamp(ts, timezone.utc).isoformat(timespec="seconds")


def parse_iso(text: str | None) -> float | None:
    if not text:
        return None
    try:
        return datetime.fromisoformat(text).timestamp()
    except ValueError:
        return None


#: 提交后第一次看的间隔，之后按这张表退避，最后一档封顶。JavBoss 提交后 10 秒查一次。
POLL_DELAYS = (10.0, 30.0, 60.0, 120.0, 300.0, 600.0, 900.0)
#: 正在提交的任务这么久之内不归后台对账：一次提交要依次调好几个接口，每个最多等 30 秒。
#: 在提交仍未结束时查询状态可能覆盖最新的提交结果。
SUBMIT_IN_FLIGHT = 600.0
#: 本地下载器完成即入库，退避封顶设短，避免下完十几分钟后才开始登记。
LOCAL_POLL_CEILING = 60.0
#: 远端完成后先等推送发现登记；过了这一段账本里还没有，才定向登记一次。
LANDING_GRACE = 60.0
#: 远端完成之后最多等这么久让文件出现在挂载目录、进入账本，超过算「落地未见」。
LANDING_TIMEOUT = 6 * 3600.0
#: 远端列表里找不到任务时，提交后这么久之内当作列表还没刷新，不判失败。
MISSING_GRACE = 180.0
#: 批量提交时，下载器登记任务可能较慢，首次查询应额外等待。
UNSEEN_GRACE = 900.0
DEFAULT_WAIT_HOURS = 168
MAX_WAIT_HOURS = 24 * 60
#: 判成「长时间未完成」之后，远端任务多半还挂在下载器里，冷门种子过几天才凑齐源的也有。
#: 之后每隔这么久再看一眼，远端完成就照常落地入库；最多再看这么久就彻底不管。
#: 做法同 SakuraMedia `551715b321`：超时只是不再催，不等于远端不会完成。
STALL_RECHECK = 6 * 3600.0
STALL_RECHECK_HORIZON = 7 * 86400.0


def _stall_cutoff(now: float) -> float:
    """停滞早于这一刻的，下一次复查就会超出期限（`_recheck_stalled` 的同一条界线）。"""
    return now - (STALL_RECHECK_HORIZON - STALL_RECHECK)


#: 已落地的目录最多登记这么多个文件；种子里成千上万个小文件交给全量扫描。
MAX_LANDED_FILES = 500


def poll_delay(checks: int, ceiling: float | None = None) -> float:
    delay = POLL_DELAYS[min(max(checks, 0), len(POLL_DELAYS) - 1)]
    return min(delay, ceiling) if ceiling else delay


# ---------------------------------------------------------------- 任务表


@dataclass
class DownloadTask:
    id: int
    info_hash: str | None
    provider: str
    source_uri: str
    display_name: str
    target: str
    state: str
    code: str | None = None
    title: str | None = None
    origin: str | None = None
    failure: str | None = None
    failure_detail: str | None = None
    remote_id: str | None = None
    remote_name: str | None = None
    progress: float | None = None
    ledger_path: str | None = None
    asset_id: int | None = None
    checks: int = 0
    submitted_at: str | None = None
    remote_done_at: str | None = None
    updated_at: str = ""
    finished_at: str | None = None
    next_check_at: str | None = None
    blocked_at: str | None = None
    postprocess_state: str = POSTPROCESS_NOT_REQUESTED
    postprocess_detail: str | None = None
    postprocess_run_id: int | None = None
    postprocessed_at: str | None = None
    postprocess_retries: int = 0
    # 仅合并读取后存在，旧表的写入列永不携带新主键。
    intent_id: str | None = None
    client_task_id: str | None = None

    @property
    def linked(self):
        """有明确新账本归属时，旧入口不再具有控制权。"""
        return bool(self.intent_id or self.client_task_id)

    @property
    def postprocess_label_code(self) -> tuple[str, dict]:
        """整理状态显示名的 code 与参数：排了自动重试的说第几次，其余按状态取。"""
        if self.postprocess_state == POSTPROCESS_PENDING and self.next_check_at:
            return "labels.downloads.postprocessRetrying", {
                "retries": self.postprocess_retries, "limit": len(RETRY_DELAYS)}
        return postprocess_label_key(self.postprocess_state), {}

    @property
    def postprocess_label(self) -> str:
        code, params = self.postprocess_label_code
        return interface_text.label(f"server:{code}", self.postprocess_state, params)

    @property
    def location(self) -> str:
        """渠道关联的媒体来源。本地下载器写入的是本地来源。"""
        if self.provider in LOCAL_PROVIDER_LABELS:
            return "local"
        return self.provider

    @property
    def state_label_code(self) -> str:
        """优先显示本地下载器状态名，缺少译文时回落通用组。"""
        if self.provider in LOCAL_PROVIDER_LABELS and interface_text.has(f"server:download.state.local.{self.state}"):
            return f"download.state.local.{self.state}"
        return f"download.state.{self.state}"

    @property
    def state_label(self) -> str:
        return interface_text.label(f"server:{self.state_label_code}", self.state)

    @classmethod
    def from_row(cls, row: sqlite3.Row) -> "DownloadTask":
        values = {name: row[name] for name in row.keys()}
        for name in _CODED_COLUMNS:
            values[name] = restored(values.get(name), values.pop(f"{name}_code", None),
                                    values.pop(f"{name}_params", None))
        return cls(**values)

    @property
    def provider_label(self) -> str:
        """已停用渠道仅显示历史记录中的原标识。"""
        return LOCAL_PROVIDER_LABELS.get(self.provider, self.provider)

    def payload(self, asset: dict | None = None) -> dict:
        from .catalog_rules import jav_fallback_title, release_code_from_filename, same_release_code

        kind = FAILURE_KINDS.get(self.failure or "")
        codes = {code for name in (self.remote_name, self.display_name, self.title)
                 if name and (code := release_code_from_filename(name))}
        display_code = self.code or (asset or {}).get("code") or (next(iter(codes)) if len(codes) == 1 else None)
        matched_asset = asset if asset and (not display_code or not asset.get("code")
                                            or same_release_code(display_code, asset["code"])) else {}
        display_title = next((str(matched_asset.get(field) or "").strip()
                              for field in ("catalog_title", "original_title")
                              if str(matched_asset.get(field) or "").strip()), "")
        if not display_title:
            display_title = (self.title or "").strip() if jav_fallback_title(self.title, display_code) else ""
        if not display_title:
            display_title = next((title for name in (self.display_name, self.remote_name)
                                  if (title := jav_fallback_title(name, display_code))), "")
        return {
            "id": self.id, "info_hash": self.info_hash, "provider": self.provider,
            **({"intent_id": self.intent_id, "client_task_id": self.client_task_id} if self.linked else {}),
            "provider_label": self.provider_label,
            "source_uri": self.source_uri, "display_name": self.display_name,
            "target": self.target, "code": self.code, "title": self.title, "origin": self.origin,
            "display_code": display_code, "display_title": display_title,
            "state": self.state,
            "state_label": self.state_label,
            "state_label_code": self.state_label_code,
            "failure": self.failure, "failure_label": kind.label if kind else None,
            **coded("failure_detail", self.failure_detail),
            "progress": self.progress, "remote_name": self.remote_name,
            "ledger_path": self.ledger_path, "asset_id": self.asset_id,
            "submitted_at": self.submitted_at, "updated_at": self.updated_at,
            "finished_at": self.finished_at, "blocked": bool(self.blocked_at),
            "postprocess_state": self.postprocess_state,
            "postprocess_label": self.postprocess_label,
            "postprocess_label_code": self.postprocess_label_code[0],
            "postprocess_label_params": self.postprocess_label_code[1],
            **coded("postprocess_detail", self.postprocess_detail),
            "postprocess_run_id": self.postprocess_run_id,
            "postprocessed_at": self.postprocessed_at,
            "postprocess_retries": self.postprocess_retries,
            "postprocess_retry_at": self.next_check_at if self.provider in LOCAL_PROVIDER_LABELS
                and self.postprocess_state == POSTPROCESS_PENDING else None,
            "postprocess_active": self.provider in LOCAL_PROVIDER_LABELS and self.postprocess_state in {
                POSTPROCESS_PENDING, POSTPROCESS_QUEUED, POSTPROCESS_RUNNING},
            **self._available_actions(),
        }

    def _available_actions(self):
        """已停用渠道只读，已移交 PT 的任务也不再开放旧入口。"""
        editable = self.provider in LOCAL_PROVIDER_LABELS and not self.linked
        return {
            "postprocess_retryable": editable and self.state == INGESTED and self.postprocess_state in POSTPROCESS_RETRYABLE,
            "cancellable": editable and self.state in TRACKED_STATES,
            "resubmittable": editable and self.state in RESUBMITTABLE_STATES and not self.blocked_at,
        }


_TASK_COLUMNS = (
    "info_hash", "provider", "source_uri", "display_name", "target", "state", "code", "title",
    "origin", "failure", "failure_detail", "remote_id", "remote_name", "progress",
    "ledger_path", "asset_id", "checks", "submitted_at", "remote_done_at", "updated_at",
    "finished_at", "next_check_at", "blocked_at",
    "postprocess_state", "postprocess_detail", "postprocess_run_id", "postprocessed_at",
    "postprocess_retries",
)
#: 只有一列原句的说明字段；旁边的 `<列>_code`、`<列>_params` 存 code 与参数（迁移 0056）。
_CODED_COLUMNS = ("failure_detail", "postprocess_detail")
#: 只允许内置本地下载器进入调度，旧渠道保留在历史列表中。
LOCAL_TASK_SQL = "provider IN (" + ",".join(repr(key) for key in LOCAL_PROVIDER_LABELS) + ")"



def _task_values(task: "DownloadTask") -> tuple[tuple[str, ...], list]:
    """任务行要写的列与值：`_TASK_COLUMNS`，再加每个说明字段的 code 与参数两列。"""
    names = list(_TASK_COLUMNS)
    values = [getattr(task, name) for name in _TASK_COLUMNS]
    for name in _CODED_COLUMNS:
        names += [f"{name}_code", f"{name}_params"]
        values += columns(getattr(task, name))
    return tuple(names), values


class DownloadStore:
    """两张表的读写。任务表是运行状态，写入不清聚合缓存（`notify=False`）。"""

    def __init__(self, database: LedgerDatabase):
        self.database = database
        self._listeners: list = []

    def on_save(self, callback) -> None:
        """每次 `save` 写完后在写入线程里调用 `callback(task)`。

        同进程里关心任务状态的一方（浏览器入库）靠它知道状态变了，不必定时去扫。
        任务状态只经 `save` 改；后处理字段的写入不通知。
        """
        self._listeners.append(callback)

    def get(self, task_id: int) -> DownloadTask | None:
        with self.database.read_connection() as connection:
            row = connection.execute("SELECT * FROM download_task WHERE id=?", (task_id,)).fetchone()
            return pt_legacy.project(connection, [DownloadTask.from_row(row)])[0] if row else None

    def by_hash(self, info_hash: str) -> DownloadTask | None:
        with self.database.read_connection() as connection:
            row = connection.execute(
                "SELECT * FROM download_task WHERE info_hash=?", (info_hash,)).fetchone()
            return pt_legacy.project(connection, [DownloadTask.from_row(row)])[0] if row else None

    def active_by_code(self, code: str) -> DownloadTask | None:
        states = tuple(sorted(RESUBMITTABLE_STATES))
        marks = ",".join("?" for _ in states)
        with self.database.read_connection() as connection:
            row = connection.execute(
                "SELECT * FROM download_task WHERE normalise_code_key(code)=normalise_code_key(?) "
                f"AND {LOCAL_TASK_SQL} AND state NOT IN ({marks}) AND blocked_at IS NULL ORDER BY id DESC LIMIT 1",
                (code, *states)).fetchone()
            return pt_legacy.project(connection, [DownloadTask.from_row(row)])[0] if row else None

    def recent(self, limit: int = 100) -> list[DownloadTask]:
        with self.database.read_connection() as connection:
            rows = connection.execute(
                "SELECT * FROM download_task ORDER BY updated_at DESC, id DESC LIMIT ?",
                (max(1, min(int(limit), 500)),)).fetchall()
            return pt_legacy.project(connection, [DownloadTask.from_row(row) for row in rows])

    @staticmethod
    def _search(q: str, reconciliation: bool) -> tuple[str, tuple[str, ...]]:
        """按番号、标题或文件名找任务的条件与参数；空词不加条件。`%`、`_` 当普通字符。"""
        needle = q.strip()
        states = tuple(sorted(TRACKED_STATES)) if reconciliation else ()
        # 在 SQL 计数和分页之前排除历史渠道，避免空页、游标错位和总数不一致。
        conditions = [LOCAL_TASK_SQL]
        if reconciliation:
            marks = ','.join('?' for _ in states)
            conditions.append(f"state IN ({marks}) AND coalesce(failure_detail, '') <> ''")
        if not needle:
            return ' AND '.join(conditions), states
        pattern = "%" + needle.replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%"
        columns = ("code", "title", "display_name", "remote_name")
        conditions.append("(" + " OR ".join(f"{column} LIKE ? ESCAPE '!'" for column in columns) + ")")
        return " AND ".join(conditions), states + (pattern,) * len(columns)

    def count(self, q: str = "", *, reconciliation: bool = False) -> int:
        search, values = self._search(q, reconciliation)
        with self.database.read_connection() as connection:
            if reconciliation and pt_legacy.has_v1(connection):
                search += f" AND {pt_legacy.UNLINKED}"
            return connection.execute(
                f"SELECT count(*) FROM download_task WHERE {search}", values).fetchone()[0]

    def page(self, limit: int, before_id: int | None = None, *, offset: int = 0, q: str = "",
             reconciliation: bool = False) -> list[DownloadTask]:
        """按提交顺序读取一页；状态更新时间不影响分页位置。"""
        search, values = self._search(q, reconciliation)
        where = " WHERE " + ("id<? AND " if before_id is not None else "") + search
        args = ((before_id,) if before_id is not None else ()) + values + (limit,)
        with self.database.read_connection() as connection:
            if reconciliation and pt_legacy.has_v1(connection):
                where += f" AND {pt_legacy.UNLINKED}"
            rows = connection.execute(
                f"SELECT * FROM download_task{where} ORDER BY id DESC LIMIT ? OFFSET ?", (*args, offset)).fetchall()
            return pt_legacy.project(connection, [DownloadTask.from_row(row) for row in rows])

    def display_assets(self, tasks: list[DownloadTask]) -> dict[int, dict]:
        """一页任务已绑定作品的只读标题资料。"""
        ids = sorted({task.asset_id for task in tasks if task.asset_id is not None})
        if not ids:
            return {}
        with self.database.read_connection() as connection:
            rows = connection.execute(
                "SELECT id,code,catalog_title,original_title FROM asset "
                f"WHERE id IN ({','.join('?' for _ in ids)})", ids).fetchall()
        return {row["id"]: dict(row) for row in rows}

    def due(self, now: float) -> list[DownloadTask]:
        # 停滞的任务排了复查时间才算到期；时间为空表示已经不再复查。例外是停滞还没满复查期限、
        # 时间却为空的：那是有低频复查之前就判停滞的旧任务，当作到期，复查一次后照常排下一次。
        states = tuple(sorted(TRACKED_STATES))
        marks = ",".join("?" for _ in states)
        with self.database.read_connection() as connection:
            rows = connection.execute(
                f"SELECT * FROM download_task WHERE ((state IN ({marks}) "
                "AND (next_check_at IS NULL OR next_check_at<=?)) "
                "OR (state=? AND next_check_at IS NOT NULL AND next_check_at<=?) "
                "OR (state=? AND next_check_at IS NULL AND finished_at>=?) "
                "OR (state=? AND postprocess_state=? AND next_check_at<=?)) "
                f"AND {pt_legacy.UNLINKED} AND {LOCAL_TASK_SQL} ORDER BY next_check_at, id",
                (*states, iso(now), STALLED, iso(now), STALLED, iso(_stall_cutoff(now)),
                 INGESTED, POSTPROCESS_PENDING, iso(now))).fetchall()
        return [DownloadTask.from_row(row) for row in rows]

    def next_due(self, now: float) -> float | None:
        states = tuple(sorted(TRACKED_STATES))
        marks = ",".join("?" for _ in states)
        with self.database.read_connection() as connection:
            row = connection.execute(
                f"SELECT min(coalesce(next_check_at,'')) FROM download_task WHERE ((state IN ({marks}) "
                "OR (state=? AND next_check_at IS NOT NULL) "
                "OR (state=? AND next_check_at IS NULL AND finished_at>=?) "
                "OR (state=? AND postprocess_state=? AND next_check_at IS NOT NULL))) "
                f"AND {pt_legacy.UNLINKED} AND {LOCAL_TASK_SQL}",
                (*states, STALLED, STALLED, iso(_stall_cutoff(now)), INGESTED, POSTPROCESS_PENDING)).fetchone()
        if row is None or row[0] is None:
            return None
        return parse_iso(row[0]) or 0.0

    def save(self, task: DownloadTask, *, submitting=False) -> DownloadTask:
        names, values = _task_values(task)
        with self.database.write_transaction(notify=False) as connection:
            if task.linked:
                raise UserValueError("errors.downloads.taskFinished")
            if submitting:
                # 先锁住跨账本的哈希占用，再建旧任务；网络请求仅在事务完成后发出。
                connection.execute("BEGIN IMMEDIATE")
                pt_legacy.require_unclaimed(connection, task.info_hash)
            if task.id:
                assignments = ",".join(f"{name}=?" for name in names)
                connection.execute(f"UPDATE download_task SET {assignments} WHERE id=?",
                                   (*values, task.id))
            else:
                marks = ",".join("?" for _ in names)
                cursor = connection.execute(
                    f"INSERT INTO download_task({','.join(names)}) VALUES({marks})", values)
                task.id = int(cursor.lastrowid)
        for listener in list(self._listeners):
            try:
                listener(task)
            except Exception:
                LOGGER.exception("download task listener failed: %s", task.id)
        return task

    def record_submission(self, *, task: DownloadTask, outcome: str, now: float,
                          failure: str | None = None, detail: str | None = None) -> None:
        with self.database.write_transaction(notify=False) as connection:
            connection.execute(
                "INSERT INTO download_submission(task_id,info_hash,provider,source_uri,target,code,"
                "origin,outcome,failure,detail,detail_code,detail_params,created_at) "
                "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
                (task.id or None, task.info_hash, task.provider, task.source_uri, task.target,
                 task.code, task.origin, outcome, failure, detail, *columns(detail), iso(now)))

    def submissions(self, task_id: int) -> list[dict]:
        with self.database.read_connection() as connection:
            rows = connection.execute(
                "SELECT outcome,failure,detail,detail_code,detail_params,provider,created_at "
                "FROM download_submission WHERE task_id=? ORDER BY id", (task_id,)).fetchall()
        return [{"outcome": row["outcome"], "failure": row["failure"],
                 **coded("detail", restored(row["detail"], row["detail_code"], row["detail_params"])),
                 "provider": row["provider"], "created_at": row["created_at"]} for row in rows]

    def assets_under(self, location: str, ledger_path: str) -> list[dict]:
        """账本里这条路径或目录下的全部活动资产；路径按 Windows 口径不区分。"""
        escaped = ledger_path.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
        with self.database.read_connection() as connection:
            rows = connection.execute(
                "SELECT id,path,name,code,medium,size,duration,width,height FROM asset "
                "WHERE location=? AND disposal IS NULL "
                "AND (path=? COLLATE NOCASE OR path LIKE ? ESCAPE '\\') ORDER BY id",
                (location, ledger_path, escaped + "\\\\%")).fetchall()
        return [dict(row) for row in rows]

    def asset_under(self, location: str, ledger_path: str, code: str | None = None) -> int | None:
        """选择正片，而不是目录中最早登记的一条推广视频。"""
        from .catalog_rules import release_code_from_filename, same_release_code
        rows = [row for row in self.assets_under(location, ledger_path)
                if row.get("medium") == "video"]
        if not rows:
            return None
        def rank(row):
            shown = row.get("code") or release_code_from_filename(row.get("name") or "")
            exact = bool(code and shown and same_release_code(code, shown))
            promo = bool(re.search(rf"(?i)(?:{PROMO_NAME})",
                                   str(row.get("name") or "")))
            duration = float(row.get("duration") or 0)
            pixels = int(row.get("width") or 0) * int(row.get("height") or 0)
            return (exact, not promo, duration, pixels, int(row.get("size") or 0), -int(row["id"]))
        return int(max(rows, key=rank)["id"])

    def pending_postprocess(self, now: float | None = None) -> list[DownloadTask]:
        with self.database.read_connection() as connection:
            rows = connection.execute(
                "SELECT * FROM download_task WHERE state=? AND postprocess_state=? "
                f"AND (next_check_at IS NULL OR next_check_at<=?) AND {pt_legacy.UNLINKED} "
                f"AND {LOCAL_TASK_SQL} ORDER BY id",
                (INGESTED, POSTPROCESS_PENDING, iso(time.time() if now is None else now))).fetchall()
        return [DownloadTask.from_row(row) for row in rows]

    @staticmethod
    def link_postprocess(connection, task_id: int, run_id: int) -> None:
        """在后继可领取前关联本轮；接管旧队列时也只接仍在排的那一轮。"""
        detail = Said("labels.downloadPostprocess.waiting")
        connection.execute(
            "UPDATE download_task SET postprocess_state=?,postprocess_run_id=?,postprocess_detail=?,"
            "postprocess_detail_code=?,postprocess_detail_params=?,next_check_at=NULL "
            f"WHERE id=? AND {LOCAL_TASK_SQL} AND state=? AND postprocess_state=? "
            "AND EXISTS (SELECT 1 FROM task_run WHERE id=? AND status='pending')",
            (POSTPROCESS_QUEUED, run_id, detail, *columns(detail),
             task_id, INGESTED, POSTPROCESS_PENDING, run_id))

    @staticmethod
    def settle_cancelled_postprocess(connection, run_id: int | None = None) -> None:
        """只结算已确认取消的活跃后处理。启动时也补齐留下运行证据的旧记录。"""
        predicate = "AND postprocess_run_id=?" if run_id is not None else ""
        params = (run_id,) if run_id is not None else ()
        connection.execute(
            "UPDATE download_task SET postprocess_state=?,postprocess_detail=NULL,"
            "postprocess_detail_code=NULL,postprocess_detail_params=NULL,next_check_at=NULL,"
            "postprocessed_at=run.finished_at FROM task_run AS run "
            f"WHERE {LOCAL_TASK_SQL} AND state=? AND postprocess_state IN (?,?) {predicate} "
            "AND run.id=download_task.postprocess_run_id AND run.status='cancelled' "
            "AND run.task_key='download-postprocess' AND run.followup_key='download-postprocess:' || download_task.id",
            (POSTPROCESS_CANCELLED, INGESTED, POSTPROCESS_QUEUED, POSTPROCESS_RUNNING, *params))

    def requeue_postprocess(self, task_id: int) -> bool:
        """只重排仍处于失败或取消的任务；新的运行由入队事务重新关联。"""
        detail = Said("labels.downloads.postprocessRequeued")
        with self.database.write_transaction(notify=False) as connection:
            return connection.execute(
                "UPDATE download_task SET postprocess_state=?,postprocess_detail=?,"
                "postprocess_detail_code=?,postprocess_detail_params=?,postprocess_retries=0,"
                "postprocess_run_id=NULL,postprocessed_at=NULL,next_check_at=NULL "
                f"WHERE id=? AND state=? AND postprocess_state IN (?,?) AND {LOCAL_TASK_SQL} AND {pt_legacy.UNLINKED}",
                (POSTPROCESS_PENDING, detail, *columns(detail), task_id, INGESTED,
                 *POSTPROCESS_RETRYABLE)).rowcount > 0

    def postprocess(self, task_id: int, state: str, *, detail: str | None = None,
                    run_id: int | None = None, finished: str | None = None) -> None:
        assignments = ["postprocess_state=?", "postprocess_detail=?", "postprocess_detail_code=?",
                       "postprocess_detail_params=?", "next_check_at=NULL"]
        values: list[object] = [state, detail, *columns(detail)]
        if run_id is not None:
            assignments.append("postprocess_run_id=?")
            values.append(run_id)
        if finished is not None:
            assignments.append("postprocessed_at=?")
            values.append(finished)
        with self.database.write_transaction(notify=False) as connection:
            connection.execute(f"UPDATE download_task SET {','.join(assignments)} WHERE id=? AND {LOCAL_TASK_SQL}",
                               (*values, int(task_id)))

    def fail_postprocess(self, task_id: int, error: Exception, *, now: float | None = None) -> bool:
        """在原任务上排下一次后处理；终止条件与错误都保留，不重交磁力。"""
        task = self.get(task_id)
        if task is None or task.provider not in LOCAL_PROVIDER_LABELS:
            return False
        delay = retry_delay(error, task.postprocess_retries)
        detail = from_error(error, f'{type(error).__name__}: {error}')
        if delay is None:
            if task.postprocess_retries >= len(RETRY_DELAYS):
                detail = Said("labels.downloads.postprocessRetriesExhausted",
                              retries=task.postprocess_retries, detail=detail)
            self.postprocess(task_id, POSTPROCESS_FAILED, detail=detail)
            return False
        with self.database.write_transaction(notify=False) as connection:
            connection.execute(
                'UPDATE download_task SET postprocess_state=?,postprocess_detail=?,postprocess_detail_code=?,'
                f'postprocess_detail_params=?,postprocess_retries=?,next_check_at=? WHERE id=? AND {LOCAL_TASK_SQL}',
                (POSTPROCESS_PENDING, detail, *columns(detail), task.postprocess_retries + 1,
                 iso((time.time() if now is None else now) + delay), task_id))
        return True


# ---------------------------------------------------------------- 设置

SETTINGS_FILENAME = "downloads.json"
QBITTORRENT_CREDENTIAL = "download-qbittorrent"


def _local_target_path(raw: str) -> PurePosixPath | PureWindowsPath:
    text = str(raw or "").strip().replace("\\", "/")
    # 旧版保存过的 Windows 盘符路径可能多了一个前导斜杠。
    drive_path = re.match(r"^/?([A-Za-z]:)(.*)$", text)
    if drive_path:
        drive, tail = drive_path.groups()
        parts = tuple(part for part in tail.split("/") if part)
        if (not tail.startswith("/") or not parts
                or any(part.endswith((".", " ")) or ":" in part or "\0" in part for part in parts)):
            raise UserValueError("errors.downloads.localTargetInvalid")
        return PureWindowsPath(drive.upper() + "/", *parts)
    text = "/" + "/".join(part for part in text.split("/") if part)
    if text == "/" or "\0" in text or any(part in {".", ".."} for part in text.split("/")):
        raise UserValueError("errors.downloads.localTargetInvalid")
    return PurePosixPath(text)


def normalise_local_target(raw: str) -> str:
    """本地下载器看到的保存目录，接受 POSIX 或 Windows 盘符路径。"""
    return _local_target_path(raw).as_posix()


def local_target_relative(path: str, root: str) -> PurePosixPath | PureWindowsPath:
    """使用下载器路径的规则比较根目录及其下级路径。"""
    return _local_target_path(path).relative_to(_local_target_path(root))


@dataclass(frozen=True)
class DownloadConfig:
    wait_hours: int = DEFAULT_WAIT_HOURS
    problems: tuple[str, ...] = ()
    edition_preferences: tuple[str, ...] = ()
    #: 本地 qBittorrent：地址、下载器保存目录、对应媒体库根目录。
    qbittorrent_address: str = ""
    qbittorrent_save_path: str = ""
    qbittorrent_media_root: str = ""

    def payload(self) -> dict:
        result = {"wait_hours": self.wait_hours}
        if self.edition_preferences:
            result["edition_preferences"] = list(self.edition_preferences)
        if self.qbittorrent_address or self.qbittorrent_save_path or self.qbittorrent_media_root:
            result.update(qbittorrent_address=self.qbittorrent_address,
                          qbittorrent_save_path=self.qbittorrent_save_path,
                          qbittorrent_media_root=self.qbittorrent_media_root)
        return result


def clean_address(raw, label: str = "BT") -> str:
    text = str(raw or "").strip().rstrip("/")
    if not text:
        return ""
    if "://" not in text:
        text = "http://" + text
    message = "errors.downloads.addressFormat"
    if len(text) > 2048 or "\\" in text or any(char.isspace() or ord(char) < 32 for char in text):
        raise UserValueError(message, {"label": label})
    try:
        parts = urlsplit(text)
        port = parts.port
    except ValueError:
        raise UserValueError("errors.downloads.addressPortInvalidIpv6", {"label": label}) from None
    if parts.scheme not in {"http", "https"} or not parts.hostname or parts.path not in {"", "/"} \
            or parts.query or parts.fragment or parts.username is not None or parts.password is not None:
        raise UserValueError(message, {"label": label})
    if port == 0 or parts.netloc.endswith(":"):
        raise UserValueError("errors.downloads.addressPortInvalid", {"label": label})
    return f"{parts.scheme}://{parts.netloc}"


class DownloadSettings:
    """地址、目标目录与等待上限的落点。本机偏好，不是账本真相，也不是凭据。"""

    def __init__(self, state_root: Path):
        self.path = Path(state_root) / SETTINGS_FILENAME

    def load(self) -> DownloadConfig:
        try:
            payload = json.loads(self.path.read_text(encoding="utf-8"))
        except FileNotFoundError:
            return DownloadConfig()
        except (OSError, ValueError):
            LOGGER.warning("Could not read download settings, using defaults: %s", self.path)
            return DownloadConfig(problems=(Problem("labels.downloads.settingsUnreadable"),))
        if not isinstance(payload, dict):
            return DownloadConfig(problems=(Problem("labels.downloads.settingsMalformed"),))
        try:
            # 只读取仍支持的字段，旧配置不会被解释为新的本地客户端。
            return self._parse(payload, declared_roots=None, saved=True)
        except ValueError:
            LOGGER.warning("Download settings contain invalid values, using defaults: %s", self.path)
            return DownloadConfig(problems=(Problem("labels.downloads.settingsInvalid"),))

    def _parse(self, body: dict, *, declared_roots, saved: bool = False) -> DownloadConfig:
        try:
            hours = int(body.get("wait_hours") or DEFAULT_WAIT_HOURS)
        except (TypeError, ValueError) as error:
            raise UserValueError("errors.downloads.waitHoursNotNumber") from error
        if not 1 <= hours <= MAX_WAIT_HOURS:
            raise UserValueError("errors.downloads.waitHoursOutOfRange", {"max": MAX_WAIT_HOURS})
        problems = ()
        raw_order = body.get("edition_preferences", [])
        order = self._edition_order(raw_order, saved=saved)
        qb_values, problems = self._qbittorrent(body, declared_roots=declared_roots,
                                                saved=saved, problems=problems)
        return DownloadConfig(wait_hours=hours, problems=problems, edition_preferences=order,
                              qbittorrent_address=qb_values[0], qbittorrent_save_path=qb_values[1],
                              qbittorrent_media_root=qb_values[2])

    @staticmethod
    def _edition_order(raw_order, *, saved: bool) -> tuple[str, ...]:
        """版本偏好序列：去重、只认登记过的版本键。`saved` 时容忍旧文件里的坏值。"""
        order = tuple(dict.fromkeys(key for key in raw_order if key in EDITION_ORDER)) \
            if isinstance(raw_order, list) else ()
        if not saved and (not isinstance(raw_order, list) or len(order) != len(raw_order)):
            raise UserValueError("errors.downloads.invalidEditionPreferences")
        return order

    def _qbittorrent(self, body: dict, *, declared_roots, saved: bool,
                     problems: tuple) -> tuple[tuple[str, str, str], tuple]:
        """读 qBittorrent 三项偏好：地址、下载器保存目录、对应媒体库根目录。

        已保存的设置里无效值原样带回并附一条提示，让表单还能改；这次是新提交的直接抛。
        """
        address = ""
        try:
            address = clean_address(body.get("qbittorrent_address"), "qBittorrent")
        except ValueError as error:
            if not saved:
                raise
            address = str(body.get("qbittorrent_address") or "").strip()
            problems += (Problem.of(error) if isinstance(error, UserFacingError) else str(error),)
        save_path = ""
        raw_save_path = str(body.get("qbittorrent_save_path") or "").strip()
        if raw_save_path:
            try:
                save_path = normalise_local_target(raw_save_path)
            except ValueError as error:
                if not saved:
                    raise
                save_path = raw_save_path
                problems += (Problem.of(error) if isinstance(error, UserFacingError) else str(error),)
        media_root = str(body.get("qbittorrent_media_root") or "").strip()
        if media_root and declared_roots is not None:
            known = {str(item).casefold(): str(item) for item in declared_roots.get("local", ())}
            if media_root.casefold() not in known:
                if not known:
                    raise UserValueError("errors.downloads.notLocalRootNoneDeclared", {"root": media_root})
                raise UserValueError("errors.downloads.notLocalRoot",
                                     {"root": media_root, "known": list(known.values())})
            media_root = known[media_root.casefold()]
        return (address, save_path, media_root), problems

    def save(self, body: dict, declared_roots, previous: DownloadConfig | None = None) -> DownloadConfig:
        if not isinstance(body, dict):
            raise ValueError("settings must be an object")
        config = self._parse(body, declared_roots=declared_roots)
        if previous is None:
            previous = self.load()
        if "edition_preferences" not in body:
            config = replace(config, edition_preferences=previous.edition_preferences)
        self._write(config)
        return config

    def section(self, body, declared_roots, previous, key):
        """只验证当前卡片，保留其他渠道设置。"""
        if key == "qbittorrent":
            values, _ = self._qbittorrent(body, declared_roots=declared_roots, saved=False, problems=())
            return replace(previous, qbittorrent_address=values[0], qbittorrent_save_path=values[1],
                           qbittorrent_media_root=values[2])
        if key == "common":
            # 独立保存通用偏好，保持其他客户端的目录与凭据不变。
            common = self._parse({name: body[name] for name in ("wait_hours", "edition_preferences")
                                  if name in body}, declared_roots=declared_roots)
            return replace(previous, wait_hours=common.wait_hours if "wait_hours" in body else previous.wait_hours,
                           edition_preferences=common.edition_preferences if "edition_preferences" in body
                           else previous.edition_preferences)
        raise UserValueError("errors.webDownloads.unknownChannel", {"key": key})

    def _write(self, config: DownloadConfig) -> None:
        payload = config.payload()
        atomic_write_text(self.path, json.dumps(payload, ensure_ascii=False, indent=2) + "\n")

# ---------------------------------------------------------------- 服务


@dataclass(frozen=True)
class SubmitResult:
    outcome: str
    task: DownloadTask

    def payload(self) -> dict:
        return {"ok": True, "outcome": self.outcome, "task": self.task.payload()}


#: 提交结果的几种说法。`adopted` 是本机已有同一 infohash 的任务；`adopted_remote` 是远端
#: 下载器里已有同一个任务，接过来跟踪、没有调提交接口。
SUBMIT_OUTCOMES = ("submitted", "adopted", "adopted_remote", "deferred", "refused", "failed")


def _channel_by_key(channels: list[dict], key: str) -> dict | None:
    return next((row for row in channels if key == row["key"]), None)


class DownloadService:
    """提交、取消、列表与后台对账。

    `providers` 按 provider 键现取客户端：凭据和地址随时会在设置页里改，不在启动时固化。
    `landing` 负责下载器目录与本地媒体库目录的换算和定向登记。
    """

    def __init__(
        self, *, database: LedgerDatabase, state_root: Path, credentials: CredentialStore,
        providers: Callable[[str], OfflineProvider], landing: "Landing",
        available: bool = True, clock: Callable[[], float] = time.time,
        after_ingest: Callable[[DownloadTask], None] | None = None,
        channel_catalog: Callable[[], dict] | None = None,
    ):
        self.store = DownloadStore(database)
        self.settings = DownloadSettings(state_root)
        self.credentials = credentials
        self.providers = providers
        self.landing = landing
        self.available = bool(available)
        self.clock = clock
        self.after_ingest = after_ingest
        self.channel_catalog = channel_catalog
        self.pt_engine = lambda: None
        self.config = self.settings.load()
        self._settings_lock = threading.RLock()
        #: 按 provider 记最近一次渠道级失败（`CHANNEL_FAILURES`），这个渠道下一次提交成功时撤掉。
        #: 只放在内存里：重启后第一次提交自然会再试一次。
        self._channel_alerts: dict[str, dict] = {}
        self._submit_lock = threading.Lock()
        self._task_locks = WeakValueDictionary()
        self._task_locks_guard = threading.Lock()
        self._wake = threading.Event()
        self._stop = threading.Event()
        self._thread: threading.Thread | None = None

    # -- 提交

    def _check_submission_root(self, channel: dict) -> None:
        """在创建任务或重新派发前核对下载渠道对应的本机媒体根。"""
        monitor = getattr(self.store.database, "mount_reachability", None)
        if monitor is not None and channel.get("root"):
            monitor.require_source_writable(channel.get("source", "local"), channel["root"])

    def submit(self, *, source: str, provider: str, target: str | None = None,
               code: str | None = None, title: str | None = None,
               origin: str | None = None, dedupe_code: bool = False, entry: str = "web") -> SubmitResult:
        """入口由受信调用栈给出，来源文本不具备切换权限；每次只允许一个消费者接单。"""
        if entry not in ("web", "browser") or provider not in LOCAL_PROVIDER_LABELS:
            raise UserValueError("errors.downloads.channelUnavailable")
        if not self.available:
            raise UserValueError("errors.downloads.writerOnly")
        magnet = parse_magnet(source)
        # 与切换、旧设置保存串行。不能在锁外读取旧目录，等切换完再用同名新地址发送。
        settings = self._settings_lock if provider in {"qbittorrent", "transmission"} else nullcontext()
        with self._submit_lock, self._task_lock(magnet.info_hash), settings:
            channel, folder = self._submission_destination(provider, target)
            now = self.clock()
            if dedupe_code and code and (existing := self.store.active_by_code(code)) is not None:
                self.store.record_submission(task=existing, outcome="adopted", now=now)
                return SubmitResult("adopted", existing)
            task = self.store.by_hash(magnet.info_hash)
            # 同哈希复用会覆盖旧记录，必须在保存提交结果前拒绝跨渠道接管。
            if task is not None and task.provider not in LOCAL_PROVIDER_LABELS:
                raise UserValueError("errors.downloads.channelUnavailable")
            if task is not None and task.blocked_at:
                self.store.record_submission(task=task, outcome="refused", now=now,
                                             failure="rejected", detail=task.failure_detail)
                return SubmitResult("refused", task)
            if task is not None and (task.linked or task.state not in RESUBMITTABLE_STATES):
                self.store.record_submission(task=task, outcome="adopted", now=now)
                return SubmitResult("adopted", task)
            if linked := pt_legacy.dispatch(self, entry, channel, folder, magnet, code, title, origin):
                return SubmitResult("submitted", linked)
            self._check_submission_root(channel)
            task = self._fresh(task, magnet, provider, folder, code, title, origin, now)
            try:
                status = self.providers(provider).submit(magnet, folder)
            except DownloadError as error:
                self.note_channel(provider, error, now)
                if not error.retryable:
                    self._fail(task, error, now)
                    self.store.record_submission(task=task, outcome="failed", now=now,
                                                 failure=error.failure, detail=error.detail)
                    return SubmitResult("failed", task)
                # BT 客户端可能已收下提交。仅凭超时不能重发，下一轮按哈希查状态。
                task.state = SUBMITTED
                self._reschedule(task, now, error.detail)
                outcome = "deferred"
                self.store.record_submission(task=task, outcome=outcome, now=now,
                                             failure=error.failure, detail=error.detail)
            else:
                self.note_channel(provider, None, now)
                error = self._accepted(task, status, now)
                if error:
                    self._fail(task, error, now)
                    self.store.record_submission(task=task, outcome="failed", now=now,
                                                 failure=error.failure, detail=error.detail)
                    return SubmitResult("failed", task)
                outcome = "adopted_remote" if status.adopted else "submitted"
                self.store.record_submission(task=task, outcome=outcome, now=now)
        self._wake.set()
        return SubmitResult(outcome, task)

    def _submission_destination(self, provider, target):
        """只允许提交到本地下载器当前配置的目录及其子目录。"""
        if provider not in LOCAL_PROVIDER_LABELS:
            raise UserValueError("errors.downloads.channelUnavailable")
        channel = _channel_by_key(self.channel_snapshot()["providers"], provider)
        if channel is None or not channel["configured"]:
            raise UserValueError("errors.downloads.channelUnavailable")
        folder = normalise_local_target(target or channel["target"])
        try:
            local_target_relative(folder, channel["target"])
        except ValueError:
            raise UserValueError("errors.downloads.targetOutsideLibrary") from None
        return channel, folder

    def _accepted(self, task: DownloadTask, status: RemoteStatus, now: float) -> DownloadError | None:
        task.remote_id = status.remote_id or task.remote_id
        task.remote_name = status.name or task.remote_name
        if status.adopted and status.target:
            error = self._local_target_error(task, status)
            if error:
                return error
        task.state = SUBMITTED
        task.checks = 0
        task.failure_detail = None
        task.next_check_at = iso(now + POLL_DELAYS[0])
        self.store.save(task)
        return None

    def _local_target_error(self, task: DownloadTask, status: RemoteStatus) -> DownloadError | None:
        channel = _channel_by_key(self.channel_snapshot()["providers"], task.provider)
        if channel is None or channel.get("kind") != "local":
            return None
        root = str(channel["target"])
        try:
            actual = normalise_local_target(status.target)
            local_target_relative(actual, root)
        except ValueError:
            return DownloadError("mismatch", "errors.downloads.localTargetMismatch",
                                 {"target": status.target, "root": root})
        task.target = actual
        return None

    def _fresh(self, task, magnet: Magnet, provider, folder, code, title, origin, now) -> DownloadTask:
        """新任务，或把失败／取消／停滞的那一行重置成一次新的提交。"""
        fresh = DownloadTask(
            id=task.id if task else 0, info_hash=magnet.info_hash, provider=provider,
            source_uri=magnet.uri, display_name=magnet.name or (task.display_name if task else ""),
            target=folder, state=SUBMITTED,
            code=_short(code) or (task.code if task else None),
            title=_short(title) or (task.title if task else None),
            origin=_short(origin) or (task.origin if task else None),
            submitted_at=iso(now), updated_at=iso(now), next_check_at=iso(now + SUBMIT_IN_FLIGHT))
        return self.store.save(fresh, submitting=True)

    def _fail(self, task: DownloadTask, error: DownloadError, now: float, *, state: str = FAILED) -> None:
        task.state = state
        task.failure = error.failure
        task.failure_detail = error.detail
        task.finished_at = iso(now)
        task.updated_at = iso(now)
        task.next_check_at = iso(now + STALL_RECHECK) if state == STALLED else None
        if error.block:
            task.blocked_at = iso(now)
        self.store.save(task)

    # -- 取消与列表

    def cancel(self, task_id: int) -> DownloadTask:
        if not self.available:
            raise UserValueError("errors.downloads.writerOnly")
        task = self.store.get(int(task_id))
        if task is None:
            raise UserValueError("errors.downloads.taskNotFound")
        with self._task_lock(task.info_hash):
            return self._cancel(task.id)

    def _task_lock(self, info_hash: str):
        with self._task_locks_guard:
            lock = self._task_locks.get(info_hash)
            if lock is None:
                lock = threading.Lock()
                self._task_locks[info_hash] = lock
            return lock

    def _cancel(self, task_id: int) -> DownloadTask:
        task = self.store.get(task_id)
        if task is None:
            raise UserValueError("errors.downloads.taskNotFound")
        if task.provider not in LOCAL_PROVIDER_LABELS or task.linked or task.state not in TRACKED_STATES:
            raise UserValueError("errors.downloads.taskFinished")
        # 旧接口没有删种确认票据，只取消本地跟踪。
        now = self.clock()
        task.state = CANCELLED
        task.finished_at = iso(now)
        task.updated_at = iso(now)
        task.next_check_at = None
        self.store.save(task)
        return task

    def snapshot(self, limit: int = 100, *, before_id: int | None = None, page: int = 1, q: str = "",
                 reconciliation: bool = False) -> dict:
        limit = max(1, min(int(limit), 500))
        total = self.store.count(q, reconciliation=reconciliation)
        page = min(page, max(1, (total + limit - 1) // limit))
        rows = self.store.page(limit + 1, before_id, offset=(page - 1) * limit, q=q, reconciliation=reconciliation)
        tasks = rows[:limit]
        has_more = len(rows) > limit
        assets = self.store.display_assets(tasks)
        catalog = self.channel_snapshot()
        labels = {row["key"]: row["label"] for row in catalog["providers"]}
        uncancellable = {row["key"] for row in catalog["providers"] if row.get("can_cancel") is False}
        payloads = [task.payload(assets.get(task.asset_id)) for task in tasks]
        for payload in payloads:
            payload["provider_label"] = labels.get(payload["provider"], payload["provider_label"])
            if payload["provider"] in uncancellable and payload["state"] in {SUBMITTED, REMOTE_RUNNING}:
                payload["cancellable"] = False
        return {
            "available": self.available,
            "providers": catalog["providers"],
            "problems": catalog["problems"],
            "tasks": payloads,
            "has_more": has_more,
            "total": total,
            "page": page,
            "next_before_id": tasks[-1].id if has_more else None,
            "channel_alerts": [{**alert, "provider_label": labels.get(alert["provider"], alert["provider"])}
                               for alert in self.channel_alerts()],
        }

    def note_channel(self, provider: str, error: DownloadError | None, now: float, *, probe=False) -> None:
        """提交成功清除告警，渠道探测成功只清除探测产生的告警。"""
        if error is None:
            if not probe or self._channel_alerts.get(provider, {}).get("_probe"):
                self._channel_alerts.pop(provider, None)
        elif probe or error.channel_wide:
            self._channel_alerts[provider] = {
                "provider": provider, "failure": "network" if error.channel_down else error.failure,
                "message": error.detail, "message_code": error.code, "message_params": dict(error.params),
                "since": iso(now), "_probe": probe}

    def channel_alert(self, provider: str) -> dict | None:
        """这个渠道最近一次渠道级失败；之后成功提交过就是 None。"""
        alert = self._channel_alerts.get(provider)
        return dict(alert) if alert else None

    def channel_alerts(self) -> list[dict]:
        return [{key: value for key, value in alert.items() if key != "_probe"}
                for alert in list(self._channel_alerts.values())]

    def channel_snapshot(self) -> dict:
        if self.channel_catalog is not None:
            return self.channel_catalog()
        return {"providers": [self._provider_state(key) for key in LOCAL_PROVIDER_LABELS], "problems": []}

    def retry_postprocess(self, task_id: int) -> DownloadTask:
        task_id = int(task_id)
        if not self.store.requeue_postprocess(task_id):
            if self.store.get(task_id) is None:
                raise UserValueError("errors.downloads.taskNotFound")
            raise UserValueError("errors.downloads.nothingToRetry")
        self._dispatch_postprocess(self.store.get(task_id))
        return self.store.get(task_id)

    def _provider_state(self, key: str) -> dict:
        if key in {"transmission", "aria2"}:
            from .downloads_rpc_settings import read_client
            values = read_client(self.credentials, key)
            return {"key": key, "label": LOCAL_PROVIDER_LABELS[key], "configured": bool(values.get("address") and
                    values.get("media_root") and values.get("save_path")), "target": values.get("save_path", "")}
        if key == "qbittorrent":
            try:
                fields = set(self.credentials.describe(QBITTORRENT_CREDENTIAL)["fields"])
            except CredentialError:
                fields = set()
            configured = bool(
                ({"username", "password"} <= fields or "anonymous" in fields)
                and self.config.qbittorrent_address
                and self.config.qbittorrent_save_path
                and self.config.qbittorrent_media_root)
            return {"key": key, "label": LOCAL_PROVIDER_LABELS[key], "configured": configured,
                    "target": self.config.qbittorrent_save_path}

    # -- 对账

    def start(self) -> None:
        if not self.available or self._thread is not None:
            return
        pending = []
        if self.after_ingest is not None:
            try:
                pending = self.store.pending_postprocess(self.clock())
                with self.store.database.write_transaction(notify=False) as connection:
                    self.store.settle_cancelled_postprocess(connection)
            except sqlite3.Error:
                # 未配置实例的 lifespan 也会装配服务；账本尚不存在时没有待恢复任务。
                LOGGER.debug("Download post-processing state could not be restored", exc_info=True)
        self._stop.clear()
        self._thread = threading.Thread(target=in_background(self._loop), name="PeachDownloads", daemon=True)
        self._thread.start()
        for task in pending:
            self._dispatch_postprocess(task)

    def stop(self) -> None:
        thread, self._thread = self._thread, None
        self._stop.set()
        self._wake.set()
        if thread is not None:
            thread.join(timeout=5)

    def wake(self) -> None:
        self._wake.set()

    def _loop(self) -> None:
        while not self._stop.is_set():
            self._wake.clear()
            try:
                self.poll_once()
                upcoming = self.store.next_due(self.clock())
            except Exception:
                # 一轮里出什么错都不能让线程退出：退出之后所有任务都不再推进，界面上只是不动。
                LOGGER.exception("Download reconciliation failed")
                upcoming = self.clock() + POLL_DELAYS[2]
            delay = POLL_DELAYS[-1] if upcoming is None else upcoming - self.clock()
            self._wake.wait(timeout=min(max(delay, 1.0), POLL_DELAYS[-1]))

    def poll_once(self) -> int:
        """只推进当前支持的本地任务，保留其他历史记录。"""
        due = self.store.due(self.clock())
        for task in due:
            self.advance(task)
        return len(due)

    def advance(self, task: DownloadTask) -> None:
        # 本实例只有一个写端。取消和同一任务的远端查询、入库按顺序执行。
        submit_guard = self._submit_lock if task.state == SUBMIT_PENDING else nullcontext()
        with submit_guard, self._task_lock(task.info_hash):
            current = self.store.get(task.id)
            if current != task or current.linked or current.provider not in LOCAL_PROVIDER_LABELS:
                return
            try:
                self._advance(current)
            except Exception:
                LOGGER.exception("Reconciliation failed for download task %s", task.id)
                saved = self.store.get(task.id)
                if saved is not None:
                    self._reschedule(saved, self.clock(), Said("labels.downloads.reconcileUnexpected"))

    def _advance(self, task: DownloadTask) -> None:
        now = self.clock()
        if task.state == FAILED:
            return
        if task.state == INGESTED and task.postprocess_state == POSTPROCESS_PENDING:
            self._dispatch_postprocess(task)
            return
        if task.state == STALLED:
            self._recheck_stalled(task, now)
            return
        if task.state == SUBMIT_PENDING:
            # 升级前写入的未知回执同样只能查询，不再调用提交入口。
            task.state = SUBMITTED
            self.store.save(task)
        try:
            if task.state in {SUBMITTED, REMOTE_RUNNING}:
                self._follow_remote(task, now)
            else:
                self._settle_landing(task, now)
        except DownloadError as error:
            if error.retryable:
                self._reschedule(task, now, error.detail)
            else:
                self._fail(task, error, now)
            return
        if task.state in {SUBMITTED, REMOTE_RUNNING} and self._overdue(task, now):
            self._fail(task, DownloadError(
                "no_source", "errors.downloads.noSeeders", {"hours": self.config.wait_hours}),
                now, state=STALLED)

    def _recheck_stalled(self, task: DownloadTask, now: float) -> None:
        """停滞任务的低频复查：远端完成就回到落地流程，否则排下一次，超出期限就不再查。

        这里不改失败原因与「长时间未完成」的状态：远端仍在跑、出错或不见了，都只是这次没等到。
        """
        try:
            provider = self.providers(task.provider)
            status = provider.status(task)
            if status.target and (error := self._local_target_error(task, status)):
                raise error
            done = status.state == DONE or (status.state == MISSING and provider.landed(task))
        except DownloadError:
            done = False
        if done:
            task.finished_at = None
            task.failure = None
            self._remote_done(task, status, now)
            return
        stalled = parse_iso(task.finished_at) or now
        task.next_check_at = (iso(now + STALL_RECHECK)
                              if now + STALL_RECHECK - stalled <= STALL_RECHECK_HORIZON else None)
        task.updated_at = iso(now)
        self.store.save(task)

    def _overdue(self, task: DownloadTask, now: float) -> bool:
        started = parse_iso(task.submitted_at) or now
        return now - started > self.config.wait_hours * 3600.0

    def _reschedule(self, task: DownloadTask, now: float, detail: str | None = None) -> None:
        """隔一段再查。`detail` 是这一次暂时性故障的原因；没带就是这一次查通了，旧原因作废。"""
        task.checks += 1
        task.updated_at = iso(now)
        task.next_check_at = iso(now + poll_delay(task.checks, LOCAL_POLL_CEILING))
        task.failure_detail = detail
        self.store.save(task)

    def _follow_remote(self, task: DownloadTask, now: float) -> None:
        provider = self.providers(task.provider)
        status = provider.status(task)
        if status.target and (error := self._local_target_error(task, status)):
            raise error
        if status.state == RUNNING:
            task.state = REMOTE_RUNNING
            task.progress = status.progress
            task.remote_id = status.remote_id or task.remote_id
            task.remote_name = status.name or task.remote_name
            task.failure_detail = None
            self._reschedule(task, now)
            return
        if status.state == ERROR:
            raise status.failure()
        if status.state == MISSING:
            if not provider.landed(task):
                started = parse_iso(task.submitted_at) or now
                # 从未出现在列表里与曾经出现后消失需要区分，后者可能是用户手动删除。
                unseen = never_seen(task)
                if now - started < (UNSEEN_GRACE if unseen else MISSING_GRACE):
                    self._reschedule(task, now)
                    return
                if unseen:
                    raise DownloadError("not_accepted", "errors.downloads.localNotAccepted")
                raise DownloadError("removed", "errors.downloads.localRemoved")
        self._remote_done(task, status, now)

    def _remote_done(self, task: DownloadTask, status, now: float) -> None:
        task.remote_name = status.name or task.remote_name
        task.remote_id = status.remote_id or task.remote_id
        task.state = REMOTE_DONE
        task.progress = 1.0
        task.remote_done_at = iso(now)
        task.failure_detail = None
        task.updated_at = iso(now)
        # 为文件系统监听留出登记时间，超时后再定向扫描。
        task.next_check_at = iso(now + LANDING_GRACE)
        self.store.save(task)

    def _settle_landing(self, task: DownloadTask, now: float) -> None:
        mapped = self.landing.ledger_path(task, self.config)
        if mapped is None:
            raise DownloadError("not_landed", "errors.downloads.targetNotMapped")
        location, ledger_path = mapped
        task.ledger_path = ledger_path
        asset_id = self.store.asset_under(location, ledger_path, task.code)
        if asset_id is None and self.landing.ingest(location, ledger_path):
            task.state = LANDED
            asset_id = self.store.asset_under(location, ledger_path, task.code)
        if asset_id is None and self.providers(task.provider).landed(task):
            if self.landing.ingest(location, ledger_path):
                task.state = LANDED
                asset_id = self.store.asset_under(location, ledger_path, task.code)
        if asset_id is not None:
            task.state = INGESTED
            task.asset_id = asset_id
            task.finished_at = iso(now)
            task.updated_at = iso(now)
            task.next_check_at = None
            task.failure = task.failure_detail = None
            task.postprocess_state = POSTPROCESS_PENDING
            task.postprocess_detail = None
            task.postprocess_run_id = None
            task.postprocessed_at = None
            self.store.save(task)
            self._dispatch_postprocess(task)
            return
        done = parse_iso(task.remote_done_at) or now
        if now - done > LANDING_TIMEOUT:
            raise DownloadError("not_landed", "errors.downloads.notLanded", {"path": ledger_path})
        task.updated_at = iso(now)
        task.next_check_at = iso(now + LANDING_GRACE)
        self.store.save(task)

    def _dispatch_postprocess(self, task: DownloadTask) -> None:
        if self.after_ingest is None:
            return
        try:
            self.after_ingest(task)
        except Exception as error:
            LOGGER.exception("Failed to queue post-processing for download task %s", task.id)
            if self.store.fail_postprocess(task.id, error, now=self.clock()):
                self.wake()

    # -- 设置

    def save_settings(self, body: dict, declared_roots) -> DownloadConfig:
        with self._settings_lock:
            self.config = self.settings.save(body, declared_roots, self.config)
            return self.config


def _short(value) -> str | None:
    text = str(value or "").strip()
    return text[:300] or None


# ---------------------------------------------------------------- 落地


class Landing:
    """把下载器保存目录映射到本地媒体库，账本里没有就定向登记一次。"""

    def __init__(self, push_discovery, *, mounts=None, declared_roots=None):
        self.push_discovery = push_discovery
        self.channel_catalog = None
        self.mounts = mounts if mounts is not None else getattr(push_discovery, "mounts", {})
        self.declared_roots = (declared_roots if declared_roots is not None
                               else getattr(push_discovery, "declared_roots", {}))

    def remote_path(self, task: DownloadTask) -> str:
        name = (task.remote_name or task.display_name or "").strip().strip("/")
        if not name:
            return ""
        return f"{task.target.rstrip('/')}/{name}"

    def ledger_path(self, task: DownloadTask, config: DownloadConfig) -> tuple[str, str] | None:
        remote = self.remote_path(task)
        if not remote:
            return None
        channel = None
        if self.channel_catalog:
            channel = _channel_by_key(self.channel_catalog()["providers"], task.provider)
        if task.provider in LOCAL_PROVIDER_LABELS and channel and channel.get("kind") == "local":
            try:
                relative = local_target_relative(remote, channel["local_root"])
            except ValueError:
                return None
            if not relative.parts:
                return None
            root = PureWindowsPath(channel["root"])
            ledger = root.joinpath(*relative.parts)
            if not ledger.is_relative_to(root):
                return None
            from .platform import resolve_location
            location = resolve_location(str(ledger), self.declared_roots)[0]
            return (location, str(ledger)) if location == "local" else None
        return None

    def ingest(self, location: str, ledger_path: str) -> bool:
        """定向登记。目录就逐个登记里面的文件；什么也没找到返回假。"""
        from .discovery_rules import system_directory, system_path
        from .push_discovery import ignored
        from .scan import ScanRootUnreadable, _relative_directory, _walk, walk_root_for
        if system_path(ledger_path):
            return False
        parent = str(PureWindowsPath(ledger_path).parent)
        try:
            local_parent = walk_root_for(location, parent, declared_roots=self.declared_roots,
                                         mounts=self.mounts)
        except ValueError:
            return False
        local = local_parent / PureWindowsPath(ledger_path).name
        # 判类型与列目录都交给可终止的读取子进程：对账线程不能卡在挂死的共享挂载上，读超时按没找到算。
        from . import media_io
        try:
            mode = media_io.file_stat(local).st_mode
            if stat.S_ISREG(mode):
                return self.push_discovery.ingest_now(location, ledger_path)
            if not stat.S_ISDIR(mode) or system_directory(local.name):
                return False
            found = False
            count = 0
            for directory, entries in _walk(local, read_directory=media_io.directory_entries):
                for item in entries:
                    relative = (*_relative_directory(directory, local), item.name)
                    path = str(PureWindowsPath(ledger_path).joinpath(*relative))
                    if ignored(path):
                        continue
                    if count >= MAX_LANDED_FILES:
                        return found
                    found = self.push_discovery.ingest_now(location, path) or found
                    count += 1
            return found
        except (OSError, ScanRootUnreadable):
            return False


# ---------------------------------------------------------------- 入口


def submit_offline_download(
    service: DownloadService, *, magnet: str, provider: str, target: str | None = None,
    code: str | None = None, title: str | None = None, origin: str | None = None,
    dedupe_code: bool = False, entry: str = "web",
) -> dict:
    """把一个磁力交给本地下载器，各入口共用这条提交路径。

    `origin` 说这次提交从哪儿来，例如 `paste`、`asset:12`、`follow:34`、`wishlist:56`。
    同一 infohash 已有任务就接管，返回的 `outcome` 是 `adopted`，不会重复提交。
    浏览器添加启用 `dedupe_code`，在提交锁内接管同番号的进行中或已入库任务。
    """
    return service.submit(source=magnet, provider=provider, target=target, code=code,
                          title=title, origin=origin, dedupe_code=dedupe_code, entry=entry).payload()
