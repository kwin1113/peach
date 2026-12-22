"""下载器只读轮询与做种对账。提交与未知意图恢复由下载意图引擎独占。"""
from __future__ import annotations

import json
import logging
import threading
import time
from collections import defaultdict
from dataclasses import dataclass
from datetime import UTC, datetime
from urllib.parse import urlsplit

from . import pt_ingest
from .pt_capacity import BUDGETER
from .pt_clients import AUTH_FAILED, CIRCUIT_OPEN, DownloaderError
from . import pt_import_bindings
from .pt_staging import REGISTRY
from .pt_types import V1Error

_LOG = logging.getLogger(__name__)
FULL_INTERVAL = 6 * 3600
RETRY_INTERVAL = 60
FAILURE_LIMIT = 3
# 两轮重试加半分钟余量。即便调度器停转，也不能永远只显示同步中。
SYNC_GRACE = (FAILURE_LIMIT - 1) * RETRY_INTERVAL + 30


@dataclass(frozen=True)
class _Observation:
    """一次提交后发布的只读快照。控制权限过期与页面告警分别判断。"""

    deadline: float
    values: dict
    failures: int = 0


def _now():
    """账本时间固定为 UTC 毫秒，节流另用单调时钟。"""
    return datetime.now(UTC).isoformat(timespec='milliseconds').replace('+00:00', 'Z')


def _interval(snapshot):
    """故障、活动下载与稳定做种分别设置过期周期。"""
    if snapshot.download_state in ('unknown', 'error') or snapshot.seeding_state == 'tracker_error':
        return 60
    return 300 if snapshot.download_state == 'completed' else 15


def _trackers(snapshot, task, stamp):
    """保存站点主机名及成功观测时间；丢弃路径、口令、查询串和原始错误。"""
    previous = json.loads(task['trackers_json'])
    successes = {item.get('host'): item.get('last_success_at') for item in previous if isinstance(item, dict)}
    result = []
    for tracker in snapshot.trackers:
        host = urlsplit(tracker.url).hostname or ''
        result.append({'host': host, 'status': str(tracker.status), 'tier': tracker.tier, 'seeds': tracker.seeds,
                       'observed_at': stamp,
                       'last_success_at': stamp if tracker.status == 'working' else successes.get(host)})
    return json.dumps(result, separators=(',', ':'))


def _auth_blocked(row):
    """认证失败持久化，重启也不得绕开熔断；配置复检成功后替换能力快照。"""
    return bool(json.loads(row['capabilities_json'] or '{}').get('auth_failed'))


