"""本地下载的 Web 接口：装配服务、任务列表与提交取消、设置页的保存与检查。

任务列表与提交挂在 `web_router` 的 `/api/downloads*` 下；设置页那几条（含凭据）在
`routes_configuration`，只放行本机连接。凭据值不出现在任何响应里，只报存没存过。
"""
from __future__ import annotations

from pathlib import Path, PureWindowsPath

from . import download_profiles
from .downloads import (
    MAX_WAIT_HOURS, QBITTORRENT_CREDENTIAL,
    DownloadError, DownloadService, Landing, OfflineProvider, Problem, clean_address,
    problem_codes, submit_offline_download,
)
from .follow_secrets import CredentialError, CredentialStore
from .repository import LedgerDatabase
from .user_messages import UserFacingError, UserValueError


def _values(credentials: CredentialStore, provider: str) -> dict:
    try:
        credential = credentials.load(provider)
    except CredentialError as error:
        raise DownloadError("config", "errors.webDownloads.credentialsUnreadable", {"error": str(error)}) from None
    return dict(credential.values) if credential else {}


def build_download_service(*, database: LedgerDatabase, state_root: Path,
                           credentials: CredentialStore, push_discovery,
                           available: bool, after_ingest=None) -> DownloadService:
    """按本地下载器标识现取客户端，地址与凭据在设置页改了立刻生效。"""
    from .downloads_qbittorrent import QbittorrentProvider
    from .downloads_rpc_settings import RPC_PROVIDERS, read_client

    holder: dict[str, DownloadService] = {}

    def providers(key: str) -> OfflineProvider:
        if key in RPC_PROVIDERS:
            values = read_client(credentials, key)
            if not values.get("address"):
                raise DownloadError("config", "errors.webDownloads.unknownChannel", {"key": key})
            return RPC_PROVIDERS[key](values)
        if key == "qbittorrent":
            config = holder["service"].config
            values = download_profiles.active(credentials, "qbittorrent", config.qbittorrent_address)
            return QbittorrentProvider(config.qbittorrent_address,
                                       str(values.get("username", "")),
                                       str(values.get("password", "")))
        raise DownloadError("config", "errors.webDownloads.unknownChannel", {"key": key})

    service = DownloadService(database=database, state_root=state_root, credentials=credentials,
                              providers=providers, landing=Landing(push_discovery),
                              available=available, after_ingest=after_ingest)
    holder["service"] = service
    from .downloads_channels import LibraryChannels
    from .settings_file import active
    service.channel_catalog = LibraryChannels(service, lambda: active().library_names)
    service.landing.channel_catalog = service.channel_snapshot
    return service


def _service(contract) -> DownloadService:
    service = getattr(contract, "downloads", None)
    if service is None:
        raise UserValueError("api.downloads.disabled")
    return service


# ---------------------------------------------------------------- 任务列表与提交


def q_downloads(contract, args) -> dict:
    try:
        limit = int(args.get("limit") or 100)
    except (TypeError, ValueError):
        limit = 100
    before = args.get("before_id")
    try:
        before_id = int(before) if before is not None else None
    except (TypeError, ValueError):
        raise UserValueError("api.downloads.invalidCursor") from None
    if before_id is not None and before_id < 1:
        raise UserValueError("api.downloads.invalidCursor")
    page = int(args.get('page') or 1)
    if page < 1 or (before_id is not None and page != 1):
        raise UserValueError("api.downloads.invalidPage")
    snapshot = _service(contract).snapshot(limit, before_id=before_id, page=page, q=str(args.get("q") or ""),
                                           reconciliation=args.get("reconciliation") == "1")
    _attach_library_artwork(contract, snapshot["tasks"])
    return snapshot


def _attach_library_artwork(contract, tasks: list[dict]) -> None:
    """已入库任务复用本机馆藏封面与人物资料；不发起远端取图。"""
    from .catalog_rules import same_release_code
    from .web_catalog import attach_artwork_fields, attach_card_performers

    ids = sorted({task["asset_id"] for task in tasks if task["state"] == "ingested" and task["asset_id"]})
    assets = {}
    if ids:
        with contract.read_connection() as connection:
            rows = connection.execute(
                f"SELECT id,code FROM asset WHERE id IN ({','.join('?' for _ in ids)})", ids).fetchall()
        assets = {row["id"]: dict(row) for row in rows}
        attach_card_performers(contract, list(assets.values()))
        for asset in assets.values():
            attach_artwork_fields(contract, asset)
    for task in tasks:
        asset = assets.get(task["asset_id"]) if task["state"] == "ingested" else None
        if asset and task["display_code"] and asset["code"] and not same_release_code(task["display_code"], asset["code"]):
            asset = None
        task["artwork"] = asset


