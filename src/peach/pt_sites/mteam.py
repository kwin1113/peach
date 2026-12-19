"""M-Team 原生适配器（第 13 章 MT1–MT5 的离线契约实现）。

授权：``x-api-key`` 请求头，令牌只从本地凭据存储读入内存；适配器永不读 Cookie、
不代登录、不调用管理端点。请求统一携带稳定 User-Agent；外网客户端展开
``**peach_proxy.client_options()``（按连接选定代理，失败不私自切换）。

分区与分页：``mode``（adult / normal）必填并写入连接 ``profile_json``；分页字段
兼容 ``int | str``，页号不符、重复页、字段漂移一律按协议漂移暂停推进。

取种（与详情复核分离）：只有 :meth:`MTeamAdapter.resolve` 会申请取种地址；
它必须持有引擎已登记的 :class:`AcquireAttempt`。``genDlToken`` 返回的地址只在
内存中短存，取原始种子用独立客户端（不带 ``x-api-key``、Cookie、Referer），但
复用与 ``genDlToken`` 相同的代理配置与 User-Agent，禁止自动跳转，至多手动验证
两次允许的跳转，每跳重验。

预算（MT4）：默认搜索 800 次/滚动 24 小时、详情 80 次/滚动小时、取种 80 次/滚动小时
且 800 次/滚动 24 小时；申请前占用，失败与结果未知也保留占用；同账号同站点至多
一个活动请求且间隔至少 5 秒；401/403 与业务授权错误按 :class:`SiteAuthError`
抛出，429 按服务端等待时间与本地预算较晚者恢复。

字段语义（MT3）在这里集中实现：无损十进制发布 ID、``int | str`` 数值兼容、
置顶识别（``toppingLevel > 0``）、倍率表与优惠判定（fixed / indefinite /
unknown 的区分见 :func:`judge_promotion`）。
"""
from __future__ import annotations

import json
import logging
import threading
import time
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any, Mapping
from urllib.parse import quote, urljoin, urlsplit
from zoneinfo import ZoneInfo

import httpx

from .. import peach_proxy
from ..content_words import MTEAM_INVALID_KEY_MESSAGES
from ..follow_secrets import credential_store_for
from ..pt_types import ConnectionKind, PromoEndKind
from . import bencode_strict
from .base import (
    USER_AGENT,
    AcquisitionUnknown,
    AcquireAttempt,
    BudgetLedger,
    BudgetWindow,
    PagingMonitor,
    ProbeReport,
    SearchPage,
    SiteAdapter,
    SiteAuthError,
    SiteConnectionConfig,
    SiteCredentialMissing,
    SiteError,
    SiteGatewayError,
    SiteProtocolDrift,
    SiteRateLimited,
    SiteRelease,
    parse_utc_text,
    redact_text,
    site_labels,
    utc_now_text,
)
from .presets import MTEAM

LOGGER = logging.getLogger("peach.pt_sites.mteam")

SITE_KEY = "mteam"
DEFAULT_API_ROOT = MTEAM.api_root
DEFAULT_TIMEZONE = "Asia/Shanghai"
SEARCH_PATH = "/torrent/search"
DETAIL_PATH = "/torrent/detail"
GEN_DL_TOKEN_PATH = "/torrent/genDlToken"
REQUEST_TIMEOUT_S = 30.0
JSON_BODY_CAP_BYTES = 4 * 1024 * 1024
#: 同账号同站点两次 API 请求的最小间隔（第 13 章 MT4）。
MIN_REQUEST_INTERVAL_S = 5.0
#: 取原始种子时允许的手动跳转次数上限。
MAX_MANUAL_REDIRECTS = 2

#: 倍率表（第 13 章 MT3）：未在授权样本上校准的枚举一律 unknown。
DISCOUNT_FACTORS: dict[str, tuple[str, str]] = {
    "NORMAL": ("1", "1"),
    "FREE": ("0", "1"),
    "PERCENT_50": ("0.5", "1"),
    "PERCENT_70": ("0.3", "1"),
    "_2X_FREE": ("0", "2"),
    "_2X_PERCENT_50": ("0.5", "2"),
    "_2X": ("1", "2"),
}
#: 明确返回 JSON null 截止时、可能表示「无固定截止」的候选枚举。
INDEFINITE_CANDIDATES = frozenset({"FREE", "_2X_FREE"})

