"""下载后处理在独立账本和临时媒体上的失败与重试。"""
import tempfile
import time
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, patch

from peach import download_postprocess as post
from peach import task_control
from peach.downloads import (DownloadStore, DownloadTask, INGESTED, POSTPROCESS_CANCELLED,
                             POSTPROCESS_COMPLETE, POSTPROCESS_PENDING, POSTPROCESS_RUNNING)
from peach.followups import FollowupRunner
from peach.ingest_notices import IngestNotices
from peach.jobs import JobDeferred
from peach.repository import LedgerDatabase
from peach.task_runs import TaskRunStore
from support.ledger import fresh_ledger


class DownloadPostprocessTests(unittest.TestCase):
    def test_isolated_ads_record_the_junk_reason(self):
        with self.database.write_transaction() as connection:
            connection.execute("UPDATE asset SET medium='other',name='推广.url',path=? WHERE id=?",
                               (str(self.root / '推广.url'), self.asset_id))
        self.assertEqual(post._isolate_ads(self.contract, -1, [self.asset_id]), 1)
        with self.database.read_connection() as connection:
            self.assertEqual(tuple(connection.execute("SELECT disposal,disposal_reason FROM asset WHERE id=?",
                                                      (self.asset_id,)).fetchone()), ("trash", "junk"))

    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name).resolve()
        self.database = LedgerDatabase(fresh_ledger(self.root))
        self.source = self.root / 'incoming' / 'ABC-123.mp4'
        self.target = self.root / 'organized' / self.source.name
        self.source.parent.mkdir()
        self.source.write_bytes(b'main video')
        with self.database.write_transaction() as connection:
            self.asset_id = connection.execute(
                'INSERT INTO asset(location,path,name,medium,size,code) VALUES(?,?,?,?,?,?)',
                ('local', str(self.source), self.source.name, 'video', 10, 'ABC-123')).lastrowid
        self.store = DownloadStore(self.database)
        self.task = self.store.save(DownloadTask(
            id=0, info_hash='a' * 40, provider='qbittorrent', source_uri='', display_name='ABC-123',
            target='/local/incoming', state=INGESTED, code='ABC-123',
            ledger_path=str(self.source.parent), asset_id=self.asset_id,
            postprocess_state=POSTPROCESS_PENDING))
        self.contract = SimpleNamespace(
            database=self.database, db_path=self.database.db_path,
            downloads=SimpleNamespace(wake=Mock(), clock=time.time),
            candidate_root=self.root / 'generated',
            download_organize_templates=lambda: {'local': {'file': '{code}'}}, cache_bust=lambda: None)
        self.handle = SimpleNamespace(progress=lambda **_: None)
        self.collect_source = post._collect
        collect = patch.object(post, '_collect', return_value={'candidates': 0})
        collect.start()
        self.addCleanup(collect.stop)
        probe = patch.object(post, '_probe_folder', return_value=0)
        probe.start()
        self.addCleanup(probe.stop)

    def run_task(self):
        return post.run(self.contract, post.followup_key(self.task.id), self.handle)

    def test_qbittorrent_keeps_seeding_files_even_with_local_organize_templates(self):
        self.task.provider = 'qbittorrent'
        self.contract.download_organize_templates = lambda: {'local': {'file': '{code}'}}
        result = self.run_task()
        self.assertEqual(result['moved'], 0)
        self.assertTrue(result['organize_skipped'])
        self.assertEqual(self.source.read_bytes(), b'main video')
        self.assertFalse(self.target.exists())

    def queued_run(self):
        self.contract.task_runs = TaskRunStore(self.database)
        self.contract.followups = FollowupRunner(self.contract)
        with patch.object(self.contract.followups, "wake"):
            return post.enqueue(self.contract, self.task)

    def test_followup_cancelled_while_waiting_to_be_claimed_settles_the_download(self):
        run_id = self.queued_run()
        with patch.object(task_control, "requested", return_value="cancel"):
            self.assertIsNone(self.contract.task_runs.claim_followup([post.TASK_KEY]))
        self.assertEqual(self.contract.task_runs.get(run_id).status, "cancelled")
        self.assertEqual(self.store.get(self.task.id).postprocess_state, POSTPROCESS_CANCELLED)

    def test_running_postprocess_settles_when_it_reaches_the_cancellation_checkpoint(self):
        run_id = self.queued_run()
        run = self.contract.task_runs.claim_followup([post.TASK_KEY])
        self.assertEqual(run.id, run_id)

        def cancel_while_collecting(*_args):
            task_control.request(self.contract.task_runs, run.id, "cancel")
            self.assertEqual(self.store.get(self.task.id).postprocess_state, POSTPROCESS_RUNNING)
            task_control.checkpoint()

        with patch.object(post, "_collect", side_effect=cancel_while_collecting):
            self.contract.followups._execute_one(run)
        self.assertEqual(self.contract.task_runs.get(run_id).status, "cancelled")
        task = self.store.get(self.task.id)
        self.assertEqual((task.state, task.postprocess_state), (INGESTED, POSTPROCESS_CANCELLED))
        self.assertIsNone(task.next_check_at)
        self.assertTrue(self.source.is_file())

    def test_late_cancellation_preserves_already_completed_postprocess(self):
        run_id = self.queued_run()
        run = self.contract.task_runs.claim_followup([post.TASK_KEY])

        def cancel_after_finish(*_args):
            task_control.request(self.contract.task_runs, run.id, "cancel")

        with patch.object(post, "_discard_collect_state", side_effect=cancel_after_finish):
            self.contract.followups._execute_one(run)
        self.assertEqual(self.contract.task_runs.get(run_id).status, "cancelled")
        task = self.store.get(self.task.id)
        self.assertEqual(task.postprocess_state, POSTPROCESS_COMPLETE)
        self.assertFalse(task.payload()["postprocess_retryable"])
        self.assertTrue(self.source.is_file())
        self.assertFalse(self.target.exists())

    def test_temporary_failure_is_scheduled_and_only_three_retries_are_allowed(self):
        from peach.downloads import parse_iso
        from peach.task_retry import RETRY_DELAYS
        started = 1_800_000_000.0
        self.contract.downloads.clock = lambda: started
        with patch.object(post, '_collect', side_effect=TimeoutError('connect timed out')):
            for attempt, delay in enumerate(RETRY_DELAYS, 1):
                with self.assertRaises(TimeoutError):
                    self.run_task()
                task = self.store.get(self.task.id)
                self.assertEqual((task.postprocess_state, task.postprocess_retries), ('pending', attempt))
                self.assertEqual(parse_iso(task.next_check_at), started + delay)
                self.assertEqual(self.store.pending_postprocess(started), [])
                self.assertEqual([row.id for row in self.store.pending_postprocess(parse_iso(task.next_check_at))], [task.id])
                started += delay
            with self.assertRaises(TimeoutError):
                self.run_task()
        task = self.store.get(self.task.id)
        self.assertEqual(task.postprocess_state, 'failed')
        self.assertIsNone(task.next_check_at)
        self.assertIn('自动重试 3 次', task.postprocess_detail)
        # 说明连同 code 一起落库，读回来照样能按界面语言显示（迁移 0056）。
        from peach import interface_text
        payload = task.payload()
        self.assertEqual(payload['postprocess_detail_code'], 'labels.downloads.postprocessRetriesExhausted')
        self.assertEqual(interface_text.text(f"server:{payload['postprocess_detail_code']}", payload['postprocess_detail_params'], 'en'),
                         'Still not finished after 3 automatic retries; TimeoutError: connect timed out')

    def test_collection_retry_uses_structured_failure_instead_of_the_error_message(self):
        log = self.root / 'issues.jsonl'
        import json
        state = {'issues_log': str(log), 'issue_count': 1}
        issue = {'asset_id': self.asset_id, 'severity': 'error', 'retryable': True,
                 'diagnostics': {'failures': [{'automatic_retry_delay': 900.0}]}}
        log.write_text(json.dumps(issue) + '\n', encoding='utf-8')
        self.assertEqual(post._collection_retry_delay(state, self.asset_id), 900)
        issue['diagnostics'] = {'failures': [{'automatic_retry_delay': None}]}
        log.write_text(json.dumps(issue) + '\n', encoding='utf-8')
        self.assertIsNone(post._collection_retry_delay(state, self.asset_id))

    def test_followups_are_declared_only_after_successful_collection(self):
        events = []
        self.handle.run_id = 123
        self.contract.task_runs = Mock()
        rows = [{'task_key': 'avatar', 'followup_key': 'asset:1'}]
        self.contract.task_runs.enqueue_followups.side_effect = lambda *_: events.append('followup')
        notices = IngestNotices()
        with patch.object(post, '_isolate_ads', side_effect=lambda *_: events.append('check') or 0), \
                patch.object(post, '_probe_folder', side_effect=lambda *_, **options: events.append('probe') or 1), \
                patch.object(post, '_collect', side_effect=lambda *_: events.append('collect') or {'followups': rows}), \
                patch.object(post, 'declared_rows', return_value=rows), patch.object(post, 'NOTICES', notices):
            result = self.run_task()
            self.assertEqual(self.run_task(), {'task_id': self.task.id, 'already_complete': True})
        self.assertEqual(events, ['check', 'probe', 'check', 'collect', 'check', 'followup'])
        self.assertEqual(result['probed'], 1)
        self.contract.task_runs.enqueue_followups.assert_called_once()
        # 整理完成记一条入库通知，页面据此弹 toast；已完成的再跑一次不重复记。
        [notice] = notices.snapshot()['items']
        self.assertEqual((notice['kind'], notice['asset_id']), ('download', result['asset_id']))

    def test_collection_that_steps_aside_stays_queued_instead_of_failed(self):
        self.handle.run_id = 123
        self.contract.task_runs = Mock()
        with patch.object(post, '_collect', side_effect=JobDeferred('等待扫描与采集完成后继续')):
            with self.assertRaises(JobDeferred):
                self.run_task()
        task = self.store.get(self.task.id)
        self.assertEqual((task.postprocess_state, task.postprocess_detail), ('queued', '等待扫描与采集完成后继续'))
        self.contract.task_runs.enqueue_followups.assert_not_called()

    def test_collection_held_only_by_paused_sources_keeps_the_original_file(self):
        """MIAB-086：其余资料已落库，只差一站拒绝访问；文件保持原位，详情写明哪项等来源恢复。"""
        held = {'status': 'failed', 'error': '1 项都卡在来源限流上，等一会儿再跑一次。',
                'issue_count': 1, 'paused_count': 1,
                'issue_preview': [{'message': 'JavDB 标签未取得：来源拒绝访问'}]}
        # 账本就在临时根下，配置的各目录都指回它。
        config = SimpleNamespace(configured=True, directory=lambda name: self.root)
        self.contract.cover_root = self.root / 'covers'
        with patch.object(post.settings_file, 'active', return_value=config), \
                patch.object(post, 'process_library', return_value=held):
            state = self.collect_source(self.contract, self.asset_id, self.handle)
        self.assertEqual(state['paused_pending'], ['JavDB 标签未取得：来源拒绝访问'])
        with patch.object(post, '_collect', return_value=state):
            result = self.run_task()
        self.assertEqual(result['moved'], 0)
        task = self.store.get(self.task.id)
        self.assertEqual(task.postprocess_state, 'complete')
        self.assertIn('JavDB 标签未取得：来源拒绝访问', task.postprocess_detail)
        # 混有来源限流以外的问题时照旧失败，等人处理。
        with patch.object(post.settings_file, 'active', return_value=config), \
                patch.object(post, 'process_library', return_value={**held, 'issue_count': 2}):
            with self.assertRaisesRegex(RuntimeError, '来源限流'):
                self.collect_source(self.contract, self.asset_id, self.handle)

    def test_a_finished_postprocess_drops_its_resume_state_and_a_failed_one_keeps_it(self):
        config = SimpleNamespace(configured=True, directory=lambda name: self.root)
        state = post.collect_state_file(config, self.asset_id)
        state.parent.mkdir(parents=True)
        for path in (state, state.with_suffix('.issues.jsonl')):
            path.write_text('{}', encoding='utf-8')
        (state.parent / f'{self.asset_id}-items').mkdir()
        with patch.object(post.settings_file, 'active', return_value=config), \
                patch.object(post, '_collect', side_effect=RuntimeError('simulated stage failure')), \
                self.assertRaises(RuntimeError):
            self.run_task()
        self.assertTrue(state.exists())
        with patch.object(post.settings_file, 'active', return_value=config), \
                patch.object(post, '_collect', return_value={}):
            self.run_task()
        self.assertEqual(list(state.parent.iterdir()), [])

    def test_metadata_failure_never_dispatches_followups(self):
        self.handle.run_id = 123
        self.contract.task_runs = Mock()
        notices = IngestNotices()
        for failed_stage in ('_collect',):
            with self.subTest(stage=failed_stage), patch.object(post, failed_stage, side_effect=RuntimeError('simulated stage failure')), \
                    patch.object(post, 'NOTICES', notices):
                with self.assertRaisesRegex(RuntimeError, 'simulated stage failure'):
                    self.run_task()
                self.assertEqual(self.store.get(self.task.id).postprocess_state, 'failed')
                self.contract.task_runs.enqueue_followups.assert_not_called()
        self.assertEqual(notices.snapshot()['items'], [])
