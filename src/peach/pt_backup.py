"""全量备份与恢复编排（T003 第 11 章「访问、通知和备份」）。

账本副本复用 `ledger_backups` 的底层：SQLite Backup API 复制、
`integrity_check` 完整性校验与 `foreign_key_check` 外键核验。同一批次里再打包
配置文件（含路径映射）、凭据恢复材料与下载器只读状态快照，生成 SHA-256 校验
清单与版本/迁移号元数据。

三类入口：

- `preflight`：只读预检——账本可读且完整、来源齐全、目标可写，不产生任何备份。
- `create_bundle`：写一个 `peach-backup-<时间戳>/` 目录，逐文件先写 `.part`
  再原子改名为正式文件，最后落 `manifest.json`。
- `rehearsal_restore`：演练恢复——在隔离目录里按清单核对并把账本恢复到当前
  结构，全程不触碰在用账本。数据库备份不能恢复已删除的媒体原件。
"""
from __future__ import annotations

import hashlib
import json
import shutil
import sqlite3
from collections.abc import Callable, Mapping
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path

from . import __version__
from .fsutil import atomic_write_text
from .ledger_backups import integrity
from .migrations import plan as migration_plan, readonly_uri, sqlite_backup, upgrade as migration_upgrade
from .user_messages import UserFacingError

#: 备份目录与清单文件名。
BUNDLE_PREFIX = "peach-backup-"
MANIFEST_NAME = "manifest.json"
LEDGER_NAME = "ledger.db"
PART_SUFFIX = ".part"
#: 清单里逐文件的角色标签。
LEDGER_ROLE = "ledger"
CONFIG_ROLE = "config"
CREDENTIALS_ROLE = "credentials"
SNAPSHOT_ROLE = "snapshot"


class BackupRejected(UserFacingError, ValueError):
    """这次备份或演练不能做；原因写给人看，目标位置没有被改动。"""


@dataclass(frozen=True)
class BundleFile:
    """清单里的一个文件：角色、字节数与 SHA-256。"""

    name: str
    role: str
    bytes: int
    sha256: str


@dataclass(frozen=True)
class BundleResult:
    """一次成功打包的结果。"""

    directory: Path
    files: tuple[BundleFile, ...]
    created_at: str
    version: str
    migration_version: str | None


def migration_version(db_path: Path) -> str | None:
    """账本当前迁移号（`schema_migration` 的最大版本）；读不出时返回 `None`。"""
    try:
        connection = sqlite3.connect(readonly_uri(db_path), uri=True)
    except sqlite3.Error:
        return None
    try:
        row = connection.execute(
            "SELECT max(version) FROM schema_migration").fetchone()
    except sqlite3.Error:
        return None
    finally:
        connection.close()
    return str(row[0]) if row and row[0] else None


