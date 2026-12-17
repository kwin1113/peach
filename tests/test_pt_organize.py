"""以真实迁移库、隔离文件和 P06 入库流程验证 P08 公开接口。"""
import json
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


class OrganizationTests(unittest.TestCase):
    """只替换网络与本机配置来源，文件、会话和账本使用实际实现。"""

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
        self.worker = data.make_worker()
        self.worker.tick()
        data.clock = 5
        self.worker.tick()
        self.db = data.db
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

    def preview(self, strategy='hardlink', **extra):
        """以公开任务 ID 和当前映射发起预览，拒绝预览阶段创建文件。"""
        task = self.get('tasks/5')
        result = self.client.post('organization/preview', json=dict(
            task_id='5', mapping_id=task['mapping_id'], strategy=strategy, template_revision=1, **extra))
        self.assertEqual(result.status_code, 200, result.text)
        self.assertNotIn(str(self.data.base), result.text)
        return result.json()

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

    def revert(self, plan, key='revert-key-000001'):
        """通过公开撤回端点提交指定修订。"""
        result = self.client.post('organization/plans/' + plan['plan_id'] + '/revert',
                                  json=dict(expected_revision=plan['revision'], idempotency_key=key))
        self.assertEqual(result.status_code, 202, result.text)
        return result.json()
