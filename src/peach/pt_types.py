"""T003 第 09、15 章冻结的契约类型：六组状态枚举、辅助枚举、原因码与请求响应模型。

三方逐值一致是这里的硬约束：SQL 检查约束（`migrations/0061_pt_v1_schema.sql`）、
本模块的 `StrEnum`、前端 `frontend/src/api/v1-enums.json`（由 `v1-types.ts` 消费）。
行为验收在 `tests/test_pt_foundation.py`：枚举值逐个真实插入通过、越值被拒绝。

`metadata_state` 与媒体展示状态由刮削结果与资产记录推导，不单独建列，
因此只在枚举与前端一侧冻结。允许的状态迁移见第 05 章，本模块不裁决迁移。
"""
from __future__ import annotations

import os
import time
from enum import StrEnum
from typing import Annotated, Any

from pydantic import BaseModel, ConfigDict, Field

from .user_messages import UserFacingError


class SubmissionState(StrEnum):
    """意图提交状态（11 态）：本地状态机与下载器回读的执行进度。"""

    PENDING_CONFIRM = "pending_confirm"
    QUEUED = "queued"
    RECHECKING = "rechecking"
    ACQUIRING = "acquiring"
    ACQUISITION_UNKNOWN = "acquisition_unknown"
    SUBMITTING = "submitting"
    SUBMIT_UNKNOWN = "submit_unknown"
    SUBMITTED = "submitted"
    BLOCKED = "blocked"
    REJECTED = "rejected"
    CANCELLED = "cancelled"


class DownloadState(StrEnum):
    """下载状态（7 态）：仅完整、稳定且可读的 completed 进入入库整理。"""

    PENDING = "pending"
    DOWNLOADING = "downloading"
    CHECKING = "checking"
    PAUSED = "paused"
    COMPLETED = "completed"
    ERROR = "error"
    UNKNOWN = "unknown"


class SeedingState(StrEnum):
    """做种状态（7 态）：客户端称做种且未证明实时上传时用 seeding。"""

    NOT_READY = "not_ready"
    SEEDING = "seeding"
    UPLOADING = "uploading"
    STALLED = "stalled"
    TRACKER_ERROR = "tracker_error"
    STOPPED = "stopped"
    UNKNOWN = "unknown"


class OrganizationState(StrEnum):
    """入库整理状态（8 态）：单个失败项保留各自检查点。"""

    WAITING = "waiting"
    PLANNED = "planned"
    WRITING = "writing"
    VERIFIED = "verified"
    REGISTERED = "registered"
    CONFLICT = "conflict"
    FAILED = "failed"
    REVERTED = "reverted"


class MetadataState(StrEnum):
    """刮削完成度（5 态）：与播放可用性 playable 解耦。"""

    NONE = "none"
    PENDING = "pending"
    PARTIAL = "partial"
    READY = "ready"
    FAILED = "failed"


class TargetState(StrEnum):
    """业务目标状态（7 态）：订阅与手动目标共用。"""

    WAITING_RELEASE = "waiting_release"
    SEARCHING = "searching"
    WAITING_MATCH = "waiting_match"
    REVIEW = "review"
    RESERVED = "reserved"
    SATISFIED = "satisfied"
    IGNORED = "ignored"


class Ownership(StrEnum):
    """任务归属与可操作边界（第 06 章三档接管加自有）。"""

    PEACH_MANAGED = "peach_managed"
    ADOPTED_OBSERVE = "adopted_observe"
    ADOPTED_INDEX = "adopted_index"
    ADOPTED_MANAGE = "adopted_manage"


class OperationState(StrEnum):
    """操作回执状态（7 态）：存在外部不确定项时不得显示 succeeded。

    `partial` 与 `unknown` 只进业务快照，不写入 `task_run.status`。
    """

    PENDING = "pending"
    RUNNING = "running"
    SUCCEEDED = "succeeded"
    PARTIAL = "partial"
    FAILED = "failed"
    CANCELLED = "cancelled"
    UNKNOWN = "unknown"


