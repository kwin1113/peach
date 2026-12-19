"""T003 配置管理。所有接口只返回许可字段，业务表只持有本机凭据引用。"""
from __future__ import annotations

import hashlib
import hmac
import json
import re
import secrets
import threading
import time
from contextlib import contextmanager
from dataclasses import replace
from datetime import UTC, datetime
from pathlib import Path
from urllib.parse import urlsplit

from .follow_secrets import CredentialStore
from .pt_clients import (
    AUTH_FAILED, CIRCUIT_OPEN, DownloaderConfig, DownloaderError, QBittorrentAdapter,
    TransmissionAdapter,
)
from .pt_sites import MTeamAdapter, RssFeedAdapter, SiteConnectionConfig, SiteError, TorznabAdapter
from .pt_site_requests import charge
from .pt_sites.base import SiteRateLimited, utc_now_text
from .pt_sites.mteam import DEFAULT_LIMITS, valid_limits
from .pt_sites.presets import PRESETS, tracker_hosts, valid_host
from .pt_types import V1Error, opaque_id

SITE = "pt_site_connection"
CLIENT = "pt_downloader"
_MAPPING_LOCK = threading.RLock()
_ID = re.compile(r"[A-Za-z0-9_.:-]{1,96}")
_ACTIONS = {"keep", "replace", "clear"}
_PROFILES = {"mode", "tracker_hosts", "download_hosts", "allowed_hosts", "timezone", "api_root", "endpoint"}
_SITE_FIELDS = {"limits", "site_id", "kind", "label", "endpoint_profile", "profile", "categories", "uses", "secret"}
_CLIENT_FIELDS = {"driver", "label", "endpoint", "auth", "mapping_ids"}


def invalid():
    """坏输入只携带稳定原因，不能在报错中回显认证材料。"""
    raise V1Error("INVALID_INPUT", status_code=422)


def conflict(reason="CONFIG_SOURCE_UNVERIFIED"):
    """配置尚未就绪、归属不明或旧探针都拒绝继续使用。"""
    raise V1Error(reason, status_code=409)


def text_value(value, limit=256):
    """限制字符串长度与控制字符。"""
    if not isinstance(value, str) or not value.strip() or len(value) > limit or not value.isprintable():
        invalid()
    return value.strip()


def _endpoint(value, *, https=False, signed=False):
    """只允许绝对 HTTP(S) 端点。签名 RSS 入口整体交给本机密钥仓库。"""
    value = text_value(value, 4096)
    try:
        parts = urlsplit(value)
        port = parts.port
    except ValueError:
        invalid()
    if (not parts.hostname or parts.scheme not in ({"https"} if https else {"http", "https"})
            or port == 0 or parts.username is not None or parts.password is not None or parts.fragment
            or (parts.query and not signed) or "\\" in value or any(c.isspace() for c in value)):
        invalid()
    return value if signed else value.rstrip("/")


def _hosts(values):
    """下载和 Tracker 授权只接受精确主机名，不接受 URL 或凭据。"""
    if not isinstance(values, list) or len(values) > 64:
        invalid()
    if not all(valid_host(host) for host in values):
        invalid()
    return list(dict.fromkeys(host.lower() for host in values))


def _credentials(values, fields):
    """按协议白名单提取本机凭据。"""
    if not isinstance(values, dict) or values.keys() - fields:
        invalid()
    if any(not isinstance(v, str) or len(v) > 4096 or not v.isprintable() for v in values.values()):
        invalid()
    return {k: v for k, v in values.items() if v}


def _scope(payload, profile, kind):
    """按协议保存授权分类和使用范围，RSS 连接不可使用关键词查询。"""
    categories = payload.get("categories", profile.get("categories", []))
    uses = payload.get("uses", profile.get("uses", ["latest" if kind == "rss" else "search"]))
    if not isinstance(categories, list) or len(categories) > 100 or not isinstance(uses, list):
        invalid()
    if not uses or any(v not in ("search", "latest", "auto") for v in uses) or ("search" in uses and kind == "rss"):
        invalid()
    profile["categories"] = [text_value(v, 64) for v in categories]
    profile["uses"] = list(dict.fromkeys(uses))