def w_download_submit(contract, body) -> dict:
    """旧 Web 固定为 web 派发批次。请求体中的 entry 或 origin 无权更换执行方。"""
    if not isinstance(body, dict):
        raise UserValueError("api.downloads.bodyNotObject")
    return submit_offline_download(
        _service(contract), magnet=str(body.get("magnet") or ""), entry="web",
        provider=str(body.get("provider") or ""), target=body.get("target") or None,
        code=body.get("code"), title=body.get("title"), origin=body.get("origin") or "paste")


def w_download_cancel(contract, body) -> dict:
    if not isinstance(body, dict) or not str(body.get("id") or "").isdigit():
        raise UserValueError("api.downloads.missingTaskId")
    task = _service(contract).cancel(int(body["id"]))
    return {"ok": True, "task": task.payload()}


def w_download_postprocess(contract, body) -> dict:
    if not isinstance(body, dict) or not str(body.get("id") or "").isdigit():
        raise UserValueError("api.downloads.missingTaskId")
    task = _service(contract).retry_postprocess(int(body["id"]))
    return {"ok": True, "task": task.payload()}


# ---------------------------------------------------------------- 设置页


def _local_roots(declared_roots) -> list[dict]:
    from .settings_file import SettingsFileError, active
    try:
        names = {str(key).casefold(): value for key, value in active().library_names.items()}
    except SettingsFileError:
        names = {}
    return [{"root": root,
             "label": names.get(str(root).casefold()) or PureWindowsPath(root).name or root}
            for root in declared_roots.get("local", ())]


def settings_payload(service: DownloadService, declared_roots) -> dict:
    """设置页仅返回本地下载器、媒体库根目录和通用偏好。"""
    credentials = service.credentials
    problems = list(getattr(service.config, "problems", ()))
    try:
        qbittorrent_values = _values(credentials, QBITTORRENT_CREDENTIAL)
    except DownloadError:
        qbittorrent_values = {}
        problems.append(Problem("labels.downloadsChannels.qbittorrentCredentialsUnreadable"))
    from .downloads_rpc_settings import RPC_PROVIDERS, public_client, read_client
    local_clients = {}
    for key in RPC_PROVIDERS:
        try:
            local_clients[key] = public_client(read_client(credentials, key))
        except DownloadError as error:
            problems.append(Problem.of(error))
    channels = service.channel_snapshot()
    config = service.config
    problems = list(dict.fromkeys((*problems, *channels.get("problems", ()))))
    return {
        "available": service.available,
        "config": config.payload(),
        "local_roots": _local_roots(declared_roots),
        "local_clients": local_clients,
        "local_client_detection": service.available,
        "qbittorrent": {
            "address": config.qbittorrent_address,
            "save_path": config.qbittorrent_save_path,
            "media_root": config.qbittorrent_media_root,
            "username": str(qbittorrent_values.get("username", "")),
            "password_set": bool(qbittorrent_values.get("password")),
        },
        "providers": channels["providers"],
        "problems": problems,
        "problem_codes": problem_codes(problems),
        "max_wait_hours": MAX_WAIT_HOURS,
    }


def configure_local_client(service, roots, key, action, body):
    from . import downloads_rpc_settings as rpc
    if key not in download_profiles.CLIENTS:
        raise UserValueError("errors.webDownloads.unknownChannel", {"key": key})
    if action == "profile":
        return rpc.public_profile(service, key, body)
    if action == "forget":
        rpc.forget_password(service, key, body)
    elif key == "qbittorrent" and action == "save":
        return save_settings(service, body, roots, section=key)
    elif key in rpc.RPC_PROVIDERS and action in {"save", "check"}:
        report = rpc.configure_rpc(service, roots, key, action, body)
        if report is not None:
            return report
    else:
        raise UserValueError("errors.webDownloads.unknownChannel", {"key": key})
    return settings_payload(service, roots)


def _qbittorrent_credentials(service, config, body):
    previous = download_profiles.current(service, "qbittorrent")
    download_profiles.remember(service.credentials, "qbittorrent", previous)
    username = body.get("qbittorrent_username")
    username = str(username).strip() if username is not None else None
    profile = download_profiles.lookup(service, "qbittorrent", config.qbittorrent_address, username)
    password = str(body.get("qbittorrent_password") or profile.get("password", ""))
    if body.get("clear_qbittorrent_password") is True:
        password = ""
    return {"address": config.qbittorrent_address,
            "username": profile.get("username", "") if username is None else username,
            "password": password}


