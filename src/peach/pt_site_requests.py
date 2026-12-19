"""搜索、详情与取种共用的持久预算，连接只持有自己消费的请求。"""
from __future__ import annotations

import json
import threading
from collections import defaultdict
from contextlib import contextmanager
from datetime import UTC, datetime, timedelta

from .pt_sites.base import (
    BudgetLedger, SiteAuthError, SiteGatewayError, SiteRateLimited, parse_utc_text, utc_now_text,
)
from .pt_sites.mteam import budget_windows
from .pt_types import V1Error

# 同账号跨分区只允许一条活动请求。协议层仍负责站点最小间隔。
_LOCKS = defaultdict(threading.Lock)


def connection(con, connection_id: int, revision: int | None = None):
    """每次请求都要重新核对连接代次与启用状态。"""
    row = con.execute("SELECT * FROM pt_site_connection WHERE id=? AND enabled=1",
                      (connection_id,)).fetchone()
    if not row or (revision is not None and revision != row["revision"]):
        raise V1Error("CONFIG_SOURCE_UNVERIFIED", status_code=409)
    return row


def wait_ms(con, row, kind: str, now: datetime) -> int:
    """只读合计同站同账号全部窗口，包括已停用分区的消耗和站点冷却。"""
    ms = int(now.timestamp() * 1000)
    combined = BudgetLedger(budget_windows(json.loads(row["budget_json"])))
    histories = con.execute("SELECT budget_json,cooldown_until FROM pt_site_connection "
                            "WHERE site_id=? AND account_key IS ?", (row["site_id"], row["account_key"]))
    waits = [0]
    for other in histories:
        until = parse_utc_text(other["cooldown_until"] or "")
        if until:
            waits.append(int((until - now).total_seconds() * 1000))
        events = json.loads(other["budget_json"]).get("events", {})
        combined.state["events"].setdefault(kind, []).extend(events.get(kind, []))
    # 账号请求分散在不同连接，按实际发生时间计算下一次释放额度。
    combined.state["events"].get(kind, []).sort()
    if row["kind"] == "mteam":
        waits.append(combined.check(kind, ms) or 0)
    return max(waits)


def charge(con, row, kind: str, now: datetime) -> None:
    """仅在发出请求前的短写事务中复查并扣费，提前测算不占用名额。"""
    ms = int(now.timestamp() * 1000)
    delay = wait_ms(con, row, kind, now)
    if delay > 0:
        raise SiteRateLimited("shared budget exhausted", retry_after_ms=delay, local=True)
    state = json.loads(row["budget_json"])
    ledger = BudgetLedger(budget_windows(state), state)
    ledger.prune(ms)
    ledger.consume(kind, ms)
    con.execute("UPDATE pt_site_connection SET budget_json=? WHERE id=?",
                (json.dumps(ledger.state), row["id"]))


def record_stage(con, idx, revision, stage, state, *, reason=None, checked_at=None):
    """原子更新单个阶段。只存本地状态与时间，不允许写入协议正文、私有链接或异常。"""
    record = {"state": state, "checked_at": checked_at or utc_now_text()}
    if reason in {"unapproved_tracker", "missing_tracker"}:
        reason = "TRACKER_CONFLICT"
    if reason in {"SOURCE_DENIED", "SOURCE_FAILED", "SOURCE_TIMEOUT", "SITE_GATEWAY_ERROR", "RATE_LIMITED",
                  "CLIENT_OFFLINE", "CLIENT_REJECTED", "TRACKER_CONFLICT", "FILE_CONFLICT", "PATH_CONFLICT",
                  "OWNERSHIP_CONFLICT", "MISSING_EVIDENCE", "SOURCE_INCOMPLETE", "DEPENDENCY_OFFLINE",
                  "DOWNLOAD_ADDRESS_REJECTED", "NOT_OBSERVED", "ACQUISITION_INTERRUPTED"}:
        record["reason"] = reason
    con.execute("UPDATE pt_site_connection SET capabilities_json=json_set(coalesce(capabilities_json,'{}'),"
                "?,json(?)) WHERE id=? AND revision=?",
                ("$.activity." + stage, json.dumps(record), idx, revision))


@contextmanager
def observed_search(database, row):
    """只包裹真实站点请求。缓存、预算等待和本地磁力检索都不刷新观测。"""
    stage = "latest" if row["kind"] == "rss" else "search"
    reason = None
    try:
        yield
    except Exception as error:
        if isinstance(error, SiteAuthError):
            reason = "SOURCE_DENIED"
        elif isinstance(error, SiteRateLimited):
            reason = "RATE_LIMITED"
        elif isinstance(error, SiteGatewayError):
            reason = "SITE_GATEWAY_ERROR"
        elif isinstance(error, TimeoutError):
            reason = "SOURCE_TIMEOUT"
        else:
            reason = "SOURCE_FAILED"
        raise
    finally:
        with database.write_transaction(notify=False) as con:
            state = "blocked" if reason else "verified"
            record_stage(con, row["id"], row["revision"], stage, state, reason=reason)
            if not reason:
                record_stage(con, row["id"], row["revision"], "auth", "verified")


@contextmanager
def site_slot(database, row):
    """串行 API 操作。失败时仅更新发生故障的旧修订，绝不覆盖用户刚修改的配置。"""
    key = (database.db_path, row["site_id"], row["account_key"])
    with _LOCKS[key]:
        try:
            yield
        except SiteAuthError:
            with database.write_transaction(notify=False) as con:
                # 先登记被拒绝的认证，再使旧修订失效，避免仍显示旧的成功状态。
                record_stage(con, row["id"], row["revision"], "auth", "blocked", reason="SOURCE_DENIED")
                con.execute("UPDATE pt_site_connection SET enabled=0,revision=revision+1,"
                            "capabilities_json=json_insert(capabilities_json,'$.identity_since',revision) "
                            "WHERE id=? AND revision=?", (row["id"], row["revision"]))
            raise
        except SiteRateLimited as error:
            # 本地拦截没有访问站点，也不能将搜索额度写成整站冷却而阻断取种。
            if error.local:
                raise
            until = utc_now_text(datetime.now(UTC) + timedelta(milliseconds=error.retry_after_ms or 60000))
            with database.write_transaction(notify=False) as con:
                con.execute("UPDATE pt_site_connection SET cooldown_until=max(coalesce(cooldown_until,''),?) "
                            "WHERE id=? AND revision=?", (until, row["id"], row["revision"]))
            raise


def reserve_read(database, row, kind: str) -> None:
    """只读站点请求也须先登记再发出，失败同样计费。"""
    with database.write_transaction(notify=False) as con:
        con.execute("BEGIN IMMEDIATE")
        current = connection(con, row["id"], row["revision"])
        charge(con, current, kind, datetime.now(UTC))