def _site_values(payload, old=None):
    """按协议构造唯一配置，禁止 profile 中另藏端点以绕过校验。"""
    old = old or {}
    kind = payload.get("kind", old.get("kind"))
    site_id = text_value(payload.get("site_id", old.get("site_id", "mteam" if kind == "mteam" else None)))
    if kind not in ("mteam", "torznab", "rss") or not _ID.fullmatch(site_id):
        invalid()
    profile = json.loads(old.get("profile_json") or "{}")
    overrides = payload.get("profile", {})
    if not isinstance(overrides, dict) or overrides.keys() - _PROFILES:
        invalid()
    profile.update(overrides)
    if kind == "mteam" and profile.get("mode") not in ("adult", "normal"):
        invalid()
    for name in ("tracker_hosts", "download_hosts", "allowed_hosts"):
        if name in profile:
            profile[name] = _hosts(profile[name])
    if "timezone" in profile:
        profile["timezone"] = text_value(profile["timezone"], 64)
    default = PRESETS[kind].api_root if kind in PRESETS else ""
    endpoint = (payload.get("endpoint_profile") or overrides.get("api_root") or overrides.get("endpoint")
                or old.get("endpoint_profile") or default)
    endpoint = _endpoint(endpoint, https=kind == "mteam", signed=kind == "rss")
    profile.pop("endpoint", None)
    profile.pop("api_root", None)
    if kind == "mteam":
        profile["api_root"] = endpoint
    _scope(payload, profile, kind)
    secret = _credentials(payload.get("secret", {}), {"api_key", "x_api_key"})
    if kind == "rss":
        if not old or "endpoint_profile" in payload or "endpoint" in overrides:
            secret["feed_url"] = endpoint
        parts = urlsplit(endpoint)
        endpoint = f"{parts.scheme}://{parts.netloc}"
    if kind == "torznab" and "x_api_key" in secret:
        invalid()
    return {"site_id": site_id, "kind": kind, "endpoint_profile": endpoint,
            "profile_json": json.dumps(profile)}, secret


def _client_values(payload, old=None):
    """只接受已实现的协议，映射由独立探测和保存接口维护。"""
    old = old or {}
    driver = payload.get("driver", old.get("driver"))
    if driver not in ("qbittorrent", "transmission") or payload.get("mapping_ids", []) != []:
        invalid()
    auth = _credentials(payload.get("auth", {}), {"username", "password"})
    endpoint = _endpoint(payload.get("endpoint", old.get("endpoint")))
    return {"driver": driver, "endpoint": endpoint}, auth


def values(table, payload, old=None):
    """草稿与实际保存共用验证，PATCH 不允许偷偷更换协议。"""
    allowed = _SITE_FIELDS if table == SITE else _CLIENT_FIELDS
    if old:
        allowed = (allowed - {"kind", "site_id", "driver", "mapping_ids"}) | {
            "expected_revision", "enabled", "secret_action"}
    if table == SITE and old and "limits" in payload:
        allowed = allowed | {"expected_limits_revision"}
    if payload.keys() - allowed:
        invalid()
    fields, secret = (_site_values if table == SITE else _client_values)(payload, old)
    if "limits" in payload:
        if fields.get("kind") != "mteam" or not valid_limits(payload["limits"]):
            invalid()
        fields["limits"] = payload["limits"]
    default_label = "M-Team" if fields.get("kind") == "mteam" else None
    fields["label"] = text_value(payload.get("label", (old or {}).get("label", default_label)), 120)
    if not old and fields.get("kind") in {"mteam", "rss"} and not secret:
        invalid()
    return fields, secret


def get_row(con, table, key):
    """只从内部已知表按公开 ID 读取，保留已停用行供显式复检。"""
    if not isinstance(key, str) or not key.isascii() or not key.isdigit() or len(key) > 18:
        invalid()
    row = con.execute(f"SELECT * FROM {table} WHERE id=?", (key,)).fetchone()
    if not row:
        raise V1Error("NOT_FOUND", status_code=404)
    return dict(row)