def _persist_settings(service, config, updates):
    # 旧版无地址标记的凭据先绑定当前目标。中断或重试时不会向另一台主机发送旧凭据。
    for key in updates:
        previous = download_profiles.current(service, key)
        address = previous.get("address", "")
        if address and download_profiles.origin(address) != download_profiles.origin(updates[key]["address"]):
            service.credentials.clear("download-" + key)
    service.settings._write(config)
    service.config = config
    for key, values in updates.items():
        service.credentials.save("download-" + key, values)
        download_profiles.remember(service.credentials, key, download_profiles.current(service, key))


def _qbittorrent_save_report(service, config, values, declared_roots):
    if not all((config.qbittorrent_address, config.qbittorrent_save_path, config.qbittorrent_media_root)):
        return None
    qbittorrent_report = check_qbittorrent(service, {
        "qbittorrent_address": config.qbittorrent_address,
        "qbittorrent_username": values["username"]}, declared_roots)
    if qbittorrent_report["ok"] and not values["password"]:
        with service._settings_lock:
            current = download_profiles.current(service, "qbittorrent")
            if current.get("address") == config.qbittorrent_address and not current.get("password") and (
                    current.get("username", "") == values["username"]):
                service.credentials.save(QBITTORRENT_CREDENTIAL, {**values, "anonymous": "true"})
    return qbittorrent_report


def save_settings(service: DownloadService, body: dict, declared_roots, section="legacy") -> dict:
    """兼容旧版入口，仅接收公共偏好和明确指定的 qBittorrent 配置。"""
    if not isinstance(body, dict):
        raise UserValueError("api.downloads.settingsNotObject")
    if section not in {"legacy", "common", "qbittorrent"}:
        raise UserValueError("errors.webDownloads.unknownChannel", {"key": section})
    qb = section == "qbittorrent" or (section == "legacy" and any(
        key.startswith("qbittorrent_") or key == "clear_qbittorrent_password" for key in body))
    with service._settings_lock:
        old = service.config
        combined = {**old.payload(), **body}
        config = old
        if section != "qbittorrent":
            config = service.settings.section(combined, declared_roots, old, "common")
        if qb:
            config = service.settings.section(combined, declared_roots, config, "qbittorrent")
            if section == "qbittorrent" and config.qbittorrent_address:
                if not config.qbittorrent_save_path:
                    raise UserValueError("errors.downloadRpc.directory")
                if not config.qbittorrent_media_root:
                    raise UserValueError("labels.downloadsQbittorrent.mediaRootMissing")
        updates = {}
        if qb:
            updates["qbittorrent"] = _qbittorrent_credentials(service, config, body)
        _persist_settings(service, config, updates)
    qbittorrent_report = _qbittorrent_save_report(service, config, updates["qbittorrent"], declared_roots) if qb else None
    return {**settings_payload(service, declared_roots), "qbittorrent_report": qbittorrent_report}


def check_qbittorrent(service: DownloadService, body: dict, declared_roots) -> dict:
    """检查 qBittorrent 地址、账号与路径映射；只登录读版本，不提交任务。"""
    from .downloads import add_problem
    from .downloads_qbittorrent import check
    body = body if isinstance(body, dict) else {}
    config = service.config
    report = {
        "ok": False,
        "address": str(body.get("qbittorrent_address", config.qbittorrent_address) or "").strip(),
        "version": "", "webapi_version": "", "save_path": "", "media_root": "",
        "problems": [], "problem_codes": [],
    }
    try:
        report["address"] = clean_address(report["address"], "qBittorrent")
        report["save_path"] = str(body.get("qbittorrent_save_path", config.qbittorrent_save_path) or "").strip()
        report["media_root"] = str(body.get("qbittorrent_media_root", config.qbittorrent_media_root) or "").strip()
    except UserFacingError as error:
        add_problem(report, Problem.of(error))
    if not report["address"]:
        add_problem(report, Problem("labels.downloadsQbittorrent.addressMissing"))
    if report["problems"]:
        return report
    try:
        user = body.get("qbittorrent_username")
        values = download_profiles.lookup(service, "qbittorrent", report["address"], str(user).strip() if user is not None else None)
        username = str(user if user is not None else values.get("username", "")).strip()
        password = str(body.get("qbittorrent_password") or values.get("password", ""))
        checked = check(report["address"], username, password)
        report.update({key: checked.get(key, report.get(key, "")) for key in
                       ("ok", "version", "webapi_version")})
        report["save_path"] = report["save_path"] or checked.get("save_path", "")
        for problem in checked.get("problems", ()):
            add_problem(report, problem)
    except DownloadError as error:
        add_problem(report, Problem.of(error))
    return report
