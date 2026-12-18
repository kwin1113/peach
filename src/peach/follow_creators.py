"""只为旧版关注作者保留按批次撤回能力，不注册建档后继或连接任何平台。"""
from __future__ import annotations

import json
import sqlite3

SOURCE = "auto:follow-creator"


def _referenced(connection: sqlite3.Connection, entity_id: int) -> bool:
    """还有没有别的行指着这条实体。外键清单从 schema 读，新表不用回来改这里。"""
    for (table,) in connection.execute("SELECT name FROM sqlite_schema WHERE type='table'"):
        for foreign in connection.execute(f'PRAGMA foreign_key_list("{table}")'):
            if foreign[2] == "entity" and connection.execute(
                    f'SELECT 1 FROM "{table}" WHERE "{foreign[3]}"=? LIMIT 1',
                    (entity_id,)).fetchone():
                return True
    return False


def planned_revert(connection: sqlite3.Connection, source: str, batch: str) -> list[dict]:
    """这条后继建下的实体。链接与别名由撤回脚本按 `source`／`batch` 另认。"""
    if source != SOURCE:
        return []
    found = []
    for row in connection.execute(
            "SELECT id,canonical_name,metadata_json FROM entity WHERE kind='creator'"
            " AND metadata_json LIKE ?", (f"%{SOURCE}%",)):
        try:
            metadata = json.loads(row[2] or "{}")
        except ValueError:
            continue
        if metadata.get("source") == SOURCE and (not batch or metadata.get("batch") == batch):
            sources = connection.execute(
                "SELECT count(*) FROM follow_source WHERE entity_id=?", (row[0],)).fetchone()[0]
            found.append({"entity_id": int(row[0]), "name": str(row[1]),
                          "batch": str(metadata.get("batch") or ""), "sources": int(sources)})
    return found


def revert(connection: sqlite3.Connection, rows: list[dict]) -> dict:
    """解绑来源，再删没有别的引用的实体。链接与别名要先由调用方删掉。

    人后来给这位挂上的作品、资料或链接都算引用：那条实体就留着，只解绑来源。
    """
    unbound = removed = 0
    for row in rows:
        unbound += connection.execute(
            "UPDATE follow_source SET entity_id=NULL WHERE entity_id=?",
            (row["entity_id"],)).rowcount
        if not _referenced(connection, row["entity_id"]):
            removed += connection.execute(
                "DELETE FROM entity WHERE id=?", (row["entity_id"],)).rowcount
    return {"unbound": unbound, "removed": removed}