def verify_revision(row, expected):
    """乐观锁失败返回当前修订号，禁止布尔值冒充整数修订。"""
    if type(expected) is not int or row["revision"] != expected:
        raise V1Error("REVISION_CONFLICT", status_code=409, current_revision=row["revision"])


def _status(ok, reason=None):
    """探测结果只回传固定状态和原因，不带站点正文。"""
    return {"ok": bool(ok), "state": "ok" if ok else "failed", "reason": reason,
            "checked_at": utc_now_text(), "capabilities": {}}


def _download_config(kind, profile):
    """仅说明站点侧的主机配置，不把只读搜索标成已验证取种，也不回传授权地址。"""
    if not tracker_hosts(kind, profile):
        return "missing"
    return "custom" if profile.get("tracker_hosts") else "preset"


def _stages(kind, caps, revision):
    """汇总同一配置的实际观测。旧版仅在受管任务回读成功时写入验证时间。"""
    stages = {}
    probe = caps.get("probe", {})
    names = ("auth", "latest" if kind == "rss" else "search", "resolve", "receive")
    for name in names:
        stages[name] = {"state": "unknown"}
        if name in ("resolve", "receive"):
            if caps.get("verified_submission") == revision and caps.get("verified_at"):
                stages[name] = {"state": "verified", "checked_at": caps["verified_at"]}
        else:
            check = probe.get("capabilities", {}).get(name, {})
            if check.get("state") in ("verified", "blocked"):
                stages[name] = check
            # 限流或 RSS 读取失败时协议层可能未标记阶段。认证失败后搜索未执行，保持未知。
            elif (name != "auth" and not probe.get("ok") and probe.get("checked_at")
                  and probe.get("capabilities", {}).get("auth", {}).get("state") != "blocked"):
                stages[name] = {"state": "blocked", "reason": probe["reason"], "checked_at": probe["checked_at"]}
        if actual := caps.get("activity", {}).get(name):
            stages[name] = actual
    return stages


def _site_probe(row, secret, root, keyword):
    """探测按协议只读，M-Team 不申请地址，Torznab 不读原种。"""
    config = SiteConnectionConfig.from_row(row)
    if row["kind"] == "mteam":
        adapter = MTeamAdapter(config, secret.get("x_api_key") or secret.get("api_key"), proxy_root=root)
    elif row["kind"] == "torznab":
        adapter = TorznabAdapter(config, secret.get("api_key"), proxy_root=root)
    else:
        if not secret.get("feed_url"):
            conflict()
        adapter = RssFeedAdapter(replace(config, endpoint_profile=secret["feed_url"]), proxy_root=root)
    report = adapter.probe(keyword=keyword)
    ok = report.auth == "verified" and (report.search == "verified" or row["kind"] == "rss")
    # 只输出固定原因码。其他适配器保留原有兜底，避免将上游正文写入账本或页面。
    allowed = {"SITE_INVALID_API_KEY", "SOURCE_DENIED", "RATE_LIMITED", "SOURCE_TIMEOUT",
               "DEPENDENCY_OFFLINE", "SOURCE_INCOMPLETE", "SOURCE_FAILED", "SITE_GATEWAY_ERROR"}
    reason = report.reason if report.reason in allowed else "SITE_PROBE_FAILED"
    base = _status(ok, None if ok else reason)
    for name in ("auth", "search", "detail", "resolve", "account"):
        state = getattr(report, name)
        base["capabilities"][name] = {"state": state, "reason": base["reason"] if state == "blocked" else None,
                                       "checked_at": base["checked_at"]}
    base["capabilities"]["latest"] = {"state": "verified" if row["kind"] == "rss" and ok else "unknown",
                                       "reason": None, "checked_at": base["checked_at"]}
    return base


