"""存量接管端到端回归。临时挂载和真实迁移账本，网络只使用协议夹具。"""
from dataclasses import replace
from threading import Event
from types import SimpleNamespace
import unittest
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

import test_pt_organize
import test_pt_reconciler
from peach import routes_v1_imports, routes_v1_organize, routes_v1_tasks, web_v1_common
from peach.pt_clients import FileEntry, TorrentSnapshot
from peach.pt_clients.base import ProbeReport
from peach.pt_reconciler import Reconciler
from peach.pt_types import DownloadState, SeedingState, V1Error
from peach.segments import SessionPlans
from peach.task_runs import TaskRunStore


class ImportsTests(unittest.TestCase):
    """从 C 级 HTTP、任务读视图和下载器边界核对授权与实际影响。"""

    def setUp(self):
        """迁移账本仅含一个下载器和映射，两个本地文件均未由 Peach 下发。"""
        data = test_pt_reconciler.StagingTests()
        data.setUp()
        self.addCleanup(data.doCleanups)
        data.refresh()
        self.monitor = data.monitor
        self.library = data.base / 'library'
        self.library.mkdir()
        self.enterContext(patch('peach.settings_file.active', return_value=data.config))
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
        app.include_router(routes_v1_organize.router)
        self.state = app.state
        self.state.database = self.db
        self.state.mount_reachability = self.monitor
        self.state.hls_session_plans = SessionPlans()
        self.state.web_contract = SimpleNamespace(task_runs=TaskRunStore(self.db))
        self.state.pt = SimpleNamespace(
            reconciler=Reconciler(self.db, lambda _: self.remote, clock=lambda: self.clock),
            adapters=SimpleNamespace(client=lambda *a, **kw: self.remote), imports=Event(), organize=Event(), collect=Event(),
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

    def test_index_requires_separate_organization(self):
        """接管不创建虚假来源，原地稳定后可播，另签整理才发布派生副本。"""
        from peach import pt_organize
        result = self.run_import(self.sign(self.preview(), 'adopted_index'))
        task_id = result['results'][0]['task_id']
        url = 'tasks/' + task_id
        self.assertFalse(self.client.get(url).json()['asset_ids'])
        self.clock = 5
        self.state.pt.reconciler.tick()
        task = self.client.get(url).json()
        aid = task['asset_ids'][0]
        lineage = self.client.get(f'assets/{aid}/lineage').json()
        self.assertIsNone(lineage['source'])
        self.assertTrue(lineage['playable'])
        self.assertEqual(task['allowed_actions'], ['release_control'])
        self.post(url+'/actions', dict(action='stop', expected_revision=task['revision'],
                                       idempotency_key='stop-unauthorized-01'), 403)
        test_pt_organize.OrganizationFixture.mapping(self, 'hardlink')
        plan = self.post('organization/preview', dict(task_id=task_id, mapping_id='2', strategy='hardlink',
                                                     selected_files=[7], template_revision=1))
        self.assertFalse(list(self.library.iterdir()))
        reply = self.post('organization/apply', dict(plan_id=plan['plan_id'], confirmation_id=plan['confirmation_id'],
                                                    expected_revision=plan['revision'], idempotency_key='apply-request-001'), 202)
        pt_organize.recover(self.state)
        self.assertEqual(self.client.get('operations/'+reply['operation_id']).json()['state'], 'succeeded')
        self.assertTrue((self.root / 'ABC-123.mp4').samefile(next(self.library.rglob('*.mp4'))))
        self.assertFalse(self.calls)

    def test_manage_subset_and_release(self):
        """重启后只能执行获准的动作。释放权不会向客户端发送指令。"""
        from peach.pt_clients import ControlResult

        def control(action, info_hash):
            """下载器在网络边界记录实际指令并更新做种状态。"""
            self.calls.append(action)
            self.items[info_hash] = replace(self.items[info_hash], seeding_state=SeedingState.STOPPED)
            return ControlResult(action, True, info_hash)

        self.remote.control = control
        body = self.sign(self.preview(), 'adopted_manage', ['stop'])
        task_id = self.run_import(body)['results'][0]['task_id']
        self.restart()
        self.state.pt.reconciler.tick()
        url = 'tasks/'+task_id
        detail = self.client.get(url).json()
        self.assertEqual(detail['allowed_actions'], ['stop', 'release_control'])
        for action in ['start', 'verify', 'remove_keep_files', 'stop']:
            self.post(url+'/actions', dict(action=action, expected_revision=detail['revision'],
                                          idempotency_key='user-control-key-'+action), 202 if action == 'stop' else 403)
        self.assertEqual(self.calls, ['stop'])
        detail = self.client.get(url).json()
        self.assertEqual(detail['allowed_actions'], ['release_control'])
        command = dict(action='release_control', expected_revision=detail['revision'])
        token = self.post(url+'/preview', command)['confirmation_id']
        self.post(url+'/actions', dict(command, idempotency_key='user-release-key-001', confirmation_id=token), 202)
        released = self.client.get(url).json()
        self.assertFalse(released['allowed_actions'])
        self.assertEqual(released['ownership'], 'adopted_observe')
        self.assertEqual(self.calls, ['stop'])

    def test_hybrid_identity_drift_revokes_control(self):
        """外部混合种子的 v2 部分漂移，即使 v1 未变，重启后也不能继续管理。"""
        self.items['a'*40] = replace(self.items['a'*40], hash_version=3, infohash_v1='a'*40, infohash_v2='f'*64)
        result = self.run_import(self.sign(self.preview(), 'adopted_manage', ['verify']))
        self.assertEqual(result['state'], 'succeeded')
        self.items['a'*40] = replace(self.items['a'*40], infohash_v2='e'*64)
        self.restart()
        self.state.pt.reconciler.tick()
        task = self.client.get('tasks/'+result['results'][0]['task_id']).json()
        self.assertEqual(task['ownership'], 'adopted_observe')
        self.assertFalse(task['allowed_actions'])
        self.assertFalse(self.calls)

    def test_hardlinked_sources_have_no_control_or_automatic_index(self):
        """不同文件名的同一原件，预览能指出互相影响，明示管理也不能越权。"""
        other = self.root / 'ABC-124.mp4'
        other.unlink()
        other.hardlink_to(self.root / 'ABC-123.mp4')
        preview = self.preview()
        first, second = preview['items']
        self.assertIn('shared_files', first['conflicts'])
        self.assertEqual(second['allowed_ownership'], ['adopted_observe'])
        self.assertIn(second['candidate_id'], first['affected_tasks'])
        self.assertEqual(first['shared_files'], ['ABC-123.mp4'])
        self.post('imports/'+preview['preview_id']+'/confirmation',
                  dict(expected_revision=1, choices=[dict(candidate_id=first['candidate_id'],
                                                           ownership='adopted_manage', actions=['stop'])]), 403)
        batch = self.run_import(self.sign(preview, rows=[first, second]))
        self.assertEqual(batch['state'], 'succeeded')
        self.assertEqual(len(self.client.get('tasks').json()['items']), 2)
        self.assertEqual(other.read_bytes(), b'file')
        self.assertFalse(self.calls)

    def test_legacy_inflight_ownership_blocks_unrelated_claims(self):
        """同 hash 不足以关联历史任务。旧链路仍在派发时不能双边领取。"""
        signed = self.sign(self.preview(), 'adopted_manage', ['stop'])
        with self.db.write_transaction() as conn:
            conn.execute("INSERT INTO download_task(info_hash,provider,source_uri,target,state,updated_at)"
                         " VALUES(?,'qbittorrent','legacy','unused','submitted',?)",
                         ('a'*40, test_pt_reconciler.STAMP))
        self.assertEqual(self.run_import(signed)['state'], 'failed')
        first = self.preview()['items'][0]
        self.assertIn('hash_conflict', first['conflicts'])
        self.assertFalse(first['allowed_ownership'])
        self.assertFalse(self.client.get('tasks').json()['items'])
        self.assertFalse(self.calls)

    def test_broken_detail_does_not_cancel_other_choices(self):
        """读单条详情失败只拒绝该项，异常详情不能进入 API 回执。"""
        from peach.pt_clients import DownloaderError, UNREACHABLE
        preview = self.preview()
        body = self.sign(preview, rows=preview['items'])

        def inspect(info_hash):
            """第二条任务读取时临时失联。"""
            if info_hash == 'b'*40:
                raise DownloaderError(UNREACHABLE, detail='private-tracker-token')
            return self.items[info_hash]

        self.remote.inspect = inspect
        result = self.run_import(body)
        self.assertEqual(result['state'], 'partial')
        self.assertEqual(result['results'][1]['reason'], 'DEPENDENCY_OFFLINE')
        self.assertNotIn('private-tracker-token', str(result))

    def test_expired_preview_and_confirmation_are_independent(self):
        """60 秒后允许原预览重签，十分钟预览过期与重启均不再能签票。"""
        import time
        preview = self.preview()
        url = 'imports/'+preview['preview_id']
        body = self.sign(preview)
        now = time.monotonic()
        with patch('time.monotonic', return_value=now+61):
            self.post('imports/confirm', body, 410)
            body = self.sign(preview)
        with patch('time.monotonic', return_value=now+601):
            self.assertEqual(self.client.get(url).status_code, 410)
            self.post(url+'/confirmation', dict(choices=body['choices'], expected_revision=1), 410)
        pending = self.sign(self.preview())
        self.restart()
        self.post('imports/confirm', pending, 410)
        self.assertFalse(self.client.get('tasks').json()['items'])

    def test_reimport_reuses_task_and_does_not_promote_stale_preview(self):
        """观察升级保留原任务，不同预览的并发操作者不能拿旧版本扩权。"""
        observe = self.run_import(self.sign(self.preview()))
        existing = observe['results'][0]['task_id']
        stale = self.sign(self.preview(), 'adopted_manage', ['stop'])
        fresh = self.preview()
        self.assertEqual(fresh['items'][0]['existing_task_id'], existing)
        current = self.run_import(self.sign(fresh, 'adopted_index'))
        self.assertEqual(current['results'][0]['task_id'], existing)
        self.assertEqual(self.run_import(stale)['state'], 'failed')
        self.assertEqual(len(self.client.get('tasks').json()['items']), 1)
        self.assertEqual(self.client.get('tasks/'+existing).json()['ownership'], 'adopted_index')
        self.assertFalse(self.calls)

    def test_same_hash_does_not_transfer_or_revoke_unselected_grants(self):
        """同一原件在两个实例上做种，不继承或静默撤销另一实例的权限。"""
        first = self.run_import(self.sign(self.preview(), 'adopted_manage', ['verify']))
        task_id = first['results'][0]['task_id']
        with self.db.write_transaction() as conn:
            conn.execute("INSERT INTO pt_downloader(id,name,label,driver,endpoint,created_at,updated_at)"
                         " VALUES(2,'second','other','transmission','unused2',?,?)",
                         (test_pt_reconciler.STAMP, test_pt_reconciler.STAMP))
            conn.execute("INSERT INTO pt_path_mapping(id,downloader_id,version,remote_root,source_root_id,"
                         "library_root_id,mode,created_at,updated_at) SELECT 2,2,1,remote_root,source_root_id,"
                         "library_root_id,mode,created_at,updated_at FROM pt_path_mapping WHERE id=1")
        second = self.post('imports/preview', dict(downloader_id='2', mapping_ids=['2']))
        candidate = second['items'][0]
        self.assertIn('hash_conflict', candidate['conflicts'])
        self.assertIn(task_id, candidate['affected_tasks'])
        self.assertEqual(candidate['allowed_ownership'], ['adopted_observe'])
        adopted = self.run_import(self.sign(second))
        self.assertEqual(adopted['state'], 'succeeded')
        tasks = self.client.get('tasks').json()['items']
        self.assertEqual({r['downloader_id'] for r in tasks}, {'1', '2'})
        self.assertEqual({r['ownership'] for r in tasks}, {'adopted_observe', 'adopted_manage'})
        managed = self.client.get('tasks/'+task_id).json()
        self.post('tasks/'+task_id+'/actions', dict(action='verify', expected_revision=managed['revision'],
                                                     idempotency_key='shared-control-key'), 403)
        self.assertFalse(self.calls)

    def test_replacement_requires_new_observation_and_preserves_history(self):
        """新实例的同一哈希必须另建代次，不能继承管理、旧血缘或旧预览。"""
        original = self.run_import(self.sign(self.preview(), 'adopted_manage', ['verify']))
        previous = original['results'][0]['task_id']
        self.clock = 5
        self.state.pt.reconciler.tick()
        aid = self.client.get('tasks/'+previous).json()['asset_ids'][0]
        with self.db.write_transaction() as conn:
            conn.execute("UPDATE pt_downloader SET generation=2")
            conn.execute("INSERT INTO pt_path_mapping(downloader_id,version,remote_root,source_root_id,"
                         "library_root_id,mode,probe_result_json,created_at,updated_at) "
                         "SELECT 1,2,remote_root,source_root_id,library_root_id,mode,json_object('generation',2),"
                         "created_at,updated_at FROM pt_path_mapping WHERE id=1")
        self.restart()
        self.state.pt.reconciler.tick()
        preview = self.post('imports/preview', dict(downloader_id='1', mapping_ids=['2']))
        self.assertEqual(preview['items'][0]['allowed_ownership'], ['adopted_observe'])
        reply = self.run_import(self.sign(preview))
        self.assertEqual(reply['state'], 'succeeded')
        current = reply['results'][0]['task_id']
        self.assertNotEqual(current, previous)
        self.assertEqual(self.client.get('tasks/'+previous).json()['asset_ids'], [aid])
        current_task = self.client.get('tasks/'+current).json()
        self.assertFalse(current_task['asset_ids'])
        self.assertFalse(current_task['allowed_actions'])
        self.assertFalse(self.calls)