class SearchState(StrEnum):
    """搜索会话状态：partial 表示有可用结果但存在局部失败或截断。"""

    RUNNING = "running"
    COMPLETE = "complete"
    PARTIAL = "partial"
    FAILED = "failed"
    EXPIRED = "expired"


class TrackerState(StrEnum):
    """Tracker 观测状态：独立于客户端状态，观测过期附 stale。"""

    DISABLED = "disabled"
    UNCONTACTED = "uncontacted"
    WORKING = "working"
    UPDATING = "updating"
    FAILED = "failed"
    UNKNOWN = "unknown"


class MediaState(StrEnum):
    """媒体库展示状态：与 playable、metadata_state 分列。"""

    UNBOUND = "unbound"
    REGISTERED = "registered"
    REVIEW = "review"
    HIDDEN = "hidden"
    OFFLINE = "offline"


class Strategy(StrEnum):
    """入库整理策略：统一为 strategy（第 09 章）。"""

    INDEX_IN_PLACE = "index_in_place"
    HARDLINK = "hardlink"
    COPY = "copy"


class StartMode(StrEnum):
    """提交后的启动方式：after_verify 仅证明本次新增且复核通过后启动。"""

    AFTER_VERIFY = "after_verify"
    HOLD = "hold"


class ConnectionKind(StrEnum):
    """站点连接种类（第 13、14 章协议入口）。"""

    MTEAM = "mteam"
    TORZNAB = "torznab"
    RSS = "rss"


class DownloaderDriver(StrEnum):
    """下载器驱动：旧 aria2 沿用旧入口，不进 v1。"""

    QBITTORRENT = "qbittorrent"
    TRANSMISSION = "transmission"


class PromoEndKind(StrEnum):
    """促销截止判定（第 13 章）：未验证的空值保持 unknown，不放行自动任务。"""

    NONE = "none"
    FIXED = "fixed"
    INDEFINITE = "indefinite"
    UNKNOWN = "unknown"


#: 六组冻结状态枚举的注册表：键与 `v1-enums.json`、SQL 检查约束同形。
FROZEN_ENUMS: dict[str, type[StrEnum]] = {
    "submission_state": SubmissionState,
    "download_state": DownloadState,
    "seeding_state": SeedingState,
    "organization_state": OrganizationState,
    "metadata_state": MetadataState,
    "target_state": TargetState,
}
#: 辅助枚举：不进 SQL 检查约束，仍与前端逐值比对。
AUXILIARY_ENUMS: dict[str, type[StrEnum]] = {
    "ownership": Ownership,
    "operation_state": OperationState,
    "search_state": SearchState,
    "tracker_state": TrackerState,
    "media": MediaState,
    "strategy": Strategy,
    "start_mode": StartMode,
    "connection_kind": ConnectionKind,
    "downloader_driver": DownloaderDriver,
    "promo_end_kind": PromoEndKind,
}

#: 稳定原因码（第 15 章错误表）。信封里的 `code` 用这些机器可读值。
INVALID_INPUT = "INVALID_INPUT"
LOGIN_REQUIRED = "LOGIN_REQUIRED"
ACTION_DENIED = "ACTION_DENIED"
NOT_FOUND = "NOT_FOUND"
READ_ONLY_REPLICA = "READ_ONLY_REPLICA"
REVISION_CONFLICT = "REVISION_CONFLICT"
KEY_REUSED = "KEY_REUSED"
TARGET_BUSY = "TARGET_BUSY"
OWNERSHIP_CONFLICT = "OWNERSHIP_CONFLICT"
INTERNAL_ERROR = "INTERNAL_ERROR"
DEPENDENCY_OFFLINE = "DEPENDENCY_OFFLINE"
CONFIG_SOURCE_UNVERIFIED = "CONFIG_SOURCE_UNVERIFIED"
FILE_CONFLICT = "FILE_CONFLICT"
SOURCE_CHANGED = "SOURCE_CHANGED"
LINK_UNAVAILABLE = "LINK_UNAVAILABLE"
INSUFFICIENT_SPACE = "INSUFFICIENT_SPACE"
MAPPING_STALE = "MAPPING_STALE"
REVERT_BLOCKED = "REVERT_BLOCKED"
PREVIEW_EXPIRED = "PREVIEW_EXPIRED"
CURSOR_EXPIRED = "CURSOR_EXPIRED"
SEARCH_EXPIRED = "SEARCH_EXPIRED"
CANDIDATE_EXPIRED = "CANDIDATE_EXPIRED"
INVALID_IDEMPOTENCY_KEY = "INVALID_IDEMPOTENCY_KEY"

