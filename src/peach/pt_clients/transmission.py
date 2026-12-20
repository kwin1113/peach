"""Transmission RPC 适配器（3.00+，含 4.x 与 JSON-RPC 2.0 协商）。

关键协议决策（第 14 章 TR1）：
- 最低 `rpc-version >= 16`；先发只读会话探测协商协议：409 回应头
  `X-Transmission-Rpc-Version >= 6.0.0`（TR 4.1+）优先 JSON-RPC 2.0，用 `session_get`
  验证后固定该模式，否则走 Legacy RPC；
- `X-Transmission-Session-Id` 与协商结果按 `downloader_id` 持久缓存：409 带新会话头
  更新缓存并对同一请求重送一次，缺头、重复 409 或网络中断均不当成正常握手；
- 提交原始种子用标准 Base64 `metainfo`（与 `filename` 二选一）；回执区分
  `torrent-added` / `torrent-duplicate`，重复不算失败；
- 快照补齐完成度、错误、文件、Tracker 与会话字段；`uploadRatio` 的 `-1`（无数据）
  与 `-2`（无穷大）显式映射，`content_root` 兼容平铺多文件与已改名种子；
- 查询和控制只用 `ids=[hashString]`（TR 回报的是 v1 哈希，首期 `hash_version=1`）。

内部字段一律用 snake_case 规范名，出站入站按协商结果在 kebab/camel/snake 之间转换：
Legacy 的会话参数是 kebab（`download-dir`）、任务字段是 camel（`downloadDir`），
JSON-RPC 2.0 两边统一 snake（`download_dir`）。
"""
from __future__ import annotations

import base64
import itertools
import logging
import math
import re

import httpx

from ..pt_types import DownloaderDriver, DownloadState, SeedingState, TrackerState
from .base import (
    ACCEPTED, AUTH_FAILED, BAD_REPLY, CONTROL_ACTIONS, DUPLICATE, HASH_V1, INVALID_ARGUMENT,
    PENDING_RECONCILE, REMOVE_KEEP_FILES, REQUEST_REJECTED, START, STOP, UNREACHABLE,
    VERIFY, VERSION_UNSUPPORTED, AddOutcome, AddRequest, AddResult, ControlResult,
    DownloaderAdapter, DownloaderConfig, DownloaderError, FileEntry, ProbeReport, RiskFinding,
    TorrentSnapshot, TrackerSummary, client_params, clamped_unit, epoch_to_iso, int_or_none,
    normalize_info_hash, parse_version_text, relative_file_name, sanitize_announce_url,
    sanitize_error_text, utc_now_iso, version_at_least,
)

LOGGER = logging.getLogger(__name__)

#: 最低 RPC 版本（TR >= 3.00）。
MIN_RPC_VERSION = 16
#: 声明该语义版本起（TR 4.1+）优先 JSON-RPC 2.0。
JSONRPC_SEMVER_MIN = (6, 0, 0)

_SESSION_HEADER = "X-Transmission-Session-Id"
_VERSION_HEADER = "X-Transmission-Rpc-Version"

_CAMEL_BOUNDARY = re.compile(r"(?<=[a-z0-9])(?=[A-Z])")


def snake_to_camel(name: str) -> str:
    """`download_dir` → `downloadDir`（Legacy 任务字段名）。"""
    head, *rest = name.split("_")
    return head + "".join(part.capitalize() for part in rest)


def normalize_reply(value):
    """回包键统一成 snake_case：camel（Legacy 任务字段）与 kebab（会话字段、回执键）都收。"""
    if isinstance(value, dict):
        return {_normalize_key(key): normalize_reply(item) for key, item in value.items()}
    if isinstance(value, list):
        return [normalize_reply(item) for item in value]
    return value


def _normalize_key(name: str) -> str:
    return _CAMEL_BOUNDARY.sub("_", str(name)).replace("-", "_").lower()


def map_upload_ratio(value) -> float | None:
    """TR 特殊值显式映射：`-1` 无数据（None）、`-2` 无穷大（inf），其余原样。"""
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    if number == -1:
        return None
    if number == -2:
        return math.inf
    return number if number >= 0 else None


_TR_DOWNLOAD_SEEDING: dict[int, tuple[DownloadState, SeedingState]] = {
    1: (DownloadState.CHECKING, SeedingState.NOT_READY),
    2: (DownloadState.CHECKING, SeedingState.NOT_READY),
    3: (DownloadState.DOWNLOADING, SeedingState.NOT_READY),
    4: (DownloadState.DOWNLOADING, SeedingState.NOT_READY),
    5: (DownloadState.COMPLETED, SeedingState.NOT_READY),
    6: (DownloadState.COMPLETED, SeedingState.SEEDING),
}

