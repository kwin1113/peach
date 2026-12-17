"""P10 旧磁力入口切换。归属只决定新订单，旧消费者不重新提交存量订单。"""
from __future__ import annotations

import hashlib
import json
import re

from . import pt_submission as tx
from .catalog_rules import normalise_code_key
from .pt_search import _clean, _target
from .pt_sites.base import utc_now_text
from .pt_types import V1Error, opaque_id
from .user_messages import UserValueError

# 已明确关联的兼容行不进入旧轮询、重试和后处理。绝不以番号、标签或哈希推断关联。
UNLINKED = ("NOT EXISTS(SELECT 1 FROM pt_download_intent i WHERE i.legacy_download_task_id=download_task.id) "
            "AND NOT EXISTS(SELECT 1 FROM pt_client_task t WHERE t.legacy_download_task_id=download_task.id)")


def _view(row):
    """管理面只返回本批次的显式键和盘点结果。"""
    result = dict(row)
    result["snapshot"] = json.loads(result.pop("snapshot_json"))
    result["snapshot"].pop("channel_digest", None)
    for key in ("downloader_id", "mapping_id"):
        result[key] = str(result[key])
    return result


def bindings(service):
    """读取已提交归属；重启不按当前下载器或目录重新选择。"""
    with service.store.database.read_connection() as con:
        return [_view(row) for row in con.execute("SELECT * FROM pt_dispatch_binding "
                                                  "ORDER BY library_id,entry,provider,downloader_id")]


def _binding(con, entry, provider):
    """旧请求没有实例或库选择参数。相同入口出现两种选择时禁止隐式择一。"""
    rows = con.execute("SELECT * FROM pt_dispatch_binding WHERE entry=? AND provider=?",
                       (entry, provider)).fetchall()
    if len(rows) > 1:
        tx.conflict("OWNERSHIP_CONFLICT")
    return rows[0] if rows else None


def _snapshot(con, provider, previous):
    """旧来源可由用户填写，无法据此断定入口。保守清点同渠道全部存量。"""
    rows = con.execute("SELECT id,info_hash,state,remote_id,progress,submitted_at FROM download_task "
                       f"WHERE provider=? AND {UNLINKED} ORDER BY id", (provider,)).fetchall()
    # 旧运行中记录仍由旧消费者只读查询；未见受理证据的记录阻止切换，绝不以超时放行。
    # 取消 BT 跟踪不等于远端取消。没有进度或身份回执的本地取消仍属未决。
    unresolved = [r["id"] for r in rows if r["state"] in {"submit_pending", "stalled"}
                  or (r["state"] == "cancelled" and r["submitted_at"] and not r["remote_id"]
                      and r["progress"] is None)
                  or (r["state"] in {"submitted", "remote_running"} and
                      (not r["info_hash"] or (not r["remote_id"] and r["progress"] is None)))]
    intents = con.execute("SELECT i.id,i.submission_state FROM pt_download_intent i "
                          "JOIN download_task d ON d.id=i.legacy_download_task_id "
                          "WHERE d.provider=? ORDER BY i.id", (provider,)).fetchall()
    ids = [r["id"] for r in rows]
    new_ids = [str(r["id"]) for r in intents]
    last = json.loads(previous["snapshot_json"]) if previous else {}
    return dict(legacy_ids=ids, unresolved_ids=unresolved, intent_ids=new_ids,
                unresolved_intent_ids=[str(r["id"]) for r in intents
                                       if r["submission_state"] not in {"submitted", "cancelled", "rejected"}],
                added_legacy_ids=sorted(set(ids) - set(last.get("legacy_ids", []))),
                added_intent_ids=sorted(set(new_ids) - set(last.get("intent_ids", [])), key=int))


def _channel(service, library_id, provider):
    """按真实渠道检查库身份，不允许客户端指定一个未配置的本地实例。"""
    catalog = service.channel_catalog
    channels = catalog.local_snapshot() if hasattr(type(catalog), "local_snapshot") else service.channel_snapshot()
    matches = [r for r in channels["providers"] if r["key"] == provider and r.get("configured")
               and r.get("kind") == "local" and r.get("library_id") == library_id]
    if len(matches) != 1:
        tx.conflict("CONFIG_SOURCE_UNVERIFIED")
    return matches[0]


