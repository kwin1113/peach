"""现网 ``secrets/follow/resource-indexers.json`` 到 v1 站点连接的迁移桥接。

第 02 章「P03 迁移旧索引器」四步的实现：
1. 只读盘点：直接读旧凭据文件里的原始 JSON，容忍超过旧 ``MAX_INDEXERS = 4``
   上限的条目（本迁移的目的之一就是解除该上限），逐项给出可导入/需人工的结论；
2. 拆分：名称、非敏感入口、启停状态与协议类型进 ``pt_site_connection``；
   URL 里内嵌的授权参数拆出来与 ``api_key`` 一起写 ``CredentialStore``，
   连接只保存 ``credential_ref``；拆不开的条目交给用户重新配置；
3. 幂等导入：按旧条目身份（``legacy-<key>``）导入；迁移开始前保存受保护
   原文件备份；原配置并发变化时中止；部分失败保留逐项结果；
4. 只读回退：旧读取路径不动（``resource_search.Indexers`` 继续可用），
   回退 = 停用新连接（``enabled=0``），恢复旧读取即可。

账本写入走 ``repository.ledger_write``（P00a 契约：外键开启的独立写连接）。
迁移不自动开启取种；是否参与搜索由旧条目的 ``enabled`` 决定，回退接口见
:func:`disable_imported_connections`。
"""
from __future__ import annotations

import json
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any
from urllib.parse import urlsplit, urlunsplit

from ..follow_secrets import CredentialStore
from ..fsutil import atomic_write_text
from ..repository import ledger_write

#: 旧凭据文件在 CredentialStore 里的 provider 名（与 ``resource_search`` 相同）。
LEGACY_PROVIDER = "resource-indexers"
#: 迁移备份文件名：保存在旧凭据文件同目录，权限收紧到 0600。
BACKUP_NAME = "resource-indexers.migration-backup.json"
#: 迁移产生的连接与凭据的命名前缀。
CONNECTION_PREFIX = "legacy-"
CREDENTIAL_PREFIX = "pt-site-legacy-"
#: 会从 URL 查询串里拆出的授权参数名（其余参数原样保留在入口地址里）。
SECRET_QUERY_PARAMS = frozenset({"apikey", "api_key", "passkey", "token", "secret", "key"})

IMPORTED = "imported"
SKIPPED = "skipped"
CONFLICT = "conflict"
INVALID = "invalid"
FAILED = "failed"

_KEY_SHAPE = re.compile(r"\A[A-Za-z0-9_-]{1,48}\Z")


@dataclass(frozen=True)
class LegacyIndexerRow:
    """旧配置里一条索引器记录（只保留迁移需要的字段）。"""

    key: str
    name: str
    url: str
    api_key: str
    enabled: bool


@dataclass(frozen=True)
class ImportItemResult:
    """逐项迁移结果；部分失败时其余条目的结果照常保留。"""

    key: str
    status: str
    connection_name: str = ""
    detail: str = ""


@dataclass(frozen=True)
class ImportReport:
    """一次迁移的汇总；``aborted`` 为 True 时没有任何账本写入。"""

    items: tuple[ImportItemResult, ...]
    aborted: bool = False
    reason: str = ""
    backup_path: str = ""


def read_inventory(store: CredentialStore) -> list[LegacyIndexerRow]:
    """只读盘点旧配置：容忍超过 4 项与个别坏行（坏行在逐项结果里报告）。

    与 ``resource_search.Indexers.load`` 不同，这里不做 4 项上限检查——
    迁移的目的之一就是解除它。
    """
    credential = store.load(LEGACY_PROVIDER)
    if credential is None:
        return []
    try:
        rows = json.loads(credential.values.get("indexers", "[]"))
    except json.JSONDecodeError:
        return []
    if not isinstance(rows, list):
        return []
    inventory: list[LegacyIndexerRow] = []
    for row in rows:
        if not isinstance(row, dict):
            continue
        key = row.get("key")
        if not isinstance(key, str) or not _KEY_SHAPE.match(key):
            continue
        inventory.append(LegacyIndexerRow(
            key=key,
            name=str(row.get("name") or ""),
            url=str(row.get("url") or ""),
            api_key=str(row.get("api_key") or ""),
            enabled=row.get("enabled") is True,
        ))
    return inventory


def sanitize_endpoint(url: str) -> tuple[str, str]:
    """拆出 URL 查询串里的授权参数：返回 (干净入口, 拆出的密钥)。

    非授权参数原样保留；拆不出密钥时第二个返回值为空串。
    """
    try:
        parts = urlsplit(url.strip())
    except ValueError:
        return url.strip(), ""
    if not parts.query:
        return urlunsplit((parts.scheme, parts.netloc, parts.path, "", "")), ""
    kept: list[str] = []
    extracted = ""
    for pair in parts.query.split("&"):
        name, _, value = pair.partition("=")
        if name.strip().lower() in SECRET_QUERY_PARAMS and value:
            extracted = value
        else:
            kept.append(pair)
    clean = urlunsplit((parts.scheme, parts.netloc, parts.path, "&".join(kept), ""))
    return clean, extracted


