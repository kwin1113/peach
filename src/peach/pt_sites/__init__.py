"""T003 P03 站点协议层：M-Team 原生、零依赖 Torznab/RSS、严格 Bencode 与旧索引器桥接。

第 02、05、13 章的协议实现都收在这个包里，与既有 ``src/peach/*.py`` 零耦合：

- :mod:`.bencode_strict`：有界流式严格 Bencode 扫描器，v1 infohash 直接来自
  原始 ``info`` 字节切片（严禁解码后重编码）；
- :mod:`.base`：``SiteAdapter`` 抽象、凭据与日志脱敏、滚动预算账本、分页护栏；
- :mod:`.mteam`：M-Team 原生适配器（授权、分区、分页、置顶、倍率、限流、
  详情复核与取种地址申请分离）；
- :mod:`.xml_parser` + :mod:`.torznab`：标准库 ElementTree 的统一 Torznab/RSS
  解析器与通道适配器（8 MiB 上限、防 XXE、``t=caps`` 24h 缓存）；
- :mod:`.legacy_indexers_bridge`：现网 ``resource-indexers.json`` 到
  ``pt_site_connection`` + ``CredentialStore`` 的平滑导入（解除 4 项上限，
  保留只读回退）。
"""
from __future__ import annotations

from .base import (
    USER_AGENT,
    AccountSnapshot,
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
    SiteProtocolDrift,
    SiteRateLimited,
    SiteRelease,
    TorrentSourceMissing,
    redact_headers,
    redact_text,
    redact_url,
)
from .bencode_strict import TorrentMeta, TorrentRejected, validate_torrent
from .legacy_indexers_bridge import apply_import, disable_imported_connections, read_inventory
from .mteam import MTeamAdapter, judge_promotion
from .torznab import RssFeedAdapter, TorznabAdapter

#: 已注册的适配器种类（第 02 章「连接注册和路由」：业务层按 connection_id 路由，
#  禁止根据标题猜站点；这里只提供 kind → 适配器类的显式注册表）。
ADAPTERS: dict[str, type[SiteAdapter]] = {
    "mteam": MTeamAdapter,
    "torznab": TorznabAdapter,
    "rss": RssFeedAdapter,
}

__all__ = [
    "USER_AGENT",
    "AccountSnapshot",
    "AcquisitionUnknown",
    "AcquireAttempt",
    "ADAPTERS",
    "BudgetLedger",
    "BudgetWindow",
    "MTeamAdapter",
    "PagingMonitor",
    "ProbeReport",
    "RssFeedAdapter",
    "SearchPage",
    "SiteAdapter",
    "SiteAuthError",
    "SiteConnectionConfig",
    "SiteCredentialMissing",
    "SiteError",
    "SiteProtocolDrift",
    "SiteRateLimited",
    "SiteRelease",
    "TorrentMeta",
    "TorrentRejected",
    "TorrentSourceMissing",
    "TorznabAdapter",
    "apply_import",
    "disable_imported_connections",
    "judge_promotion",
    "read_inventory",
    "redact_headers",
    "redact_text",
    "redact_url",
    "validate_torrent",
]