#: 原因码的默认 message_code（`resources/locales/*/server.json` 的 `errors.pt.*`）。
REASON_MESSAGE_CODES: dict[str, str] = {
    INVALID_INPUT: "errors.pt.invalidInput",
    LOGIN_REQUIRED: "errors.pt.loginRequired",
    ACTION_DENIED: "errors.pt.actionDenied",
    NOT_FOUND: "errors.pt.notFound",
    READ_ONLY_REPLICA: "errors.pt.readOnlyReplica",
    REVISION_CONFLICT: "errors.pt.revisionConflict",
    KEY_REUSED: "errors.pt.keyReused",
    TARGET_BUSY: "errors.pt.targetBusy",
    "RELEASE_ALREADY_REQUESTED": "errors.pt.releaseAlreadyRequested",
    OWNERSHIP_CONFLICT: "errors.pt.ownershipConflict",
    INTERNAL_ERROR: "errors.pt.internalError",
    DEPENDENCY_OFFLINE: "errors.pt.dependencyOffline",
    CONFIG_SOURCE_UNVERIFIED: "errors.pt.configSourceUnverified",
    FILE_CONFLICT: "errors.pt.fileConflict",
    SOURCE_CHANGED: "errors.pt.sourceChanged",
    LINK_UNAVAILABLE: "errors.pt.linkUnavailable",
    INSUFFICIENT_SPACE: "errors.pt.insufficientSpace",
    MAPPING_STALE: "errors.pt.mappingStale",
    REVERT_BLOCKED: "errors.pt.revertBlocked",
    PREVIEW_EXPIRED: "errors.pt.previewExpired",
    CURSOR_EXPIRED: "errors.pt.cursorExpired",
    SEARCH_EXPIRED: "errors.pt.searchExpired",
    CANDIDATE_EXPIRED: "errors.pt.candidateExpired",
    INVALID_IDEMPOTENCY_KEY: "errors.pt.invalidIdempotencyKey",
}

#: 旧异常落在 `/api/v1` 上时按状态码归入的原因码。
REASON_FOR_STATUS: dict[int, str] = {
    400: INVALID_INPUT,
    401: LOGIN_REQUIRED,
    403: ACTION_DENIED,
    404: NOT_FOUND,
    409: REVISION_CONFLICT,
    422: INVALID_INPUT,
    429: DEPENDENCY_OFFLINE,
    500: INTERNAL_ERROR,
    503: DEPENDENCY_OFFLINE,
}

#: 这几个状态码默认可重试（429 还带 Retry-After），其余一律按不可重试处理。
RETRYABLE_STATUSES = frozenset({429, 503})

_ENCODING_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"


def _base32(value: int, length: int) -> str:
    """低位起的定长 Crockford base32：`length` 位字符，超出位数的进位被丢弃。"""
    chars = []
    for _ in range(length):
        value, digit = divmod(value, 32)
        chars.append(_ENCODING_ALPHABET[digit])
    return "".join(reversed(chars))


