"""应用级 PT 服务。迁移期间只装保护边界，账本可写后才恢复意图和轮询做种。"""
from __future__ import annotations

from dataclasses import replace
from datetime import UTC, datetime
import json
import logging
import os
import re
import threading
import time

from . import pt_clients
from .follow_secrets import credential_store_for
from .migrations import readonly_recovery_active
from .pt_sites import MTeamAdapter, RssFeedAdapter, SiteConnectionConfig, SiteRelease, TorznabAdapter
from .pt_sites.base import utc_now_text
from .pt_types import DEPENDENCY_OFFLINE, LOGIN_REQUIRED, REVISION_CONFLICT, V1Error

_LOG = logging.getLogger(__name__)
_LOCK = threading.RLock()
_STATE = None
COMPONENTS: dict[str, str] = {}


class Adapters:
    """按实例隔离会话、授权和熔断器。地址缓存只在同一修订内复用。"""

    def __init__(self, state):
        """仅保留本机密钥仓库的引用，不把 PT 连接授权同步到共享目录。"""
        self.database = state.database
        self.root = state.settings.secrets_root
        self.magnet_root = getattr(getattr(state, "web_contract", None), "follow_secrets_root", self.root)
        self.credentials = credential_store_for(self.root)
        self._lock = threading.Lock()
        self._sites = {}
        self._clients = set()

    def _secret(self, row):
        """显式设置过认证的服务不能在凭据丢失后退化成匿名请求。"""
        if not row['credential_ref']:
            return {}
        record = self.credentials.load(row['credential_ref'])
        if not record or not record.values:
            raise V1Error(LOGIN_REQUIRED, status_code=401)
        return record.values

    def _row(self, query, key, column, expected):
        """每次操作重读启停、修订和代次，拒绝旧意图误投到新实例。"""
        with self.database.read_connection() as conn:
            row = conn.execute(query, (int(key),)).fetchone()
        if not row or not row['enabled']:
            raise V1Error(DEPENDENCY_OFFLINE, status_code=503)
        if expected is not None and row[column] != expected:
            raise V1Error(REVISION_CONFLICT, status_code=409, current_revision=row['revision'])
        return row

    def site(self, connection_id, *, revision=None):
        """搜索与取种必须共用实例，Torznab 的临时地址不会写进观测行。"""
        with self._lock:
            row = self._row('SELECT * FROM pt_site_connection WHERE id=?', connection_id,
                            'revision', revision)
            cached = self._sites.get(row['id'])
            # 额度单独修订，变更时重建适配器，保留进行中下载绑定的连接修订。
            key = (row['revision'], json.loads(row['budget_json']).get('limits_revision', 0))
            if cached and cached[0] == key:
                return cached[1]
            config = SiteConnectionConfig.from_row(row)
            secret = self._secret(row)
            if row['kind'] == 'mteam':
                adapter = MTeamAdapter(config, secret.get('x_api_key') or secret.get('api_key'),
                                       proxy_root=self.root)
            elif row['kind'] == 'torznab':
                adapter = TorznabAdapter(config, secret.get('api_key'), proxy_root=self.root)
            else:
                # 含授权参数的订阅地址只在本机内存组装。
                config = replace(config, endpoint_profile=secret.get("feed_url") or config.endpoint_profile)
                adapter = RssFeedAdapter(config, proxy_root=self.root)
            self._sites[row['id']] = (key, adapter)
            return adapter

    def client(self, downloader_id, *, generation=None, probing=False):
        """下载器实例启停与地址、代次以当前账本为准，协议层按完整配置复用连接。"""
        with self._lock:
            row = self._row('SELECT * FROM pt_downloader WHERE id=?', downloader_id,
                            'generation', generation)
            if not probing and json.loads(row['capabilities_json'] or '{}').get('auth_failed'):
                raise V1Error(LOGIN_REQUIRED, status_code=401)
            secret = self._secret(row)
            config = pt_clients.DownloaderConfig(
                row['id'], row['driver'], row['endpoint'], name=row['name'], label=row['label'],
                username=secret.get('username', ''), password=secret.get('password', ''),
                generation=row['generation'], revision=row['revision'])
            self._clients.add(row['id'])
            return pt_clients.adapter_for(config)

    def magnets(self, query):
        """只查询既有磁力链，避免重复请求已迁入的索引器。私有地址不返回给搜索会话。"""
        from .wants_magnets import search_for
        with self.database.read_connection() as conn:
            blocked = {r[0] for r in conn.execute(
                'SELECT info_hash FROM download_task WHERE blocked_at IS NOT NULL')}
        result = search_for(self.magnet_root).query(query)
        if result.get('state') != 'ready' or (not result['items'] and result.get('complete') is False):
            raise V1Error(DEPENDENCY_OFFLINE, status_code=503)
        return [SiteRelease(item['info_hash'], utc_now_text(), title=item['name'],
                            size_bytes=item.get('size_bytes'), magnet_only=True)
                for item in result['items'] if item.get('protocol') == 'magnet' and item.get('info_hash')
                and item['info_hash'] not in blocked]

    def close(self):
        """关闭本运行时用过的下载器，清除含临时地址的内存缓存。"""
        with self._lock:
            for key in self._clients:
                pt_clients.reset_adapters(key)
            self._sites.clear()
            self._clients.clear()


