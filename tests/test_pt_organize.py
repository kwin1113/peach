"""以真实迁移库、隔离文件和 P06 入库流程验证 P08 公开接口。"""
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
import threading
from types import SimpleNamespace
import unittest
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

import test_pt_reconciler
from peach import routes_v1_organize, routes_v1_tasks, web_v1_common
from peach.pt_types import V1Error
from peach.segments import SessionPlans
from peach.task_runs import TaskRunStore


class OrganizationFixture(unittest.TestCase):
    """只替换网络与本机配置来源，文件、会话和账本使用实际实现。"""

    names = None
    automatic = False

    def setUp(self):
        """准备两卷、配套字幕与已完成的两轮做种观测。"""
        data = test_pt_reconciler.StagingTests()
        data.setUp()
        self.addCleanup(data.doCleanups)
        self.data = data
        self.source = data.root / 'Pack'
        self.library = data.base / 'library'
        self.library.mkdir()
        self.enterContext(patch('peach.settings_file.active', return_value=data.config))
        self.worker = data.make_worker(self.names)
        if self.automatic:
            # 在首次观测前建立空下载器预授权的映射；未完成两轮核验前不能建链。
            with data.db.write_transaction() as conn:
                proof = dict(generation=1, auto_hardlink=True, checks=[
                    dict(name='hardlink', state='ok'),
                    dict(name='ownership', state='unknown', reason='SAMPLE_REQUIRED')])
                conn.execute("UPDATE pt_path_mapping SET mode='hardlink',probe_result_json=? WHERE id=1",
                             (json.dumps(proof),))
                conn.execute("UPDATE pt_download_intent SET strategy='hardlink'")
        self.worker.tick()
        data.clock = 5
        self.worker.tick()
        self.db = data.db
        if not self.automatic:
            self.mapping('hardlink')
        self.app = FastAPI()
        self.app.include_router(routes_v1_tasks.router)
        self.app.include_router(routes_v1_organize.router)
        self.state = self.app.state
        self.state.database = self.db
        self.state.web_contract = SimpleNamespace(task_runs=TaskRunStore(self.db))
        self.state.v1_authenticator = lambda request: None
        self.state.sync = SimpleNamespace(read_only=False)
        self.state.mount_reachability = data.monitor
        self.state.hls_session_plans = SessionPlans()
        self.state.pt = SimpleNamespace(
            adapters=SimpleNamespace(client=lambda *a, **kw: data.remote), reconciler=self.worker,
            paused=lambda: self.state.sync.read_only, organize=threading.Event(), collect=threading.Event())

        @self.app.exception_handler(V1Error)
        async def error(request, exc):
            """沿用统一 v1 错误信封。"""
            return web_v1_common.v1_error_response(request, exc.reason, status=exc.status_code)
        self.client = TestClient(self.app, base_url='http://testserver/api/v1/')
        self.addCleanup(self.client.close)

    def mapping(self, mode):
        """模拟已通过该目标卷写验证的配置。旧 T3 任务继续绑定原版本。"""
        checks = [dict(name=name, state='ok') for name in ('hardlink', 'ownership', 'write')]
        with self.db.write_transaction() as conn:
            conn.execute("INSERT INTO pt_path_mapping(downloader_id,version,remote_root,source_root_id,"
                         "library_root_id,mode,probe_result_json,created_at,updated_at) "
                         "SELECT downloader_id,version+1,remote_root,source_root_id,library_root_id,?,?,"
                         "created_at,updated_at FROM pt_path_mapping ORDER BY version DESC LIMIT 1",
                         (mode, json.dumps(dict(checks=checks, generation=1))))

    def get(self, url):
        """从公开接口读取业务结果，普通权限不应泄露本机目录。"""
        result = self.client.get(url)
        self.assertEqual(result.status_code, 200, result.text)
        self.assertIn('request_id', result.json())
        self.assertNotIn(str(self.data.base), result.text)
        return result.json()

    def preview(self, strategy='hardlink', **extra):
        """以公开任务 ID 和当前映射发起预览，拒绝预览阶段创建文件。"""
        task = self.get('tasks/5')
        result = self.client.post('organization/preview', json=dict(
            task_id='5', mapping_id=task['mapping_id'], strategy=strategy, template_revision=1, **extra))
        self.assertEqual(result.status_code, 200, result.text)
        self.assertNotIn(str(self.data.base), result.text)
        return result.json()

    def submit(self, draft, key='apply-request-key-01', status=202):
        """操作受理后由后台唤醒，校验重放不生成第二个回执。"""
        body = dict(plan_id=draft['plan_id'], confirmation_id=draft['confirmation_id'],
                    expected_revision=draft['revision'], idempotency_key=key)
        response = self.client.post('organization/apply', json=body)
        self.assertEqual(response.status_code, status, response.text)
        return response.json()

    def run_worker(self):
        """重启后和正常派发均从持久回执读取未完成的项目。"""
        from peach import pt_organize
        pt_organize.recover(self.state)

    def revert(self, plan, key='revert-key-000001'):
        """通过公开撤回端点提交指定修订。"""
        result = self.client.post('organization/plans/' + plan['plan_id'] + '/revert',
                                  json=dict(expected_revision=plan['revision'], idempotency_key=key))
        self.assertEqual(result.status_code, 202, result.text)
        return result.json()