def _client_probe(row, secret):
    """停用实例也可用独立适配器只读探测，不接管后台池的会话或提前清除熔断。"""
    config = DownloaderConfig(row.get("id", 0), row["driver"], row["endpoint"], label=row["label"],
                              username=secret.get("username", ""), password=secret.get("password", ""),
                              generation=row.get("generation", 1), revision=row["revision"])
    adapter = (QBittorrentAdapter if row["driver"] == "qbittorrent" else TransmissionAdapter)(config)
    try:
        report = adapter.probe()
    finally:
        adapter.close()
    result = _status(report.ok, report.error.kind if report.error else None)
    result.update(app_version=report.app_version, protocol=report.protocol_version,
                  protocol_profile=report.protocol_profile, default_save_path=report.default_save_path,
                  risks=[r.code for r in report.risks])
    result["capabilities"] = {k: {"state": "verified", "reason": None, "checked_at": result["checked_at"]}
                              for k in report.capabilities}
    return result


def _probe(table, row, secret, root, keyword=None):
    """所有传输异常都只返回错误种类；不把原始 URL、请求头或私有响应写入日志。"""
    try:
        result = _site_probe(row, secret, root, keyword) if table == SITE else _client_probe(row, secret)
    except DownloaderError as error:
        result = _status(False, error.kind)
    except (SiteError, OSError, ValueError):
        result = _status(False, "DEPENDENCY_OFFLINE")
    if table == SITE:
        result["stages"] = _stages(row["kind"], {"probe": result}, None)
        result["download_config"] = _download_config(row["kind"], json.loads(row["profile_json"]))
    return result


def _capabilities(result, old=None):
    """保留之前的约定能力，认证失败熔断必须经本次完整探测成功才解除。"""
    caps = json.loads((old or {}).get("capabilities_json") or "{}")
    # 只读复测不更新取种和接收时间，也不把历史结果升级为新修订的自动下载授权。
    if old and "kind" in old:
        previous = _stages(old["kind"], caps, old["revision"])
        caps["activity"] = {k: previous[k] for k in ("resolve", "receive")}
    caps["probe"] = {k: v for k, v in result.items() if k != "stages"}
    if result["ok"]:
        caps.pop("auth_failed", None)
    elif result["reason"] in {AUTH_FAILED, CIRCUIT_OPEN}:
        caps["auth_failed"] = True
    return json.dumps(caps)


def _new_row(table, fields):
    """连接内部名与可修改的展示名分离。"""
    now = utc_now_text()
    fields = dict(fields, name=opaque_id("pt_"), created_at=now, updated_at=now, revision=1,
                  enabled=0, credential_ref=None, capabilities_json="{}")
    if table == SITE:
        budget = {"limits": fields.pop("limits")} if "limits" in fields else {}
        fields.update(account_key=fields["site_id"], cooldown_until=None, budget_json=json.dumps(budget))
    return fields


def _inherit_limits(con, row):
    """新增同账号分区只继承已有额度，不允许创建分区时静默修改其他分区。"""
    other = con.execute("SELECT budget_json FROM pt_site_connection WHERE kind='mteam' "
                        "AND site_id=? AND account_key IS ? LIMIT 1", (row["site_id"], row["account_key"])).fetchone()
    if other:
        state = json.loads(other[0])
        limits = state.get("limits", DEFAULT_LIMITS)
        if json.loads(row["budget_json"]).get("limits", limits) != limits:
            conflict("REVISION_CONFLICT")
        row["budget_json"] = json.dumps(dict(limits=limits, limits_revision=state.get("limits_revision", 0)))


def _save_limits(con, row, limits, expected):
    """在同一写事务中更新所有分区，包括停用项。仅替换上限和版本，保留逐笔记录、冷却与认证。"""
    revision = json.loads(row["budget_json"]).get("limits_revision", 0)
    if type(expected) is not int or expected != revision:
        conflict("REVISION_CONFLICT")
    con.execute("UPDATE pt_site_connection SET budget_json=json_set(budget_json, "
                "'$.limits',json(?),'$.limits_revision',?) WHERE kind='mteam' AND site_id=? AND account_key IS ?",
                (json.dumps(limits), revision+1, row["site_id"], row["account_key"]))