def _digest(path: Path) -> str:
    digest = hashlib.sha256()
    with open(path, "rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def _bundle_name(now: datetime | None = None) -> str:
    return f"{BUNDLE_PREFIX}{(now or datetime.now()).strftime('%Y%m%d-%H%M%S')}"


def _copy_file(source: Path, destination: Path) -> None:
    """复制为 `.part` 再原子改名；目标已存在时拒绝覆盖。"""
    part = destination.with_name(destination.name + PART_SUFFIX)
    if destination.exists() or part.exists():
        raise BackupRejected("errors.pt.ops.backupNameTaken", {"name": destination.name})
    shutil.copy2(source, part)
    part.replace(destination)


def _write_ledger_copy(ledger: Path, destination: Path) -> None:
    """经 SQLite Backup API 复制账本，完整性与外键核验通过才转正。"""
    part = destination.with_name(destination.name + PART_SUFFIX)
    part.unlink(missing_ok=True)
    try:
        sqlite_backup(ledger, part)
        check = integrity(part, foreign_keys=True)
        if check != "ok":
            raise BackupRejected("errors.pt.ops.backupIntegrityFailed", {"check": check})
        part.replace(destination)
    finally:
        part.unlink(missing_ok=True)


def preflight(ledger: Path, *, extra_files: Mapping[str, Path] = (),
              destination_dir: Path | None = None) -> list[dict]:
    """只读预检：返回问题清单（带 code 的字段），空清单表示可以打包。

    不写任何文件：账本用只读 URI 打开做完整性检查，来源只核存在性，
    目标只核目录可创建。
    """
    problems: list[dict] = []
    if not ledger.is_file():
        problems.append({"code": "errors.pt.ops.backupLedgerMissing", "params": {"name": ledger.name}})
    else:
        check = integrity(ledger, foreign_keys=True)
        if check != "ok":
            problems.append({"code": "errors.pt.ops.backupLedgerIntegrity", "params": {"check": check}})
    for name, source in dict(extra_files).items():
        if not source.is_file():
            problems.append({"code": "errors.pt.ops.backupSourceMissing",
                             "params": {"name": name, "path": source.name}})
    if destination_dir is not None and destination_dir.exists() and not destination_dir.is_dir():
        problems.append({"code": "errors.pt.ops.backupDestinationNotDirectory",
                         "params": {"path": destination_dir.name}})
    return problems


def create_bundle(destination_dir: Path, *, ledger: Path,
                  extra_files: Mapping[str, Path] = (),
                  snapshot_writers: Mapping[str, Callable[[Path], None]] = (),
                  credentials_dirs: tuple[Path, ...] = (),
                  now: datetime | None = None) -> BundleResult:
    """写一个全量备份目录；账本副本 + 配置/凭据 + 快照 + SHA-256 清单。

    `extra_files` 的键是清单里的文件名（如 ``config.toml``），值是来源路径；
    `snapshot_writers` 的键同样是文件名，值负责把只读快照写进给定路径——
    下载器状态快照由调用方（P07 起的配置路由）注入，这里不触碰下载器。
    """
    problems = preflight(ledger, extra_files=extra_files, destination_dir=destination_dir)
    if problems:
        raise BackupRejected("errors.pt.ops.backupPreflightFailed", {"count": len(problems)})
    destination_dir.mkdir(parents=True, exist_ok=True)
    stamp = _bundle_name(now)
    bundle = destination_dir / stamp
    serial = 2
    while bundle.exists():
        bundle = destination_dir / f"{stamp}-{serial}"
        serial += 1
    bundle.mkdir()
    files: list[BundleFile] = []

    ledger_copy = bundle / LEDGER_NAME
    _write_ledger_copy(ledger, ledger_copy)
    files.append(BundleFile(LEDGER_NAME, LEDGER_ROLE, ledger_copy.stat().st_size, _digest(ledger_copy)))

    for name, source in dict(extra_files).items():
        target = bundle / name
        _copy_file(Path(source), target)
        files.append(BundleFile(name, CONFIG_ROLE, target.stat().st_size, _digest(target)))

    for source_dir in credentials_dirs:
        source_dir = Path(source_dir)
        if not source_dir.is_dir():
            continue
        target_dir = bundle / source_dir.name
        if target_dir.exists():
            raise BackupRejected("errors.pt.ops.backupNameTaken", {"name": target_dir.name})
        shutil.copytree(source_dir, target_dir)
        for copied in sorted(target_dir.rglob("*")):
            if copied.is_file():
                relative = copied.relative_to(bundle)
                files.append(BundleFile(str(relative), CREDENTIALS_ROLE,
                                        copied.stat().st_size, _digest(copied)))

    for name, writer in dict(snapshot_writers).items():
        target = bundle / name
        part = target.with_name(target.name + PART_SUFFIX)
        if target.exists() or part.exists():
            raise BackupRejected("errors.pt.ops.backupNameTaken", {"name": target.name})
        try:
            writer(part)
            if not part.is_file():
                raise BackupRejected("errors.pt.ops.backupSnapshotMissing", {"name": name})
            part.replace(target)
        finally:
            part.unlink(missing_ok=True)
        files.append(BundleFile(name, SNAPSHOT_ROLE, target.stat().st_size, _digest(target)))

    stamp = (now or datetime.now()).isoformat(timespec="seconds")
    manifest = {
        "created_at": stamp,
        "version": __version__,
        "migration_version": migration_version(ledger),
        "files": [{"name": item.name, "role": item.role, "bytes": item.bytes, "sha256": item.sha256}
                  for item in files],
    }
    atomic_write_text(bundle / MANIFEST_NAME, json.dumps(manifest, ensure_ascii=False, indent=1))
    return BundleResult(bundle, tuple(files), stamp, __version__, manifest["migration_version"])


def read_manifest(bundle_dir: Path) -> dict:
    """读取备份目录的清单；缺失或损坏时抛 `BackupRejected`。"""
    try:
        manifest = json.loads((Path(bundle_dir) / MANIFEST_NAME).read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        raise BackupRejected("errors.pt.ops.backupManifestUnreadable") from exc
    if not isinstance(manifest, dict) or not isinstance(manifest.get("files"), list):
        raise BackupRejected("errors.pt.ops.backupManifestUnreadable")
    return manifest


def _manifest_files(directory: Path, entries: list) -> dict[str, str]:
    """先验证完整清单再读取文件，禁止空集合、重复路径及漏列或冒名的账本。"""
    files = {}
    root = directory.resolve()
    for entry in entries:
        if not isinstance(entry, dict):
            raise BackupRejected("errors.pt.ops.backupManifestUnreadable")
        name, digest = entry.get("name"), entry.get("sha256")
        if not isinstance(name, str) or not name or name in files or chr(0) in name:
            raise BackupRejected("errors.pt.ops.backupManifestUnreadable")
        path = Path(name)
        if path.is_absolute() or ".." in path.parts or str(path) != name or name == ".":
            raise BackupRejected("errors.pt.ops.backupManifestUnreadable")
        # 清单列出的文件必须是包内的普通副本，不能借符号链接换成外部文件。
        if (root / path).resolve() != root / path:
            raise BackupRejected("errors.pt.ops.backupManifestUnreadable")
        if (name == LEDGER_NAME) != (entry.get("role") == LEDGER_ROLE):
            raise BackupRejected("errors.pt.ops.backupManifestUnreadable")
        if not isinstance(digest, str) or len(digest) != 64 or set(digest) - set("0123456789abcdef"):
            raise BackupRejected("errors.pt.ops.backupManifestUnreadable")
        files[name] = digest
    if LEDGER_NAME not in files:
        raise BackupRejected("errors.pt.ops.backupManifestUnreadable")
    return files


def verify_bundle(bundle_dir: Path) -> dict:
    """按清单核对每个文件的 SHA-256；返回逐文件结果，任何不符即整体不通过。"""
    bundle_dir = Path(bundle_dir)
    manifest = read_manifest(bundle_dir)
    rows = []
    for name, expected in _manifest_files(bundle_dir, manifest["files"]).items():
        target = bundle_dir / name
        if not target.is_file():
            rows.append({"name": name, "ok": False, "reason": "missing"})
        elif _digest(target) != expected:
            rows.append({"name": name, "ok": False, "reason": "digest"})
        else:
            rows.append({"name": name, "ok": True})
    return {"ok": all(row["ok"] for row in rows), "files": rows,
            "version": manifest.get("version"), "migration_version": manifest.get("migration_version")}


def rehearsal_restore(bundle_dir: Path, target_dir: Path, *, migrations_dir: Path) -> dict:
    """演练恢复：清单核对后把账本恢复到隔离目录并迁到当前结构，不碰在用账本。

    返回报告：迁移批次、完整性与外键核验结果。目标目录必须为空，避免把演练
    产物与既有数据混在一起。
    """
    bundle_dir, target_dir = Path(bundle_dir), Path(target_dir)
    verified = verify_bundle(bundle_dir)
    if not verified["ok"]:
        broken = [row["name"] for row in verified["files"] if not row["ok"]]
        raise BackupRejected("errors.pt.ops.backupVerifyFailed", {"count": len(broken)})
    if target_dir.exists() and any(target_dir.iterdir()):
        raise BackupRejected("errors.pt.ops.backupTargetNotEmpty", {"path": target_dir.name})
    target_dir.mkdir(parents=True, exist_ok=True)
    restored = target_dir / LEDGER_NAME
    sqlite_backup(bundle_dir / LEDGER_NAME, restored)
    try:
        _, pending = migration_plan(restored, migrations_dir)
        migrated = [migration.version for migration in pending]
        if pending:
            migration_upgrade(restored, migrations_dir)
    except RuntimeError as exc:
        raise BackupRejected("errors.pt.ops.backupSchemaMismatch", {"error": str(exc)}) from exc
    check = integrity(restored, foreign_keys=True)
    if check != "ok":
        raise BackupRejected("errors.pt.ops.backupIntegrityFailed", {"check": check})
    return {"ok": True, "migrated": migrated, "integrity": "ok",
            "foreign_keys": "ok", "ledger_bytes": restored.stat().st_size,
            "version": verified["version"], "migration_version": verified["migration_version"]}


def list_bundles(root: Path) -> list[dict]:
    """备份根目录下的备份目录概览（新的在前）；清单损坏的也列出并标注。"""
    root = Path(root)
    if not root.is_dir():
        return []
    rows = []
    for bundle in root.iterdir():
        if not bundle.is_dir() or not bundle.name.startswith(BUNDLE_PREFIX):
            continue
        try:
            manifest = read_manifest(bundle)
            rows.append({"name": bundle.name, "created_at": manifest.get("created_at"),
                         "version": manifest.get("version"),
                         "migration_version": manifest.get("migration_version"),
                         "files": len(manifest.get("files", [])), "readable": True})
        except BackupRejected:
            rows.append({"name": bundle.name, "readable": False})
    return sorted(rows, key=lambda row: row["name"], reverse=True)
