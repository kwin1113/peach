"""V11 订阅业务账本和模拟站点，重启时只保留 SQLite 与站点原数据。"""
import json
import unittest
from dataclasses import replace
from pathlib import Path
from tempfile import TemporaryDirectory

from support.ledger import fresh_ledger

from peach.pt_sites.base import SearchPage, SiteRelease, utc_now_text
from peach.pt_subscriptions import Subscriptions
from peach.repository import LedgerDatabase


class SubscriptionsTest(unittest.TestCase):
    """演员来源为实体绑定的历史发现，真实站点由只读协议夹具替代。"""

    def setUp(self):
        """77 条不同作品分两页返回，模拟上游时间不变的重放。"""
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.db = LedgerDatabase(fresh_ledger(self.root))
        self.requests = []
        now = utc_now_text()
        self.items = [SiteRelease(str(i), now, title=f"ABC-{i} 1080p", size_bytes=12, published_at=now)
                      for i in range(100, 177)]
        with self.db.write_transaction() as con:
            con.execute("INSERT INTO entity(id,kind,canonical_name,normalized_name,created_at,updated_at) "
                        "VALUES(1,'performer','test','test','t','t')")
            con.execute("INSERT INTO pt_site_connection(id,site_id,kind,name,label,profile_json,"
                        "created_at,updated_at) VALUES(1,'fake','mteam','demo','test',?,'t','t')",
                        (json.dumps(dict(uses=['latest', 'search'], tracker_hosts=['tracker.example'])),))
            con.executemany("INSERT INTO feed_discovery(id,code,discovered_at) VALUES(?,?,'t')",
                            [(i, f'ABC-{i}') for i in range(100, 177)])
            con.execute("INSERT INTO feed_discovery_entity SELECT id,1 FROM feed_discovery")
            self.rule = dict(library_id='library', object=dict(type='performer', id=1),
                             history='missing', latest_connections=['1'], search_connections=[])
            con.execute("INSERT INTO pt_subscription_rule(connection_id,entity_id,kind,rule_json,created_at,"
                        "updated_at) VALUES(1,1,'performer',?,'t','t')", (json.dumps(self.rule),))

    def latest(self, *, page=1, **kwargs):
        """在另一个连接申请写锁，以保证外部请求在事务外。"""
        with self.db.write_transaction(notify=False, timeout=0) as con:
            con.execute("BEGIN IMMEDIATE")
        self.requests.append(page)
        batch = tuple(self.items[(page-1)*40:page*40])
        return SearchPage(batch, "demo", page, page, 2, len(self.items), len(batch), complete=page*40 >= len(self.items))

    def restart(self, **options):
        """每次均重建调度服务，不保留内存去重集合。"""
        return Subscriptions(self.db, site=lambda *args, **kw: self, **options)

    def test_77_targets_survive_restart_after_each_batch(self):
        """先收齐两页，派发上限只限制每次处理的目标数。"""
        for left in (57, 37, 17, 0):
            self.restart().tick()
            with self.db.read_connection() as con:
                self.assertEqual(con.execute("SELECT count(*) FROM pt_target").fetchone()[0], 77)
                counts = dict(con.execute("SELECT outcome,count(*) FROM pt_subscription_decision GROUP BY outcome"))
                self.assertEqual((counts.get('pending', 0), counts.get('notify')), (left, 77-left))
        self.assertEqual(self.requests, [1, 2])

    def test_incomplete_page_preserves_cursor_and_replays_with_no_duplicates(self):
        """协议层滤掉无身份条目后必须整页回滚，重新读取第二页。"""
        original = self.items[57]
        self.items[57] = replace(original, remote_id="")
        self.restart().tick()
        with self.db.read_connection() as con:
            self.assertEqual(con.execute("SELECT count(*) FROM pt_release_observation").fetchone()[0], 40)
            self.assertEqual(json.loads(con.execute("SELECT cursor_json FROM pt_subscription_rule")
                                        .fetchone()[0])['1']['page'], 2)
        self.items[57] = original
        self.restart().tick()
        self.assertEqual(self.requests, [1, 2, 2])
        with self.db.read_connection() as con:
            self.assertEqual(con.execute("SELECT count(*) FROM pt_subscription_decision").fetchone()[0], 77)

    def test_pinned_releases_match_but_never_advance_watermark(self):
        """首页全置顶仍应进入第二页。"""
        self.items[:40] = [replace(x, topping_level=1, published_at="2099-01-01T00:00:00.000Z")
                           for x in self.items[:40]]
        self.restart().tick()
        with self.db.read_connection() as con:
            cursor = json.loads(con.execute("SELECT cursor_json FROM pt_subscription_rule").fetchone()[0])
            self.assertEqual(cursor["1"]["watermark"], self.items[-1].published_at)
            self.assertEqual(con.execute("SELECT count(*) FROM pt_target").fetchone()[0], 77)

    def test_rss_fetch_shared_replay_and_changed_event(self):
        """同账号多条规则只读一次。同 GUID 更新必须可见，旧事件的重放不重复入队。"""
        from datetime import UTC, datetime, timedelta
        import httpx
        from peach.pt_sites.torznab import RssFeedAdapter
        from uuid import uuid4
        from peach.pt_sites.base import ConnectionKind, SiteConnectionConfig
        # 分片运行时其他测试模块可能不在搜索路径中。独立账号也能隔离进程级缓存。
        account = f"rss-{uuid4().hex[:8]}"
        endpoint = "https://rss.example-test.net/feed"
        config = SiteConnectionConfig(site_id="rss:rss.example-test.net", kind=ConnectionKind.RSS,
                                      name=account, label=account, account_key=account,
                                      endpoint_profile=endpoint, profile={"endpoint": endpoint})
        document = (Path(__file__).parent/"fixtures/pt_sites/rss-feed.xml").read_bytes().replace(b"GHI-012", b"ABC-100")

        def feed(request):
            """只允许读取列表。"""
            self.requests.append(request.url.path)
            return httpx.Response(200, content=document)

        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET kind='rss'")
            con.execute("INSERT INTO pt_subscription_rule(connection_id,entity_id,kind,rule_json,created_at,"
                        "updated_at) VALUES(1,1,'performer',?,'t','t')", (json.dumps(self.rule),))
        adapter = RssFeedAdapter(config, transport=httpx.MockTransport(feed))
        now = datetime.now(UTC)
        scheduler = Subscriptions(self.db, site=lambda *a, **k: adapter, clock=lambda: now)
        for expected in (2, 2, 4):
            now += timedelta(hours=1)
            if expected == 4:
                document = document.replace(b'1080p', b'2160p')
            scheduler.tick()
            with self.db.read_connection() as con:
                self.assertEqual(con.execute("SELECT count(*) FROM pt_subscription_decision "
                                             "WHERE outcome='notify'").fetchone()[0], expected)
        self.assertEqual(self.requests, ['/feed']*3)


    def configure_auto(self, **changes):
        """模拟用户已完成手动探测、取种和归属确认，使用真实意图事务和离线预检。"""
        from types import SimpleNamespace
        from unittest.mock import patch
        config = SimpleNamespace(storage_roots={"lib":{"library_id":"library"}})
        settings = patch("peach.settings_file.active",return_value=config)
        settings.start()
        self.addCleanup(settings.stop)
        from peach.pt_capacity import CapacityBudgeter
        from peach.pt_intents import IntentEngine
        self.rule.update(transports=["torrent"], downloader_id="1", mapping_id="1", strategy="index_in_place", timezone="Asia/Shanghai",
                         daily_bytes=30*1024**3, daily_count=10,
                         binding=dict(sources={"1":1}, route=[1,1,1], auto_allowed=True))
        self.rule.update(changes)
        with self.db.write_transaction() as con:
            con.execute("INSERT INTO pt_downloader(name,label,driver,endpoint,created_at,updated_at) "
                        "VALUES('qb','qb','qbittorrent','https://client.invalid','t','t')")
            con.execute("INSERT INTO pt_path_mapping(downloader_id,version,remote_root,source_root_id,"
                        "library_root_id,mode,created_at,updated_at) VALUES(1,1,'/test','src','lib','local','t','t')")
            con.execute("UPDATE pt_site_connection SET capabilities_json=?,profile_json=?",
                        (json.dumps(dict(probe=dict(ok=True), verified_submission=1)),
                         json.dumps(dict(uses=['search','latest','auto'], tracker_hosts=['tracker.example']))))
            con.execute("UPDATE pt_subscription_rule SET mode='auto',rule_json=?,preview_digest='confirmed'",
                        (json.dumps(self.rule),))
        return IntentEngine(self.db.db_path, site=lambda *a,**k:self, client=None,
                            source_root=lambda _:self.root, capacity=CapacityBudgeter())

    def test_subscription_inherits_authorized_automatic_link(self):
        """追新规则命中同一映射时也必须留下硬链接策略。"""
        engine = self.configure_auto()
        with self.db.write_transaction() as con:
            con.execute("""UPDATE pt_path_mapping SET mode='hardlink',
                           probe_result_json='{"generation":1,"auto_hardlink":true,"checks":[{"name":"hardlink","state":"ok"}]}'
                           WHERE id=1""")
        self.items = self.items[:1]
        self.restart(intents=engine).tick()
        with self.db.read_connection() as con:
            self.assertEqual(con.execute("SELECT strategy FROM pt_download_intent").fetchone()[0], "hardlink")

    def test_only_one_intent_for_two_18_gib_hits(self):
        """预算 30 GiB，不能在重启后对同一轮事件重复扣费或接受第二个 18 GiB。"""
        engine = self.configure_auto()
        self.items = [replace(r,size_bytes=18*1024**3) for r in self.items[:2]]
        for _ in range(2):
            self.restart(intents=engine).tick()
        with self.db.read_connection() as con:
            self.assertEqual(con.execute("SELECT count(*) FROM pt_download_intent").fetchone()[0], 1)
            decisions = list(map(tuple, con.execute("SELECT intent_id,reason_code FROM pt_subscription_decision "
                                                    "ORDER BY id")))
            self.assertEqual(decisions, [(1,"ACCEPTED"),(None,"BUDGET_EXHAUSTED")])


    def test_two_rules_share_single_intent_and_pause_stops_acquisition(self):
        """两个订阅命中同一目标，暂停发起方后已排队记录不得开始取种。"""
        engine = self.configure_auto()
        self.items = self.items[:1]
        with self.db.write_transaction() as con:
            con.execute("INSERT INTO pt_subscription_rule(connection_id,entity_id,kind,rule_json,mode,"
                        "preview_digest,created_at,updated_at) VALUES(1,1,'performer',?,'auto','ok','t','t')",
                        (json.dumps(self.rule),))
        self.restart(intents=engine).tick()
        with self.db.write_transaction() as con:
            self.assertEqual(list(map(tuple, con.execute("SELECT intent_id,reason_code FROM pt_subscription_decision "
                                                         "ORDER BY id"))), [(1,"ACCEPTED"),(1,"SHARED")])
            con.execute("UPDATE pt_subscription_rule SET enabled=0,revision=2 WHERE id=1")
        engine.tick()
        with self.db.read_connection() as con:
            self.assertEqual(con.execute("SELECT attempt_count FROM pt_download_intent").fetchone()[0], 0)


    def test_missing_work_uses_persisted_backoff_and_retries_without_acquiring(self):
        """站点暂时没有该作品，按 6 / 24 / 72 / 168 小时复查。"""
        from datetime import UTC, datetime, timedelta
        now = datetime.now(UTC)
        self.rule.update(object=dict(type="work", code="ABC-123"), search_connections=["1"], latest_connections=[])
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_subscription_rule SET kind='work',entity_id=NULL,rule_json=?",
                        (json.dumps(self.rule),))
        self.items = []
        for n,hours in enumerate((6,24,72,168),1):
            self.restart(clock=lambda now=now: now).tick()
            self.assertEqual(self.requests, ["ABC-123"]*n)
            now += timedelta(hours=hours, seconds=-1)
            self.restart(clock=lambda now=now: now).tick()
            self.assertEqual(len(self.requests), n)
            now += timedelta(seconds=1)
        self.items = [SiteRelease("1", utc_now_text(now), title="ABC-123 1080p", size_bytes=5)]
        self.restart(clock=lambda now=now: now).tick()
        with self.db.read_connection() as con:
            self.assertEqual(con.execute("SELECT outcome FROM pt_subscription_decision ORDER BY id DESC LIMIT 1")
                             .fetchone()[0], "notify")

    def search(self, query, **kwargs):
        """历史关键词查询只回当前一页，列表外不提供取种接口。"""
        self.requests.append(query)
        return SearchPage(tuple(self.items), "demo", 1,1,1,len(self.items),len(self.items),complete=True)


    def test_new_only_baseline_and_verified_free_required(self):
        """首轮建立基线，之后未验证折扣、即将过期和已付费都不能自动通过。"""
        from datetime import UTC, datetime, timedelta
        now = datetime.now(UTC)
        engine = self.configure_auto(history="new_only", require={"free_only":True,"promo_margin_s":300})
        self.items = [replace(self.items[0], download_factor="0",promo_end_kind="indefinite",
                              promo_evidence={"reason":"indefinite_verified"})]
        self.restart(clock=lambda now=now: now,intents=engine).tick()
        with self.db.read_connection() as con:
            self.assertEqual(con.execute("SELECT count(*) FROM pt_download_intent").fetchone()[0],0)
        now += timedelta(hours=1)
        update = replace(self.items[0], published_at=utc_now_text(now),observed_at=utc_now_text(now))
        self.items += [replace(update, remote_id="101",title="ABC-101",promo_evidence={}),
                       replace(update, remote_id="102",title="ABC-102",promo_end_kind="fixed",
                               promo_until=utc_now_text(now+timedelta(seconds=2))),
                       replace(update, remote_id="103",title="ABC-103",download_factor="1"),
                       replace(update, remote_id="104",title="ABC-104")]
        self.restart(clock=lambda now=now: now,intents=engine).tick()
        with self.db.read_connection() as con:
            self.assertEqual([r[0] for r in con.execute("SELECT code_key FROM pt_target WHERE target_state='reserved'")],
                             ["ABC-104"])


    def test_partial_collection_holds_auto_until_next_success(self):
        """拒绝未授权的部分结果。第二页受限时不消费第一页的自动候选，复查后续跑。"""
        engine = self.configure_auto(daily_count=1)
        original = self.items[56]
        self.items[56] = replace(original, remote_id="")
        self.restart(intents=engine).tick()
        with self.db.read_connection() as con:
            self.assertEqual(con.execute("SELECT count(*) FROM pt_download_intent").fetchone()[0],0)
        self.items[56] = original
        self.restart(intents=engine).tick()
        with self.db.read_connection() as con:
            self.assertEqual(con.execute("SELECT count(*) FROM pt_download_intent").fetchone()[0],1)


    def test_merge_migrates_rule_body_and_cancels_old_decisions(self):
        """合并实体时外键、规则正文和未决资格必须同时更新。"""
        from peach import entities
        self.restart().tick()
        with self.db.write_transaction() as con:
            con.execute("INSERT INTO entity(id,kind,canonical_name,normalized_name,created_at,updated_at) "
                        "VALUES(2,'performer','kept','kept','t','t')")
            entities.merge_entity(con,source_id=1,target_id=2,source_name='test',alias_source='local')
            self.assertEqual(con.execute("SELECT json_extract(rule_json,'$.object.id') "
                                         "FROM pt_subscription_rule").fetchone()[0],2)
            self.assertEqual(con.execute("SELECT count(*) FROM pt_subscription_decision "
                                         "WHERE outcome='pending'").fetchone()[0],0)


    def actor_page(self, page, total):
        """生成与已登记资料源相同的列表结构，实际解析器负责提取条目与总数。"""
        batch = self.items[40:] if page == 2 else self.items[:40]
        html = f'<span class="section-meta">{total} 部影片</span>'
        for item in batch:
            html += (f'<a href="/v/{item.remote_id}" class="box"><div class="video-title">'
                     f'<strong>ABC-{item.remote_id}</strong></div><div class="meta">2026-12-15</div></a>')
        return html.encode()

    def test_actor_count_changes_between_pages_then_stabilizes(self):
        """跨页数量变化导致原断点失效，下一轮须能重建覆盖区间且不重复登记。"""
        from datetime import UTC, datetime, timedelta
        from peach import feeds
        calls = []

        def read(url):
            """首页总数在翻页时已变化，第二轮稳定在 77 条。"""
            page = 2 if 'page=2' in url else 1
            calls.append(page)
            total = 78 if len(calls) == 1 else 77
            return self.actor_page(page, total)

        with self.db.write_transaction() as con:
            con.execute("DELETE FROM feed_discovery")
            feeds.add_source(con, url="https://example.invalid/actors/A", entity_id=1)
        now = datetime.now(UTC)
        self.restart(actor_page=read, clock=lambda: now).tick()
        with self.db.read_connection() as con:
            self.assertEqual(con.execute('SELECT count(*) FROM feed_discovery').fetchone()[0], 40)
        self.restart(actor_page=read, clock=lambda: now + timedelta(days=2)).tick()
        self.assertEqual(calls, [1, 2, 1, 2])
        with self.db.read_connection() as con:
            self.assertEqual(con.execute('SELECT count(*) FROM feed_discovery').fetchone()[0], 77)
            cursor = json.loads(con.execute('SELECT cursor_json FROM pt_subscription_rule').fetchone()[0])
            self.assertTrue(cursor['actor:1']['complete'])

    def test_actor_missing_history_reads_all_pages_before_pt_matching(self):
        """演员历史通过已注册资料源的真实解析器，两页各 40 / 37 条后参与站点匹配。"""
        from peach import feeds
        calls = []

        def read(url):
            """授权资料站的合成 HTML，不访问公网。"""
            calls.append(url)
            return self.actor_page(2 if "page=2" in url else 1, 77)

        with self.db.write_transaction() as con:
            con.execute("DELETE FROM feed_discovery")
            feeds.add_source(con, url="https://example.invalid/actors/A", entity_id=1)
        self.restart(actor_page=read).tick()
        self.assertEqual(calls, ["https://example.invalid/actors/A","https://example.invalid/actors/A?page=2"])
        with self.db.read_connection() as con:
            self.assertEqual(con.execute("SELECT count(*) FROM pt_target").fetchone()[0],77)
            self.assertEqual(con.execute("SELECT count(*) FROM pt_subscription_decision "
                                         "WHERE outcome='pending'").fetchone()[0],57)


    def test_inventory_and_legacy_download_prevent_another_intent(self):
        """旧任务在途和账本里的已满足版本不能再次自动下载。"""
        engine = self.configure_auto()
        self.items = self.items[:2]
        with self.db.write_transaction() as con:
            con.execute("INSERT INTO download_task(provider,source_uri,target,code,state,updated_at)"
                        "VALUES('old','x','x','ABC-100','submitted','t')")
            con.execute("INSERT INTO pt_target(library_id,code_key,target_state,created_at,updated_at)"
                        "VALUES('library','ABC-101','satisfied','t','t')")
        self.restart(intents=engine).tick()
        with self.db.read_connection() as con:
            self.assertEqual(con.execute("SELECT count(*) FROM pt_download_intent").fetchone()[0],0)
            self.assertEqual([r[0] for r in con.execute("SELECT reason_code FROM pt_subscription_decision ORDER BY id")],
                             ["IN_PROGRESS","ALREADY_OWNED"])


    def test_unreleased_want_joins_target_without_early_search(self):
        """未发行作品保留已有关联，不能消耗站点搜索配额。"""
        self.rule.update(object=dict(type="work",code="ABC-123"),search_connections=["1"],latest_connections=[])
        with self.db.write_transaction() as con:
            con.execute("INSERT INTO want_item(code,code_key,origin,release_date,created_at,updated_at) "
                        "VALUES('ABC-123','ABC-123','code','2099-01-01','t','t')")
            con.execute("UPDATE pt_subscription_rule SET kind='work',rule_json=?",(json.dumps(self.rule),))
        self.restart().tick()
        self.assertEqual(self.requests,[])
        with self.db.read_connection() as con:
            self.assertEqual(tuple(con.execute("SELECT target_state,want_item_id FROM pt_target").fetchone()),
                             ("waiting_release",1))


    def test_restart_drains_pending_first_without_new_fetch(self):
        """重启时若已有待派发记录，先消费本地批次，不因上游也到期而阻塞。"""
        self.restart().tick()
        from datetime import UTC, datetime, timedelta
        self.restart(clock=lambda:datetime.now(UTC)+timedelta(hours=1)).tick()
        self.assertEqual(self.requests,[1,2])
        with self.db.read_connection() as con:
            self.assertEqual(con.execute("SELECT count(*) FROM pt_subscription_decision WHERE outcome='pending'")
                             .fetchone()[0],37)


    def test_unchanged_release_reconsidered_when_performer_link_appears(self):
        """资料补全后，原先同一条未匹配的发布应以已确认的新关系重新评估。"""
        from datetime import UTC, datetime, timedelta
        self.items = self.items[:1]
        with self.db.write_transaction() as con:
            con.execute("DELETE FROM feed_discovery_entity WHERE discovery_id=100")
        self.restart().tick()
        with self.db.write_transaction() as con:
            con.execute("INSERT INTO feed_discovery_entity VALUES(100,1)")
        self.restart(clock=lambda:datetime.now(UTC)+timedelta(hours=1)).tick()
        with self.db.read_connection() as con:
            self.assertEqual([r[0] for r in con.execute("SELECT reason_code FROM pt_subscription_decision ORDER BY id")],
                             ["NO_MATCH","MATCHED"])


    def test_conflicting_automatic_rules_move_target_to_review(self):
        """较宽规则不能替更严格的规则宣布达标。"""
        engine = self.configure_auto()
        self.items = self.items[:1]
        strict = dict(self.rule,require={"min_height":2160})
        with self.db.write_transaction() as con:
            con.execute("INSERT INTO pt_subscription_rule(connection_id,entity_id,kind,rule_json,mode,"
                        "preview_digest,created_at,updated_at) VALUES(1,1,'performer',?,'auto','ok','t','t')",
                        (json.dumps(strict),))
        self.restart(intents=engine).tick()
        with self.db.read_connection() as con:
            self.assertEqual(con.execute("SELECT count(*) FROM pt_download_intent").fetchone()[0],0)
            self.assertEqual(con.execute("SELECT target_state FROM pt_target").fetchone()[0],"review")


