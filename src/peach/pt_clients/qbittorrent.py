"""qBittorrent Web API v2 适配器（4.4+ / 5.x）。

关键协议决策（第 14 章 QB1）：
- 最低 Web API `2.8.4`；控制动作与添加参数严格按 `webapiVersion >= 2.11.0` 切换
  `start`/`stop` 与 `stopped`，旧版回退 `resume`/`pause` 与 `paused`；
- `POST /torrents/add` 传原始 `.torrent` 字节（multipart `torrents` 字段），固定
  `contentLayout=Original` + `autoTMM=false`；`202`/`409` 一律归「待对账」而非拒绝；
- 任务回读同时取 `hash`/`infohash_v1`/`infohash_v2`，区分纯 v1、混合与纯 v2；
- 批量 `hashes` 按 `<= 50` 分片（也可改走 `POST /api/v2/torrents/info`）；
- 首次 403/认证失败立即实例级熔断（qB 连续 5 次失败会封来源 IP 1 小时）：
  熔断期内拒绝一切写操作，只读请求也停发，最后已知快照仍可读；只有 `probe`
  复检成功才恢复。会话自然过期（曾有成功登录）例外：只读请求允许重登一次。
"""
from __future__ import annotations

import logging
import re
from dataclasses import replace

import httpx

from ..pt_types import DownloaderDriver, DownloadState, SeedingState, TrackerState
from .base import (
    AUTH_FAILED, BAD_REPLY, CIRCUIT_OPEN, CONTROL_ACTIONS, HASH_HYBRID, HASH_V1, HASH_V2,
    INVALID_ARGUMENT, REMOVE_KEEP_FILES, REQUEST_REJECTED, SESSION_EXPIRED, START, STOP,
    UNREACHABLE, VERIFY, VERSION_UNSUPPORTED, AddOutcome, AddRequest, AddResult, ControlResult,
    DownloaderAdapter, DownloaderConfig, DownloaderError, FileEntry, ProbeReport, RiskFinding,
    TorrentSnapshot, TrackerSummary, client_params, clamped_unit, epoch_to_iso, int_or_none,
    normalize_info_hash, parse_version_text, relative_file_name, sanitize_announce_url,
    utc_now_iso, version_at_least,
)

LOGGER = logging.getLogger(__name__)

#: 最低 Web API 版本（qB >= 4.4.0；`files.index` 自 2.8.2 起稳定存在）。
MIN_WEBAPI_VERSION = (2, 8, 4)
#: start/stop 与 stopped 参数的能力分界（qB >= 5.0）。
START_STOP_WEBAPI_VERSION = (2, 11, 0)
#: `infohash_v1` / `infohash_v2` 字段的引入版本。
V2_INFOHASH_WEBAPI_VERSION = (2, 9, 0)
#: 批量查询单片的哈希上限：50 × 41 字符仍在常见 URL 长度限制内。
MAX_HASHES_PER_QUERY = 50

_HEX40 = re.compile(r"\A[0-9a-f]{40}\Z")

#: qB 原始状态 → 统一下载状态（第 06 章映射表；`moving` 仍算在跑）。
_QB_DOWNLOAD_STATE: dict[str, DownloadState] = {
    "error": DownloadState.ERROR, "missingFiles": DownloadState.ERROR,
    "allocating": DownloadState.DOWNLOADING, "downloading": DownloadState.DOWNLOADING,
    "metaDL": DownloadState.DOWNLOADING, "forcedMetaDL": DownloadState.DOWNLOADING,
    "forcedDL": DownloadState.DOWNLOADING, "stalledDL": DownloadState.DOWNLOADING,
    "moving": DownloadState.DOWNLOADING,
    "checkingDL": DownloadState.CHECKING, "checkingResumeData": DownloadState.CHECKING,
    "checkingUP": DownloadState.CHECKING,
    "queuedDL": DownloadState.PENDING, "queuedUP": DownloadState.COMPLETED,
    "pausedDL": DownloadState.PAUSED, "stoppedDL": DownloadState.PAUSED,
    "uploading": DownloadState.COMPLETED, "forcedUP": DownloadState.COMPLETED,
    "stalledUP": DownloadState.COMPLETED, "pausedUP": DownloadState.COMPLETED,
    "stoppedUP": DownloadState.COMPLETED,
}

