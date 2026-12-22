"""下载器协议层公共底座：错误类别、快照形状、适配器抽象与按实例的持久注册表。

设计约束（第 14 章）：
- 快照字段与 `pt_client_task` / `pt_task_file` 列及 `pt_types` 冻结枚举逐一对齐，缺值为
  `None`，让上层显式区分「客户端没给」与「值为零」；
- 会话、Cookie 与熔断状态按 `downloader_id` 持久保留（修复现网每次实例化丢会话的缺陷），
  切换地址、账号或代次时由注册表重建；
- 对外不返回含密钥的 URL 与原始远端错误文本，Tracker 地址统一走 `sanitize_announce_url`。
"""
from __future__ import annotations

import logging
import re
import threading
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from datetime import UTC, datetime
from enum import StrEnum
from typing import Any, ClassVar

import httpx

from ..pt_types import (
    ACTION_DENIED, DEPENDENCY_OFFLINE, INTERNAL_ERROR, INVALID_INPUT, LOGIN_REQUIRED,
    DownloaderDriver, DownloadState, SeedingState, TrackerState, V1Error,
)

LOGGER = logging.getLogger(__name__)

#: 单次 HTTP 调用超时（秒）：下载器在局域网内，通常几十毫秒返回。
DEFAULT_TIMEOUT = 15.0

#: 用户可见错误的 message_code 命名空间（`server.json` 双语词条）。
MESSAGE_NAMESPACE = "errors.pt.clients."

# ---- 稳定错误类别（kind）：P05/P06 与测试按它分支；不进前端枚举，不入库。
AUTH_FAILED = "auth_failed"            # 认证失败：qB 熔断的触发源
CIRCUIT_OPEN = "circuit_open"          # qB 实例已熔断，写操作被拒绝
SESSION_EXPIRED = "session_expired"    # 会话自然过期：不熔断，重登/重探测即可恢复
UNREACHABLE = "unreachable"            # 网络错误或服务端 5xx
VERSION_UNSUPPORTED = "version_unsupported"
BAD_REPLY = "bad_reply"                # 回包畸形或未识别
REQUEST_REJECTED = "request_rejected"  # 下载器明确拒绝本次请求
INVALID_FILES = "invalid_files"        # 文件清单不合法
INVALID_ARGUMENT = "invalid_argument"  # 调用方参数不合法
PATH_OUTSIDE_MAPPING = "path_outside_mapping"
MAPPING_ESCAPE = "mapping_escape"

#: kind →（message_code 短名、稳定原因码、HTTP 状态、默认可否重试）。
_KIND_TABLE: dict[str, tuple[str, str, int, bool]] = {
    AUTH_FAILED: ("authFailed", LOGIN_REQUIRED, 401, False),
    CIRCUIT_OPEN: ("circuitOpen", LOGIN_REQUIRED, 401, False),
    SESSION_EXPIRED: ("sessionExpired", LOGIN_REQUIRED, 401, True),
    UNREACHABLE: ("unreachable", DEPENDENCY_OFFLINE, 503, True),
    VERSION_UNSUPPORTED: ("versionUnsupported", INVALID_INPUT, 400, False),
    BAD_REPLY: ("badReply", DEPENDENCY_OFFLINE, 502, False),
    REQUEST_REJECTED: ("requestRejected", ACTION_DENIED, 409, False),
    INVALID_FILES: ("invalidFiles", DEPENDENCY_OFFLINE, 502, False),
    INVALID_ARGUMENT: ("invalidArgument", INVALID_INPUT, 400, False),
    PATH_OUTSIDE_MAPPING: ("pathOutsideMapping", INVALID_INPUT, 400, False),
    MAPPING_ESCAPE: ("mappingEscape", ACTION_DENIED, 400, False),
}


class DownloaderError(V1Error):
    """协议层错误：`kind` 是稳定的机器可读类别，`detail` 是英文日志短说明。

    用户可见文字走 `errors.pt.clients.*` 双语词条；参数里只放标签、版本号这类
    非敏感值，绝不放凭据或含密钥的 URL。
    """

    def __init__(self, kind: str, params: dict | None = None, *, detail: str | None = None) -> None:
        short, reason, status, retryable = _KIND_TABLE.get(kind, ("badReply", INTERNAL_ERROR, 500, False))
        self.kind = kind
        self.detail = detail or kind
        super().__init__(reason, params, status_code=status,
                         message_code=MESSAGE_NAMESPACE + short, retryable=retryable)


