"""PT 路径探测与映射版本管理。只接收受信任根 ID，不使用浏览器提交的本机路径。"""
from __future__ import annotations

import errno
import json
import os
import shutil
import stat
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
    if not required <= payload.keys() or payload.keys() - required - {"allow_test_files", "idempotency_key", "auto_hardlink"}:
        invalid()
    values = {k: text_value(payload[k]) for k in required}
    remote = values["remote_root"]
    if (not remote.startswith("/") or "\\" in remote or any(v in ("", ".", "..") for v in remote.split("/")[1:])
            or values["mode"] not in Strategy):
        invalid()
    allow = payload.get("allow_test_files", False)
    if type(allow) is not bool:
        invalid()
    # 自动整理独立授权。已有手动映射永不隐式升级，复制也不能借用这项授权。
    auto = payload.get("auto_hardlink", False)
    if type(auto) is not bool or (auto and (values["mode"] != "hardlink" or not allow)):
        invalid()
    return dict(values, allow_test_files=allow, auto_hardlink=auto)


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


def _owner_check(service, client, source):
    """只读当前实例已完成文件的元数据。绝不对种子原件建试验链接或改权限。"""
    with service.db.read_connection() as con:
        rows = con.execute(
            "SELECT f.source_abs_path,f.source_rel_path FROM pt_task_file f "
            "JOIN pt_client_task t ON t.id=f.client_task_id "
            "WHERE t.downloader_id=? AND t.downloader_generation=? AND t.active_flag=1 "
            "AND t.missing_flag=0 AND t.download_state='completed' AND f.is_padding=0 "
            "ORDER BY f.is_main DESC,t.id DESC,f.file_index",
            (client["id"], client["generation"])).fetchall()
    for row in rows:
        path = Path(row["source_abs_path"])
        if not path.is_relative_to(source) or source / row["source_rel_path"] != path:
            continue
        try:
            if path.resolve(strict=True) != path:
                continue
            info = path.lstat()
        except (OSError, RuntimeError):
            continue
        if not stat.S_ISREG(info.st_mode) or not info.st_size:
            continue
        # 同一挂载不代表下载器与进程身份相同，无法核实 Unix 身份时不签发授权。
        if not hasattr(os, "geteuid") or (info.st_uid, info.st_gid) != (os.geteuid(), os.getegid()):
            return "OWNER_MISMATCH"
        if not info.st_mode & stat.S_IRUSR or not os.access(path, os.R_OK):
            return "EACCES"
        return None
    return "SAMPLE_REQUIRED"


def _test_link(source, library):
    """模拟两个目录项位于不同挂载的真实情形，按内核结果判定并清理双方测试目录。"""
    with TemporaryDirectory(prefix=".peach-probe-", dir=source) as first, (
            TemporaryDirectory(prefix=".peach-probe-", dir=library)) as second:
        test = Path(first) / "sample"
        target = Path(second) / "link"
        with test.open("xb") as output:
            output.write(b"peach")
        os.link(test, target, follow_symlinks=False)
        if not os.path.samestat(test.lstat(), target.lstat()):
            raise OSError(errno.EIO, "probe mismatch")


def _probe_write(service, client, values, source, library, checks):
    """原地映射不要求写权限。复制只在目标挂载的排他临时目录中创建、刷盘并回读样本。"""
    mode = values["mode"]
    if mode == "index_in_place":
        return True
    kind = "hardlink" if mode == "hardlink" else "write"
    if not values["allow_test_files"]:
        checks.append(dict(name=kind, state="unknown", reason="WRITE_PROBE_REQUIRED"))
        return False
    if mode == "hardlink":
        try:
            _test_link(source, library)
        except OSError as error:
            checks.append(dict(name=kind, state="failed", reason=errno.errorcode.get(error.errno, "EIO")))
            return False
        checks.append(dict(name=kind, state="ok", reason=None))
        reason = _owner_check(service, client, source)
        state = "unknown" if reason == "SAMPLE_REQUIRED" else ("failed" if reason else "ok")
        checks.append(dict(name="ownership", state=state, reason=reason))
        # 新实例可先登记待核验策略。真实文件的属主仍须在每次建链前逐件核验。
        return not reason or (reason == "SAMPLE_REQUIRED" and values["auto_hardlink"])
    try:
        with TemporaryDirectory(prefix=".peach-probe-", dir=library) as directory:
            target = Path(directory) / "sample"
            with target.open("xb") as output:
                output.write(b"peach")
                output.flush()
                os.fsync(output.fileno())
            if target.read_bytes() != b"peach":
                raise OSError(errno.EIO, "probe mismatch")
    except OSError as error:
        checks.append(dict(name=kind, state="failed", reason=errno.errorcode.get(error.errno, "EIO")))
        return False
    checks.append(dict(name=kind, state="ok", reason=None))
    return True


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
        if _probe_write(service, client, values, source, library, checks):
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
    if payload.keys() - {"probe_id", "downloader_id", "mode", "expected_revision", "auto_hardlink"}:
        invalid()
    token = text_value(payload.get("probe_id"))
    with _MAPPING_LOCK:
        ticket = service.mapping_tickets.get(token)
        if not ticket or ticket[0] <= time.monotonic():
            raise V1Error("PREVIEW_EXPIRED", status_code=410)
        _, client, values, identity, checks = ticket
        if any(payload.get(k) != values[k] for k in ("downloader_id", "mode")):
            conflict("MAPPING_STALE")
        # 票据存续期间目录或真实下载文件可能已被更换或收回读权限。
        source, _, current_identity, _ = _check_paths(service, values)
        if current_identity != identity or payload.get("auto_hardlink", False) is not values["auto_hardlink"]:
            conflict("MAPPING_STALE")
        reason = _owner_check(service, client, source) if values["mode"] == "hardlink" else None
        deferred = values["auto_hardlink"] and any(c["reason"] == "SAMPLE_REQUIRED" for c in checks)
        if reason and not (deferred and reason == "SAMPLE_REQUIRED"):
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
    result = json.dumps({"generation": client["generation"], "checks": checks,
                         "auto_hardlink": values["auto_hardlink"]})
    key = con.execute("INSERT INTO pt_path_mapping(downloader_id,version,remote_root,source_root_id,"
                      "library_root_id,mode,probe_result_json,revision,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)",
                      (downloader, version, values["remote_root"], values["source_root_id"],
                       values["library_root_id"], values["mode"], result, version, now, now)).lastrowid
    return con.execute("SELECT * FROM pt_path_mapping WHERE id=?", (key,)).fetchone(), version == 1