def run_loop(stop, wake, tick, *, recover=None, interval=1):
    """每条循环单独串行执行。恢复失败时只能重试恢复，不能越过恢复直接下发。"""
    while not stop.is_set():
        wake.clear()
        try:
            if recover is not None:
                recover()
                recover = None
            if not stop.is_set():
                tick()
        except Exception as error:
            # 外部异常可能包含凭据、下载地址或私有路径，只记录异常种类。
            _LOG.warning('PT worker %s deferred (%s)', threading.current_thread().name,
                         type(error).__name__)
            stop.wait(5)
        if not stop.is_set():
            wake.wait(interval)


def _writable(state):
    """仅当前账本写入端执行轮询、提交与采集。"""
    return (state.ledger_background_ready and not state.database.corrupted
            and not getattr(state.sync, 'read_only', False) and not readonly_recovery_active())


class Workers:
    """写入端的独立意图、做种与元数据运行件，应用实例拥有全部线程。"""

    def __init__(self, state):
        """传递工厂而非固定连接，配置变更后下一次调用即可看见。"""
        from apscheduler.schedulers.background import BackgroundScheduler
        from .pt_subscriptions import Subscriptions
        from .pt_intents import IntentEngine
        from .pt_reconciler import Reconciler
        from .pt_metadata import MetadataQueue
        from .pt_search import SearchService
        from .pt_staging import REGISTRY

        self.state = state
        self.adapters = Adapters(state)
        self.stop = threading.Event()
        self.wake = threading.Event()
        self.poll = threading.Event()
        self.search = SearchService(state.database.db_path, site=self.adapters.site,
                                    magnets=self.adapters.magnets)
        self.intents = IntentEngine(state.database.db_path, site=self.adapters.site,
                                    client=self.adapters.client, source_root=self.source_root,
                                    wake=self.wake.set, paused=self.paused, mapping_check=self.mapping_check)
        self.reconciler = Reconciler(state.database, self.adapters.client, registry=REGISTRY,
                                     on_ingested=self.on_ingested)
        # 生产开启仅授权指定实例和代次，其他下载器保持原有调度。
        from .pt_rotation import Rotation
        target = os.getenv('PEACH_QB_ROTATION', '')
        self.rotation = (Rotation(state.database, self.reconciler, self.adapters.client, self.paused, target)
                         if re.fullmatch(r'[1-9][0-9]{0,8}:[1-9][0-9]{0,8}', target) else None)
        self.metadata = MetadataQueue(state, self.paused)
        self.actions = threading.Event()
        # 复制可能持续很久，不能占用下载器控制、轮询或资料采集线程。
        self.organize = threading.Event()
        self.imports = threading.Event()
        self.next_recovery = 0.0
        self.collect = threading.Event()
        self.threads = []
        self.subscriptions = Subscriptions(state.database,site=self.adapters.site,intents=self.intents,
                                           actor_page=state.subscription_reader, paused=self.paused)
        self.scheduler = BackgroundScheduler(timezone=UTC)
        self.intents_ready = threading.Event()

    def recover_intents(self):
        """只有恢复未知窗口和重建容量表均成功后才放行自动派发。"""
        self.intents.recover()
        self.intents_ready.set()
        self.imports.set()

    def resume_imports(self):
        """授权接管单独恢复，不让慢下载器阻塞做种观测和整理操作。"""
        from .pt_imports import recover
        if self.intents_ready.is_set():
            recover(self.state)

    def resume_organization(self):
        """重启、回执提交后和定期补偿时检查在途计划。引擎按已核验的文件检查点续做。"""
        from .pt_organize import recover
        recover(self.state)

    def recover_actions(self):
        """每十秒查一次未决回执，独立于下载轮询，重启后不会再次派发未知命令。"""
        from .pt_task_actions import recover
        if time.monotonic() >= self.next_recovery:
            self.next_recovery = time.monotonic() + 10
            recover(self.state)

    def on_ingested(self, asset_id):
        """在入库提交后唤醒独立的资料采集，不占用做种轮询线程。"""
        self.collect.set()

    def mapping_check(self, key, library_id):
        """提交前核对暂存区当前所属库，防止同一下载器的多个目录交叉投递。"""
        from .pt_staging import REGISTRY
        return any(row.root_id == key and row.library_id == library_id for row in REGISTRY.roots())

    def source_root(self, key):
        """供发起下载使用。只在锁外做挂载检查，保护器始终能解析冻结路径。"""
        from .pt_staging import REGISTRY
        path = REGISTRY.source_root(key)
        self.state.mount_reachability.require_mount_writable(path)
        return path

    def paused(self):
        """停止期间不再接受新操作。"""
        return self.stop.is_set() or not _writable(self.state)

    def start(self):
        """将慢站点和下载器隔离，取种限流不阻塞对账。"""
        for name, wake, tick, recovery in (
            ('pt-intents', self.wake, self.intents.tick, self.recover_intents),
            ('pt-reconciler', self.poll, self.reconciler.tick, None),
            ('pt-imports', self.imports, self.resume_imports, None),
            ('pt-organize', self.organize, self.resume_organization, None),
            ('pt-actions', self.actions, self.recover_actions, None),
            ('pt-metadata', self.collect, self.metadata.tick, None),
        ):
            thread = threading.Thread(target=run_loop, name=name, daemon=True,
                                      args=(self.stop, wake, self._checked(tick)),
                                      kwargs={'recover': self._checked(recovery) if recovery else None,
                                              'interval': 10 if wake in (self.organize, self.imports) else 1})
            self.threads.append(thread)
            thread.start()

        # 配置巡检只有一个时钟。耗时站点请求不会阻塞对账线程，错过的轮次合并处理。
        self.scheduler.add_job(self.subscription_tick, "interval", seconds=30, id="pt-subscriptions",
                               max_instances=1, coalesce=True, next_run_time=datetime.now(UTC))
        # 单独的定时作业，离线和慢响应不阻塞下载、整理或元数据采集。
        self.scheduler.add_job(self.subtitle_tick, "interval", seconds=60, id="library-subtitles",
                               max_instances=1, coalesce=True)
        if self.rotation:
            self.scheduler.add_job(self.rotation.run, "interval", seconds=30, id="pt-queue-rotation",
                                   max_instances=1, coalesce=True)
        self.scheduler.start()

    def subtitle_tick(self):
        """仅在主账本可写时运行，第三方失败不泄漏请求参数。"""
        from .library_subtitles import service
        if not self.paused():
            try:
                service(self.state).tick()
            except Exception as exc:
                _LOG.warning("Subtitle check deferred (%s)", type(exc).__name__)

    def subscription_tick(self):
        """旧想要保留其可恢复任务和来源限速，仅从统一调度入口发起。"""
        if not self.intents_ready.is_set() or self.paused():
            return
        self.state.subscription_wants()
        if not self.paused():
            self.subscriptions.tick()

    def _checked(self, operation):
        """恢复或同步切换为只读时挂起，恢复成功前保留启动屏障。"""
        def checked():
            """每次访问账本前再核实写入角色。"""
            if self.paused():
                raise V1Error(DEPENDENCY_OFFLINE, status_code=503)
            operation()
        return checked

    def close(self):
        """先阻止新工作，等待在途操作结束，再销毁适配器和路径注册表。"""
        self.stop.set()
        self.wake.set()
        self.poll.set()
        self.collect.set()
        self.actions.set()
        self.organize.set()
        self.imports.set()
        if self.scheduler.running:
            self.scheduler.shutdown(wait=True)
        self.search.close()
        for thread in self.threads:
            thread.join()
        self.adapters.close()


