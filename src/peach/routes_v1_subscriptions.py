"""订阅管理。与搜索和任务路由平铺挂载，写入均走统一写权限。"""
import json
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, Request
from pydantic import Field

from . import media_libraries, pt_receipts, settings_file
from .pt_sites.base import utc_now_text
from . import pt_subscription_rules as rules
from .pt_types import Name, OperationState, StrictBody, V1Error
from .web_v1_common import expect_revision, paginate, require_v1_read, require_v1_write, v1_request_id

router = APIRouter(prefix="/api/v1/subscriptions")
_WRITE = [Depends(require_v1_write)]


class Preview(StrictBody):
    """限制历史样本窗口，禁止调用方直接提交观测或站点地址。"""

    library_id: Name
    sample_window: Annotated[str, Field(pattern=r"^([1-9]|[1-8][0-9]|90)d$")] = "7d"
    rule: rules.Rule


def library(key):
    """只读写当前实例声明的库。"""
    if key not in {r["id"] for r in media_libraries.libraries(settings_file.active())}:
        raise V1Error("NOT_FOUND", status_code=404)
    return key


@router.post("/preview", dependencies=_WRITE)
def preview(request: Request, body: Preview):
    """用户确认前只读本地样本。"""
    result = rules.preview(request.app.state.database, library(body.library_id), rules.validate(body.rule),
                           body.sample_window)
    return dict(request_id=v1_request_id(request), **result)


_READ = [Depends(require_v1_read)]
_CREATE = "create_subscription"


class Create(StrictBody):
    """显式选择 auto 才允许以预览中的约束执行。"""

    preview_id: Name
    rule_digest: Name
    mode: Literal["notify", "auto"] = "notify"
    idempotency_key: Name


class Update(StrictBody):
    """暂停只需修订，改范围必须重新试算。"""

    expected_revision: rules.Positive
    enabled: bool | None = None
    preview_id: Name | None = None
    mode: Literal["notify", "auto"] | None = None


@router.post("", dependencies=_WRITE, status_code=201)
def create(request: Request, body: Create):
    """回执与规则同事务，重启后无需原内存预览也能重放。"""
    db = request.app.state.database
    key = pt_receipts.validate_idempotency_key(body.idempotency_key)
    digest = pt_receipts.request_digest(_CREATE, dict(rule_digest=body.rule_digest, mode=body.mode))
    with db.write_transaction(notify=False) as con:
        con.execute("BEGIN IMMEDIATE")
        old = pt_receipts.find(con, "owner", _CREATE, key)
        if old:
            if old["request_digest"] != digest:
                raise V1Error("KEY_REUSED", status_code=409)
            result = json.loads(old["response_json"])
            library(result["library_id"])
            return result
        rule, checksum = rules.draft(db, con, body.preview_id, body.mode, body.rule_digest)
        library(rule["library_id"])
        stamp = utc_now_text()
        obj = rule["object"]
        rid = con.execute("INSERT INTO pt_subscription_rule(connection_id,entity_id,kind,rule_json,mode,"
                          "preview_digest,previewed_at,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)",
                          (next(iter(rule["binding"]["sources"])), obj.get("id"), obj["type"], json.dumps(rule),
                           body.mode, checksum, stamp, stamp, stamp)).lastrowid
        result = dict(request_id=v1_request_id(request), **rules.view(con, rules.lookup(con, rid)))
        saved = pt_receipts.accept(con, actor="owner", operation=_CREATE, idempotency_key=key,
                                   digest=digest, response=result, now=stamp)
        pt_receipts.finalize(con, saved["id"], state=OperationState.SUCCEEDED, now=stamp)
        return result


@router.get("", dependencies=_READ)
def listing(request: Request, library_id: str, enabled: bool | None = None):
    """列表仅限指定库，沿用公共游标契约。"""
    with request.app.state.database.read_connection() as con:
        items = [rules.view(con, r) for r in con.execute(
            "SELECT * FROM pt_subscription_rule WHERE json_extract(rule_json,'$.library_id')=? "
            "AND (? IS NULL OR enabled=?) ORDER BY updated_at DESC,id DESC", (library(library_id), enabled, enabled))]
    return paginate(request, items, scope="subscriptions")


def _one(con, rid):
    """统一复核库归属，避免从已移除库获取历史数据。"""
    row = rules.lookup(con, rid)
    library(json.loads(row["rule_json"]).get("library_id"))
    return row


@router.get("/{id}", dependencies=_READ)
def detail(request: Request, id: rules.Id):
    """规则版本、覆盖范围与调度状态。"""
    with request.app.state.database.read_connection() as con:
        return dict(request_id=v1_request_id(request), **rules.view(con, _one(con, id)))


@router.get("/{id}/decisions", dependencies=_READ)
def decisions(request: Request, id: rules.Id):
    """决策按时间和业务 ID 倒序，翻页期间固定快照。"""
    with request.app.state.database.read_connection() as con:
        _one(con, id)
        events = [rules.event(r) for r in con.execute("SELECT * FROM pt_subscription_decision WHERE rule_id=? "
                                                      "ORDER BY decided_at DESC,id DESC", (id,))]
    return paginate(request, events, scope="subscription:" + id)


@router.patch("/{id}", dependencies=_WRITE)
def update(request: Request, id: rules.Id, body: Update):
    """更新规则、停止旧版本派发在同一事务。已下发的远端任务不做删除操作。"""
    db = request.app.state.database
    with db.write_transaction(notify=False) as con:
        con.execute("BEGIN IMMEDIATE")
        old = _one(con, id)
        expect_revision(body.expected_revision, old["revision"])
        rule = json.loads(old["rule_json"])
        mode = body.mode or old["mode"]
        enabled = body.enabled if body.enabled is not None else bool(old["enabled"])
        now = utc_now_text()
        checksum, previewed = old["preview_digest"], old["previewed_at"]
        if body.preview_id:
            revised, checksum = rules.draft(db, con, body.preview_id, mode)
            if revised["library_id"] != rule["library_id"]:
                rules.invalid()
            rule, previewed = revised, now
        elif mode == "auto" and (old["mode"] != "auto" or (enabled and not checksum)):
            raise V1Error("CONFIG_SOURCE_UNVERIFIED", status_code=409)
        elif enabled:
            rules.verify(con, rule, mode)
        if not body.preview_id and body.enabled is None and not body.mode:
            rules.invalid()
        obj = rule["object"]
        con.execute("UPDATE pt_subscription_rule SET revision=revision+1,enabled=?,mode=?,updated_at=?,"
                    "connection_id=?,kind=?,entity_id=?,rule_json=?,preview_digest=?,previewed_at=?,cursor_json=NULL "
                    "WHERE id=?", (enabled,mode,now,next(iter(rule["binding"]["sources"])),obj["type"],obj.get("id"),
                                    json.dumps(rule),checksum,previewed,id))
        con.execute("UPDATE pt_subscription_decision SET outcome='cancelled',reason_code='REVISION_CONFLICT',"
                    "decided_at=? WHERE rule_id=? AND outcome='pending'", (now,id))
        return dict(request_id=v1_request_id(request), **rules.view(con, rules.lookup(con, id)))
