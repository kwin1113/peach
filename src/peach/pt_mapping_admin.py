"""PT 路径探测与映射版本管理。只接收受信任根 ID，不使用浏览器提交的本机路径。"""
from __future__ import annotations

import json
import os
import shutil
import time
from datetime import UTC, datetime, timedelta
from pathlib import Path
from tempfile import TemporaryDirectory

from . import media_identity, pt_receipts, pt_staging, settings_file
from .pt_clients import MappingSpec, PathTranslator
from .pt_settings import CLIENT, _MAPPING_LOCK, conflict, get_row, invalid, text_value, verify_revision
from .pt_sites.base import utc_now_text
from .pt_types import OperationState, Strategy, V1Error, opaque_id

_TTL = 300
_OPERATION = "probe_mapping"


def _paths():
    """下载根由运维声明，正式根只用本机已配置的挂载位置。"""
    config = settings_file.active()
    libraries, stored = media_identity.catalog(config)
    return config, libraries, stored, pt_staging.source_roots()


def _status(service, path):
    """读挂载状态和剩余容量。不可达时不探测上层目录，防止算错卷。"""
    if path and path.is_absolute() and not path.is_symlink() and path.is_dir():
        try:
            if service.state.mount_reachability:
                service.state.mount_reachability.require_mount_writable(path)
            return "online", shutil.disk_usage(path).free
        except (OSError, ValueError, RuntimeError, V1Error):
            return "frozen", None
    return "offline", None


def roots(service):
    """列出逻辑 ID、名称和挂载状态，只有 C 级配置入口可访问。"""
    _config, libraries, stored, sources = _paths()
    result = []
    for key, row in stored.items():
        lib = row["library_id"]
        state, available = _status(service, Path(row["mount"]) if row.get("mount") else None)
        result.append(dict(root_id=key, kind="library", label=libraries[lib]["name"],
                           library_id=lib, mount_state=state, available_bytes=available))
    for key, path in sources.items():
        state, available = _status(service, path)
        result.append(dict(root_id=key, kind="source", label=key, mount_state=state, available_bytes=available))
    return sorted(result, key=lambda r: (r["kind"], r["root_id"]))


def _mapping(row, downloader, active):
    """保留历史映射用于核对，禁止在新实例代次上复用旧映射。"""
    probe = json.loads(row["probe_result_json"] or "{}")
    return dict(id=str(row["id"]), mapping_id=str(row["id"]), downloader_id=str(downloader["id"]),
                remote_root=row["remote_root"], source_root_id=row["source_root_id"],
                library_root_id=row["library_root_id"], mode=row["mode"], revision=row["revision"],
                version=row["version"], active=active and probe.get("generation", 1) == downloader["generation"],
                updated_at=row["updated_at"], probe_result=probe)


def mappings(service, downloader_id=None, active_only=False):
    """同端同组根按版本号取最新，旧版本只读保留。"""
    with service.db.read_connection() as con:
        if downloader_id is not None:
            get_row(con, CLIENT, downloader_id)
        rows = con.execute("SELECT * FROM pt_path_mapping WHERE ? IS NULL OR downloader_id=? "
                           "ORDER BY updated_at DESC,id DESC", (downloader_id, downloader_id)).fetchall()
        result, seen = [], set()
        for row in rows:
            key = row["downloader_id"], row["source_root_id"], row["library_root_id"]
            downloader = get_row(con, CLIENT, str(row["downloader_id"]))
            item = _mapping(row, downloader, key not in seen)
            seen.add(key)
            if not active_only or item["active"]:
                result.append(item)
    return result


def _probe_fields(payload):
    """客户端只负责选择有限登记项，远端路径按 POSIX 绝对路径限制。"""
    required = {"downloader_id", "remote_root", "source_root_id", "library_root_id", "mode"}
    if not required <= payload.keys() or payload.keys() - required - {"allow_test_files", "idempotency_key"}:
        invalid()
    values = {k: text_value(payload[k]) for k in required}
    remote = values["remote_root"]
    if (not remote.startswith("/") or "\\" in remote or any(v in ("", ".", "..") for v in remote.split("/")[1:])
            or values["mode"] not in Strategy):
        invalid()
    allow = payload.get("allow_test_files", False)
    if type(allow) is not bool:
        invalid()
    return dict(values, allow_test_files=allow)


