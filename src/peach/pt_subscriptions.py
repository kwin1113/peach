"""订阅调度。站点访问与写事务分离，所有处理资格和水位都以账本为准。"""
from __future__ import annotations

import hashlib
import json
import random
from dataclasses import asdict
from datetime import UTC, date, datetime, timedelta
from zoneinfo import ZoneInfo

from .catalog_rules import jav_edition_badges, normalise_code_key
from .pt_decision import decide, identity, rank_key
from .pt_search import clean_release, save_observation
from .pt_site_requests import connection, observed_search, reserve_read, site_slot
from .pt_sites.base import SiteError, SiteProtocolDrift, SiteRelease, utc_now_text
from .pt_types import V1Error


def digest(value):
    """事件版本不含页号、拉取时间等每轮都会变化的字段。"""
    return hashlib.sha256(json.dumps(value, sort_keys=True).encode()).hexdigest()


def public_rule(rule):
    """确认快照与历史决策仅显示用户填写的约束。"""
    return {k:v for k,v in rule.items() if k not in ("library_id","binding","baseline")}


def codes(con, row):
    """人物只匹配已建立实体关联的作品，拒绝用演员名子串推断作品身份。"""
    rule = json.loads(row["rule_json"])
    if row["kind"] == "work":
        return {normalise_code_key(rule["object"]["code"])}
    return {normalise_code_key(r[0]) for r in con.execute(
        "SELECT d.code FROM feed_discovery d JOIN feed_discovery_entity e ON d.id=e.discovery_id "
        "WHERE e.entity_id=? AND d.ignored_at IS NULL UNION "
        "SELECT a.code FROM asset a JOIN asset_entity ae ON a.id=ae.asset_id WHERE ae.entity_id=? "
        "AND a.code IS NOT NULL AND a.medium='video' UNION "
        "SELECT f.code FROM feed_item f JOIN feed_source s ON s.id=f.source_id "
        "WHERE s.entity_id=? AND s.enabled=1 AND f.code IS NOT NULL AND NOT EXISTS("
        "SELECT 1 FROM feed_discovery d WHERE d.code=f.code AND d.ignored_at IS NOT NULL)",
        (row["entity_id"],)*3) if r[0]}


def inventory(con, rule, keys):
    """同库同版本按资产和活跃任务核对，挂载未确认时宁可等待，不用资料壳认定已拥有。"""
    from . import media_identity, settings_file
    from .downloads import RESUBMITTABLE_STATES
    if not keys:
        return {}
    goal = rule.get("edition_goal","default")
    params = (json.dumps(list(keys)),)
    result = {}
    for row in con.execute("SELECT code_key,target_state FROM pt_target WHERE library_id=? AND edition_goal=? "
                           "AND code_key IN (SELECT value FROM json_each(?))", (rule["library_id"],goal,*params)):
        flag = {"reserved":"busy","satisfied":"owned","ignored":"denied","review":"stale"}.get(row["target_state"])
        if flag:
            result[row["code_key"]] = {flag:True}
    for row in con.execute("SELECT normalise_code_key(code),state FROM download_task WHERE code IS NOT NULL "
                           "AND normalise_code_key(code) IN (SELECT value FROM json_each(?))",params):
        if row[1] not in RESUBMITTABLE_STATES:
            result.setdefault(row[0],{"busy":True})
    for row in con.execute("SELECT normalise_code_key(code),path,name FROM asset WHERE code IS NOT NULL "
                           "AND medium='video' AND disposal IS NULL AND normalise_code_key(code) "
                           "IN (SELECT value FROM json_each(?))",params):
        code,path,name = row
        if goal != "default" and goal not in jav_edition_badges(name,code):
            continue
        library = media_identity.ownership(settings_file.active(),path).get("library_id")
        if library == rule["library_id"]:
            result[code] = {"owned":True}
        elif not library:
            result.setdefault(code,{"stale":True})
    return result


def target(con, row, code, now):
    """手动入口与订阅共用作品唯一键，用户选择其他版次才生成独立目标。"""
    rule = json.loads(row["rule_json"])
    key = rule["library_id"], code, rule.get("edition_goal", "default")
    con.execute("INSERT INTO pt_target(library_id,code_key,edition_goal,target_state,entity_id,created_at,"
                "updated_at,want_item_id) VALUES(?,?,?,'waiting_match',?,?,?,(SELECT id FROM want_item "
                "WHERE code_key=?)) ON CONFLICT DO NOTHING",
                (*key, row["entity_id"], now, now,code))
    return con.execute("SELECT * FROM pt_target WHERE library_id=? AND code_key=? AND edition_goal=?", key).fetchone()