def _bind_paths(state):
    """只在账本完成迁移后加载映射，读副本也需要路径来播放。"""
    from .pt_staging import REGISTRY
    REGISTRY.refresh(state.database, monitor=state.mount_reachability)


def activate(state):
    """兼容首启、延迟安装和后台迁移。关停后的延迟回调不再拉起服务。"""
    with _LOCK:
        if _STATE is not state or not state.ledger_background_ready or state.pt is not None:
            return
        _bind_paths(state)
        if _writable(state):
            state.pt = Workers(state)
            state.pt.start()
            COMPONENTS.update(intents='running', reconciler='running', metadata='running', organize='running', imports='running')


def start(app_state):
    """在任何账本后台服务之前挂上原件保护，未配置时不探测或写入数据库。"""
    global _STATE
    from . import pt_protection
    from .pt_staging import REGISTRY
    with _LOCK:
        if _STATE is not None:
            return
        pt_protection.configure(app_state.database.db_path, REGISTRY.source_root)
        _STATE = app_state
        app_state.pt_runtime_started = True
        app_state.pt = None


def stop():
    """清空本次启动的状态，重复关停安全。"""
    global _STATE
    with _LOCK:
        if _STATE is None:
            return
        from . import pt_protection
        from .pt_staging import REGISTRY
        state, _STATE = _STATE, None
        if state.pt is not None:
            state.pt.close()
            state.pt = None
        state.pt_runtime_started = False
        COMPONENTS.clear()
        pt_protection.reset()
        REGISTRY.clear()


def started():
    """报告生命周期是否已经登记，服务就绪另看运行件。"""
    return _STATE is not None
