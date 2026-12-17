"""严格 Bencode 扫描器：PT 原始种子的有界解析与 v1 infohash 切片计算。

第 05 章「种子输入边界」的权威实现，与现网 ``resource_search.torrent_info_hash``
的「解码后重编码算 SHA-1」路径彻底断开：扫描器在原始字节流上定位 ``info``
字典的起止偏移，直接对原始切片求 SHA-1；任何非规范编码都会被拒绝，不会被改写。

硬上限（超出即拒绝，不改写内容）：
- 输入体积 ``<= 16 MiB``；
- 列表/字典嵌套深度 ``<= 32``；
- 文件数 ``<= 20000``；
- 单个文件路径的段数 ``<= 64``；
- 文件大小累加不超过 64 位上界。

严格语法：字典键按原始字节严格升序且无重复；整数禁前导零与 ``-0``；
字符串长度不得溢出缓冲区。

语义校验：``private`` 必须是整型 ``1``；单文件 ``length`` 与多文件 ``files``
严格互斥；``pieces`` 长度是 20 字节倍数且与 ``piece length``、文件总大小对齐。
BEP 47：``attr`` 含 ``l`` 或存在 ``symlink path`` 的条目一律拒绝；``attr``
含 ``p`` 的对齐填充条目标记 ``is_padding``（长度计入总大小以完成对齐校验）。
非 UTF-8 路径优先读取 ``name.utf-8`` / ``path.utf-8``，回退路径只接受可无歧义
严格解码的相对路径。

首版只声明 v1 格式：``meta-version`` / ``file tree``（纯 v2 或混合）明确拒绝。
"""
from __future__ import annotations

import hashlib
import re
import unicodedata
from dataclasses import dataclass
from urllib.parse import urlsplit

#: 响应解压后的种子体积上限。
MAX_TORRENT_BYTES = 16 * 1024 * 1024
#: 列表/字典的最大嵌套深度。
MAX_DEPTH = 32
#: 多文件种子的最大文件数。
MAX_FILES = 20000
#: 单个文件路径的最大段数。
MAX_PATH_SEGMENTS = 64
#: 整数十进制位的最大位数（先按位数拦截，避免超长整数拖慢扫描）。
MAX_INT_DIGITS = 32
#: 文件大小累加的 64 位上界。
MAX_TOTAL_BYTES = (1 << 63) - 1
#: SHA-1 分片哈希的字节长度（BEP 3）。
PIECE_HASH_BYTES = 20

#: 稳定拒绝原因码（英文短码，日志与诊断用；用户文案由上层按 message_code 翻译）。
TOO_LARGE = "too_large"
DEPTH_EXCEEDED = "depth_exceeded"
MALFORMED = "malformed"
TRUNCATED = "truncated"
BAD_INTEGER = "bad_integer"
BAD_LENGTH = "bad_length"
OUT_OF_ORDER_KEY = "out_of_order_key"
DUPLICATE_KEY = "duplicate_key"
NOT_A_TORRENT = "not_a_torrent"
PRIVATE_NOT_ONE = "private_not_one"
META_VERSION_UNSUPPORTED = "meta_version_unsupported"
LENGTH_FILES_CONFLICT = "length_files_conflict"
FILE_ENTRY_INVALID = "file_entry_invalid"
TOO_MANY_FILES = "too_many_files"
PATH_TOO_LONG = "path_too_long"
PATH_UNSAFE = "path_unsafe"
PATH_ENCODING = "path_encoding"
PIECE_LENGTH_INVALID = "piece_length_invalid"
PIECES_MISALIGNED = "pieces_misaligned"
SYMLINK_REJECTED = "symlink_rejected"
NAME_INVALID = "name_invalid"
NORMALIZED_COLLISION = "normalized_collision"
UNAPPROVED_TRACKER = "unapproved_tracker"

_INTEGER_TEXT = re.compile(rb"\A(0|-?[1-9][0-9]{0,31})\Z")
_LENGTH_TEXT = re.compile(rb"\A(0|[1-9][0-9]{0,18})\Z")
_DRIVE_LETTER = re.compile(rb"\A[A-Za-z]:")


