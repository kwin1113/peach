"""PT 与磁力异步聚合，只有观测和目标锚点持久化，查询缓存不含下载凭据。"""
from __future__ import annotations

import json
import re
import threading
import time
import unicodedata
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field, replace
from datetime import UTC, datetime, timedelta

from . import pt_receipts
from .catalog_rules import normalise_code_key
from .pt_decision import decide, identity, rank_key, recommendation_features
from .pt_site_requests import connection, observed_search, reserve_read, site_slot
from .pt_sites.base import (
    PagingMonitor, SearchPage, SiteAuthError, SiteGatewayError, SiteProtocolDrift,
    SiteRateLimited, SiteRelease, redact_text, site_labels, utc_now_text,
)
from .pt_types import V1Error, opaque_id
from .repository import LedgerDatabase

SESSION_TTL = 900
PAGE_TTL = 60
MAX_SESSIONS = 128
MAX_PAGES = 100
_LINK = re.compile(r"(?i)(?:https?://|magnet:)[^\s]+")


def _clean(value: str) -> str:
    """远端标题及 GUID 可能夹带签名链接，缓存与数据库都只保留安全文本。"""
    return redact_text(_LINK.sub("[url]", value))[:1024]


def clean_release(release: SiteRelease) -> SiteRelease:
    """拒绝包含链接的发布标识，保留优惠字段的已知证据。"""
    if not release.remote_id or _clean(release.remote_id) != release.remote_id:
        raise SiteProtocolDrift("invalid release identifier")
    return replace(release, site_labels=site_labels(release.site_labels), title=_clean(release.title), subtitle=_clean(release.subtitle),
                   promo_evidence={k: _clean(v) for k, v in release.promo_evidence.items()
                                   if k in {"reason", "raw_discount"} and isinstance(v, str)})


def save_observation(con, connection_id: int, release: SiteRelease) -> int:
    """同一入口同一发布更新观测，较慢的旧页面不得覆盖更新的字段。"""
    release = clean_release(release)
    summary = {key: getattr(release, key) for key in (
        "id_source", "title", "subtitle", "published_at", "promo_evidence", "magnet_only", "site_labels")}
    params = (connection_id, release.remote_id, identity(release), release.size_bytes,
              release.download_factor, release.upload_factor, release.promo_end_kind,
              release.promo_until, release.seeders, json.dumps(summary), release.observed_at, utc_now_text())
    con.execute("INSERT INTO pt_release_observation(connection_id,remote_release_id,code_key,size_bytes,"
                "download_factor,upload_factor,promo_end_kind,promo_until,seeders,summary_json,observed_at,"
                "created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(connection_id,remote_release_id) "
                "DO UPDATE SET code_key=excluded.code_key,size_bytes=excluded.size_bytes,"
                "download_factor=excluded.download_factor,upload_factor=excluded.upload_factor,"
                "promo_end_kind=excluded.promo_end_kind,promo_until=excluded.promo_until,"
                "seeders=excluded.seeders,summary_json=excluded.summary_json,observed_at=excluded.observed_at "
                "WHERE excluded.observed_at>=pt_release_observation.observed_at", params)
    return con.execute("SELECT id FROM pt_release_observation WHERE connection_id=? AND remote_release_id=?",
                       params[:2]).fetchone()[0]


def _target(con, library: str, code: str) -> tuple[int, str]:
    """通过唯一约束锚定作品目标，无番号候选独立登记，不与其他未知项目自动合并。"""
    stamp = utc_now_text()
    key = code or opaque_id("manual:")
    con.execute("INSERT INTO pt_target(library_id,code_key,target_state,created_at,updated_at) "
                "VALUES(?,?,'waiting_match',?,?) ON CONFLICT DO NOTHING", (library, key, stamp, stamp))
    return tuple(con.execute("SELECT id,target_state FROM pt_target WHERE library_id=? AND code_key=? "
                             "AND edition_goal='default'", (library, key)).fetchone())


