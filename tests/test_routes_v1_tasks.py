"""P07 任务路由。采用真实迁移账本、真实 T3 文件与受控下载器，禁止访问真实网络。"""
from dataclasses import replace
from types import SimpleNamespace
import unittest
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

import test_pt_reconciler
from peach import pt_task_actions, routes_v1_tasks, web_v1_common
from peach.pt_clients import ControlResult, DownloaderError, REQUEST_REJECTED, UNREACHABLE
from peach.task_runs import TaskRunStore
from peach.pt_types import DownloadState, SeedingState, V1Error


class TaskRoutesTests(unittest.TestCase):
    """从公开 HTTP 入口核对任务、回执、资产和权限边界。"""

    def setUp(self):
        """复用 P06 的真实入库过程，仅替换 RPC 和权限来源。"""
        data = test_pt_reconciler.StagingTests()
        data.setUp()
        self.addCleanup(data.doCleanups)
        self.data = data
        self.worker = data.make_worker(['Pack/ABC-123.mp4'])
        self.worker.tick()
        data.clock = 5
        self.worker.tick()
        self.db = data.db
        self.aid = data.callbacks[0]
        self.calls = []
        self.remote = data.remote
        self.remote.control = self.control
        app = FastAPI()
        app.include_router(routes_v1_tasks.router)
        self.state = app.state
        self.state.database = self.db
        self.state.web_contract = SimpleNamespace(task_runs=TaskRunStore(self.db))
        self.state.pt = SimpleNamespace(
            reconciler=self.worker, adapters=SimpleNamespace(client=lambda *a, **kw: self.remote),
            paused=lambda: self.state.sync.read_only)
        self.state.sync = SimpleNamespace(read_only=False)
        self.state.v1_authenticator = lambda request: None

        @app.exception_handler(V1Error)
        async def error(request, exc):
            """复现组合根的统一领域错误映射。"""
            return web_v1_common.v1_error_response(request, exc.reason, status=exc.status_code,
                                                   current_revision=exc.current_revision)
        self.client = TestClient(app, base_url='http://testserver/api/v1/')
        self.addCleanup(self.client.close)
        self.revision = self.get('tasks/5')['revision']

    def control(self, action, info_hash):
        """网络阶段不得持有账本写锁，移除只解除关联。"""
        self.assertFalse(self.db.write_lock.locked())
        self.assertEqual(info_hash, self.data.snapshot.info_hash)
        self.calls.append(action)
        if action == 'remove_keep_files':
            self.remote.snapshot = None
        elif action == 'verify':
            self.remote.snapshot = replace(self.remote.snapshot, download_state=DownloadState.CHECKING)
        else:
            state = SeedingState.STOPPED if action == 'stop' else SeedingState.SEEDING
            self.remote.snapshot = replace(self.remote.snapshot, seeding_state=state)
        return ControlResult(action, True, info_hash)

    def get(self, url):
        """验证成功读请求均带追踪号。"""
        response = self.client.get(url)
        self.assertEqual(response.status_code, 200, response.text)
        self.assertTrue(response.json()['request_id'].startswith('req_'))
        return response.json()

    def preview(self, action):
        """以当前修订预览影响范围。"""
        response = self.client.post('tasks/5/preview', json=dict(action=action, expected_revision=self.revision))
        self.assertEqual(response.status_code, 200, response.text)
        self.assertTrue(response.json()['impact']['keep_files'])
        return response.json()['confirmation_id']

    def send(self, action, status=202, **kwargs):
        """同一键用于重放，预期的非成功统一检查信封。"""
        body = dict(action=action, expected_revision=self.revision, idempotency_key='a'*20)
        response = self.client.post('tasks/5/actions', json={**body, **kwargs})
        self.assertEqual(response.status_code, status, response.text)
        if status != 202:
            return response.json()['error']['code']
        return 'operations/' + response.json()['operation_id']

    def test_task_views_and_access(self):
        """任务中心过滤、详情文件清单、过时与只读快照不能诱导控制。"""
        self.assertEqual(self.get('tasks?download_state=paused')['items'], [])
        result = self.get('tasks?download_state=completed&downloader_id=1')
        self.assertEqual([row['id'] for row in result['items']], ['5'])
        self.assertEqual(result['items'][0]['trackers'][0]['state'], 'working')
        self.assertEqual(result['items'][0]['metadata_state'], 'pending')
        detail = self.get('tasks/5')
        self.assertEqual(detail['files'][0]['asset_id'], self.aid)
        self.assertIn('stop', detail['allowed_actions'])
        self.assertNotIn(str(self.data.root), str(detail))
        self.state.sync.read_only = True
        self.assertFalse(self.get('tasks/5')['allowed_actions'])
        self.assertEqual(self.send('stop', 409), 'READ_ONLY_REPLICA')
        self.state.sync.read_only = False
        self.data.clock += 700
        self.assertTrue(self.get('tasks/5')['stale'])
        self.assertFalse(self.get('tasks/5')['allowed_actions'])
        self.assertEqual(self.send('stop', 403), 'ACTION_DENIED')
        self.state.v1_authenticator = None
        self.assertEqual(self.client.get('tasks').status_code, 403)
        self.assertEqual(self.client.get('operations/absent').status_code, 403)

    def test_lineage_and_visibility(self):
        """R 读者仅见相对路径，C 可核实路径。隐藏不移除原件或改变下载器。"""
        url = f'assets/{self.aid}'
        lineage = self.get(url + '/lineage')
        self.assertNotIn(str(self.data.root), str(lineage))
        self.assertTrue(lineage['playable'])
        self.assertEqual(lineage['paths'][0]['source_rel_path'], 'Pack/ABC-123.mp4')
        self.state.v1_verify_config_source = lambda request: None
        absolute = self.get(url + '/lineage')['paths'][0]['source_abs_path']
        self.assertEqual(absolute, str(self.data.root / 'Pack/ABC-123.mp4'))
        commits = []
        self.db.after_commit = lambda: commits.append(1)
        for hidden in (True, True, False):
            response = self.client.put(url + '/visibility', json={'hidden': hidden})
            self.assertEqual(response.status_code, 200, response.text)
            self.assertEqual(self.get(url + '/lineage')['hidden'], hidden)
        self.assertEqual(len(commits), 2)
        self.assertEqual((self.data.root / 'Pack/ABC-123.mp4').read_bytes(), b'file')
        self.assertFalse(self.calls)
        with self.db.write_transaction() as c:
            c.execute("INSERT INTO asset(id,location,path) VALUES(501,'local','b.mp4')")
        self.assertEqual(self.client.get('assets/501/lineage').status_code, 404)
        self.assertEqual(self.client.put('assets/501/visibility', json={'hidden': True}).status_code, 404)
        self.assertEqual(self.client.put(url + '/visibility', json={'hidden': 1}).status_code, 422)

    def test_remove_only_once_and_replay(self):
        """失去响应后同键返回同一回执，操作对象、版本和参数按票据绑定。"""
        self.assertEqual(self.send('remove_keep_files', 403), 'ACTION_DENIED')
        token = self.preview('remove_keep_files')
        self.worker.tick(force=True)
        self.assertEqual(self.get('tasks/5')['revision'], self.revision)
        self.send('release_control', 410, confirmation_id=token)
        url = self.send('remove_keep_files', confirmation_id=token)
        self.assertEqual(self.send('remove_keep_files'), url)
        self.assertEqual(self.send('release_control', 409), 'KEY_REUSED')
        self.assertEqual(self.get(url)['state'], 'succeeded')
        self.assertEqual(self.calls, ['remove_keep_files'])
        self.assertFalse(self.get('tasks/5')['allowed_actions'])
        self.assertEqual(self.get('tasks/5')['asset_ids'], [self.aid])
        self.assertEqual((self.data.root / 'Pack/ABC-123.mp4').read_bytes(), b'file')

        # 已入库资产仍受保护，移除做种任务不能重新开放下载。
        with self.db.read_connection() as c:
            self.assertEqual(c.execute('SELECT target_state FROM pt_target WHERE id=1').fetchone()[0], 'satisfied')

    def _incomplete(self):
        """模拟尚未入库的暂停任务，文件与远端身份和原有测试一致。"""
        with self.db.write_transaction() as c:
            c.execute("UPDATE pt_task_file SET asset_id=NULL WHERE client_task_id=5")
            c.execute("UPDATE pt_client_task SET download_state='paused',seeding_state='not_ready' WHERE id=5")
            c.execute("UPDATE pt_target SET target_state='reserved' WHERE id=1")
        self.remote.snapshot = replace(self.remote.snapshot, download_state=DownloadState.PAUSED,
                                       seeding_state=SeedingState.NOT_READY)

    def test_removed_reopens_unfinished_target(self):
        """确认远端已移除后，默认搜索和新的下载意图都不再被历史任务拦截。"""
        self._incomplete()
        action = 'remove_keep_files'
        url = self.send(action, confirmation_id=self.preview(action))
        self.assertEqual(self.get(url)['state'], 'succeeded')
        with self.db.write_transaction() as c:
            self.assertEqual(c.execute('SELECT target_state FROM pt_target WHERE id=1').fetchone()[0], 'waiting_match')
            self.assertEqual(tuple(c.execute('SELECT submission_state,client_task_id FROM pt_download_intent').fetchone()),
                             ('cancelled', 5))
            self.assertFalse(pt_task_actions.release_removed_target(c, 5))
            # 插入新意图验证目标唯一索引也已释放。
            c.execute("INSERT INTO pt_download_intent(target_id,downloader_id,downloader_generation,"
                      "submission_state,strategy,created_at,updated_at) VALUES(1,1,1,'queued','hardlink','now','now')")
        task = self.get('tasks/5')
        self.assertTrue(task['removed'])
        self.assertEqual(task['title'], 'ABC-123')
        self.assertEqual(task['allowed_actions'], [])
        self.assertEqual(self.calls, [action])
        self.assertTrue((self.data.root / 'Pack/ABC-123.mp4').exists())

    def test_finished_since_preview_keeps_task(self):
        """本地仍显示暂停时若远端已完成，需先刷新状态，不能按旧快照删种再解锁。"""
        self._incomplete()
        action = 'remove_keep_files'
        token = self.preview(action)
        self.remote.snapshot = self.data.snapshot
        url = self.send(action, confirmation_id=token)
        self.assertEqual(self.get(url)['state'], 'failed')
        self.assertFalse(self.calls)

    def test_missing_or_uncertain_does_not_release(self):
        """失联、移除响应未确认或无成功回执都不能松开防重。"""
        self._incomplete()
        action = 'remove_keep_files'
        self.remote.control = lambda a, h: ControlResult(a, True, h)
        url = self.send(action, confirmation_id=self.preview(action))
        self.assertEqual(self.get(url)['state'], 'unknown')
        with self.db.write_transaction() as c:
            c.execute("UPDATE pt_client_task SET active_flag=0 WHERE id=5")
            self.assertFalse(pt_task_actions.release_removed_target(c, 5))
            self.assertEqual(c.execute('SELECT target_state FROM pt_target WHERE id=1').fetchone()[0], 'reserved')

    def test_release_and_revision(self):
        """释放控制只写授权状态，旧版票据不能再调用下载器。"""
        self.assertEqual(self.send('stop', 409, expected_revision=self.revision+1), 'REVISION_CONFLICT')
        url = self.send('release_control', confirmation_id=self.preview('release_control'))
        task = self.get('tasks/5')
        self.assertEqual(task['ownership'], 'adopted_observe')
        self.assertFalse(task['allowed_actions'])
        self.assertFalse(self.calls)
        self.assertEqual(self.get(url)['state'], 'succeeded')
        self.assertEqual(self.send('stop', 403, expected_revision=task['revision'],
                                   idempotency_key='b'*20), 'ACTION_DENIED')

    def test_simple_actions_and_operations(self):
        """简单控制只需一次请求，必须实际回读且异步结果可以查询。"""
        for action in ('stop', 'start', 'verify'):
            self.revision = self.get('tasks/5')['revision']
            operation = self.get(self.send(action, idempotency_key=action*5))
            self.assertEqual(operation['state'], 'succeeded')
            self.assertEqual(operation['progress'], 1)
            self.assertEqual(operation['results'][0]['task_id'], '5')
        self.assertEqual(self.calls, ['stop', 'start', 'verify'])
        self.assertEqual(self.client.get('operations/absent').status_code, 404)

    def test_missed_verify_does_not_permanently_lock_task(self):
        """小文件可能跳过可观测的 checking，核验超时须保留失败语义并解除控制锁。"""
        with patch.object(self.remote, 'control', return_value=ControlResult(
                'verify', True, self.data.snapshot.info_hash)) as rpc:
            url = self.send('verify')
            self.assertEqual(self.get(url)['state'], 'unknown')
            self.assertFalse(self.get('tasks/5')['allowed_actions'])
            with self.db.write_transaction(notify=False) as conn:
                conn.execute("UPDATE pt_request_receipt SET created_at='2020-01-01T00:00:00Z' "
                             "WHERE operation='pt.task.action'")
            pt_task_actions.recover(self.state)
            self.assertEqual(self.get(url)['state'], 'failed')
            self.assertEqual(self.get(url)['reason'], 'VERIFY_UNCONFIRMED')
            self.assertIn('verify', self.get('tasks/5')['allowed_actions'])
            self.assertEqual(self.send('verify'), url)
            self.assertEqual(rpc.call_count, 1)

    def test_lost_response_lookup_is_read_only_and_bound_to_task(self):
        """客户端丢失受理响应后，原键只可查回对应任务，不能产生第二条命令。"""
        body = dict(idempotency_key='a'*20)
        lookup = 'tasks/5/actions/lookup'
        self.assertEqual(self.client.post(lookup, json=body).status_code, 404)
        url = self.send('stop')
        self.assertEqual('operations/' + self.client.post(lookup, json=body).json()['operation_id'], url)
        self.assertEqual(self.client.post('tasks/6/actions/lookup', json=body).status_code, 404)
        self.assertEqual(self.calls, ['stop'])

    def test_delayed_pause_reports_wait_and_only_reads(self):
        """下载器接受暂停后延迟生效，断线与状态切换须分开提示，刷新后仍可追踪。"""
        with patch.object(self.remote, 'control', return_value=ControlResult('stop', True, self.remote.snapshot.info_hash)) as rpc:
            url = self.send('stop')
            self.assertEqual(self.get(url)['reason'], 'CLIENT_STATE_PENDING')
            self.assertEqual(self.get(url)['next_action'], 'poll')
            task = self.get('tasks/5')
            self.assertEqual(task['pending_action'], 'stop')
            self.assertFalse(task['allowed_actions'])
            with patch.object(self.remote, 'inspect', side_effect=OSError()):
                pt_task_actions.recover(self.state)
            self.assertEqual(self.get(url)['reason'], 'CLIENT_READ_FAILED')
            self.remote.snapshot = replace(self.remote.snapshot, seeding_state=SeedingState.STOPPED)
            pt_task_actions.recover(self.state)
            self.assertEqual(self.get(url)['state'], 'succeeded')
            self.assertIsNone(self.get('tasks/5')['pending_action'])
            rpc.assert_called_once()

    def test_unknown_never_resends(self):
        """网络不确定时查证回读；未决期间拒绝另一键，重启恢复不能重发控制。"""
        with patch.object(self.remote, 'control', side_effect=TimeoutError) as rpc:
            url = self.send('stop')
            self.assertEqual(self.get(url)['state'], 'unknown')
            pt_task_actions.recover(self.state)
            self.assertEqual(self.send('stop'), url)
            self.send('stop', 409, idempotency_key='b'*20)
            self.remote.snapshot = replace(self.remote.snapshot, seeding_state=SeedingState.STOPPED)
            pt_task_actions.recover(self.state)
            self.assertEqual(self.get(url)['state'], 'succeeded')
            self.assertEqual(rpc.call_count, 1)

    def test_swapped_remote_rejected(self):
        """同哈希异目录或任务换代禁止调用控制。"""
        self.remote.snapshot = replace(self.remote.snapshot, save_root='/swapped')
        url = self.send('stop')
        self.assertEqual(self.get(url)['state'], 'failed')
        self.assertFalse(self.calls)

    def test_execution_history_cleanup(self):
        """删除执行历史仅置空 run_id，保留业务结果和操作 ID。"""
        url = self.send('stop')
        operation = self.get(url)
        self.assertEqual(operation['progress'], 1)
        with self.db.write_transaction(notify=False) as conn:
            conn.execute("DELETE FROM task_run")
        after = self.get(url)
        self.assertEqual(after['results'], operation['results'])
        self.assertEqual(after['state'], 'succeeded')
        self.assertIsNone(after['progress'])

    def test_interruption_before_and_after_attempt(self):
        """受理后、发送前中断可以恢复，尝试后中断只能只读核对。"""
        with patch.object(pt_task_actions, 'recover'):
            url = self.send('stop')
        self.assertEqual(self.get(url)['state'], 'pending')
        self.assertFalse(self.calls)
        with patch.object(pt_task_actions, '_record', side_effect=RuntimeError):
            pt_task_actions.recover(self.state)
        self.assertEqual(self.get(url)['state'], 'running')
        self.assertEqual(self.calls, ['stop'])
        pt_task_actions.recover(self.state)
        self.assertEqual(self.get(url)['state'], 'succeeded')
        self.assertEqual(self.calls, ['stop'])

    def test_transaction_rollback(self):
        """未提交成功的票据可重用。"""
        token = self.preview('release_control')
        with patch.object(pt_task_actions.pt_receipts, 'accept', side_effect=RuntimeError):
            with self.assertRaises(RuntimeError):
                self.send('release_control', confirmation_id=token)
        self.send('release_control', confirmation_id=token)
        self.assertFalse(self.calls)

    def test_expired_and_replaced(self):
        """过期票据、实例代次变化不能继续操作。"""
        self.state.v1_confirmation_tickets = web_v1_common.ConfirmationTickets(ttl=-1)
        token = self.preview('remove_keep_files')
        self.assertEqual(self.send('remove_keep_files', 410, confirmation_id=token), 'PREVIEW_EXPIRED')
        with self.db.write_transaction(notify=False) as c:
            c.execute("UPDATE pt_downloader SET generation=generation+1")
        self.assertEqual(self.send('stop', 403), 'ACTION_DENIED')
        self.assertFalse(self.calls)

    def test_transient_sync_disables_controls_until_recovery(self):
        """短暂失败只提示同步中，连续三次失败升级为过期，成功后清空计数。"""
        self.remote.error = DownloaderError(UNREACHABLE)
        for expected in [True, True, False]:
            self.worker.tick(force=True)
            item = self.get('tasks/5')
            self.assertTrue(item['stale'])
            self.assertEqual(item['syncing'], expected)
            self.assertFalse(item['allowed_actions'])
            self.assertEqual(self.send('stop', 403), 'ACTION_DENIED')
            self.data.clock += 60
        self.remote.error = None
        self.worker.tick(force=True)
        self.assertFalse(self.get('tasks/5')['stale'])
        self.remote.error = DownloaderError(UNREACHABLE)
        self.worker.tick(force=True)
        self.assertTrue(self.get('tasks/5')['syncing'])
        with self.db.write_transaction() as c:
            c.execute("UPDATE pt_downloader SET enabled=0")
        self.assertFalse(self.get('tasks/5')['syncing'])

    def test_poll_failure_and_recovery(self):
        """轮询失败立刻撤回控制，不必等做种快照到期；恢复后重新计算动作。"""
        self.remote.error = DownloaderError(UNREACHABLE)
        self.worker.tick(force=True)
        self.assertTrue(self.get('tasks/5')['stale'])
        self.assertEqual(self.send('stop', 403), 'ACTION_DENIED')
        self.remote.error = None
        self.worker.tick(force=True)
        self.assertIn('stop', self.get('tasks/5')['allowed_actions'])

    def test_definite_rejection_unlocks_task(self):
        """协议明确拒绝可以结算，终态后允许用户主动发起另一条命令。"""
        with patch.object(self.remote, 'control', side_effect=DownloaderError(REQUEST_REJECTED)):
            result = self.get(self.send('stop'))
        self.assertEqual(result['state'], 'failed')
        self.assertIn('stop', self.get('tasks/5')['allowed_actions'])
        self.assertEqual(self.get(self.send('stop', idempotency_key='c'*20))['state'], 'succeeded')

    def test_queue_only_exposes_confirmed_rotation_fields(self):
        """队列和详情显示同一条累计记录，缺省不暴露底层处理状态。"""
        from peach import routes_v1_core
        self.client.app.include_router(routes_v1_core.router)
        with self.db.write_transaction(notify=False) as conn:
            conn.execute("""UPDATE pt_download_intent SET budget_json=json_set(budget_json,'$.rotation',
                         json('{"count":4,"streak":0,"pending":{"position":1},"completed":80}'))""")
        task = self.get('activity-downloads?view=queue')['client_tasks']['items'][0]
        self.assertEqual(task['rotation'], dict(count=4, streak=0, enabled=False, idle_minutes=None, last_at=None))
        self.assertEqual(self.get('tasks/5')['rotation'], task['rotation'])

    def test_queue_all_pages_and_metrics(self):
        """首屏摘要覆盖跨页任务，原游标保持兼容，过期时撤下实时速率。"""
        from peach import routes_v1_core
        self.client.app.include_router(routes_v1_core.router)
        self.remote.snapshot = replace(self.data.snapshot, download_state=DownloadState.DOWNLOADING,
                                       progress=0.25, download_bps=2048, eta_seconds=120, total_size=1048576)
        self.worker.tick(force=True)
        with self.db.write_transaction(notify=False) as conn:
            conn.executemany("INSERT INTO pt_client_task(id,downloader_id,downloader_generation,info_hash,ownership,"
                             "download_state,seeding_state,observed_at,created_at,updated_at)"
                             " VALUES(?,1,1,?,'adopted_observe','pending','not_ready','x','x','z')",
                             [(i, f'{i:040x}') for i in range(6, 116)])
        page = self.get('activity-downloads')['client_tasks']
        self.assertEqual(len(page['items']), 30)
        self.assertTrue(page['next_cursor'])
        queue = self.get('activity-downloads?view=queue')['client_tasks']
        self.assertEqual(len(queue['items']), 111)
        self.assertIsNone(queue['next_cursor'])
        item = next(t for t in queue['items'] if t['id'] == '5')
        self.assertEqual((item['download_bps'], item['eta_seconds'], item['size_bytes']), (2048, 120, 1048576))
        self.assertNotIn('media', item)
        self.assertNotIn('trackers', item)
        self.data.clock += 31
        stale = self.get('tasks/5')
        self.assertEqual((stale['download_bps'], stale['eta_seconds'], stale['progress']), (None, None, 0.25))

    def test_cursor_and_actor_isolation(self):
        """列表按更新时间倒序且绑定过滤条件，不能访问其他主体的操作。"""
        with self.db.write_transaction(notify=False) as conn:
            conn.execute("INSERT INTO pt_client_task(id,downloader_id,downloader_generation,info_hash,ownership,"
                         "download_state,seeding_state,observed_at,created_at,updated_at)"
                         " VALUES(1,1,1,?,'adopted_observe','completed','seeding','x','x','z')", ('e'*40,))
        first = self.get('tasks?limit=1')
        self.assertEqual(first['items'][0]['id'], '1')
        cursor = first['next_cursor']
        self.assertEqual(self.client.get('tasks?downloader_id=1&cursor='+cursor).status_code, 410)
        self.assertEqual(self.get('tasks?cursor='+cursor)['items'][0]['id'], '5')
        url = self.send('stop')
        with self.db.write_transaction(notify=False) as conn:
            conn.execute("UPDATE pt_request_receipt SET actor='other' WHERE operation_id=?", (url.split('/')[1],))
        self.assertEqual(self.client.get(url).status_code, 404)

    def test_extra_rpc_fields_are_forbidden(self):
        """即使拿到有效票据也不能附加任何可能改变磁盘语义的字段。"""
        token = self.preview('remove_keep_files')
        body = dict(action='remove_keep_files', expected_revision=self.revision, idempotency_key='a'*20,
                    confirmation_id=token, delete_files=True)
        self.assertEqual(self.client.post('tasks/5/actions', json=body).status_code, 422)
        self.assertFalse(self.calls)
