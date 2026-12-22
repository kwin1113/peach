"""格式筛选回归，临时账本，不访问外部站点。"""
from unittest.mock import patch

from peach import video_format, web_catalog, web_jav_discovery
from test_feeds_web import FeedWebFixture


class VideoFormatTests(FeedWebFixture):
    """列表先识别再分页，缺少证据的作品不误删。"""

    def test_release_markers(self):
        """独立文件标记有效，否定、普通单词和字幕标签不能充当 VR 证据。"""
        for title in ('ABC-123 [非VR]', 'ABC-123 NOT VR', 'ABC-123 AVR', 'ABC-123 非 VR版'):
            self.assertEqual(video_format.classify(releases=[title], labels=['中字']), 'unknown', title)
        for title in ('ABC-123.8KVR.mkv', 'ABC-123 【VR専用】', 'ABC-123 (VR180)'):
            self.assertEqual(video_format.classify(releases=[title]), 'vr', title)

    def test_catalog_formats_and_counts(self):
        """本地标签、番号、文件名都可识别。默认浏览保留未知，回收站不受影响。"""
        with self.contract.database.write_transaction() as con:
            for i, (code, name) in enumerate([('ABC-111', '【８Ｋ ＶＲ】标题'), ('SIVR-414', 'file'),
                                              ('ABC-113', '普通标题提到 VR'), ('ABC-114', 'file'),
                                              ('ABC-115', 'file [2D]'), ('ABC-116', 'file')], 1):
                con.execute("INSERT INTO asset(id,location,path,name,medium,code) VALUES(?,'local',?,?,'video',?)",
                            (i, str(i), name, code))
            con.execute("INSERT INTO asset_tag(asset_id,tag,source) VALUES(4,'VR専用','javdb:tag')")
            con.execute("INSERT INTO asset_tag(asset_id,tag,source) VALUES(6,'剧情','javdb:tag')")
        for mode, ids in [('exclude_vr', {3, 5, 6}), ('vr', {1, 2, 4}), ('flat', {5, 6}), ('unknown', {3}),
                          ('all', set(range(1, 7)))]:
            page = web_catalog.q_items(self.contract, {'video_format': mode})
            self.assertEqual({r['id'] for r in page['items']}, ids, mode)
            self.assertEqual(page['total'], len(ids))
            if mode == 'vr':
                self.assertTrue(all(r['video_format'] == 'vr' for r in page['items']))
        with self.contract.database.write_transaction() as con:
            con.execute("UPDATE asset SET disposal='trash' WHERE id=1")
        self.assertEqual(web_catalog.q_items(self.contract, {'state': 'trash', 'video_format': 'exclude_vr'})['total'], 1)

    def test_release_tags_before_pagination(self):
        """有来源标签或明确标题的 VR 都能选中，未知仍可见，统计基于筛后全集。"""
        with self.contract.database.write_transaction() as con:
            con.executemany("INSERT INTO feed_discovery(code,title,release_date,discovered_at) VALUES(?,?,'2025-01-01','2025-01-01')",
                            [('ABC-111', '【VR】示例'), ('ABC-112', '普通标题提到 VR'), ('ABC-113', '示例')])
        with patch.object(web_jav_discovery, '_cached_movie',
                          side_effect=lambda code, *_a, **_k: {'tags': [{'name': 'Virtual Reality'}]} if code == 'ABC-113' else {}):
            vr = web_jav_discovery.q_jav_releases(self.contract, {'video_format': 'vr', 'size': 1})
            self.assertEqual((vr['total'], len(vr['items'])), (2, 1))
            self.assertEqual(vr['candidate_total'], 3)
            regular = web_jav_discovery.q_jav_releases(self.contract, {'video_format': 'exclude_vr'})
            self.assertEqual([i['code'] for i in regular['items']], ['ABC-112'])
