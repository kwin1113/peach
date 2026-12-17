"""Torznab 与 RSS 的统一 XML 解析器（标准库 ElementTree，零新增依赖）。

第 02 章「Torznab 与 RSS 统一解析与兼容合同」的实现，专供 PT 站点连接的
Torznab 与 RSS 增量通道使用，与现网 ``src/peach/feeds.py``（女优作品追新）
完全隔离、互不耦合，也不依赖缺失促销字段的 ``torznab==0.2.1`` 解析器。

边界与防 XXE：
- 解析前的单页体积上限 8 MiB（调用方另行按响应流有界读取）；
- 拒绝包含 ``<!DOCTYPE`` 或 ``<!ENTITY`` 的输入（不区分大小写），严禁外部
  实体展开与 DTD；
- 根元素只认 ``rss`` / ``caps`` / ``error``，其余按非 Torznab/RSS 拒绝。

字段完整性：原生解析 ``torznab:attr`` 的 ``downloadvolumefactor`` /
``uploadvolumefactor`` / ``seeders`` / ``leechers`` / ``infohash`` / ``size``、
``enclosure``、通道级 ``total`` / ``offset``，以及业务 ``<error>`` 节点
（HTTP 200 也可能内嵌错误）。``torznab:attr`` 按本地名匹配，命名空间前缀
变化不影响解析。
"""
from __future__ import annotations

import re
import xml.etree.ElementTree as ET
from dataclasses import dataclass, field
from typing import Any

#: 解析前的单页体积上限（解压后）。
MAX_FEED_BYTES = 8 * 1024 * 1024

TOO_LARGE = "too_large"
DTD_REJECTED = "dtd_rejected"
MALFORMED = "malformed"
UNSUPPORTED_ROOT = "unsupported_root"

_DTD_MARKUP = re.compile(r"<!\s*(DOCTYPE|ENTITY)", re.IGNORECASE)
#: torznab:attr 里映射进条目的属性名。
_ITEM_ATTRS = frozenset({"seeders", "leechers", "peers", "infohash", "size",
                         "downloadvolumefactor", "uploadvolumefactor", "category"})


class FeedRejected(Exception):
    """解析器拒绝该输入。``reason`` 是稳定短码，给人看的文案由上层翻译。"""

    def __init__(self, reason: str, detail: str = "") -> None:
        super().__init__(f"feed rejected: {reason}" + (f" ({detail})" if detail else ""))
        self.reason = reason
        self.detail = detail


class FeedBusinessError(Exception):
    """HTTP 200 但 XML 里是业务 ``<error>`` 节点：即使 HTTP 成功也报告接口错误。"""

    def __init__(self, description: str) -> None:
        super().__init__(f"indexer business error: {description}")
        self.description = description


@dataclass(frozen=True)
class FeedItem:
    """一个 RSS/Torznab 条目的统一形态。"""

    guid: str
    title: str = ""
    link: str = ""
    enclosure_url: str = ""
    enclosure_length: int | None = None
    published_at: str | None = None
    size_bytes: int | None = None
    seeders: int | None = None
    leechers: int | None = None
    infohash: str | None = None
    download_factor: str | None = None
    upload_factor: str | None = None
    category: str | None = None
    guid_is_permalink: bool = True


@dataclass(frozen=True)
class ParsedFeed:
    """一页解析结果：条目 + 通道级分页元数据（可缺失）。"""

    items: tuple[FeedItem, ...]
    feed_type: str
    total: int | None = None
    offset: int | None = None


@dataclass(frozen=True)
class CapsCategory:
    """``t=caps`` 里的一个分类。"""

    id: str
    name: str


@dataclass(frozen=True)
class CapsDoc:
    """``t=caps`` 的能力快照：搜索可用性、支持参数、分类与页长上限。"""

    search_available: bool
    supported_params: tuple[str, ...] = ()
    categories: tuple[CapsCategory, ...] = ()
    limit_max: int | None = None
    limit_default: int | None = None


@dataclass
class FeedItemBuilder:
    """条目构造器：解析期逐字段填入，产出保持 :class:`FeedItem` 冻结。"""

    guid: str = ""
    title: str = ""
    link: str = ""
    enclosure_url: str = ""
    enclosure_length: int | None = None
    published_at: str | None = None
    guid_is_permalink: bool = True
    attrs: dict[str, str] = field(default_factory=dict)

    def build(self) -> FeedItem:
        size = _optional_int(self.attrs.get("size"))
        if size is None:
            size = self.enclosure_length
        return FeedItem(
            guid=self.guid,
            title=self.title,
            link=self.link,
            enclosure_url=self.enclosure_url,
            enclosure_length=self.enclosure_length,
            published_at=self.published_at,
            size_bytes=size,
            seeders=_optional_int(self.attrs.get("seeders")),
            leechers=_optional_int(self.attrs.get("leechers")),
            infohash=self.attrs.get("infohash") or None,
            download_factor=_optional_factor(self.attrs.get("downloadvolumefactor")),
            upload_factor=_optional_factor(self.attrs.get("uploadvolumefactor")),
            category=self.attrs.get("category") or None,
            guid_is_permalink=self.guid_is_permalink,
        )


def local_name(tag: str) -> str:
    """去掉命名空间前缀后的本地名：``{uri}attr`` 与 ``attr`` 都得到 ``attr``。"""
    return tag.rsplit("}", 1)[-1]


def _optional_int(value: Any) -> int | None:
    if isinstance(value, bool):
        return None
    if isinstance(value, int):
        return value if value >= 0 else None
    if isinstance(value, str):
        text = value.strip()
        if text.isascii() and text.isdigit():
            return int(text)
    return None


