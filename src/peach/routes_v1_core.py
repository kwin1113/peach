"""PT 工作台入口。查询意图和回执直接读取账本，可在只读副本独立恢复。"""
from __future__ import annotations

import json
from typing import Literal

from fastapi import APIRouter, Depends, Query, Request
from pydantic import Field

from . import media_identity, media_libraries, pt_receipts, pt_submission, settings_file
from .pt_types import Filters, Name, StrictBody, V1Error
from .web_v1_common import paginate, require_v1_config, require_v1_read, require_v1_write, v1_request_id

router = APIRouter(prefix="/api/v1")
_READ = [Depends(require_v1_read)]
_WRITE = [Depends(require_v1_write)]


class Key(StrictBody):
    """键值校验和重放语义由统一回执模块负责。"""

    idempotency_key: Name


class Search(Key):
    """只接收逻辑来源及媒体库标识。"""

    library_id: Name
    query: Name
    query_type: Literal["code", "text"]
    scope: Literal["pt", "magnet", "all"]
    connection_ids: list[Name] | None = None
    categories: list[Name] | None = None
    filters: Filters | None = None


class SearchPage(Key):
    """首屏失败可用空游标重试。"""

    connection_id: Name
    source_cursor: str | None


class Replacement(StrictBody):
    """必须持有原任务的保留文件预览票据，不能指定哈希或任意删除参数。"""

    task_id: int = Field(gt=0, le=2**63 - 1)
    expected_revision: int = Field(gt=0, le=2**63 - 1)
    confirmation_id: Name


class Intent(Key):
    """取种凭据与下载链接均不经浏览器。"""

    replacement: Replacement | None = None
    candidate_id: Name
    target_id: Name
    downloader_id: Name
    mapping_id: Name | None = None
    strategy: Literal["index_in_place", "hardlink"]
    start_mode: Literal["hold", "after_verify"] = "after_verify"


class Action(Key):
    """修订锁阻断旧页面的重复操作。"""

    action: Literal["confirm", "retry_acquire", "cancel", "reconcile"]
    expected_revision: int = Field(ge=1)


def _runtime(request):
    """运行时不可用时禁止绕过后台就绪屏障。"""
    runtime = getattr(request.app.state, "pt", None)
    if runtime is None:
        raise V1Error("DEPENDENCY_OFFLINE", status_code=503)
    return runtime


def _reply(request, data):
    """命令重放保留原受理编号，新查询附本次请求编号。"""
    return {"request_id": v1_request_id(request), **data}


def _option(row):
    """选择器只提供标签和逻辑标识，不暴露端点或授权。"""
    return dict(id=str(row["id"]), label=row["label"] or row["name"], enabled=bool(row["enabled"]))


