"""订阅输入、试算和提交流程。所有规则仅依赖已登记连接，不允许客户端指定请求地址。"""
from __future__ import annotations

import json
import threading
import time
from collections import OrderedDict
from datetime import UTC, datetime, timedelta
from typing import Annotated, Literal
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from pydantic import Field

from . import media_identity, pt_submission as tx, settings_file
from .catalog_rules import normalise_code_key, release_code_from_filename
from .catalog_vocabulary import EDITION_ORDER
from .pt_decision import decide, rank_key
from .pt_site_requests import connection
from .pt_sites.base import SiteRelease, utc_now_text
from .pt_sites.presets import tracker_hosts
from .pt_subscriptions import codes, digest, inventory
from .pt_types import Filters, StrictBody, V1Error, opaque_id

Id = Annotated[str, Field(pattern=r"^[1-9][0-9]{0,17}$")]
Positive = Annotated[int, Field(ge=1, le=2**63 - 1)]


class Performer(StrictBody):
    """人物必须绑定现有实体。"""

    type: Literal["performer"]
    id: Positive


class Work(StrictBody):
    """单作品使用规范番号。"""

    type: Literal["work"]
    code: Annotated[str, Field(max_length=80)]


class Rule(Filters):
    """强制筛选与偏好与手动搜索共用。"""

    object: Performer | Work
    history: Literal["missing", "new_only"] = "new_only"
    search_connections: list[Id] = Field(default_factory=list, max_length=32)
    latest_connections: list[Id] = Field(default_factory=list, max_length=32)
    transports: list[Literal["torrent", "magnet"]] = Field(default_factory=lambda: ["torrent"])
    allow_partial: bool = False
    hourly_count: Positive | None = None
    hourly_bytes: Positive | None = None
    daily_count: Positive = 1
    daily_bytes: Positive = 10 * 1024**3
    timezone: str = "Asia/Shanghai"
    downloader_id: Id | None = None
    mapping_id: Id | None = None
    strategy: Literal["index_in_place", "hardlink", "copy"] = "index_in_place"
    edition_goal: str = "default"


def invalid():
    """拒绝拼错的规则，绝不将限制静默降级为建议。"""
    raise V1Error("INVALID_INPUT", status_code=422)


def validate(rule):
    """验证语义后再计算摘要，避免对象歧义或错误时区造成误投。"""
    try:
        ZoneInfo(rule.timezone)
    except (ZoneInfoNotFoundError, ValueError):
        invalid()
    if isinstance(rule.object, Work):
        key = normalise_code_key(rule.object.code)
        if not key or key != normalise_code_key(release_code_from_filename(rule.object.code)):
            invalid()
        rule.object.code = key
    if (not (rule.latest_connections or rule.search_connections) or not rule.transports
            or set(rule.prefer) - set(EDITION_ORDER) - {"resolution_desc", "size_desc", "size_asc", "pt_first"}
            or set(rule.require.editions or []) - set(EDITION_ORDER)
            or rule.edition_goal not in ("default", *EDITION_ORDER)
            or bool(rule.mapping_id) != bool(rule.downloader_id)
            or (rule.require.min_bytes or 0) > (rule.require.max_bytes if rule.require.max_bytes is not None else 2**63)):
        invalid()
    if rule.edition_goal != "default":
        if rule.require.editions and rule.require.editions != [rule.edition_goal]:
            invalid()
        rule.require.editions = [rule.edition_goal]
    return rule.model_dump(exclude_none=True)


def authorized(src):
    """自动投递须有显式许可和已验证的手动链路，单次搜索成功不授予取种权。"""
    profile = json.loads(src["profile_json"])
    caps = json.loads(src["capabilities_json"] or "{}")
    return bool(src["enabled"] and (src["cooldown_until"] or "") <= utc_now_text()
                and "auto" in profile.get("uses", []) and tracker_hosts(src["kind"], profile)
                and not caps.get("auth_failed") and caps.get("probe", {}).get("ok")
                and caps.get("verified_submission") == src["revision"])


