"""合成一台旧版安装的脱敏账本：云下载时代留下的任务、提交记录与播放记录。

P01 旧库演练夹具（V02）：行内只有合成数据——infohash 是重复字符、路径是无实义的
示例目录、时间是固定锚点，不包含任何真实账号、地址或媒体名。
"""
from __future__ import annotations

import sqlite3
from pathlib import Path

from .ledger import fresh_ledger

#: 固定时间锚点（UTC）：旧任务都卡在「远端进行中」。
OLD_SUBMITTED_AT = "2025-06-01T08:00:00+00:00"
OLD_DUE_AT = "2025-06-01T09:00:00+00:00"

#: 旧云任务样本：provider、状态、是否排了复查、最近一次提交结局。
LEGACY_TASKS = (
    ("1" * 40, "115", "remote_running", None, "adopted_remote"),
    ("2" * 40, "pikpak", "submitted", OLD_DUE_AT, "submitted"),
    ("3" * 40, "clouddrive:guangya:ab12cd34ef567890", "remote_running", None, "submitted"),
    ("4" * 40, "qbittorrent", "ingested", None, "submitted"),
    ("5" * 40, "transmission", "ingested", None, "submitted"),
)


def legacy_cloud_ledger(root: Path) -> Path:
    """在 `root` 下建一份带旧云任务的账本，返回库文件路径。"""
    database = fresh_ledger(root)
    with _connect(database) as connection:
        _insert_legacy_tasks(connection)
        asset_id = _insert_played_asset(connection)
        _link_task_to_asset(connection, asset_id)
    return database


def _connect(database: Path) -> sqlite3.Connection:
    connection = sqlite3.connect(database)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys=ON")
    return connection


def _insert_legacy_tasks(connection: sqlite3.Connection) -> None:
    for info_hash, provider, state, next_check_at, outcome in LEGACY_TASKS:
        cursor = connection.execute(
            "INSERT INTO download_task(info_hash,provider,source_uri,display_name,target,state,"
            "code,submitted_at,updated_at,next_check_at,postprocess_state) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
            (info_hash, provider, f"magnet:?xt=urn:btih:{info_hash}", f"legacy-{provider}",
             "/cloud-downloads", state, "ABC-00" + info_hash[0], OLD_SUBMITTED_AT, OLD_SUBMITTED_AT,
             next_check_at, "not_requested"))
        connection.execute(
            "INSERT INTO download_submission(task_id,info_hash,provider,source_uri,target,code,"
            "origin,outcome,created_at) VALUES(?,?,?,?,?,?,?,?,?)",
            (cursor.lastrowid, info_hash, provider, f"magnet:?xt=urn:btih:{info_hash}",
             "/cloud-downloads", "ABC-00" + info_hash[0], "paste", outcome, OLD_SUBMITTED_AT))


def _insert_played_asset(connection: sqlite3.Connection) -> int:
    """已看过两次的旧资产：播放记录留在行上，升级后仍可读。"""
    return connection.execute(
        "INSERT INTO asset(location,path,name,medium,code,play_count,play_seconds,max_reached,"
        "last_played) VALUES(?,?,?,?,?,?,?,?,?)",
        ("115", "B:\\legacy-library\\ABC-001.mp4", "ABC-001.mp4", "video", "ABC-001",
         2, 5400, 0.75, OLD_SUBMITTED_AT)).lastrowid


def _link_task_to_asset(connection: sqlite3.Connection, asset_id: int) -> None:
    connection.execute("UPDATE download_task SET asset_id=? WHERE info_hash=?", (asset_id, "1" * 40))