class ChineseLinkTests(OrganizationFixture):
    """单文件中字后缀不应被解释成第三卷。"""

    names = ['ABC-123-C.mp4']
    automatic = True

    def test_single_link(self):
        """只创建硬链接，原件仍在原位。"""
        self.run_worker()
        self.assertTrue((self.data.root / self.names[0]).samefile(self.library / 'ABC-123/ABC-123.mp4'))


class QualityLinkTests(OrganizationFixture):
    """分辨率尾缀前的分卷号在登记和硬链接时应保持一致。"""

    names = ['ABC00123_2_8K.mp4', 'ABC00123_1_8K.mp4', 'ABC00123_3_8K.mp4']
    automatic = True

    def test_ordered_links(self):
        """卷号来自文件名，不按下载器返回顺序命名。"""
        self.run_worker()
        for number in (1, 2, 3):
            source = self.data.root / f'ABC00123_{number}_8K.mp4'
            self.assertTrue(source.samefile(self.library / f'ABC-123/ABC-123.CD{number}.mp4'))


class AutomaticLinkTests(OrganizationFixture):
    """从下载器已完成快照到媒体库可见目录，使用真实文件系统。"""

    automatic = True

    def test_auto_link_once_and_respect_revert(self):
        """原地登记后无需手工预览，多次唤醒也只整理一次，用户撤回后不再自动建立。"""
        self.assertEqual(len(self.data.callbacks), 2)
        self.run_worker()
        self.run_worker()
        plans = self.get('organization/plans?task_id=5')['items']
        self.assertEqual([p['organization_state'] for p in plans], ['registered'])
        for part in ('CD1.mp4', 'CD2.mp4', 'CD1.chs.srt'):
            original = self.source / ('ABC-123-' + part)
            link = self.library / 'ABC-123' / ('ABC-123.' + part)
            self.assertTrue(original.samefile(link))
            self.assertEqual(original.stat().st_nlink, 2)
        self.assertEqual(self.get('tasks/5')['asset_ids'], self.data.callbacks)
        self.revert(plans[0])
        self.run_worker()
        self.run_worker()
        self.assertFalse((self.library / 'ABC-123/ABC-123.CD1.mp4').exists())
        self.assertEqual((self.source / 'ABC-123-CD1.mp4').read_bytes(), b'file')

    def test_existing_manual_preview_wins_over_background(self):
        """操作员已经进入预览时，后台不能抢占计划或跳过人工确认。"""
        draft = self.preview()
        self.run_worker()
        self.assertEqual(self.get('organization/plans/' + draft['plan_id'])['organization_state'], 'planned')
        self.assertFalse(list(self.library.iterdir()))

    def test_new_mapping_does_not_reassign_accepted_downloads(self):
        """切换新版本后，旧任务只保留原地登记，不能按新目录静默整理。"""
        self.mapping('hardlink')
        self.run_worker()
        self.assertFalse(self.get('organization/plans?task_id=5')['items'])
        self.assertEqual(self.get('tasks/5')['asset_ids'], self.data.callbacks)

    def test_no_copy_if_hardlink_denied(self):
        """模拟 NAS 拒绝建链，原件与原地播放路径均应保留。"""
        with patch('os.link', side_effect=PermissionError(1, 'denied')):
            self.run_worker()
        self.run_worker()
        self.assertEqual(self.get('tasks/5')['organization_state'], 'failed')
        self.assertFalse((self.library / 'ABC-123/ABC-123.CD1.mp4').exists())
        self.assertEqual((self.source / 'ABC-123-CD1.mp4').read_bytes(), b'file')

    def test_pending_sample_never_authorizes_another_owner(self):
        """真实下载文件的属主不匹配时，临时探测成功也不得发布。"""
        with patch('os.geteuid', return_value=os.geteuid() + 1):
            self.run_worker()
        self.assertFalse(list(self.library.rglob('*.mp4')))
        self.assertEqual(self.get('tasks/5')['organization_state'], 'failed')