def binding(con, rule):
    """绑定来源修订、目标实体和下载器代次，配置改变后要求复算。"""
    obj = rule["object"]
    if obj["type"] == "performer" and not con.execute(
            "SELECT 1 FROM entity WHERE id=? AND kind='performer'", (obj["id"],)).fetchone():
        raise V1Error("NOT_FOUND", status_code=404)
    sources = {}
    permitted = True
    for use in ("search", "latest"):
        for cid in rule[use + "_connections"]:
            src = connection(con, int(cid))
            if use not in json.loads(src["profile_json"]).get("uses", ["search"]) or (
                    use == "search" and src["kind"] == "rss"):
                invalid()
            sources[cid] = src["revision"]
            permitted &= authorized(src)
    route = None
    if rule.get("downloader_id"):
        client = tx.destination(con, int(rule["downloader_id"]))
        mapping = tx.mapping_for(con, client["id"], int(rule["mapping_id"]))
        # 配置端先拒绝跨库绑定，实际投递端仍会验证挂载可达性和来源根。
        root = media_identity.catalog(settings_file.active())[1].get(mapping["library_root_id"])
        if not root or root["library_id"] != rule["library_id"]:
            tx.conflict("MAPPING_STALE")
        if json.loads(client["capabilities_json"] or "{}").get("auth_failed"):
            permitted = False
        route = [client["generation"], client["revision"], mapping["revision"]]
    return dict(sources=sources, route=route, auto_allowed=bool(route and permitted and "torrent" in rule["transports"]))


def observed(row):
    """从脱敏快照还原决策字段，未提供的值保持未知。"""
    summary = json.loads(row["summary_json"] or "{}")
    return SiteRelease(row["remote_release_id"], row["observed_at"],
                       **{k: row[k] for k in ("size_bytes", "download_factor", "upload_factor",
                                            "promo_end_kind", "promo_until", "seeders")},
                       **{k: summary[k] for k in ("id_source", "title", "subtitle", "published_at",
                                                  "promo_evidence", "magnet_only") if k in summary})


def preview(db, library_id, rule, window):
    """只读指定时间窗口的脱敏样本。按同一作品排序后仅计入胜出者的体积。"""
    now = datetime.now(UTC)
    start, end = utc_now_text(now - timedelta(days=int(window[:-1]))), utc_now_text(now)
    rows = []
    unavailable = []
    with db.read_connection() as con:
        snapshot = binding(con, dict(rule,library_id=library_id))
        keys = codes(con, dict(kind=rule["object"]["type"], entity_id=rule["object"].get("id"),
                               rule_json=json.dumps(rule)))
        existing = inventory(con, dict(rule,library_id=library_id),keys)
        for cid in snapshot["sources"]:
            source = connection(con, int(cid))
            if (source["cooldown_until"] or "") > end:
                unavailable.append(cid)
            for row in con.execute("SELECT * FROM pt_release_observation WHERE connection_id=? "
                                   "AND observed_at BETWEEN ? AND ?", (int(cid), start, end)):
                if row["code_key"] in keys:
                    item = observed(row)
                    rows.append((cid, row["code_key"], item))
    counts = dict(matched=0, skipped=0, unknown=0, estimated_bytes=0)
    examples = []
    selected = set()
    for cid, code, item in sorted(rows, key=lambda r: rank_key(r[2], rule, site_id=r[0])):
        verdict = decide(item, rule, code=code, now=now, inventory=existing.get(code), transport="magnet" if item.magnet_only else "torrent")
        outcome = {"eligible": "matched", "excluded": "skipped"}.get(verdict.outcome, "unknown")
        reason = next(iter(verdict.reasons), "MATCHED")
        if outcome == "matched":
            if code in selected:
                outcome, reason = "skipped", "LOWER_RANK"
            else:
                selected.add(code)
                counts["estimated_bytes"] += item.size_bytes or 0
        counts[outcome] += 1
        if len(examples) < 30:
            examples.append(dict(title=item.title, code=code, connection_id=cid, outcome=outcome,
                                 reason_code=reason, size_bytes=item.size_bytes))
    rule = dict(rule, library_id=library_id, binding=snapshot)
    token = opaque_id("preview_")
    result = dict(preview_id=token, rule_digest=digest(rule), **counts, examples=examples,
                  unavailable_connections=unavailable, coverage={"sample_count":len(rows), "from":start, "until":end}, auto_allowed=snapshot["auto_allowed"])
    with _LOCK:
        while len(_DRAFTS) >= 256:
            _DRAFTS.popitem(last=False)
        _DRAFTS[token] = (db.db_path, time.monotonic()+900, rule, result)
    return result


