"""PT 原地索引与独立可见性。文件检查在写事务外进行。"""
from __future__ import annotations

from datetime import UTC, datetime

from .pt_types import NOT_FOUND, V1Error


def _now() -> str:
    """PT 写入统一使用 UTC 毫秒时间。"""
    return datetime.now(UTC).isoformat(timespec='milliseconds').replace('+00:00', 'Z')


def apply_visibility(connection, asset_id: int, hidden: bool, reason: str | None = None) -> bool:
    """在调用者事务内幂等修改展示范围，保留首次隐藏理由及时间。"""
    if not connection.execute('SELECT 1 FROM asset WHERE id=?', (asset_id,)).fetchone():
        raise V1Error(NOT_FOUND, status_code=404)
    if hidden:
        return connection.execute(
            'INSERT INTO pt_asset_visibility(asset_id,hidden_reason,hidden_at) VALUES(?,?,?) '
            'ON CONFLICT(asset_id) DO NOTHING', (asset_id, reason, _now())).rowcount > 0
    return connection.execute('DELETE FROM pt_asset_visibility WHERE asset_id=?', (asset_id,)).rowcount > 0


def set_visibility(database, asset_id: int, hidden: bool, reason: str | None = None) -> bool:
    """提交实际变化后才通知缓存，状态与下载任务及回收站完全分离。"""
    with database.write_transaction(notify=False) as connection:
        changed = apply_visibility(connection, asset_id, hidden, reason)
    if changed:
        database.after_commit()
    return changed
