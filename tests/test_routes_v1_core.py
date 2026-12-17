"""实际应用路由验证。站点与下载器均不联网，回执由临时账本提供。"""
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace
import unittest
from unittest.mock import patch, Mock

import httpx
from support.ledger import fresh_ledger
from peach import pt_receipts, web_v1_common
from peach.api import create_app
from peach.config import PeachSettings
from peach.pt_sites.base import utc_now_text


class CoreRoutes(unittest.IsolatedAsyncioTestCase):
    """覆盖主路由顺序、角色检查、输入边界、跨端查回、快照与清单脱敏。"""

    async def asyncSetUp(self):
        """构造实际应用，默认只允许本次临时用户。"""
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        self.app = create_app(PeachSettings(configured=True, db_path=fresh_ledger(root),
                                            follow_state_root=root / 'state'))
        self.addCleanup(self.app.state.http_transport.close)
        self.addCleanup(self.app.state.web_contract.stop_background_jobs)
        self.client = httpx.AsyncClient(transport=httpx.ASGITransport(app=self.app),
                                        base_url='http://127.0.0.1/api/v1/')
        self.addAsyncCleanup(self.client.aclose)
        self.db = self.app.state.database
        self.app.state.v1_authenticator = lambda request: None
        self.app.state.pt = SimpleNamespace(search=Mock(), intents=Mock())
        self.app.state.ledger_background_ready = True
        self.key = 'search-integration-001'
        with self.db.write_transaction(notify=False) as c:
            c.execute("INSERT INTO pt_downloader(name,label,driver,endpoint,created_at,updated_at) "
                      "VALUES ('qb','Test','qbittorrent','http://private.invalid','s','s')")
            for i in range(1, 4):
                c.execute("INSERT INTO pt_target(library_id,code_key,target_state,created_at,updated_at) "
                          "VALUES ('library',?,'reserved','s','s')", (str(i),))
                c.execute("INSERT INTO pt_download_intent(target_id,downloader_id,downloader_generation,"
                          "submission_state,strategy,manifest_json,created_at,updated_at) "
                          "VALUES (?,1,1,'queued','index_in_place','private.invalid','s','s')", (i,))
            pt_receipts.accept(c, actor='owner', operation='create_intent', idempotency_key=self.key,
                               digest='demo', response={'intent_id':'1'}, now=utc_now_text())

    async def test_legacy_activity_is_shadowed_before_remote_binding(self):
        """切换后已接单但尚未登记客户端时，历史任务也只能出现一次。"""
        with self.db.write_transaction() as c:
            for number in (1, 2):
                c.execute("INSERT INTO download_task(id,provider,source_uri,target,state,remote_id,updated_at) "
                          "VALUES(?,'qbittorrent',?,'R:/downloads','completed',?,'2026-12-17T00:00:00Z')",
                          (number, f'magnet:?xt=test{number}', str(number)))
            c.execute("UPDATE pt_download_intent SET legacy_download_task_id=1 WHERE id=1")
        result = await self.client.get('activity-downloads')
        self.assertEqual(result.status_code, 200, result.text)
        self.assertEqual([r['id'] for r in result.json()['legacy_tasks']], ['2'])
        status = (await self.client.get('status')).json()
        self.assertEqual(status['downloaders'][0]['driver'], 'qbittorrent')
        self.assertEqual(status['downloaders'][0]['generation'], 1)

    async def test_read_only_lookup_and_non_disclosure(self):
        """只读副本不启动投递器，仍应从回执找回原意图，不下发请求。"""
        self.app.state.sync = SimpleNamespace(read_only=True)
        self.app.state.pt = None
        response = await self.client.post('intents/lookup', json={'idempotency_key': self.key})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['intent_id'], '1')
        for url in ('intents/1', 'intents', 'status'):
            result = await self.client.get(url)
            self.assertEqual(result.status_code, 200)
            self.assertNotIn('private.invalid', result.text)
            self.assertIn('request_id', result.json())
            self.assertIn('no-store', result.headers['cache-control'])
        denied = await self.client.post('intents/1/actions', json={
            'action':'cancel', 'expected_revision':1, 'idempotency_key':self.key})
        self.assertEqual(denied.status_code, 409)
        self.assertEqual(denied.json()['error']['code'], 'READ_ONLY_REPLICA')

    async def test_snapshot_pagination_and_auth(self):
        """快照固定首次视图和筛选条件，不能借后续页越过权限验证。"""
        first = (await self.client.get('intents?limit=1')).json()
        self.assertEqual(first['items'][0]['intent_id'], '3')
        with self.db.write_transaction(notify=False) as c:
            c.execute("UPDATE pt_download_intent SET submission_state='cancelled' WHERE id=2")
        url = 'intents?limit=1&cursor=' + first['next_cursor']
        second = (await self.client.get(url)).json()
        self.assertEqual(second['items'][0]['submission_state'], 'queued')
        self.assertEqual(second['as_of'], first['as_of'])
        self.assertEqual((await self.client.get(url + '&target_id=2')).status_code, 410)
        self.app.state.v1_authenticator = None
        self.assertEqual((await self.client.get(url)).status_code, 403)

    async def test_search_rejects_external_address_and_bad_filter(self):
        """禁止外部 URL 和未知过滤器穿过服务端决策层。"""
        search = self.app.state.pt.search
        search.start.return_value = {'search_id':'S', 'expires_at':'now'}
        search.get.return_value = {'items':[], 'revision':1}
        search.page.return_value = {'search_id':'S'}
        body = dict(library_id='lib', query='ABC-001', query_type='code', scope='pt', idempotency_key=self.key)
        with patch('peach.media_libraries.libraries', return_value=[{'id':'lib','name':'demo'}]):
            for extra in [dict(url='http://private.invalid'),dict(filters={'require':{'bad':True}}),
                          dict(filters={'require':{'min_height':-2}})]:
                self.assertEqual((await self.client.post('search',json={**body, **extra})).status_code,422)
            search.start.assert_not_called()
            self.assertEqual((await self.client.post('search',json=body)).status_code,202)
            self.assertEqual((await self.client.get('search/S')).status_code,200)
            self.assertEqual((await self.client.post('search/S/pages', json=dict(
                connection_id='1',source_cursor=None,idempotency_key=self.key))).status_code,202)

    async def test_intent_creation_and_action(self):
        """只有服务端候选查询允许进入事务机，调用者不能指定取种来源。"""
        engine = self.app.state.pt.intents
        engine.create_intent.return_value = engine.action.return_value = {'intent_id':'1'}
        body = dict(candidate_id='C',target_id='1',downloader_id='1',strategy='index_in_place',
                    idempotency_key=self.key)
        self.assertEqual((await self.client.post('intents',json={**body,'remote_id':'unsafe'})).status_code,422)
        self.assertEqual((await self.client.post('intents',json=body)).status_code,202)
        self.assertTrue(callable(engine.create_intent.call_args.kwargs['candidate_lookup']))
        response = await self.client.post('intents/1/actions',json=dict(action='cancel',expected_revision=1,
                                                                      idempotency_key=self.key))
        self.assertEqual(response.status_code,202)

    async def test_ticket_validation_is_non_consuming(self):
        """事务前核对，成功提交之后才消耗。"""
        tickets = web_v1_common.ConfirmationTickets()
        token = tickets.issue('owner','test','snapshot')
        self.assertFalse(tickets.valid(token,'owner','test','bad'))
        self.assertTrue(tickets.valid(token,'owner','test','snapshot'))
        self.assertTrue(tickets.consume(token,'owner','test','snapshot'))
        self.assertFalse(tickets.valid(token,'owner','test','snapshot'))
