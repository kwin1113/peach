"""`pt_sites.bencode_strict` 的行为验收：有界、严格语法、原始切片哈希与 BEP47。

覆盖 V03/V14 相关的种子输入边界：恶意与超深种子被拦截、infohash 直接来自
原始 ``info`` 字节切片（与「解码后重编码」路径差分对照）、padding 豁免与
symlink 拒绝、非 UTF-8 路径优先 ``*.utf-8`` 键。
"""
from __future__ import annotations

import hashlib
import unittest
from pathlib import Path

from peach.pt_sites import bencode_strict as strict
from peach.pt_sites.bencode_strict import TorrentRejected, validate_torrent

FIXTURES = Path(__file__).resolve().parent / "fixtures" / "pt_sites" / "torrents"
TRACKER = b"https://tracker.example-test.net/announce"
PL = 262144


def bint(value: int) -> bytes:
    return f"i{value}e".encode()


def bstr(value: bytes) -> bytes:
    return f"{len(value)}:".encode() + value


def blist(items: list[bytes]) -> bytes:
    return b"l" + b"".join(items) + b"e"


def bdict(pairs: list[tuple[bytes, bytes]]) -> bytes:
    return b"d" + b"".join(bstr(key) + value for key, value in pairs) + b"e"


def pieces_for(total: int, piece_length: int = PL) -> bytes:
    if piece_length <= 0:
        return b""
    count = (total + piece_length - 1) // piece_length
    return b"".join(hashlib.sha1(f"piece-{index}".encode()).digest() for index in range(count))


def single_file(*, length: int = 600000, name: bytes = b"demo.mp4", pieces: bytes | None = None,
                piece_length: int = PL, private=1, extra: list[tuple[bytes, bytes]] | None = None,
                info_extra: list[tuple[bytes, bytes]] | None = None) -> bytes:
    info_pairs = [
        (b"length", bint(length)),
        (b"name", bstr(name)),
        (b"piece length", bint(piece_length)),
        (b"pieces", bstr(pieces if pieces is not None else pieces_for(length, piece_length))),
    ]
    if info_extra:
        info_pairs += info_extra
    if private is not None:
        info_pairs.append((b"private", private if isinstance(private, bytes) else bint(private)))
    info_pairs.sort(key=lambda pair: pair[0])
    return bdict([
        (b"announce", bstr(TRACKER)),
        *(extra or []),
        (b"info", bdict(info_pairs)),
    ])


def multi_file(files: list[bytes], *, total: int, name: bytes = b"pack",
               pieces: bytes | None = None) -> bytes:
    info = bdict(sorted([
        (b"files", blist(files)),
        (b"name", bstr(name)),
        (b"piece length", bint(PL)),
        (b"pieces", bstr(pieces if pieces is not None else pieces_for(total))),
        (b"private", bint(1)),
    ], key=lambda pair: pair[0]))
    return bdict([(b"announce", bstr(TRACKER)), (b"info", info)])


def file_entry(path: list[bytes], length: int, attr: bytes | None = None,
               extra: list[tuple[bytes, bytes]] | None = None) -> bytes:
    pairs = []
    if attr is not None:
        pairs.append((b"attr", bstr(attr)))
    pairs.append((b"length", bint(length)))
    pairs.append((b"path", blist([bstr(part) for part in path])))
    pairs += extra or []
    return bdict(sorted(pairs, key=lambda pair: pair[0]))


def reject(payload: bytes, reason: str, **kwargs) -> None:
    """断言种子被拒且原因码精确匹配。"""
    try:
        validate_torrent(payload, **kwargs)
    except TorrentRejected as error:
        assert error.reason == reason, f"expected {reason}, got {error.reason}"
        return
    raise AssertionError(f"expected TorrentRejected({reason}), but the torrent was accepted")


from unittest import TestCase  # noqa: E402