class Reconciler:
    """每个实例单独节流。整轮请求成功后才用结果判定任务缺失。"""

    def __init__(self, database, adapter_for, *, registry=REGISTRY, on_ingested=None, clock=time.monotonic):
        """依赖由运行时装配，网络读操作不占用 SQLite 写锁。"""
        self.database, self.adapter_for = database, adapter_for
        self.registry, self.clock = registry, clock
        self.ingest = pt_ingest.Ingest(database, registry, on_ingested)
        self._lock = threading.Lock()
        self._full = {}
        self._next = {}
        self._missing = {}
        self._details = {}
        self._scans = defaultdict(int)
        self._last = {}

    def status(self, task_id):
        """提供当前进程的观测有效期，重启后旧快照只供展示。"""
        now = self.clock()
        sample = self._last.get(task_id)
        if sample is None:
            # 首次展示时可能还在扫描。记录起点，反复刷新页面不能延长等待。
            sample = self._last.setdefault(task_id, _Observation(now, {}))
        stale = not sample.values or now >= sample.deadline
        syncing = stale and sample.failures < FAILURE_LIMIT and now < sample.deadline + SYNC_GRACE
        return dict(sample.values, stale=stale, syncing=syncing)

    def tick(self, *, force=False):
        """手动导入后可强制完整核对，不绕过认证熔断与两次缺失间隔。"""
        if not self._lock.acquire(blocking=False):
            return
        try:
            self._tick(force)
        finally:
            self._lock.release()

    def _tick(self, force):
        """只跟踪账本里活跃的任务。旧实例代次不得借新实例的身份执行动作。"""
        now = self.clock()
        with self.database.read_connection() as c:
            rows = c.execute(
                "SELECT t.*,b.binding_json,d.generation,d.capabilities_json,d.revision AS config_revision FROM pt_client_task t "
                "JOIN pt_downloader d ON t.downloader_id=d.id LEFT JOIN pt_import_binding b ON b.client_task_id=t.id "
                "WHERE d.enabled=1 AND t.active_flag=1").fetchall()
        groups = defaultdict(list)
        for row in rows:
            if (row['generation'] != row['downloader_generation']
                    or row['ownership'] != 'adopted_observe' and not pt_import_bindings.can_index(row)):
                if row['ownership'] != 'adopted_observe':
                    self._demote(row)
                continue
            if not _auth_blocked(row):
                groups[(row['downloader_id'], row['generation'])].append(dict(row))
        for key, tasks in groups.items():
            full = force or now >= self._full.get(key, 0)
            due = [r for r in tasks if full or now >= self._next.get(r['id'], 0)]
            if not due:
                continue
            try:
                self._poll(key, due, full, now)
            except (V1Error, OSError, ValueError, KeyError) as error:
                self._defer(key, due, error, self.clock())

    def _defer(self, key, tasks, error, now):
        """网络错误不清空已有观测，也不计入成功查无次数。"""
        for task in tasks:
            tid = task['id']
            self._next[tid] = now + RETRY_INTERVAL
            self.ingest.forget(tid)
            # 首次失败立即撤回操作权限，保留上次进度和最早失效时间。
            previous = self._last.get(tid, _Observation(now, {}))
            self._last[tid] = _Observation(min(now, previous.deadline), previous.values, previous.failures + 1)
        if self._full.get(key, 0) <= now:
            self._full[key] = now + RETRY_INTERVAL
        if isinstance(error, DownloaderError) and error.kind in (AUTH_FAILED, CIRCUIT_OPEN):
            with self.database.write_transaction(notify=False) as c:
                c.execute("UPDATE pt_downloader SET capabilities_json=json_set(COALESCE(capabilities_json,'{}'),"
                          "'$.auth_failed',json('true')),updated_at=? WHERE id=? AND generation=? AND revision=?",
                          (_now(), *key, tasks[0]['config_revision']))
        _LOG.warning('PT poll deferred for downloader %d (%s)', key[0], type(error).__name__)

    def _poll(self, key, tasks, full, now):
        """增量按哈希批量拉取。首次发现缺失时用完整快照再次确认。"""
        client = self.adapter_for(key[0])
        hashes = [task['info_hash'] for task in tasks]
        observed = {s.info_hash: s for s in client.list_torrents(None if full else hashes)}
        if not full and any(task['info_hash'] not in observed and task['id'] not in self._missing
                            for task in tasks):
            observed = {s.info_hash: s for s in client.list_torrents()}
            full = True
        results = []
        for task in tasks:
            info_hash = task['info_hash']
            snap = observed.get(info_hash)
            # 首次确认缺失后的第二次精确探测至少相隔 30 秒。
            absent = self._missing.get(task['id'])
            if snap is None and absent is not None and now - absent >= 30:
                snap = client.inspect(info_hash)
            elif snap is not None and self._need_details(task, snap, now, full):
                snap = client.inspect(info_hash)
                if snap is None:
                    raise ValueError('inconsistent downloader enumeration')
            if snap is not None and snap.info_hash != info_hash:
                raise ValueError('unexpected downloader hash')
            results.append((task, snap))
        # 远端枚举完成后再写入；查无与身份冲突仍走各自的保护流程。
        present = []
        for task, snap in results:
            if snap is None:
                self._absent(task, self.clock())
            elif task['hash_version'] != snap.hash_version:
                self._demote(task)
            else:
                present.append((task, snap))
        self._publish_batch(present, self._scans[key] + int(full))
        if full:
            self._full[key] = self.clock() + FULL_INTERVAL
            self._scans[key] += 1

    def _need_details(self, task, snapshot, now, full):
        """避免在每一轮进度心跳读取完整文件和 Tracker。"""
        return (full or now >= self._details.get(task['id'], 0) or snapshot.download_state == 'completed'
                or snapshot.download_state != task['download_state'] or task['missing_flag'])

    def _absent(self, task, now):
        """查无不等于删除，历史、活跃占用与原件保护全部保留。"""
        tid = task['id']
        self.ingest.forget(tid)
        self._last.pop(tid, None)
        due = self._missing.setdefault(tid, now) + 30
        if now < due:
            self._next[tid] = due
            return
        self._next[tid] = now + 60
        if not task['missing_flag']:
            with self.database.write_transaction(notify=False) as c:
                c.execute("UPDATE pt_client_task SET missing_flag=1,download_state='unknown',seeding_state='unknown',"
                          "revision=revision+1,updated_at=? WHERE id=? AND active_flag=1 AND revision=?",
                          (_now(), tid, task['revision']))

    def _demote(self, task):
        """哈希版本、添加时间或身份发生冲突时撤销自动管理，不修改下载器。"""
        self.ingest.forget(task['id'])
        self._last.pop(task['id'], None)
        with self.database.write_transaction(notify=False) as c:
            changed = c.execute("UPDATE pt_client_task SET ownership='adopted_observe',download_state='unknown',"
                      "seeding_state='unknown',revision=revision+1,updated_at=? WHERE id=? AND revision=? "
                      "AND ownership!='adopted_observe'", (_now(), task['id'], task['revision'])).rowcount
            if changed:
                pt_import_bindings.revoke(c, task['id'], _now())

    @staticmethod
    def _store(c, task, snap, stamp):
        """仅写任务镜像；在途的用户控制动作和配置代次优先于旧轮询结果。"""
        trackers = _trackers(snap, task, stamp) if snap.files or snap.trackers else task['trackers_json']
        # 观测时间、进度和 Tracker 心跳单独更新，不作废用户刚签发的控制票据。
        increment = int(bool(task['missing_flag']) or task['download_state'] != snap.download_state
                        or task['seeding_state'] != snap.seeding_state)
        changed = c.execute(
            "UPDATE pt_client_task SET missing_flag=0,download_state=?,seeding_state=?,trackers_json=?,"
            "revision=revision+?,observed_at=?,updated_at=? WHERE id=? AND revision=? AND active_flag=1 "
            "AND EXISTS(SELECT 1 FROM pt_downloader WHERE id=? AND generation=? AND enabled=1 AND revision=?)",
            (str(snap.download_state), str(snap.seeding_state), trackers, increment, stamp, stamp,
             task['id'], task['revision'], task['downloader_id'], task['generation'],
             task['config_revision'])).rowcount
        if changed:
            task['revision'] += increment
        return bool(changed)

    def _publish_batch(self, present, scan_id):
        """同一下载器一轮只提交一次心跳。文件、Tracker 详情已在写锁外读完。"""
        if not present:
            return
        # 常规进度更新不需要文件血缘，只有详情回读才共用一个连接核对清单。
        bindings = {}
        details = [task['id'] for task, snap in present if snap.files]
        if details:
            with self.database.read_connection() as c:
                bindings = {tid: pt_ingest.read_binding(c, tid) for tid in details}
        verified = []
        for task, snap in present:
            spec, files = bindings.get(task['id'], (None, ()))
            if ((spec and not pt_ingest.consistent(spec, files, snap))
                    or (task['missing_flag'] and not spec)):
                self._demote(task)
                continue
            verified.append((task, snap, spec, files))
        if not verified:
            return

        saved = []
        with self.database.write_transaction(notify=False) as c:
            stamp = _now()
            for item in verified:
                task, snap, _, _ = item
                if self._store(c, task, snap, stamp):
                    saved.append(item)
                else:
                    # 操作或配置抢先改变修订。旧状态不得继续授权，下轮重读身份和文件。
                    tid = task['id']
                    self._last.pop(tid, None)
                    self._next.pop(tid, None)
                    self._details.pop(tid, None)
                    self.ingest.forget(tid)

        # 仅发布已提交且通过修订校验的行。慢查询和写锁等待不计入新快照有效期。
        now = self.clock()
        for task, snap, _, _ in saved:
            tid = task['id']
            period = _interval(snap)
            self._next[tid] = now + period
            self._missing.pop(tid, None)
            values = dict(scan_id=scan_id, raw_state=snap.raw_state, observed_at=stamp, progress=snap.progress,
                          size_bytes=snap.selected_size if snap.selected_size is not None else snap.total_size,
                          download_bps=snap.download_bps, eta_seconds=snap.eta_seconds,
                          uploaded=snap.uploaded, seeding_seconds=snap.seeding_seconds)
            # 从每次成功的下载器采样累计连续空闲时间。断档、重启、旧任务被重加均重新计时。
            previous = self._last.get(tid)
            identity = (snap.added_at, snap.completed_bytes, snap.downloaded_bytes, snap.progress)
            values.update(completed_bytes=snap.completed_bytes, downloaded_bytes=snap.downloaded_bytes,
                          queue_position=snap.queue_position, added_at=snap.added_at, transfer=identity)
            if (snap.raw_state in ('downloading', 'stalledDL') and snap.download_bps == 0
                    and snap.added_at and (snap.queue_position or 0) > 0 and snap.progress is not None
                    and 0 <= snap.progress < 1 and snap.completed_bytes is not None and snap.completed_bytes >= 0
                    and snap.downloaded_bytes is not None and snap.downloaded_bytes >= 0):
                continuous = (previous and previous.deadline > now and previous.values.get('transfer') == identity)
                values['idle_since'] = previous.values.get('idle_since', now) if continuous else now
            self._last[tid] = _Observation(now + 2 * period, values)
            if snap.files:
                self._details[tid] = now + 300

        # 先发布整批状态，再单独处理磁盘检查、容量和入库，避免慢文件拖住其他任务的显示。
        for task, snap, spec, files in saved:
            if not spec or task['ownership'] == 'adopted_observe':
                continue
            tid = task['id']
            try:
                self._capacity(tid, snap, spec)
                if self.ingest.observe(task, spec, files, snap, self.clock()):
                    self._next[tid] = self.clock() + 5
            except (V1Error, OSError, ValueError, KeyError) as error:
                self.ingest.forget(tid)
                self._next[tid] = self.clock() + RETRY_INTERVAL
                _LOG.warning('PT ingest deferred for task %d (%s)', tid, type(error).__name__)

    def _capacity(self, task_id, snapshot, spec):
        """按 T3 交接的同一预算键更新在途量，已完成的任务释放占用。"""
        key = f'task:{task_id}'
        remaining = sum(max(0, f.size - f.completed) for f in snapshot.files if f.selected)
        if not remaining and snapshot.download_state == 'completed':
            BUDGETER.release(key)
        else:
            root = self.registry.source_root(spec['source_root_id'])
            BUDGETER.occupy(key, root, remaining)