@router.get("/status", dependencies=_READ)
def status(request: Request):
    """能力按请求来源重新计算，界面可隐藏操作，所有写端点仍独立鉴权。"""
    state = request.app.state
    writable = not getattr(getattr(state, "sync", None), "read_only", False)
    try:
        require_v1_config(request)
        configurable = writable
    except V1Error:
        configurable = False
    config = settings_file.active()
    roots = media_identity.catalog(config)[1]
    libraries = [dict(id=r["id"], label=r["name"]) for r in media_libraries.libraries(config)]
    with state.database.read_connection() as con:
        connections = [_option(r) for r in con.execute(
            "SELECT id,label,name,enabled,profile_json FROM pt_site_connection WHERE kind!='rss' ORDER BY id")
            if "search" in json.loads(r["profile_json"]).get("uses", ["search"])]
        # 追新、查找、自动提交分别授权，旧搜索选择器继续只显示可搜索连接。
        subscriptions = [dict(**_option(r), kind=r["kind"],
                              uses=json.loads(r["profile_json"]).get("uses", ["search"]))
                         for r in con.execute("SELECT * FROM pt_site_connection ORDER BY id")]
        clients = {}
        monitor = getattr(state, "mount_reachability", None)
        # 同一根可能存在多代映射。复用投递端的选择器，界面不得提供失效的目标。
        mounts = [dict(id=r.root_id, library_id=r.library_id,
                       state=monitor.freeze_state(r.path)["state"] if r.path else "unmapped")
                  for r in getattr(monitor, "roots", ())]
        frozen = {m["id"] for m in mounts if m["state"] != "online"}
        for client in con.execute("SELECT id,label,name,enabled,driver,generation,capabilities_json FROM pt_downloader ORDER BY id"):
            item = clients[client["id"]] = dict(**_option(client), driver=client["driver"],
                                                 generation=client["generation"], mappings=[])
            if json.loads(client["capabilities_json"] or "{}").get("auth_failed"):
                item["enabled"] = False
            if not item["enabled"]:
                continue
            for row in pt_submission.active_mappings(con, client["id"]):
                if row["source_root_id"] in frozen or (row["mode"] != "index_in_place" and row["library_root_id"] in frozen):
                    continue
                if root := roots.get(row["library_root_id"]):
                    item["mappings"].append(dict(id=str(row["id"]), label=row["source_root_id"], mode=row["mode"],
                                                 auto_hardlink=pt_submission.auto_hardlink(row),
                                                 library_id=root["library_id"]))
    # 仅展示通过探测且对应挂载在线的整理策略，执行时再核验真实文件。
    organizable = writable and any(m["mode"] in {"copy", "hardlink"} for c in clients.values()
                                  for m in c["mappings"])
    return _reply(request, dict(readable=True, writable=writable, configurable=configurable,
                                downloadable=writable and bool(getattr(state, "pt", None))
                                and any(c["enabled"] and c["mappings"] for c in clients.values()),
                                organizable=organizable, mounts=mounts, libraries=libraries, connections=connections,
                                subscription_connections=subscriptions, downloaders=list(clients.values())))


@router.post("/search", dependencies=_WRITE, status_code=202)
def start(request: Request, body: Search):
    """校验本机库后按来源异步查找。"""
    if body.library_id not in {r["id"] for r in media_libraries.libraries(settings_file.active())}:
        raise V1Error("NOT_FOUND", status_code=404)
    return _reply(request, _runtime(request).search.start(**body.model_dump(exclude_none=True)))


@router.get("/search/{search_id}", dependencies=_READ)
def results(request: Request, search_id: str, cursor: str | None = None, limit: int = Query(30, ge=1, le=100)):
    """来源变更会使旧搜索游标失效。"""
    return _reply(request, _runtime(request).search.get(search_id, cursor=cursor, limit=limit))


@router.post("/search/{search_id}/pages", dependencies=_WRITE, status_code=202)
def next_page(request: Request, search_id: str, body: SearchPage):
    """仅补拉所选来源。"""
    return _reply(request, _runtime(request).search.page(search_id, **body.model_dump()))


@router.post("/intents", dependencies=_WRITE, status_code=202)
def create(request: Request, body: Intent):
    """先查回执再取候选，即使原搜索过期也可安全重放。"""
    runtime = _runtime(request)
    params = body.model_dump(exclude={"replacement"})
    if not body.replacement:
        return runtime.intents.create_intent(candidate_lookup=runtime.search.candidate, **params)
    from .routes_v1_tasks import accept_replacement
    return accept_replacement(request, runtime, body.replacement, params)


@router.post("/intents/lookup", dependencies=_READ)
def lookup(request: Request, body: Key):
    """只查询当前主体的原始受理结果，不产生新命令。"""
    key = pt_receipts.validate_idempotency_key(body.idempotency_key)
    with request.app.state.database.read_connection() as con:
        row = pt_receipts.find(con, "owner", "create_intent", key)
    if not row:
        raise V1Error("NOT_FOUND", status_code=404)
    return _reply(request, json.loads(row["response_json"]))


