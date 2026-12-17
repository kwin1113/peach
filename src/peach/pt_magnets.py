"""公开磁力只传 BTIH。缺元数据时，明确属于本次添加的任务至多启动一次。"""
from __future__ import annotations

import json
import re

from . import pt_submission as tx
from .pt_types import V1Error


def draft(con, candidate, target_id, downloader_id, mapping_id, start_mode):
    """候选只能来自公开搜索会话或已切换的公开入口，不能把 PT 发布降格成磁力。"""
    info_hash = candidate.get("info_hash")
    size = candidate.get("size_bytes")
    if (not isinstance(info_hash, str) or not re.fullmatch("[0-9a-fA-F]{40}", info_hash)
            or (size is not None and (type(size) is not int or size < 0))
            or start_mode != "after_verify" or candidate.get("connection_id") is not None
            or candidate.get("observation_id") is not None or candidate.get("rule_id") is not None):
        raise V1Error("INVALID_INPUT", status_code=422)
    target = tx.target_available(con, target_id)
    if (str(candidate["target_id"]) != str(target_id) or target["library_id"] != candidate["library_id"]
            or (candidate.get("code") and candidate["code"] != target["code_key"])):
        tx.conflict("TARGET_BUSY")
    client = tx.destination(con, downloader_id)
    mapping = tx.mapping_for(con, downloader_id, mapping_id)
    data = dict(transport="magnet", library_id=target["library_id"], code=candidate.get("code") or "",
                target_code=target["code_key"], size_bytes=size or 0, mapping_version=mapping["version"],
                mapping_revision=mapping["revision"], source_root_id=mapping["source_root_id"],
                remote_root=mapping["remote_root"], downloader_revision=client["revision"])
    return dict(target_id=target_id, downloader_id=downloader_id, info_hash=info_hash.lower(),
                downloader_generation=client["generation"], mapping_id=mapping["id"]), data


def _files(snapshot, data):
    """磁力无法预知种内清单。仅信取得元数据后的完整索引，绝不使用临时占位文件。"""
    if not snapshot.files or not sum(f.size for f in snapshot.files):
        return []
    indices, sizes, paths, files = {}, {}, set(), []
    for entry in snapshot.files:
        path = entry.name
        if (not path or "\\" in path or "\x00" in path or set(path.split("/")) & {"", ".", ".."}
                or path in paths or entry.size < 0 or entry.index < 0 or not entry.selected
                or str(entry.index) in indices):
            tx.conflict("FILE_CONFLICT")
        paths.add(path)
        indices[str(entry.index)] = entry.index
        sizes[str(entry.index)] = entry.size
        files.append(dict(file_index=entry.index, source_rel_path=path, size_bytes=entry.size, is_padding=False))
    data.update(remote_indices=indices, file_sizes=sizes, size_bytes=sum(sizes.values()))
    return files


def _start(engine, row, data, snapshot, adapter):
    """先落一次性启动标记，随后才发命令。控制结果丢失、进程中断都不重放。"""
    current = adapter.inspect(row["info_hash"])
    if not engine._same_task(row, data, snapshot, current) or current.download_state != "paused":
        return row
    with engine._write() as con:
        tx.require_config(con, row, data)
        tx.hash_available(con, row["info_hash"], row["id"])
        data["start_attempted"] = True
        row = tx.change(con, row, "submit_unknown", budget_json=json.dumps(data))
    if engine.paused():
        return row
    # 授权标记与网络请求之间仍可能取消、停用或换代，最后短读不允许覆盖较新的状态。
    with engine.db.read_connection() as con:
        latest = tx.load(con, row["id"])
        if latest["revision"] != row["revision"]:
            tx.conflict("REVISION_CONFLICT")
        tx.require_config(con, row, data)
    adapter.control("start", row["info_hash"])
    return row


def reconcile(engine, row, data, snapshot, adapter, allow_start):
    """磁力不要求 Tracker。真实文件到齐后再交给 T3，禁止把占位记录当成可入库任务。"""
    if (snapshot.info_hash != row["info_hash"] or snapshot.hash_version != 1
            or (snapshot.save_root or "").rstrip("/") != data["remote_root"].rstrip("/")
            or (data.get("task_added_at") and data["task_added_at"] != snapshot.added_at)):
        tx.conflict("OWNERSHIP_CONFLICT")
    managed = tx.ownership(row, data, snapshot) == "peach_managed"
    data["task_added_at"] = snapshot.added_at
    reserved = data["size_bytes"]
    files = _files(snapshot, data)
    with engine._capacity_lock:
        root = engine._preflight(data, reserved=reserved)
        engine._occupy(row, data)
    should_start = managed and allow_start and not data.get("cancel_requested") and not data.get("start_attempted")
    if files:
        # 元数据已到齐，沿用原种的 T3 顺序。物化失败时不能提前启动。
        submitted = engine._materialize(row, data, snapshot, files, root)
        if should_start:
            engine._start_verified(submitted, data, snapshot, adapter)
        return
    # 仅在确实需要启动下载器去获取元数据时，才允许 T3 前的一次性受控启动。
    if should_start and snapshot.download_state == "paused":
        row = _start(engine, row, data, snapshot, adapter)
    engine._defer(row, data, "MISSING_EVIDENCE")