def client_params(label: str) -> dict[str, str]:
    """错误参数里统一的下载器标识：用用户起的名字，不回显端点与凭据。"""
    return {"label": label or "downloader"}


# ---- 哈希身份 -------------------------------------------------------------

#: `pt_client_task.hash_version` 的取值：1 纯 v1、2 纯 v2（canonical id 为截断 40 位
#: SHA-256）、3 混合（canonical id 为 v1 哈希，v2 哈希另存）。
HASH_V1 = 1
HASH_V2 = 2
HASH_HYBRID = 3

_INFO_HASH = re.compile(r"\A[0-9a-fA-F]{40}\Z")


def normalize_info_hash(value: Any) -> str:
    """BT v1 哈希统一为小写 40 位十六进制；不合法直接拒绝。"""
    text = str(value or "").strip().lower()
    if not _INFO_HASH.match(text):
        raise DownloaderError(INVALID_ARGUMENT, {"details": "info hash must be 40 hex characters"},
                              detail="invalid info hash")
    return text


def utc_now_iso() -> str:
    """快照采样时间：UTC、秒级，与账本时间列同一格式。"""
    return datetime.now(UTC).isoformat(timespec="seconds")


def epoch_to_iso(value: Any) -> str | None:
    """epoch 秒转 ISO 时间；0、负值（「从未」）与畸形值返回 None。"""
    try:
        seconds = int(value or 0)
    except (TypeError, ValueError):
        return None
    if seconds <= 0:
        return None
    return datetime.fromtimestamp(seconds, tz=UTC).isoformat(timespec="seconds")


def sanitize_announce_url(url: Any) -> str:
    """Tracker 地址脱敏：去掉查询串（passkey 所在）与 URL userinfo，只留 scheme/host/path。"""
    text = str(url or "")
    without_query = text.split("?", 1)[0]
    return re.sub(r"(//[^/@]+)@", "//", without_query)


def sanitize_error_text(value: Any, limit: int = 160) -> str | None:
    """远端错误文本脱敏：URL 整体替换为占位，再截断到日志安全长度。"""
    text = re.sub(r"https?://\S+", "[url]", str(value or "").strip())
    return text[:limit] or None


# -- 两个适配器共用的数值/路径小工具 ------------------------------------------

def parse_version_text(text: Any) -> tuple[int, ...] | None:
    """`2.11.0` / `2.9` / `2.11.0-beta1` → 数字元组；无法解析返回 None。"""
    numbers = []
    for part in str(text or "").strip().split("."):
        head = part.split("-")[0].split("+")[0]
        if not head.isdigit():
            return None
        numbers.append(int(head))
    return tuple(numbers) if numbers else None


def version_at_least(version: tuple[int, ...] | None, minimum: tuple[int, ...]) -> bool:
    """按数字位比较版本；缺位补零，未知版本一律不满足。"""
    if version is None:
        return False
    padded = version + (0,) * max(len(minimum) - len(version), 0)
    return padded >= minimum


def int_or_none(value: Any) -> int | None:
    try:
        return int(value)
    except (TypeError, ValueError):
        return None


def clamped_unit(value: Any) -> float | None:
    """进度类数值夹到 [0, 1]；畸形值当缺值。"""
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    return max(0.0, min(number, 1.0))


def relative_file_name(name: Any) -> str:
    """文件/内容相对路径校验：拒绝绝对路径、盘符、空段与向上跳转。"""
    parts = str(name or "").replace("\\", "/").split("/")
    if not parts or parts[0] == "" or ":" in parts[0] or any(part in ("", ".", "..") for part in parts):
        raise DownloaderError(INVALID_FILES, detail=f"invalid file entry {str(name)[:80]!r}")
    return "/".join(parts)


# ---- 快照形状 -------------------------------------------------------------


@dataclass(frozen=True)
class TrackerSummary:
    """单个 Tracker 的观测摘要：状态独立于任务状态记录。"""

    url: str                  # 已脱敏的 announce 地址
    status: TrackerState
    tier: int | None = None
    seeds: int | None = None

    def as_dict(self) -> dict[str, Any]:
        return {"url": self.url, "status": self.status.value,
                "tier": self.tier, "seeds": self.seeds}