def _check_paths(service, values):
    """预检与提交前复检共用目录解析、根排斥和双向转换。禁止锁内探测磁盘。"""
    config, libraries, stored, sources = _paths()
    source, library = values["source_root_id"], values["library_root_id"]
    if source not in sources or library not in stored or not stored[library].get("mount"):
        conflict("MAPPING_STALE")
    with service.db.read_connection() as con:
        pairs = [tuple(r) for r in con.execute("SELECT DISTINCT source_root_id,library_root_id FROM pt_path_mapping")]
    try:
        pt_staging._build_roots([*pairs, (source, library)], config, sources)
    except (ValueError, KeyError, OSError):
        conflict("MAPPING_STALE")
    origin = sources[source]
    target = Path(stored[library]["mount"])
    if any(_status(service, path)[0] != "online" for path in (origin, target)):
        conflict("MAPPING_STALE")
    if not os.access(origin, os.R_OK | os.X_OK) or not os.access(target, os.R_OK | os.X_OK):
        conflict("MAPPING_STALE")
    translator = PathTranslator([MappingSpec(0, 1, values["remote_root"], str(origin))])
    sample = values["remote_root"] + "/sample.mkv"
    path = translator.remote_to_source(sample).path
    if translator.source_to_remote(path).path != sample:
        conflict("MAPPING_STALE")
    identity = [(str(p.resolve()), p.stat().st_dev, p.stat().st_ino) for p in (origin, target)]
    return origin, target, identity, {"remote_path": sample, "source_path": path}


def _test_files(origin, target):
    """用户单独授权后才创建文件，两个隔离子目录退出时都清理。"""
    with TemporaryDirectory(prefix=".peach-probe-", dir=origin) as first, \
            TemporaryDirectory(prefix=".peach-probe-", dir=target) as second:
        src = Path(first) / "sample"
        src.write_bytes(b"peach")
        dst = Path(second) / "link"
        try:
            os.link(src, dst)
        except OSError:
            return False
        return os.path.samefile(src, dst)


def _reserve_probe(service, payload, values):
    """写探针先登记幂等回执，再创建隔离文件；未知结果不重复执行。"""
    if not values["allow_test_files"]:
        return None, None
    key = pt_receipts.validate_idempotency_key(payload.get("idempotency_key"))
    digest = pt_receipts.request_digest(_OPERATION, values)
    with service.write() as con:
        previous = pt_receipts.find(con, "owner", _OPERATION, key)
        if previous:
            if previous["request_digest"] != digest:
                conflict("KEY_REUSED")
            if not previous["results_json"]:
                conflict("TARGET_BUSY")
            return None, json.loads(previous["results_json"])[0]
        receipt = pt_receipts.accept(con, actor="owner", operation=_OPERATION, idempotency_key=key,
                                     digest=digest, response={}, now=utc_now_text())
        return receipt["id"], None


def _finish_probe(service, receipt, result):
    """固定响应内容，后续重放不生成新票据、不触碰文件。"""
    if receipt is not None:
        with service.write() as con:
            state = OperationState.SUCCEEDED if result["ok"] else OperationState.FAILED
            pt_receipts.finalize(con, receipt, state=state, results=[result])


def _check_client(client):
    """未启用的新建实例可使用刚通过的探测；认证失败必须重新显式探测。"""
    caps = json.loads(client["capabilities_json"] or "{}")
    if caps.get("auth_failed") or not caps.get("probe", {}).get("ok"):
        conflict()


