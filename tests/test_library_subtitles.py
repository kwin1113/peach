"""只使用临时账本、硬链接与模拟字幕站，覆盖手动和后台两条路径。"""
from pathlib import Path
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import call, patch

from support.ledger import fresh_ledger
from peach.repository import LedgerDatabase


class SubtitleFlow(unittest.TestCase):
    def setUp(self):
        """模拟 NAS 中整理库与种源共享 inode，字幕站只返回当前影片。"""
        from peach import library_subtitles as lib
        self.lib = lib
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name).resolve()
        self.db = LedgerDatabase(fresh_ledger(root))
        self.state = SimpleNamespace(database=self.db, sync=None, ledger_background_ready=True,
                                     web_contract=SimpleNamespace(follow_state_root=root))
        folder = root / 'library'
        folder.mkdir()
        self.video = folder / 'ABC-123.mp4'
        self.video.write_bytes(b'movie')
        self.seed = root / 'seed.mp4'
        self.seed.hardlink_to(self.video)
        self.track = self.video.with_suffix('.zh.srt')
        with self.db.write_transaction() as c:
            c.execute(r"""INSERT INTO asset(id,location,path,medium,code,catalog_title)
                         VALUES(1,'local','L:\Library\ABC-123.mp4','video','ABC-123','demo')""")
        self.enterContext(patch.object(lib, '_roots', return_value=[(lib.PureWindowsPath(r'L:\Library'), folder)]))
        self.enterContext(patch.object(lib, '_embedded', return_value=False))
        with self.db.write_transaction() as db:
            db.execute('UPDATE asset SET duration=600 WHERE id=1')
        self.search = self.enterContext(patch.object(lib.subtitle_search, 'search', return_value={
            'results': [{'title': 'ABC-123', 'languages': ['zh-Hans','zh-Hant'], 'id': 'sample'}], 'more': False}))
        self.load = self.enterContext(patch.object(lib.subtitle_search, 'load_chinese',
            return_value='WEBVTT\n\n00:00:01.000 --> 00:00:03.250\n中文字幕\n'))
        self.flow = lib.LibrarySubtitles(self.state)

    def test_manual_search_save_and_protection(self):
        """只能下载本片候选，注册后可播放，不能覆盖自备字幕或破坏硬链接。"""
        result = self.flow.search(1)
        # 当前夹具的简繁内容相同，两份都要取回，重复版本只显示一次。
        self.assertEqual(result['attempted'], 2)
        self.assertEqual(len(result['choices']), 1)
        self.assertFalse(self.track.exists())
        self.assertEqual(self.flow.save(1, 'fake')['status'], 'expired')
        token = result['choices'][0]['token']
        self.assertEqual(self.flow.save(1, token)['status'], 'saved')
        self.assertIn('00:00:03,250', self.track.read_text())
        with self.db.read_connection() as c:
            self.assertEqual(c.execute("SELECT asset_id FROM asset_subtitle WHERE language LIKE 'zh%'").fetchone()[0], 1)
        self.track.write_text('my copy')
        self.assertEqual(self.flow.save(1, token)['status'], 'exists')
        self.assertEqual(self.track.read_text(), 'my copy')
        self.assertTrue(self.seed.samefile(self.video))
        self.assertEqual(self.seed.read_bytes(), b'movie')

    def test_auto_retry_and_restart(self):
        """默认不对外查询，空结果退避跨重启，用户仍能主动搜索。"""
        self.flow.tick()
        self.search.assert_not_called()
        self.flow.configure(True)
        self.search.return_value = {'results': [], 'more': False}
        self.flow.tick()
        self.lib.LibrarySubtitles(self.state).tick()
        self.assertEqual(self.search.call_count, 1)
        self.assertEqual(self.flow.info(1)['status'], 'missing')
        self.flow.search(1)
        self.assertEqual(self.search.call_count, 2)

    def test_auto_save(self):
        """真实的自动循环入口，简中优先且重复运行不再访问站点。"""
        self.flow.configure(True)
        self.flow.tick()
        self.flow.tick()
        self.assertTrue(self.track.exists())
        self.assertEqual(self.load.call_args_list, [call('sample', 0, 'ABC-123'), call('sample', 1, 'ABC-123')])
        self.search.assert_called_once()

    def test_skip_existing(self):
        """用户自备的繁中轨与内封中文字幕都优先。"""
        self.flow.configure(True)
        self.video.with_suffix('.cht.ass').write_text('manual')
        self.flow.tick()
        self.search.assert_not_called()
        self.video.with_suffix('.cht.ass').unlink()
        self.lib._embedded.return_value = True
        self.assertEqual(self.flow.search(1)['status'], 'exists')
        self.search.assert_not_called()

    def test_stale_target_and_invalid_text(self):
        """站点返回网页、无中文、空轴均不落盘，视频指向库外也拒绝。"""
        for bad in ['<html>', 'WEBVTT\n\n00:00:04.000 --> 00:00:01.000\n中文', 'WEBVTT\n\n00:00:01.000 --> 00:00:02.000\nEnglish']:
            self.load.return_value = bad
            result = self.flow.search(1)
            self.assertEqual(result['status'], 'invalid')
            self.assertFalse(result['choices'])
        self.video.unlink()
        self.video.symlink_to(self.seed)
        self.assertEqual(self.flow.search(1)['status'], 'unavailable')
        self.assertFalse(self.track.exists())

    def test_http_and_scheduler(self):
        """用真实路由验证搜索、保存、拒绝自传路径，以及后台时钟复用相同的开关。"""
        from fastapi import FastAPI, HTTPException
        from fastapi.testclient import TestClient
        from peach import routes_subtitles, pt_runtime
        app = FastAPI()
        app.include_router(routes_subtitles.router)
        app.dependency_overrides[routes_subtitles.require_auth] = lambda: {}
        app.state.v1_authenticator = lambda request: None
        app.state.v1_verify_config_source = lambda request: None
        app.state.library_subtitles = self.flow
        base = '/api/subtitles/library'
        with TestClient(app) as client:
            self.assertFalse(client.get(base).json()['enabled'])
            self.assertEqual(client.post(base + '/1/save', json={'token':'bad','path':'foreign'}).status_code, 422)
            found = client.post(base + '/1/search', json={}).json()
            token = found['choices'][0]['token']
            self.assertEqual(client.post(base + '/2/save', json={'token':token}).json()['status'], 'expired')
            self.assertEqual(client.post(base + '/1/save', json={'token':token}).json()['status'], 'saved')
            self.assertTrue(client.post(base, json={'enabled':True}).json()['enabled'])
            self.assertEqual(client.get(base+'?asset_id=1').json()['status'], 'saved')
            worker = SimpleNamespace(state=app.state, paused=lambda: False)
            pt_runtime.Workers.subtitle_tick(worker)
            self.assertEqual(self.load.call_count, 2)

            def denied(request):
                """模拟不可管理的会话。"""
                raise HTTPException(403)
            app.state.v1_authenticator = denied
            self.assertEqual(client.post(base + '/1/search', json={}).status_code, 403)

    def test_source_change_and_readonly(self):
        """候选发出后替换了影片或实例切换只读时，禁止提交。"""
        token = self.flow.search(1)['choices'][0]['token']
        self.load.reset_mock()
        self.state.sync = SimpleNamespace(read_only=True)
        self.assertEqual(self.flow.save(1, token)['status'], 'unavailable')
        self.state.sync = None
        self.video.unlink()
        self.video.write_bytes(b'new')
        self.assertEqual(self.flow.save(1, token)['status'], 'unavailable')
        self.load.assert_not_called()

    def test_failed_registration_rolls_back(self):
        """登记失败只移走本次写入，下一轮延迟重试。"""
        self.flow.configure(True)
        with patch.object(self.lib.subtitles, 'record', return_value=(0, 0)):
            self.flow.tick()
        self.assertEqual(self.flow.info(1)['status'], 'failed')
        self.assertFalse(self.track.exists())
        self.flow.tick()
        self.assertEqual(self.load.call_count, 2)

    def test_new_arrival_before_old_retries(self):
        """新片不能被到期老片挤掉，避免大库新入库后一直得不到字幕。"""
        self.flow.configure(True)
        self.search.return_value = {'results': [], 'more': False}
        self.flow.tick()
        with self.flow._jobs() as jobs:
            jobs.execute('UPDATE jobs SET due=0')
        self.video.with_name('ABC-321.mp4').write_bytes(b'next')
        with self.db.write_transaction() as c:
            c.execute(r"""INSERT INTO asset(id,location,path,medium,code,catalog_title)
                         VALUES(2,'local','L:\Library\ABC-321.mp4','video','ABC-321','demo')""")
        self.flow.tick()
        self.assertEqual(self.search.call_args.args[0], 'ABC-321')

    def test_auto_stops_before_download_when_disabled(self):
        """搜索进行中关闭自动开关，不能继续下载。"""
        self.flow.configure(True)
        def disable(*args):
            """在模拟站点返回匹配结果前关闭自动开关。"""
            self.flow.configure(False)
            return self.search.return_value
        self.search.side_effect = disable
        self.flow.tick()
        self.load.assert_not_called()

    def test_candidate_limit_and_restart(self):
        """旧配置默认六个，改变数量后重启仍然生效，切换自动开关保留数量。"""
        self.assertEqual(self.flow.info()['limit'], 6)
        self.flow.configure(True, 4)
        self.flow.configure(False)
        self.assertEqual(self.lib.LibrarySubtitles(self.state).info()['limit'], 4)
        for invalid in (0, 13, True, 2.5):
            with self.assertRaises(ValueError):
                self.flow.configure(True, invalid)

    def test_batch_rank_and_dedup(self):
        """跨批找满六份，较完整的后排候选胜出，重复、无效、失败的候选不影响其余。"""
        def serve(code, offset):
            """第一页只有两条匹配，第二页另有五条。"""
            matches = range(2) if offset == 0 else range(2, 7)
            return {'results': [{'id':str(i), 'title':'ABC-123', 'languages':['zh-Hans']} for i in matches],
                    'more': offset == 0}
        def download(sid, index, code):
            """合成字幕保留实际的时间轴结构。"""
            if sid == '1':
                raise self.lib.subtitle_search.SubtitleSearchError('errors.subtitleSearch.unreachable')
            if sid == '2':
                return 'bad'
            seconds = {'0':10, '3':10, '4':58, '5':22}[sid]
            return f'WEBVTT\n\n00:00:01.000 --> 00:00:{seconds:02d}.000\n中文{seconds}'
        self.search.side_effect = serve
        self.load.side_effect = download
        with self.db.write_transaction() as db:
            db.execute('UPDATE asset SET duration=60 WHERE id=1')
        reply = self.flow.run(1)
        self.assertEqual(self.load.call_count, 6)
        self.assertEqual(reply['attempted'], 6)
        self.assertEqual(len(reply['choices']), 3)
        best = reply['choices'][0]
        self.assertGreater(best['score'], reply['choices'][1]['score'])
        self.assertEqual(best['lines'], 1)
        self.assertTrue(best['recommended'])
        self.assertEqual(self.flow.run(1, best['token'])['status'], 'saved')
        self.assertIn('中文58', self.track.read_text())
        self.assertEqual(self.load.call_count, 6)

    def test_multiple_versions_and_reselection(self):
        """保存同片不同内容的字幕，自动推荐最完整的版本；手选不覆盖首份字幕。"""
        from peach.subtitle_memory import SubtitleMemory
        self.flow.configure(True, 6)
        self.load.side_effect = ['WEBVTT\n\n00:00:01.000 --> 00:00:22.000\n中文短版',
                                 'WEBVTT\n\n00:00:02.000 --> 00:09:50.000\n中文長版'] * 2
        self.flow.tick()
        self.assertIn('長版', self.video.with_suffix('.cht.srt').read_text())
        versions = sorted(self.video.parent.glob('*.srt'))
        self.assertEqual(len(versions), 2)
        other = next(path for path in versions if path != self.video.with_suffix('.cht.srt'))
        self.assertIn('短版', other.read_text())
        self.assertEqual(self.lib.subtitles.pair(other.name, [self.video.name])[0], self.video.name)
        reply = self.flow.run(1)
        self.assertEqual(reply['choices'][0]['recommended'], True)
        saved = self.flow.run(1, reply['choices'][1]['token'])
        self.assertEqual(saved['status'], 'saved')
        self.assertIn('長版', self.video.with_suffix('.cht.srt').read_text())
        self.assertEqual(sorted(self.video.parent.glob('*.srt')), versions)
        memory = SubtitleMemory(self.flow.root.parent / 'player-subtitles', 'item:1')
        self.assertEqual(memory.read()['selected'], 'sidecar:' + self.lib.subtitles.file_key(other.name))
        with self.db.read_connection() as db:
            self.assertEqual(db.execute('SELECT count(*) FROM asset_subtitle WHERE asset_id=1').fetchone()[0], 2)

    def test_recommendation_survives_restart_and_limit_api(self):
        """推荐记录持久化，不保留外站票据或远端文件名。"""
        from fastapi import FastAPI
        from fastapi.testclient import TestClient
        from peach import routes_subtitles
        app = FastAPI()
        app.include_router(routes_subtitles.router)
        app.dependency_overrides[routes_subtitles.require_auth] = lambda: {}
        app.state.v1_authenticator = lambda request: None
        app.state.v1_verify_config_source = lambda request: None
        app.state.library_subtitles = self.flow
        base = '/api/subtitles/library'
        with TestClient(app) as client:
            self.assertEqual(client.post(base, json={'enabled': True,'limit': 13}).status_code, 422)
            self.assertEqual(client.post(base, json={'enabled': True,'limit': 1}).json()['limit'], 1)
            self.flow.tick()
            self.load.assert_called_once()
            app.state.library_subtitles = self.lib.LibrarySubtitles(self.state)
            versions = client.get(base+'?asset_id=1').json()['versions']
            self.assertEqual(len(versions), 1)
            self.assertTrue(versions[0]['recommended'])
            self.assertNotIn('token', versions[0])
            self.assertNotIn('title', versions[0])

    def test_late_cue_and_unknown_duration(self):
        """片长未知不伪造覆盖率，严重越界的字幕不能成为推荐。"""
        data = self.lib._srt(self.load.return_value)
        self.assertIsNone(self.lib.subtitle_ranking.assess(data, None, 'zh-Hans')['coverage'])
        late = self.lib._srt('WEBVTT\n\n00:50:00.000 --> 00:50:01.000\n中文')
        self.assertIsNone(self.lib.subtitle_ranking.assess(late, 60, 'zh-Hans'))

    def test_emby_traditional_language_suffix(self):
        """Emby 4.7 按后缀区分简繁，不能把繁体轨标成通用 zh。"""
        self.flow.configure(True)
        self.load.side_effect = ['WEBVTT\n\n00:00:01.000 --> 00:09:55.000\n中文简体',
                                 'WEBVTT\n\n00:00:02.000 --> 00:09:50.000\n中文繁體']
        self.flow.tick()
        extra = self.video.with_suffix('.SC02.cht.srt')
        self.assertTrue(extra.exists())
        self.assertEqual(self.lib.subtitles.language_of(extra.name), 'zh-Hant')
        with self.db.read_connection() as db:
            self.assertEqual(db.execute("SELECT count(*) FROM asset_subtitle WHERE language='zh-Hant'").fetchone()[0], 1)
