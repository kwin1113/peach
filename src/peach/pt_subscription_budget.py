"""自动派发与意图事务的交界，始终借用 T1/T2 已持有的写连接。"""
import json
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from .pt_types import V1Error


def check(con, data, stamp, *, exclude=None):
    """归属按发起日，实际提交跨日不重算。明确拒绝和取消释放，结果未明继续占用。"""
    if not data.get("rule_id"):
        return
    rule = data["rule"]
    tz = ZoneInfo(rule["timezone"])
    origin = datetime.fromisoformat(stamp)
    day = origin.astimezone(tz).date()
    # 决策持久引用发起意图。其他规则共享而不重复计数；修订规则不重置今日已用额度。
    rows = con.execute("SELECT i.id,i.created_at,i.budget_json FROM pt_subscription_decision d "
                       "JOIN pt_download_intent i ON i.id=d.intent_id WHERE d.rule_id=? "
                       "AND d.reason_code='ACCEPTED' AND i.submission_state NOT IN ('cancelled','rejected') "
                       "AND i.id<>? AND i.created_at>=?",
                       (data["rule_id"], exclude or 0, (origin-timedelta(days=2)).isoformat()))
    counts = {"daily_count":1, "hourly_count":1, "daily_bytes":data["size_bytes"], "hourly_bytes":data["size_bytes"]}
    for row in rows:
        created = datetime.fromisoformat(row["created_at"])
        size = json.loads(row["budget_json"])["size_bytes"]
        for name, applies in (("daily", created.astimezone(tz).date() == day),
                              ("hourly", abs(origin-created) < timedelta(hours=1))):
            if applies:
                counts[name+"_count"] += 1
                counts[name+"_bytes"] += size
    if any(rule.get(k) is not None and v > rule[k] for k,v in counts.items()):
        raise V1Error("BUDGET_EXHAUSTED", status_code=429)


def accept(con, data, row):
    """意图、额度、决策和幂等回执共同提交，任一引用过期即整单回滚。"""
    if not data.get("rule_id"):
        return
    check(con, data, row["created_at"], exclude=row["id"])
    saved = con.execute("UPDATE pt_subscription_decision SET outcome='accepted',reason_code='ACCEPTED',"
                        "intent_id=?,decided_at=? WHERE id=? AND rule_id=? AND rule_revision=? "
                        "AND target_id=? AND observation_id=? AND outcome='pending'",
                        (row["id"],row["created_at"],data["decision_id"],data["rule_id"],data["rule_revision"],
                         row["target_id"],row["observation_id"]))
    if saved.rowcount != 1:
        raise V1Error("REVISION_CONFLICT", status_code=409)