def record(con, row, key, observed, item, evidence, outcome, reason, now):
    """包括终态在内的同版本重放都复用原决策。调用方已独占短事务。"""
    evidence["rule"] = public_rule(json.loads(row["rule_json"]))
    args = row["id"], row["revision"], key
    if con.execute("SELECT 1 FROM pt_subscription_decision WHERE rule_id=? AND rule_revision=? "
                   "AND source_key=?", args).fetchone():
        return False
    con.execute("INSERT INTO pt_subscription_decision(rule_id,rule_revision,source_key,observation_id,"
                "target_id,evidence_json,outcome,reason_code,decided_at,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)",
                (*args, observed, item["id"] if item else None, json.dumps(evidence), outcome, reason, now, now))
    return True


def enqueue(con, row, src, item, known, now, baseline):
    """一条来源事件对应一个稳定身份，优惠、做种等有效信息变化后允许独立重算。"""
    item = clean_release(item)
    code = identity(item)
    observed = save_observation(con, src["id"], item)
    evidence = dict(connection_id=str(src["id"]), connection_revision=src["revision"],
                    code=code, release=asdict(item))
    key = digest([src["id"], src["revision"], code in known, {k: v for k, v in asdict(item).items()
                                              if k not in {"observed_at", "topping_level"}}])
    if not code or code not in known:
        return record(con, row, key, observed, None, evidence, "skipped", "NO_MATCH", now)
    work = target(con, row, code, now)
    if json.loads(row["rule_json"])["history"] == "new_only":
        if not baseline or (item.published_at and item.published_at <= baseline):
            return record(con, row, key, observed, work, evidence, "skipped", "BASELINE", now)
        if not item.published_at:
            return record(con, row, key, observed, work, evidence, "notify", "UNKNOWN_DATE", now)
    return record(con, row, key, observed, work, evidence, "pending", "PENDING", now)