def _channel_digest(service, channel):
    """本地指纹只用于识别同名渠道更换地址或媒体根，既不保存端点也不触碰认证值。"""
    if channel["key"] == "qbittorrent":
        address = service.config.qbittorrent_address
    else:
        from .downloads_rpc_settings import read_client
        address = read_client(service.credentials, "transmission").get("address", "")
    fields = [address, *(str(channel.get(k) or "") for k in ("library_id", "root_id", "root", "target"))]
    return hashlib.sha256(json.dumps(fields).encode()).hexdigest()


def _check_change(old, revision, library, downloader, mapping, generation, owner, snapshot):
    """版本竞争、跨实例重绑和跳过冻结的请求均拒绝，保持上次已提交的执行方。"""
    current = old["revision"] if old else 0
    if current != revision:
        raise V1Error("REVISION_CONFLICT", status_code=409, current_revision=current)
    if old and (old["library_id"] != library or old["downloader_id"] != downloader):
        tx.conflict("OWNERSHIP_CONFLICT")
    if owner == "frozen":
        return
    if not old or old["owner"] != "frozen" or old["mapping_id"] != mapping or old["generation"] != generation:
        tx.conflict("REVISION_CONFLICT")
    if snapshot["unresolved_ids"] or snapshot["unresolved_intent_ids"]:
        tx.conflict("OWNERSHIP_CONFLICT")
    frozen = json.loads(old["snapshot_json"])
    if frozen.get("channel_digest") != snapshot["channel_digest"]:
        tx.conflict("MAPPING_STALE")
    if frozen["legacy_ids"] != snapshot["legacy_ids"] or frozen["intent_ids"] != snapshot["intent_ids"]:
        tx.conflict("REVISION_CONFLICT")


def switch(service, *, library_id, entry, provider, downloader_id, mapping_id, owner, expected_revision):
    """在旧入口提交锁内清点。锁定目标和归属的短事务不做网络或目录探测。"""
    if (entry not in {"web", "browser"} or provider not in {"qbittorrent", "transmission"}
            or owner not in {"legacy", "v1", "frozen"} or type(expected_revision) is not int
            or not str(downloader_id).isdigit() or not str(mapping_id).isdigit() or not library_id):
        raise V1Error("INVALID_INPUT", status_code=422)
    downloader, mapping = int(downloader_id), int(mapping_id)
    with service._submit_lock, service._settings_lock:
        engine = service.pt_engine()
        if not service.available or not engine or engine.paused():
            tx.conflict("READ_ONLY_REPLICA")
        channel = _channel(service, library_id, provider)
        digest = _channel_digest(service, channel)
        with engine.db.read_connection() as con:
            dest = tx.destination(con, downloader)
            route = tx.mapping_for(con, downloader, mapping)
        if dest["driver"] != provider or route["remote_root"].rstrip("/") != channel["target"].rstrip("/"):
            tx.conflict("MAPPING_STALE")
        engine._root(dict(source_root_id=route["source_root_id"], library_id=library_id))
        with engine._write() as con:
            old = _binding(con, entry, provider)
            snapshot = _snapshot(con, provider, old)
            snapshot["channel_digest"] = digest
            generation = dest["generation"]
            if tx.destination(con, downloader, generation) != dest or tx.mapping_for(con, downloader, mapping) != route:
                tx.conflict("REVISION_CONFLICT")
            _check_change(old, expected_revision, library_id, downloader, mapping, generation, owner, snapshot)
            # 改执行方时保留同次冻结的增量和时间，不能用空的再次比对覆盖。
            if owner == "frozen":
                snapshot["frozen_at"] = utc_now_text()
            else:
                snapshot = json.loads(old["snapshot_json"]) | {"unresolved_ids": [], "unresolved_intent_ids": []}
            con.execute("INSERT INTO pt_dispatch_binding(library_id,entry,provider,downloader_id,generation,"
                        "mapping_id,owner,revision,cutover_at,snapshot_json) VALUES(?,?,?,?,?,?,?,?,?,?) "
                        "ON CONFLICT DO UPDATE SET generation=excluded.generation,mapping_id=excluded.mapping_id,"
                        "owner=excluded.owner,revision=excluded.revision,cutover_at=excluded.cutover_at,"
                        "snapshot_json=excluded.snapshot_json",
                        (library_id, entry, provider, downloader, generation, mapping, owner,
                         expected_revision+1, utc_now_text(), json.dumps(snapshot)))
            return _view(_binding(con, entry, provider))