class SubscriptionRoutes(unittest.IsolatedAsyncioTestCase):
    """真实应用入口，空白临时库中预置一条用户搜索留下的样本。"""

    async def asyncSetUp(self):
        """只替换外部配置，应用内鉴权、回执、分页和事务均照常执行。"""
        import httpx
        from unittest.mock import patch
        from peach.api import create_app
        from peach.config import PeachSettings
        from peach.pt_search import save_observation

        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        app = create_app(PeachSettings(configured=True, db_path=fresh_ledger(root), follow_state_root=root/'state'))
        self.addCleanup(app.state.http_transport.close)
        self.addCleanup(app.state.web_contract.stop_background_jobs)
        self.state = app.state
        app.state.v1_authenticator = lambda request: None
        app.state.ledger_background_ready = True
        self.client = httpx.AsyncClient(transport=httpx.ASGITransport(app=app),
                                        base_url='http://127.0.0.1/api/v1/subscriptions')
        self.addAsyncCleanup(self.client.aclose)
        self.db = app.state.database
        self.patch = patch("peach.media_libraries.libraries", return_value=[{"id":"lib", "name":"Demo"}])
        self.patch.start()
        self.addCleanup(self.patch.stop)
        with self.db.write_transaction() as con:
            con.execute("INSERT INTO pt_site_connection(id,site_id,kind,name,label,profile_json,"
                        "created_at,updated_at) VALUES(1,'fake','mteam','test','demo',?,'t','t')",
                        (json.dumps(dict(uses=['latest', 'search'])),))
            save_observation(con, 1, SiteRelease("123", utc_now_text(), title="ABC-123 1080p", size_bytes=12))
        self.draft = dict(library_id='lib', sample_window='7d', rule=dict(object=dict(type='work', code='ABC-123'),
                         history='missing', search_connections=['1'], require=dict(min_height=720)))

    async def test_preview_is_read_only_and_bound_to_sample(self):
        """试算只读样本，无站点或下载器实例也可使用，拒绝注入外部地址。"""
        response = await self.client.post("preview", json=self.draft)
        self.assertEqual(response.status_code, 200, response.text)
        data = response.json()
        self.assertEqual((data['matched'], data['unknown'], data['estimated_bytes'], data['auto_allowed']),
                         (1, 0, 12, False))
        self.assertEqual(data['examples'][0]['code'], "ABC-123")
        self.assertIn("request_id", data)
        with self.db.read_connection() as con:
            self.assertEqual(con.execute("SELECT count(*) FROM pt_target").fetchone()[0], 0)
            self.assertEqual(con.execute("SELECT count(*) FROM pt_subscription_rule").fetchone()[0], 0)
        self.draft['rule']['url'] = 'https://unsafe.invalid'
        self.assertEqual((await self.client.post("preview", json=self.draft)).status_code, 422)

    async def test_save_replay_pause_and_resume(self):
        """先确认摘要再建档，旧页面不能撤销暂停，重放同一命令返回第一次响应。"""
        preview = (await self.client.post("preview", json=self.draft)).json()
        save = dict(preview_id=preview["preview_id"], rule_digest=preview["rule_digest"],
                    idempotency_key="create-subscription-001")
        url = "/api/v1/subscriptions"
        response = await self.client.post("http://127.0.0.1"+url, json=save)
        self.assertEqual(response.status_code, 201, response.text)
        first = response.json()
        self.assertEqual((first['mode'], first['revision']), ('notify', 1))
        self.assertEqual((await self.client.post("http://127.0.0.1"+url, json=save)).json(), first)
        self.assertEqual((await self.client.post("http://127.0.0.1"+url, json={**save, "mode":"auto"})).status_code,409)
        self.assertEqual((await self.client.get("http://127.0.0.1"+url+"?library_id=lib")).json()['items'][0]['id'],
                         first['id'])
        self.assertTrue((await self.client.get(first['id'])).json()['preview_valid'])
        for rev, enabled, status in ((1,False,200), (1,True,409), (2,True,200)):
            result = await self.client.patch(first["id"], json=dict(expected_revision=rev, enabled=enabled))
            self.assertEqual(result.status_code, status)
        self.assertEqual((await self.client.get(first["id"]+"/decisions")).json()["items"], [])
        self.assertEqual((await self.client.patch(first["id"], json=dict(expected_revision=3, mode="auto"))).status_code,
                         409)

    async def test_status_distinguishes_search_and_latest_authorizations(self):
        """追新与关键词搜索用途分别列出，不给只读账号暴露地址。"""
        result = (await self.client.get("http://127.0.0.1/api/v1/status")).json()
        self.assertEqual(result["subscription_connections"], [{"id":"1","kind":"mteam","label":"demo",
                                                               "enabled":True,"uses":["latest","search"]}])

    async def test_history_keeps_rule_and_counts_after_edit(self):
        """规则改动后，旧决策仍有当时的条件和对应作品。"""
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET cooldown_until='2099-01-01T00:00:00.000Z'")
        preview = (await self.client.post("preview",json=self.draft)).json()
        self.assertEqual(preview['unavailable_connections'],["1"])
        with self.db.write_transaction() as con:
            con.execute("UPDATE pt_site_connection SET cooldown_until=NULL")
        save = dict(preview_id=preview["preview_id"], rule_digest=preview["rule_digest"],
                    idempotency_key="history-subscription-001")
        first = (await self.client.post("http://127.0.0.1/api/v1/subscriptions",json=save)).json()
        self.assertEqual(first["object_label"], "ABC-123")
        self.assertEqual(first["target_counts"]["missing"], 1)
        Subscriptions(self.db,site=lambda *a,**kw:self).tick()
        await self.client.patch(first["id"],json=dict(expected_revision=1,enabled=False))
        history = (await self.client.get(first["id"]+"/decisions?limit=1")).json()
        self.assertEqual(history["items"][0]["rule"]["require"]["min_height"],720)

    def search(self, query, **kwargs):
        """模拟无匹配资源，不能用其他条件冒充成功。"""
        return SearchPage((), "demo", 1,1,1,0,0,complete=True)

    async def test_automation_requires_current_same_library_mapping_and_available_source(self):
        """探测与历史手动确认不允许跨库提交，冷却中必须关闭自动权限。"""
        from types import SimpleNamespace
        from unittest.mock import patch
        config = SimpleNamespace(storage_roots={"dst":{"library_id":"other"}})
        with self.db.write_transaction() as con:
            con.execute("INSERT INTO pt_downloader(name,label,driver,endpoint,created_at,updated_at) "
                        "VALUES('qb','qb','qbittorrent','https://client.invalid','t','t')")
            con.execute("INSERT INTO pt_path_mapping(downloader_id,version,remote_root,source_root_id,"
                        "library_root_id,mode,created_at,updated_at) VALUES(1,1,'/test','src','dst','local','t','t')")
            con.execute("UPDATE pt_site_connection SET capabilities_json=?,profile_json=?",
                        (json.dumps(dict(probe=dict(ok=True),verified_submission=1)),
                         json.dumps(dict(uses=['search','auto'],tracker_hosts=['tracker.example']))))
        self.draft["rule"].update(downloader_id="1",mapping_id="1")
        with patch("peach.settings_file.active",return_value=config):
            self.assertEqual((await self.client.post("preview",json=self.draft)).status_code,409)
            config.storage_roots["dst"]["library_id"] = "lib"
            valid = (await self.client.post("preview",json=self.draft)).json()
            self.assertTrue(valid["auto_allowed"])
            # 已验证过手动投递的老站点也可使用预设，仍然必须遵守冷却。
            with self.db.write_transaction() as con:
                con.execute("UPDATE pt_site_connection SET profile_json=json_remove(profile_json,'$.tracker_hosts')")
            self.assertTrue((await self.client.post("preview", json=self.draft)).json()["auto_allowed"])
            with self.db.write_transaction() as con:
                con.execute("UPDATE pt_site_connection SET cooldown_until='2099-01-01T00:00:00.000Z'")
            self.assertFalse((await self.client.post("preview",json=self.draft)).json()["auto_allowed"])
            save = dict(preview_id=valid["preview_id"],rule_digest=valid["rule_digest"],mode="auto",
                        idempotency_key="auto-subscription-0001")
            self.assertEqual((await self.client.post("http://127.0.0.1/api/v1/subscriptions",json=save)).status_code,409)

    async def test_runtime_restores_intent_budget_before_consuming_subscriptions(self):
        """写入端尚未恢复在途额度时，订阅不能抢先派发。"""
        from peach.pt_runtime import Workers
        rule = {**self.draft['rule'], "library_id":"lib", "latest_connections":[], "search_connections":[]}
        with self.db.write_transaction() as con:
            con.execute("INSERT INTO pt_subscription_rule(connection_id,kind,rule_json,created_at,updated_at) "
                        "VALUES(1,'work',?,'t','t')",(json.dumps(rule),))
            con.execute("INSERT INTO pt_target(library_id,code_key,target_state,created_at,updated_at) "
                        "VALUES('lib','ABC-123','waiting_match','t','t')")
            evidence = dict(code="ABC-123",connection_id="1",release=dict(remote_id="123",title="ABC-123 1080p",
                                                                          observed_at=utc_now_text(),size_bytes=12))
            con.execute("INSERT INTO pt_subscription_decision(rule_id,rule_revision,source_key,observation_id,target_id,"
                        "evidence_json,outcome,reason_code,decided_at,created_at) VALUES(1,1,'event',1,1,?,"
                        "'pending','PENDING','t','t')",(json.dumps(evidence),))
        workers = Workers(self.state)
        self.addCleanup(workers.close)
        workers.subscription_tick()
        self.assertEqual((await self.client.get("1/decisions")).json()['items'][0]['outcome'],"pending")
        workers.recover_intents()
        workers.subscription_tick()
        self.assertEqual((await self.client.get("1/decisions")).json()['items'][0]['outcome'],"notify")