class Settings:
    """一个应用实例一份短期探测结果，草稿仅存不可反推的进程内摘要。"""

    def __init__(self, state):
        """使用同一数据库与私有凭据目录，不配置共享副本。"""
        self.state = state
        self.db = state.database
        self.root = Path(state.settings.secrets_root)
        self.store = CredentialStore(self.root)
        self._key = secrets.token_bytes(32)
        self._drafts = {}
        self._lock = threading.Lock()
        self.mapping_tickets = {}

    def view(self, table, row):
        """对外字段白名单，绝不回传 profile、端点、密钥引用和授权 URL。"""
        caps = json.loads(row["capabilities_json"] or "{}")
        probe = caps.get("probe", {})
        present = bool(row["credential_ref"] and self.store.revision(row["credential_ref"]))
        result = {"id": str(row["id"]), "label": row["label"], "revision": row["revision"],
                  "enabled": bool(row["enabled"]), "secret_present": present,
                  "capabilities": probe.get("capabilities", {}), "updated_at": row["updated_at"],
                  "auth_failed": bool(caps.get("auth_failed")), "state": probe.get("state", "unknown")}
        if table == SITE:
            profile = json.loads(row["profile_json"])
            # 升级前的探测记录没有配置状态，按当前生效的配置即时计算。
            result["download_config"] = _download_config(row["kind"], profile)
            result["stages"] = _stages(row["kind"], caps, row["revision"])
            if row["kind"] == "mteam":
                budget = json.loads(row["budget_json"])
                result.update(limits=budget.get("limits", DEFAULT_LIMITS), limits_revision=budget.get("limits_revision", 0))
            if row["kind"] == "mteam" and profile.get("mode") in ("normal", "adult"):
                result["mode"] = profile["mode"]
            result.update(kind=row["kind"], site_id=row["site_id"], cooldown_until=row["cooldown_until"],
                          uses=profile.get("uses", []), categories=profile.get("categories", []))
        else:
            result.update(driver=row["driver"], generation=row["generation"], app_version=row["app_version"],
                          protocol=row["protocol"], default_save_path=probe.get("default_save_path"),
                          risks=probe.get("risks", []))
        return result

    def rows(self, table, site_id=None):
        """读取持久配置列表，分页由 HTTP 层统一完成。"""
        query = f"SELECT * FROM {table}"
        if site_id is not None:
            query += " WHERE site_id=?"
        with self.db.read_connection() as con:
            rows = con.execute(query + " ORDER BY updated_at DESC,id DESC",
                               (site_id,) if site_id is not None else ()).fetchall()
        return [self.view(table, row) for row in rows]

    @contextmanager
    def write(self):
        """只持有短事务；远端请求和文件系统校验均置于外部。"""
        with self.db.write_transaction(notify=False) as con:
            con.execute("BEGIN IMMEDIATE")
            yield con

    @contextmanager
    def credential(self, secret):
        """写新引用再提交，发生冲突只撤销本次新建的独立文件。"""
        ref = opaque_id("pt_") if secret else None
        if ref:
            self.store.save(ref, secret)
        try:
            yield ref
        except Exception:
            if ref:
                self.store.clear(ref)
            raise

    def _checked_probe(self, table, row, secret, keyword):
        """已存账号先扣搜索额度，再用扣费前的快照探测，避免最后一个名额被重复扣减。"""
        charged = False
        if table == SITE and row["kind"] == "mteam":
            try:
                with self.write() as con:
                    if "id" in row:
                        current = get_row(con, table, str(row["id"]))
                        verify_revision(current, row["revision"])
                        row = current
                    else:
                        # 新分区也要遵守已有账号的共享计数和站点冷却。
                        current = con.execute("SELECT * FROM pt_site_connection WHERE kind='mteam' "
                                              "AND site_id=? AND account_key IS ? LIMIT 1",
                                              (row["site_id"], row["account_key"])).fetchone()
                    if current:
                        charge(con, current, "search", datetime.now(UTC))
                        charged = True
            except SiteRateLimited:
                result = _status(False, "RATE_LIMITED")
                result["stages"] = _stages("mteam", {"probe": result}, None)
                return result, False
        return _probe(table, row, secret, self.root, keyword), charged

    def _draft(self, table, fields, secret, keyword=None, *, consume=False):
        """通过短期摘要绑定成功草稿与创建，避免再次登录或重复消耗站点额度。"""
        digest = hmac.digest(self._key, json.dumps([table, fields, secret], sort_keys=True).encode(), hashlib.sha256)
        now = time.monotonic()
        with self._lock:
            self._drafts = {k: v for k, v in self._drafts.items() if v[0] > now}
            if consume and digest in self._drafts:
                return self._drafts.pop(digest)[1]
        result, charged = self._checked_probe(table, _new_row(table, fields), secret, keyword)
        if not consume and result["ok"]:
            with self._lock:
                self._drafts[digest] = (time.monotonic() + 300, (result, charged))
        return result, charged

    def create(self, table, payload):
        """新建先通过只读校验，下载器等待首个固化映射，不因缺少映射禁止探测。"""
        fields, secret = values(table, payload)
        result, charged = self._draft(table, fields, secret, consume=True)
        if not result["ok"]:
            conflict()
        row = _new_row(table, fields)
        row["capabilities_json"] = _capabilities(result)
        if table == SITE:
            row["enabled"] = 1
        else:
            row.update(app_version=result["app_version"], protocol=result["protocol"])
        with self.credential(secret) as ref, self.write() as con:
            row["credential_ref"] = ref
            if table == SITE and row["kind"] == "mteam":
                _inherit_limits(con, row)
                if not charged:
                    # 首次成功探测发生在建档前，复用草稿创建时只补登记这一次。
                    budget = json.loads(row["budget_json"])
                    stamp = int(datetime.fromisoformat(result["checked_at"]).timestamp() * 1000)
                    budget.update(events={"search": [stamp]}, last_request_ms=stamp)
                    row["budget_json"] = json.dumps(budget)
            columns = ",".join(row)
            marks = ",".join("?" for _ in row)
            row["id"] = con.execute(f"INSERT INTO {table} ({columns}) VALUES ({marks})",
                                    tuple(row.values())).lastrowid
            saved = get_row(con, table, str(row["id"]))
        return self.view(table, saved)

    def probe(self, table, payload):
        """临时配置与已存 ID 二选一。已存对象的回包只能更新相同修订的配置。"""
        payload = payload.copy()
        keyword = payload.pop("test_keyword", None) if table == SITE else None
        if keyword is not None:
            keyword = text_value(keyword, 256)
        name = "connection_id" if table == SITE else "downloader_id"
        if name not in payload:
            fields, secret = values(table, payload)
            return self._draft(table, fields, secret, keyword)[0]
        if payload.keys() != {name}:
            invalid()
        with self.db.read_connection() as con:
            row = get_row(con, table, payload[name])
        credential = self.store.load(row["credential_ref"]) if row["credential_ref"] else None
        if row["credential_ref"] and not credential:
            conflict()
        result, charged = self._checked_probe(table, row, credential.values if credential else {}, keyword)
        if not charged and result["reason"] == "RATE_LIMITED" and row.get("kind") == "mteam":
            # 本地拦截并未访问站点，保留上次认证结果及修订。
            return dict(result, revision=row["revision"])
        with self.write() as con:
            current = get_row(con, table, payload[name])
            verify_revision(current, row["revision"])
            updates = {"capabilities_json": _capabilities(result, current)}
            if table == CLIENT and result["ok"]:
                updates.update(app_version=result["app_version"], protocol=result["protocol"])
            saved = self._update(con, table, current, updates)
        if table == SITE:
            result["stages"] = _stages(saved["kind"], json.loads(saved["capabilities_json"]), saved["revision"])
        return dict(result, revision=saved["revision"])

    @staticmethod
    def _update(con, table, row, changes):
        """仅接受内部构造的变更列，在相同修订上更新。"""
        if table == SITE:
            # 首次升级后记录凭据范围的基线，连接复测产生的修订不打断跨搜索去重。
            caps = json.loads(changes.get("capabilities_json", row["capabilities_json"]) or "{}")
            caps.setdefault("identity_since", row["revision"])
            changes["capabilities_json"] = json.dumps(caps)
        changes.update(updated_at=utc_now_text(), revision=row["revision"] + 1)
        assignment = ",".join(f"{key}=?" for key in changes)
        if con.execute(f"UPDATE {table} SET {assignment} WHERE id=? AND revision=?",
                       (*changes.values(), row["id"], row["revision"])).rowcount != 1:
            conflict("REVISION_CONFLICT")
        return get_row(con, table, str(row["id"]))

    def patch(self, table, key, payload):
        """更换凭据必须显式 replace，修改地址不能把原有密码发往新端点。"""
        with self.db.read_connection() as con:
            old = get_row(con, table, key)
        verify_revision(old, payload.get("expected_revision"))
        fields, secret = values(table, payload, old)
        action = payload.get("secret_action", "keep")
        if not isinstance(action, str) or action not in _ACTIONS or (action == "replace") != bool(secret):
            invalid()
        endpoint_key = "endpoint_profile" if table == SITE else "endpoint"
        changed = fields[endpoint_key] != old[endpoint_key]
        if changed and old["credential_ref"] and action == "keep":
            conflict("ACTION_DENIED")
        with self.credential(secret) as ref, self.write() as con:
            current = get_row(con, table, key)
            verify_revision(current, old["revision"])
            if table == SITE and "limits" in fields:
                _save_limits(con, current, fields.pop("limits"), payload.get("expected_limits_revision"))
                # 纯额度修改不撤销探测或增加连接修订，避免原有队列的修订校验失败。
                if payload.keys() <= {"expected_revision", "expected_limits_revision", "limits"}:
                    return self.view(table, get_row(con, table, key))
            if action != "keep":
                fields["credential_ref"] = ref
            self._verify_update(con, table, current, fields, changed, payload)
            row = self._update(con, table, current, fields)
        # 仅回收本 API 生成且无引用的文件，导入的历史凭据仍归原持有者。
        previous = old["credential_ref"]
        if action != "keep" and previous and re.fullmatch(r"pt_[0-9A-Z]{26}", previous):
            self.store.clear(previous)
        return self.view(table, row)

    @staticmethod
    def _verify_update(con, table, row, fields, changed, payload):
        """启用要求上次成功探测。端点、认证或分区改变使旧授权与探测失效。"""
        if table == CLIENT and changed:
            active = con.execute("SELECT 1 FROM pt_client_task WHERE downloader_id=? AND active_flag=1 "
                                 "UNION ALL SELECT 1 FROM pt_download_intent WHERE downloader_id=? "
                                 "AND submission_state NOT IN ('cancelled','rejected','submitted')",
                                 (row["id"], row["id"])).fetchone()
            if active:
                conflict("OWNERSHIP_CONFLICT")
            fields.update(generation=row["generation"] + 1, app_version=None, protocol=None)
        enabled = payload.get("enabled")
        if "enabled" in payload and type(enabled) is not bool:
            invalid()
        caps = json.loads(row["capabilities_json"] or "{}")
        invalidated = changed or "credential_ref" in fields or "profile" in payload or enabled is False
        if invalidated:
            caps.pop("probe", None)
            if table == SITE:
                for key in ("activity", "verified_at", "verified_submission"):
                    caps.pop(key, None)
                # 当前凭据的第一版配置。普通复测、停启及修改标签不改变去重范围。
                if changed or "credential_ref" in fields:
                    caps["identity_since"] = row["revision"] + 1
            fields.update(capabilities_json=json.dumps(caps), enabled=0)
        if enabled:
            if not caps.get("probe", {}).get("ok") or caps.get("auth_failed"):
                conflict()
            if table == CLIENT and not con.execute(
                    "SELECT 1 FROM pt_path_mapping WHERE downloader_id=? AND "
                    "json_extract(probe_result_json,'$.generation')=?",
                    (row["id"], row["generation"])).fetchone():
                conflict("MAPPING_STALE")
            fields["enabled"] = 1
