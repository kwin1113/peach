"""艺人历史片单。按来源分页读取，不使用订阅扫描的新增上限、已读标记或合集过滤。"""
from __future__ import annotations

import re
import secrets
import time
from urllib.parse import urlsplit

from httpx import TransportError
from itsdangerous import BadData, URLSafeTimedSerializer

from .jav_discovery_metadata import discovery_metadata
from . import entry_links, feeds, video_format, web_catalog, web_feeds, web_jav_catalog
from .catalog_rules import normalise_code_key
from .scraping_access import SourcePaused
from .sources.base import Session, SourceFailure
from .sources.dmm import ACTRESS_PAGE, CATALOG_MAX_OFFSET, DmmSource, release_date
from .user_messages import UserFacingError, UserValueError

_PROOF = URLSafeTimedSerializer(secrets.token_urlsafe(32), salt="peach-filmography")
_SOURCE = re.compile(r"(?:javdb:[A-Za-z0-9]{1,16}|dmm:[0-9]{1,10})")
_NEXT = re.compile(r'<a\b[^>]*(?:rel=["\']next["\']|class=["\'][^"\']*pagination-next)', re.I)


def _sources(con, entity, name):
    """只取已绑定的站点身份，包括多艺名和旧订阅。用户提供的链接不参与网络请求。"""
    pages = web_feeds._performer_feed_pages(con, entity, name)
    pages.extend(row[0] for row in con.execute("SELECT url FROM feed_source WHERE entity_id=?", (entity,)))
    ids = set()
    for url in pages:
        if number := feeds.dmm_actress_id(url):
            ids.add("dmm:" + number)
        elif match := re.fullmatch(r"/actors/([A-Za-z0-9]{1,16})/?", urlsplit(url).path):
            if urlsplit(url).hostname == "javdb.com":
                ids.add("javdb:" + match[1])
    return sorted(ids)


def _candidates(contract, entity, name, bound):
    """同名候选由用户选择。只签发本次浏览用的短期凭据，不改档案或订阅。"""
    lookup = web_feeds.q_feed_lookup(contract, {"q": name})
    choices = []
    for provider, field in (("javdb", "candidates"), ("dmm", "dmm_candidates")):
        for item in lookup.get(field, []):
            key = provider + ":" + str(item["id"])
            if key in bound or not _SOURCE.fullmatch(key) or (item.get("held_by") or {}).get("id") not in (None, entity):
                continue
            choices.append({"id": key, "name": " / ".join(item["names"]), "proof": _PROOF.dumps([entity, key])})
    return {"sources": choices, "unavailable": [site for site, field in
            (("JavDB", "unavailable"), ("DMM", "dmm_unavailable")) if lookup.get(field)]}


def _valid_proof(token, entity, key):
    """确认候选属于当前艺人和来源，拒绝跨艺人重放。"""
    try:
        return bool(token and len(token) <= 1024 and _PROOF.loads(token, max_age=3600) == [entity, key])
    except BadData:
        return False


def _item(code, identity, title, day, cast="", studio="", cover="", genres=()):
    """统一番号。无可靠番号的作品以来源条目为键，保留展示但不可用于 PT 下载。"""
    names = [name for name in (cast or "").split("、") if name.strip()]
    compilation = feeds.compilation_kind(title, cast, studio)
    kind = "compilation" if compilation else "solo" if len(names) == 1 else "group" if names else "unknown"
    key = normalise_code_key(code)
    return {"key": key or identity, "code": key or "", "title": title or code or "",
            "date": (day or "")[:10], "kind": kind, "cover": cover, "video_format": video_format.classify(key, title, genres=genres), "state": "missing"}


def _javdb(contract, number, page):
    """固定主机和页号。页数取站点的下一页标记，不能把登录页当成空列表。"""
    base = entry_links.javdb_actor_page(number)
    url = base if page == 1 else f"{base}?page={page}"
    result = web_feeds.fetch(web_feeds._transport(contract), url)
    if result.status != 200:
        raise UserValueError("api.feeds.sourceHttpStatus", {"status": result.status})
    html = result.body.decode("utf-8", "replace")
    parsed = web_feeds._parse_source(feeds.KIND_JAVDB_ACTOR, result.body, base)
    entries = parsed.entries
    total = feeds._JAVDB_WORK_COUNT.search(html)
    count = int(total[1]) if total else None
    more = bool(_NEXT.search(html) or re.search(rf'[?&]page={page + 1}(?:["\'&]|$)', html))
    if count and len(entries) == 40 and 40 * page < count:
        more = True
    return {"items": [_item(e.code, "javdb:" + e.item_key, e.title, e.published_at) for e in entries],
            "total": count, "next": page + 1 if more and entries else None}