def planned_connection(row: LegacyIndexerRow, *, imported_at: str) -> dict[str, Any] | None:
    """把一条旧记录换算成 ``pt_site_connection`` 的列值；无效条目返回 None。"""
    clean, embedded = sanitize_endpoint(row.url)
    if not clean:
        return None
    try:
        parts = urlsplit(clean)
    except ValueError:
        return None
    host = (parts.hostname or "").lower()
    if parts.scheme not in ("http", "https") or not host:
        return None
    api_key = row.api_key or embedded
    return {
        "site_id": f"torznab:{host}",
        "kind": "torznab",
        "name": f"{CONNECTION_PREFIX}{row.key}",
        "label": row.name or host,
        "endpoint_profile": clean,
        "profile_json": json.dumps({
            "endpoint": clean,
            "imported_from": LEGACY_PROVIDER,
            "legacy_key": row.key,
            "imported_at": imported_at,
        }, ensure_ascii=False),
        "credential_ref": f"{CREDENTIAL_PREFIX}{row.key}" if api_key else None,
        "enabled": 1 if row.enabled else 0,
        "api_key": api_key,
    }


def apply_import(*, db_path: Path, store: CredentialStore,
                 now_text: str) -> ImportReport:
    """执行迁移：备份 → 复核并发 → 逐项导入（单账本短事务）。

    幂等：同名连接且入口未变时跳过；入口变了记 conflict 交人工。原配置在
    盘点与写入之间被并发修改时中止并重新盘点（无任何账本写入）。
    """
    revision = store.revision(LEGACY_PROVIDER)
    rows = read_inventory(store)
    if store.revision(LEGACY_PROVIDER) != revision:
        return ImportReport(items=(), aborted=True, reason="legacy_config_changed")
    backup = _write_backup(store)
    results: list[ImportItemResult] = []
    with ledger_write(db_path) as connection:
        existing = _existing_connections(connection)
        for row in rows:
            results.append(_import_one(connection, store, row, existing, now_text))
        connection.commit()
    return ImportReport(items=tuple(results), backup_path=str(backup))


def disable_imported_connections(db_path: Path, *, names: tuple[str, ...] | None = None,
                                 now_text: str = "") -> int:
    """回退：停用迁移产生的连接（v1 不物理删除记录），旧读取路径继续可用。"""
    with ledger_write(db_path) as connection:
        if names is None:
            cursor = connection.execute(
                "UPDATE pt_site_connection SET enabled = 0, updated_at = ? "
                "WHERE name LIKE ?", (now_text, f"{CONNECTION_PREFIX}%"))
        else:
            placeholders = ",".join("?" for _ in names)
            cursor = connection.execute(
                f"UPDATE pt_site_connection SET enabled = 0, updated_at = ? "
                f"WHERE name IN ({placeholders})", (now_text, *names))
        connection.commit()
        return cursor.rowcount


def _write_backup(store: CredentialStore) -> Path:
    """保存受保护的原文件备份；首份备份优先（不覆盖最早的迁移前状态）。"""
    backup = store.root / BACKUP_NAME
    if backup.is_file():
        return backup
    source = store.path_for(LEGACY_PROVIDER)
    payload = source.read_text(encoding="utf-8") if source.is_file() else ""
    atomic_write_text(backup, payload, mode=0o600)
    return backup


def _existing_connections(connection) -> dict[str, tuple[str, str]]:
    """现有连接的 name → (kind, endpoint_profile)。"""
    rows = connection.execute(
        "SELECT name, kind, endpoint_profile FROM pt_site_connection").fetchall()
    return {str(row[0]): (str(row[1]), str(row[2] or "")) for row in rows}


def _import_one(connection, store: CredentialStore, row: LegacyIndexerRow,
                existing: dict[str, tuple[str, str]], now_text: str) -> ImportItemResult:
    """导入一条旧记录：凭据先写新版本，提交失败清理未引用的新秘密。"""
    name = f"{CONNECTION_PREFIX}{row.key}"
    planned = planned_connection(row, imported_at=now_text)
    if planned is None:
        return ImportItemResult(row.key, INVALID, name, "entry cannot be split safely")
    kind, endpoint = existing.get(name, ("", ""))
    if name in existing:
        if kind == planned["kind"] and endpoint == planned["endpoint_profile"]:
            return ImportItemResult(row.key, SKIPPED, name, "already imported")
        return ImportItemResult(row.key, CONFLICT, name,
                                "connection name exists with a different endpoint")
    secret_created = _write_secret(store, planned["credential_ref"], planned["api_key"])
    try:
        connection.execute(
            "INSERT INTO pt_site_connection(site_id, kind, name, label, account_key, "
            "endpoint_profile, profile_json, credential_ref, capabilities_json, budget_json, "
            "cooldown_until, revision, enabled, created_at, updated_at) "
            "VALUES(?,?,?,?,NULL,?,?,?,NULL,'{}',NULL,1,?,?,?)",
            (planned["site_id"], planned["kind"], planned["name"], planned["label"],
             planned["endpoint_profile"], planned["profile_json"], planned["credential_ref"],
             planned["enabled"], now_text, now_text))
        existing[name] = (planned["kind"], planned["endpoint_profile"])
    except Exception as error:
        if secret_created and planned["credential_ref"]:
            store.clear(planned["credential_ref"])
        return ImportItemResult(row.key, FAILED, name,
                                f"ledger insert failed: {type(error).__name__}")
    return ImportItemResult(row.key, IMPORTED, name, "")


def _write_secret(store: CredentialStore, credential_ref: str | None,
                  api_key: str) -> bool:
    """写本地凭据新版本；返回是否新建（用于失败清理）。空密钥不写。"""
    if not credential_ref or not api_key:
        return False
    provider_exists = store.path_for(credential_ref).is_file()
    store.save(credential_ref, {"api_key": api_key})
    return not provider_exists