@dataclass(frozen=True)
class FileEntry:
    """文件清单行：`name` 是相对保存根的 posix 路径，索引以客户端回包为准。"""

    index: int
    name: str
    size: int
    completed: int
    selected: bool
    priority: int | None = None
    progress: float | None = None

    def as_dict(self) -> dict[str, Any]:
        return {"file_index": self.index, "source_rel_path": self.name, "size": self.size,
                "completed": self.completed, "selected": self.selected,
                "priority": self.priority, "progress": self.progress}


@dataclass(frozen=True)
class TorrentSnapshot:
    """统一任务快照（第 14 章「快照统一为…」一节的字段集）。

    `ratio`：`None` 表示客户端回报无数据（TR `-1`）；`math.inf` 表示无穷大（TR `-2`），
    严禁把负数原样放进数值比较。`content_root` 是相对保存根的内容根，
    空串表示文件直接位于保存根（平铺多文件或单文件）。`files`/`trackers`
    只在 `inspect` 全量读取时填充。
    """

    info_hash: str
    hash_version: int
    download_state: DownloadState
    seeding_state: SeedingState
    observed_at: str
    raw_state: str = ""
    infohash_v1: str | None = None
    infohash_v2: str | None = None
    name: str | None = None
    progress: float | None = None
    total_size: int | None = None
    selected_size: int | None = None
    save_root: str | None = None
    content_root: str | None = None
    uploaded: int | None = None
    ratio: float | None = None
    seeding_seconds: int | None = None
    added_at: str | None = None
    error_kind: str | None = None
    error_string: str | None = None
    trackers: tuple[TrackerSummary, ...] = ()
    files: tuple[FileEntry, ...] = ()
    # 标签仅供新建任务对账，与哈希、目录、时间及提交前查重证据一起使用。
    tags: tuple[str, ...] = ()
    # 保留实时传输数据，不写入账本。None 表示未提供，零速仍是有效观测。
    download_bps: int | None = None
    eta_seconds: int | None = None
    # 只有提供精确字节与正常排队位置的下载器才能参与轮换。
    completed_bytes: int | None = None
    downloaded_bytes: int | None = None
    queue_position: int | None = None

    def task_row(self) -> dict[str, Any]:
        """对齐 `pt_client_task` 列的行形状：P05/P06 直接取用，归属与代次由上层补。"""
        return {
            "info_hash": self.info_hash,
            "hash_version": self.hash_version,
            "download_state": self.download_state.value,
            "seeding_state": self.seeding_state.value,
            "error_kind": self.error_kind,
            "error_string": self.error_string,
            "trackers": [tracker.as_dict() for tracker in self.trackers],
            "observed_at": self.observed_at,
        }

    def file_rows(self) -> list[dict[str, Any]]:
        """对齐 `pt_task_file` 的行形状：绝对路径与资产绑定由 P05/P06 按映射补齐。"""
        return [entry.as_dict() for entry in self.files]


# ---- 提交与控制 ------------------------------------------------------------


class AddOutcome(StrEnum):
    """`add` 的受理结果：除明确拒绝与查无任务的拒绝外，一律保留待对账。"""

    ACCEPTED = "accepted"                 # 客户端明确受理（仍须回读确认）
    PENDING_RECONCILE = "pending_reconcile"  # 202/409/正文不明：路由到对账
    DUPLICATE = "duplicate"               # 客户端回报已存在同哈希任务
    REJECTED = "rejected"                 # 明确拒绝（如 415 非法种子）
    UNKNOWN = "unknown"                   # 网络中断等：结果不明，禁止自动重发


ADD_OUTCOMES = tuple(AddOutcome)

#: 常用结果的模块级别名（`AddOutcome.X` 的完整写法同样有效）。
ACCEPTED = AddOutcome.ACCEPTED
PENDING_RECONCILE = AddOutcome.PENDING_RECONCILE
DUPLICATE = AddOutcome.DUPLICATE
REJECTED = AddOutcome.REJECTED
UNKNOWN = AddOutcome.UNKNOWN


@dataclass(frozen=True)
class AddRequest:
    """一次提交：原始种子字节或磁力二选一，保存目录为下载器侧绝对路径。

    `paused` 默认 True 对应「受控首测」：先添加后检查，用户授权后才启动。
    """

    save_path: str
    torrent_bytes: bytes | None = None
    magnet_uri: str | None = None
    filename: str = "peach-download.torrent"
    paused: bool = True
    tags: tuple[str, ...] = ()

    def __post_init__(self) -> None:
        payloads = [value for value in (self.torrent_bytes, self.magnet_uri) if value]
        if len(payloads) != 1:
            raise DownloaderError(INVALID_ARGUMENT,
                                  {"details": "exactly one of torrent bytes or magnet URI is required"},
                                  detail="add request needs exactly one payload")
        if not str(self.save_path).startswith("/"):
            raise DownloaderError(INVALID_ARGUMENT,
                                  {"details": "save path must be an absolute path on the downloader"},
                                  detail="save path must be absolute")


