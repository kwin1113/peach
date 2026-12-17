"""存量接管端到端回归。临时挂载和真实迁移账本，网络只使用协议夹具。"""
from dataclasses import replace
from threading import Event
from types import SimpleNamespace
import unittest

from fastapi import FastAPI
from fastapi.testclient import TestClient

import test_pt_reconciler
from peach import routes_v1_imports, routes_v1_tasks, web_v1_common
from peach.pt_clients import FileEntry, TorrentSnapshot
from peach.pt_clients.base import ProbeReport
from peach.pt_reconciler import Reconciler
from peach.pt_types import DownloadState, SeedingState, V1Error
from peach.task_runs import TaskRunStore


class ImportsTests(unittest.TestCase):
    """从 C 级 HTTP、任务读视图和下载器边界核对授权与实际影响。"""

    def setUp(self):
        """迁移账本仅含一个下载器和映射，两个本地文件均未由 Peach 下发。"""
        data = test_pt_reconciler.StagingTests()
        data.setUp()
        self.addCleanup(data.doCleanups)
        data.refresh()
        self.db, self.root = data.db, data.root
        self.clock = 0
        self.items = {}
        self.calls = []
        for i, letter in enumerate('ab'):
            name = f'ABC-{123+i}.mp4'
            (self.root / name).write_bytes(b'file')
            self.items[letter*40] = TorrentSnapshot(
                letter*40, 1, DownloadState.COMPLETED, SeedingState.SEEDING, test_pt_reconciler.STAMP,
                added_at=test_pt_reconciler.STAMP, save_root='/data', files=(FileEntry(7, name, 4, 4, True),))
        self.remote = SimpleNamespace(
            probe=lambda: ProbeReport(True, '4.6', '2.9.3'), list_torrents=self.list_torrents,
            inspect=self.items.get, control=lambda *args: self.calls.append(args))
        self.restart()

    def list_torrents(self, hashes=None):
        """列表不包含明细，网络读取时不得持有账本写锁。"""
        self.assertFalse(self.db.write_lock.locked())
        return [replace(row, files=()) for key, row in self.items.items() if hashes is None or key in hashes]

    def restart(self):
        """模拟服务重启，保留持久状态，丢弃未受理的内存会话。"""
        app = FastAPI()
        app.include_router(routes_v1_imports.router)
        app.include_router(routes_v1_tasks.router)
        self.state = app.state
        self.state.database = self.db
        self.state.web_contract = SimpleNamespace(task_runs=TaskRunStore(self.db))
        self.state.pt = SimpleNamespace(
            reconciler=Reconciler(self.db, lambda _: self.remote, clock=lambda: self.clock),
            adapters=SimpleNamespace(client=lambda *a, **kw: self.remote), imports=Event(),
            paused=lambda: self.state.sync.read_only)
        self.state.sync = SimpleNamespace(read_only=False)
        self.state.v1_authenticator = lambda request: None
        self.state.v1_verify_config_source = lambda request: None

        @app.exception_handler(V1Error)
        async def error(request, exc):
            """沿用服务统一错误映射。"""
            return web_v1_common.v1_error_response(request, exc.reason, status=exc.status_code)

        self.client = TestClient(app, base_url='http://testserver/api/v1/')
        self.addCleanup(self.client.close)

    def post(self, url, body, status=200):
        """统一检查状态和成功追踪号。"""
        response = self.client.post(url, json=body)
        self.assertEqual(response.status_code, status, response.text)
        if status < 400:
            self.assertTrue(response.json()['request_id'])
        return response.json()

    def preview(self, query='', status=200):
        """明确选择下载器和映射，禁止传入任意路径。"""
        return self.post('imports/preview'+query, dict(downloader_id='1', mapping_ids=['1']), status)

    def test_preview_is_scoped_read_only_snapshot(self):
        """跨页不重复请求远端，纯 v2 不当成 v1，逐页重新验证 C 权限。"""
        self.items['b'*40] = replace(self.items['b'*40], hash_version=2, infohash_v2='b'*64)
        self.items['c'*40] = replace(self.items['a'*40], info_hash='c'*40, save_root='/data2')
        first = self.preview('?limit=1')
        self.assertEqual(first['counts']['total'], 2)
        self.assertNotIn('confirmation_id', first)
        item = first['items'][0]
        self.assertEqual(item['ownership'], 'adopted_observe')
        self.assertEqual(item['files'], [dict(remote_index=7, source_rel_path='ABC-123.mp4', size_bytes=4)])
        self.assertIn('adopted_manage', item['allowed_ownership'])
        url = 'imports/'+first['preview_id']+'?cursor='+first['next_cursor']
        self.items.clear()
        second = self.client.get(url).json()['items'][0]
        self.assertIn('pure_v2', second['conflicts'])
        self.assertNotIn('adopted_manage', second['allowed_ownership'])
        self.assertEqual(self.client.get('tasks').json()['items'], [])
        self.assertFalse(self.calls)
        self.state.v1_verify_config_source = None
        self.assertEqual(self.client.get(url).status_code, 403)
        self.preview(status=403)

    def sign(self, preview, ownership='adopted_observe', actions=(), rows=None):
        """签票只绑定最终勾选的候选及远端动作。"""
        choices = [dict(candidate_id=r['candidate_id'], ownership=ownership, actions=list(actions))
                   for r in rows or preview['items'][:1]]
        body = dict(expected_revision=preview['revision'], choices=choices)
        key = preview['preview_id']
        signed = self.post(f'imports/{key}/confirmation', body)
        self.assertEqual(signed['impact']['total'], len(choices))
        return dict(body, preview_id=key, confirmation_id=signed['confirmation_id'], idempotency_key='test_'+key)

    def test_confirm_rechecks_scope_ticket_and_instance(self):
        """改选必须重签，旧票不可复用，实例替换时整批拒绝且无任务泄露。"""
        preview = self.preview()
        initial = self.sign(preview)
        final = self.sign(preview, rows=preview['items'])
        self.post('imports/confirm', initial, 410)
        self.post('imports/confirm', dict(final, choices=initial['choices']), 410)
        with self.db.write_transaction() as conn:
            conn.execute('UPDATE pt_downloader SET generation=2')
        self.post('imports/confirm', final, 409)
        self.assertEqual(self.client.get('tasks').json()['items'], [])
        self.assertFalse(self.calls)

    def run_import(self, body):
        """通过接管工作线程的公开恢复入口跑到操作结果。"""
        from peach import pt_imports
        operation = self.post('imports/confirm', body, 202)['operation_id']
        pt_imports.recover(self.state)
        return self.client.get('operations/'+operation).json()

    def test_observe_recovers_partially_without_promoting(self):
        """跨页确认后重启，未变化项成功，外部重建项拒绝，重放不能二次接管。"""
        preview = self.preview('?limit=1')
        second = self.client.get('imports/'+preview['preview_id']+'?cursor='+preview['next_cursor']).json()
        body = self.sign(preview, rows=preview['items']+second['items'])
        operation = self.post('imports/confirm', body, 202)['operation_id']
        self.assertTrue(self.state.pt.imports.is_set())
        self.items['b'*40] = replace(self.items['b'*40], added_at='2026-08-01T00:00:00.000Z')
        self.restart()
        result = self.run_import(body)
        self.assertEqual(result['state'], 'partial')
        self.assertEqual([r['state'] for r in result['results']], ['succeeded', 'failed'])
        self.assertEqual(operation, self.post('imports/confirm', body, 202)['operation_id'])
        self.post('imports/confirm', dict(body, choices=body['choices'][:1]), 409)
        task_id = result['results'][0]['task_id']
        self.clock = 6
        self.state.pt.reconciler.tick(force=True)
        task = self.client.get('tasks/'+task_id).json()
        self.assertEqual(task['ownership'], 'adopted_observe')
        self.assertEqual(task['files'][0]['remote_index'], 7)
        self.assertEqual(task['mapping_id'], '1')
        self.assertFalse(task['asset_ids'])
        self.assertFalse(task['allowed_actions'])
        self.assertFalse(self.calls)
        self.assertEqual(len(self.client.get('tasks').json()['items']), 1)
