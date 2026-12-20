"""T1–T3 共用的事务内验证、清单与任务物化。所有方法均不发网络请求。"""
from __future__ import annotations

import json
from datetime import timedelta
from pathlib import Path
from urllib.parse import urlsplit

from . import pt_receipts
from .pt_clients.base import AddOutcome
from .pt_site_requests import connection, record_stage
from .pt_sites.base import SiteRelease, parse_utc_text, site_labels, utc_now_text
from .pt_sites.bencode_strict import TorrentRejected, validate_torrent
from .pt_types import OperationState, V1Error, opaque_id


def conflict(reason: str):
    """业务冲突只保留原因码，不把远端地址和正文写入响应。"""
    raise V1Error(reason, status_code=409)


def load(con, intent_id):
    """读取单个意图，内部统一使用数据库整数 ID。"""
    row = con.execute("SELECT * FROM pt_download_intent WHERE id=?", (intent_id,)).fetchone()
    if not row:
        raise V1Error("NOT_FOUND", status_code=404)
    return dict(row)


def view(row, request_id=None):
    """意图只读视图严禁包含下载凭据、清单和内部预算。"""
    state = row["submission_state"]
    next_action = {"submit_unknown": "reconcile", "blocked": "review", "submitted": "open_task",
                   "acquisition_unknown": "review", "pending_confirm": "confirm",
                   "cancelled": "none", "rejected": "none"}.get(state, "poll_intent")
    result = {"intent_id": str(row["id"]), "submission_state": state,
              "client_task_id": str(row["client_task_id"]) if row["client_task_id"] else None,
              "next_action": next_action, "request_id": request_id or opaque_id("req_")}
    if request_id is None:
        # 仅公开预计恢复时间，不暴露预算、目录或站点凭据。
        if state == "queued" and row["reason"] == "RATE_LIMITED":
            result["retry_at"] = json.loads(row["budget_json"]).get("retry_at")
        result.update({key: row[key] for key in ("reason", "attempt_count", "revision", "updated_at")})
    return result


def _observe_submission(con, old, current):
    """按实际推进阶段记账。下载器必须回读核对后才显示已接收，断线只记待核对。"""
    state = current["submission_state"]
    data = json.loads(current["budget_json"] or "{}")
    if data.get("transport") == "magnet" or not data.get("connection_id"):
        return
    if old["submission_state"] == "acquiring" and not data.get("resolved_at"):
        outcome = {"acquisition_unknown": "uncertain", "blocked": "blocked"}.get(state)
        stage = "resolve"
    elif current["submit_attempt_id"]:
        outcome = {"submitted": "verified", "rejected": "blocked", "submit_unknown": "uncertain",
                   "blocked": "blocked"}.get(state)
        stage = "receive"
    else:
        return
    reason = current["reason"]
    if state == "submitted":
        # qB 返回重复或无法证明归属时，仅观察既有任务，不能显示本次接收已验证。
        task = con.execute("SELECT ownership FROM pt_client_task WHERE id=?", (current["client_task_id"],)).fetchone()
        if not task or task["ownership"] != "peach_managed":
            outcome, reason = "uncertain", "OWNERSHIP_CONFLICT"
    if outcome:
        record_stage(con, data["connection_id"], data["connection_revision"], stage, outcome,
                     reason=reason, checked_at=current["updated_at"])


