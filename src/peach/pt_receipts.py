"""`pt_request_receipt` 的领域规则（第 09 章「操作进度与回执」）。

只管持久语义：幂等键校验、请求摘要、重放判定、操作 ID 与保留清理。
执行进度在 `task_run`（由 `task_runs.py` 维护），HTTP 依赖在 `web_v1_common`。

回执承担「丢响应后可查回」：同一主体、操作与键先查原回执；摘要一致返回
原记录，不一致拒绝 `KEY_REUSED`。未决（pending/running/unknown）回执与
尚未到期的已定回执一律不清理；`run_id` 经外键在任务运行被清理时置空，
快照仍可查询。
"""
from __future__ import annotations

import hashlib
import json
import re
import sqlite3
from typing import Any, Mapping

from .pt_types import (
    INVALID_IDEMPOTENCY_KEY,
    KEY_REUSED,
    OperationState,
    V1Error,
    opaque_id,
)

#: 幂等键长度区间（第 15 章：16–128 位随机键）。
MIN_KEY_LENGTH = 16
MAX_KEY_LENGTH = 128
_KEY_PATTERN = re.compile(r"[A-Za-z0-9._:-]+")

#: 已定回执的保留期：业务结果确定后至少 30 天。
RETENTION_DAYS = 30

#: 未决或存在未核对项的状态，清理时无条件跳过。
UNDECIDED_STATES = (OperationState.PENDING, OperationState.RUNNING, OperationState.UNKNOWN)


def validate_idempotency_key(key: Any) -> str:
    """幂等键必须是 16–128 位可打印 ASCII 随机串，排除空白与控制字符。"""
    if (not isinstance(key, str) or not MIN_KEY_LENGTH <= len(key) <= MAX_KEY_LENGTH
            or not _KEY_PATTERN.fullmatch(key)):
        raise V1Error(INVALID_IDEMPOTENCY_KEY, {"min": MIN_KEY_LENGTH, "max": MAX_KEY_LENGTH},
                      status_code=422)
    return key


def request_digest(operation: str, params: Mapping[str, Any]) -> str:
    """规范化请求摘要：排序键名的紧凑 JSON 的 SHA-256。

    摘要覆盖目标、版本与所有影响执行的参数；票据、请求 ID 与键本身不进摘要。
    """
    canonical = json.dumps({"operation": operation, "params": dict(params)},
                           sort_keys=True, separators=(",", ":"), ensure_ascii=False)
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def issue_operation_id() -> str:
    """在消费票据的同一临界区内生成随机不透明操作 ID。"""
    return opaque_id("op_")


def find(connection: sqlite3.Connection, actor: str, operation: str,
         idempotency_key: str) -> sqlite3.Row | None:
    return connection.execute(
        "SELECT * FROM pt_request_receipt WHERE actor=? AND operation=? AND idempotency_key=?",
        (actor, operation, idempotency_key)).fetchone()


def accept(connection: sqlite3.Connection, *, actor: str, operation: str,
           idempotency_key: str, digest: str, response: Mapping[str, Any], now: str,
           state: OperationState = OperationState.PENDING,
           operation_id: str | None = None,
           business_ref: Mapping[str, Any] | None = None) -> sqlite3.Row:
    """受理一条有副作用的命令；同键重放按摘要判定。

    返回持久行（重放时是原回执）。调用方负责外层短写事务；本函数不提交。
    """
    existing = find(connection, actor, operation, idempotency_key)
    if existing is not None:
        if existing["request_digest"] != digest:
            raise V1Error(KEY_REUSED, {"operation": operation}, status_code=409)
        return existing
    connection.execute(
        "INSERT INTO pt_request_receipt(actor,operation,idempotency_key,request_digest,response_json,"
        "state,operation_id,business_ref_json,created_at) VALUES(?,?,?,?,?,?,?,?,?)",
        (actor, operation, idempotency_key, digest, json.dumps(dict(response), ensure_ascii=False),
         state.value, operation_id,
         json.dumps(dict(business_ref), ensure_ascii=False) if business_ref is not None else None, now))
    return find(connection, actor, operation, idempotency_key)


def bind_run(connection: sqlite3.Connection, receipt_id: int, run_id: int | None) -> None:
    """异步动作开始执行后绑定任务运行；运行记录被清理时外键自动置空。"""
    connection.execute("UPDATE pt_request_receipt SET run_id=?,revision=revision+1 WHERE id=?",
                       (run_id, receipt_id))


def finalize(connection: sqlite3.Connection, receipt_id: int, *, state: OperationState,
             results: list[Mapping[str, Any]] | None = None, now: str | None = None) -> None:
    """业务结果确定后写终态快照，并从该时刻起保留 `RETENTION_DAYS` 天。

    `now` 给确定性测试用；保留期从同一时刻起算，`expires_at` 与 `finalized_at`
    严格相差 30 天，不混入真实墙钟。
    """
    from datetime import datetime, timedelta, timezone

    stamp = now or datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")
    base = datetime.fromisoformat(stamp.replace("Z", "+00:00"))
    expires = (base + timedelta(days=RETENTION_DAYS)
               ).isoformat(timespec="milliseconds").replace("+00:00", "Z")
    connection.execute(
        "UPDATE pt_request_receipt SET state=?,results_json=?,finalized_at=?,expires_at=?,"
        "revision=revision+1 WHERE id=?",
        (state.value, json.dumps(list(results or []), ensure_ascii=False), stamp, expires, receipt_id))


def cleanup(connection: sqlite3.Connection, *, now: str) -> int:
    """清掉已定且到期的回执；未决或有未核对项的不清理，返回删除行数。"""
    undecided = ",".join("?" for _ in UNDECIDED_STATES)
    cursor = connection.execute(
        f"DELETE FROM pt_request_receipt WHERE expires_at IS NOT NULL AND expires_at<=? "
        f"AND state NOT IN ({undecided})",
        (now, *(state.value for state in UNDECIDED_STATES)))
    return cursor.rowcount