#: TR `error` 字段：1/2 单列 Tracker 警告/错误，3 本地错误。
_TR_ERROR_KINDS = {1: "tracker_warning", 2: "tracker_error", 3: "local_error"}


def _tr_states(status: int | None, finished: bool, left_until_done: int,
               rate_upload: int) -> tuple[DownloadState, SeedingState]:
    """状态归一（第 14 章）：0 停止时结合 `isFinished` 区分暂停下载与暂停做种。"""
    if status == 0:
        if finished and left_until_done == 0:
            return DownloadState.COMPLETED, SeedingState.STOPPED
        return DownloadState.PAUSED, SeedingState.NOT_READY
    pair = _TR_DOWNLOAD_SEEDING.get(status if status is not None else -1)
    if pair is None:
        return DownloadState.UNKNOWN, SeedingState.UNKNOWN
    if pair[0] is DownloadState.COMPLETED and pair[1] is SeedingState.SEEDING and rate_upload > 0:
        return DownloadState.COMPLETED, SeedingState.UPLOADING
    return pair


def _tr_tracker_state(item: dict) -> TrackerState:
    """trackerStats → 统一枚举：以 hasAnnounced/lastAnnounceSucceeded 为准。"""
    announce_state = int_or_none(item.get("announce_state"))
    if announce_state == 0:
        return TrackerState.DISABLED
    if announce_state == 3:
        return TrackerState.UPDATING
    if not item.get("has_announced"):
        return TrackerState.UNCONTACTED
    if item.get("last_announce_succeeded"):
        return TrackerState.WORKING
    return TrackerState.FAILED


def _content_root(names: list[str]) -> str:
    """文件清单 → 内容根（相对保存根）。

    单文件取其所在目录；多文件取公共顶层目录；平铺多文件（无公共顶层目录）返回
    空串＝文件直接位于保存根。始终以文件清单为准，兼容已改名的种子。
    """
    parts_list = [relative_file_name(name).split("/") for name in names]
    if not parts_list:
        return ""
    if len(parts_list) == 1:
        return "/".join(parts_list[0][:-1])
    common: list[str] = []
    for index, segment in enumerate(parts_list[0][:-1]):
        if all(len(parts) > index + 1 and parts[index] == segment for parts in parts_list):
            common.append(segment)
        else:
            break
    return "/".join(common)


def _lower_hash(value) -> str | None:
    text = str(value or "").strip().lower()
    return text if re.fullmatch(r"[0-9a-f]{40}", text) else None


