"""下载器协议层底座：路径映射互译、快照行形状、错误词条与按实例的持久注册表。"""
from __future__ import annotations

import unittest
from dataclasses import replace
from pathlib import Path

import httpx

from peach.pt_clients import (
    AUTH_FAILED, MAPPING_ESCAPE, PATH_OUTSIDE_MAPPING, DownloaderConfig,
    DownloaderError, MappingSpec, PathTranslator, TorrentSnapshot, adapter_for, reset_adapters,
)
from peach.pt_clients.base import _KIND_TABLE, FileEntry, TrackerSummary
from peach.pt_types import DownloadState, SeedingState, TrackerState

ROOT = Path(__file__).resolve().parents[1]


def mapping(mapping_id: int, remote: str, source: str, **extra) -> MappingSpec:
    return MappingSpec(mapping_id=mapping_id, version=extra.pop("version", 1),
                       remote_root=remote, source_root=source, **extra)


class PathTranslationTests(unittest.TestCase):
    def setUp(self):
        # 两条映射：更长的媒体根优先命中，短根覆盖其余下载目录。
        self.translator = PathTranslator([
            mapping(1, "/downloads/media", "/vol1/media", source_root_id="r1", library_root_id="l1"),
            mapping(2, "/downloads", "/vol1", source_root_id="r0", library_root_id="l0"),
        ])

    def test_longest_prefix_wins_and_translates_both_ways(self):
        media = self.translator.remote_to_source("/downloads/media/shows/a.mkv")
        self.assertEqual((media.path, media.mapping.mapping_id), ("/vol1/media/shows/a.mkv", 1))
        back = self.translator.source_to_remote("/vol1/media/shows/a.mkv")
        self.assertEqual((back.path, back.mapping.mapping_id), ("/downloads/media/shows/a.mkv", 1))
        other = self.translator.remote_to_source("/downloads/other/b.iso")
        self.assertEqual((other.path, other.mapping.mapping_id), ("/vol1/other/b.iso", 2))

    def test_prefix_matching_is_component_wise(self):
        # 只有 /downloads/media 一条根时，/downloads/media-extra 不在其中：
        # 前缀必须按路径段对齐，不能按字符串前缀截断。
        only_media = PathTranslator([mapping(1, "/downloads/media", "/vol1/media")])
        with self.assertRaises(DownloaderError) as caught:
            only_media.remote_to_source("/downloads/media-extra/a.mkv")
        self.assertEqual(caught.exception.kind, PATH_OUTSIDE_MAPPING)

    def test_the_mapping_root_itself_is_translatable(self):
        result = self.translator.remote_to_source("/downloads/media")
        self.assertEqual((result.path, result.mapping.mapping_id), ("/vol1/media", 1))

    def test_paths_outside_every_mapping_are_rejected(self):
        for path in ("/etc/passwd", "downloads/relative", "/downloadsx/a"):
            with self.subTest(path=path), self.assertRaises(DownloaderError) as caught:
                self.translator.remote_to_source(path)
            self.assertEqual(caught.exception.kind, PATH_OUTSIDE_MAPPING)

    def test_traversal_and_malformed_segments_are_refused_without_normalizing(self):
        for path in ("/downloads/../etc/a", "/downloads//a", "/downloads/./a"):
            with self.subTest(path=path), self.assertRaises(DownloaderError) as caught:
                self.translator.remote_to_source(path)
            self.assertEqual(caught.exception.kind, MAPPING_ESCAPE)

    def test_a_trailing_slash_on_the_root_still_translates_to_the_root(self):
        result = self.translator.remote_to_source("/downloads/media/")
        self.assertEqual(result.path, "/vol1/media")

    def test_reverse_traversal_is_refused_too(self):
        with self.assertRaises(DownloaderError) as caught:
            self.translator.source_to_remote("/vol1/media/../../etc/a")
        self.assertEqual(caught.exception.kind, MAPPING_ESCAPE)

    def test_a_single_catch_all_root_translates_any_absolute_path(self):
        translator = PathTranslator([mapping(7, "/", "/vol1")])
        self.assertEqual(translator.remote_to_source("/any/thing.mkv").path, "/vol1/any/thing.mkv")

    def test_invalid_specs_are_rejected_up_front(self):
        for remote, source in (("", "/vol1"), ("downloads", "/vol1"), ("/downloads/..", "/vol1"),
                               ("/downloads", "vol1")):
            with self.subTest(remote=remote), self.assertRaises(DownloaderError):
                PathTranslator([mapping(1, remote, source)])
        with self.assertRaises(DownloaderError):
            PathTranslator([])