_LOCK = threading.Lock()
_DRAFTS = OrderedDict()


def draft(db, con, token, mode, expected=None):
    """仅从本进程已验证的预览读取规则，保存或启用时复验配置。"""
    with _LOCK:
        saved = _DRAFTS.get(token)
    if not saved or saved[0] != db.db_path or saved[1] <= time.monotonic():
        raise V1Error("PREVIEW_EXPIRED", status_code=410)
    rule, result = saved[2:]
    if expected is not None and expected != result["rule_digest"]:
        tx.conflict("REVISION_CONFLICT")
    verify(con, rule, mode)
    return rule, result["rule_digest"]


def verify(con, rule, mode):
    """配置变更使旧确认失效，绝不借旧规则使用新地址或新账号。"""
    active = binding(con, rule)
    if active != rule.get("binding") or (mode == "auto" and not active["auto_allowed"]):
        tx.conflict("CONFIG_SOURCE_UNVERIFIED")


def lookup(con, rid):
    """查回业务行，缺失的订阅不返回空成功。"""
    row = con.execute("SELECT * FROM pt_subscription_rule WHERE id=?", (rid,)).fetchone()
    if not row:
        raise V1Error("NOT_FOUND", status_code=404)
    return row


def view(con, row):
    """业务快照与运行覆盖范围分离，后台调度不递增用户配置修订。"""
    rule = json.loads(row["rule_json"])
    library = rule.pop("library_id")
    saved = rule.pop("binding", {})
    rule.pop("baseline", None)
    cursor = json.loads(row["cursor_json"] or "{}")
    pending = con.execute("SELECT count(*) FROM pt_subscription_decision WHERE rule_id=? AND rule_revision=? "
                          "AND outcome='pending'", (row["id"], row["revision"])).fetchone()[0]
    due = [v["due"] for v in cursor.values() if v.get("due")]
    try:
        valid = bool(row["preview_digest"]) and saved == binding(con, dict(rule,library_id=library))
    except V1Error:
        valid = False
    obj = rule["object"]
    name = con.execute("SELECT canonical_name FROM entity WHERE id=?", (row["entity_id"],)).fetchone()
    label = name[0] if name else obj.get("code","")
    states = dict(con.execute("SELECT code_key,target_state FROM pt_target WHERE library_id=? AND edition_goal=?",
                              (library,rule.get("edition_goal","default"))))
    counts = dict(satisfied=0,in_progress=0,missing=0,review=0)
    keys = codes(con,row)
    existing = inventory(con,dict(rule,library_id=library),keys)
    for key in keys:
        state = states.get(key)
        if existing.get(key,{}).get("owned"):
            state = "satisfied"
        elif existing.get(key,{}).get("busy"):
            state = "reserved"
        if state != "ignored":
            counts[{"satisfied":"satisfied","reserved":"in_progress","review":"review"}.get(state,"missing")] += 1
    return dict(id=str(row["id"]), library_id=library, rule=rule, object_label=label,target_counts=counts, enabled=bool(row["enabled"]), mode=row["mode"],
                revision=row["revision"], previewed_at=row["previewed_at"], preview_valid=valid, pending_count=pending,
                next_run_at=(min(due) if due and not pending else utc_now_text()) if row["enabled"] else None,
                coverage={k: {f:v[f] for f in ("page","complete","watermark","reason") if f in v}
                          for k,v in cursor.items()}, updated_at=row["updated_at"])


def event(row):
    """决策公开身份、原因及引用，绝不公开下载地址和账号信息。"""
    ev = json.loads(row["evidence_json"] or "{}")
    release = ev.get("release", {})
    return dict(id=str(row["id"]), rule=ev.get("rule"), rule_revision=row["rule_revision"], outcome=row["outcome"],
                reason_code=row["reason_code"], code=ev.get("code"), title=release.get("title"),
                size_bytes=release.get("size_bytes"), connection_id=ev.get("connection_id"),
                target_id=str(row["target_id"]) if row["target_id"] else None,
                intent_id=str(row["intent_id"]) if row["intent_id"] else None, decided_at=row["decided_at"])