class Subscriptions:
    """单实例调度服务，重建后先从已有规则和待处理日志恢复。"""

    def __init__(self, db, *, site, intents=None, actor_page=None, paused=lambda:False, clock=lambda: datetime.now(UTC)):
        """注入已注册的站点工厂和 UTC 时钟，测试与运行时使用同一条处理路径。"""
        self.db = db
        self.site = site
        self.paused = paused
        self.actor_page = actor_page
        self.intents = intents
        self.clock = clock

    def _collect(self, row, cid, cache, query=None):
        """每次读一页，事务中重新验证规则及来源版本，写完本页才推进游标。"""
        with self.db.read_connection() as con:
            src = connection(con, int(cid))
            known = {query} if query else codes(con, row)
        cursor = json.loads(row["cursor_json"] or "{}")
        state = cursor.setdefault(f"{cid}:{query}" if query else cid, {})
        rule = json.loads(row["rule_json"])
        if rule.get("binding") and rule["binding"]["sources"].get(cid) != src["revision"]:
            raise V1Error("CONFIG_SOURCE_UNVERIFIED", status_code=409)
        profile = json.loads(src["profile_json"])
        use = "search" if query else "latest"
        if state.get("due", "") > utc_now_text(self.clock()):
            return
        for _ in range(10):
            if self.paused():
                return
            number = state.get("page", 1)
            result = self._fetch(src, cid, query, number, state, profile, use, cache)
            if self.paused():
                return
            fingerprint = self._validate_page(result, number, state)
            now = utc_now_text(self.clock())
            with self.db.write_transaction(notify=False) as con:
                con.execute("BEGIN IMMEDIATE")
                connection(con, src["id"], src["revision"])
                if not con.execute("SELECT 1 FROM pt_subscription_rule WHERE id=? AND enabled=1 AND revision=?",
                                   (row["id"], row["revision"])).fetchone():
                    return
                complete = self._advance(con, row, src, result, known, query, now, state, number, fingerprint)
                if complete:
                    self._complete(con, row, cid, query, state, now)
                row["cursor_json"] = json.dumps(cursor)
                con.execute("UPDATE pt_subscription_rule SET cursor_json=? WHERE id=?", (row["cursor_json"], row["id"]))
            if complete:
                return

    def _fetch(self, src, cid, query, number, state, profile, use, cache):
        """授权站点取页，一轮多条订阅按版本共用同一请求。"""
        if use not in profile.get("uses", ["search"]) or (query and src["kind"] == "rss"):
            raise V1Error("ACTION_DENIED", status_code=403)
        key = (cid, src["revision"], number, query, state.get("offset"))
        if key not in cache:
            # 一次轮询按连接、账号授权修订取一次。分页快照分发给全部匹配规则。
            with site_slot(self.db, src):
                reserve_read(self.db, src, "search")
                adapter = self.site(src["id"], revision=src["revision"])
                options = {}
                categories = tuple(map(str,profile.get("categories", [])))
                if src["kind"] == "torznab":
                    options.update(offset=state.get("offset", 0))
                with observed_search(self.db, src):
                    if query or src["kind"] == "torznab":
                        cache[key] = adapter.search(query or "", page=number, categories=categories, **options)
                    elif categories and src["kind"] == "mteam":
                        cache[key] = adapter.search("", page=number, categories=categories, page_size=50,
                                                    sort={"sortField":"CREATED_DATE","sortDirection":"DESC"})
                    else:
                        if src["kind"] == "rss":
                            options.update(full_page=True)
                        cache[key] = adapter.latest(page=number, **options)
        return cache[key]

    @staticmethod
    def _validate_page(result, number, state):
        """拒绝缺项、错误页码和重复页，绝不跨过不完整的观测。"""
        if (result.raw_count != len(result.releases) or result.returned_page not in (number, None)
                or result.requested_page != number or (not result.complete and not result.raw_count)):
            raise SiteProtocolDrift("invalid page")
        fingerprint = digest([r.remote_id for r in result.releases])
        if number > 1 and fingerprint in state.get("pages", []):
            raise SiteProtocolDrift("repeated page")
        return fingerprint

    @staticmethod
    def _advance(con, row, src, result, known, query, now, state, number, fingerprint):
        """同一事务写入整页条目并更新这一轮的指纹、位置和水位。"""
        # 匹配包含置顶项，水位和短路条件只取非置顶的完整页。
        fresh = False
        dates = []
        for release in result.releases:
            added = enqueue(con, row, src, release, known, now, state.get("baseline"))
            if not release.topping_level:
                dates.append(release.published_at or "")
                fresh |= added
        prior = state.get("watermark") or ""
        state["high"] = max([state.get("high") or prior, *dates])
        crossed = bool(not query and number > 1 and prior and dates and min(dates) and max(dates) < prior and not fresh)
        complete = result.complete or crossed
        state.pop("reason",None)
        state.update(page=1 if complete else number+1, complete=complete, fingerprint=fingerprint)
        state.setdefault("pages", []).append(fingerprint)
        if result.next_offset is not None:
            state["offset"] = 0 if complete else result.next_offset
        if query and any(identity(r) == query for r in result.releases):
            state["hit"] = True
        return complete

    def _complete(self, con, row, cid, query, state, now):
        """只有采集完成的查询才更新退避时间。"""
        state["watermark"] = state.pop("high")
        state.setdefault("baseline", now)
        state.pop("pages")
        delay = timedelta(minutes=30, seconds=random.randint(0, 120))
        if query:
            # 仅完成有效查询后才推进未命中计数，授权或限流失败停留原页。
            hit = state.pop("hit", False)
            misses = 0 if hit else state.get("misses", 0)
            delay = timedelta(hours=(6,24,72,168)[min(3,misses)])
            state["misses"] = 0 if hit else misses+1
            if not hit:
                work = target(con,row,query,now)
                record(con,row,digest([cid,query,now]),None,work,
                       {"connection_id":cid,"code":query},"wait","NO_RELEASE",now)
                con.execute("UPDATE pt_target SET target_state='waiting_match',updated_at=? "
                            "WHERE id=? AND target_state='searching'", (now,work["id"]))
        state["due"] = utc_now_text(self.clock()+delay)

    def _settle(self, entry, outcome, reason, intent=None):
        """消费条件只匹配待处理行，不覆盖用户已暂停的决定。"""
        with self.db.write_transaction(notify=False) as con:
            changed = con.execute("UPDATE pt_subscription_decision SET outcome=?,reason_code=?,decided_at=?,intent_id=? "
                        "WHERE id=? AND outcome='pending'", (outcome, reason, utc_now_text(self.clock()),
                                                            intent, entry["id"]))
            if changed.rowcount and outcome == "review":
                con.execute("UPDATE pt_target SET target_state='review',revision=revision+1,updated_at=? "
                            "WHERE id=? AND target_state IN ('searching','waiting_match','waiting_release')",
                            (utc_now_text(self.clock()),entry["target_id"]))

    def _submit(self, entry, rule, ev):
        """用持久业务身份调用 P05。来源链接不进入证据、参数或幂等键。"""
        key = digest(["subscription",entry["rule_id"],entry["rule_revision"],entry["source_key"]])
        candidate = dict(observation_id=entry["observation_id"], target_id=entry["target_id"],
                         library_id=rule["library_id"], connection_id=int(ev["connection_id"]),
                         connection_revision=ev["connection_revision"], remote_id=ev["release"]["remote_id"],
                         rule=rule, rule_id=entry["rule_id"], rule_revision=entry["rule_revision"],
                         code=ev["code"], decision_id=entry["id"])
        try:
            self.intents.create_intent(candidate_id=key, candidate_lookup=lambda *a, **k: candidate,
                                       idempotency_key=key, target_id=entry["target_id"],
                                       downloader_id=rule["downloader_id"], mapping_id=rule["mapping_id"],
                                       strategy=rule["strategy"])
        except V1Error as err:
            if err.reason == "TARGET_BUSY":
                with self.db.read_connection() as con:
                    shared = con.execute("SELECT id FROM pt_download_intent WHERE target_id=? AND observation_id=? "
                                         "AND submission_state NOT IN ('rejected','cancelled','pending_confirm') "
                                         "ORDER BY id DESC LIMIT 1",
                                         (entry["target_id"],entry["observation_id"])).fetchone()
                if shared:
                    self._settle(entry, "shared", "SHARED", shared["id"])
                    return
            self._settle(entry, "wait", err.reason)

    def _dispatch(self):
        """先按到期时间和 ID 取至多二十个目标，再对每个目标的候选排序。"""
        with self.db.read_connection() as con:
            # 跳过未收齐的自动组，不能让来源失败后排序退化为仅从成功站点盲选。
            pending = con.execute("""
                WITH queue AS (
                    SELECT d.*,r.rule_json,r.mode,
                        r.mode='auto' AND NOT coalesce(json_extract(r.rule_json,'$.allow_partial'),0)
                        AND EXISTS(SELECT 1 FROM json_each(r.cursor_json)
                                   WHERE json_extract(value,'$.complete')=0
                                   AND (instr(key,':')=0 OR substr(key,instr(key,':')+1)
                                        = json_extract(d.evidence_json,'$.code'))) AS incomplete
                    FROM pt_subscription_decision d JOIN pt_subscription_rule r
                    ON r.id=d.rule_id AND r.revision=d.rule_revision
                    WHERE r.enabled=1 AND d.outcome='pending'
                )
                SELECT * FROM queue WHERE target_id IN (
                    SELECT target_id FROM queue GROUP BY target_id HAVING max(incomplete)=0
                    ORDER BY min(decided_at),min(id) LIMIT 20
                ) ORDER BY decided_at,id""").fetchall()
        inventory_by_rule = {}
        with self.db.read_connection() as con:
            for rid in {r["rule_id"] for r in pending}:
                own = [r for r in pending if r["rule_id"] == rid]
                inventory_by_rule[rid] = inventory(con, json.loads(own[0]["rule_json"]),
                                                  {json.loads(r["evidence_json"])["code"] for r in own})
        groups = {}
        common = {}
        for entry in pending:
            data = json.loads(entry["evidence_json"])
            release = SiteRelease(**data["release"])
            rule = json.loads(entry["rule_json"])
            if entry["mode"] == "auto":
                common.setdefault(entry["target_id"], {}).setdefault(entry["rule_id"], set())
            verdict = decide(release, rule, code=data["code"], now=self.clock(),
                             inventory=inventory_by_rule[entry["rule_id"]].get(data["code"]),
                             transport="magnet" if release.magnet_only else "torrent")
            if verdict.outcome != "eligible":
                self._settle(entry, verdict.outcome, verdict.reasons[0])
                continue
            if entry["mode"] == "auto":
                common[entry["target_id"]][entry["rule_id"]].add(entry["observation_id"])
            group = groups.setdefault((entry["target_id"],entry["rule_id"]), [])
            group.append((rank_key(release, rule, site_id=data["connection_id"]), entry, rule, data))
        choices = {}
        for (tid, rid), group in groups.items():
            allowed = None
            if rid in common.get(tid, {}):
                # 所有自动规则必须对同一获准发布达成一致，各自保存引用，只有发起方付费。
                allowed = set.intersection(*common[tid].values())
                if not allowed:
                    for _, entry, *_rest in group:
                        self._settle(entry, "review", "RULE_CONFLICT")
                    continue
            group.sort(key=lambda r: ((r[1]["observation_id"] != choices[tid] if tid in choices
                                       else r[1]["observation_id"] not in allowed) if allowed else False, r[0]))
            if allowed:
                choices[tid] = group[0][1]["observation_id"]
            _, entry, rule, data = group[0]
            if entry["mode"] == "notify":
                self._settle(entry, "notify", "MATCHED")
            elif self.intents:
                self._submit(entry, rule, data)
            for _, lower, *_rest in group[1:]:
                self._settle(lower, "skipped", "LOWER_RANK")
        return bool(pending)

    def _due(self, row):
        """只查本库待找作品，按持久游标和业务 ID 选最早到期的二十个。"""
        rule = json.loads(row["rule_json"])
        sources = rule["search_connections"]
        if not sources:
            return []
        now = utc_now_text(self.clock())
        cursor = json.loads(row["cursor_json"] or "{}")
        jobs = []
        with self.db.write_transaction(notify=False) as con:
            con.execute("BEGIN IMMEDIATE")
            if not con.execute("SELECT 1 FROM pt_subscription_rule WHERE id=? AND enabled=1 AND revision=?",
                               (row["id"],row["revision"])).fetchone():
                return []
            keys = codes(con,row)
            unavailable = inventory(con,rule,keys)
            today = self.clock().astimezone(ZoneInfo(rule.get("timezone","Asia/Shanghai"))).date()
            dates = dict(con.execute("SELECT normalise_code_key(code),release_date FROM feed_discovery "
                                     "WHERE release_date IS NOT NULL UNION ALL "
                                     "SELECT code_key,release_date FROM want_item WHERE release_date IS NOT NULL"))
            for code in sorted(keys):
                if not code or code in unavailable:
                    continue
                item = target(con,row,code,now)
                if item["target_state"] not in ("searching","waiting_match","waiting_release"):
                    continue
                try:
                    release = date.fromisoformat(dates.get(code,"")[:10])
                except ValueError:
                    release = None
                if release and release > today:
                    con.execute("UPDATE pt_target SET target_state='waiting_release',updated_at=? WHERE id=? "
                                "AND target_state!='waiting_release'", (now,item["id"]))
                    record(con,row,digest([code,"release",release.isoformat()]),None,item,{"code":code},
                           "wait","WAITING_RELEASE",now)
                    continue
                due = [(cursor.get(f"{cid}:{code}",{}).get("due",""),cid) for cid in sources]
                available = [cid for when,cid in due if when <= now]
                if available:
                    jobs.append((min(due)[0],item["id"],code,available))
            jobs = sorted(jobs)[:20]
            con.executemany("UPDATE pt_target SET target_state='searching',updated_at=? WHERE id=?",
                            [(now,item) for _,item,_,_ in jobs])
        return jobs

    def tick(self):
        """站点分页采集独立于处理上限，不因后继限量放弃本轮剩余页。"""
        if self.paused():
            return
        with self.db.read_connection() as con:
            rows = [dict(r) for r in con.execute("SELECT * FROM pt_subscription_rule WHERE enabled=1")]
        drained = self._dispatch()
        cache = {}
        for row in rows:
            # 已消费一批时仅继续未完成的页面，新到期的轮次留给下一跳。
            if drained and not any(v.get("complete") is False
                                   for v in json.loads(row["cursor_json"] or "{}").values()):
                continue
            if self.paused():
                return
            rule = json.loads(row["rule_json"])
            if row["kind"] == "performer" and rule["history"] == "missing" and self.actor_page:
                from .pt_subscription_catalog import collect
                collect(self.db,row,self.actor_page,cache,self.clock,self.paused)
            jobs = [(cid,None) for cid in rule["latest_connections"]]
            jobs.extend((cid,code) for _,_,code,cids in self._due(row) for cid in cids)
            for cid,query in jobs:
                try:
                    self._collect(row, cid, cache, query)
                except (SiteError, V1Error) as exc:
                    # 仅登记脱敏错误，不推进本页和未命中次数。禁用或限流后由站点层约束重试。
                    cursor = json.loads(row["cursor_json"] or "{}")
                    state = cursor.setdefault(f"{cid}:{query}" if query else cid,{})
                    state.update(complete=False,reason=exc.reason if isinstance(exc,V1Error) else exc.v1_reason)
                    row["cursor_json"] = json.dumps(cursor)
                    with self.db.write_transaction(notify=False) as con:
                        con.execute("UPDATE pt_subscription_rule SET cursor_json=? WHERE id=? AND revision=?",
                                    (row["cursor_json"],row["id"],row["revision"]))
        if not drained and not self.paused():
            self._dispatch()