@dataclass(frozen=True)
class AddResult:
    """提交回执：`raw_status`/`raw_detail` 只放英文短说明，供日志与对账证据。"""

    outcome: AddOutcome
    info_hash: str | None = None
    name: str | None = None
    raw_status: int | None = None
    raw_detail: str | None = None
    error: DownloaderError | None = None


#: 控制动作（第 14 章「控制动作和保护」）：`remove_keep_files` 属破坏性操作，
#: 引擎侧还须叠加确认票据；协议层只保证强制 `deleteFiles=false`。
START = "start"
STOP = "stop"
VERIFY = "verify"
REMOVE_KEEP_FILES = "remove_keep_files"
CONTROL_ACTIONS = frozenset({START, STOP, VERIFY, REMOVE_KEEP_FILES})


@dataclass(frozen=True)
class ControlResult:
    """控制回执：`accepted` 只表示协议受理，动作完成与否必须回读确认。"""

    action: str
    accepted: bool
    info_hash: str
    raw_status: int | None = None
    detail: str | None = None


# ---- 探测 ------------------------------------------------------------------


@dataclass(frozen=True)
class RiskFinding:
    """探测发现的危险配置：不阻止连接，但应暂停自动投递并提示用户。"""

    code: str
    params: dict[str, Any] = field(default_factory=dict)

    def as_dict(self) -> dict[str, Any]:
        return {"code": self.code, **self.params}


@dataclass(frozen=True)
class ProbeReport:
    """probe 回报：登录失败、版本不兼容与配置异常分开呈现。"""

    ok: bool
    app_version: str | None = None
    protocol_version: str | None = None
    protocol_profile: str = ""
    default_save_path: str | None = None
    capabilities: tuple[str, ...] = ()
    risks: tuple[RiskFinding, ...] = ()
    session: dict[str, Any] = field(default_factory=dict)
    error: DownloaderError | None = None


# ---- 适配器抽象与注册表 ------------------------------------------------------


@dataclass(frozen=True)
class DownloaderConfig:
    """一个下载器实例的连接配置：对应 `pt_downloader` 行的关键列。

    `mapping_ids` 只透传给上层（P05/P06 据此加载 `pt_path_mapping`），协议层不解析。
    """

    downloader_id: int
    driver: DownloaderDriver | str
    endpoint: str
    name: str = ""
    label: str = ""
    username: str = ""
    password: str = ""
    generation: int = 1
    revision: int = 1
    mapping_ids: tuple[int, ...] = ()

    def __post_init__(self) -> None:
        endpoint = str(self.endpoint or "").strip().rstrip("/")
        if not endpoint.startswith(("http://", "https://")):
            raise DownloaderError(INVALID_ARGUMENT,
                                  {"details": "endpoint must start with http:// or https://"},
                                  detail="endpoint scheme invalid")
        try:
            driver = DownloaderDriver(str(self.driver))
        except ValueError:
            raise DownloaderError(INVALID_ARGUMENT,
                                  {"details": f"unknown driver {self.driver!r}"},
                                  detail="unknown downloader driver") from None
        object.__setattr__(self, "endpoint", endpoint)
        object.__setattr__(self, "driver", driver)
        object.__setattr__(self, "mapping_ids", tuple(self.mapping_ids))