class ValidTorrentTests(TestCase):
    def test_single_file_fixture_parses_with_raw_slice_hash(self):
        payload = (FIXTURES / "valid-single-file.torrent").read_bytes()
        meta = validate_torrent(payload, allowed_announce_hosts=frozenset({"tracker.example-test.net"}))
        self.assertEqual(meta.name, "ABC-123 1080p.mp4")
        self.assertEqual(meta.total_size, 600000)
        self.assertEqual(meta.files[0].path, ("ABC-123 1080p.mp4",))
        self.assertTrue(meta.private)
        # infohash 直接来自原始切片：按记录的 span 手工重算必须一致。
        start, end = meta.raw_info_span
        self.assertEqual(meta.info_hash, hashlib.sha1(payload[start:end]).hexdigest())
        self.assertEqual(payload[start], ord("d"))
        self.assertEqual(payload[end - 1], ord("e"))

    def test_multi_file_padding_fixture_counts_padding_into_alignment(self):
        meta = validate_torrent((FIXTURES / "valid-multi-file-padding.torrent").read_bytes())
        self.assertEqual([entry.path for entry in meta.padding_files], [(".pad", "1234")])
        self.assertEqual([entry.path for entry in meta.content_files],
                         [("ABC-123", "disc1", "main.mp4"), ("ABC-123", "cover.jpg")])
        # padding 长度计入总大小：pieces 数按 (300000+262144+pad) 对齐。
        self.assertEqual(meta.total_size, 300000 + 262144 + meta.padding_files[0].length)

    def test_utf8_keys_preferred_over_undecodable_fallback(self):
        meta = validate_torrent((FIXTURES / "valid-utf8-keys.torrent").read_bytes())
        self.assertEqual(meta.name, "unicode-root")
        self.assertEqual(meta.files[0].path, ("unicode-dir",))

    def test_hash_matches_the_legacy_encoder_on_canonical_input(self):
        import bencode2

        from peach.resource_search import torrent_info_hash
        for name in ("valid-single-file.torrent", "valid-multi-file-padding.torrent"):
            payload = (FIXTURES / name).read_bytes()
            self.assertEqual(validate_torrent(payload).info_hash, torrent_info_hash(payload), name)
            self.assertEqual(bencode2.bdecode(payload)[b"info"][b"private"], 1)

    def test_tracker_allowlist_accepts_registered_hosts(self):
        payload = single_file()
        hosts = frozenset({"tracker.example-test.net"})
        self.assertTrue(validate_torrent(payload, allowed_announce_hosts=hosts).info_hash)
        with self.assertRaises(TorrentRejected) as caught:
            validate_torrent(payload, allowed_announce_hosts=frozenset({"other.example-test.net"}))
        self.assertEqual(caught.exception.reason, strict.UNAPPROVED_TRACKER)


class StrictSyntaxTests(TestCase):
    def test_size_over_16MiB_is_rejected_before_parsing(self):
        padding_length = strict.MAX_TORRENT_BYTES + 1
        inflated = bdict(sorted([
            (b"announce", bstr(TRACKER)),
            (b"comment", bstr(b"x" * padding_length)),
            (b"info", bdict(sorted([
                (b"length", bint(1)),
                (b"name", bstr(b"a")),
                (b"piece length", bint(PL)),
                (b"pieces", bstr(b"\x00" * 20)),
                (b"private", bint(1)),
            ], key=lambda pair: pair[0]))),
        ], key=lambda pair: pair[0]))
        self.assertGreater(len(inflated), strict.MAX_TORRENT_BYTES)
        reject(inflated, strict.TOO_LARGE)

    def test_depth_beyond_32_is_rejected(self):
        nested = b"l" * 33 + b"i1e" + b"e" * 33
        reject(nested, strict.DEPTH_EXCEEDED)

    def test_integer_format_violations(self):
        cases = {
            b"d4:spami01ee": strict.BAD_INTEGER,
            b"d4:spami-0ee": strict.BAD_INTEGER,
            b"d4:spami+1ee": strict.BAD_INTEGER,
            b"d4:spami-ee": strict.BAD_INTEGER,
            b"d4:spami1": strict.MALFORMED,
            b"d4:spami" + b"9" * 41 + b"ee": strict.BAD_INTEGER,
        }
        for payload, reason in cases.items():
            with self.subTest(payload=payload):
                reject(payload, reason)

    def test_string_length_overrun_and_bad_length(self):
        reject(b"d4:spam10:abce", strict.BAD_LENGTH)
        reject(b"d4:spam03:abce", strict.BAD_LENGTH)

    def test_duplicate_and_out_of_order_keys(self):
        reject(b"d3:aaa1:a3:aaa1:be", strict.DUPLICATE_KEY)
        reject(b"d3:bbb1:b3:aaa1:ae", strict.OUT_OF_ORDER_KEY)

    def test_trailing_bytes_and_non_dict_top_level(self):
        reject(single_file() + b"i1e", strict.TRUNCATED)
        reject(b"li1ee", strict.NOT_A_TORRENT)

    def test_missing_info_dictionary(self):
        reject(b"d8:announce" + bstr(TRACKER) + b"e", strict.NOT_A_TORRENT)