class ConfigAndRequestValidationTests(unittest.TestCase):
    def test_endpoints_need_an_http_scheme(self):
        with self.assertRaises(DownloaderError) as caught:
            DownloaderConfig(downloader_id=1, driver="qbittorrent", endpoint="192.0.2.10:8085")
        self.assertEqual(caught.exception.kind, "invalid_argument")
        config = DownloaderConfig(downloader_id=1, driver="qbittorrent",
                                  endpoint="http://192.0.2.10:8085/")
        self.assertEqual(config.endpoint, "http://192.0.2.10:8085")

    def test_unknown_drivers_are_refused(self):
        with self.assertRaises(DownloaderError):
            DownloaderConfig(downloader_id=1, driver="aria2", endpoint="http://192.0.2.10:8085")

    def test_add_requests_carry_exactly_one_payload_and_an_absolute_save_path(self):
        from peach.pt_clients import AddRequest

        for kwargs in ({"torrent_bytes": b"d4:infod4:name3:abce", "magnet_uri": "magnet:?xt=urn:btih:x"},
                       {}, {"torrent_bytes": b"d1:a", "save_path": "relative/path"}):
            with self.subTest(kwargs=kwargs), self.assertRaises(DownloaderError) as caught:
                AddRequest(save_path=kwargs.pop("save_path", "/downloads"), **kwargs)
            self.assertEqual(caught.exception.kind, "invalid_argument")
        request = AddRequest(save_path="/downloads/media", torrent_bytes=b"d1:a")
        self.assertTrue(request.paused, "受控首测默认先添加后检查")


class SnapshotShapeTests(unittest.TestCase):
    def test_task_rows_align_with_the_pt_client_task_columns(self):
        snapshot = TorrentSnapshot(
            info_hash="a" * 40, hash_version=1,
            download_state=DownloadState.COMPLETED, seeding_state=SeedingState.SEEDING,
            observed_at="2026-12-16T00:00:00+00:00", raw_state="uploading",
            trackers=(TrackerSummary(url="https://t.example.test/a", status=TrackerState.WORKING),),
            files=(FileEntry(index=0, name="root/a.mkv", size=10, completed=10, selected=True),))
        row = snapshot.task_row()
        for column in ("info_hash", "hash_version", "download_state", "seeding_state",
                       "trackers", "observed_at"):
            self.assertIn(column, row)
        self.assertEqual(row["download_state"], "completed")
        self.assertEqual(row["trackers"][0]["status"], "working")
        self.assertEqual(snapshot.file_rows()[0]["source_rel_path"], "root/a.mkv")
        for column in ("file_index", "source_rel_path", "selected"):
            self.assertIn(column, snapshot.file_rows()[0])


class ErrorCatalogTests(unittest.TestCase):
    def test_every_protocol_error_kind_renders_in_both_languages(self):
        # 行为验收：逐个 kind 真实渲染双语句子；词条缺失会让渲染直接 KeyError。
        from peach import interface_text

        for kind, (short, _reason, _status, _retryable) in _KIND_TABLE.items():
            for language in ("zh-CN", "en"):
                with self.subTest(kind=kind, language=language):
                    sentence = interface_text.text(
                        f"server:errors.pt.clients.{short}", {}, language)
                    self.assertTrue(sentence.strip())

    def test_protocol_errors_render_a_bilingual_sentence_and_keep_their_kind(self):
        error = DownloaderError(AUTH_FAILED, {"label": "nas-qb"})
        self.assertEqual((error.kind, error.code), (AUTH_FAILED, "errors.pt.clients.authFailed"))
        self.assertIn("nas-qb", error.message)
        self.assertNotIn("SECRET", error.message)


