"""PT 下载器协议层（T003 P04）：qBittorrent Web API 与 Transmission RPC 的统一适配器。

纯协议层：只与下载器通信并把回包翻成统一的快照形状，不写账本、不推进意图状态——
落任务行与对账归 P05/P06。选择适配器用 `adapter_for`：会话、Cookie、熔断状态按
`downloader_id` 在进程内持久保留。
"""
from __future__ import annotations

from .base import (
    ACCEPTED, ADD_OUTCOMES, AUTH_FAILED, BAD_REPLY, CIRCUIT_OPEN, CONTROL_ACTIONS, DUPLICATE,
    HASH_HYBRID, HASH_V1, HASH_V2, INVALID_ARGUMENT, INVALID_FILES, MAPPING_ESCAPE,
    PENDING_RECONCILE, PATH_OUTSIDE_MAPPING, REJECTED, REQUEST_REJECTED, SESSION_EXPIRED,
    START, STOP, UNKNOWN, UNREACHABLE, VERIFY, REMOVE_KEEP_FILES, VERSION_UNSUPPORTED,
    AddOutcome, AddRequest, AddResult, ControlResult, DownloaderAdapter, DownloaderConfig,
    DownloaderError, FileEntry, ProbeReport, RiskFinding, TorrentSnapshot, TrackerSummary,
    adapter_for, normalize_info_hash, reset_adapters, sanitize_announce_url,
)
from .mapping import MappedPath, MappingSpec, PathTranslator
from .qbittorrent import AuthBreaker, QBittorrentAdapter
from .transmission import TransmissionAdapter

__all__ = [
    "ACCEPTED", "ADD_OUTCOMES", "AUTH_FAILED", "BAD_REPLY", "CIRCUIT_OPEN", "CONTROL_ACTIONS",
    "DUPLICATE", "HASH_HYBRID", "HASH_V1", "HASH_V2", "INVALID_ARGUMENT", "INVALID_FILES",
    "MAPPING_ESCAPE", "PENDING_RECONCILE", "PATH_OUTSIDE_MAPPING", "REJECTED",
    "REQUEST_REJECTED", "SESSION_EXPIRED", "START", "STOP", "UNKNOWN", "UNREACHABLE",
    "VERIFY", "REMOVE_KEEP_FILES", "VERSION_UNSUPPORTED",
    "AddOutcome", "AddRequest", "AddResult", "AuthBreaker", "ControlResult",
    "DownloaderAdapter", "DownloaderConfig", "DownloaderError", "FileEntry", "MappedPath",
    "MappingSpec", "PathTranslator", "ProbeReport", "QBittorrentAdapter", "RiskFinding",
    "TorrentSnapshot", "TrackerSummary", "TransmissionAdapter",
    "adapter_for", "normalize_info_hash", "reset_adapters", "sanitize_announce_url",
]