def _dmm(contract, number, page):
    """每页两次批量查询，分别读取目录和官方番号。缺图、无番号时依然保留作品。"""
    offset = (page - 1) * ACTRESS_PAGE
    if offset > CATALOG_MAX_OFFSET:
        raise UserValueError("api.feeds.pageUnparsable")
    site = DmmSource()
    session = Session(web_feeds._transport(contract), deadline=time.monotonic() + web_feeds.LOOKUP_TIMEOUT)
    with site.holding(session):
        rows, total, more = site.catalog_page(session=session, limit=ACTRESS_PAGE, offset=offset,
                                              actress_id=number, delivery_date="")
        details = site.catalog_details([str(row["id"]) for row in rows], session=session)
    items = []
    for row in rows:
        cid = str(row["id"])
        # 在原有批量番号请求中一起读取分类，不增加站点请求次数。
        detail = details.get(cid) or {}
        code = feeds.scan_code(detail.get('makerContentId'), product=True)
        cast = "、".join(web_jav_catalog._cast(row).values())
        items.append(_item(code, "dmm:" + cid, row.get("title"), release_date(row.get("deliveryStartAt")),
                           cast, (row.get("maker") or {}).get("name"), web_jav_catalog._cover_url(row), detail.get("genres")))
    # 空页不能掩盖来源自报的剩余记录，也不能跳过被意外截短的一页。
    if (more or offset + len(rows) < total) and len(rows) < ACTRESS_PAGE:
        raise UserValueError("api.feeds.pageUnparsable")
    more = more or offset + len(rows) < total
    limited = more and offset + ACTRESS_PAGE > CATALOG_MAX_OFFSET
    return {"items": items, "total": total, "next": page + 1 if more and not limited else None, "limited": limited}


def _local(con, entity, scope, params, formats):
    """本地片单包含已入库视频和该艺人的订阅历史。分卷按作品计，隐藏记录不作为本地作品展示。"""
    items = {}
    for row in con.execute(
            "SELECT d.code,d.title,d.release_date,d.performers,d.studio,d.id FROM feed_discovery d"
            " JOIN feed_discovery_entity de ON de.discovery_id=d.id WHERE de.entity_id=? AND d.ignored_at IS NULL",
            (entity,)):
        item = _item(row[0], f"feed:{row[5]}", *row[1:5])
        items[item["key"]] = item
    for aid, code, title, day, cast in con.execute(
            "SELECT a.id,a.code,coalesce(nullif(a.catalog_title,''),a.original_title),a.release_date,"
            " (SELECT group_concat(e.canonical_name,'、') FROM asset_entity ae JOIN entity e ON e.id=ae.entity_id"
            " WHERE ae.asset_id=a.id AND e.kind='performer') FROM asset a"
            " JOIN asset_entity link ON a.id=link.asset_id WHERE link.entity_id=? AND " + scope, (entity, *params)):
        item = _item(code, f"asset:{aid}", title, day, cast)
        current = items.setdefault(item["key"], item)
        current["video_format"] = video_format.combine(current["video_format"], formats.get(aid))
        current.update(state="owned", asset_id=aid)
        for key in ("date", "title", "kind"):
            if item[key] and item[key] != "unknown":
                current[key] = item[key]
    return list(items.values())