class AdapterRegistryTests(unittest.TestCase):
    def tearDown(self):
        reset_adapters()

    def test_adapters_persist_per_downloader_id(self):
        config = DownloaderConfig(downloader_id=9101, driver="qbittorrent",
                                  endpoint="http://192.0.2.10:8085", username="admin",
                                  password="test-only", label="qbnas")
        transport = httpx.MockTransport(lambda request: httpx.Response(200, text="Ok."))
        first = adapter_for(config, transport=transport)
        self.assertIs(adapter_for(config, transport=transport), first)

    def test_identity_or_transport_changes_rebuild_the_adapter(self):
        config = DownloaderConfig(downloader_id=9102, driver="transmission",
                                  endpoint="http://198.51.100.7:9091", username="tr",
                                  password="test-only")
        one = httpx.MockTransport(lambda request: httpx.Response(200, text="Ok."))
        two = httpx.MockTransport(lambda request: httpx.Response(200, text="Ok."))
        first = adapter_for(config, transport=one)
        self.assertIsNot(adapter_for(config, transport=two), first)
        rotated = adapter_for(replace(config, generation=2), transport=one)
        self.assertIsNot(rotated, first)

    def test_reset_clears_instances_for_tests_and_shutdown(self):
        config = DownloaderConfig(downloader_id=9103, driver="qbittorrent",
                                  endpoint="http://192.0.2.10:8085")
        transport = httpx.MockTransport(lambda request: httpx.Response(200, text="Ok."))
        first = adapter_for(config, transport=transport)
        reset_adapters(9103)
        self.assertIsNot(adapter_for(config, transport=transport), first)


class HashClassificationTests(unittest.TestCase):
    def test_pure_v2_rows_keep_the_truncated_hash_as_canonical_id(self):
        from peach.pt_clients import HASH_V2
        from peach.pt_clients.qbittorrent import classify_hash

        full_v2 = "3" * 64
        canonical, version, v1, v2 = classify_hash(
            {"hash": full_v2[:40], "infohash_v1": "", "infohash_v2": full_v2})
        self.assertEqual((canonical, version, v1, v2), (full_v2[:40], HASH_V2, None, full_v2))

    def test_hybrid_rows_are_marked_and_anchored_on_the_v1_hash(self):
        from peach.pt_clients import HASH_HYBRID
        from peach.pt_clients.qbittorrent import classify_hash

        v1_hash, v2_hash = "2" * 40, "2" * 64
        canonical, version, v1, v2 = classify_hash(
            {"hash": v1_hash, "infohash_v1": v1_hash, "infohash_v2": v2_hash})
        self.assertEqual((canonical, version), (v1_hash, HASH_HYBRID))
        self.assertEqual((v1, v2), (v1_hash, v2_hash))

    def test_rows_without_infohash_fields_are_treated_as_the_v1_era(self):
        from peach.pt_clients import HASH_V1
        from peach.pt_clients.qbittorrent import classify_hash

        canonical, version, v1, v2 = classify_hash({"hash": "6" * 40})
        self.assertEqual((canonical, version, v1, v2), ("6" * 40, HASH_V1, None, None))

    def test_rows_without_a_valid_hash_are_a_bad_reply(self):
        from peach.pt_clients.qbittorrent import classify_hash

        with self.assertRaises(DownloaderError) as caught:
            classify_hash({"hash": "not-a-hash"})
        self.assertEqual(caught.exception.kind, "bad_reply")


if __name__ == "__main__":
    unittest.main()
