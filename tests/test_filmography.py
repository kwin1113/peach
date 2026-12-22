"""临时账本和站点样本验证演员历史目录，不改写订阅，不触发 PT。"""
from unittest.mock import patch

from peach.user_messages import UserValueError
from peach.web_router import dispatch_api_get
from test_feeds_web import DMM_ENDPOINT, JAVDB_PAGE, HttpResponse, PerformerFeedFixture, dmm_catalogue


class FilmographyTests(PerformerFeedFixture):
    """覆盖本地状态、跨站番号、来源边界和历史翻页。"""

    def read(self, **args):
        """通过生产路由调用，禁止依赖私有测试入口。"""
        return dispatch_api_get(self.contract, "/api/jav/filmography", {"entity": str(self.performer), **args})

    def test_catalog_is_read_only_and_current(self):
        """同一番号，挂接的本地分卷只计一部。移走视频后重新查缓存不能继续报在库。"""
        self._dmm_id(self.performer)
        self.transport.responses[DMM_ENDPOINT] = dmm_catalogue(
            [("pbd00528", "2025-02-02", False, 2), ("abc00001", "2024-01-01", False, 1)],
            {"pbd00528": "PBD-0528", "abc00001": "ABC-001"})
        with self.contract.database.write_transaction() as con:
            for i in (1, 2):
                con.execute("INSERT INTO asset(id,location,path,name,medium,code) VALUES(?, 'local',?, 'movie','video','PBD-528')",
                            (9000 + i, str(i)))
                con.execute("INSERT INTO asset_entity(asset_id,entity_id,role,source) VALUES(?,?,'performer','test')",
                            (9000 + i, self.performer))
            con.execute("INSERT INTO asset_tag(asset_id,tag,source) VALUES(9001,'8KVR','javdb:tag')")
        local = self.read()
        self.assertEqual(local['items'][0]['video_format'], 'vr')
        self.assertEqual(len(local["items"]), 1)
        self.assertEqual({s["id"] for s in local["sources"]}, {"dmm:1051912", "javdb:pRMq"})
        self.assertFalse(self.transport.requests)
        dmm = self.read(source="dmm:1051912")
        javdb = self.read(source="javdb:pRMq")
        self.assertEqual(dmm["items"][0]["key"], javdb["items"][0]["key"])
        self.assertEqual([row["kind"] for row in dmm["items"]], ["group", "solo"])
        self.assertEqual(dmm["items"][0]["state"], "owned")
        self.assertEqual(len(dmm["items"]), 2)
        with self.contract.database.write_transaction() as con:
            con.execute("UPDATE asset SET disposal='vanished'")
            self.assertEqual(con.execute("SELECT count(*) FROM feed_item").fetchone()[0], 0)
        self.assertEqual(self.read(source="dmm:1051912")["items"][0]["state"], "missing")

    def test_javdb_history_and_invalid_pages(self):
        """历史页只走绑定身份；不能把外部 URL 或同名的其他演员 ID 塞进来。"""
        for source in ("https://example.invalid", "dmm:123", "javdb:wrong"):
            with self.assertRaises(UserValueError):
                self.read(source=source)
        self.assertFalse(self.transport.requests)
        self.transport.responses[self.page] = HttpResponse(
            200, {}, (JAVDB_PAGE + '<a rel="next" href="?page=2">next</a>').encode(), self.page)
        second = self.page + "?page=2"
        self.transport.responses[second] = HttpResponse(200, {}, JAVDB_PAGE.replace("PBD-528", "CCC-001").encode(), second)
        self.assertEqual(self.read(source="javdb:pRMq")["next"], 2)
        result = self.read(source="javdb:pRMq", page="2")
        self.assertIsNone(result["next"])
        self.assertEqual(result["items"][0]["code"], "CCC-001")
        with self.assertRaises(UserValueError):
            self.read(source="javdb:pRMq", page="0")

    def test_additional_identity_requires_proof_for_this_performer(self):
        """补充来源只临时可用，不能串用其他艺人的确认票据。"""
        with patch('peach.web_feeds.q_feed_lookup', return_value={
            "dmm_candidates": [{"id": "12", "names": ["A"]}, {"id": "13", "names": ["B"], "held_by": {"id": -1}}]
        }):
            options = self.read(match="1")["sources"]
        self.assertEqual([s["id"] for s in options], ["dmm:12"])
        with self.assertRaises(UserValueError):
            self.read(source="dmm:13", proof=options[0]["proof"])
        self.transport.responses[DMM_ENDPOINT] = dmm_catalogue([], {})
        self.assertEqual(self.read(source="dmm:12", proof=options[0]["proof"])["items"], [])
        self.assertEqual(len(self.read()["sources"]), 1)

    def test_status_tracks_actual_qb_state_and_never_counts_seeding_as_downloading(self):
        """同一目录页重读时反映 qB 状态变化，不重新访问来源。"""
        with self.contract.database.write_transaction() as con:
            con.execute("INSERT INTO pt_downloader(id,name,label,driver,endpoint,created_at,updated_at)"
                        " VALUES(1,'fake','fake','qbittorrent','https://client.example','t','t')")
            con.execute("INSERT INTO pt_target(id,library_id,code_key,target_state,created_at,updated_at)"
                        " VALUES(1,'lib','PBD-528','reserved','t','t')")
            con.execute("INSERT INTO pt_client_task(id,downloader_id,downloader_generation,info_hash,ownership,"
                        "download_state,seeding_state,observed_at,created_at,updated_at) VALUES"
                        "(1,1,1,'fake','peach_managed','downloading','not_ready','t','t','t')")
            con.execute("INSERT INTO pt_download_intent(target_id,downloader_id,downloader_generation,submission_state,"
                        "strategy,client_task_id,created_at,updated_at) VALUES(1,1,1,'submitted','hardlink',1,'t','t')")
        self.assertEqual(self.read(source="javdb:pRMq")["items"][0]["state"], "downloading")
        with self.contract.database.write_transaction() as con:
            con.execute("UPDATE pt_client_task SET download_state='completed',seeding_state='seeding'")
        self.assertEqual(self.read(source="javdb:pRMq")["items"][0]["state"], "tracked")
        self.assertEqual(len(self.transport.requests), 1)

    def test_unavailable_is_not_empty(self):
        """登录页不能被当成没有作品，错误中也不夹带来源正文。"""
        self.transport.responses[self.page] = HttpResponse(200, {}, b'login private-text', self.page)
        with self.assertRaises(UserValueError) as error:
            self.read(source="javdb:pRMq")
        self.assertNotIn("private-text", str(error.exception))

    def test_cooling_source_explains_when_to_retry_without_caching_failure(self):
        """站点冷却应显示等待时间，恢复后同一页可正常读到。"""
        from peach.scraping_access import SourcePaused
        with patch('peach.web_feeds.fetch', side_effect=SourcePaused(
                "errors.scrapingAccess.coolingDownNamed", {"minutes": 3, "label": "JavDB"})):
            self.assertEqual(self.read(source="javdb:pRMq")["retry_after_s"], 180)
        self.assertEqual(len(self.read(source="javdb:pRMq")["items"]), 2)