def change(con, old, state, *, reason=None, **extra):
    """比较修订、状态和尝试编号。取消、重试、对账竞争时只有一方获得本次推进权。"""
    updated = {"submission_state": state, "reason": reason, "updated_at": utc_now_text(), **extra}
    assignments = ",".join(f"{field}=?" for field in updated)
    affected = con.execute(f"UPDATE pt_download_intent SET {assignments}, revision=revision+1 "
                           "WHERE id=? AND revision=? AND submission_state=? AND submit_attempt_id IS ?",
                           (*updated.values(), old["id"], old["revision"], old["submission_state"],
                            old["submit_attempt_id"]))
    if affected.rowcount != 1:
        conflict("REVISION_CONFLICT")
    current = load(con, old["id"])
    _observe_submission(con, old, current)
    if state in {"cancelled", "rejected"} and old["submission_state"] != "pending_confirm":
        con.execute("UPDATE pt_target SET target_state='waiting_match',revision=revision+1,updated_at=? "
                    "WHERE id=? AND target_state='reserved'", (current["updated_at"], old["target_id"]))
    # 回执的首个响应保持不变。业务终态另记，未决项永不按过期处理。
    if state in {"submitted", "cancelled", "rejected"}:
        final = {"submitted": OperationState.SUCCEEDED, "cancelled": OperationState.CANCELLED,
                 "rejected": OperationState.FAILED}[state]
        receipts = con.execute("SELECT id FROM pt_request_receipt WHERE operation='create_intent' "
                               "AND business_ref_json=? AND finalized_at IS NULL",
                               (json.dumps({"intent_id": old["id"]}),)).fetchall()
        for receipt in receipts:
            pt_receipts.finalize(con, receipt["id"], state=final, results=[view(current)])
    return current


def target_available(con, target_id):
    """已满足、忽略和活跃占用的目标不会因更换下载器而解锁。"""
    row = con.execute("SELECT * FROM pt_target WHERE id=?", (target_id,)).fetchone()
    if not row:
        raise V1Error("NOT_FOUND", status_code=404)
    if row["target_state"] in {"satisfied", "reserved", "ignored"}:
        conflict("TARGET_BUSY")
    return row


def reserve_target(con, target_id):
    """在同一个写事务中转移目标占用。"""
    target_available(con, target_id)
    con.execute("UPDATE pt_target SET target_state='reserved',revision=revision+1,updated_at=? WHERE id=?",
                (utc_now_text(), target_id))


def active_mappings(con, downloader_id, mapping_id=None):
    """列出当前实例代次可用的最新映射。实例启停和熔断仍由调用者检查。"""
    # 旧版映射只保留用于核对在途任务，新接单只能使用当前下载器代次中该组根的最新版本。
    return con.execute("SELECT m.* FROM pt_path_mapping m JOIN pt_downloader d ON d.id=m.downloader_id "
                       "WHERE m.downloader_id=? AND (? IS NULL OR m.id=?) "
                       "AND coalesce(json_extract(m.probe_result_json,'$.generation'),1)=d.generation "
                       "AND NOT EXISTS(SELECT 1 FROM pt_path_mapping newer "
                       "WHERE newer.downloader_id=m.downloader_id AND newer.version>m.version "
                       "AND newer.source_root_id=m.source_root_id AND newer.library_root_id=m.library_root_id)",
                       (downloader_id, mapping_id, mapping_id)).fetchall()


def auto_hardlink(mapping):
    """只有本次明确授权且通过跨目录实测的硬链接映射才能触发自动整理。"""
    probe = json.loads(mapping["probe_result_json"] or "{}")
    return (mapping["mode"] == "hardlink" and probe.get("auto_hardlink") is True
            and any(c["name"] == "hardlink" and c["state"] == "ok" for c in probe.get("checks", [])))


def mapping_for(con, downloader_id, mapping_id):
    """要求显式绑定下载端的映射，只有唯一候选可省略版本 ID。"""
    rows = active_mappings(con, downloader_id, mapping_id)
    if len(rows) != 1:
        conflict("MAPPING_STALE")
    row = rows[0]
    path = row["remote_root"]
    if (not path.startswith("/") or "//" in path or ".." in path.split("/") or "." in path.split("/")
            or "\\" in path or not path.strip("/")):
        conflict("MAPPING_STALE")
    return row


def destination(con, downloader_id, generation=None):
    """拒绝停用或代次漂移的下载器。"""
    row = con.execute("SELECT * FROM pt_downloader WHERE id=? AND enabled=1", (downloader_id,)).fetchone()
    if not row or (generation is not None and generation != row["generation"]):
        conflict("CONFIG_SOURCE_UNVERIFIED")
    return row