def _annotate(contract, con, items, scope, params):
    """只查询本页的番号。当前馆藏优先，已完成的做种和已撤销的任务不冒充下载中。"""
    # 复用新作页已保存的分类。只读内存缓存，不为每部作品逐个访问站点。
    metadata = discovery_metadata(contract)
    by_code = {}
    for row in items:
        if row["code"]:
            detail, _ = metadata.peek(row["code"])
            if detail:
                cached = video_format.classify(None, detail.get('title'), genres=detail.get('tags'))
                row["video_format"] = video_format.combine(row["video_format"], cached)
            by_code.setdefault(row["code"], []).append(row)
    codes = list(by_code)
    for start in range(0, len(codes), 500):
        keys = codes[start:start + 500]
        marks = ",".join("?" for _ in keys)
        for code, state, download in con.execute(
                "SELECT normalise_code_key(t.code_key),i.submission_state,c.download_state FROM pt_target t"
                " JOIN pt_download_intent i ON t.id=i.target_id"
                " LEFT JOIN pt_client_task c ON c.id=i.client_task_id AND c.active_flag=1 AND c.missing_flag=0"
                f" WHERE normalise_code_key(t.code_key) IN ({marks})", keys):
            pending = state in {"queued", "rechecking", "acquiring", "submitting"}
            active = state == "submitted" and download in {"pending", "checking", "downloading"}
            for item in by_code[code]:
                if pending or active:
                    item["state"] = "downloading"
                elif item["state"] == "missing" and (state in {"acquisition_unknown", "submit_unknown", "pending_confirm"}
                                                     or (state == "submitted" and download)):
                    # 暂停、已完成待入库、提交未决都仍有任务，禁止直接重复选择。
                    item["state"] = "tracked"
        for code, aid in con.execute(
                f"SELECT normalise_code_key(a.code),a.id FROM asset a WHERE {scope}"
                f" AND normalise_code_key(a.code) IN ({marks})", (*params, *keys)):
            for item in by_code[code]:
                item.update(state="owned", asset_id=aid)


def q_filmography(contract, args):
    """先读本地身份，再按需分站拉一页。联网期间不占用账本连接，缓存中不保存易变的任务状态。"""
    try:
        entity = int(args.get("entity", ""))
        page = int(args.get("page", 1))
        if not 0 < entity < 2**63 or not 1 <= page <= 1000:
            raise ValueError
    except (ValueError, TypeError) as error:
        raise UserValueError("api.feeds.pageUnparsable") from error
    source = str(args.get("source") or "")
    root, params = web_catalog.catalog_root_predicate(contract)
    scope = ("a.medium='video' AND a.disposal IS NULL AND a.location<>'online' AND NOT EXISTS"
             " (SELECT 1 FROM pt_asset_visibility v WHERE v.asset_id=a.id) AND (" + root + ")")
    with contract.database.read_connection() as con:
        person = con.execute("SELECT canonical_name FROM entity WHERE kind='performer' AND id=?", (entity,)).fetchone()
        if not person:
            raise UserValueError("api.feeds.nameRequired")
        bound = _sources(con, entity, person[0])
        if not source and not args.get("match"):
            items = _local(con, entity, scope, params, web_catalog.catalog_formats(contract))
            _annotate(contract, con, items, scope, params)
            return {"items": items, "sources": [{"id": key} for key in bound]}
    if args.get("match") == "1":
        return _candidates(contract, entity, person[0], bound)
    if not _SOURCE.fullmatch(source) or (source not in bound and not _valid_proof(args.get("proof"), entity, source)):
        raise UserValueError("api.feeds.pageUnparsable")
    provider, number = source.split(":")
    load = _dmm if provider == "dmm" else _javdb
    try:
        result = contract.cached_lru(("filmography", source, page), lambda: load(contract, number, page),
                                     ttl=900, tables=("entity_external_ref",))
    except SourcePaused as error:
        # 冷却不进入成功页缓存。只给客户端返回可操作的等待时间，不回显站点响应或凭据。
        until = web_feeds._cooling_until(contract, entry_links.javdb_actor_page(number)
                                         if provider == "javdb" else feeds.dmm_actress_url(number))
        seconds = int(until.timestamp() - time.time()) + 1 if until else 60 * int(error.params.get("minutes", 1))
        return {"items": [], "retry_after_s": max(1, seconds)}
    except (OSError, SourceFailure, TransportError, UserFacingError) as error:
        raise UserValueError("api.feeds.pageUnparsable") from error
    items = [dict(row) for row in result["items"]]
    with contract.database.read_connection() as con:
        _annotate(contract, con, items, scope, params)
    return {**result, "items": items}
