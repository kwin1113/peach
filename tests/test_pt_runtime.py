"""用独立临时账本检查 PT 运行时的真实配置、恢复顺序与退出边界。"""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
import threading
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

from support.ledger import fresh_ledger
from peach import pt_runtime
from peach.follow_secrets import CredentialStore
from peach.pt_types import V1Error
from peach.repository import LedgerDatabase


class RuntimeTests(unittest.TestCase):
    """避免依赖真实站点、下载器及用户凭据。"""

    def setUp(self):
        """创建可供运行件读取的最小站点及两类下载端配置。"""
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        self.db = LedgerDatabase(fresh_ledger(root))
        self.state = SimpleNamespace(database=self.db, settings=SimpleNamespace(secrets_root=root),
                                     ledger_background_ready=False, sync=None, mount_reachability=None)
        self.addCleanup(pt_runtime.stop)
        with self.db.write_transaction(notify=False) as conn:
            conn.execute("""INSERT INTO pt_site_connection
                (site_id,kind,name,label,endpoint_profile,credential_ref,created_at,updated_at)
                VALUES ('a','torznab','search','Search','https://index.example.test','pt-index','a','a')""")
            conn.execute("""INSERT INTO pt_downloader(name,label,driver,endpoint,created_at,updated_at)
                VALUES ('qb','QB','qbittorrent','http://localhost:12555','a','a')""")
        self.credentials = CredentialStore(root)
        self.credentials.save('pt-index', {'api_key': 'test-value'})

    def test_live_mteam_limits_refresh_even_with_same_connection_revision(self):
        """额度版本改变时淘汰旧适配器，既有任务仍然可以取到绑定的连接。"""
        pool = pt_runtime.Adapters(self.state)
        self.addCleanup(pool.close)
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET kind='mteam',profile_json=?", (json.dumps({"mode": "normal"}),))
        first = pool.site(1, revision=1)
        limits = dict(search_day=100, detail_hour=25, acquire_hour=12, acquire_day=60)
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET budget_json=?", (json.dumps({"limits": limits,
                        "limits_revision": 1}),))
        second = pool.site(1, revision=1)
        self.assertIsNot(first, second)
        self.assertEqual([w.limit for w in second.budget.windows], [100, 25, 12, 60])

    def test_revision_and_generation_invalidate_adapters(self):
        """同一修订跨搜索和取种复用地址缓存，配置变更和停用立即阻断旧调用。"""
        pool = pt_runtime.Adapters(self.state)
        self.addCleanup(pool.close)
        first = pool.site(1)
        self.assertIs(pool.site(1), first)
        client = pool.client(1)
        self.assertIs(pool.client(1, generation=1), client)
        with self.db.write_transaction(notify=False) as conn:
            conn.execute("UPDATE pt_site_connection SET revision=2")
            conn.execute("UPDATE pt_downloader SET generation=2")
        with self.assertRaises(V1Error):
            pool.site(1, revision=1)
        with self.assertRaises(V1Error):
            pool.client(1, generation=1)
        self.assertIsNot(first, pool.site(1))
        self.assertIsNot(client, pool.client(1))
        with self.db.write_transaction(notify=False) as conn:
            conn.execute("UPDATE pt_site_connection SET enabled=0")
            conn.execute("UPDATE pt_downloader SET enabled=0")
        with self.assertRaises(V1Error):
            pool.site(1)
        with self.assertRaises(V1Error):
            pool.client(1)

    def test_missing_secrets_never_fall_back_to_anonymous(self):
        """配置声明了私有引用但密钥不可用时，禁止以空密码发起外部请求。"""
        with self.db.write_transaction(notify=False) as conn:
            conn.execute("UPDATE pt_downloader SET credential_ref='missing'")
        with self.assertRaises(V1Error):
            pt_runtime.Adapters(self.state).client(1)

    def test_activation_and_readonly(self):
        """迁移完成前不拉起服务，只读副本只加载路径。"""
        with patch.object(pt_runtime, '_bind_paths'), patch.object(pt_runtime, 'Workers') as factory:
            pt_runtime.start(self.state)
            factory.assert_not_called()
            self.state.ledger_background_ready = True
            self.state.sync = SimpleNamespace(read_only=True)
            pt_runtime.activate(self.state)
            factory.assert_not_called()
            self.state.sync.read_only = False
            pt_runtime.activate(self.state)
            pt_runtime.activate(self.state)
            factory.assert_called_once()
            factory.return_value.start.assert_called_once()
            pt_runtime.stop()
            factory.return_value.close.assert_called_once()
            self.assertFalse(self.state.pt_runtime_started)
            self.assertIsNone(self.state.pt)

    def test_recovery_blocks_submission_but_not_reconciliation(self):
        """断电恢复尚未完成时不下发新任务，独立的做种轮询继续工作。"""
        stop, wake = threading.Event(), threading.Event()
        order = []
        def recover():
            """在恢复中模拟一次新意图入队。"""
            order.append('recover')
            wake.set()
        def tick():
            """收集一次推进就终止测试。"""
            order.append('tick')
            stop.set()
        pt_runtime.run_loop(stop, wake, tick, recover=recover)
        self.assertEqual(order, ['recover', 'tick'])

    def test_no_raw_magnet_uri_and_blocked_hash(self):
        """既有磁力源只贡献公开元数据。"""
        result = dict(items=[dict(name='Title', info_hash='b' * 40, uri='private', size=100,
                                  protocol='magnet', size_text='100', attributes=[], origins=['sample'])])
        with patch('peach.magnet_chain.search', Mock(return_value=result)):
            from peach.wants_magnets import search_for
            rows = list(pt_runtime.Adapters(self.state).magnets('AB-123'))
            cached = search_for(self.state.settings.secrets_root).known_magnets('AB-123')
            self.assertTrue(cached)
        self.assertTrue(rows[0].magnet_only)
        self.assertNotIn('private', repr(rows))

    def test_metadata_is_durable_deduplicated_and_isolated(self):
        """重启接续队列，采集失败只重试元数据，不更改已绑定的视频。"""
        from peach.pt_metadata import MetadataQueue
        with self.db.write_transaction() as conn:
            conn.execute("""INSERT INTO asset(location,path,name,medium)
                         VALUES ('pt_staging','test.mp4','test.mp4','video')""")
        queue = MetadataQueue(self.state, lambda: False)
        queue.enqueue(1)
        queue.enqueue(1)
        queue = MetadataQueue(self.state, lambda: False)
        with patch.object(queue, '_collect', side_effect=TimeoutError):
            queue.tick()
        with self.db.read_connection() as conn:
            row, = conn.execute('SELECT state,results_json FROM pt_request_receipt')
            self.assertEqual(row['state'], 'pending')
            self.assertIn('retry_at', row['results_json'])
            self.assertEqual(conn.execute('SELECT name FROM asset').fetchone()[0], 'test.mp4')
        with patch.object(queue, '_collect') as collect:
            queue.tick()
            collect.assert_not_called()
            with self.db.write_transaction() as conn:
                conn.execute("UPDATE pt_request_receipt SET results_json=NULL")
            queue.tick()
            queue.tick()
            collect.assert_called_once_with(1)
        with self.db.read_connection() as conn:
            self.assertEqual(conn.execute('SELECT state FROM pt_request_receipt').fetchone()[0], 'succeeded')

    def test_staging_metadata_respects_library_policy(self):
        """定向资料任务能看到下载根，不扩大普通扫描，也不越过目标库本地策略。"""
        from peach import library_processing as processing, pt_staging
        from peach.settings_file import PeachConfig
        base = self.db.db_path.parent
        config = PeachConfig(base, base / 'cfg', present=True, locations={'local': ('L:\\Library',)},
                             mounts={'local': (str(base / 'library'),)})
        root = pt_staging.StagingRoot('src', 'lib', base / 'complete')
        with patch.object(pt_staging.REGISTRY, '_roots', (root,)), patch(
                'peach.media_identity.catalog', return_value=({'lib': {'policy': 'local'}}, {})):
            for stage, ids in [('scan', [7]), ('metadata', None), ('all', None)]:
                self.assertNotIn('pt_staging', processing._processing_locations(config, 'configured', stage, ids))
            locations = processing._processing_locations(config, 'configured', 'metadata', [7])
            self.assertEqual(locations['pt_staging'], (root.declared,))
            self.assertNotIn('pt_staging', config.locations)
            self.assertNotIn('metadata', processing._library_stages(config)(root.declared + '\\clip.mp4'))

    def test_auth_failure_survives_restart_until_explicit_probe(self):
        """新进程也要尊重认证熔断，只有显式探测可尝试重新建立会话。"""
        with self.db.write_transaction(notify=False) as conn:
            conn.execute("UPDATE pt_downloader SET capabilities_json=json_object('auth_failed',1)")
        pool = pt_runtime.Adapters(self.state)
        self.addCleanup(pool.close)
        with self.assertRaises(V1Error):
            pool.client(1)
        self.assertEqual(pool.client(1, probing=True).config.generation, 1)