def probe(service, payload):
    """只读检查不触碰文件。授权写探测额外报告建链实测与清理结果。"""
    values = _probe_fields(payload)
    with service.db.read_connection() as con:
        client = get_row(con, CLIENT, values["downloader_id"])
    _check_client(client)
    receipt, replay = _reserve_probe(service, payload, values)
    if replay is not None:
        return replay
    result = {"ok": False, "checks": [], "probe_id": None, "expires_at": None}
    try:
        source, library, identity, sample = _check_paths(service, values)
        result.update(sample=sample)
        checks = result["checks"]
        for name in ("client", "mount", "translation"):
            checks.append({"name": name, "state": "ok", "reason": None})
        linked = False
        if values["allow_test_files"]:
            linked = _test_files(source, library)
            checks.append({"name": "hardlink", "state": "ok" if linked else "failed",
                           "reason": None if linked else "LINK_UNAVAILABLE"})
        if values["mode"] == "hardlink" and not linked:
            if not values["allow_test_files"]:
                checks.append({"name": "hardlink", "state": "unknown", "reason": "WRITE_PROBE_REQUIRED"})
        else:
            token = opaque_id("mp_")
            result.update(ok=True, probe_id=token,
                          expires_at=utc_now_text(datetime.now(UTC) + timedelta(seconds=_TTL)))
            with _MAPPING_LOCK:
                now = time.monotonic()
                service.mapping_tickets = {k: v for k, v in service.mapping_tickets.items() if v[0] > now}
                service.mapping_tickets[token] = (now + _TTL, client, values, identity, checks)
    except (OSError, V1Error) as error:
        result["checks"].append({"name": "mapping", "state": "failed",
                                 "reason": getattr(error, "reason", "MAPPING_STALE")})
    _finish_probe(service, receipt, result)
    return result


def save(service, payload):
    """固化前检查实例代次、目录身份与乐观锁；提交后才向播放与保护模块发布映射。"""
    if payload.keys() - {"probe_id", "downloader_id", "mode", "expected_revision"}:
        invalid()
    token = text_value(payload.get("probe_id"))
    with _MAPPING_LOCK:
        ticket = service.mapping_tickets.get(token)
        if not ticket or ticket[0] <= time.monotonic():
            raise V1Error("PREVIEW_EXPIRED", status_code=410)
        _, client, values, identity, checks = ticket
        if any(payload.get(k) != values[k] for k in ("downloader_id", "mode")):
            conflict("MAPPING_STALE")
        if _check_paths(service, values)[2] != identity:
            conflict("MAPPING_STALE")
        with service.write() as con:
            current = get_row(con, CLIENT, values["downloader_id"])
            verify_revision(current, client["revision"])
            _check_client(current)
            if current["generation"] != client["generation"]:
                conflict("MAPPING_STALE")
            row, first = _insert(con, current, values, checks, payload.get("expected_revision"))
            # 新实例只在首次绑定已验证的映射后启用；重建映射不得复启用户手动停用的实例。
            if first:
                service._update(con, CLIENT, current, {"enabled": 1})
        service.mapping_tickets.pop(token)
        pt_staging.REGISTRY.refresh(service.db, monitor=service.state.mount_reachability)
        return _mapping(row, current, True)


def _insert(con, client, values, checks, expected):
    """版本只新增，旧记录留给在途意图和任务核对。"""
    downloader = client["id"]
    previous = con.execute("SELECT * FROM pt_path_mapping WHERE downloader_id=? AND source_root_id=? "
                           "AND library_root_id=? ORDER BY version DESC LIMIT 1",
                           (downloader, values["source_root_id"], values["library_root_id"])).fetchone()
    if previous:
        verify_revision(previous, expected)
    elif expected is not None:
        conflict("REVISION_CONFLICT")
    version = con.execute("SELECT coalesce(max(version),0)+1 FROM pt_path_mapping WHERE downloader_id=?",
                          (downloader,)).fetchone()[0]
    now = utc_now_text()
    result = json.dumps({"generation": client["generation"], "checks": checks})
    key = con.execute("INSERT INTO pt_path_mapping(downloader_id,version,remote_root,source_root_id,"
                      "library_root_id,mode,probe_result_json,revision,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)",
                      (downloader, version, values["remote_root"], values["source_root_id"],
                       values["library_root_id"], values["mode"], result, version, now, now)).lastrowid
    return con.execute("SELECT * FROM pt_path_mapping WHERE id=?", (key,)).fetchone(), version == 1