def _intents(request, *, intent_id=None, pending=False):
    """按目标库筛选，未绑定的在途意图单独置顶，永不回传内部清单或预算。"""
    sql = "SELECT i.*,t.library_id,t.code_key FROM pt_download_intent i JOIN pt_target t ON t.id=i.target_id WHERE 1"
    args = []
    if intent_id is not None:
        sql += " AND i.id=?"
        args.append(intent_id)
    else:
        for name in ("library_id", "downloader_id", "target_id", "submission_state"):
            if name in request.query_params:
                sql += " AND " + ("t." if name == "library_id" else "i.") + name + "=?"
                args.append(request.query_params[name])
    if pending:
        sql += " AND i.client_task_id IS NULL AND i.submission_state NOT IN ('cancelled','rejected','submitted')"
    output = []
    with request.app.state.database.read_connection() as con:
        for row in con.execute(sql + " ORDER BY i.updated_at DESC,i.id DESC", args):
            state = row["submission_state"]
            actions = [] if state in {"submitted", "cancelled", "rejected"} else ["cancel"]
            if state == "pending_confirm":
                actions.append("confirm")
            if state in {"blocked", "acquisition_unknown"} and not row["submit_attempt_id"]:
                actions.append("retry_acquire")
            if state in {"blocked", "submit_unknown"} and row["submit_attempt_id"]:
                actions.append("reconcile")
            output.append(dict(pt_submission.view(row), request_id=v1_request_id(request),
                               allowed_actions=actions, target_id=str(row["target_id"]),
                               downloader_id=str(row["downloader_id"]), library_id=row["library_id"],
                               code_key=row["code_key"]))
    return output


@router.get("/intents", dependencies=_READ)
def intents(request: Request):
    """按更新时刻倒序返回同一快照。"""
    return paginate(request, _intents(request), scope="intents")


@router.get("/intents/{intent_id}", dependencies=_READ)
def detail(request: Request, intent_id: str):
    """单个意图详情与列表遵循同一裁剪规则。"""
    rows = _intents(request, intent_id=intent_id)
    if not rows:
        raise V1Error("NOT_FOUND", status_code=404)
    return rows[0]


@router.post("/intents/{intent_id}/actions", dependencies=_WRITE, status_code=202)
def action(request: Request, intent_id: str, body: Action):
    """实际状态在事务机按修订复核。"""
    return _runtime(request).intents.action(intent_id, **body.model_dump())


@router.get("/activity-downloads", dependencies=_READ)
def activity(request: Request):
    """已迁入任务不再展示历史行，未绑定的意图不计入已下载任务。"""
    from .web_v1_tasks import list_tasks

    tasks = list_tasks(request, paginate_result=False)
    if request.query_params.get("view") == "queue":
        # 下载页每次只取一份同步快照，避免每个游标都扫描全表。详情页单独读取 Tracker。
        from .pt_sites.base import utc_now_text

        if "limit" in request.query_params or "cursor" in request.query_params:
            raise V1Error("INVALID_INPUT", status_code=422)
        fields = ("id", "revision", "title", "library_id", "downloader_id", "replacement", "switch_state", "pending_action", "rotation", "removed", "downloader_label", "mapping_id", "mapping_mode",
                  "ownership", "observed_at", "stale", "syncing", "download_state", "seeding_state",
                  "progress", "size_bytes", "download_bps", "eta_seconds", "hidden", "organization_state",
                  "playable", "metadata_state", "asset_ids", "allowed_actions")
        items = [{key: task[key] for key in fields} for task in tasks]
        stamp = utc_now_text()
        return _reply(request, dict(as_of=stamp, pending_intents=_intents(request, pending=True),
                                    client_tasks=dict(items=items, next_cursor=None, as_of=stamp)))
    page = paginate(request, tasks, scope="activity")
    legacy = []
    if not {"library_id", "downloader_id", "download_state", "seeding_state"}.intersection(request.query_params):
        with request.app.state.database.read_connection() as con:
            legacy = [dict(r) for r in con.execute(
                "SELECT CAST(id AS TEXT) id,provider,code,state,progress,updated_at FROM download_task d "
                "WHERE NOT EXISTS(SELECT 1 FROM pt_client_task WHERE legacy_download_task_id=d.id) "
                "AND NOT EXISTS(SELECT 1 FROM pt_download_intent WHERE legacy_download_task_id=d.id) "
                "ORDER BY updated_at DESC,d.id DESC")]
    return _reply(request, dict(as_of=page["as_of"], pending_intents=_intents(request, pending=True),
                                client_tasks=page, legacy_tasks=legacy))