def require_config(con, intent, data):
    """T1a、T2 和启动前重读授权、站点修订、下载器代次、映射、目标及自动规则。"""
    site = None
    if data.get("transport") != "magnet":
        site = connection(con, data["connection_id"], data["connection_revision"])
    client = destination(con, intent["downloader_id"], intent["downloader_generation"])
    mapping = mapping_for(con, intent["downloader_id"], intent["mapping_id"])
    if (mapping["revision"] != data["mapping_revision"] or mapping["version"] != data["mapping_version"]
            or mapping["source_root_id"] != data["source_root_id"] or mapping["remote_root"] != data["remote_root"]
            or client["revision"] != data["downloader_revision"]):
        conflict("MAPPING_STALE")
    if data.get("rule_id") is not None:
        rule = con.execute("SELECT * FROM pt_subscription_rule WHERE id=? AND enabled=1",
                           (data["rule_id"],)).fetchone()
        if not rule or rule["revision"] != data["rule_revision"] or rule["mode"] != "auto":
            conflict("REVISION_CONFLICT")
        from .pt_subscription_rules import verify
        if (not rule["preview_digest"] or json.loads(rule["rule_json"]) != data["rule"]
                or str(site["id"]) not in data["rule"]["binding"]["sources"]):
            conflict("CONFIG_SOURCE_UNVERIFIED")
        verify(con, data["rule"], "auto")
    target = con.execute("SELECT * FROM pt_target WHERE id=?", (intent["target_id"],)).fetchone()
    if (not target or data["library_id"] != target["library_id"] or data["target_code"] != target["code_key"]
            or target["target_state"] in {"ignored", "satisfied"}):
        conflict("TARGET_BUSY")
    # 换种在限流、重试及下载器回读之间可能跨越多轮同步。
    if ref := data.get("replacement"):
        from .pt_replacement import original
        original(con, **ref)
    return site


def observed(con, candidate):
    """T1 复制独立发布快照，观测行随后过期也不改变任务身份。"""
    row = con.execute("SELECT * FROM pt_release_observation WHERE id=? AND connection_id=? "
                      "AND remote_release_id=?", (candidate["observation_id"], candidate["connection_id"],
                                                 candidate["remote_id"])).fetchone()
    if not row:
        raise V1Error("CANDIDATE_EXPIRED", status_code=410)
    summary = json.loads(row["summary_json"] or "{}")
    if summary.get("magnet_only") or not row["size_bytes"] or row["size_bytes"] < 0:
        conflict("MISSING_EVIDENCE")
    return SiteRelease(remote_id=row["remote_release_id"], observed_at=row["observed_at"],
                       site_labels=site_labels(summary.get("site_labels")),
                       title=summary.get("title", ""), subtitle=summary.get("subtitle", ""),
                       size_bytes=row["size_bytes"], seeders=row["seeders"], promo_end_kind=row["promo_end_kind"],
                       promo_until=row["promo_until"], download_factor=row["download_factor"],
                       upload_factor=row["upload_factor"], promo_evidence=summary.get("promo_evidence", {}))


def release_available(con, site, data, intent_id=0):
    """持写锁检查持久发布身份。候选、目标及签名 URL 都会变化，不能用来判重。"""
    if site is None:
        return  # 公共磁力仍按哈希查重。
    caps = json.loads(site["capabilities_json"] or "{}")
    # 旧版没有凭据边界时仅信任同修订。账号替换后仍由跨实例哈希校验保护既有文件。
    since = caps.get("identity_since", site["revision"])
    duplicate = con.execute(
        "SELECT 1 FROM pt_download_intent i LEFT JOIN pt_client_task t ON t.id=i.client_task_id "
        "WHERE i.id<>? AND i.submission_state NOT IN ('cancelled','rejected') "
        "AND (i.submission_state<>'submitted' OR t.active_flag=1) "
        "AND CAST(json_extract(i.budget_json,'$.connection_id') AS INTEGER)=? "
        "AND json_extract(i.budget_json,'$.connection_revision')>=? "
        "AND json_extract(i.budget_json,'$.remote_id')=? LIMIT 1",
        (intent_id, site["id"], since, data["remote_id"])).fetchone()
    if duplicate:
        conflict("RELEASE_ALREADY_REQUESTED")


