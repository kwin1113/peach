"""P07 配置路由，所有读写和探测都必须经过 C 级授权。"""
from __future__ import annotations

import threading

from fastapi import APIRouter, Depends, Request, Response

from . import pt_mapping_admin, web_v1_common
from .pt_settings import CLIENT, SITE, Settings
from .pt_types import V1Error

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
    """本阶段只有原地入库，拒绝任何要求写目录的公开探测。"""
    if payload.get("allow_test_files") or payload.get("mode") in ("hardlink", "copy"):
        raise V1Error("ACTION_DENIED", status_code=403)
    return _reply(request, pt_mapping_admin.probe(service, payload))


@router.post("/mappings", status_code=201)
def create_mapping(request: Request, payload: dict, service: Settings = Depends(_service)):
    """仅接受未过期且目录与实例均未变更的探测票据。"""
    return _reply(request, pt_mapping_admin.save(service, payload))