class OrganizationTests(OrganizationFixture):
    """分卷与双路径的公开行为。"""

    def test_task_file_indices(self):
        """任务暴露最新可用映射；客户端文件索引与种子索引可以不同。"""
        with self.db.write_transaction() as conn:
            conn.execute("""UPDATE pt_download_intent SET budget_json=json_set(budget_json,
                            '$.remote_indices."2"', 19)""")
        task = self.get('tasks/5')
        self.assertEqual(task['mapping_id'], '2')
        self.assertEqual(task['mapping_mode'], 'hardlink')
        self.assertEqual(task['files'][2]['remote_index'], 19)
        self.assertEqual([f['kind'] for f in task['files']], ['video', 'video', 'subtitle', 'other', 'other'])

    def test_preview_and_history(self):
        """只规划正片及其字幕，样片不入库。历史不得带一次性票据。"""
        draft = self.preview()
        self.assertTrue(draft['confirmation_id'])
        self.assertEqual(draft['organization_state'], 'planned')
        self.assertEqual({item['target_rel_path'] for item in draft['items']}, {
            'ABC-123/ABC-123.CD1.mp4', 'ABC-123/ABC-123.CD2.mp4', 'ABC-123/ABC-123.CD1.chs.srt'})
        self.assertEqual(list(self.library.iterdir()), [])
        page = self.get('organization/plans?task_id=5&organization_state=planned')
        self.assertEqual(page['items'][0]['plan_id'], draft['plan_id'])
        detail = self.get('organization/plans/' + draft['plan_id'])
        self.assertEqual(detail['items'], draft['items'])
        self.assertNotIn('confirmation_id', detail)

    def test_hardlink_commit_and_replay(self):
        """核实硬链接、分卷、字幕和播放会话。操作完成后同键只重放回执。"""
        movie = self.data.callbacks[0]
        self.state.hls_session_plans.put('test', movie, ('old',))
        draft = self.preview()
        first = self.submit(draft)
        self.assertTrue(self.state.pt.organize.is_set())
        op = 'operations/' + first['operation_id']
        self.assertEqual(self.get(op)['state'], 'pending')
        self.run_worker()
        result = self.get(op)
        self.assertEqual(result['state'], 'succeeded', result)
        self.assertEqual(self.submit(draft)['operation_id'], first['operation_id'])
        self.assertEqual(self.submit(draft, key='another-key-123456', status=409)['error']['code'],
                         'REVISION_CONFLICT')
        self.assertIsNone(self.state.hls_session_plans.get('test', movie))
        for src in ('CD1.mp4', 'CD2.mp4', 'CD1.chs.srt'):
            source = self.source / ('ABC-123-' + src)
            dest = self.library / 'ABC-123' / ('ABC-123.' + src)
            self.assertTrue(source.samefile(dest))
            self.assertEqual(dest.stat().st_nlink, 2)
        task = self.get('tasks/5')
        self.assertEqual(task['asset_ids'], self.data.callbacks)
        self.assertEqual(task['organization_state'], 'registered')
        path = self.get(f'assets/{movie}/lineage')['paths'][0]
        self.assertEqual(path['library_rel_path'], 'ABC-123/ABC-123.CD1.mp4')
        self.assertTrue(path['created_here'])

    def test_expired_preview_releases_scan_path(self):
        """没有受理回执的旧预览到期后，扫描无需等待下一次用户预览。"""
        from peach import pt_protection
        draft = self.preview()
        with self.db.write_transaction() as conn:
            conn.execute("""UPDATE pt_organization_plan SET items_json=json_set(
                            items_json,'$.expires_at','2020-01-01T00:00:00Z')""")
        self.run_worker()
        with self.db.write_transaction() as conn:
            self.assertFalse(pt_protection.reserved_paths(conn))
        self.assertEqual(self.get('organization/plans/' + draft['plan_id'])['organization_state'], 'failed')

    def test_revert_plan_before_selective_subtitles(self):
        """升级前全选计划没有未选字幕列表，重启后必须仍能核验原件并安全回切。"""
        draft = self.preview()
        self.submit(draft)
        self.run_worker()
        with self.db.write_transaction() as conn:
            conn.execute("UPDATE pt_organization_plan SET items_json=json_remove(items_json,'$.omitted')")
        op = self.revert(self.get('organization/plans/' + draft['plan_id']))
        self.run_worker()
        self.assertEqual(self.get('operations/' + op['operation_id'])['state'], 'succeeded')
        self.assertEqual(self.get('operations/' + op['operation_id'])['progress'], 1)
        self.assertTrue((self.source / 'ABC-123-CD1.mp4').is_file())
        self.assertFalse((self.library / 'ABC-123/ABC-123.CD1.mp4').exists())

    def test_copy_is_independent(self):
        """复制保留源时间与字节，使用不同 inode；临时文件收净。"""
        self.mapping('copy')
        draft = self.preview('copy')
        self.assertEqual(draft['required_bytes'], 12)
        response = self.submit(draft)
        self.run_worker()
        self.assertEqual(self.get('operations/' + response['operation_id'])['state'], 'succeeded')
        target = self.library / 'ABC-123/ABC-123.CD1.mp4'
        original = self.source / 'ABC-123-CD1.mp4'
        self.assertFalse(target.samefile(original))
        self.assertEqual(target.stat().st_mtime_ns, original.stat().st_mtime_ns)
        self.assertEqual(target.read_bytes(), original.read_bytes())
        self.assertEqual(list(target.parent.glob('*.tmp')), [])

    def test_conflict_and_replaced_ticket(self):
        """预览后插入同名文件不能覆盖；重新预览会使旧预览失效。"""
        self.preview()
        first = self.preview()
        second = self.preview()
        self.submit(first, status=409)
        self.submit(second)
        destination = self.library / 'ABC-123/ABC-123.CD1.mp4'
        destination.parent.mkdir()
        destination.write_bytes(b'user')
        self.run_worker()
        self.assertEqual(self.get('organization/plans/' + second['plan_id'])['organization_state'], 'conflict')
        blocked = self.preview()
        self.assertTrue(blocked['conflicts'])
        self.assertFalse(blocked['confirmation_id'])
        self.assertEqual(destination.read_bytes(), b'user')
        self.assertFalse(self.get(f'assets/{self.data.callbacks[0]}/lineage')['paths'][0]['library_root'])

    def test_revert_retains_external_entries(self):
        """撤回先回切整组分卷与字幕，再移除本计划创建的名字。已有同 inode 链接保留。"""
        existing = self.library / 'ABC-123/ABC-123.CD2.mp4'
        existing.parent.mkdir()
        existing.hardlink_to(self.source / 'ABC-123-CD2.mp4')
        draft = self.preview()
        self.submit(draft)
        self.run_worker()
        url = 'organization/plans/' + draft['plan_id']
        current = self.get(url)
        self.assertTrue(current['revertible'])
        result = self.revert(current)
        self.run_worker()
        self.assertEqual(self.get('operations/' + result['operation_id'])['state'], 'succeeded')
        self.assertEqual(self.get(url)['organization_state'], 'reverted')
        self.assertEqual(list(existing.parent.iterdir()), [existing])
        self.assertEqual(len(list(self.source.iterdir())), 5)
        self.assertEqual(self.get('tasks/5')['asset_ids'], self.data.callbacks)
        for asset in self.data.callbacks:
            lineage = self.get(f'assets/{asset}/lineage')
            self.assertTrue(lineage['playable'])
            self.assertFalse(lineage['paths'][0]['library_root'])
        self.assertEqual(self.revert(current)['operation_id'], result['operation_id'])

    def test_selected_subtitles_and_index(self):
        """原地模式不生成库文件；只选择分卷时不写字幕，撤回仍能恢复原关联。"""
        draft = self.preview('index_in_place')
        op = self.submit(draft)
        self.run_worker()
        self.assertEqual(self.get('operations/' + op['operation_id'])['state'], 'succeeded')
        self.assertEqual(list(self.library.iterdir()), [])
        choice = self.preview(selected_files=[0, 1])
        self.assertEqual([i['kind'] for i in choice['items']], ['video', 'video'])
        self.submit(choice, key='second-request-key-02')
        self.run_worker()
        self.assertEqual(list(self.library.rglob('*.srt')), [])
        self.revert(self.get('organization/plans/' + choice['plan_id']))
        self.run_worker()
        self.assertEqual(len(self.preview()['items']), 3)

    def test_power_loss_after_link_before_checkpoint(self):
        """系统刚创建目录项即断电，恢复只能补登记，撤回保留来源未能确认的项。"""
        draft = self.preview()
        result = self.submit(draft)
        link = os.link

        def power_loss(*args, **kwargs):
            """真实 link 成功后模拟进程退出。"""
            link(*args, **kwargs)
            raise SystemExit

        with patch('os.link', power_loss), self.assertRaises(SystemExit):
            self.run_worker()
        self.assertFalse(self.get('tasks/5')['allowed_actions'])
        self.run_worker()
        self.assertEqual(self.get('operations/' + result['operation_id'])['state'], 'succeeded')
        plan = self.get('organization/plans/' + draft['plan_id'])
        self.assertFalse(plan['items'][0]['created_here'])
        self.revert(plan)
        self.run_worker()
        self.assertEqual([p.name for p in (self.library / 'ABC-123').iterdir()], ['ABC-123.CD1.mp4'])

    def test_revert_interruption_and_source_loss(self):
        """回切前若丢失原件，所有副本保留；清理后重启只能继续撤回。"""
        draft = self.preview()
        self.submit(draft)
        self.run_worker()
        url = 'organization/plans/' + draft['plan_id']
        part = self.source / 'ABC-123-CD1.mp4'
        away = self.source / 'outside'
        part.rename(away)
        result = self.revert(self.get(url))
        self.run_worker()
        self.assertEqual(self.get('operations/' + result['operation_id'])['state'], 'failed')
        self.assertEqual(len(list(self.library.rglob('*.mp4'))), 2)
        away.rename(part)
        result = self.revert(self.get(url), key='revert-after-recover')
        unlink = os.unlink

        def power_loss(name, **kwargs):
            """摘除一个已登记的派生项后模拟断电。"""
            unlink(name, **kwargs)
            if str(name).endswith('.mp4'):
                raise SystemExit

        with patch('os.unlink', power_loss), self.assertRaises(SystemExit):
            self.run_worker()
        self.assertEqual(self.get(url)['revert_phase'], 'cleanup')
        self.assertEqual(len(list(self.library.rglob('*.mp4'))), 1)
        self.run_worker()
        self.assertEqual(self.get('operations/' + result['operation_id'])['state'], 'succeeded')
        self.assertEqual(len(list(self.library.rglob('*.mp4'))), 0)
        self.assertTrue(part.exists())

    def test_cross_device_and_read_only(self):
        """Linux 两个真实 tmpfs 上执行跨盘建链，随后手动选独立复制。"""
        from dataclasses import replace
        mount = Path('/dev/shm')
        if not mount.is_dir() or not os.access(mount, os.W_OK) or mount.stat().st_dev == self.source.stat().st_dev:
            self.skipTest('need a second writable volume')
        other = Path(self.enterContext(TemporaryDirectory(dir=mount)))
        config = replace(self.data.config, mounts={'local': (str(other),)})
        with patch('peach.settings_file.active', return_value=config):
            result = self.submit(self.preview())
            self.run_worker()
            self.assertEqual(self.get('operations/' + result['operation_id'])['reason'], 'LINK_UNAVAILABLE')
            self.assertEqual(list(other.rglob('*.mp4')), [])
            self.mapping('copy')
            draft = self.preview('copy')
            if os.geteuid():
                other.chmod(0o555)
                try:
                    result = self.submit(draft, key='readonly-copy-key')
                    self.run_worker()
                    self.assertEqual(self.get('operations/' + result['operation_id'])['state'], 'failed')
                    self.assertFalse(list(other.rglob('*.mp4')))
                finally:
                    other.chmod(0o755)
                draft = self.preview('copy')
            result = self.submit(draft, key='success-copy-key')
            self.run_worker()
            self.assertEqual(self.get('operations/' + result['operation_id'])['state'], 'succeeded')
            self.assertEqual(len(list(other.rglob('*.mp4'))), 2)


    def test_optional_subtitle_keeps_pending_checkpoint(self):
        """字幕写入失败不回滚可播放分卷。操作明确报告部分完成，撤回不丢旧字幕。"""
        import errno
        link = os.link

        def denied(source, target, **kwargs):
            """只针对字幕模拟目录权限拒绝。"""
            if target.endswith('.srt'):
                raise OSError(errno.EACCES, 'denied')
            link(source, target, **kwargs)

        draft = self.preview()
        result = self.submit(draft)
        with patch('os.link', denied):
            self.run_worker()
        operation = self.get('operations/' + result['operation_id'])
        self.assertEqual(operation['state'], 'partial')
        plan = self.get('organization/plans/' + draft['plan_id'])
        self.assertEqual(plan['organization_state'], 'registered')
        self.assertEqual(plan['items'][2]['state'], 'pending')
        self.assertEqual(len(list(self.library.rglob('*.mp4'))), 2)
        self.revert(plan)
        self.run_worker()
        self.assertEqual(len(self.preview()['items']), 3)


    def test_playback_search_and_stopped_source(self):
        """新名立即可搜，字幕不重复；用户在停止做种后自行移除原件不影响库内硬链接。"""
        from peach import web_catalog, web_subtitle_tracks
        from peach.media import FilesystemBackend, MediaEngine
        from peach.repository import LedgerRepository
        from peach.web_state import WebContract
        movie = self.data.callbacks[0]
        web = WebContract(self.db.db_path, self.data.base)
        self.addCleanup(web.stop_background_jobs)
        self.state.media_engine = MediaEngine(LedgerRepository(self.db),
                                              FilesystemBackend([self.library], self.data.base))
        self.submit(self.preview())
        self.run_worker()
        self.assertTrue(web.has_fts())
        self.assertEqual(web_catalog.q_items(web, {'q': 'ABC-123.CD1.mp4'})['total'], 1)
        tracks = web_subtitle_tracks.subtitle_tracks(self.state, movie)
        self.assertEqual([t['name'] for t in tracks], ['ABC-123.CD1.chs.srt'])
        self.assertFalse(tracks[0]['note_code'])
        self.assertFalse(self.preview()['confirmation_id'])
        from dataclasses import replace
        self.data.remote.snapshot = replace(self.data.snapshot, seeding_state='stopped')
        self.worker.tick(force=True)
        (self.source / 'ABC-123-CD1.mp4').unlink()
        self.worker.tick(force=True)
        self.assertEqual(self.state.media_engine.file_for(movie).read_bytes(), b'file')
        self.assertTrue(self.get(f'assets/{movie}/lineage')['playable'])


    def test_copy_publish_fallback_and_budget(self):
        """按卷扣除其他任务的在途量，文件系统拒绝独占改名时以同目录建链发布。"""
        from peach.pt_capacity import BUDGETER
        self.mapping('copy')
        BUDGETER.occupy('other-plan', self.library, 2**63 - 1)
        try:
            draft = self.preview('copy')
            self.assertFalse(draft['confirmation_id'])
            self.assertEqual(draft['conflicts'][0]['reason'], 'INSUFFICIENT_SPACE')
        finally:
            BUDGETER.release('other-plan')
        draft = self.preview('copy')
        self.submit(draft)
        import ctypes
        import errno

        def unsupported(*args):
            """模拟 NAS 挂载驱动对独占发布返回 EOPNOTSUPP。"""
            ctypes.set_errno(errno.EOPNOTSUPP)
            return -1

        libc = SimpleNamespace(renameat2=unsupported, renameatx_np=unsupported)
        with patch('ctypes.CDLL', return_value=libc):
            self.run_worker()
        self.assertEqual(self.get('tasks/5')['organization_state'], 'registered')
        self.assertEqual(len(list(self.library.rglob('*.mp4'))), 2)
        self.assertEqual(list(self.library.rglob('*.tmp')), [])

    def test_replaced_symlink_never_writes_outside_root(self):
        """预览后目录换成符号链接，原件和越界目录都不得改写。"""
        draft = self.preview()
        outside = self.data.base / 'outside'
        outside.mkdir()
        (self.library / 'ABC-123').symlink_to(outside, target_is_directory=True)
        operation = self.submit(draft)
        self.run_worker()
        self.assertEqual(self.get('operations/' + operation['operation_id'])['state'], 'failed')
        self.assertEqual(list(outside.iterdir()), [])


