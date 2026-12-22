"""T003 P05 单次投递状态机。

各次写入都从 BEGIN IMMEDIATE 开始。仅本次跨过 T1a/T2 的执行者能发起对应的
外部副作用；崩溃后即使确认未收到响应，也不会据此判定远端未受理。
"""
from __future__ import annotations

import json
import logging
import threading
import time
from contextlib import contextmanager
from dataclasses import asdict, replace
from datetime import UTC, datetime, timedelta
from pathlib import Path

from . import pt_legacy, pt_magnets, pt_receipts, pt_replacement, pt_resource_labels, pt_subscription_budget, pt_submission as tx
from .pt_capacity import BUDGETER, INTENT
from .pt_clients.base import AddOutcome, AddRequest, AddResult
from .pt_decision import decide
from .pt_search import clean_release
from .pt_site_requests import charge, connection, record_stage, reserve_read, site_slot, wait_ms
from .pt_sites.base import (
    AcquireAttempt, SiteProtocolDrift, SiteRateLimited, SiteRelease, parse_utc_text, utc_now_text,
)
from .pt_sites.bencode_strict import TorrentRejected
from .pt_sites.presets import tracker_hosts
from .pt_types import OperationState, StartMode, Strategy, V1Error, opaque_id
from .repository import LedgerDatabase

_LOGGER = logging.getLogger(__name__)
_DELAYS = (2, 5, 15, 30, 60, 120, 300, 600, 900, 1200, 1500, 1800)
_CREATE = "create_intent"
_ACTION = "intent_action"


def _actor(actor):
    """写入口再次防止跨主体重放。"""
    if actor != "owner":
        raise V1Error("ACTION_DENIED", status_code=403)


def _replay(con, operation, key, digest):
    """重放先于一切易失性校验，避免搜索会话过期后无法找回已受理结果。"""
    receipt = pt_receipts.find(con, "owner", operation, key)
    if not receipt:
        return None
    if receipt["request_digest"] != digest:
        tx.conflict("KEY_REUSED")
    return json.loads(receipt["response_json"])


def _accept(con, operation, key, digest, row):
    """意图变更与回执同事务落库。动作回执只确认本地授权或对账请求。"""
    response = tx.view(row, opaque_id("req_"))
    receipt = pt_receipts.accept(con, actor="owner", operation=operation, idempotency_key=key,
                                 digest=digest, response=response, now=utc_now_text(),
                                 business_ref={"intent_id": row["id"]})
    if operation == _ACTION:
        pt_receipts.finalize(con, receipt["id"], state=OperationState.SUCCEEDED, results=[response])
    return response


def _error_reason(exc):
    """只保存稳定原因码。底层异常可能夹带端点、地址或身份信息。"""
    if isinstance(exc, SiteRateLimited):
        return "RATE_LIMITED"
    if isinstance(exc, (TorrentRejected, V1Error)):
        return exc.reason
    # 只有通用协议异常需要重分类，下载地址被拒等具体原因必须原样保留。
    if isinstance(exc, SiteProtocolDrift) and exc.v1_reason == "DEPENDENCY_OFFLINE":
        return "SOURCE_INCOMPLETE"
    return getattr(exc, "v1_reason", "DEPENDENCY_OFFLINE")


def _intent_key(intent):
    """容量表中意图与远端任务使用不同命名空间。"""
    return f"intent:{intent['id']}"


def _next_read(data):
    """相对首次发出时间计算下一次只读对账，不因重启顺延人工复核期限。"""
    submitted = parse_utc_text(data["submit_time"])
    now = datetime.now(UTC)
    return next((utc_now_text(submitted + timedelta(seconds=delay)) for delay in _DELAYS
                 if submitted + timedelta(seconds=delay) > now), None)