class SemanticTests(TestCase):
    def test_private_must_be_integer_one(self):
        for private in (None, b"1:1", bint(0), bint(2)):
            with self.subTest(private=private):
                reject(single_file(private=private), strict.PRIVATE_NOT_ONE)

    def test_v2_and_hybrid_torrents_are_rejected(self):
        reject(single_file(info_extra=[(b"meta-version", bint(2))]), strict.META_VERSION_UNSUPPORTED)
        reject(single_file(info_extra=[(b"file tree", bdict([]))]), strict.META_VERSION_UNSUPPORTED)

    def test_length_and_files_are_exclusive(self):
        both = single_file(info_extra=[(b"files", blist([file_entry([b"a"], 1)]))])
        reject(both, strict.LENGTH_FILES_CONFLICT)
        empty = bdict(sorted([
            (b"announce", bstr(TRACKER)),
            (b"info", bdict(sorted([
                (b"name", bstr(b"a")),
                (b"piece length", bint(PL)),
                (b"pieces", bstr(b"")),
                (b"private", bint(1)),
            ], key=lambda pair: pair[0]))),
        ], key=lambda pair: pair[0]))
        reject(empty, strict.LENGTH_FILES_CONFLICT)

    def test_file_count_and_path_segment_limits(self):
        files = [file_entry([f"n{index}".encode()], 0) for index in range(strict.MAX_FILES + 1)]
        reject(multi_file(files, total=0), strict.TOO_MANY_FILES)
        deep = file_entry([b"a"] * (strict.MAX_PATH_SEGMENTS + 1), 1)
        reject(multi_file([deep], total=1), strict.PATH_TOO_LONG)

    def test_unsafe_path_segments(self):
        cases = {
            "absolute": [b"/etc", b"x"],
            "parent": [b"..", b"x"],
            "dot": [b".", b"x"],
            "empty": [b"", b"x"],
            "separator": [b"a/b"],
            "backslash": [b"a\\b"],
            "nul": [b"a\x00b"],
            "drive": [b"C:"],
        }
        for name, path in cases.items():
            with self.subTest(name=name):
                reject(multi_file([file_entry(path, 1)], total=1), strict.PATH_UNSAFE)

    def test_undecodable_fallback_path_without_utf8_key(self):
        raw = file_entry([b"\xff\xfe"], 1)
        reject(multi_file([raw], total=1), strict.PATH_ENCODING)

    def test_pieces_alignment(self):
        reject(single_file(pieces=b"\x00" * 19), strict.PIECES_MISALIGNED)
        reject(single_file(pieces=b"\x00" * 40), strict.PIECES_MISALIGNED)
        reject(single_file(piece_length=0), strict.PIECE_LENGTH_INVALID)
        reject(single_file(piece_length=-1), strict.PIECE_LENGTH_INVALID)

    def test_zero_length_single_file_torrent_with_empty_pieces_is_valid(self):
        meta = validate_torrent(single_file(length=0, pieces=b""))
        self.assertEqual(meta.total_size, 0)
        self.assertEqual(meta.files[0].length, 0)


class Bep47Tests(TestCase):
    def test_symlink_entries_are_rejected(self):
        with_attr = file_entry([b"link"], 0, attr=b"l")
        reject(multi_file([with_attr], total=0), strict.SYMLINK_REJECTED)
        with_path = file_entry([b"link"], 0, extra=[(b"symlink path", blist([bstr(b"target")]))])
        reject(multi_file([with_path], total=0), strict.SYMLINK_REJECTED)

    def test_padding_entries_are_flagged_and_exempt_from_collision_checks(self):
        clash_a = file_entry([b"dir", b"Name.mkv"], 10)
        clash_b = file_entry([b"dir", b"name.mkv"], 10)
        # 同名冲突的两条真实文件必须被拦下。
        reject(multi_file([clash_a, clash_b], total=20), strict.NORMALIZED_COLLISION)
        # padding 条目与真实文件同名（大小写折叠后）不触发冲突检查。
        padding_clash = file_entry([b"dir", b"NAME.MKV"], 0, attr=b"p")
        meta = validate_torrent(multi_file([clash_a, padding_clash], total=10))
        self.assertEqual([entry.is_padding for entry in meta.files], [False, True])

    def test_unicode_normalization_collisions_are_detected(self):
        composed = "\u00e9clair.mk4".encode("utf-8")
        decomposed = "e\u0301clair.mk4".encode("utf-8")
        self.assertNotEqual(composed, decomposed)
        reject(multi_file([file_entry([composed], 1), file_entry([decomposed], 1)], total=2),
               strict.NORMALIZED_COLLISION)


if __name__ == "__main__":
    unittest.main()
