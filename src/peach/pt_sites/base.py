"""站点适配器的公共底座：抽象契约、凭据脱敏、请求预算与分页护栏。

第 02 章「适配器契约」的六项操作（probe / search / latest / detail / resolve /
account）在这里定形；M-Team、Torznab 与 RSS 的具体协议实现各自成模块。

三条铁律：
1. **搜索期零取种**：probe / search / latest / detail 一律不得触碰取种地址申请
   与原始种子下载入口（结构上只有 ``resolve`` 会发出这两类请求）。
2. **凭据永不外泄**：``x-api-key``、passkey、带签名的下载地址只存在内存里，
   日志与异常文本必须先经本模块的脱敏工具。
3. **出网边界显式声明**：外网客户端展开 ``**peach_proxy.client_options()``，
   局域网（Torznab / Prowlarr / Jackett）显式 ``trust_env=False``。

请求预算（第 13 章 MT4）以滚动时间窗记录在连接的 ``budget_json``，由调用方
在操作后持久化；预算在事务中保存，重启不清零。
"""
from __future__ import annotations

import json
import re
import unicodedata
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any
from urllib.parse import urlsplit

from .. import __version__ as peach_version
from ..pt_types import ConnectionKind, PromoEndKind, V1Error

#: 稳定 User-Agent：站点可以看到一致的客户端标识，不裸用 python-httpx 默认值。
USER_AGENT = f"Peach/{peach_version} (PT adapter; +https://github.com/kwin1113/peach)"

#: 站点错误的 message_code 命名空间（双语词条在 resources/locales/*/server.json）。
MESSAGE_CREDENTIALS_MISSING = "errors.pt.sites.credentialsMissing"
MESSAGE_AUTH_FAILED = "errors.pt.sites.authFailed"
MESSAGE_RATE_LIMITED = "errors.pt.sites.rateLimited"
MESSAGE_PROTOCOL_DRIFT = "errors.pt.sites.protocolDrift"
MESSAGE_TORRENT_REJECTED = "errors.pt.sites.torrentRejected"
MESSAGE_XML_REJECTED = "errors.pt.sites.xmlRejected"
MESSAGE_ACQUISITION_UNKNOWN = "errors.pt.sites.acquisitionUnknown"
MESSAGE_TORRENT_MISSING = "errors.pt.sites.torrentMissing"

#: 日志与异常里绝不能原样出现的请求头。
SECRET_HEADERS = frozenset({"x-api-key", "authorization", "cookie", "set-cookie"})
_URL_CREDENTIAL = re.compile(r"(?i)(apikey|api_key|passkey|token|secret|signature)=[^&\s\"'<>]+")


class SiteError(Exception):
    """站点协议层错误的基类。消息是英文、已脱敏，可直接进日志。"""

    #: 用户可见文案的 message_code；子类覆盖。
    message_code = MESSAGE_PROTOCOL_DRIFT
    #: 映射到 /api/v1 错误信封时的稳定原因码与状态码；子类覆盖。
    v1_reason = "INTERNAL_ERROR"
    v1_status = 502

    def __init__(self, message: str) -> None:
        super().__init__(message)

    def to_v1_error(self) -> V1Error:
        """转成 `/api/v1` 的领域错误载体（参数与状态由子类补充）。"""
        return V1Error(self.v1_reason, status_code=self.v1_status, message_code=self.message_code)


class SiteCredentialMissing(SiteError):
    """连接引用的凭据在凭据存储里不存在或为空。"""

    message_code = MESSAGE_CREDENTIALS_MISSING
    v1_reason = "LOGIN_REQUIRED"
    v1_status = 400


class SiteAuthError(SiteError):
    """401/403、业务授权错误或登录页：针对账号暂停新请求，保留任务与游标。"""

    message_code = MESSAGE_AUTH_FAILED
    v1_reason = "LOGIN_REQUIRED"
    v1_status = 401