def hash_available(con, info_hash, intent_id):
    """所有启用实例共池。数据库写锁串行化 T2，避免两个端点同时通过网络查重。"""
    pending = con.execute("SELECT 1 FROM pt_download_intent WHERE id<>? AND info_hash=? "
                          "AND submission_state IN ('queued','rechecking','submitting','submit_unknown','blocked')", (intent_id, info_hash)).fetchone()
    active = con.execute("SELECT 1 FROM pt_client_task WHERE info_hash=? AND active_flag=1",
                         (info_hash,)).fetchone()
    # 切换后兼容旧 ID 仅是自己这条意图的投影，其余旧任务不能因实例不同而重复领取。
    legacy = con.execute("SELECT 1 FROM download_task d WHERE d.info_hash=? AND NOT EXISTS "
                         "(SELECT 1 FROM pt_download_intent i WHERE i.id=? AND i.legacy_download_task_id=d.id)",
                         (info_hash, intent_id)).fetchone()
    if active or pending or legacy:
        conflict("OWNERSHIP_CONFLICT")


def manifest(payload, data, root: Path):
    """T2 前严格校验原种、来源、总量和目标不存在，清单不得夹带地址或种子原文。"""
    meta = validate_torrent(payload, allowed_announce_hosts=frozenset(data["tracker_hosts"]))
    if not meta.announce and not meta.announce_list:
        raise TorrentRejected("missing_tracker")
    if data.get("candidate_hash") and meta.info_hash != data["candidate_hash"]:
        raise TorrentRejected("hash_mismatch")
    if meta.total_size <= 0 or not meta.content_files:
        raise TorrentRejected("empty_content")
    if (root / meta.name).exists() or (root / meta.name).is_symlink():
        conflict("PATH_CONFLICT")
    files = []
    for i, entry in enumerate(meta.files):
        path = "/".join((meta.name, *entry.path) if meta.multi_file else entry.path)
        files.append({"file_index": i, "source_rel_path": path, "size_bytes": entry.length,
                      "is_padding": entry.is_padding})
    urls = [meta.announce, *(url for tier in meta.announce_list for url in tier)]
    hosts = sorted({urlsplit(url).hostname for url in urls if url})
    if not hosts:
        raise TorrentRejected("missing_tracker")
    return meta, {"version": 1, "files": files}, hosts


def verify_snapshot(intent, data, snapshot):
    """按规范路径和长度核对文件，可省略填充项。显式保留远端索引与种子索引映射。"""
    if (snapshot.info_hash != intent["info_hash"] or snapshot.hash_version != 1
            or (snapshot.save_root or "").rstrip("/") != data["remote_root"].rstrip("/")):
        conflict("OWNERSHIP_CONFLICT")
    tracker_hosts = {urlsplit(t.url).hostname for t in snapshot.trackers}
    if not tracker_hosts or not tracker_hosts <= set(data["announce_hosts"]):
        conflict("TRACKER_CONFLICT")
    files = json.loads(intent["manifest_json"])["files"]
    remote = {(f.name, f.size): f for f in snapshot.files}
    if len(remote) != len(snapshot.files) or len({f.index for f in remote.values()}) != len(remote):
        conflict("FILE_CONFLICT")
    indices = {}
    for item in files:
        found = remote.pop((item["source_rel_path"], item["size_bytes"]), None)
        if not found and item["is_padding"]:
            continue
        if not found or (not found.selected and not item["is_padding"]):
            conflict("FILE_CONFLICT")
        indices[str(item["file_index"])] = found.index
    if remote:
        conflict("FILE_CONFLICT")
    # 路径与填充信息在 T3 移交给血缘表，只保留后续对账必需且表中没有的长度与远端索引。
    data.update(remote_indices=indices, task_added_at=snapshot.added_at,
                file_sizes={str(f["file_index"]): f["size_bytes"] for f in files})
    return files


