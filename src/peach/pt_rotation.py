"""只对获准的 qB 实例让出长期闲置的下载位。原种留在正常队列，重试由 qB 调度。"""
from __future__ import annotations

import json
import logging
import time
from datetime import datetime

from . import pt_ingest, pt_task_actions as actions
from .pt_sites.base import utc_now_text

_LOG = logging.getLogger(__name__)
IDLE = 30 * 60
INTERVAL = 5 * 60
# 只读已提交任务的下载凭据。按任务保存确认记录，和原种一起归档，换种不会继承。
_ROWS = """
SELECT t.*, d.revision config_revision, i.id intent_id,
       json_extract(i.budget_json,'$.rotation') history,
       json_extract(i.budget_json,'$.task_added_at') added
FROM pt_client_task t JOIN pt_downloader d ON d.id=t.downloader_id
JOIN pt_download_intent i ON i.client_task_id=t.id AND i.submission_state='submitted'
WHERE t.active_flag=1 AND t.missing_flag=0 AND t.ownership='peach_managed'
AND t.downloader_id=? AND t.downloader_generation=? AND d.generation=t.downloader_generation
AND d.enabled=1 AND d.driver='qbittorrent' AND NOT coalesce(json_extract(d.capabilities_json,'$.auth_failed'),0)
AND (t.download_state='downloading' OR json_extract(i.budget_json,'$.rotation.streak')>0
     OR json_extract(i.budget_json,'$.rotation.pending') IS NOT NULL)
AND NOT EXISTS(SELECT 1 FROM pt_target g JOIN pt_target swap ON swap.library_id=g.library_id
    AND swap.code_key=g.code_key AND swap.edition_goal='replacement:'||t.id
    JOIN pt_download_intent x ON x.target_id=swap.id WHERE g.id=i.target_id
    AND x.submission_state NOT IN ('cancelled','rejected','pending_confirm'))
"""


class Rotation:
    """单实例、单调时钟节流。异常结果只等下一轮对账，绝不盲重放控制请求。"""

    def __init__(self, database, poll, adapter_for, paused, target, *, clock=time.monotonic):
        """显式指定下载器 ID 和代次，切换下载器或未授权的安装不自动调序。"""
        self.db, self.poll, self.client, self.paused = database, poll, adapter_for, paused
        self.target = tuple(map(int, target.split(':')))
        self.clock, self.next_move = clock, 0.0

    def _save(self, row, history, *, reserve=False):
        """只改当前意图的轮换字段。发出外部动作前再次核实修订和在途控制。"""
        with self.db.write_transaction(notify=False) as c:
            if reserve:
                c.execute('BEGIN IMMEDIATE')
                fresh = c.execute(_ROWS + ' AND t.id=?', (*self.target, row['id'])).fetchone()
                if (not fresh or fresh['revision'] != row['revision'] or fresh['intent_id'] != row['intent_id']
                        or fresh['config_revision'] != row['config_revision'] or row['id'] in actions.busy_ids(c)):
                    return False
            return bool(c.execute(
                "UPDATE pt_download_intent SET budget_json=json_set(budget_json,'$.rotation',json(?)) "
                "WHERE id=? AND client_task_id=? AND submission_state='submitted'",
                (json.dumps(history), row['intent_id'], row['id'])).rowcount)

    def _reconcile(self, row, sample, history):
        """只认请求之后的排队回读。进度恢复只清连续次数，保留累计和上次时间。"""
        pending = history.get('pending')
        changed = False
        if pending:
            age = (datetime.fromisoformat(sample['observed_at']) - datetime.fromisoformat(pending['at'])).total_seconds()
            if age <= 0:
                return
            if (age <= 300 and sample['raw_state'] == 'queuedDL'
                    and (sample['queue_position'] or 0) > pending['position']):
                history.update(count=history.get('count', 0) + 1, streak=history.get('streak', 0) + 1,
                               last_at=pending['at'], completed=pending['completed'], downloaded=pending['downloaded'])
            elif age < 120:
                return
            history.pop('pending')
            changed = True
        if history.get('streak') and (row['download_state'] == 'completed'
                                     or (sample.get('completed_bytes') or 0) > history['completed']
                                     or (sample.get('downloaded_bytes') or 0) > history['downloaded']):
            history['streak'] = 0
            changed = True
        if changed:
            self._save(row, history)

    def tick(self):
        """复用已有下载器轮询。没有成熟候选时不额外访问 qB。"""
        if self.paused():
            return
        with self.db.read_connection() as c:
            rows = c.execute(_ROWS, self.target).fetchall()
            busy = actions.busy_ids(c)
        candidates = []
        now = self.clock()
        for row in rows:
            sample = self.poll.status(row['id'])
            if sample['stale'] or not row['added'] or sample.get('added_at') != row['added']:
                continue
            history = json.loads(row['history'] or '{}')
            if history.get('pending') or history.get('streak'):
                self._reconcile(row, sample, history)
            since = sample.get('idle_since')
            if (row['id'] not in busy and row['download_state'] == 'downloading'
                    and row['seeding_state'] == 'not_ready' and since is not None and now - since >= IDLE
                    and not history.get('pending')):
                candidates.append((since, history.get('count', 0), row['id'], row, sample, history))
        if not candidates or now < self.next_move or self.paused():
            return
        # 先找出确实排在候补之前的下载。没有下家时不反复读文件与 Tracker。
        client = self.client(self.target[0], generation=self.target[1])
        last_waiter = max((s.queue_position or 0 for s in client.list_torrents() if s.raw_state == 'queuedDL'),
                          default=0)
        candidates = [entry for entry in candidates if entry[4]['queue_position'] < last_waiter]
        if not candidates:
            return
        # 与暂停、移除和换种交接串行，用户已发起的操作优先。
        if not actions._WORKER.acquire(blocking=False):
            return
        try:
            self._move(client, *min(candidates)[3:])
        finally:
            actions._WORKER.release()

    def _move(self, client, row, sample, history):
        """临发前核对同一任务的添加时间、目录及文件清单，确认后方有候补。"""
        snap = client.inspect(row['info_hash'])
        if (not snap or snap.raw_state not in ('stalledDL', 'downloading') or snap.download_bps != 0
                or snap.info_hash != row['info_hash'] or snap.hash_version != row['hash_version']
                or snap.queue_position != sample['queue_position'] or not snap.queue_position
                or (snap.added_at, snap.completed_bytes, snap.downloaded_bytes, snap.progress) != sample['transfer']):
            return
        with self.db.read_connection() as c:
            spec, files = pt_ingest.read_binding(c, row['id'])
        if not spec or spec['intent_id'] != row['intent_id'] or not pt_ingest.consistent(spec, files, snap):
            return
        # 网络慢时要求原来的连续观测仍然有效，不能带着过期样本提交。
        current = self.poll.status(row['id'])
        if current['stale'] or current.get('idle_since') != sample['idle_since']:
            return
        pending = dict(at=utc_now_text(), position=snap.queue_position,
                       completed=snap.completed_bytes, downloaded=snap.downloaded_bytes)
        if self.paused() or not self._save(row, dict(history, pending=pending), reserve=True):
            return
        self.next_move = self.clock() + INTERVAL
        # 请求超时保留检查点，由下一次有效快照判定。明确未发送则立即撤销检查点。
        if self.paused() or not client.move_to_back(snap):
            self._save(row, history)

    def run(self):
        """单次网络或存储异常不终止后续调度，也不把私有路径写入日志。"""
        try:
            self.tick()
        except Exception as error:
            _LOG.warning('PT queue rotation deferred (%s)', type(error).__name__)
