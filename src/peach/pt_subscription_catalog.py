"""既有演员发现源与订阅之间的桥接。历史补查只用已登记、仍启用的实体来源。"""
import hashlib
import json
import re
from datetime import timedelta
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from . import feeds, javdb
from .content_words import JAVDB_WORK_COUNT
from .pt_sites.base import utc_now_text


def _address(source, page):
    """只在当前来源上替换内部页码参数，拒绝页面重定向到其他地址。"""
    if page == 1:
        return source["url"]
    parts = urlsplit(source["url"])
    query = [(k,v) for k,v in parse_qsl(parts.query, keep_blank_values=True) if k != "page"]
    return urlunsplit(parts._replace(query=urlencode([*query,("page",page)])))


def _page(source, state, reader, cache):
    """缺失总数时保留已见的合规条目，但不能宣称收齐。"""
    page = state.get("page",1)
    key = ("catalog",source["id"],page)
    if key not in cache:
        url = _address(source,page)
        body = reader(url)
        html = body.decode("utf-8","replace")
        if javdb.login_page(html):
            raise ValueError("login required")
        parsed = feeds.parse(source["kind"],body,url)
        if parsed is None:
            raise ValueError("invalid actor page")
        count = re.search(JAVDB_WORK_COUNT, html)
        total = int(count.group(1)) if count else None
        cache[key] = parsed,total
    parsed,total = cache[key]
    if page > 1 and total != state.get("total", total):
        # 作品增删会移动页边界，保留已落账的发现；清空旧页码和覆盖计数后按原间隔重扫。
        # 网络失败、重复页和登录页都没有总数变更证据，仍按原断点续查。
        if total is not None:
            state.clear()
        raise ValueError("changed total")
    ids = {hashlib.sha256(x.item_key.encode()).hexdigest() for x in parsed.entries}
    prior = set(state.get("seen", []))
    if not ids - prior and total:
        raise ValueError("repeated page")
    return parsed,total,sorted(prior|ids)


def collect(db, row, reader, cache, clock, paused):
    """按规则保存演员页断点。每页沿用旧发现链路落库，与续查页码同一事务。"""
    with db.read_connection() as con:
        sources = con.execute("SELECT * FROM feed_source WHERE entity_id=? AND enabled=1 AND kind=? ORDER BY id",
                              (row["entity_id"],feeds.KIND_JAVDB_ACTOR)).fetchall()
    cursor = json.loads(row["cursor_json"] or "{}")
    for source in sources:
        state = cursor.setdefault(f"actor:{source['id']}", {})
        if state.get("complete") or state.get("due","") > utc_now_text(clock()):
            continue
        for _ in range(10):
            if paused():
                return
            try:
                parsed,total,seen = _page(source,state,reader,cache)
            except Exception:
                # 请求失败只记录稳定原因，保留原页。登录页、重复页、限流都不产生空页。
                parsed = None
                state.update(reason="SOURCE_INCOMPLETE",complete=False,
                             due=utc_now_text(clock()+timedelta(minutes=source["interval_minutes"])))
            if paused():
                return
            with db.write_transaction(notify=False) as con:
                con.execute("BEGIN IMMEDIATE")
                if not con.execute("SELECT 1 FROM pt_subscription_rule r JOIN feed_source s ON r.entity_id=s.entity_id "
                                   "WHERE r.id=? AND r.revision=? AND r.enabled=1 AND s.id=? AND s.enabled=1 AND s.url=?",
                                   (row["id"],row["revision"],source["id"],source["url"])).fetchone():
                    return
                if parsed is not None:
                    feeds.poll(con,source,parsed)
                    state.update(page=state.get("page",1)+1, total=total, complete=(len(seen)==total), seen=seen)
                    state.pop("reason",None)
                    state.pop("due",None)
                    if state["complete"]:
                        state.pop("seen")
                    elif not total:
                        state.update(reason="COVERAGE_UNKNOWN",page=1,
                                     due=utc_now_text(clock()+timedelta(minutes=source["interval_minutes"])))
                row["cursor_json"] = json.dumps(cursor)
                con.execute("UPDATE pt_subscription_rule SET cursor_json=? WHERE id=?",(row["cursor_json"],row["id"]))
            if not parsed or not total or state["complete"]:
                break