class TorrentRejected(Exception):
    """种子未通过严格校验。``reason`` 是本模块的稳定短码，``detail`` 供日志排查。"""

    def __init__(self, reason: str, detail: str = "") -> None:
        super().__init__(f"torrent rejected: {reason}" + (f" ({detail})" if detail else ""))
        self.reason = reason
        self.detail = detail


class BencodeDict(dict):
    """带原始字节跨度的字典：``span`` 记录它在输入流中的起止偏移。"""

    __slots__ = ("span",)

    def __init__(self, items, span: tuple[int, int]) -> None:
        super().__init__(items)
        self.span = span


@dataclass(frozen=True)
class TorrentFileEntry:
    """多文件种子里的一条文件记录；单文件种子视为只有一个条目。"""

    path: tuple[str, ...]
    length: int
    is_padding: bool = False
    attr: str = ""


@dataclass(frozen=True)
class TorrentMeta:
    """通过严格校验后的种子元数据。``files`` 含 padding 条目（其长度已计入总大小）。"""

    info_hash: str
    name: str
    piece_length: int
    total_size: int
    files: tuple[TorrentFileEntry, ...]
    announce: str | None
    announce_list: tuple[tuple[str, ...], ...]
    raw_info_span: tuple[int, int]
    private: bool = True
    creation_date: int | None = None
    comment: str | None = None
    created_by: str | None = None
    # 只有一个条目的多文件种子也必须保留根目录。
    multi_file: bool = False

    @property
    def padding_files(self) -> tuple[TorrentFileEntry, ...]:
        """BEP 47 对齐填充条目（``attr`` 含 ``p``）。"""
        return tuple(entry for entry in self.files if entry.is_padding)

    @property
    def content_files(self) -> tuple[TorrentFileEntry, ...]:
        """非填充条目：正片识别与入库整理只看这些。"""
        return tuple(entry for entry in self.files if not entry.is_padding)


class _Scanner:
    """单次扫描的游标状态：只向前推进，任何违规立即抛出。"""

    def __init__(self, data: bytes) -> None:
        self.data = data
        self.size = len(data)

    def scan(self) -> BencodeDict:
        """解析整份输入；顶层必须是字典且必须恰好消耗全部字节。"""
        value, end = self._value(0, 0)
        if not isinstance(value, BencodeDict):
            raise TorrentRejected(NOT_A_TORRENT, "top level is not a dictionary")
        if end != self.size:
            raise TorrentRejected(TRUNCATED, f"{self.size - end} trailing bytes")
        return value

    def _value(self, pos: int, depth: int):
        if depth > MAX_DEPTH:
            raise TorrentRejected(DEPTH_EXCEEDED, f"depth {depth} > {MAX_DEPTH}")
        head = self.data[pos:pos + 1]
        if head == b"i":
            return self._integer(pos)
        if head.isdigit():
            return self._bytestring(pos)
        if head == b"l":
            return self._list(pos, depth)
        if head == b"d":
            return self._dict(pos, depth)
        raise TorrentRejected(MALFORMED, f"unexpected byte {head!r} at {pos}")

    def _integer(self, pos: int) -> tuple[int, int]:
        end = self.data.find(b"e", pos + 1)
        if end < 0:
            raise TorrentRejected(MALFORMED, "unterminated integer")
        text = self.data[pos + 1:end]
        if not _INTEGER_TEXT.match(text):
            raise TorrentRejected(BAD_INTEGER, f"integer {text!r}")
        value = int(text)
        if value > MAX_TOTAL_BYTES or value < -MAX_TOTAL_BYTES:
            raise TorrentRejected(BAD_INTEGER, "integer exceeds 64-bit bound")
        return value, end + 1

    def _bytestring(self, pos: int) -> tuple[bytes, int]:
        colon = self.data.find(b":", pos)
        if colon < 0:
            raise TorrentRejected(MALFORMED, "missing length separator")
        length_text = self.data[pos:colon]
        if not _LENGTH_TEXT.match(length_text):
            raise TorrentRejected(BAD_LENGTH, f"length {length_text!r}")
        length = int(length_text)
        start = colon + 1
        end = start + length
        if end > self.size:
            raise TorrentRejected(BAD_LENGTH, f"declared {length} exceeds buffer")
        return self.data[start:end], end

    def _list(self, pos: int, depth: int) -> tuple[list, int]:
        items: list = []
        cursor = pos + 1
        while True:
            if cursor >= self.size:
                raise TorrentRejected(TRUNCATED, "unterminated list")
            if self.data[cursor:cursor + 1] == b"e":
                return items, cursor + 1
            item, cursor = self._value(cursor, depth + 1)
            items.append(item)

    def _dict(self, pos: int, depth: int) -> tuple[BencodeDict, int]:
        start = pos
        items: list[tuple[bytes, object]] = []
        cursor = pos + 1
        while True:
            if cursor >= self.size:
                raise TorrentRejected(TRUNCATED, "unterminated dictionary")
            if self.data[cursor:cursor + 1] == b"e":
                return BencodeDict(items, (start, cursor + 1)), cursor + 1
            if not self.data[cursor:cursor + 1].isdigit():
                raise TorrentRejected(MALFORMED, "dictionary key is not a byte string")
            key, after_key = self._bytestring(cursor)
            if items:
                previous = items[-1][0]
                if key == previous:
                    raise TorrentRejected(DUPLICATE_KEY, f"{key!r}")
                if key < previous:
                    raise TorrentRejected(OUT_OF_ORDER_KEY, f"{key!r} after {previous!r}")
            value, cursor = self._value(after_key, depth + 1)
            items.append((key, value))