def _submit(service, binding, channel, folder, magnet, code, title, origin):
    """只从明确选中的库、实例和映射生成公开候选。凭据、Tracker 和来源链接不落库。"""
    engine = service.pt_engine()
    if not engine or channel.get("library_id") != binding["library_id"]:
        tx.conflict("CONFIG_SOURCE_UNVERIFIED")
    code = normalise_code_key(_clean(str(code or ""))[:300])
    with engine._write() as con:
        tx.destination(con, binding["downloader_id"], binding["generation"])
        route = tx.mapping_for(con, binding["downloader_id"], binding["mapping_id"])
        if route["remote_root"].rstrip("/") != folder.rstrip("/"):
            tx.conflict("MAPPING_STALE")
        target, _ = _target(con, binding["library_id"], code or "manual:" + magnet.info_hash)
    # 入口来自调用栈而非用户提供的 origin。仅保留已知来源类型及本地数字键。
    source = str(origin or "paste")
    if not re.fullmatch(r"(paste|(?:asset|follow|wishlist):[0-9]+)", source):
        source = "paste"
    candidate = dict(transport="magnet", info_hash=magnet.info_hash, library_id=binding["library_id"],
                     target_id=target, code=code)
    legacy = dict(entry=binding["entry"], provider=binding["provider"], revision=binding["revision"],
                  origin="browser:public" if binding["entry"] == "browser" else source,
                  display_name=_clean(magnet.name)[:300], title=_clean(str(title or ""))[:300])
    engine.create_intent(candidate_id=opaque_id("public_"), target_id=target,
                         downloader_id=binding["downloader_id"], mapping_id=binding["mapping_id"],
                         candidate_lookup=lambda *_args, **_kw: candidate, idempotency_key=opaque_id("legacy_"),
                         strategy="index_in_place", legacy=legacy)
    return service.store.by_hash(magnet.info_hash)


def dispatch(service, entry, channel, folder, magnet, code, title, origin):
    """返回空只代表明确属于旧实现。已冻结、实例失联或配置变化绝不回落旧实现。"""
    provider = channel["key"]
    if provider not in {"qbittorrent", "transmission"}:
        return None
    try:
        with service.store.database.read_connection() as con:
            binding = _binding(con, entry, provider)
        if not binding:
            return None
        if binding["owner"] == "frozen":
            tx.conflict("OWNERSHIP_CONFLICT")
        if json.loads(binding["snapshot_json"]).get("channel_digest") != _channel_digest(service, channel):
            tx.conflict("MAPPING_STALE")
        if binding["owner"] == "legacy":
            return None
        return _submit(service, binding, channel, folder, magnet, code, title, origin)
    except V1Error as error:
        raise UserValueError(error.code, error.params) from None


def attach(con, intent, data, legacy):
    """与 T1 同事务生成兼容 ID、提交审计和唯一关联，不能先写一侧再补另一侧。"""
    row = _binding(con, legacy["entry"], legacy["provider"])
    if (not row or row["owner"] != "v1" or row["revision"] != legacy["revision"]
            or row["library_id"] != data["library_id"] or row["downloader_id"] != intent["downloader_id"]
            or row["generation"] != intent["downloader_generation"] or row["mapping_id"] != intent["mapping_id"]
            or data.get("transport") != "magnet"):
        tx.conflict("OWNERSHIP_CONFLICT")
    digest, now = intent["info_hash"], intent["created_at"]
    item = (digest, legacy["provider"], "", data["remote_root"], data["code"] or None, legacy["origin"])
    idx = con.execute("INSERT INTO download_task(info_hash,provider,source_uri,target,code,origin,display_name,"
                      "title,state,submitted_at,updated_at) VALUES(?,?,?,?,?,?,?,?,'submitted',?,?)",
                      (*item, legacy["display_name"], legacy["title"], now, now)).lastrowid
    con.execute("INSERT INTO download_submission(task_id,info_hash,provider,source_uri,target,code,origin,"
                "outcome,created_at) VALUES(?,?,?,?,?,?,?,'submitted',?)", (idx, *item, now))
    con.execute("UPDATE pt_download_intent SET legacy_download_task_id=? WHERE id=?", (idx, intent["id"]))