def ownership(intent, data, snapshot):
    """通用成功或仅查到同哈希不足以接管，新任务必须有专属凭据。"""
    if data.get("outcome") in {AddOutcome.DUPLICATE, AddOutcome.REJECTED}:
        return "adopted_observe"
    added = parse_utc_text(snapshot.added_at or "")
    submitted = parse_utc_text(data["submit_time"])
    valid_time = added and submitted - timedelta(seconds=5) <= added <= submitted + timedelta(minutes=2)
    # Transmission 的 torrent-added 回执与 qB 的独有标签都只对原任务有效。
    # 添加后失联期间，同哈希可能被删除并重新添加；新增时间不符或缺失则只读。
    if not valid_time:
        return "adopted_observe"
    marked = intent["submit_attempt_id"] in snapshot.tags
    unique = data.get("outcome") == AddOutcome.ACCEPTED and data.get("added_hash") == intent["info_hash"]
    return "peach_managed" if marked or unique else "adopted_observe"


def insert_task(con, intent, data, snapshot, files, root, checkpoint):
    """先建任务再建血缘，整个 T3 失败时全部回滚。历史代次只递增不复用。"""
    hash_available(con, snapshot.info_hash, intent["id"])
    now = utc_now_text()
    generation = con.execute("SELECT coalesce(max(task_generation),0)+1 FROM pt_client_task "
                             "WHERE downloader_id=? AND info_hash=?",
                             (intent["downloader_id"], snapshot.info_hash)).fetchone()[0]
    owner = ownership(intent, data, snapshot)
    if owner == "peach_managed" and not data.get("rule_id") and data.get("transport") != "magnet":
        # T3 已核对来源、Tracker、文件和实际归属。不能把旧代次或只观察的任务当作验证。
        con.execute("UPDATE pt_site_connection SET capabilities_json=json_set(coalesce(capabilities_json,'{}'),"
                    "'$.verified_submission',revision,'$.verified_at',?) WHERE id=? AND revision=? AND enabled=1",
                    (now, data["connection_id"],data["connection_revision"]))
    task_id = con.execute("INSERT INTO pt_client_task(downloader_id,downloader_generation,task_generation,"
                          "info_hash,ownership,download_state,seeding_state,observed_at,created_at,updated_at) "
                          "VALUES(?,?,?,?,?,?,?,?,?,?)",
                          (intent["downloader_id"], intent["downloader_generation"], generation,
                           snapshot.info_hash, ownership(intent, data, snapshot), snapshot.download_state,
                           snapshot.seeding_state, now, now, now)).lastrowid
    if intent["legacy_download_task_id"]:
        con.execute("UPDATE pt_client_task SET legacy_download_task_id=? WHERE id=?",
                    (intent["legacy_download_task_id"], task_id))
    checkpoint("during_t3")
    con.executemany("INSERT INTO pt_task_file(client_task_id,file_index,source_rel_path,source_abs_path,"
                    "is_padding,created_at,updated_at) VALUES(?,?,?,?,?,?,?)",
                    ((task_id, f["file_index"], f["source_rel_path"], str(root / f["source_rel_path"]),
                      f["is_padding"], now, now) for f in files))
    con.execute("UPDATE pt_target SET target_state='reserved',revision=revision+1,updated_at=? "
                "WHERE id=?", (now, intent["target_id"]))
    return change(con, intent, "submitted", client_task_id=task_id, manifest_json=None,
                  budget_json=json.dumps(data))