def _safe_segment(raw: bytes, *, where: str) -> str:
    """路径段的安全与解码检查：拒绝空段、分隔符注入、NUL、`.`/`..` 与盘符。"""
    if not raw:
        raise TorrentRejected(PATH_UNSAFE, f"empty segment in {where}")
    if b"/" in raw or b"\\" in raw or b"\x00" in raw:
        raise TorrentRejected(PATH_UNSAFE, f"separator or NUL in segment of {where}")
    if raw in (b".", b".."):
        raise TorrentRejected(PATH_UNSAFE, f"dot segment in {where}")
    if _DRIVE_LETTER.match(raw):
        raise TorrentRejected(PATH_UNSAFE, f"drive letter segment in {where}")
    try:
        return raw.decode("utf-8")
    except UnicodeDecodeError as error:
        raise TorrentRejected(PATH_ENCODING, f"{where}: {error}") from error


def _decode_text(raw: object, *, where: str) -> str | None:
    """UTF-8 文本字段（comment 等）：缺失返回 None，存在但非字节/不可解码则拒绝。"""
    if raw is None:
        return None
    if not isinstance(raw, bytes):
        raise TorrentRejected(MALFORMED, f"{where} is not a byte string")
    try:
        return raw.decode("utf-8")
    except UnicodeDecodeError as error:
        raise TorrentRejected(PATH_ENCODING, f"{where}: {error}") from error


def _announce_hosts(url: str) -> str:
    """从 announce URL 提取小写主机名；解析失败按整串返回（必然不匹配白名单）。"""
    try:
        return (urlsplit(url).hostname or "").lower()
    except ValueError:
        return url


def _check_trackers(announce: str | None, announce_list, allowed: frozenset[str] | None) -> None:
    """核对允许的 announce 目标：提供了白名单时，任何额外下载源都拒绝。"""
    if allowed is None:
        return
    targets: list[str] = []
    if announce:
        targets.append(announce)
    for tier in announce_list or ():
        targets.extend(tier)
    for url in targets:
        if _announce_hosts(url) not in allowed:
            raise TorrentRejected(UNAPPROVED_TRACKER, _announce_hosts(url))


def _root_name(info: BencodeDict) -> str:
    """根名称优先 ``name.utf-8``；回退键必须能严格 UTF-8 解码。"""
    raw = info.get(b"name.utf-8", info.get(b"name"))
    if not isinstance(raw, bytes):
        raise TorrentRejected(NAME_INVALID, "name is not a byte string")
    name = _safe_segment(raw, where="name")
    return name