@dataclass
class _Source:
    """一个站点独立保存分页位置、错误和最近发出的合法页令牌。"""

    row: dict
    status: str = "running"
    received: int = 0
    filtered: int = 0
    page: int = 1
    offset: int = 0
    cursor: str | None = None
    reason: str | None = None
    eligible: int = 0
    review: int = 0
    retry_after_s: int | None = None
    completed: set = field(default_factory=set)
    monitor: PagingMonitor = field(default_factory=PagingMonitor)
    deadline: float = 0
    attempt: int = 0

    def view(self, key):
        """对外不暴露连接配置、原始异常和凭据。"""
        return {"connection_id": key, "status": self.status, "received": self.received,
                "filtered": self.filtered, "eligible": self.eligible, "review": self.review,
                "source_cursor": self.cursor, "reason": self.reason,
                "retry_after_s": self.retry_after_s}


@dataclass
class _Session:
    """单用户查询上下文，结果修订与游标仅在本会话存活。"""

    library: str
    query: str
    original: str
    query_type: str
    categories: tuple
    rule: dict
    sources: dict
    sid: str = field(default_factory=lambda: opaque_id("S"))
    expires: float = field(default_factory=lambda: time.monotonic() + SESSION_TTL)
    expires_at: str = field(default_factory=lambda: utc_now_text(datetime.now(UTC) + timedelta(seconds=SESSION_TTL)))
    revision: int = 1
    items: dict = field(default_factory=dict)
    cursors: dict = field(default_factory=dict)
    keys: dict = field(default_factory=dict)

    def state(self):
        """有一站失败但仍有有效来源时保留 partial，空页不是来源失败。"""
        statuses = [source.status for source in self.sources.values()]
        if "running" in statuses:
            return "running"
        if statuses and all(status == "ok" for status in statuses):
            return "complete"
        return "partial" if "ok" in statuses or self.items else "failed"


def _owner(actor: str) -> None:
    """v1 固定单管理主体，其他身份不可通过猜测 ID 访问缓存。"""
    if actor != "owner":
        raise V1Error("ACTION_DENIED", status_code=403)


def _categories(row: dict, requested: tuple) -> tuple:
    """只向声明支持该分类的连接传参。不同站点可按配置分别映射。"""
    profile = json.loads(row["profile_json"])
    uses = profile.get("uses", ["search"])
    if "search" not in uses or row["kind"] == "rss":
        raise V1Error("ACTION_DENIED", status_code=403)
    allowed = tuple(map(str, profile.get("categories", [])))
    mapping = profile.get("category_map", {})
    values = tuple(str(mapping.get(key, key)) for key in requested)
    if any(key not in allowed for key in values):
        raise V1Error("ACTION_DENIED", status_code=403)
    return values or allowed