class SidecarTests(OrganizationFixture):
    """真实单片清单与本地元数据读取。"""

    names = ['Pack/ABC-123.mp4', 'Pack/movie.nfo', 'Pack/poster.jpg']

    def test_independent_artwork(self):
        """硬链接仅用于媒体和字幕，旁车始终独立且能被原生读取。"""
        from peach.library_nfo import SidecarIndex, directory_files
        draft = self.preview()
        self.assertEqual(draft['required_bytes'], 8)
        self.submit(draft)
        self.run_worker()
        folder = self.library / 'ABC-123'
        nfo, posters = SidecarIndex(directory_files(folder)).for_video(folder / 'ABC-123.mp4')
        self.assertEqual(nfo.name, 'movie.nfo')
        self.assertEqual(posters[0].name, 'poster.jpg')
        for item in (nfo, *posters):
            self.assertFalse(item.samefile(self.source / item.name))
        self.revert(self.get('organization/plans/' + draft['plan_id']))
        self.run_worker()
        self.assertEqual(list(folder.iterdir()), [])

    def test_scan_cannot_claim_after_reservation(self):
        """扫描已经列过目录、尚未提交时新增预览，扫描写入前须重查路径占用。"""
        from peach import pt_protection, pt_staging, scan
        pt_protection.configure(self.db.db_path, pt_staging.REGISTRY.source_root)
        self.addCleanup(pt_protection.reset)
        target = self.library / 'ABC-123/ABC-123.mp4'
        target.parent.mkdir()
        target.hardlink_to(self.source / 'ABC-123.mp4')
        plans = []

        def reserve(_count, _size):
            """模拟另一会话在文件枚举和扫描登记之间抢先获得授权。"""
            if not plans:
                plans.append(self.preview())

        result = scan.scan_location(self.db.db_path, 'local', r'L:\Library',
                                    declared_roots=self.data.config.locations, mounts=self.data.config.mounts,
                                    progress=reserve, windows=False, report=lambda _: None)
        self.assertEqual(len(plans), 1)
        self.assertFalse(result.new_ids)
        op = self.submit(plans[0])
        self.run_worker()
        self.assertEqual(self.get('operations/' + op['operation_id'])['state'], 'succeeded')