class DownloaderAdapter(ABC):
    """下载器适配器抽象：四个端口（probe / list+inspect / add / control）。"""

    driver: ClassVar[DownloaderDriver]

    def __init__(self, config: DownloaderConfig, *, transport: httpx.BaseTransport | None = None,
                 timeout: float = DEFAULT_TIMEOUT) -> None:
        self.config = config
        self.transport = transport
        self.timeout = timeout
        self._lock = threading.RLock()
        self._snapshot_cache: dict[str, TorrentSnapshot] = {}
        self._cache_at: str | None = None
        # 下载器在局域网内：直连，不读系统代理（出网代理门槛的局域网一侧）。
        self._http = httpx.Client(base_url=config.endpoint, timeout=timeout,
                                  transport=transport, follow_redirects=False, trust_env=False,
                                  headers=self._http_headers(), auth=self._http_auth())

    # -- 子类可覆盖的连接钩子
    def _http_headers(self) -> dict[str, str]:
        return {}

    def _http_auth(self) -> httpx.Auth | None:
        return None

    # -- 四个端口
    @abstractmethod
    def probe(self) -> ProbeReport:
        """连接、版本与风险配置探测；成功时同时恢复会话。"""

    @abstractmethod
    def list_torrents(self, hashes: list[str] | None = None) -> list[TorrentSnapshot]:
        """按哈希批量读取快照；`hashes=None` 表示整实例枚举。查无该哈希即不在返回里。"""

    @abstractmethod
    def inspect(self, info_hash: str) -> TorrentSnapshot | None:
        """单任务全量读取（含文件清单与 Tracker 摘要）；确认不存在时返回 None。"""

    @abstractmethod
    def add(self, request: AddRequest) -> AddResult:
        """提交一次下载：受理结果按 `AddOutcome` 路由，超时与不明结果不自动重发。"""

    @abstractmethod
    def control(self, action: str, info_hash: str) -> ControlResult:
        """对单个任务执行控制动作；空 ID、通配符与无约束批量调用一律拒绝。"""

    # -- 会话缓存与生命周期
    def _remember(self, snapshots: list[TorrentSnapshot], *, full: bool = False) -> None:
        """成功的读取后刷新只读快照缓存：认证失败期间仍可读取最后观测。

        `full=True`（整实例枚举）替换整个缓存；单任务/分片读取只合并命中的哈希，
        不把未查询的任务从缓存里挤掉。
        """
        fresh = {snapshot.info_hash: snapshot for snapshot in snapshots}
        if full:
            self._snapshot_cache = fresh
        else:
            self._snapshot_cache.update(fresh)
        self._cache_at = utc_now_iso()

    def cached_torrents(self) -> tuple[tuple[TorrentSnapshot, ...], str | None]:
        """最后已知快照与其采样时间：只读，不触发任何远端请求。"""
        return tuple(self._snapshot_cache.values()), self._cache_at

    def reset_session(self) -> None:
        """凭据或代次变化时清理会话缓存（由注册表重建时调用）。"""
        with self._lock:
            self._snapshot_cache = {}
            self._cache_at = None

    def close(self) -> None:
        with self._lock:
            self._http.close()

    def __enter__(self) -> "DownloaderAdapter":
        return self

    def __exit__(self, *_exc) -> None:
        self.close()


_REGISTRY_LOCK = threading.Lock()
_ADAPTERS: dict[int, DownloaderAdapter] = {}


def adapter_for(config: DownloaderConfig, *, transport: httpx.BaseTransport | None = None,
                timeout: float = DEFAULT_TIMEOUT) -> DownloaderAdapter:
    """按 `downloader_id` 取持久适配器：连接、Cookie、会话头与熔断状态跨调用保留。

    端点、凭据、代次或修订号变化时重建；传入新 transport（测试注入）时也重建，
    避免旧连接里留着上一个桩。生产调用方传 `transport=None` 即可一直复用。
    """
    with _REGISTRY_LOCK:
        current = _ADAPTERS.get(config.downloader_id)
        if (current is not None and current.config == config
                and (transport is None or current.transport is transport)):
            return current
        if current is not None:
            current.close()
        adapter = _build_adapter(config, transport=transport, timeout=timeout)
        _ADAPTERS[config.downloader_id] = adapter
        return adapter


def _build_adapter(config: DownloaderConfig, *, transport: httpx.BaseTransport | None,
                   timeout: float) -> DownloaderAdapter:
    # 延迟导入：两个实现模块都引用本模块的抽象与错误类型。
    from .qbittorrent import QBittorrentAdapter
    from .transmission import TransmissionAdapter

    adapters = {DownloaderDriver.QBITTORRENT: QBittorrentAdapter,
                DownloaderDriver.TRANSMISSION: TransmissionAdapter}
    return adapters[config.driver](config, transport=transport, timeout=timeout)


def reset_adapters(downloader_id: int | None = None) -> None:
    """清空注册表（默认全部）：测试隔离与服务停机时用。"""
    with _REGISTRY_LOCK:
        targets = list(_ADAPTERS) if downloader_id is None else [downloader_id]
        for key in targets:
            adapter = _ADAPTERS.pop(key, None)
            if adapter is not None:
                adapter.close()