class SiteGatewayError(SiteError):
    """上游网关没有返回有效搜索结果，不能视为零匹配或授权失效。"""

    v1_reason = "SITE_GATEWAY_ERROR"


class SiteRateLimited(SiteError):
    """429 或本地预算耗尽：按服务端等待时间与本地预算较晚者恢复。"""

    message_code = MESSAGE_RATE_LIMITED
    v1_reason = "DEPENDENCY_OFFLINE"
    v1_status = 429

    def __init__(self, message: str, *, retry_after_ms: int | None = None, local: bool = False) -> None:
        """本地额度只阻止对应请求类别，站点 429 才触发整站冷却。"""
        super().__init__(message)
        self.local = local
        self.retry_after_ms = retry_after_ms

    def to_v1_error(self) -> V1Error:
        return V1Error(self.v1_reason, {"retryAfterMs": self.retry_after_ms},
                       status_code=self.v1_status, message_code=self.message_code,
                       headers={"Retry-After": str(max(1, (self.retry_after_ms or 0) // 1000))})


class SiteProtocolDrift(SiteError):
    """字段缺失、类型漂移、页号不符、重复页：暂停受影响能力，其他来源继续工作。"""

    message_code = MESSAGE_PROTOCOL_DRIFT
    v1_reason = "DEPENDENCY_OFFLINE"
    v1_status = 502


class AcquisitionUnknown(SiteError):
    """取种地址已申请但结果未知（超时、地址丢失、进程重启）。不自动申请新地址。"""

    message_code = MESSAGE_ACQUISITION_UNKNOWN
    v1_reason = "DEPENDENCY_OFFLINE"
    v1_status = 503

    def __init__(self, message: str, *, definite: bool = False) -> None:
        super().__init__(message)
        #: 4xx 这类明确失败为 True；网络类不确定失败为 False。
        self.definite = definite


class TorrentSourceMissing(SiteError):
    """来源只提供磁力链接，缺少 PT 下载必需的原始种子。"""

    message_code = MESSAGE_TORRENT_MISSING
    v1_reason = "ACTION_DENIED"
    v1_status = 409


def redact_url(url: str) -> str:
    """URL 只保留 scheme://host/path：查询串、用户信息一律丢弃。"""
    try:
        parts = urlsplit(url)
    except ValueError:
        return "<unparseable-url>"
    if not parts.scheme:
        return "<no-scheme>"
    return f"{parts.scheme}://{parts.netloc.rpartition('@')[2]}{parts.path}"


def redact_text(text: str, secrets: Any = ()) -> str:
    """把已知凭据值与带凭据的查询参数从文本里抹掉；其余原样保留。"""
    result = str(text)
    for secret in secrets:
        value = str(secret)
        if value:
            result = result.replace(value, "[redacted]")
    return _URL_CREDENTIAL.sub(lambda match: f"{match.group(1)}=[redacted]", result)


def redact_headers(headers: Any) -> dict[str, str]:
    """请求/响应头脱敏：敏感头的值只报告存在，不报告内容。"""
    safe: dict[str, str] = {}
    for name, value in dict(headers).items():
        lowered = str(name).lower()
        safe[str(name)] = "[redacted]" if lowered in SECRET_HEADERS else str(value)
    return safe


def utc_now_text(moment: datetime | None = None) -> str:
    """账本时间格式：ISO-8601 UTC 毫秒文本（第 09 章）。"""
    moment = moment if moment is not None else datetime.now(timezone.utc)
    return moment.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.") + f"{moment.microsecond // 1000:03d}Z"


def parse_utc_text(value: str) -> datetime | None:
    """解析账本时间文本；无法解析返回 None（调用方按协议漂移处理）。"""
    try:
        moment = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except (TypeError, ValueError):
        return None
    return moment if moment.tzinfo else moment.replace(tzinfo=timezone.utc)


@dataclass(frozen=True)
class SiteConnectionConfig:
    """`pt_site_connection` 一行的内存形态；适配器只读，持久化由调用方负责。"""

    site_id: str
    kind: ConnectionKind
    name: str
    label: str
    account_key: str | None = None
    endpoint_profile: str = ""
    profile: dict[str, Any] = field(default_factory=dict)
    credential_ref: str | None = None
    capabilities: dict[str, Any] = field(default_factory=dict)
    budget: dict[str, Any] = field(default_factory=dict)
    cooldown_until: str | None = None
    revision: int = 1
    enabled: bool = True

    @classmethod
    def from_row(cls, row: Any) -> SiteConnectionConfig:
        """从 `pt_site_connection` 的查询行构造（列序按迁移 0061）。"""
        def loads(value: Any) -> dict:
            if not value:
                return {}
            try:
                parsed = json.loads(value)
            except (TypeError, json.JSONDecodeError):
                return {}
            return parsed if isinstance(parsed, dict) else {}

        return cls(
            site_id=str(row["site_id"]),
            kind=ConnectionKind(str(row["kind"])),
            name=str(row["name"]),
            label=str(row["label"]),
            account_key=row["account_key"],
            endpoint_profile=str(row["endpoint_profile"] or ""),
            profile=loads(row["profile_json"]),
            credential_ref=row["credential_ref"],
            capabilities=loads(row["capabilities_json"]),
            budget=loads(row["budget_json"]),
            cooldown_until=row["cooldown_until"],
            revision=int(row["revision"]),
            enabled=bool(row["enabled"]),
        )


@dataclass(frozen=True)
class AcquireAttempt:
    """已登记的取种尝试：`resolve` 的唯一入场券（第 05 章 T1a）。

    ``attempt_id`` 由意图引擎在扣减预算后写入；适配器只认非空编号，
    不允许未登记就申请取种地址。
    """

    attempt_id: str
    remote_id: str
    created_at: str
    connection_name: str


def site_labels(raw: Any, *, credential: str | None = None) -> tuple[str, ...]:
    """只接收短文本标签，保留站点拼写。数字位掩码、凭据、链接和任意结构不能当作标签。"""
    if isinstance(raw, str):
        raw = re.split(r"[,，、|;；]", raw[:4096])
    if not isinstance(raw, (tuple, list)):
        return ()
    names: dict[str, str] = {}
    for item in raw[:128]:
        if not isinstance(item, str) or len(item) > 64 or (credential and credential in item):
            continue
        name = item.strip()
        key = unicodedata.normalize("NFKC", name).casefold()
        # 站点标记可以含空格、连字符和 HDR10+ 等符号，不从 URL 或 HTML 中提取词语。
        if (not key or key.isdecimal() or not re.fullmatch(r"[\w .+#()\-·&]+", key)
                or not any(c.isalpha() for c in key) or re.fullmatch(r"[a-z0-9_-]{32,}", key)):
            continue
        names.setdefault(key, name)
        if len(names) == 32:
            break
    return tuple(names.values())


@dataclass(frozen=True)
class SiteRelease:
    """一个站点发布在某个连接下的观测快照（映射 `pt_release_observation` 的字段）。"""

    remote_id: str
    observed_at: str
    id_source: str = "site"
    title: str = ""
    subtitle: str = ""
    category: str | None = None
    size_bytes: int | None = None
    seeders: int | None = None
    leechers: int | None = None
    published_at: str | None = None
    topping_level: int = 0
    download_factor: str | None = None
    upload_factor: str | None = None
    promo_end_kind: PromoEndKind = PromoEndKind.UNKNOWN
    promo_until: str | None = None
    promo_evidence: dict[str, Any] = field(default_factory=dict)
    magnet_only: bool = False
    # 每个发布独立的原生标签，不与标题推断或同番号其他版本合并。
    site_labels: tuple[str, ...] = ()


@dataclass(frozen=True)
class SearchPage:
    """一次 search/latest 的结果与分页元数据；`raw_count` 是对端原始条数。"""

    releases: tuple[SiteRelease, ...]
    source: str
    requested_page: int = 1
    returned_page: int | None = None
    total_pages: int | None = None
    total_results: int | None = None
    raw_count: int = 0
    next_offset: int | None = None
    complete: bool = True


@dataclass(frozen=True)
class ProbeReport:
    """测试连接的结果：成功只点亮授权与搜索，其余能力单独记录（第 13 章 MT1）。"""

    source: str
    auth: str = "unknown"
    search: str = "unknown"
    detail: str = "unknown"
    resolve: str = "unknown"
    account: str = "unknown"
    message: str = ""
    # 仅供配置接口选择本地化文案，站点原文始终留在协议层。
    reason: str | None = None


@dataclass(frozen=True)
class AccountSnapshot:
    """站点账号统计（逐字段可空）；首版无可靠口径时不计算。"""

    uploaded_bytes: int | None = None
    downloaded_bytes: int | None = None
    ratio: str | None = None
    level: str | None = None
    sampled_at: str | None = None


@dataclass(frozen=True)
class BudgetWindow:
    """一个滚动窗口：``kind`` 的请求在 ``window_ms`` 内至多 ``limit`` 次。"""

    kind: str
    window_ms: int
    limit: int


class BudgetLedger:
    """滚动窗口预算账本：状态即 ``budget_json`` 的内容，由调用方持久化。

    短事务口径：检查与登记都在内存完成，调用方在操作后把 :attr:`state`
    写回连接行；重启后从 ``budget_json`` 恢复，预算不清零。
    """

    def __init__(self, windows: tuple[BudgetWindow, ...], state: dict[str, Any] | None = None) -> None:
        self.windows = windows
        self.state: dict[str, Any] = state or {}
        self.state.setdefault("events", {})
        self.state.setdefault("last_request_ms", 0)

    def _events(self, kind: str) -> list[int]:
        events = self.state["events"].get(kind)
        if not isinstance(events, list):
            events = []
            self.state["events"][kind] = events
        return events

    def prune(self, now_ms: int) -> None:
        """清掉超出最长窗口的时间戳（短事务内先清理再检查，第 13 章 MT4）。"""
        longest = max(window.window_ms for window in self.windows)
        for kind in list(self.state["events"]):
            self.state["events"][kind] = [stamp for stamp in self._events(kind)
                                          if now_ms - stamp <= longest]

    def check(self, kind: str, now_ms: int) -> int | None:
        """该类别现在是否允许一次请求；不允许时返回需要等待的毫秒数。"""
        self.prune(now_ms)
        wait_ms = 0
        for window in (item for item in self.windows if item.kind == kind):
            events = [stamp for stamp in self._events(kind) if now_ms - stamp < window.window_ms]
            if len(events) >= window.limit:
                # 调低上限后可能超额多次，须等到窗口内剩余次数严格小于上限。
                release = sorted(events)[-window.limit]
                wait_ms = max(wait_ms, window.window_ms - (now_ms - release))
        return wait_ms or None

    def consume(self, kind: str, now_ms: int) -> None:
        """登记一次请求；申请前占用一份，失败与结果未知也保留占用。"""
        self._events(kind).append(int(now_ms))
        self.state["last_request_ms"] = int(now_ms)


class PagingMonitor:
    """字符串分页的护栏：页号不符、重复页、字段漂移均暂停推进（第 13 章 MT2）。"""

    def __init__(self) -> None:
        self._seen_pages: dict[int, frozenset[str]] = {}
        self._seen_ids: set[str] = set()
        self._offsets: dict[int, tuple[str, ...]] = {}

    def observe(self, *, requested_page: int, returned_page: int | None,
                item_ids: list[str], total_pages: int | None = None) -> None:
        """核对一页结果；违反契约时抛 :class:`SiteProtocolDrift`。"""
        if returned_page is None:
            raise SiteProtocolDrift(f"page {requested_page}: response missing pageNumber")
        if returned_page != requested_page:
            raise SiteProtocolDrift(
                f"requested page {requested_page} but site returned page {returned_page}")
        if total_pages is not None and returned_page > total_pages:
            raise SiteProtocolDrift(
                f"returned page {returned_page} exceeds totalPages {total_pages}")
        signature = frozenset(item_ids)
        if not signature and requested_page in self._seen_pages:
            return
        if signature and signature == self._seen_pages.get(requested_page):
            raise SiteProtocolDrift(f"page {requested_page} repeated identical items")
        if requested_page in self._seen_pages:
            raise SiteProtocolDrift(f"page {requested_page} served twice with different items")
        self._seen_pages[requested_page] = signature
        self._seen_ids.update(item_ids)

    def duplicates_within_search(self, item_ids: list[str]) -> list[str]:
        """同一轮搜索里跨页重复出现的发布 ID（对端翻页漂移的信号）。"""
        seen: set[str] = set()
        repeated: set[str] = set()
        for item in item_ids:
            if item in self._seen_ids and item not in seen:
                repeated.add(item)
            seen.add(item)
        return sorted(repeated)

    def observe_offset(self, offset: int, next_offset: int, item_ids: list[str]) -> None:
        """offset 分页（Torznab）的护栏：同一 offset 重复或条目重叠即漂移。"""
        signature = tuple(item_ids)
        if int(next_offset) == int(offset) and signature:
            raise SiteProtocolDrift(f"offset {offset} did not advance")
        previous = self._offsets.get(int(offset))
        if previous is not None and tuple(previous) == signature and signature:
            raise SiteProtocolDrift(f"offset {offset} served identical items twice")
        for seen_offset, seen_ids in self._offsets.items():
            if seen_offset != int(offset) and signature and set(signature) & set(seen_ids):
                raise SiteProtocolDrift(
                    f"offset {offset} repeats items already served at offset {seen_offset}")
        self._offsets[int(offset)] = signature


class SiteAdapter(ABC):
    """站点适配器抽象：probe / search / latest / detail / resolve / account。

    实现约定：
    - 构造时注入配置、凭据与（测试用的）传输层；不做网络请求；
    - ``search`` 与 ``latest`` 只读发布元数据，绝不申请取种地址或下载种子；
    - ``resolve`` 必须持有 :class:`AcquireAttempt`，地址只在内存中短存；
    - 所有日志与异常文本经 :func:`redact_text` / :func:`redact_url` 脱敏。
    """

    kind: ConnectionKind

    @abstractmethod
    def probe(self, *, keyword: str | None = None) -> ProbeReport:
        """测试连接：用最小搜索验证授权与搜索，不取种。"""

    @abstractmethod
    def search(self, keyword: str, *, categories: tuple[str, ...] = (),
               page: int = 1, page_size: int | None = None,
               monitor: PagingMonitor | None = None) -> SearchPage:
        """关键词搜索一页；分页护栏由调用方持有并逐页传入。"""

    @abstractmethod
    def latest(self, *, page: int = 1,
               monitor: PagingMonitor | None = None) -> SearchPage:
        """最新发布一页：置顶项标记 topping_level，水位线推进交给调用方。"""

    @abstractmethod
    def detail(self, remote_id: str) -> SiteRelease:
        """发布复核：重新核对优惠、有效期与文件清单，缺失标 unknown。"""

    @abstractmethod
    def resolve(self, attempt: AcquireAttempt) -> bytes:
        """按已登记的取种尝试申请地址并取回原始种子字节。"""

    def account(self) -> AccountSnapshot | None:
        """站点账号统计；无可靠口径的实现返回 None（不计算、不猜）。"""
        return None