class SearchService:
    """最多四个并行来源，每账号串行。会话共用短缓存，永不调用 resolve。"""

    def __init__(self, db_path, *, site, magnets=None):
        """站点工厂按连接 ID 与修订取适配器，磁力源仅提供已脱敏的 SiteRelease。"""
        self.db = LedgerDatabase(db_path)
        self.site = site
        self.magnets = magnets
        self._pool = ThreadPoolExecutor(max_workers=4, thread_name_prefix="pt-search")
        self._lock = threading.RLock()
        self._sessions = {}
        self._cache = {}
        self._keys = {}

    def close(self):
        """拒绝迟到的结果并取消尚未发出的请求。"""
        with self._lock:
            self._sessions.clear()
            self._cache.clear()
            self._keys.clear()
        self._pool.shutdown(wait=True, cancel_futures=True)

    def _prune(self):
        """按单调时钟淘汰会话与页结果，过期键短暂保留以提示重搜。"""
        now = time.monotonic()
        self._sessions = {k: v for k, v in self._sessions.items() if v.expires > now}
        self._cache = {k: v for k, v in self._cache.items() if v[0] > now}
        self._keys = {k: v for k, v in self._keys.items() if v[2] > now}

    def _session(self, sid):
        """超过期限的请求只返回明确的过期错误，不把晚到结果计入新一轮。"""
        self._prune()
        session = self._sessions.get(sid)
        if session is None:
            raise V1Error("SEARCH_EXPIRED", status_code=410)
        for source in session.sources.values():
            if source.status == "running" and time.monotonic() > source.deadline:
                source.status, source.reason = "timeout", "SOURCE_TIMEOUT"
                session.revision += 1
        return session

    def _sources(self, scope, ids):
        """只查询用户选定通道，PT 失败时不会偷偷派发磁力查询。"""
        result = {}
        if scope != "magnet":
            with self.db.read_connection() as con:
                rows = {str(r["id"]): dict(r) for r in con.execute(
                    "SELECT id,site_id,kind,revision,account_key,profile_json FROM pt_site_connection "
                    "WHERE enabled=1 ORDER BY id")}
            for cid in (rows if ids is None else ids):
                if cid not in rows:
                    raise V1Error("CONFIG_SOURCE_UNVERIFIED", status_code=409)
                row = rows[cid]
                if row["kind"] == "rss" or "search" not in json.loads(row["profile_json"]).get("uses", ["search"]):
                    if ids is not None:
                        raise V1Error("ACTION_DENIED", status_code=403)
                    continue
                result[cid] = _Source(row)
        if scope != "pt" and self.magnets:
            result["magnet"] = _Source({"site_id": "magnet", "id": None, "revision": 0})
        return result

    def start(self, *, library_id, query, query_type, scope, idempotency_key,
              connection_ids=None, categories=(), filters=None, actor="owner") -> dict:
        """仅登记异步请求；同一键重放不新增外部调用。"""
        _owner(actor)
        key = pt_receipts.validate_idempotency_key(idempotency_key)
        text = " ".join(unicodedata.normalize("NFKC", query).split())
        term = normalise_code_key(text) if query_type == "code" else text.casefold()
        if not term or not library_id or query_type not in {"code", "text"} or scope not in {"pt", "magnet", "all"}:
            raise V1Error("INVALID_INPUT", status_code=422)
        ids = None if connection_ids is None else tuple(map(str, connection_ids))
        categories = tuple(map(str, categories or ()))
        digest = pt_receipts.request_digest("search", dict(library=library_id, query=query, kind=query_type,
                                                         scope=scope, ids=ids, categories=categories, rule=filters))
        with self._lock:
            self._prune()
            if replay := self._keys.get(key):
                if replay[0] != digest:
                    raise V1Error("KEY_REUSED", status_code=409)
                session = self._session(replay[1])
            else:
                if len(self._sessions) >= MAX_SESSIONS:
                    raise V1Error("DEPENDENCY_OFFLINE", status_code=429)
                session = _Session(library_id, term, query, query_type, categories, filters or {},
                                   self._sources(scope, ids))
                self._sessions[session.sid] = session
                self._keys[key] = (digest, session.sid, session.expires + SESSION_TTL)
                for cid in session.sources:
                    self._dispatch(session, cid)
            return {"search_id": session.sid, "expires_at": session.expires_at}

    def page(self, search_id, *, connection_id, source_cursor, idempotency_key, actor="owner") -> dict:
        """首屏失败传空令牌，后续页只接受当前令牌。已完成页重复提交仍然幂等。"""
        _owner(actor)
        key = pt_receipts.validate_idempotency_key(idempotency_key)
        cid = str(connection_id)
        with self._lock:
            session = self._session(search_id)
            source = session.sources.get(cid)
            if source is None or not isinstance(source_cursor, (str, type(None))):
                raise V1Error("INVALID_INPUT", status_code=422)
            identity_key = (cid, source_cursor)
            if key in session.keys and session.keys[key] != identity_key:
                raise V1Error("KEY_REUSED", status_code=409)
            if key not in session.keys and source_cursor not in source.completed:
                if source_cursor != source.cursor or (source_cursor is None and source.page != 1):
                    raise V1Error("CURSOR_EXPIRED", status_code=410)
                if source.status != "running":
                    self._dispatch(session, cid)
            session.keys[key] = identity_key
            return {"search_id": search_id, "expires_at": session.expires_at}

    def get(self, search_id, *, cursor=None, limit=30, actor="owner") -> dict:
        """结果游标绑定修订，来源变化后拒绝旧游标，候选 ID 跨页稳定。"""
        _owner(actor)
        with self._lock:
            session = self._session(search_id)
            if cursor is not None and session.cursors.get(cursor, (None,))[0] != session.revision:
                raise V1Error("CURSOR_EXPIRED", status_code=410)
            offset = session.cursors[cursor][1] if cursor else 0
            entries = sorted(session.items.values(), key=lambda item: item["rank"])
            end = offset + max(1, min(limit, 100))
            token = None
            if end < len(entries):
                token = opaque_id("page_")
                session.cursors[token] = (session.revision, end)
            sources = [s.view(cid) for cid, s in session.sources.items()]
            return {"search_id": search_id, "state": session.state(), "revision": session.revision,
                    "sources": sources, "items": [dict(item["view"]) for item in entries[offset:end]],
                    "next_cursor": token, "expires_at": session.expires_at}

    def candidate(self, candidate_id, *, actor="owner", replacement=False) -> dict:
        """仅供内部接单使用，用户无法通过请求体指定站点发布或替换决策。"""
        _owner(actor)
        with self._lock:
            self._prune()
            for session in self._sessions.values():
                for item in session.items.values():
                    if item["view"]["candidate_id"] == candidate_id:
                        # 换种只豁免当前目标正在下载这一项。普通接单仍要求完整的选择权限。
                        if replacement:
                            view = item["view"]
                            if (view["transport"] != "torrent" or view["match"] != "exact"
                                    or view["reasons"] != ["IN_PROGRESS"] or not item["replaceable"]):
                                raise V1Error("ACTION_DENIED", status_code=409)
                        elif "select" not in item["view"]["allowed_actions"]:
                            raise V1Error("ACTION_DENIED", status_code=409)
                        return dict(item["candidate"])
        raise V1Error("CANDIDATE_EXPIRED", status_code=410)

    def _dispatch(self, session, cid):
        """排队最多等首轮截止，单页开始后另有 15 秒期限。"""
        source = session.sources[cid]
        source.attempt += 1
        source.status, source.reason, source.retry_after_s = "running", None, None
        source.deadline = time.monotonic() + 45
        self._pool.submit(self._work, session, cid, source.attempt)

    def _active(self, session, source, attempt):
        """在锁内核对请求代次，重试时不被上一页的迟到回包覆盖。"""
        return (self._sessions.get(session.sid) is session and source.attempt == attempt
                and source.status == "running" and time.monotonic() < min(session.expires, source.deadline))

    def _work(self, session, cid, attempt):
        """把站点故障限定在单一来源，异常文本和认证信息不进入响应。"""
        source = session.sources[cid]
        row = source.row
        try:
            with site_slot(self.db, {**row, "account_key": row.get("account_key")}):
                with self._lock:
                    if not self._active(session, source, attempt):
                        return
                    source.deadline = min(source.deadline, time.monotonic() + 15)
                result = self._fetch(session, source, cid)
            with self._lock:
                if self._active(session, source, attempt):
                    self._publish(session, source, cid, result)
                    session.revision += 1
            return
        except SiteRateLimited as exc:
            status, reason, retry = "rate_limited", "RATE_LIMITED", ((exc.retry_after_ms or 0) + 999) // 1000
        except (SiteAuthError, V1Error):
            status, reason, retry = "denied", "SOURCE_DENIED", None
        except SiteGatewayError as exc:
            # 保留其他站点结果，等用户显式重试，避免后台重放占用查询额度。
            status, reason, retry = "error", exc.v1_reason, None
        except TimeoutError:
            status, reason, retry = "timeout", "SOURCE_TIMEOUT", None
        except Exception:
            status, reason, retry = "error", "SOURCE_FAILED", None
        with self._lock:
            if self._active(session, source, attempt):
                source.status, source.reason, source.retry_after_s = status, reason, retry
                session.revision += 1

    def _fetch(self, session, source, cid):
        """按账号和查询复用成功页；相同在途请求在同一槽位排队后只取缓存。"""
        row = source.row
        key = (cid, row["revision"], row.get("account_key"), session.query, session.query_type,
               session.categories, source.page, source.offset)
        with self._lock:
            cached = self._cache.get(key)
            if cached and cached[0] > time.monotonic():
                return cached[1]
        if cid == "magnet":
            items = tuple(self.magnets(session.query))
            page = SearchPage(items, cid, raw_count=len(items))
        else:
            categories = _categories(row, session.categories)
            adapter = self.site(row["id"], revision=row["revision"])
            reserve_read(self.db, row, "search")
            extra = {"offset": source.offset} if row["kind"] == "torznab" else {}
            with observed_search(self.db, row):
                page = adapter.search(session.query, categories=categories, page=source.page, **extra)
        page = replace(page, releases=tuple(clean_release(r) for r in page.releases if r.remote_id))
        with self._lock:
            self._cache[key] = (time.monotonic() + PAGE_TTL, page)
        return page

    def _publish(self, session, source, cid, result):
        """校验来源页码与去重后，观测和目标一起写入，提交成功才发布到内存。"""
        row = source.row
        if cid != "magnet":
            source.monitor.observe(requested_page=source.page, returned_page=result.returned_page or source.page,
                                   item_ids=[r.remote_id for r in result.releases], total_pages=result.total_pages)
        with self.db.write_transaction(notify=False) as con:
            if cid != "magnet":
                connection(con, row["id"], row["revision"])
            updates = [self._item(con, session, row, release) for release in result.releases]
        for item in updates:
            if item is not None:
                session.items[cid, item["view"]["release_id"]] = item
        current = [v["view"] for (key, _), v in session.items.items() if key == cid]
        source.eligible = sum(bool(item["allowed_actions"]) for item in current)
        source.review = len(current) - source.eligible
        source.filtered += updates.count(None) + max(0, result.raw_count - len(updates))
        source.received += result.raw_count
        source.status = "ok"
        source.completed.add(source.cursor)
        source.page += 1
        source.offset = result.next_offset or (source.offset + result.raw_count)
        source.cursor = None
        if not result.complete:
            if source.page > MAX_PAGES:
                source.status = "truncated"
            else:
                source.cursor = opaque_id("source_")

    def _item(self, con, session, row, release):
        """裁决强制规则，保留未指定要求的手动候选，不给磁力项签发 PT 取种权限。"""
        magnet = row["id"] is None or release.magnet_only
        transport = "magnet" if magnet else "torrent"
        observation_id = save_observation(con, row["id"], release) if row["id"] else None
        code = session.query if session.query_type == "code" else ""
        decision = decide(release, session.rule, code=code, transport=transport)
        if decision.outcome == "excluded":
            return None
        previous = session.items.get((str(row["id"] or "magnet"), release.remote_id))
        cid = previous["view"]["candidate_id"] if previous else opaque_id("C")
        target, state = _target(con, session.library, identity(release))
        reasons = list(decision.reasons)
        if state in {"reserved", "satisfied", "ignored"}:
            reasons.append({"reserved": "IN_PROGRESS", "satisfied": "ALREADY_OWNED", "ignored": "IGNORED"}[state])
        if not magnet and not release.size_bytes:
            reasons.append("MISSING_EVIDENCE")
        allowed = decision.outcome == "eligible" and not reasons
        actions = (["magnet"] if magnet else ["select"]) if allowed else []
        # 只有独立公开磁力源才能签发下载候选。私站的 magnet_only 条目不借此绕过取种权限。
        public = row["id"] is None and re.fullmatch(r"[0-9a-fA-F]{40}", release.remote_id)
        if allowed and public:
            actions.append("select")
        # 格式只影响浏览和选版，不伪造站点标签，也不改变站点权限判定。
        from .video_format import classify
        view = {**recommendation_features(release, decision), "candidate_id": cid,
                "target_id": str(target), "code_key": identity(release),
                "site_id": row["site_id"], "connection_id": str(row["id"] or "magnet"),
                "release_id": release.remote_id, "transport": transport, "name": release.title,
                "site_labels": list(release.site_labels),
                "video_format": classify(identity(release), labels=release.site_labels,
                                         releases=(release.title, release.subtitle)),
                "size_bytes": release.size_bytes, "seeders": release.seeders,
                "download_factor": release.download_factor, "promo_end_kind": release.promo_end_kind,
                "promo_until": release.promo_until, "match": "exact" if code and identity(release) else "review",
                "reasons": list(dict.fromkeys(reasons)), "allowed_actions": actions}
        candidate = {"observation_id": observation_id, "target_id": target, "library_id": session.library,
                     "connection_id": row["id"], "connection_revision": row["revision"],
                     "remote_id": release.remote_id, "rule": session.rule, "code": code}
        if public:
            # 只保留服务端观测的哈希和大小，下载端独立重建无参数磁力，不接受前端 URI。
            candidate.update(transport="magnet", info_hash=release.remote_id.lower(), size_bytes=release.size_bytes,
                             code=identity(release) or "")
        rank = rank_key(release, session.rule, site_id=row["site_id"], transport=transport)
        return {"view": view, "candidate": candidate, "replaceable": decision.outcome == "eligible",
                "rank": (*rank, view["connection_id"])}
