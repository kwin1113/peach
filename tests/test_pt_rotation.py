"""临时账本配合模拟 qB，验证让位、回读和跨进程记录。"""
import json
import unittest
from dataclasses import replace

import test_pt_reconciler as fixtures
from peach.pt_types import DownloadState, SeedingState


class RotationTests(unittest.TestCase):
    """轮换仅操作受管下载，保留下载器的原任务与原数据。"""

    def setUp(self):
        """复用真实提交血缘，不经过 PT 站或真实下载器。"""
        from peach.pt_rotation import Rotation

        self.env = fixtures.StagingTests()
        self.env.setUp()
        self.addCleanup(self.env.doCleanups)
        self.poll = self.env.make_worker()
        self.db = self.env.db
        self.qb = self.env.remote
        self.idle = replace(self.env.snapshot, download_state=DownloadState.DOWNLOADING,
                            seeding_state=SeedingState.NOT_READY, raw_state='stalledDL',
                            download_bps=0, progress=0.1, completed_bytes=2, downloaded_bytes=4,
                            queue_position=1)
        self.qb.snapshot = self.idle
        self.waiting = replace(self.idle, info_hash='a'*40, raw_state='queuedDL',
                               download_state=DownloadState.PENDING, queue_position=2)
        self.moves = []
        self.qb.move_to_back = self.move
        self.qb.list_torrents = lambda hashes=None: [self.qb.snapshot] + ([self.waiting] if self.waiting else [])
        self.paused = False
        self.make_rotation = lambda: Rotation(self.db, self.poll, lambda *a, **kw: self.qb,
                                              lambda: self.paused, '1:1', clock=lambda: self.env.clock)
        self.job = self.make_rotation()

    def move(self, snapshot):
        """模拟 qB 的异步接收，下一次轮询才能看到任务已排队。"""
        self.assertFalse(self.db.write_lock.locked())
        self.moves.append(snapshot.info_hash)
        self.qb.snapshot = replace(self.waiting, info_hash=snapshot.info_hash)
        self.waiting = None
        return True

    def advance(self, seconds):
        """按生产节奏每 15 秒取样，不能跳过离线时间。"""
        for _ in range(seconds // 15):
            self.env.clock += 15
            self.poll.tick()
            self.job.tick()

    def history(self):
        """只检查确认后的记录。"""
        with self.db.read_connection() as c:
            data = json.loads(c.execute('SELECT budget_json FROM pt_download_intent').fetchone()[0])
            return data.get('rotation', {})

    def test_rotates_only_after_30_minutes_and_confirms_once(self):
        """原任务移尾后等待原队列再次调度，重启不重复计数。"""
        self.advance(1800)
        self.assertEqual(self.moves, [])
        self.advance(15)
        self.assertEqual(self.moves, ['b'*40])
        self.assertFalse(self.history().get('count'))
        self.job = self.make_rotation()
        self.advance(60)
        self.assertEqual(self.history()['count'], 1)
        self.assertEqual(self.history()['streak'], 1)

    def test_no_waiter_and_protected_states(self):
        """无候补、低速有进度、手动暂停、校验、强制和做种均不动。"""
        waiting = self.waiting
        self.waiting = None
        self.advance(1830)
        self.waiting = waiting
        for raw in ('forcedDL', 'queuedDL', 'checkingDL', 'stoppedDL', 'moving', 'stalledUP'):
            self.qb.snapshot = replace(self.idle, raw_state=raw)
            self.advance(45)
            self.assertIsNone(self.poll.status(5).get('idle_since'))
        self.qb.snapshot = replace(self.idle, download_bps=1)
        self.advance(1830)
        self.assertEqual(self.moves, [])

    def test_real_progress_and_missing_samples_reset_idle(self):
        """百分比不变但字节增长、采样断档都会重新观察。"""
        self.advance(1785)
        self.qb.snapshot = replace(self.idle, downloaded_bytes=5)
        self.advance(1785)
        self.env.clock += 90
        self.advance(90)
        self.assertEqual(self.moves, [])

    def test_streak_resets_but_total_survives(self):
        """三轮无进度后重新下载，累计保留。"""
        waiting = self.waiting
        for _ in range(3):
            self.waiting = waiting
            self.qb.snapshot = self.idle
            self.advance(1845)
        self.assertEqual(self.history()['streak'], 3)
        self.qb.snapshot = replace(self.idle, completed_bytes=3, downloaded_bytes=6)
        self.advance(60)
        self.assertEqual((self.history()['count'], self.history()['streak']), (3, 0))

    def test_unconfirmed_move_not_counted_or_replayed(self):
        """HTTP 接收后队列没动，不能虚增次数或立即重复发起。"""
        self.qb.move_to_back = lambda s: self.moves.append(s.info_hash) or True
        self.advance(2055)
        self.assertEqual(len(self.moves), 1)
        self.assertFalse(self.history().get('count'))

    def test_owner_and_generation_guard(self):
        """停用、错误代次和观察任务不能由后台接管。"""
        self.paused = True
        self.advance(1830)
        self.paused = False
        with self.db.write_transaction() as c:
            c.execute("UPDATE pt_client_task SET ownership='adopted_observe'")
        self.advance(60)
        self.assertEqual(self.moves, [])

    def test_cooldown_survives_unconfirmed_result(self):
        """无回读时只在冷却后重新判定，同一分钟不重复发送。"""
        self.qb.move_to_back = lambda s: self.moves.append(self.env.clock) or True
        self.advance(1815)
        with self.db.write_transaction(notify=False) as c:
            c.execute("""UPDATE pt_download_intent SET budget_json=json_set(budget_json,
                         '$.rotation.pending.at','2020-01-01T00:00:00.000Z')""")
        self.advance(285)
        self.assertEqual(self.moves, [1815])
        self.advance(15)
        self.assertEqual(self.moves, [1815, 2115])
        self.assertFalse(self.history().get('count'))

    def test_retry_skips_changed_downloader_or_readded_torrent(self):
        """移尾前二次校验发现下载器换代或相同哈希被重新添加。"""
        self.job.target = (1, 2)
        self.advance(1830)
        self.job.target = (1, 1)
        self.qb.inspect = lambda _: replace(self.idle, added_at='2026-06-01T00:00:00.000Z')
        self.job.tick()
        self.assertEqual(self.moves, [])