class IntentEngine:
    """外部只负责事件唤醒和定时 tick。引擎不创建第二个线程或远端重试队列。"""

    def __init__(self, db_path, *, site, client, source_root, capacity=None, wake=lambda: None,
                 paused=lambda: False, mapping_check=None, checkpoint=lambda _point: None):
        """注入 P03/P04 适配器工厂、挂载根和运行态检查。checkpoint 仅用于断电验证。"""
        self.db = LedgerDatabase(db_path)
        self.site = site
        self.client = client
        self.source_root = source_root
        self.capacity = capacity or BUDGETER
        self.wake = wake
        self.paused = paused
        self.mapping_check = mapping_check
        self.checkpoint = checkpoint
        self._capacity_lock = threading.RLock()
        self._worker = threading.Lock()
        # 单个驱动器同一时刻只会启动一个替代任务。仅用于展示，不能作为移除原种的依据。
        self.starting_replacement = None

    @contextmanager
    def _write(self):
        """在首个读操作前拿 SQLite 写权限，防止跨连接并发检查到同一可用状态。"""
        with self.db.write_transaction(notify=False) as con:
            con.execute("BEGIN IMMEDIATE")
            yield con

    def _root(self, data):
        """目录探测只发生在写事务外。挂载丢失时禁止在挂载点上创建替代空目录。"""
        if self.mapping_check and self.mapping_check(data["source_root_id"], data["library_id"]) is False:
            tx.conflict("MAPPING_STALE")
        root = Path(self.source_root(data["source_root_id"]))
        if not root.is_absolute() or not root.is_dir() or root.is_symlink():
            tx.conflict("MAPPING_STALE")
        if data.get("source_root") and str(root) != data["source_root"]:
            tx.conflict("MAPPING_STALE")
        return root

    def get(self, intent_id, *, actor="owner"):
        """只读查询不触发调度。"""
        _actor(actor)
        return tx.view(self._load(intent_id))

    def _load(self, intent_id):
        """独立短读，随后网络调用不占用读连接。"""
        with self.db.read_connection() as con:
            return tx.load(con, intent_id)

    def lookup(self, idempotency_key, *, actor="owner"):
        """找回原始受理响应，找不到时不会隐式补单。"""
        _actor(actor)
        key = pt_receipts.validate_idempotency_key(idempotency_key)
        with self.db.read_connection() as con:
            row = pt_receipts.find(con, actor, _CREATE, key)
        if not row:
            raise V1Error("NOT_FOUND", status_code=404)
        return json.loads(row["response_json"])

    def _draft(self, candidate, target_id, downloader_id, mapping_id, *, replacing=False):
        """在会话仍有效时固定站点、发布身份、规则和映射，绝不保存站点凭据。"""
        with self.db.read_connection() as con:
            target = (con.execute("SELECT * FROM pt_target WHERE id=?", (target_id,)).fetchone()
                      if replacing else tx.target_available(con, target_id))
            if not target:
                tx.conflict("TARGET_BUSY")
            site = connection(con, candidate["connection_id"], candidate["connection_revision"])
            downloader = tx.destination(con, downloader_id)
            mapping = tx.mapping_for(con, downloader_id, mapping_id)
            release = tx.observed(con, candidate)
        if int(candidate["target_id"]) != target_id or target["library_id"] != candidate["library_id"]:
            tx.conflict("TARGET_BUSY")
        profile = json.loads(site["profile_json"])
        # 固化本次允许的精确主机，后续取种与 qB 回读仍需各自核验。
        hosts = tracker_hosts(site["kind"], profile)
        if not hosts:
            tx.conflict("CONFIG_SOURCE_UNVERIFIED")
        data = {k: candidate[k] for k in ("connection_id", "connection_revision", "remote_id",
                "library_id", "rule", "rule_id", "rule_revision", "code", "candidate_hash", "decision_id") if k in candidate}
        # 搜索时确认的版本标签单独固化，后续价格与库存复核会替换 release。
        data.update(release=asdict(release), resource_labels=release.site_labels,
                    size_bytes=release.size_bytes, tracker_hosts=hosts,
                    mapping_version=mapping["version"], mapping_revision=mapping["revision"],
                    source_root_id=mapping["source_root_id"], remote_root=mapping["remote_root"],
                    downloader_revision=downloader["revision"], target_code=target["code_key"])
        draft = {"target_id": target_id, "downloader_id": downloader_id,
                 "downloader_generation": downloader["generation"], "mapping_id": mapping["id"]}
        return draft, data

    def create_intent(self, *, candidate_id, target_id, downloader_id, strategy, idempotency_key,
                      candidate_lookup, mapping_id=None, start_mode="after_verify", actor="owner",
                      pending_confirm=False, legacy=None, replace_task_id=None, authorize_replace=None):
        """T1。幂等键、候选和容量校验后，先持久化受理再唤醒。待确认入口没有投递权。"""
        _actor(actor)
        key = pt_receipts.validate_idempotency_key(idempotency_key)
        if strategy not in Strategy or start_mode not in StartMode:
            raise V1Error("INVALID_INPUT", status_code=422)
        try:
            target_id, downloader_id = int(target_id), int(downloader_id)
            mapping_id = int(mapping_id) if mapping_id is not None else None
        except (TypeError, ValueError):
            raise V1Error("INVALID_INPUT", status_code=422) from None
        params = dict(candidate_id=candidate_id, target_id=target_id,
            downloader_id=downloader_id, strategy=strategy, mapping_id=mapping_id, start_mode=start_mode,
            pending_confirm=pending_confirm)
        replacing = replace_task_id is not None
        if replacing:
            if pending_confirm or legacy or start_mode != "after_verify" or not authorize_replace:
                tx.conflict("ACTION_DENIED")
            params["replace_task_id"] = replace_task_id
        digest = pt_receipts.request_digest(_CREATE, params)
        with self._capacity_lock:
            with self.db.read_connection() as con:
                if replay := _replay(con, _CREATE, key, digest):
                    return replay
            candidate = candidate_lookup(candidate_id, actor=actor, **({"replacement": True} if replacing else {}))
            if replacing and candidate.get("transport") == "magnet":
                tx.conflict("ACTION_DENIED")
            if candidate.get("transport") == "magnet":
                with self.db.read_connection() as con:
                    draft, data = pt_magnets.draft(con, candidate, target_id, downloader_id, mapping_id, start_mode)
            else:
                draft, data = self._draft(candidate, target_id, downloader_id, mapping_id, replacing=replacing)
            if not pending_confirm:
                self._preflight(data)
            with self._write() as con:
                if replay := _replay(con, _CREATE, key, digest):
                    return replay
                site = tx.require_config(con, draft, data)
                revision = authorize_replace(con) if replacing else None
                tx.release_available(con, site, data)
                # 搜索、订阅和兼容入口在同一事务绑定实际映射。旧客户端只认识原地登记，
                # 自动整理授权由管理员在映射版本上授予，普通请求不能越权开启。
                mapping = tx.mapping_for(con, downloader_id, draft["mapping_id"])
                if tx.auto_hardlink(mapping):
                    strategy = "hardlink"
                elif strategy == "hardlink":
                    tx.conflict("MAPPING_STALE")
                if replacing:
                    target_id = pt_replacement.reserve(con, replace_task_id, revision, draft, data, site)
                elif not pending_confirm:
                    tx.reserve_target(con, target_id)
                if draft.get("info_hash"):
                    tx.hash_available(con, draft["info_hash"], 0)
                now = utc_now_text()
                state = "pending_confirm" if pending_confirm else "queued"
                intent_id = con.execute(
                    "INSERT INTO pt_download_intent(target_id,observation_id,downloader_id,downloader_generation,"
                    "mapping_id,submission_state,strategy,start_mode,budget_json,created_at,updated_at,info_hash) "
                    "VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
                    (target_id, candidate.get("observation_id"), downloader_id, draft["downloader_generation"],
                     draft["mapping_id"], state, strategy, start_mode, json.dumps(data), now, now, draft.get("info_hash"))).lastrowid
                row = tx.load(con, intent_id)
                if legacy is not None:
                    pt_legacy.attach(con, row, data, legacy)
                pt_subscription_budget.accept(con, data, row)
                response = _accept(con, _CREATE, key, digest, row)
            if not pending_confirm:
                self._occupy(row, data)
        self.wake()
        return response

    def _preflight(self, data, *, reserved=0):
        """容量只核算相比已登记份额的增量，卷与可用量均由当前文件系统决定。"""
        if self.paused():
            tx.conflict("READ_ONLY_REPLICA")
        root = self._root(data)
        self.capacity.require(root, max(0, data["size_bytes"] - reserved))
        data["source_root"] = str(root)
        return root

    def _occupy(self, row, data):
        """T1/T2 提交后用意图编号覆盖原占用，避免同一下载重复扣减。"""
        self.capacity.occupy(_intent_key(row), data["source_root"], data["size_bytes"], INTENT)

    def action(self, intent_id, *, action, expected_revision, idempotency_key, actor="owner"):
        """授权确认、取消、显式重取或只读核验。外部请求已在途时只停止后续调度。"""
        _actor(actor)
        key = pt_receipts.validate_idempotency_key(idempotency_key)
        digest = pt_receipts.request_digest(_ACTION, dict(intent_id=str(intent_id), action=action,
                                                          expected_revision=expected_revision))
        with self._capacity_lock:
            with self.db.read_connection() as con:
                if replay := _replay(con, _ACTION, key, digest):
                    return replay
                old = tx.load(con, intent_id)
            if old["revision"] != expected_revision:
                raise V1Error("REVISION_CONFLICT", status_code=409, current_revision=old["revision"])
            data = json.loads(old["budget_json"])
            state = old["submission_state"]
            queue = (action == "confirm" and state == "pending_confirm"
                     or action == "retry_acquire" and state in {"acquisition_unknown", "blocked"}
                     and not old["submit_attempt_id"])
            if queue:
                self._preflight(data, reserved=data["size_bytes"] if state == "acquisition_unknown" else 0)
            with self._write() as con:
                if replay := _replay(con, _ACTION, key, digest):
                    return replay
                if queue:
                    site = tx.require_config(con, old, data)
                    tx.release_available(con, site, data, old["id"])
                    if state == "pending_confirm":
                        tx.reserve_target(con, old["target_id"])
                    data.pop("cancel_requested", None)
                    row = tx.change(con, old, "queued", budget_json=json.dumps(data))
                elif action == "cancel" and state not in {"submitted", "cancelled", "rejected"}:
                    if old["submit_attempt_id"] or state == "acquiring":
                        data["cancel_requested"] = True
                        row = tx.change(con, old, state, reason="CANCEL_REQUESTED", budget_json=json.dumps(data))
                    else:
                        row = tx.change(con, old, "cancelled")
                elif action == "reconcile" and old["submit_attempt_id"] and state in {"blocked", "submit_unknown"}:
                    data["next_read"] = None
                    row = tx.change(con, old, "submit_unknown", budget_json=json.dumps(data))
                else:
                    tx.conflict("ACTION_DENIED")
                response = _accept(con, _ACTION, key, digest, row)
            if queue:
                self._occupy(row, data)
            elif row["submission_state"] == "cancelled":
                self.capacity.release(_intent_key(row))
        self.wake()
        return response

    def recover(self):
        """启动时先把崩溃窗口转为安全状态，按持久事实恢复在途预算。"""
        with self._worker, self._capacity_lock:
            with self._write() as con:
                pt_resource_labels.backfill(con)
                rows = con.execute("SELECT i.*,t.active_flag,t.download_state FROM pt_download_intent i "
                                   "LEFT JOIN pt_client_task t ON t.id=i.client_task_id "
                                   "WHERE submission_state NOT IN ('pending_confirm','cancelled','rejected')").fetchall()
                for row in rows:
                    if row["submission_state"] == "acquiring":
                        tx.change(con, row, "acquisition_unknown", reason="ACQUISITION_INTERRUPTED")
                    elif row["submission_state"] == "rechecking":
                        tx.change(con, row, "queued")
                    elif row["submission_state"] in {"submitting", "submit_unknown"}:
                        info = json.loads(row["budget_json"])
                        info["next_read"] = None
                        tx.change(con, row, "submit_unknown", budget_json=json.dumps(info))
            for row in rows:
                data = json.loads(row["budget_json"] or "{}")
                if "source_root" not in data:
                    continue
                if row["submission_state"] == "submitted":
                    if row["active_flag"] and row["download_state"] != "completed":
                        self.capacity.occupy(f"task:{row['client_task_id']}", data["source_root"], data["size_bytes"])
                elif row["submission_state"] != "blocked" or row["submit_attempt_id"]:
                    self._occupy(row, data)

    def tick(self):
        """先核对已下发的未决项，再推进新意图。同一时刻只允许一个驱动器。"""
        if self.paused() or not self._worker.acquire(blocking=False):
            return
        try:
            with self.db.read_connection() as con:
                rows = con.execute("SELECT * FROM pt_download_intent WHERE submission_state IN "
                                   "('queued','rechecking','acquiring','submitting','submit_unknown') "
                                   "ORDER BY submit_attempt_id IS NULL,id").fetchall()
            for row in rows:
                if self.paused():
                    break
                try:
                    self._drive(dict(row))
                except Exception as exc:
                    self._settle(row["id"], exc)
        finally:
            self._worker.release()

    def _drive(self, row):
        """只允许 queued 和只读复核中的意图开始新尝试。其他状态只能对账。"""
        if row["submission_state"] in {"submitting", "submit_unknown"}:
            due = json.loads(row["budget_json"]).get("next_read")
            if not due or due <= utc_now_text():
                self._reconcile(row)
            return
        if row["submission_state"] == "acquiring":
            with self._write() as con:
                tx.change(con, row, "acquisition_unknown", reason="ACQUISITION_INTERRUPTED")
            return
        if row["submission_state"] == "queued" and self._rule_withdrawn(row):
            self._finish(row,"cancelled","REVISION_CONFLICT")
            return
        data = json.loads(row["budget_json"])
        # 等待期间不轮询站点、不写修订；重启沿用持久时间。上面的订阅撤销检查仍立即生效。
        if row["reason"] == "RATE_LIMITED" and data.get("retry_at", "") > utc_now_text():
            return
        data.pop("retry_at", None)
        with self._write() as con:
            intent = tx.change(con, row, "rechecking", budget_json=json.dumps(data))
        with self.db.read_connection() as con:
            site = tx.require_config(con, intent, data)
            # 整批任务耗尽取种额度时不要再消耗详情请求，也不要把本地额度误记成全站故障。
            if site is not None and site["kind"] == "mteam":
                now = datetime.now(UTC)
                delay = max(wait_ms(con, site, kind, now) for kind in ("detail", "acquire"))
                if delay:
                    raise SiteRateLimited("shared budget exhausted", retry_after_ms=delay)
        if data.get("transport") == "magnet":
            self._commit_submit(intent, data, intent["info_hash"], data["size_bytes"])
            return
        adapter = self.site(site["id"], revision=site["revision"])
        with site_slot(self.db, site):
            release = self._detail(site, adapter, data)
            self._check_release(release, data)
            # 未标注的搜索结果允许由同一发布的已校验详情补齐。
            if not data.get("resource_labels") and release.site_labels:
                data["resource_labels"] = release.site_labels
            data["release"] = asdict(release)
            attempt, acquiring = self._acquire(intent, data)
            # 只有刚完成 T1a 的栈帧持有入场券，重启永不重放 resolve。
            if self._cancelled(acquiring):
                return
            payload = adapter.resolve(attempt)
        self._submit(acquiring, data, payload)

    def _cancelled(self, row):
        """最后一次读取取消标记，只能在明确尚未投递的取种阶段释放占用。"""
        current = self._load(row["id"])
        if current["submission_state"] != "acquiring":
            return True
        if json.loads(current["budget_json"]).get("cancel_requested"):
            self._finish(current, "cancelled", "CANCEL_REQUESTED")
            return True
        return current["revision"] != row["revision"] or self.paused()

    def _detail(self, site, adapter, data):
        """原生发布只读复核；无独立详情能力的索引器重新比对已观测身份。"""
        if site["kind"] == "mteam":
            reserve_read(self.db, site, "detail")
            return clean_release(adapter.detail(data["remote_id"]))
        return SiteRelease(**data["release"])

    @staticmethod
    def _check_release(release, data):
        """取种及启动前共用资格判定，不能用旧优惠代替服务端最新结论。"""
        if release.remote_id != data["remote_id"] or release.magnet_only:
            tx.conflict("RELEASE_CHANGED")
        accepted_sizes = (data["size_bytes"],data.get("declared_size_bytes"))
        if release.size_bytes is not None and release.size_bytes not in accepted_sizes:
            tx.conflict("RELEASE_CHANGED")
        if "declared_size_bytes" in data:
            release = replace(release,size_bytes=data["size_bytes"])
        result = decide(release, data["rule"], code=data.get("code", ""))
        if result.outcome != "eligible":
            tx.conflict(result.reasons[0])

    def _acquire(self, intent, data):
        """T1a：扣减请求额度与登记尝试同一事务，失败时零取种。"""
        with self._capacity_lock:
            self._preflight(data, reserved=data["size_bytes"])
            self.checkpoint("before_t1a")
            with self._write() as con:
                site = tx.require_config(con, intent, data)
                now = datetime.now(UTC)
                charge(con, site, "acquire", now)
                attempt = AcquireAttempt(opaque_id("acq_"), data["remote_id"], utc_now_text(now), site["name"])
                data.pop("resolved_at", None)
                data["acquire_attempt_id"] = attempt.attempt_id
                row = tx.change(con, intent, "acquiring", attempt_count=intent["attempt_count"] + 1,
                                budget_json=json.dumps(data))
        self.checkpoint("after_t1a")
        return attempt, row

    def _client(self, idx, generation):
        """装配后再次核对实例归属，禁止切代后把旧尝试投递给新后端。"""
        adapter = self.client(idx, generation=generation)
        if adapter.config.downloader_id != idx or adapter.config.generation != generation:
            tx.conflict("CONFIG_SOURCE_UNVERIFIED")
        return adapter

    def _submit(self, intent, data, payload):
        """取得哈希后跨实例查重。所有网络及文件路径检查都在事务之外。"""
        if self._cancelled(intent):
            return
        root = self._root(data)
        self._check_release(SiteRelease(**data["release"]), data)
        meta, manifest, hosts = tx.manifest(payload, data, root)
        # 原种及清单验证完成后独立记账，后续下载器离线不能把成功取种改写为失败。
        data["resolved_at"] = utc_now_text()
        with self._write() as con:
            intent = tx.change(con, intent, "acquiring", budget_json=json.dumps(data))
            record_stage(con, data["connection_id"], data["connection_revision"], "resolve", "verified",
                         checked_at=data["resolved_at"])
        reserved = data["size_bytes"]
        data.update(size_bytes=meta.total_size, announce_hosts=hosts)
        if data.get("rule_id"):
            # 用户的单条限制按种内文件合计核算，不能沿用搜索页可能偏低的预估。
            data["declared_size_bytes"] = reserved
            self._check_release(SiteRelease(**data["release"]),data)
        self._commit_submit(intent, data, meta.info_hash, reserved, manifest, payload)

    def _commit_submit(self, intent, data, info_hash, reserved, manifest=None, payload=None):
        """磁力和原种使用同一个跨实例检查与 T2。只有跨过本事务的栈帧持有发送权。"""
        with self.db.read_connection() as con:
            pool = [tuple(r) for r in con.execute("SELECT id,generation FROM pt_downloader WHERE enabled=1 ORDER BY id")]
        for idx, generation in pool:
            if self._client(idx, generation).inspect(info_hash) is not None:
                tx.conflict("OWNERSHIP_CONFLICT")
        data["submit_time"] = utc_now_text()
        attempt_id = opaque_id("pt_")
        with self._capacity_lock:
            self._preflight(data, reserved=reserved)
            self.checkpoint("before_t2")
            with self._write() as con:
                tx.require_config(con, intent, data)
                if [tuple(r) for r in con.execute("SELECT id,generation FROM pt_downloader WHERE enabled=1 ORDER BY id")] != pool:
                    tx.conflict("CONFIG_SOURCE_UNVERIFIED")
                tx.hash_available(con, info_hash, intent["id"])
                if ref := data.get("replacement"):
                    pt_replacement.check_paths(con, ref, manifest)
                # 原始元数据可能大于预估。增补必须发生在登记提交尝试前。
                pt_subscription_budget.check(con, data, intent["created_at"], exclude=intent["id"])
                submitting = tx.change(con, intent, "submitting", info_hash=info_hash,
                                       submit_attempt_id=attempt_id, manifest_json=json.dumps(manifest) if manifest else None,
                                       budget_json=json.dumps(data))
            self._occupy(submitting, data)
        self.checkpoint("after_t2")
        magnet = "magnet:?xt=urn:btih:" + info_hash if payload is None else None
        self._send(submitting, data, AddRequest(data["remote_root"], torrent_bytes=payload,
                                                magnet_uri=magnet, tags=(attempt_id,)))

    def _send(self, intent, data, request):
        """T2 提交后至多一次 add。无论响应如何都先回读，不会故障换端。"""
        adapter = self._client(intent["downloader_id"], intent["downloader_generation"])
        with self.db.read_connection() as con:
            tx.require_config(con, intent, data)
            current = tx.load(con, intent["id"])
        if self.paused() or current["revision"] != intent["revision"]:
            return
        if data.get("rule_id"):
            self._check_release(SiteRelease(**data["release"]),data)
        try:
            result = adapter.add(request)
        except Exception:
            result = AddResult(AddOutcome.UNKNOWN)
        with self._write() as con:
            row = tx.load(con, intent["id"])
            if row["submission_state"] != "submitting" or row["submit_attempt_id"] != intent["submit_attempt_id"]:
                return
            data = json.loads(row["budget_json"])
            data.update(outcome=result.outcome, added_hash=result.info_hash)
            row = tx.change(con, row, "submit_unknown", budget_json=json.dumps(data))
        self._reconcile(row)

    def reconcile(self, intent_id):
        """显式核查只读取原实例，不会再发 add、启动或删除命令。"""
        with self._worker:
            row = self._load(intent_id)
            if row["submit_attempt_id"] and row["submission_state"] in {"submit_unknown", "blocked", "submitting"}:
                self._reconcile(row, allow_start=False)
        return self.get(intent_id)

    def _reconcile(self, row, *, allow_start=True):
        """身份、路径、Tracker 和文件都通过后执行 T3。断网不能当作远端明确拒绝。"""
        data = json.loads(row["budget_json"])
        try:
            adapter = self._client(row["downloader_id"], row["downloader_generation"])
            snapshot = adapter.inspect(row["info_hash"])
        except Exception:
            self._defer(row, data, "CLIENT_OFFLINE")
            return
        if snapshot is None:
            if data.get("outcome") == AddOutcome.REJECTED:
                self._finish(row, "rejected", "CLIENT_REJECTED")
            else:
                self._defer(row, data, "NOT_OBSERVED")
            return
        if data.get("transport") == "magnet":
            return pt_magnets.reconcile(self, row, data, snapshot, adapter, allow_start)
        if not snapshot.files or not snapshot.trackers:
            self._defer(row, data, "MISSING_EVIDENCE")
            return
        root = self._root(data)
        files = tx.verify_snapshot(row, data, snapshot)
        start = allow_start and not data.get("cancel_requested") and row["start_mode"] == "after_verify"
        # 写入新任务后 qB 还可能在校验。移除回执尚未建立的间隙也要展示真实启动阶段。
        self.starting_replacement = (data.get("replacement") or {}).get("task_id") if start else None
        try:
            submitted = self._materialize(row, data, snapshot, files, root)
            if start:
                self._start_verified(submitted, data, snapshot, adapter)
        finally:
            self.starting_replacement = None

    def _materialize(self, row, data, snapshot, files, root):
        """T3 同一事务物化任务与血缘，成功后移交预算。"""
        with self._capacity_lock:
            with self._write() as con:
                tx.destination(con, row["downloader_id"], row["downloader_generation"])
                submitted = tx.insert_task(con, row, data, snapshot, files, root, self.checkpoint)
            remaining = sum(max(0, f.size - f.completed) for f in snapshot.files if f.selected)
            self.capacity.handoff(_intent_key(row), f"task:{submitted['client_task_id']}",
                                  root=root, remaining=remaining)
        return submitted

    @staticmethod
    def _same_task(row, data, snapshot, current):
        """回读校验时进度或优先级可能变化，只比较身份、位置、Tracker、内容和选择范围。"""
        def files(task):
            """规范化清单，允许客户端重新排列条目。"""
            return sorted((f.index, f.name, f.size, f.selected) for f in task.files)

        return (current is not None and current.info_hash == snapshot.info_hash
                and current.added_at == snapshot.added_at and current.save_root == snapshot.save_root
                and {t.url for t in current.trackers} == {t.url for t in snapshot.trackers}
                and files(current) == files(snapshot) and tx.ownership(row, data, current) == "peach_managed")

    def _wait_paused(self, row, data, snapshot, adapter):
        """新建 qB 任务先 checking 再 stoppedDL。仅做有限次只读回查，不触碰原有暂停任务。"""
        for delay in (0, 0.25, 0.5, 1, 2, 3, 4):
            if delay:
                time.sleep(delay)
            if self.paused():
                return False
            current = adapter.inspect(row["info_hash"])
            if not self._same_task(row, data, snapshot, current):
                return False
            if current.download_state != "checking":
                return current.download_state == "paused"
        return False

    def _start_verified(self, row, data, snapshot, adapter):
        """仅对本次用户授权且已核实的新建任务启动一次。控制结果未知不重发。"""
        if tx.ownership(row, data, snapshot) != "peach_managed" or self.paused():
            return
        if not self._wait_paused(row, data, snapshot, adapter):
            return
        with self.db.read_connection() as con:
            site = tx.require_config(con, row, data)
        if site and data["rule"].get("require", {}).get("free_only"):
            with site_slot(self.db, site):
                source = self.site(site["id"], revision=site["revision"])
                self._check_release(self._detail(site, source, data), data)
        self._root(data)
        current = adapter.inspect(row["info_hash"])
        if not self._same_task(row, data, snapshot, current) or current.download_state != "paused":
            return
        with self.db.read_connection() as con:
            tx.require_config(con, row, data)
            task = con.execute("SELECT * FROM pt_client_task WHERE id=?", (row["client_task_id"],)).fetchone()
            if not task or not task["active_flag"] or task["ownership"] != "peach_managed":
                return
        if not self.paused():
            adapter.control("start", row["info_hash"])
            adapter.inspect(row["info_hash"])
            if ref := data.get("replacement"):
                with self._write() as con:
                    pt_replacement.schedule(con, ref, row["client_task_id"])

    def _defer(self, row, data, reason):
        """到期后转人工复核，仍占用哈希和容量。"""
        data["next_read"] = _next_read(data)
        state = "submit_unknown" if data["next_read"] else "blocked"
        with self._write() as con:
            tx.change(con, row, state, reason=reason, budget_json=json.dumps(data))

    def _finish(self, row, state, reason):
        """只有无未决远端结果时才释放容量；提交后冲突仍保留保护。"""
        with self._capacity_lock:
            with self._write() as con:
                tx.change(con, row, state, reason=reason)
            if state in {"rejected", "cancelled"} or (state == "blocked" and not row["submit_attempt_id"]):
                self.capacity.release(_intent_key(row))

    def _rule_withdrawn(self,row):
        """暂停或修改即撤销尚未提交的自动授权。手动、未知和已提交不受此分支影响。"""
        data = json.loads(row["budget_json"])
        if not data.get("rule_id"):
            return False
        with self.db.read_connection() as con:
            return not con.execute("SELECT 1 FROM pt_subscription_rule WHERE id=? AND revision=? "
                                   "AND enabled=1 AND mode='auto'",(data["rule_id"],data["rule_revision"])).fetchone()

    def _settle(self, intent_id, exc):
        """中断后以已提交状态决定处置。取消与版本竞争不得覆盖赢家状态。"""
        row = self._load(intent_id)
        if isinstance(exc, V1Error) and exc.reason == "REVISION_CONFLICT":
            if row["submission_state"] in ("rechecking","acquiring") and self._rule_withdrawn(row):
                self._finish(row,"cancelled","REVISION_CONFLICT")
                return
            if row["submission_state"] != "rechecking":
                return
        reason = _error_reason(exc)
        state = row["submission_state"]
        # 只在尚未申领取种地址时自动等待。进入 acquiring 后结果不确定，仍需人工核对。
        if state == "rechecking" and isinstance(exc, SiteRateLimited) and not row["submit_attempt_id"]:
            data = json.loads(row["budget_json"])
            delay = max(1000, exc.retry_after_ms or 60000)
            data["retry_at"] = utc_now_text(datetime.now(UTC) + timedelta(milliseconds=delay))
            with self._write() as con:
                current = tx.load(con, intent_id)
                if current["revision"] == row["revision"]:
                    tx.change(con, row, "queued", reason=reason, budget_json=json.dumps(data))
            return
        _LOGGER.warning("PT intent %s in %s: %s (%s)", intent_id, state, reason, type(exc).__name__)
        if state == "acquiring":
            if json.loads(row["budget_json"]).get("cancel_requested"):
                self._finish(row, "cancelled", "CANCEL_REQUESTED")
            elif isinstance(exc, (TorrentRejected, V1Error)):
                self._finish(row, "blocked", reason)
            else:
                self._finish(row, "acquisition_unknown", reason)
        elif state in {"submitting", "submit_unknown"}:
            if isinstance(exc, V1Error) and exc.reason in {"OWNERSHIP_CONFLICT", "FILE_CONFLICT", "TRACKER_CONFLICT"}:
                self._finish(row, "blocked", reason)
            else:
                self._defer(row, json.loads(row["budget_json"]), reason)
        elif state == "rechecking":
            self._finish(row, "blocked", reason)