# M-Team Wiki 的 API 建议速率。按建议值的 80% 初始化，无需改写已有连接。
MAX_LIMITS = {"search_day": 1000, "detail_hour": 100, "acquire_hour": 100, "acquire_day": 1000}
DEFAULT_LIMITS = {name: cap * 4 // 5 for name, cap in MAX_LIMITS.items()}


def valid_limits(limits: object) -> bool:
    """只接受完整的正整数配置，拒绝布尔值、未知键及超过站方建议的额度。"""
    return (isinstance(limits, dict) and limits.keys() == MAX_LIMITS.keys()
            and all(type(limits[k]) is int and 1 <= limits[k] <= cap for k, cap in MAX_LIMITS.items())
            and limits["acquire_hour"] <= limits["acquire_day"])


def budget_windows(state: Mapping[str, Any]) -> tuple[BudgetWindow, ...]:
    """适配器与持久账本统一按同一份同账号额度创建滚动窗口。"""
    limits = state.get("limits")
    if not valid_limits(limits):
        limits = DEFAULT_LIMITS
    hour = 3600 * 1000
    return (BudgetWindow("search", 24 * hour, limits["search_day"]),
            BudgetWindow("detail", hour, limits["detail_hour"]),
            BudgetWindow("acquire", hour, limits["acquire_hour"]),
            BudgetWindow("acquire", 24 * hour, limits["acquire_day"]))


BUDGET_WINDOWS = budget_windows({})

#: 同账号同站点的节奏登记：key 为账号槽位，value 为上次请求的单调时钟。
_ACCOUNT_PACES: dict[str, float] = {}
_ACCOUNT_LOCKS: dict[str, threading.Lock] = {}
_REGISTRY_LOCK = threading.Lock()


def _account_lock(key: str) -> threading.Lock:
    with _REGISTRY_LOCK:
        return _ACCOUNT_LOCKS.setdefault(key, threading.Lock())


def nonnegative_int(value: Any) -> int | None:
    """非负整数或纯数字字符串；空、越界与异常值为 None，真实 0 不丢失。"""
    if isinstance(value, bool):
        return None
    if isinstance(value, int):
        return value if value >= 0 else None
    if isinstance(value, str):
        text = value.strip()
        if text.isascii() and text.isdigit():
            return int(text)
    return None


def parse_site_moment(value: Any, *, site_tz: ZoneInfo, timezone_verified: bool) -> datetime | None:
    """站点时间解析：带显式时区偏移的直接转换；无偏移的仅在时区已确认后转换。"""
    moment, _why = _parse_site_moment(value, site_tz=site_tz, timezone_verified=timezone_verified)
    return moment


def _parse_site_moment(value: Any, *, site_tz: ZoneInfo,
                       timezone_verified: bool) -> tuple[datetime | None, str | None]:
    """解析站点时间并给出失败原因（naive 且时区未确认是单独的原因码）。"""
    text = str(value or "").strip()
    if not text:
        return None, "unparseable_end"
    candidate = text.replace(" ", "T", 1) if (" " in text and "T" not in text) else text
    for form in (candidate, text):
        try:
            moment = datetime.fromisoformat(form)
            break
        except ValueError:
            continue
    else:
        return None, "unparseable_end"
    if moment.tzinfo is not None:
        return moment.astimezone(timezone.utc), None
    if not timezone_verified:
        return None, "timezone_unverified"
    return moment.replace(tzinfo=site_tz).astimezone(timezone.utc), None


def strict_page_number(value: Any) -> int | None:
    """分页数字：只接受 int 或纯数字字符串（``int | str`` 兼容），其余 None。"""
    return nonnegative_int(value)


def site_timezone(profile: Mapping[str, Any]) -> ZoneInfo:
    name = str(profile.get("timezone") or DEFAULT_TIMEZONE)
    try:
        return ZoneInfo(name)
    except Exception:  # ZoneInfo 对未知名字抛多种异常，统一按默认时区
        return ZoneInfo(DEFAULT_TIMEZONE)


@dataclass(frozen=True)
class PromoJudgment:
    """优惠判定结果：区分 fixed / indefinite / unknown，证据按连接记录。"""

    end_kind: PromoEndKind
    promo_until: str | None
    download_factor: str | None
    upload_factor: str | None
    evidence: dict[str, Any]

    @property
    def reason(self) -> str:
        """判定依据短码（unknown 时必填，便于显示与手动复核）。"""
        return str(self.evidence.get("reason") or "")


def judge_promotion(status: Mapping[str, Any] | None, *, now: datetime,
                    site_tz: ZoneInfo, timezone_verified: bool,
                    indefinite_verified: frozenset[str]) -> PromoJudgment:
    """按第 13 章 MT3 的优惠判定表得出 ``promo_end_kind`` 与倍率。

    - 已验证枚举 + 可解析且未过期的截止 → ``fixed``；已过期立即失效（``none``）；
    - ``FREE`` / ``_2X_FREE`` 且截止为 JSON null：仅在当前连接、分区和协议版本
      已验证该组合表示无固定截止时转 ``indefinite``，其余 ``unknown``；
    - 字段缺失、空串、时间解析失败、语义冲突或未知枚举 → ``unknown``（保留原因）。
    """
    if not isinstance(status, Mapping):
        return PromoJudgment(PromoEndKind.UNKNOWN, None, None, None,
                             {"reason": "status_missing"})
    discount = status.get("discount")
    end_present = "discountEndTime" in status
    discount_end = status.get("discountEndTime")
    base = {"raw_discount": discount if isinstance(discount, str) else None,
            "end_field_present": end_present, "observed_at": utc_now_text(now)}
    if discount in (None, ""):
        return PromoJudgment(PromoEndKind.UNKNOWN, None, None, None,
                             {**base, "reason": "discount_missing" if discount is None else "discount_empty"})
    # 个人优惠先于基础枚举裁决：确认生效时覆盖基础优惠，无法确认一律 unknown。
    personal = _judge_personal_promo(status, now=now, site_tz=site_tz,
                                     timezone_verified=timezone_verified)
    if personal is not None:
        return personal
    if discount == "NORMAL":
        # 无促销枚举没有截止语义（带截止字段也视为无促销）。
        return PromoJudgment(PromoEndKind.NONE, None, "1", "1",
                             {**base, "reason": "no_promotion"})
    if not isinstance(discount, str) or discount not in DISCOUNT_FACTORS:
        return PromoJudgment(PromoEndKind.UNKNOWN, None, None, None,
                             {**base, "reason": "unknown_enum"})
    factors = DISCOUNT_FACTORS[discount]
    if not end_present or discount_end is None:
        if discount in INDEFINITE_CANDIDATES and discount in indefinite_verified:
            return PromoJudgment(PromoEndKind.INDEFINITE, None, factors[0], factors[1],
                                 {**base, "reason": "indefinite_verified"})
        return PromoJudgment(PromoEndKind.UNKNOWN, None, None, None,
                             {**base, "reason": "null_end_unverified"})
    moment, why = _parse_site_moment(discount_end, site_tz=site_tz,
                                     timezone_verified=timezone_verified)
    if moment is None:
        return PromoJudgment(PromoEndKind.UNKNOWN, None, None, None,
                             {**base, "reason": why or "unparseable_end"})
    if moment <= now:
        return PromoJudgment(PromoEndKind.NONE, None, None, None,
                             {**base, "reason": "expired", "parsed_end": utc_now_text(moment)})
    return PromoJudgment(PromoEndKind.FIXED, utc_now_text(moment), factors[0], factors[1],
                         {**base, "reason": "verified_enum"})


def _judge_personal_promo(status: Mapping[str, Any], *, now: datetime,
                          site_tz: ZoneInfo, timezone_verified: bool) -> PromoJudgment | None:
    """个人优惠（promotionRule / mallSingleFree）：确认适用前一律 unknown。"""
    raw_discount = status.get("discount")
    base = {"raw_discount": raw_discount if isinstance(raw_discount, str) else None,
            "observed_at": utc_now_text(now)}
    rule = status.get("promotionRule")
    if isinstance(rule, Mapping) and rule:
        return PromoJudgment(PromoEndKind.UNKNOWN, None, None, None,
                             {**base, "reason": "promotion_rule_unverified"})
    mall = status.get("mallSingleFree")
    if mall in (None, False, "", 0):
        return None
    if not isinstance(mall, Mapping) or str(mall.get("status")) != "ONGOING":
        return PromoJudgment(PromoEndKind.UNKNOWN, None, None, None,
                             {**base, "reason": "mall_unverified"})
    window_ok = _mall_window_contains(mall, now=now, site_tz=site_tz,
                                      timezone_verified=timezone_verified)
    if window_ok is None:
        return PromoJudgment(PromoEndKind.UNKNOWN, None, None, None,
                             {**base, "reason": "mall_window_unknown"})
    if not window_ok:
        return PromoJudgment(PromoEndKind.NONE, None, None, None,
                             {**base, "reason": "mall_window_past"})
    return PromoJudgment(PromoEndKind.INDEFINITE, None, "0", None,
                         {**base, "reason": "mall_single_free"})


def _mall_window_contains(mall: Mapping[str, Any], *, now: datetime,
                          site_tz: ZoneInfo, timezone_verified: bool) -> bool | None:
    start = parse_site_moment(mall.get("startTime"), site_tz=site_tz,
                              timezone_verified=timezone_verified)
    end = parse_site_moment(mall.get("endTime"), site_tz=site_tz,
                            timezone_verified=timezone_verified)
    if start is not None and now < start:
        return False
    if end is not None and now >= end:
        return False
    if start is None and end is None:
        return None
    return True


class DownloadAddressRejected(SiteProtocolDrift):
    """地址不在授权范围内，只向任务中心返回固定原因，不保留签名地址。"""

    v1_reason = "DOWNLOAD_ADDRESS_REJECTED"


class InvalidApiKey(SiteAuthError):
    """M-Team 明确返回密钥无效，区别于权限不足及其他拒绝访问。"""


class MTeamAdapter(SiteAdapter):
    """M-Team 原生连接的适配器实例：一个连接（一个账号槽位 + 分区）一个实例。"""

    kind = ConnectionKind.MTEAM

    def __init__(self, config: SiteConnectionConfig, credential: str | None, *,
                 transport: httpx.BaseTransport | None = None,
                 proxy_root=None, clock=time.monotonic, epoch=time.time,
                 sleeper=time.sleep) -> None:
        mode = config.profile.get("mode")
        if mode not in ("adult", "normal"):
            raise SiteProtocolDrift(
                f"connection {config.name}: profile.mode must be adult or normal")
        self._config = config
        self._credential = credential or None
        self._transport = transport
        self._proxy_root = proxy_root
        self._clock = clock
        self._epoch = epoch
        self._sleeper = sleeper
        self._mode = str(mode)
        self._api_root = str(config.profile.get("api_root") or DEFAULT_API_ROOT).rstrip("/")
        self._budget = BudgetLedger(budget_windows(config.budget), _copy_state(config.budget))
        self._lock = _account_lock(self._account_key)

    # -- 构造辅助 ---------------------------------------------------------

    @classmethod
    def from_connection(cls, config: SiteConnectionConfig, *, secrets_root=None,
                        transport: httpx.BaseTransport | None = None, **kwargs) -> MTeamAdapter:
        """从连接行构造：凭据按 ``credential_ref`` 从本地凭据存储读取。"""
        credential = None
        if config.credential_ref:
            root = secrets_root if secrets_root is not None else peach_proxy.secrets_root()
            stored = credential_store_for(root).load(config.credential_ref)
            if stored:
                credential = stored.values.get("x_api_key") or stored.values.get("api_key")
        return cls(config, credential, transport=transport, **kwargs)

    @property
    def budget(self) -> BudgetLedger:
        """滚动窗口预算账本；调用方在操作后用 :meth:`budget_state` 持久化。"""
        return self._budget

    def budget_state(self) -> dict[str, Any]:
        """导出可写回 ``budget_json`` 的状态（重启后预算不清零）。"""
        return json.loads(json.dumps(self._budget.state))

    def _account_key(self) -> str:
        return self._config.account_key or f"{SITE_KEY}:{self._config.name}"

    # -- 适配器契约 -------------------------------------------------------

    def probe(self, *, keyword: str | None = None) -> ProbeReport:
        """测试连接：页长 1 的最小搜索，成功只点亮授权与搜索（第 13 章 MT1）。"""
        try:
            term = keyword or str(self._config.profile.get("probe_keyword") or "1")
            self.search(term, page_size=1)
        except SiteAuthError as error:
            reason = "SITE_INVALID_API_KEY" if isinstance(error, InvalidApiKey) else "SOURCE_DENIED"
            return ProbeReport(source=self._config.name, auth="blocked", reason=reason,
                               message=redact_text(str(error), [self._credential]))
        except SiteRateLimited as error:
            return ProbeReport(source=self._config.name, reason="RATE_LIMITED", message=redact_text(str(error)))
        except SiteError as error:
            # 按异常类型归因，不解析可能含私密数据的异常字符串。
            reason = "SOURCE_FAILED"
            if isinstance(error, SiteGatewayError):
                reason = "SITE_GATEWAY_ERROR"
            elif isinstance(error.__cause__, httpx.TimeoutException):
                reason = "SOURCE_TIMEOUT"
            elif isinstance(error.__cause__, httpx.TransportError):
                reason = "DEPENDENCY_OFFLINE"
            elif isinstance(error, SiteProtocolDrift):
                reason = "SOURCE_INCOMPLETE"
            return ProbeReport(source=self._config.name, search="blocked", reason=reason,
                               message=redact_text(str(error), [self._credential]))
        return ProbeReport(source=self._config.name, auth="verified", search="verified")

    def search(self, keyword: str, *, categories: tuple[str, ...] = (),
               page: int = 1, page_size: int | None = None,
               monitor: PagingMonitor | None = None, mode: str | None = None,
               sort: dict[str, str] | None = None, visible: int = 1) -> SearchPage:
        """`POST /torrent/search`：一页一次，测试与追新同样计入搜索预算。"""
        body: dict[str, Any] = {"mode": mode or self._mode,
                                "pageNumber": int(page),
                                "pageSize": int(page_size or 25),
                                "visible": int(visible)}
        if keyword:
            body["keyword"] = keyword
        if categories:
            body["categories"] = [str(item) for item in categories]
        if sort:
            body.update({key: str(value) for key, value in sort.items()})
        data = self._post_json(SEARCH_PATH, json_body=body, kind="search")
        return self._parse_search_page(data, requested_page=int(page), monitor=monitor)

    def latest(self, *, page: int = 1, page_size: int | None = 50,
               monitor: PagingMonitor | None = None) -> SearchPage:
        """最新发布：空关键词 + 发布时间倒序；置顶项靠 ``topping_level`` 标记。"""
        return self.search("", page=page, page_size=page_size, monitor=monitor,
                           sort={"sortField": "CREATED_DATE", "sortDirection": "DESC"})

    def detail(self, remote_id: str) -> SiteRelease:
        """`POST /torrent/detail` 发布复核：响应发布 ID 必须相同。"""
        data = self._post_json(DETAIL_PATH, id_value=remote_id, kind="detail")
        if not isinstance(data, Mapping):
            raise SiteProtocolDrift("detail response data is not an object")
        if str(data.get("id")) != str(remote_id):
            raise SiteProtocolDrift(
                f"detail id mismatch: asked {remote_id} got {redact_text(str(data.get('id')))}")
        return self._row_to_release(data)

    def resolve(self, attempt: AcquireAttempt) -> bytes:
        """申请取种地址并取回原始种子字节（第 05 章 T1a 的站点侧）。

        必须持有引擎登记过的取种尝试；地址只在内存短存，取回的原始字节交给
        调用方用 :func:`bencode_strict.validate_torrent` 校验。
        """
        if not isinstance(attempt, AcquireAttempt) or not attempt.attempt_id:
            raise SiteError("resolve requires a registered acquire attempt")
        if attempt.connection_name != self._config.name:
            raise SiteError("acquire attempt belongs to a different connection")
        address = self._gen_dl_token(attempt.remote_id)
        current = self._validate_download_url(address, "genDlToken data")
        return self._fetch_torrent(current)

    # -- HTTP 与预算 ------------------------------------------------------

    def _client_options(self) -> dict[str, Any]:
        if self._transport is not None:
            return {"transport": self._transport, "trust_env": False}
        return peach_proxy.client_options(self._proxy_root)

    def _auth_headers(self) -> dict[str, str]:
        if not self._credential:
            raise SiteCredentialMissing(
                f"connection {self._config.name}: x-api-key credential is missing")
        return {"x-api-key": self._credential, "Accept": "application/json",
                "User-Agent": USER_AGENT}

    def _epoch_ms(self) -> int:
        """当前纪元毫秒：预算窗口的记账单位（持久化后重启不清零）。"""
        return int(self._epoch() * 1000)

    def _enforce_cooldown(self) -> None:
        until = parse_utc_text(self._config.cooldown_until) if self._config.cooldown_until else None
        if until is not None:
            now = datetime.fromtimestamp(self._epoch(), tz=timezone.utc)
            if until > now:
                wait = int((until - now).total_seconds() * 1000)
                raise SiteRateLimited(f"connection {self._config.name} is cooling down",
                                      retry_after_ms=wait)

    def _enforce_pace(self) -> None:
        key = self._account_key()
        last = _ACCOUNT_PACES.get(key)
        now = self._clock()
        if last is not None and now - last < MIN_REQUEST_INTERVAL_S:
            self._sleeper(MIN_REQUEST_INTERVAL_S - (now - last))
        _ACCOUNT_PACES[key] = self._clock()

    def _post_json(self, path: str, *, kind: str, json_body: dict | None = None,
                   id_value: str | None = None) -> Any:
        """一次受预算、节奏与冷却约束的 API 请求；返回业务信封里的 ``data``。"""
        self._enforce_cooldown()
        wait = self._budget.check(kind, self._epoch_ms())
        if wait is not None:
            raise SiteRateLimited(f"local {kind} budget exhausted", retry_after_ms=wait, local=True)
        self._budget.consume(kind, self._epoch_ms())
        url = self._api_root + path
        form = {"id": str(id_value)} if id_value is not None else None
        if id_value is not None and str(self._config.profile.get("id_encoding", "form")) == "query":
            url = f"{url}?id={quote(str(id_value), safe='')}"
            form = None
        with self._lock:
            self._enforce_pace()
            options = self._client_options()
            try:
                with httpx.Client(**options, headers=self._auth_headers(),
                                  timeout=REQUEST_TIMEOUT_S) as client:
                    response = client.post(url, json=json_body, data=form)
                    body = _bounded_read(response, JSON_BODY_CAP_BYTES)
            except httpx.HTTPError as error:
                if kind == "acquire":
                    # 预算已占用、地址未取得：转入取种结果未知，不自动重试。
                    raise AcquisitionUnknown(
                        f"genDlToken request failed: {type(error).__name__}") from error
                raise SiteError(f"M-Team request failed: {type(error).__name__}") from error
        return self._unwrap(response, body, kind=kind)

    def _unwrap(self, response: httpx.Response, body: bytes, *, kind: str) -> Any:
        """HTTP 成功还要顶层 code 为 0 且 data 结构符合预期；登录页不是空结果。"""
        status = response.status_code
        if status in (401, 403):
            raise SiteAuthError(f"HTTP {status} from M-Team API")
        if status == 429:
            # 按服务端等待时间与本地预算较晚者恢复（第 13 章 MT4）。
            server_wait = _retry_after_ms(response) or 0
            local_wait = self._budget.check(kind, self._epoch_ms()) or 0
            raise SiteRateLimited("HTTP 429 from M-Team API",
                                  retry_after_ms=max(server_wait, local_wait))
        # 只给只读搜索提供手动重试提示，不改变取种请求的受理判定。
        if kind == "search" and status in (502, 503, 504, 520, 521, 522, 523, 524):
            raise SiteGatewayError(f"HTTP {status} from M-Team search gateway")
        if status != 200:
            raise SiteError(f"HTTP {status} from M-Team API")
        stripped = body.lstrip()
        if stripped.startswith(b"<"):
            raise SiteAuthError("M-Team API returned HTML instead of JSON")
        try:
            payload = json.loads(body)
        except (UnicodeDecodeError, json.JSONDecodeError) as error:
            raise SiteProtocolDrift("M-Team API returned a non-JSON body") from error
        if not isinstance(payload, dict):
            raise SiteProtocolDrift("M-Team API envelope is not an object")
        code = payload.get("code")
        if code not in (0, "0"):
            # 站点对错误令牌同样返回 HTTP 200。仅识别明确的业务拒绝，不把所有非零码归为认证失败。
            message_text = str(payload.get("message", ""))
            if code in (1, "1") and message_text.strip().casefold() in MTEAM_INVALID_KEY_MESSAGES:
                raise InvalidApiKey("M-Team rejected the API key")
            message = redact_text(message_text, [self._credential])
            raise SiteError(f"M-Team business error code={code}: {message}")
        return payload.get("data")

    def _parse_search_page(self, data: Any, *, requested_page: int,
                           monitor: PagingMonitor | None) -> SearchPage:
        if not isinstance(data, Mapping):
            raise SiteProtocolDrift("search response data is not an object")
        rows = data.get("data")
        if not isinstance(rows, list):
            raise SiteProtocolDrift("search response has no data list")
        returned_page = strict_page_number(data.get("pageNumber"))
        if returned_page is None:
            raise SiteProtocolDrift("search response missing numeric pageNumber")
        total_pages = strict_page_number(data.get("totalPages"))
        total_results = strict_page_number(data.get("total"))
        # 站点的空结果可标为第 1 页、总页数 0。仅将明确的空首页折算为单页，
        # 让两层分页检查一致；非空页、错页和后续越界页仍按原规则拒绝。
        if requested_page == returned_page == 1 and total_pages == total_results == 0 and not rows:
            total_pages = 1
        releases = [self._row_to_release(row) for row in rows]
        usable = [item for item in releases if item.remote_id]
        dropped = len(releases) - len(usable)
        if dropped:
            LOGGER.warning("search page %s dropped %d rows without usable ids",
                           requested_page, dropped)
        if monitor is not None:
            monitor.observe(requested_page=requested_page, returned_page=returned_page,
                            item_ids=[item.remote_id for item in usable],
                            total_pages=total_pages)
        complete = bool(total_pages is not None and returned_page >= total_pages) or not rows
        return SearchPage(releases=tuple(usable), source=self._config.name,
                          requested_page=requested_page, returned_page=returned_page,
                          total_pages=total_pages, total_results=total_results,
                          raw_count=len(rows), complete=complete)

    def _row_to_release(self, row: Any) -> SiteRelease:
        """MT3 字段转换：无损 ID、``int | str`` 数值、置顶与优惠判定。"""
        if not isinstance(row, Mapping):
            raise SiteProtocolDrift("release row is not an object")
        now = datetime.fromtimestamp(self._epoch(), tz=timezone.utc)
        status = row.get("status") if isinstance(row.get("status"), Mapping) else {}
        raw_id = row.get("id")
        remote_id = _lossless_id(raw_id)
        published, source_field = _published_at(row, status, site_tz=self._site_tz(),
                                                timezone_verified=self._timezone_verified())
        judgment = judge_promotion(status, now=now, site_tz=self._site_tz(),
                                   timezone_verified=self._timezone_verified(),
                                   indefinite_verified=self._indefinite_verified())
        title = row.get("name")
        subtitle = row.get("smallDescr")
        return SiteRelease(
            remote_id=remote_id,
            observed_at=utc_now_text(now),
            title=title if isinstance(title, str) else "",
            subtitle=subtitle if isinstance(subtitle, str) else "",
            # 新标签直接给出名称，旧字段仅在没有可用新标签时作为文本回退。
            site_labels=(site_labels(row.get("labelsNew"), credential=self._credential)
                         or site_labels(row.get("labels"), credential=self._credential)),
            category=_optional_text(row.get("category")),
            size_bytes=nonnegative_int(row.get("size")),
            seeders=nonnegative_int(status.get("seeders")),
            leechers=nonnegative_int(status.get("leechers")),
            published_at=published,
            topping_level=nonnegative_int(status.get("toppingLevel")) or 0,
            download_factor=judgment.download_factor,
            upload_factor=judgment.upload_factor,
            promo_end_kind=judgment.end_kind,
            promo_until=judgment.promo_until,
            promo_evidence=judgment.evidence | {"published_field": source_field},
            magnet_only=False,
        )

    # -- 能力快照相关 -----------------------------------------------------

    def _site_tz(self) -> ZoneInfo:
        return site_timezone(self._config.profile)

    def _timezone_verified(self) -> bool:
        snapshot = self._config.capabilities.get("mteam")
        return bool(isinstance(snapshot, Mapping) and snapshot.get("timezone_verified"))

    def _indefinite_verified(self) -> frozenset[str]:
        snapshot = self._config.capabilities.get("mteam")
        if not isinstance(snapshot, Mapping):
            return frozenset()
        verified = snapshot.get("indefinite_verified", ())
        return frozenset(item for item in verified if isinstance(item, str))

    # -- 取种地址与原始字节 ----------------------------------------------

    def _gen_dl_token(self, remote_id: str) -> str:
        """`POST /torrent/genDlToken`：``data`` 必须是非空 HTTPS 地址。"""
        data = self._post_json(GEN_DL_TOKEN_PATH, id_value=remote_id, kind="acquire")
        if not isinstance(data, str) or not data.strip():
            raise SiteProtocolDrift("genDlToken data is not a non-empty string")
        return data.strip()

    def _validate_download_url(self, url: str, where: str, *, previous: str = "") -> str:
        """校验地址与允许的端口、主机；禁止用户信息与非 HTTPS 协议。"""
        try:
            parts = urlsplit(url)
            host = (parts.hostname or "").lower()
            port = 443 if parts.port is None else parts.port
            # 让实际发送请求的解析器也确认同一目标，避免两种 URL 解析方式出现分歧。
            request_url = httpx.URL(url)
        except (ValueError, httpx.InvalidURL):
            raise DownloadAddressRejected(f"{where}: invalid address") from None
        allowed_hosts = self._allowed_download_hosts()
        host_ok = any(host == entry or host.endswith(f".{entry}") for entry in allowed_hosts)
        # 独立交付域只能从已通过校验的官方 API 跳入。显式下载名单完全覆盖默认授权。
        if previous and not self._config.profile.get("download_hosts"):
            host_ok |= (urlsplit(previous).hostname, host) in MTEAM.redirects
        allowed_ports = self._allowed_ports()
        if (parts.scheme != "https" or not host or not host_ok
                or parts.username is not None or parts.password is not None or port not in allowed_ports
                or request_url.host != host or request_url.scheme != "https" or request_url.userinfo):
            raise DownloadAddressRejected(f"{where}: address outside the approved download surface")
        return url

    def _allowed_download_hosts(self) -> tuple[str, ...]:
        hosts = self._config.profile.get("download_hosts")
        if isinstance(hosts, (list, tuple)) and hosts:
            return tuple(str(item).lower() for item in hosts)
        return MTEAM.download_hosts

    def _allowed_ports(self) -> tuple[int, ...]:
        ports = self._config.profile.get("download_ports")
        if isinstance(ports, (list, tuple)) and ports:
            return tuple(int(item) for item in ports)
        return (443,)

    def _fetch_torrent(self, url: str) -> bytes:
        """独立客户端 GET 原始种子：不带凭据头、禁自动跳转、每跳重验。"""
        current = url
        try:
            options = self._client_options()
            with httpx.Client(**options, headers={"User-Agent": USER_AGENT},
                              timeout=REQUEST_TIMEOUT_S, follow_redirects=False) as client:
                for _hop in range(MAX_MANUAL_REDIRECTS + 1):
                    with client.stream("GET", current) as response:
                        if response.status_code in (301, 302, 303, 307, 308):
                            location = response.headers.get("location", "")
                            try:
                                if not location.strip():
                                    raise ValueError
                                target = urljoin(current, location)
                            except ValueError:
                                raise DownloadAddressRejected("invalid download redirect") from None
                            current = self._validate_download_url(target, "download redirect", previous=current)
                            # 请求只使用本跳地址的签名，不向下一跳附送站点返回的 Cookie。
                            client.cookies.clear()
                            continue
                        if response.status_code != 200:
                            status = response.status_code
                            definite = 400 <= status < 500 and status not in (408, 429)
                            raise AcquisitionUnknown(
                                f"torrent fetch ended with HTTP {status}", definite=definite)
                        return _bounded_read(response, bencode_strict.MAX_TORRENT_BYTES)
        except httpx.HTTPError as error:
            # httpx 即使禁用自动跳转也会预解析 Location，畸形端口可能在读响应前就被拒绝。
            if isinstance(error, httpx.RemoteProtocolError) and isinstance(error.__context__, httpx.InvalidURL):
                raise DownloadAddressRejected("invalid download redirect") from None
            raise AcquisitionUnknown(f"torrent fetch failed: {type(error).__name__}") from None
        raise DownloadAddressRejected("torrent address exceeded the manual redirect budget")

    # 搜索路径不经过这里：结构上 probe/search/latest/detail 都不会触碰
    # genDlToken 与原始种子下载，取种只发生在 resolve。


def _copy_state(budget: dict[str, Any]) -> dict[str, Any]:
    try:
        return json.loads(json.dumps(budget or {}))
    except (TypeError, json.JSONDecodeError):
        return {}


def _lossless_id(raw: Any) -> str:
    """无损十进制字符串：int 与纯数字字符串直通，浮点一律拒绝。"""
    if isinstance(raw, bool) or raw is None:
        return ""
    if isinstance(raw, int):
        return str(raw)
    if isinstance(raw, str) and raw.isascii() and raw.isdigit():
        return raw
    return ""


def _optional_text(raw: Any) -> str | None:
    if isinstance(raw, str) and raw:
        return raw
    if isinstance(raw, int) and not isinstance(raw, bool):
        return str(raw)
    return None


def _published_at(row: Mapping[str, Any], status: Mapping[str, Any], *,
                  site_tz: ZoneInfo, timezone_verified: bool) -> tuple[str | None, str]:
    """发布时间优先行级 ``createdDate``，保留字段来源；更新时间不冒充发布时间。"""
    for field in ("createdDate", "status.createdDate"):
        value = row.get("createdDate") if field == "createdDate" else status.get("createdDate")
        if value in (None, ""):
            continue
        moment = parse_site_moment(value, site_tz=site_tz, timezone_verified=timezone_verified)
        if moment is not None:
            return utc_now_text(moment), field
        return None, field
    return None, ""


def _bounded_read(response: httpx.Response, cap: int) -> bytes:
    """流式有界读取：超过上限立即失败，不把超大响应拉进内存。"""
    chunks: list[bytes] = []
    total = 0
    for chunk in response.iter_bytes(chunk_size=16384):
        total += len(chunk)
        if total > cap:
            raise SiteError(f"response body exceeds {cap} bytes")
        chunks.append(chunk)
    return b"".join(chunks)


def _retry_after_ms(response: httpx.Response) -> int | None:
    header = response.headers.get("Retry-After")
    if header is None:
        return None
    text = header.strip()
    if text.isascii() and text.isdigit():
        return int(text) * 1000
    return 60 * 1000
