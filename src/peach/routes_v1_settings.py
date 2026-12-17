"""P07 配置路由，所有读写和探测都必须经过 C 级授权。"""
from __future__ import annotations

import threading
from typing import Annotated, Literal

from pydantic import Field

from fastapi import APIRouter, Depends, Request, Response

from . import pt_mapping_admin, web_v1_common
from .pt_types import Name, StrictBody
from .pt_settings import CLIENT, SITE, Settings

_LOCK = threading.Lock()


def _service(request: Request, response: Response) -> Settings:
    """每个应用共享独立探测票据，私有设置不参与浏览器或反代缓存。"""
    response.headers["Cache-Control"] = "no-store"
    with _LOCK:
        if not hasattr(request.app.state, "pt_settings"):
            request.app.state.pt_settings = Settings(request.app.state)
        return request.app.state.pt_settings


router = APIRouter(prefix="/api/v1", dependencies=[Depends(web_v1_common.require_v1_config)])


def _reply(request, result):
    """统一成功响应，列表和单对象均带当前请求编号。"""
    return dict(result, request_id=web_v1_common.v1_request_id(request))


def _list(request, items, scope):
    """游标、快照与权限边界统一由公共分页器处理。"""
    return _reply(request, web_v1_common.paginate(request, items, scope=scope))


@router.get("/connections")
def connections(request: Request, site_id: str | None = None, service: Settings = Depends(_service)):
    """按站点筛选可管理连接，不返回授权地址。"""
    return _list(request, service.rows(SITE, site_id), f"connections:{site_id}")


@router.post("/connections/probe")
def probe_connection(request: Request, payload: dict, service: Settings = Depends(_service)):
    """仅测试授权和查询能力，临时配置不写入密钥仓库。"""
    return _reply(request, service.probe(SITE, payload))


@router.post("/connections", status_code=201)
def create_connection(request: Request, payload: dict, service: Settings = Depends(_service)):
    """创建已验证的站点连接。"""
    return _reply(request, service.create(SITE, payload))


@router.patch("/connections/{key}")
def update_connection(key: str, request: Request, payload: dict, service: Settings = Depends(_service)):
    """按连接修订修改授权或暂停调度。"""
    return _reply(request, service.patch(SITE, key, payload))


@router.get("/downloaders")
def downloaders(request: Request, service: Settings = Depends(_service)):
    """实例版本、授权状态及已核实的协议能力。"""
    return _list(request, service.rows(CLIENT), "downloaders")


@router.post("/downloaders/probe")
def probe_downloader(request: Request, payload: dict, service: Settings = Depends(_service)):
    """独立测试下载器，不调用添加、删除和控制动作。"""
    return _reply(request, service.probe(CLIENT, payload))


@router.post("/downloaders", status_code=201)
def create_downloader(request: Request, payload: dict, service: Settings = Depends(_service)):
    """创建下载器，首次绑定映射后方可接单。"""
    return _reply(request, service.create(CLIENT, payload))


@router.patch("/downloaders/{key}")
def update_downloader(key: str, request: Request, payload: dict, service: Settings = Depends(_service)):
    """修改下载器配置并按需失效探测、复核实例归属。"""
    return _reply(request, service.patch(CLIENT, key, payload))


@router.get("/roots")
def roots(request: Request, service: Settings = Depends(_service)):
    """列出配置中已登记的挂载和容量。"""
    return _list(request, pt_mapping_admin.roots(service), "roots")


@router.get("/mappings")
def mappings(request: Request, downloader_id: str | None = None, active_only: bool = False,
             service: Settings = Depends(_service)):
    """按实例读取映射及版本。"""
    items = pt_mapping_admin.mappings(service, downloader_id, active_only)
    return _list(request, items, f"mappings:{downloader_id}:{active_only}")


@router.post("/mappings/probe")
def probe_mapping(request: Request, payload: dict, service: Settings = Depends(_service)):
    """只读探测不碰磁盘内容，写探测另验授权、幂等键和实例代次。"""
    return _reply(request, pt_mapping_admin.probe(service, payload))


@router.post("/mappings", status_code=201)
def create_mapping(request: Request, payload: dict, service: Settings = Depends(_service)):
    """仅接受未过期且目录与实例均未变更的探测票据。"""
    return _reply(request, pt_mapping_admin.save(service, payload))

_DispatchID = Annotated[str, Field(pattern=r"^[1-9][0-9]{0,17}$")]


class DispatchSwitch(StrictBody):
    """只允许引用本机已验证的 BT 配置，禁止传入远端地址、路径或替用户指定旧记录。"""

    library_id: Name
    entry: Literal["web", "browser"]
    provider: Literal["qbittorrent", "transmission"]
    downloader_id: _DispatchID
    mapping_id: _DispatchID
    owner: Literal["frozen", "v1", "legacy"]
    expected_revision: int = Field(ge=0, le=2**63-1)


@router.get("/dispatch/bindings")
def dispatch_bindings(request: Request, response: Response):
    """只有可信配置来源能看到切换快照与待核对的旧任务编号。"""
    from . import pt_legacy
    response.headers["Cache-Control"] = "no-store"
    service = request.app.state.downloads
    # 配置页展示本机已配置的目标。不触发远程登录，也不返回渠道完整配置。
    catalog = service.channel_catalog
    local = catalog.local_snapshot() if hasattr(catalog, "local_snapshot") else {"providers": []}
    channels = [dict(provider=row["key"], library_id=row["library_id"]) for row in local["providers"]
                if row.get("kind") == "local" and row.get("configured") and row.get("library_id")
                and row.get("key") in {"qbittorrent", "transmission"}]
    return _reply(request, dict(items=pt_legacy.bindings(service), channels=channels))


@router.post("/dispatch/switch")
def dispatch_switch(request: Request, response: Response, body: DispatchSwitch):
    """冻结、切换与回退都使用服务端快照和修订锁，不允许隐式接管。"""
    from . import pt_legacy
    response.headers["Cache-Control"] = "no-store"
    return _reply(request, pt_legacy.switch(request.app.state.downloads, **body.model_dump()))