def opaque_id(prefix: str) -> str:
    """`req_`/`op_` 前缀的不透明对象 ID：48 位毫秒时间戳 + 80 位随机数。

    各编成 10 与 16 位 Crockford base32，合计 26 位定长，字典序与时间序一致，
    日志里可排序。格式不是契约：调用方只把它当作不透明字符串保存与回显。
    """
    milliseconds = int(time.time() * 1000) & ((1 << 48) - 1)
    randomness = int.from_bytes(os.urandom(10), "big")
    return f"{prefix}{_base32(milliseconds, 10)}{_base32(randomness, 16)}"


class V1Error(UserFacingError):
    """`/api/v1` 嵌套错误信封的领域侧载体。

    `reason` 是稳定原因码（`KEY_REUSED` 这类机器可读值）；继承来的 `code`
    仍是 `server.json` 里的 message_code。HTTP 层（`web_v1_common`）负责把
    它渲染成 `{"error": {code, message_code, ...}}`，领域层只抛这一种。
    """

    def __init__(self, reason: str, params: dict | None = None, *,
                 status_code: int = 400, message_code: str | None = None,
                 retryable: bool | None = None, next_action: str | None = None,
                 current_revision: int | None = None, headers: dict | None = None) -> None:
        self.reason = reason
        self.retryable = (status_code in RETRYABLE_STATUSES) if retryable is None else retryable
        self.next_action = next_action
        self.current_revision = current_revision
        self.headers = dict(headers or {})
        super().__init__(message_code or REASON_MESSAGE_CODES.get(reason, "errors.pt.internalError"),
                         params, status_code=status_code)


class V1ErrorBody(BaseModel):
    """嵌套 `error` 对象（第 15 章）：字段集合冻结，未知端不得增删。"""

    code: str
    message_code: str
    message_params: dict[str, Any] = Field(default_factory=dict)
    retryable: bool = False
    next_action: str | None = None
    request_id: str | None = None
    current_revision: int | None = None


class V1ErrorEnvelope(BaseModel):
    error: V1ErrorBody


class RequestIdResponse(BaseModel):
    """v1 响应统一携带的请求 ID。"""

    request_id: str


class IntentAccepted(RequestIdResponse):
    """`POST /api/v1/intents` 的 202 响应（第 09 章服务契约示例）。"""

    intent_id: str
    submission_state: SubmissionState
    client_task_id: str | None = None
    next_action: str


class OperationStatus(RequestIdResponse):
    """`GET /api/v1/operations/{id}` 的业务视图：进度在 task_run，事实在业务快照。"""

    state: OperationState
    revision: int
    progress: float | None = None
    results: list[dict[str, Any]] = Field(default_factory=list)
    reason: str | None = None
    next_action: str | None = None


class VisibilityRequest(BaseModel):
    """`PUT /api/v1/assets/{asset_id}/visibility`：只写隐藏标记，不触碰磁盘与任务。"""

    hidden: bool
    reason: str | None = None


Name = Annotated[str, Field(min_length=1, max_length=256)]
Count = Annotated[int, Field(ge=0, le=2**63-1)]


class StrictBody(BaseModel):
    """拒绝额外字段及隐式转换，避免调用方注入地址或自报下载状态。"""

    model_config = ConfigDict(extra="forbid", strict=True)


class Require(StrictBody):
    """所有硬性条件必须由决策器识别，未知要求不能静默放行。"""

    min_height: Count | None = None
    min_bytes: Count | None = None
    max_bytes: Count | None = None
    min_seeders: Count | None = None
    promo_margin_s: Count | None = None
    exact_code: bool | None = None
    exclude_compilation: bool | None = None
    free_only: bool | None = None
    require_known_end_time: bool | None = None
    editions: list[Name] | None = None


class Filters(StrictBody):
    """硬条件用于筛选，偏好仅在通过筛选后参与排序。"""

    require: Require = Field(default_factory=Require)
    prefer: list[Name] = Field(default_factory=list)