def require_unclaimed(con, digest):
    """旧消费者发起远端提交前在保存事务检查 v1 占用，封住 T1/T2 并发窗口。"""
    if digest and con.execute("SELECT 1 FROM pt_download_intent WHERE info_hash=? AND submission_state "
                              "NOT IN ('cancelled','rejected','pending_confirm') UNION ALL "
                              "SELECT 1 FROM pt_client_task WHERE info_hash=? AND active_flag=1 LIMIT 1",
                              (digest, digest)).fetchone():
        raise UserValueError("errors.downloads.channelUnavailable")


def _state(row):
    """旧枚举只作只读投影，未知状态不能被当成失败而触发旧重试。"""
    if row["asset_id"]:
        return "ingested"
    if row["submission_state"] in {"cancelled", "rejected"} or row["download_state"] == "error":
        return "cancelled" if row["submission_state"] == "cancelled" else "failed"
    if row["download_state"] == "completed":
        return "remote_done"
    return "remote_running" if row["download_state"] else "submitted"


def project(con, tasks):
    """按实际外键一次合并当前页，不改旧 ID、分页锚点、历史日志和原始状态。"""
    by_id = {t.id: t for t in tasks if t}
    if not by_id or not has_v1(con):
        return tasks
    marks = ",".join("?" for _ in by_id)
    rows = con.execute(
        "SELECT d.id,i.id AS intent_id,i.submission_state,t.id AS client_task_id,t.download_state,"
        "coalesce(t.updated_at,i.updated_at) AS updated_at,"
        "(SELECT f.asset_id FROM pt_task_file f WHERE f.client_task_id=t.id AND f.asset_id IS NOT NULL "
        "AND NOT EXISTS (SELECT 1 FROM pt_asset_visibility h WHERE h.asset_id=f.asset_id) "
        "ORDER BY f.is_main DESC,f.file_index LIMIT 1) AS asset_id "
        "FROM download_task d LEFT JOIN pt_download_intent i ON i.legacy_download_task_id=d.id "
        "LEFT JOIN pt_client_task t ON t.id=coalesce(i.client_task_id,"
        "(SELECT id FROM pt_client_task x WHERE x.legacy_download_task_id=d.id)) "
        f"WHERE d.id IN ({marks}) AND (i.id IS NOT NULL OR t.id IS NOT NULL)", tuple(by_id))
    for row in rows:
        task = by_id[row["id"]]
        task.intent_id = str(row["intent_id"]) if row["intent_id"] else None
        task.client_task_id = str(row["client_task_id"]) if row["client_task_id"] else None
        task.asset_id = row["asset_id"] or task.asset_id
        task.state = _state(row)
        task.updated_at = row["updated_at"]
    return tasks


def has_v1(con):
    """兼容仍在升级前版本上运行的只读账本。"""
    return bool(con.execute("SELECT 1 FROM sqlite_schema WHERE type='table' AND name='pt_download_intent'").fetchone())


def issue_count(con):
    """未决意图与已物化任务分开计数，多个异常原因或历史关联最多贡献一项。"""
    if not has_v1(con):
        return 0
    return con.execute(
        "SELECT (SELECT count(*) FROM pt_download_intent WHERE client_task_id IS NULL "
        "AND submission_state IN ('acquisition_unknown','submit_unknown','blocked')) + "
        "(SELECT count(*) FROM pt_client_task WHERE active_flag=1 AND (missing_flag=1 "
        "OR download_state IN ('error','unknown') OR seeding_state='tracker_error'))").fetchone()[0]


def in_progress(con, code):
    """脚本只需作品级占用信息，不返回新意图、站点、实例、路径或用户的搜索历史。"""
    return has_v1(con) and bool(con.execute(
        "SELECT 1 FROM pt_target g JOIN pt_download_intent i ON i.target_id=g.id "
        "WHERE g.code_key=? AND i.submission_state NOT IN ('cancelled','rejected') LIMIT 1",
        (code,)).fetchone())