#: qB 原始状态 → 统一做种状态（仅完成态有意义，其余在快照组装时补）。
_QB_SEEDING_STATE: dict[str, SeedingState] = {
    "uploading": SeedingState.UPLOADING, "forcedUP": SeedingState.UPLOADING,
    "stalledUP": SeedingState.STALLED, "queuedUP": SeedingState.NOT_READY,
    "pausedUP": SeedingState.STOPPED, "stoppedUP": SeedingState.STOPPED,
}

#: qB Tracker 状态 0-4 → 统一枚举。
_QB_TRACKER_STATE: dict[int, TrackerState] = {
    0: TrackerState.DISABLED, 1: TrackerState.UNCONTACTED, 2: TrackerState.WORKING,
    3: TrackerState.UPDATING, 4: TrackerState.FAILED,
}

#: qB 内置伪 Tracker（DHT/PeX/LSD）：不出现在 Tracker 摘要里。
_SYNTHETIC_TRACKERS = frozenset({"dht", "pex", "lsd"})

#: 已完成下载、可参与 Tracker 覆盖判定的做种态。
_SEEDING_ACTIVE = frozenset({SeedingState.UPLOADING, SeedingState.SEEDING, SeedingState.STALLED})


def _optional_hash(value: object) -> str | None:
    text = str(value or "").strip().lower()
    return text if _HEX40.match(text) else None


def classify_hash(row: dict) -> tuple[str, int, str | None, str | None]:
    """区分纯 v1 / 混合 / 纯 v2，防止把纯 v2 截断的 40 位 `hash` 误认作 v1 哈希。

    返回（canonical info_hash、hash_version、infohash_v1、infohash_v2）：
    纯 v2 的 canonical id 就是 qB 的截断 `hash`，完整身份在 `infohash_v2`；
    混合种子以 v1 哈希为 canonical id。
    """
    raw_hash = _optional_hash(row.get("hash"))
    if raw_hash is None:
        raise DownloaderError(BAD_REPLY, detail="torrent row without a valid hash")
    if row.get("infohash_v1") is None and row.get("infohash_v2") is None:
        # 旧版 API（< 2.9.0）没有这两个字段：那是纯 v1 时代。
        return raw_hash, HASH_V1, None, None
    v1 = _optional_hash(row.get("infohash_v1"))
    v2 = str(row.get("infohash_v2") or "").strip().lower() or None
    if v1 and v2:
        return v1, HASH_HYBRID, v1, v2
    if v2:
        return raw_hash, HASH_V2, None, v2
    canonical = v1 or raw_hash
    return canonical, HASH_V1, v1, None


def _removes_torrent(value: object) -> bool:
    """分享达限动作里会删任务/删文件的取值（1 删任务、3 删任务并删文件）。"""
    if isinstance(value, bool) or value is None:
        return False
    return str(value) in ("1", "3")


def _preference_risks(prefs: dict) -> tuple[RiskFinding, ...]:
    """探测危险 preferences：可能自动删文件或悄悄跳过文件时告警并暂停自动投递。"""
    risks = []
    for field in ("share_limit_action", "max_ratio_act"):
        if field in prefs and _removes_torrent(prefs.get(field)):
            risks.append(RiskFinding("share_limit_removes_torrent", {"field": field}))
    for field in ("max_seeding_time_act", "max_seeding_time_action"):
        if field in prefs and _removes_torrent(prefs.get(field)):
            risks.append(RiskFinding("share_limit_removes_torrent", {"field": field}))
    if prefs.get("excluded_file_names_enabled"):
        risks.append(RiskFinding("excluded_file_names"))
    if prefs.get("temp_path_enabled") and prefs.get("temp_path"):
        risks.append(RiskFinding("temp_path", {"path": str(prefs.get("temp_path"))}))
    return tuple(risks)


def _relative_to(root: str | None, path: str | None) -> str | None:
    """`content_path` 相对 `save_path` 的余段：内容根定位，不重复拼接保存根。"""
    if not root or not path or not path.startswith(root):
        return None
    remainder = path[len(root):].lstrip("/")
    return remainder or ""