def _file_entries(info: BencodeDict, root: str) -> tuple[list[TorrentFileEntry], bool]:
    """解析文件清单：单文件 ``length`` 与多文件 ``files`` 严格互斥（BEP 47 语义在内）。"""
    has_length = b"length" in info
    has_files = b"files" in info
    if has_length == has_files:
        raise TorrentRejected(LENGTH_FILES_CONFLICT,
                              "length and files must appear exactly once")
    if has_length:
        length = info[b"length"]
        if not isinstance(length, int) or length < 0:
            raise TorrentRejected(FILE_ENTRY_INVALID, "single-file length is not a non-negative integer")
        return [TorrentFileEntry(path=(root,), length=length)], False
    return _multi_file_entries(info[b"files"]), True


def _multi_file_entries(raw_files: object) -> list[TorrentFileEntry]:
    if not isinstance(raw_files, list):
        raise TorrentRejected(FILE_ENTRY_INVALID, "files is not a list")
    if len(raw_files) > MAX_FILES:
        raise TorrentRejected(TOO_MANY_FILES, f"{len(raw_files)} > {MAX_FILES}")
    entries: list[TorrentFileEntry] = []
    for index, item in enumerate(raw_files):
        entries.append(_file_entry(item, index))
    return entries


def _file_entry(item: object, index: int) -> TorrentFileEntry:
    if not isinstance(item, BencodeDict):
        raise TorrentRejected(FILE_ENTRY_INVALID, f"file #{index} is not a dictionary")
    if b"symlink path" in item:
        raise TorrentRejected(SYMLINK_REJECTED, f"file #{index} carries symlink path")
    length = item.get(b"length")
    if not isinstance(length, int) or length < 0:
        raise TorrentRejected(FILE_ENTRY_INVALID, f"file #{index} length invalid")
    attr_raw = item.get(b"attr", b"")
    if not isinstance(attr_raw, bytes):
        raise TorrentRejected(FILE_ENTRY_INVALID, f"file #{index} attr is not a byte string")
    try:
        attr = attr_raw.decode("ascii")
    except UnicodeDecodeError as error:
        raise TorrentRejected(FILE_ENTRY_INVALID, f"file #{index} attr: {error}") from error
    if "l" in attr:
        raise TorrentRejected(SYMLINK_REJECTED, f"file #{index} attr contains l")
    segments_raw = item.get(b"path.utf-8", item.get(b"path"))
    if not isinstance(segments_raw, list):
        raise TorrentRejected(FILE_ENTRY_INVALID, f"file #{index} path is not a list")
    if len(segments_raw) > MAX_PATH_SEGMENTS:
        raise TorrentRejected(PATH_TOO_LONG, f"file #{index} has {len(segments_raw)} segments")
    where = f"file #{index}"
    for segment in segments_raw:
        if not isinstance(segment, bytes):
            raise TorrentRejected(FILE_ENTRY_INVALID, f"file #{index} path segment is not a byte string")
    segments = tuple(_safe_segment(segment, where=where) for segment in segments_raw)
    return TorrentFileEntry(path=segments, length=length, is_padding="p" in attr, attr=attr)


def _check_normalized_collisions(entries: list[TorrentFileEntry]) -> None:
    """同一目录下规范化重名检查（NFC + casefold）；padding 条目豁免。"""
    seen: dict[tuple[str, ...], set[str]] = {}
    for entry in entries:
        if entry.is_padding:
            continue
        parent = entry.path[:-1]
        normalized = unicodedata.normalize("NFC", entry.path[-1]).casefold()
        siblings = seen.setdefault(parent, set())
        if normalized in siblings:
            raise TorrentRejected(NORMALIZED_COLLISION, "/".join(entry.path))
        siblings.add(normalized)


