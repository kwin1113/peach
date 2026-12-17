"""PT 入库后的定向资料采集。仅保存资产标识和重试时间，不持久化站点请求。"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
import json
from pathlib import Path

from . import pt_receipts
from .pt_sites.base import utc_now_text
from .pt_types import OperationState

_OPERATION = 'pt.metadata.collect'
_DELAYS = (60, 300, 1800, 7200)


def register(connection, asset_id):
    """同一资产、字段组与规则版本共用回执，可与原地入库在一笔事务中登记。"""
    ref = {'asset_id': int(asset_id), 'group': 'metadata', 'version': 1}
    digest = pt_receipts.request_digest(_OPERATION, ref)
    return pt_receipts.accept(connection, actor='owner', operation=_OPERATION,
                              idempotency_key=digest, digest=digest, response=ref,
                              business_ref=ref, now=utc_now_text())


class MetadataQueue:
    """独立于下载与做种的单消费者，未结算任务在下次启动时重新核对。"""

    def __init__(self, state, paused):
        """复用同一账本与只读开关。"""
        self.state = state
        self.paused = paused

    def enqueue(self, asset_id):
        """挂接已完成的资产，不重建下载意图。"""
        with self.state.database.write_transaction(notify=False) as conn:
            register(conn, asset_id)

    def tick(self):
        """一次只采集一部影片。所有网络和文件探测都在写事务之外。"""
        with self.state.database.read_connection() as conn:
            row = conn.execute(
                "SELECT id,business_ref_json,results_json FROM pt_request_receipt "
                "WHERE actor='owner' AND operation=? AND state='pending' "
                "AND COALESCE(json_extract(results_json,'$.retry_at'),'')<=? ORDER BY id LIMIT 1",
                (_OPERATION, utc_now_text())).fetchone()
            if not row:
                return
            asset_id = json.loads(row['business_ref_json'])['asset_id']
            present = conn.execute("SELECT 1 FROM asset WHERE id=? AND medium='video' AND disposal IS NULL",
                                   (asset_id,)).fetchone()
        status = OperationState.CANCELLED
        if present:
            try:
                self._collect(asset_id)
                status = OperationState.SUCCEEDED
            except Exception:
                if self.paused():
                    return
                count = json.loads(row['results_json'] or '{}').get('retries', 0)
                if count < len(_DELAYS):
                    self._retry(row['id'], count)
                    return
                status = OperationState.FAILED
        with self.state.database.write_transaction(notify=False) as conn:
            pt_receipts.finalize(conn, row['id'], state=status, results=[{'asset_id': asset_id}])

    def _retry(self, receipt_id, count):
        """持久化退避时间，重启也不会连续撞击受限来源。"""
        deadline = datetime.now(timezone.utc) + timedelta(seconds=_DELAYS[count])
        progress = {'retry_at': utc_now_text(deadline), 'retries': count + 1}
        with self.state.database.write_transaction(notify=False) as conn:
            conn.execute("UPDATE pt_request_receipt SET results_json=?,revision=revision+1 WHERE id=?",
                         (json.dumps(progress), receipt_id))

    def _collect(self, asset_id):
        """复用资料候选和人工所有权逻辑。配置切换后不得向另一份账本采集。"""
        from . import settings_file
        from .library_processing import METADATA_STAGE, process_library
        config = settings_file.active()
        contract = self.state.web_contract
        if not config.configured or Path(contract.db_path).resolve() != (
                config.directory('database') / 'ledger.db').resolve():
            raise RuntimeError('PT metadata configuration mismatch')
        result = process_library(
            config, contract.db_path, contract.candidate_root, contract.cover_root,
            database=self.state.database, stage=METADATA_STAGE, asset_ids=[asset_id],
            state_file=config.directory('state') / 'pt-metadata' / f'{asset_id}.json',
            protected_ids=[asset_id], active=lambda: not self.paused(),
            network=self.state.network_reachability)
        if result.get('status') != 'complete' or result.get('issue_count'):
            raise RuntimeError('PT metadata collection incomplete')
