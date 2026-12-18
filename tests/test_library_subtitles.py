"""只使用临时账本、硬链接与模拟字幕站，覆盖手动和后台两条路径。"""
from pathlib import Path
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import patch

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
        self.search = self.enterContext(patch.object(lib.subtitle_search, 'search', return_value={
            'results': [{'title': 'ABC-123', 'languages': ['zh-Hans','zh-Hant'], 'id': 'sample'}], 'more': False}))
        self.load = self.enterContext(patch.object(lib.subtitle_search, 'load_chinese',
            return_value='WEBVTT\n\n00:00:01.000 --> 00:00:03.250\n中文字幕\n'))
        self.flow = lib.LibrarySubtitles(self.state)

    def test_manual_search_save_and_protection(self):
        """只能下载本片候选，注册后可播放，不能覆盖自备字幕或破坏硬链接。"""
        result = self.flow.search(1)
        self.assertEqual(len(result['choices']), 2)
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
        self.load.assert_called_once_with('sample', 0, 'ABC-123')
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
            token = self.flow.search(1)['choices'][0]['token']
            self.assertEqual(self.flow.save(1, token)['status'], 'invalid')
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
            self.load.assert_called_once()

            def denied(request):
                """模拟不可管理的会话。"""
                raise HTTPException(403)
            app.state.v1_authenticator = denied
            self.assertEqual(client.post(base + '/1/search', json={}).status_code, 403)

    def test_source_change_and_readonly(self):
        """候选发出后替换了影片或实例切换只读时，禁止提交。"""
        token = self.flow.search(1)['choices'][0]['token']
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
        self.load.assert_called_once()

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