class TransmissionAdapter(DownloaderAdapter):
    """按 `downloader_id` 持久化会话头与协商版本的 TR 适配器。"""

    driver = DownloaderDriver.TRANSMISSION

    _MINIMAL_FIELDS = ("hash_string", "name", "download_dir", "status", "error", "error_string",
                       "percent_done", "metadata_percent_complete", "left_until_done",
                       "have_unchecked", "is_finished", "size_when_done", "total_size",
                       "uploaded_ever", "upload_ratio", "seconds_seeding", "added_date",
                       "rate_upload", "rate_download", "eta")
    _DETAIL_FIELDS = (*_MINIMAL_FIELDS, "files", "file_stats", "tracker_stats")
    _CONTROL_METHODS = {START: "torrent_start", STOP: "torrent_stop", VERIFY: "torrent_verify",
                        REMOVE_KEEP_FILES: "torrent_remove"}

    def __init__(self, config: DownloaderConfig, *, transport: httpx.BaseTransport | None = None,
                 timeout: float = 15.0) -> None:
        super().__init__(config, transport=transport, timeout=timeout)
        self._session_id: str | None = None
        self._mode: str | None = None  # "legacy" | "jsonrpc2"
        self._session: dict | None = None
        self._declared_semver: tuple[int, ...] | None = None
        self._tag = itertools.count(1)

    # -- 连接钩子
    def _http_auth(self) -> httpx.Auth | tuple[str, str] | None:
        if self.config.username:
            return (self.config.username, self.config.password)
        return None

    # -- RPC 传输与会话缓存
    def _post(self, payload: dict, headers: dict[str, str]) -> httpx.Response:
        try:
            return self._http.post("/transmission/rpc", json=payload, headers=headers)
        except httpx.HTTPError as error:
            raise DownloaderError(UNREACHABLE, client_params(self.config.label),
                                  detail=f"rpc post: {error}") from None

    def _post_rpc(self, payload: dict) -> httpx.Response:
        """带会话头的 RPC 提交：409 明确返回新会话号时才重送一次。"""
        response = self._post(payload, self._session_headers())
        if response.status_code == 409:
            response = self._handshake(payload, response)
        return response

    def _session_headers(self) -> dict[str, str]:
        return {_SESSION_HEADER: self._session_id} if self._session_id else {}

    def _handshake(self, payload: dict, denied: httpx.Response) -> httpx.Response:
        """只有服务端明确给出不同的会话号，才可安全重送被拒的请求。"""
        new_id = denied.headers.get(_SESSION_HEADER, "").strip()
        if not new_id or new_id == self._session_id or "," in new_id:
            raise DownloaderError(BAD_REPLY, client_params(self.config.label),
                                  detail="409 without a fresh session id")
        # TR 4.1+ 在 409 上还会声明 `X-Transmission-Rpc-Version`（RPC 语义版本）。
        declared = parse_version_text(denied.headers.get(_VERSION_HEADER))
        if declared:
            self._declared_semver = declared
        self._session_id = new_id
        replay = self._post(payload, self._session_headers())
        if replay.status_code == 409:
            # 重复 409：不是正常握手。作废协商缓存，让下一次调用重新协商。
            self._mode = None
            raise DownloaderError(BAD_REPLY, client_params(self.config.label),
                                  detail="repeated 409 after refreshing the session id")
        LOGGER.info("transmission downloader %s rotated its rpc session id",
                        self.config.downloader_id)
        return replay

    def _build_payload(self, method: str, arguments: dict) -> dict:
        tag = next(self._tag)
        if self._mode == "jsonrpc2":
            return {"jsonrpc": "2.0", "id": tag, "method": method, "params": dict(arguments)}
        wire_args = {key.replace("_", "-"): value for key, value in arguments.items()}
        if "fields" in wire_args:
            wire_args["fields"] = [snake_to_camel(field) for field in arguments["fields"]]
        return {"method": method.replace("_", "-"), "arguments": wire_args, "tag": tag}

    def _unwrap(self, data, payload: dict) -> dict:
        """按协商模式解包：Legacy 校验 `result=success`；2.0 匹配响应 ID 并拒绝 `error`。"""
        if not isinstance(data, dict):
            raise DownloaderError(BAD_REPLY, client_params(self.config.label),
                                  detail="rpc reply is not an object")
        if self._mode == "jsonrpc2":
            if data.get("id") != payload.get("id"):
                raise DownloaderError(BAD_REPLY, client_params(self.config.label),
                                      detail="rpc response id does not match the request")
            error = data.get("error")
            if error:
                raise DownloaderError(REQUEST_REJECTED, client_params(self.config.label),
                                      detail=f"rpc error {str(error)[:120]}")
            result = data.get("result")
            if not isinstance(result, dict):
                raise DownloaderError(BAD_REPLY, client_params(self.config.label),
                                      detail="rpc result is not an object")
            return normalize_reply(result)
        # 兼容不回显 tag 的旧服务。回显不符或缺失结果时，不能据此认定拒绝。
        if ("tag" in data and data["tag"] != payload.get("tag")) or not (
                isinstance(data.get("result"), str) and data["result"].strip()):
            raise DownloaderError(BAD_REPLY, client_params(self.config.label),
                                  detail="missing rpc result or mismatched tag")
        if data.get("result") != "success":
            raise DownloaderError(REQUEST_REJECTED, client_params(self.config.label),
                                  detail=f"rpc result {str(data.get('result'))[:120]}")
        arguments = data.get("arguments")
        if not isinstance(arguments, dict):
            raise DownloaderError(BAD_REPLY, client_params(self.config.label),
                                  detail="rpc arguments missing")
        return normalize_reply(arguments)

    def _call(self, method: str, arguments: dict | None = None) -> dict:
        self._ensure_negotiated()
        payload = self._build_payload(method, arguments or {})
        response = self._post_rpc(payload)
        if response.status_code in (401, 403):
            raise DownloaderError(AUTH_FAILED, client_params(self.config.label),
                                  detail=f"rpc denied with status {response.status_code}")
        if response.status_code >= 500:
            raise DownloaderError(UNREACHABLE, client_params(self.config.label),
                                  detail=f"rpc server status {response.status_code}")
        if response.status_code != 200:
            raise DownloaderError(BAD_REPLY, client_params(self.config.label),
                                  detail=f"rpc status {response.status_code}")
        try:
            data = response.json()
        except ValueError:
            raise DownloaderError(BAD_REPLY, client_params(self.config.label),
                                  detail="rpc reply is not JSON") from None
        return self._unwrap(data, payload)

    # -- 协议协商
    def _ensure_negotiated(self) -> None:
        if self._mode is None:
            self._negotiate()

    def _negotiate(self) -> None:
        """只读会话探测：先 Legacy，409 头声明语义版本 >= 6.0.0 时尝试 JSON-RPC 2.0。"""
        probe = {"method": "session-get", "arguments": {}, "tag": next(self._tag)}
        response = self._post_rpc(probe)
        if response.status_code == 409:
            # _post_rpc 已完成一次会话头重取重放；到这里的 409 在 _handshake 里抛过，
            # 正常不会落到本分支，保留防御。
            raise DownloaderError(BAD_REPLY, client_params(self.config.label),
                                  detail="negotiation stuck on 409")
        if response.status_code in (401, 403):
            raise DownloaderError(AUTH_FAILED, client_params(self.config.label),
                                  detail=f"rpc denied with status {response.status_code}")
        if response.status_code >= 500 or response.status_code != 200:
            raise DownloaderError(UNREACHABLE if response.status_code >= 500 else BAD_REPLY,
                                  client_params(self.config.label),
                                  detail=f"negotiation status {response.status_code}")
        try:
            data = response.json()
        except ValueError:
            raise DownloaderError(BAD_REPLY, client_params(self.config.label),
                                  detail="negotiation reply is not JSON") from None
        self._mode = "legacy"
        self._session = self._unwrap(data, probe)
        # 协商依据取 409 头声明与会话体回报中较新的一份。
        candidates = [value for value in (self._declared_semver,
                                          parse_version_text(self._session.get("rpc_version_semver")))
                      if value]
        if any(version_at_least(value, JSONRPC_SEMVER_MIN) for value in candidates):
            self._try_jsonrpc2()
        self._validate_session()

    def _try_jsonrpc2(self) -> None:
        """用 `session_get` 验证 JSON-RPC 2.0；不成立就退回 Legacy，不视为错误。"""
        probe = {"jsonrpc": "2.0", "id": next(self._tag), "method": "session_get"}
        response = self._post(probe, self._session_headers())
        if response.status_code != 200:
            LOGGER.info("transmission downloader %s declined jsonrpc 2.0 (status %s)",
                        self.config.downloader_id, response.status_code)
            return
        try:
            data = response.json()
        except ValueError:
            return
        if data.get("id") != probe["id"] or data.get("error") \
                or not isinstance(data.get("result"), dict):
            LOGGER.info("transmission downloader %s returned an unusable jsonrpc 2.0 reply",
                        self.config.downloader_id)
            return
        self._mode = "jsonrpc2"
        self._session = normalize_reply(data["result"])

    def _validate_session(self) -> None:
        rpc_version = int_or_none((self._session or {}).get("rpc_version"))
        if rpc_version is None:
            raise DownloaderError(BAD_REPLY, client_params(self.config.label),
                                  detail="session reply without rpc-version")
        if rpc_version < MIN_RPC_VERSION:
            raise DownloaderError(VERSION_UNSUPPORTED,
                                  {**client_params(self.config.label),
                                   "protocol": "Transmission RPC",
                                   "version": str(rpc_version), "minimum": "16"},
                                  detail="rpc version below minimum")

    # -- 四个端口
    def probe(self) -> ProbeReport:
        with self._lock:
            try:
                self._ensure_negotiated()
                session = dict(self._session or {})
            except DownloaderError as error:
                return ProbeReport(ok=False, error=error)
            profile = "jsonrpc-2.0" if self._mode == "jsonrpc2" else "legacy-rpc"
            rpc_version = str(session.get("rpc_version") or "") or None
            semver = session.get("rpc_version_semver")
            protocol_version = f"{rpc_version} ({semver})" if semver and rpc_version else rpc_version
            return ProbeReport(
                ok=True,
                app_version=str(session.get("version") or "") or None,
                protocol_version=protocol_version,
                protocol_profile=profile,
                default_save_path=str(session.get("download_dir") or "") or None,
                capabilities=("metainfo", "session-cache", profile),
                risks=self._session_risks(session),
                session={"download_dir": str(session.get("download_dir") or "") or None,
                         "incomplete_dir_enabled": bool(session.get("incomplete_dir_enabled")),
                         "incomplete_dir": str(session.get("incomplete_dir") or "") or None,
                         "rename_partial_files": bool(session.get("rename_partial_files")),
                         "seed_ratio_limited": bool(session.get("seed_ratio_limited")),
                         "idle_seeding_limit_enabled": bool(session.get("idle_seeding_limit_enabled")),
                         "trash_original_torrent_files": bool(session.get("trash_original_torrent_files"))})

    @staticmethod
    def _session_risks(session: dict) -> tuple[RiskFinding, ...]:
        """会话级风险：未完成目录与做种限额会改变文件落点或停种时点。"""
        risks = []
        if session.get("incomplete_dir_enabled") and session.get("incomplete_dir"):
            risks.append(RiskFinding("incomplete_dir", {"path": str(session.get("incomplete_dir"))}))
        if session.get("seed_ratio_limited"):
            risks.append(RiskFinding("seed_ratio_limit",
                                     {"limit": session.get("seed_ratio_limit")}))
        if session.get("trash_original_torrent_files"):
            risks.append(RiskFinding("trash_original_torrent_files"))
        return tuple(risks)

    def list_torrents(self, hashes: list[str] | None = None) -> list[TorrentSnapshot]:
        with self._lock:
            ids = None if hashes is None else [normalize_info_hash(info_hash) for info_hash in hashes]
            if ids == []:
                return []
            arguments: dict = {"fields": list(self._MINIMAL_FIELDS)}
            if ids is not None:
                arguments["ids"] = ids
            rows = self._torrent_rows(self._call("torrent_get", arguments))
            snapshots = [self._snapshot(row, detail=False) for row in rows]
            self._remember(snapshots, full=ids is None)
            return snapshots

    def inspect(self, info_hash: str) -> TorrentSnapshot | None:
        with self._lock:
            info_hash = normalize_info_hash(info_hash)
            arguments = {"ids": [info_hash], "fields": list(self._DETAIL_FIELDS)}
            rows = self._torrent_rows(self._call("torrent_get", arguments))
            row = next((item for item in rows
                        if str(item.get("hash_string") or "").lower() == info_hash), None)
            if row is None:
                return None
            snapshot = self._snapshot(row, detail=True)
            self._remember([snapshot])
            return snapshot

    @staticmethod
    def _torrent_rows(result: dict) -> list[dict]:
        rows = result.get("torrents")
        if not isinstance(rows, list):
            raise DownloaderError(BAD_REPLY, detail="torrent-get did not return a torrent list")
        return [row for row in rows if isinstance(row, dict)]

    def _snapshot(self, row: dict, *, detail: bool) -> TorrentSnapshot:
        status = int_or_none(row.get("status"))
        left_until_done = int_or_none(row.get("left_until_done")) or 0
        download, seeding = _tr_states(status, bool(row.get("is_finished")), left_until_done,
                                       int_or_none(row.get("rate_upload")) or 0)
        error = int_or_none(row.get("error")) or 0
        if error == 3:
            download = DownloadState.ERROR
        files = self._file_entries(row) if detail else ()
        trackers = self._tracker_summaries(row) if detail else ()
        seconds = int_or_none(row.get("seconds_seeding"))
        # Transmission 用负数表示估时未知或不可用。
        speed = int_or_none(row.get("rate_download"))
        eta = int_or_none(row.get("eta"))
        return TorrentSnapshot(
            download_bps=speed if speed is not None and speed >= 0 else None,
            eta_seconds=eta if eta is not None and eta >= 0 else None,
            info_hash=normalize_info_hash(row.get("hash_string")),
            hash_version=HASH_V1,
            download_state=download, seeding_state=seeding, observed_at=utc_now_iso(),
            raw_state="" if status is None else str(status),
            name=str(row.get("name") or "") or None,
            progress=clamped_unit(row.get("percent_done")),
            total_size=int_or_none(row.get("size_when_done")) or int_or_none(row.get("total_size")),
            selected_size=sum(entry.size for entry in files if entry.selected) if files else None,
            save_root=str(row.get("download_dir") or "") or None,
            content_root=_content_root([entry.name for entry in files]) if files else None,
            uploaded=int_or_none(row.get("uploaded_ever")),
            ratio=map_upload_ratio(row.get("upload_ratio")),
            seeding_seconds=seconds if seconds is not None and seconds >= 0 else None,
            added_at=epoch_to_iso(row.get("added_date")),
            error_kind=_TR_ERROR_KINDS.get(error),
            error_string=sanitize_error_text(row.get("error_string")) if error else None,
            trackers=trackers, files=files)

    @staticmethod
    def _file_entries(row: dict) -> tuple[FileEntry, ...]:
        """按相同索引匹配 `files` 与 `fileStats`；缺对应项保留未知（wanted 视为选中）。"""
        files = row.get("files") or []
        stats = row.get("file_stats") or []
        if not isinstance(files, list) or not isinstance(stats, list):
            raise DownloaderError(BAD_REPLY, detail="torrent files reply is not a list")
        entries = []
        for index, item in enumerate(files):
            if not isinstance(item, dict):
                raise DownloaderError(BAD_REPLY, detail="torrent file entry is not an object")
            stat = stats[index] if index < len(stats) and isinstance(stats[index], dict) else {}
            entries.append(FileEntry(
                index=index,
                name=relative_file_name(item.get("name")),
                size=int_or_none(item.get("length")) or 0,
                completed=int_or_none(stat.get("bytes_completed", item.get("bytes_completed"))) or 0,
                selected=bool(stat.get("wanted", True)),
                priority=int_or_none(stat.get("priority"))))
        return tuple(entries)

    @staticmethod
    def _tracker_summaries(row: dict) -> tuple[TrackerSummary, ...]:
        stats = row.get("tracker_stats") or []
        if not isinstance(stats, list):
            raise DownloaderError(BAD_REPLY, detail="trackerStats reply is not a list")
        summaries = []
        for item in stats:
            if not isinstance(item, dict):
                continue
            url = sanitize_announce_url(item.get("announce"))
            if not url:
                continue
            summaries.append(TrackerSummary(url=url, status=_tr_tracker_state(item),
                                            tier=int_or_none(item.get("tier")),
                                            seeds=int_or_none(item.get("seeder_count"))))
        return tuple(summaries)

    def add(self, request: AddRequest) -> AddResult:
        arguments: dict = {"download_dir": request.save_path, "paused": bool(request.paused)}
        if request.torrent_bytes is not None:
            arguments["metainfo"] = base64.b64encode(request.torrent_bytes).decode("ascii")
        else:
            arguments["filename"] = request.magnet_uri
        try:
            # 与轮询和控制串行，避免并发刷新同一实例的会话。
            with self._lock:
                result = self._call("torrent_add", arguments)
        except DownloaderError as error:
            # 只有可归属的明确拒绝才可结束尝试，异常回执一律保留待对账。
            outcome = (AddOutcome.REJECTED if error.kind in (REQUEST_REJECTED, AUTH_FAILED)
                       else AddOutcome.UNKNOWN)
            return AddResult(outcome, raw_detail=error.detail, error=error)
        return self._add_result(result)

    @staticmethod
    def _add_result(result: dict) -> AddResult:
        duplicate = result.get("torrent_duplicate")
        if isinstance(duplicate, dict) and _lower_hash(duplicate.get("hash_string")):
            return AddResult(DUPLICATE, info_hash=_lower_hash(duplicate.get("hash_string")),
                             name=str(duplicate.get("name") or "") or None,
                             raw_detail="torrent-duplicate receipt")
        added = result.get("torrent_added")
        if isinstance(added, dict) and _lower_hash(added.get("hash_string")):
            return AddResult(ACCEPTED, info_hash=_lower_hash(added.get("hash_string")),
                             name=str(added.get("name") or "") or None,
                             raw_detail="torrent-added receipt")
        # RPC 成功但回执不可识别：保留尝试，交给上层对账。
        return AddResult(PENDING_RECONCILE, raw_detail="unrecognized add receipt")

    def control(self, action: str, info_hash: str) -> ControlResult:
        if action not in CONTROL_ACTIONS:
            raise DownloaderError(INVALID_ARGUMENT,
                                  {"details": f"unknown control action {action!r}"},
                                  detail="unknown control action")
        with self._lock:
            info_hash = normalize_info_hash(info_hash)
            method = self._CONTROL_METHODS[action]
            arguments: dict = {"ids": [info_hash]}
            if action == REMOVE_KEEP_FILES:
                arguments["delete_local_data"] = False
            self._call(method, arguments)
            return ControlResult(action=action, accepted=True, info_hash=info_hash, raw_status=200)