def _optional_factor(value: Any) -> str | None:
    """倍率：``0``/``1``/``0.5`` 这类十进制文本，非法值保持 None（unknown）。"""
    if not isinstance(value, str):
        return None
    text = value.strip()
    if not text:
        return None
    if re.fullmatch(r"\d+(\.\d+)?", text):
        return text
    return None


def _load_root(data: bytes, max_bytes: int) -> ET.Element:
    """有界解码 + 防 XXE 预检 + 根元素解析。"""
    if len(data) > max_bytes:
        raise FeedRejected(TOO_LARGE, f"{len(data)} > {max_bytes}")
    try:
        text = data.decode("utf-8-sig")
    except UnicodeDecodeError as error:
        raise FeedRejected(MALFORMED, "not valid UTF-8") from error
    if _DTD_MARKUP.search(text):
        raise FeedRejected(DTD_REJECTED, "DOCTYPE/ENTITY markup is not accepted")
    try:
        return ET.fromstring(text)
    except ET.ParseError as error:
        raise FeedRejected(MALFORMED, str(error)) from error


def parse_feed(data: bytes, *, max_bytes: int = MAX_FEED_BYTES) -> ParsedFeed:
    """解析一页 Torznab / RSS XML；任何拒绝都不改写内容，直接抛出。"""
    root = _load_root(data, max_bytes)
    root_name = local_name(root.tag)
    if root_name == "error":
        raise FeedBusinessError(_error_description(root))
    if root_name == "caps":
        return ParsedFeed(items=(), feed_type="caps")
    if root_name != "rss":
        raise FeedRejected(UNSUPPORTED_ROOT, f"root element {root.tag}")
    return _parse_channel(root)


def parse_caps(data: bytes, *, max_bytes: int = MAX_FEED_BYTES) -> CapsDoc:
    """解析 ``t=caps`` 能力文档。"""
    root = _load_root(data, max_bytes)
    if local_name(root.tag) == "error":
        raise FeedBusinessError(_error_description(root))
    if local_name(root.tag) != "caps":
        raise FeedRejected(UNSUPPORTED_ROOT, f"root element {root.tag}")
    return _caps_doc(root)


def _error_description(node: ET.Element) -> str:
    for attribute in ("description", "title", "code"):
        value = node.get(attribute)
        if value:
            return value
    return (node.text or "").strip() or "unspecified indexer error"


def _caps_doc(root: ET.Element) -> CapsDoc:
    searching = root.find("./searching/search")
    available = bool(searching is not None and (searching.get("available") or "").lower() == "yes")
    params: tuple[str, ...] = ()
    if searching is not None:
        raw = searching.get("supportedParams") or ""
        params = tuple(part.strip() for part in raw.split(",") if part.strip())
    limits = root.find("./limits")
    # newznab 能力文档里子分类是嵌套的 <subcat>，与 <category> 同构。
    categories = tuple(
        CapsCategory(str(category.get("id") or ""), str(category.get("name") or ""))
        for category in root.iter()
        if local_name(category.tag) in ("category", "subcat"))
    return CapsDoc(
        search_available=available,
        supported_params=params,
        categories=tuple(item for item in categories if item.id),
        limit_max=_optional_int(limits.get("max")) if limits is not None else None,
        limit_default=_optional_int(limits.get("default")) if limits is not None else None,
    )


def _parse_channel(root: ET.Element) -> ParsedFeed:
    channel = next((child for child in root if local_name(child.tag) == "channel"), None)
    if channel is None:
        raise FeedRejected(MALFORMED, "rss has no channel")
    total, offset = _channel_paging(channel, root)
    items = tuple(_parse_item(item) for item in channel if local_name(item.tag) == "item")
    return ParsedFeed(items=items, feed_type="torznab-or-rss", total=total, offset=offset)


def _channel_paging(channel: ET.Element, root: ET.Element) -> tuple[int | None, int | None]:
    """通道级 total / offset：元素、属性与 torznab:attr 三种位置都接受。"""
    values: dict[str, Any] = {}
    for source in (root, channel):
        for name in ("total", "offset", "totalResults"):
            if source.get(name) is not None:
                values.setdefault("total" if name == "totalResults" else name, source.get(name))
    for child in channel:
        name = local_name(child.tag)
        if name in ("total", "offset", "totalResults"):
            values.setdefault("total" if name == "totalResults" else name, (child.text or "").strip())
        if name == "attr":
            attr_name = child.get("name") or ""
            if attr_name in ("total", "offset"):
                values.setdefault(attr_name, child.get("value"))
    return _optional_int(values.get("total")), _optional_int(values.get("offset"))


def _parse_item(node: ET.Element) -> FeedItem:
    builder = FeedItemBuilder()
    for child in node:
        name = local_name(child.tag)
        text = (child.text or "").strip()
        if name == "title":
            builder.title = text
        elif name == "guid":
            builder.guid = text
            builder.guid_is_permalink = (child.get("isPermaLink", "true").lower() != "false")
        elif name == "link":
            builder.link = text
        elif name == "pubDate":
            builder.published_at = text or None
        elif name == "enclosure":
            builder.enclosure_url = child.get("url") or ""
            builder.enclosure_length = _optional_int(child.get("length"))
        elif name == "attr":
            attr_name = child.get("name") or ""
            if attr_name in _ITEM_ATTRS:
                builder.attrs[attr_name] = child.get("value") or ""
    return builder.build()