class AuthBreaker:
    """实例级认证熔断器：首次认证失败即断开，直到 probe 复检成功才复位。"""

    def __init__(self) -> None:
        self._tripped_at: str | None = None

    @property
    def tripped(self) -> bool:
        return self._tripped_at is not None

    @property
    def tripped_at(self) -> str | None:
        return self._tripped_at

    def trip(self) -> None:
        self._tripped_at = self._tripped_at or utc_now_iso()

    def reset(self) -> None:
        self._tripped_at = None


class QBittorrentAdapter(DownloaderAdapter):
    """按 `downloader_id` 持久化 Cookie 会话与熔断状态的 qB 适配器。"""

    driver = DownloaderDriver.QBITTORRENT

    def __init__(self, config: DownloaderConfig, *, transport: httpx.BaseTransport | None = None,
                 timeout: float = 15.0, prefer_post: bool = False) -> None:
        super().__init__(config, transport=transport, timeout=timeout)
        self.prefer_post = prefer_post
        self._breaker = AuthBreaker()
        self._authenticated_once = False
        self._webapi_version: tuple[int, ...] | None = None

    # -- 连接钩子
    def _http_headers(self) -> dict[str, str]:
        # qB 校验 Origin/Referer 与实例匹配（CSRF 防护）。
        endpoint = self.config.endpoint
        return {"Referer": endpoint, "Origin": endpoint}

    # -- 登录与请求
    def _login(self, *, probing: bool = False) -> None:
        """表单登录；明确认证失败立即熔断，网络错误按不可达上报。"""
        if not self.config.password:
            # 匿名 qB：不发登录。没有「登录成功」证据，首个 403 就按认证失败熔断。
            return
        try:
            response = self._http.post("/api/v2/auth/login",
                                       data={"username": self.config.username,
                                             "password": self.config.password})
        except httpx.HTTPError as error:
            raise DownloaderError(UNREACHABLE, client_params(self.config.label),
                                  detail=f"login: {error}") from None
        body = response.text.strip().casefold().rstrip(".")
        if response.status_code in (401, 403) or body == "fails":
            self._trip("login", response.status_code)
            raise DownloaderError(AUTH_FAILED, client_params(self.config.label),
                                  detail=f"login rejected with status {response.status_code}")
        # qB 5.3.1 对已登录的会话返回 204，不再签发 Cookie。只允许复检继续，
        # 由紧随其后的受保护读请求确认会话，首次登录和失效重登仍需明确凭据。
        if (probing and self._authenticated_once and response.status_code == 204
                and response.request.headers.get("cookie") and "set-cookie" not in response.headers):
            return
        if (response.status_code == 204 and any(cookie.value for cookie in response.cookies.jar)) \
                or body == "ok":
            self._authenticated_once = True
            return
        raise DownloaderError(BAD_REPLY, client_params(self.config.label),
                              detail=f"unrecognized login reply status {response.status_code}")

    def _trip(self, action: str, status: int | None) -> None:
        self._breaker.trip()
        LOGGER.warning("qbittorrent downloader %s auth breaker tripped (action=%s status=%s); "
                       "writes rejected until a successful probe",
                       self.config.downloader_id, action, status)

    def _ensure_session(self) -> None:
        """首个操作前补一次登录：add/control/list 不要求调用方先 probe。"""
        if not self._authenticated_once and self.config.password:
            self._login()

    def _reject_when_open(self) -> None:
        if self._breaker.tripped:
            raise DownloaderError(CIRCUIT_OPEN, client_params(self.config.label),
                                  detail="auth breaker open for this instance")

    def _send(self, method: str, path: str, *, action: str, read_only: bool,
              data=None, files=None, params=None, retry_expiry: bool = True) -> httpx.Response:
        """统一请求出口：熔断检查、网络错误归类与认证失败处理。"""
        if self._breaker.tripped and action != "probe":
            raise DownloaderError(AUTH_FAILED, client_params(self.config.label),
                                  detail="circuit open for this instance")
        try:
            response = self._http.request(method, path, data=data, files=files, params=params)
        except httpx.HTTPError as error:
            raise DownloaderError(UNREACHABLE, client_params(self.config.label),
                                  detail=f"{action}: {error}") from None
        if response.status_code in (401, 403):
            self._handle_denial(response, action, read_only, retry_expiry)
            # 仅明确失效的只读请求走到这里。复用统一出口处理第二次拒绝及传输故障。
            return self._send(method, path, action=action, read_only=True, data=data,
                              files=files, params=params, retry_expiry=False)
        if response.status_code == 404:
            raise DownloaderError(BAD_REPLY, client_params(self.config.label),
                                  detail=f"{action}: endpoint not found")
        if response.status_code >= 500:
            raise DownloaderError(UNREACHABLE, client_params(self.config.label),
                                  detail=f"{action}: server status {response.status_code}")
        return response

    def _handle_denial(self, response: httpx.Response, action: str, read_only: bool,
                       retry_expiry: bool) -> None:
        """普通拒绝立即熔断。仅在 401 明确撤销已发送的 SID 时认定自然过期。"""
        expired = (response.status_code == 401 and self._authenticated_once
                   and "SID=" in response.request.headers.get("cookie", "")
                   and any(re.match(r"^SID=;.*\bMax-Age=0(?:;|$)", cookie, re.I)
                           for cookie in response.headers.get_list("set-cookie")))
        if not expired or action == "probe" or not retry_expiry:
            self._trip(action, response.status_code)
            raise DownloaderError(AUTH_FAILED, client_params(self.config.label),
                                  detail=f"{action} denied with status {response.status_code}")
        self._authenticated_once = False
        if not read_only:
            # 写请求不重登、不重放，留给下一次只读对账恢复会话。
            raise DownloaderError(SESSION_EXPIRED, client_params(self.config.label),
                                  detail=f"{action} hit an expired session before write")
        self._login()

    def _json(self, response: httpx.Response, action: str):
        try:
            return response.json()
        except ValueError:
            raise DownloaderError(BAD_REPLY, client_params(self.config.label),
                                  detail=f"{action}: reply is not JSON") from None

    # -- 版本与探测
    def _webapi(self) -> tuple[int, ...] | None:
        if self._webapi_version is None:
            response = self._send("GET", "/api/v2/app/webapiVersion", action="probe", read_only=True)
            self._webapi_version = parse_version_text(response.text)
        return self._webapi_version

    def _use_start_stop(self) -> bool:
        return version_at_least(self._webapi(), START_STOP_WEBAPI_VERSION)

    def probe(self) -> ProbeReport:
        label = self.config.label or self.config.name
        params = client_params(label)
        with self._lock:
            try:
                self._login(probing=True)
                app_version = self._send("GET", "/api/v2/app/version",
                                         action="probe", read_only=True).text.strip()
                webapi_text = self._send("GET", "/api/v2/app/webapiVersion",
                                         action="probe", read_only=True).text.strip()
                self._webapi_version = parse_version_text(webapi_text)
                prefs = self._json(self._send("GET", "/api/v2/app/preferences",
                                              action="probe", read_only=True), "readPreferences")
            except DownloaderError as error:
                return ProbeReport(ok=False, error=error)
            if not isinstance(prefs, dict):
                return ProbeReport(ok=False, app_version=app_version, protocol_version=webapi_text,
                                   error=DownloaderError(BAD_REPLY, params, detail="preferences not an object"))
            if not version_at_least(self._webapi_version, MIN_WEBAPI_VERSION):
                error = DownloaderError(VERSION_UNSUPPORTED,
                                        {**params, "protocol": "qBittorrent Web API",
                                         "version": webapi_text, "minimum": "2.8.4"},
                                        detail="webapi version below minimum")
                return ProbeReport(ok=False, app_version=app_version, protocol_version=webapi_text,
                                   error=error)
            capabilities = ("start_stop" if self._use_start_stop() else "pause_resume",)
            if version_at_least(self._webapi_version, V2_INFOHASH_WEBAPI_VERSION):
                capabilities += ("v2_infohash",)
            # 复检全链路成功才复位熔断：这是恢复轮询的唯一入口。
            self._breaker.reset()
            self._authenticated_once = True
            save_path = str(prefs.get("save_path") or "") or None
            return ProbeReport(ok=True, app_version=app_version, protocol_version=webapi_text,
                               protocol_profile="webapi2", default_save_path=save_path,
                               capabilities=capabilities, risks=_preference_risks(prefs),
                               session={"save_path": save_path,
                                        "temp_path_enabled": bool(prefs.get("temp_path_enabled")),
                                        "excluded_file_names_enabled": bool(prefs.get("excluded_file_names_enabled"))})

    # -- 读取
    def list_torrents(self, hashes: list[str] | None = None) -> list[TorrentSnapshot]:
        with self._lock:
            if self._breaker.tripped:
                raise DownloaderError(AUTH_FAILED, client_params(self.config.label),
                                      detail="circuit open for this instance")
            self._ensure_session()
            rows = self._list_rows(hashes)
            snapshots = [self._snapshot_from_row(row) for row in rows]
            self._remember(snapshots, full=hashes is None)
            return snapshots

    def _list_rows(self, hashes: list[str] | None) -> list[dict]:
        if hashes is None:
            return self._fetch_rows(None)
        rows: list[dict] = []
        wanted = [normalize_info_hash(info_hash) for info_hash in hashes]
        for start in range(0, len(wanted), MAX_HASHES_PER_QUERY):
            rows.extend(self._fetch_rows(wanted[start:start + MAX_HASHES_PER_QUERY]))
        return rows

    def _fetch_rows(self, chunk: list[str] | None) -> list[dict]:
        if chunk is None:
            response = self._send("GET", "/api/v2/torrents/info", action="readTorrents", read_only=True)
        elif self.prefer_post:
            response = self._send("POST", "/api/v2/torrents/info", action="readTorrents",
                                  read_only=True, data={"hashes": "|".join(chunk)})
        else:
            response = self._send("GET", "/api/v2/torrents/info", action="readTorrents",
                                  read_only=True, params={"hashes": "|".join(chunk)})
        rows = self._json(response, "readTorrents")
        if not isinstance(rows, list):
            raise DownloaderError(BAD_REPLY, client_params(self.config.label),
                                  detail="torrents/info did not return a list")
        return rows

    def inspect(self, info_hash: str) -> TorrentSnapshot | None:
        with self._lock:
            info_hash = normalize_info_hash(info_hash)
            if self._breaker.tripped:
                raise DownloaderError(AUTH_FAILED, client_params(self.config.label),
                                      detail="circuit open for this instance")
            self._ensure_session()
            rows = self._fetch_rows([info_hash])
            if not rows:
                return None
            snapshot = self._snapshot_from_row(rows[0])
            files = self._files(info_hash)
            trackers = self._trackers(info_hash)
            snapshot = replace(snapshot, files=files, trackers=trackers,
                               selected_size=sum(entry.size for entry in files if entry.selected),
                               seeding_state=self._seeding_with_trackers(snapshot, trackers))
            self._remember([snapshot])
            return snapshot

    def _files(self, info_hash: str) -> tuple[FileEntry, ...]:
        response = self._send("GET", "/api/v2/torrents/files", action="readFiles",
                              read_only=True, params={"hash": info_hash})
        rows = self._json(response, "readFiles")
        if not isinstance(rows, list):
            raise DownloaderError(BAD_REPLY, client_params(self.config.label),
                                  detail="torrents/files did not return a list")
        entries = []
        for row in sorted(rows, key=lambda item: int_or_none(item.get("index")) or 0):
            size = int_or_none(row.get("size")) or 0
            progress = clamped_unit(row.get("progress"))
            priority = int_or_none(row.get("priority"))
            entries.append(FileEntry(
                index=int_or_none(row.get("index")) or len(entries),
                name=relative_file_name(row.get("name")),
                size=size,
                completed=int(size * (progress or 0.0)),
                selected=bool(priority),
                priority=priority,
                progress=progress))
        return tuple(entries)

    def _trackers(self, info_hash: str) -> tuple[TrackerSummary, ...]:
        response = self._send("GET", "/api/v2/torrents/trackers", action="readTrackers",
                              read_only=True, params={"hash": info_hash})
        rows = self._json(response, "readTrackers")
        if not isinstance(rows, list):
            raise DownloaderError(BAD_REPLY, client_params(self.config.label),
                                  detail="torrents/trackers did not return a list")
        summaries = []
        for row in rows:
            url = str(row.get("url") or "")
            # qB 5.3.1 的占位行使用 ** [DHT] **，并非真实地址。仅匹配已知的三种占位符。
            if url.strip("* ").strip("[]").casefold() in _SYNTHETIC_TRACKERS:
                continue
            status = _QB_TRACKER_STATE.get(int_or_none(row.get("status")) or -1, TrackerState.UNKNOWN)
            summaries.append(TrackerSummary(url=sanitize_announce_url(url), status=status,
                                            tier=int_or_none(row.get("tier")),
                                            seeds=int_or_none(row.get("num_seeds"))))
        return tuple(summaries)

    @staticmethod
    def _seeding_with_trackers(snapshot: TorrentSnapshot,
                               trackers: tuple[TrackerSummary, ...]) -> SeedingState:
        """做种态且全部真实 Tracker 失败 → tracker_error；否则保留状态表结果。"""
        if snapshot.seeding_state in _SEEDING_ACTIVE and trackers \
                and all(tracker.status is TrackerState.FAILED for tracker in trackers):
            return SeedingState.TRACKER_ERROR
        return snapshot.seeding_state

    def _snapshot_from_row(self, row: dict) -> TorrentSnapshot:
        info_hash, hash_version, v1, v2 = classify_hash(row)
        state = str(row.get("state") or "")
        download = _QB_DOWNLOAD_STATE.get(state, DownloadState.UNKNOWN)
        seeding = _QB_SEEDING_STATE.get(state)
        if seeding is None:
            seeding = SeedingState.UNKNOWN if download in (DownloadState.ERROR, DownloadState.UNKNOWN) \
                else SeedingState.NOT_READY
        save_root = str(row.get("save_path") or "") or None
        seeding_time = int_or_none(row.get("seeding_time"))
        # qB 返回 100 天的占位值时隐藏估时，避免把它当成实际剩余时间。
        speed = int_or_none(row.get("dlspeed"))
        eta = int_or_none(row.get("eta"))
        return TorrentSnapshot(
            completed_bytes=int_or_none(row.get("completed")),
            downloaded_bytes=int_or_none(row.get("downloaded")),
            # 缺少强制状态、队列关闭或内容已完成时不授权调序。
            queue_position=(int_or_none(row.get("priority")) if row.get("force_start") is False
                            and (int_or_none(row.get("amount_left")) or 0) > 0 else None),
            download_bps=speed if speed is not None and speed >= 0 else None,
            eta_seconds=eta if eta is not None and 0 <= eta < 8640000 else None,
            info_hash=info_hash, hash_version=hash_version, download_state=download,
            seeding_state=seeding, observed_at=utc_now_iso(), raw_state=state,
            infohash_v1=v1, infohash_v2=v2,
            name=str(row.get("name") or "") or None,
            progress=clamped_unit(row.get("progress")),
            total_size=int_or_none(row.get("size")),
            save_root=save_root,
            content_root=_relative_to(save_root, str(row.get("content_path") or "") or None),
            uploaded=int_or_none(row.get("uploaded")),
            ratio=_clamp_ratio(row.get("ratio")),
            seeding_seconds=seeding_time if seeding_time is not None and seeding_time >= 0 else None,
            added_at=epoch_to_iso(row.get("added_on")),
            tags=tuple(t.strip() for t in str(row.get("tags") or "").split(",") if t.strip()),
            error_kind="client_error" if state in ("error", "missingFiles") else None)

    def move_to_back(self, snapshot: TorrentSnapshot) -> bool:
        """只发一次移尾请求。用同一实例的锁串行复查，绝不走暂停或删除接口。"""
        with self._lock:
            key = normalize_info_hash(snapshot.info_hash)
            rows = self.list_torrents()
            current = next((r for r in rows if r.info_hash == key), None)
            if (not current or not current.queue_position or current.queue_position < 1
                    or current.raw_state not in ('downloading', 'stalledDL') or current.download_bps != 0
                    or current.added_at != snapshot.added_at or current.save_root != snapshot.save_root
                    or current.completed_bytes != snapshot.completed_bytes
                    or current.downloaded_bytes != snapshot.downloaded_bytes
                    or current.progress != snapshot.progress or current.queue_position != snapshot.queue_position
                    or not any(r.raw_state == 'queuedDL' and (r.queue_position or 0) > current.queue_position
                               for r in rows)):
                return False
            response = self._send("POST", "/api/v2/torrents/bottomPrio", action="control",
                                  read_only=False, data={"hashes": key})
            # 排队功能被关闭时 qB 明确拒绝该指令，不能保留待确认的计数。
            return response.status_code == 200

    # -- 提交与控制
    def add(self, request: AddRequest) -> AddResult:
        with self._lock:
            self._reject_when_open()
            data = {"savepath": request.save_path, "autoTMM": "false", "contentLayout": "Original"}
            if request.tags:
                data["tags"] = ",".join(request.tags)
            files = None
            if request.torrent_bytes is not None:
                files = {"torrents": (request.filename, request.torrent_bytes,
                                      "application/x-bittorrent")}
            else:
                data["urls"] = request.magnet_uri
            try:
                # Web API 版本端点也要求登录，冷启动不能先试未认证访问。
                self._ensure_session()
                stopped = "true" if request.paused else "false"
                if self._use_start_stop():
                    data["stopped"] = stopped
                else:
                    data["paused"] = stopped
                response = self._send("POST", "/api/v2/torrents/add", action="addTorrent",
                                      read_only=False, data=data, files=files)
            except DownloaderError as error:
                # 结果不明的提交保留尝试：交给上层进入 submit_unknown 对账。
                # 认证类错误原样抛出：请求确定未发出或已被明确拒绝，不算「不明」。
                if error.kind in (UNREACHABLE, SESSION_EXPIRED):
                    return AddResult(AddOutcome.UNKNOWN, raw_detail=error.detail, error=error)
                raise
            return self._add_result(response)

    def _add_result(self, response: httpx.Response) -> AddResult:
        status = response.status_code
        body = response.text.strip()
        if status == 200:
            folded = body.casefold()
            if folded.startswith("fail"):
                return AddResult(AddOutcome.REJECTED, raw_status=status, raw_detail=body[:120])
            if folded.rstrip(".") == "ok":
                return AddResult(AddOutcome.ACCEPTED, raw_status=status, raw_detail="Ok")
            return AddResult(AddOutcome.PENDING_RECONCILE, raw_status=status,
                             raw_detail=f"unrecognized body {body[:60]!r}")
        if status == 202:
            return AddResult(AddOutcome.PENDING_RECONCILE, raw_status=status,
                             raw_detail="accepted for processing")
        if status == 409:
            return AddResult(AddOutcome.PENDING_RECONCILE, raw_status=status,
                             raw_detail="conflict: not added or already known")
        if status == 415:
            return AddResult(AddOutcome.REJECTED, raw_status=status,
                             raw_detail="unsupported torrent file")
        return AddResult(AddOutcome.UNKNOWN, raw_status=status,
                         raw_detail=f"http status {status}")

    def control(self, action: str, info_hash: str) -> ControlResult:
        if action not in CONTROL_ACTIONS:
            raise DownloaderError(INVALID_ARGUMENT,
                                  {"details": f"unknown control action {action!r}"},
                                  detail="unknown control action")
        with self._lock:
            info_hash = normalize_info_hash(info_hash)
            self._reject_when_open()
            self._ensure_session()
            data: dict[str, str] = {"hashes": info_hash}
            if action == REMOVE_KEEP_FILES:
                data["deleteFiles"] = "false"
            response = self._send("POST", self._control_path(action), action="control",
                                  read_only=False, data=data)
            if response.status_code != 200:
                raise DownloaderError(REQUEST_REJECTED,
                                      {**client_params(self.config.label), "action": action},
                                      detail=f"control {action} status {response.status_code}")
            return ControlResult(action=action, accepted=True, info_hash=info_hash,
                                 raw_status=response.status_code)

    def _control_path(self, action: str) -> str:
        modern = self._use_start_stop()
        if action == START:
            return "/api/v2/torrents/start" if modern else "/api/v2/torrents/resume"
        if action == STOP:
            return "/api/v2/torrents/stop" if modern else "/api/v2/torrents/pause"
        if action == VERIFY:
            return "/api/v2/torrents/recheck"
        return "/api/v2/torrents/delete"


def _clamp_ratio(value: object) -> float | None:
    """qB 的 ratio 是非负数；畸形值当缺值处理。"""
    try:
        number = float(value)  # type: ignore[arg-type]
    except (TypeError, ValueError):
        return None
    return number if number >= 0 else None