def _pieces_alignment(info: BencodeDict, total_size: int) -> None:
    piece_length = info.get(b"piece length")
    if not isinstance(piece_length, int) or piece_length <= 0:
        raise TorrentRejected(PIECE_LENGTH_INVALID, f"piece length {piece_length!r}")
    pieces = info.get(b"pieces")
    if not isinstance(pieces, bytes):
        raise TorrentRejected(PIECES_MISALIGNED, "pieces is not a byte string")
    if len(pieces) % PIECE_HASH_BYTES:
        raise TorrentRejected(PIECES_MISALIGNED, f"{len(pieces)} bytes is not a multiple of 20")
    expected = PIECE_HASH_BYTES * ((total_size + piece_length - 1) // piece_length)
    if len(pieces) != expected:
        raise TorrentRejected(PIECES_MISALIGNED, f"{len(pieces)} bytes, expected {expected}")


def _announce_fields(root: BencodeDict) -> tuple[str | None, tuple[tuple[str, ...], ...]]:
    announce = _decode_text(root.get(b"announce"), where="announce")
    raw_list = root.get(b"announce-list")
    tiers: list[tuple[str, ...]] = []
    if raw_list is not None:
        if not isinstance(raw_list, list):
            raise TorrentRejected(MALFORMED, "announce-list is not a list")
        for tier in raw_list:
            if not isinstance(tier, list):
                raise TorrentRejected(MALFORMED, "announce-list tier is not a list")
            tiers.append(tuple(
                _decode_text(url, where="announce-list entry") or "" for url in tier))
    return announce, tuple(tiers)


def validate_torrent(data: bytes | bytearray | memoryview,
                     *, allowed_announce_hosts: frozenset[str] | set[str] | None = None) -> TorrentMeta:
    """严格校验原始种子字节并返回元数据；infohash 直接来自原始 ``info`` 切片。

    校验失败抛 :class:`TorrentRejected`，只保留原因码与必要细节，绝不改写内容。
    """
    payload = bytes(data)
    if len(payload) > MAX_TORRENT_BYTES:
        raise TorrentRejected(TOO_LARGE, f"{len(payload)} > {MAX_TORRENT_BYTES}")
    root = _Scanner(payload).scan()
    info = root.get(b"info")
    if not isinstance(info, BencodeDict):
        raise TorrentRejected(NOT_A_TORRENT, "missing info dictionary")
    if b"meta-version" in info or b"file tree" in info:
        raise TorrentRejected(META_VERSION_UNSUPPORTED,
                              f"meta-version={info.get(b'meta-version')!r}")
    private = info.get(b"private")
    if not isinstance(private, int) or private != 1:
        raise TorrentRejected(PRIVATE_NOT_ONE, f"private={private!r}")
    start, end = info.span
    info_hash = hashlib.sha1(payload[start:end]).hexdigest()
    # PT 下发只允许已核准的 Tracker。额外 WebSeed、DHT 引导节点不受站点权限约束。
    if allowed_announce_hosts is not None and any(root.get(key) for key in (b"url-list", b"httpseeds", b"nodes")):
        raise TorrentRejected(UNAPPROVED_TRACKER)
    announce, announce_list = _announce_fields(root)
    _check_trackers(announce, announce_list,
                    frozenset(allowed_announce_hosts) if allowed_announce_hosts is not None else None)
    root_name = _root_name(info)
    entries, multi_file = _file_entries(info, root_name)
    _check_normalized_collisions(entries)
    total_size = sum(entry.length for entry in entries)
    if total_size > MAX_TOTAL_BYTES:
        raise TorrentRejected(FILE_ENTRY_INVALID, "total size exceeds 64-bit bound")
    _pieces_alignment(info, total_size)
    creation = root.get(b"creation date")
    if creation is not None and not isinstance(creation, int):
        raise TorrentRejected(MALFORMED, "creation date is not an integer")
    return TorrentMeta(
        info_hash=info_hash,
        name=root_name,
        piece_length=info[b"piece length"],
        total_size=total_size,
        files=tuple(entries),
        multi_file=multi_file,
        announce=announce,
        announce_list=announce_list,
        raw_info_span=(start, end),
        private=True,
        creation_date=creation,
        comment=_decode_text(root.get(b"comment"), where="comment"),
        created_by=_decode_text(root.get(b"created by"), where="created by"),
    )
