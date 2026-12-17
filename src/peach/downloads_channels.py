"""从媒体库路径与网盘能力生成可提交云下载的渠道。

S0 网盘解耦后本模块只保留无 gRPC 依赖的本地部分：本地 RPC 下载器（qBittorrent/
Transmission/aria2）、渠道行的拼装与缓存。云端目录探测（CloudDrive2 令牌校验、挂载点
读取、PikPak 根目录）整体放在 `downloads_channels_cloud`，只在云下载启用时惰性导入，
卸载 `grpcio`/`protobuf` 后这里仍可正常导入与调用。
"""
from __future__ import annotations

import hashlib
import threading
import time
from pathlib import PureWindowsPath

from . import download_profiles
from .downloads import (
    PIKPAK_CREDENTIAL, QBITTORRENT_CREDENTIAL, LOCAL_PROVIDER_LABELS, DownloadError, Problem,
    cloud_downloads_enabled,
)
from .downloads_rpc_settings import RPC_PROVIDERS, read_client
from .media_sources import SOURCES
from .follow_secrets import CredentialError


def root_key(value):
    return str(PureWindowsPath(value)).rstrip("\\").casefold()


class LibraryChannels:
    """能力只读探测，缓存随媒体路径、下载设置和凭据变化失效。"""

    def __init__(self, service, names, *, client=None, clock=time.monotonic):
        # `client` 是云端探测用的客户端工厂，仅在云下载启用时由 `downloads_channels_cloud`
        # 解析默认值；这里保持 None 以免模块导入期引用 gRPC 依赖。
        self.service, self.names, self.client, self.clock = service, names, client, clock
        self._lock = threading.Lock()
        self._cached = None

    def local_snapshot(self):
        """储存 BT 设置时只重算本地状态，不为响应联系网盘。"""
        return self.__call__(probe=False)

    def __call__(self, *, probe=True):
        service = self.service
        config = service.config
        enabled = cloud_downloads_enabled()
        roots = {root_key(root): (location, root)
                 for location, values in service.landing.declared_roots.items() for root in values
                 if location in SOURCES and SOURCES[location].cloud}
        prefixes = tuple(getattr(getattr(service.landing.push_discovery, "config", None), "prefixes", ()))
        names = {root_key(root): name for root, name in self.names().items()}
        problems = []
        token, owner, logged_in = self._cloud_state(service, config, problems) if enabled else ("", "", False)
        try:
            qb = service.credentials.load(QBITTORRENT_CREDENTIAL)
        except CredentialError:
            qb = None
        qb_values = dict(qb.values) if qb else {}
        qb_secret = (str(qb_values.get("username", "")) + "\0" + str(qb_values.get("password", "")) + "\0" + str(qb_values.get("anonymous", ""))).encode()
        local_clients = {}
        for key in RPC_PROVIDERS:
            try:
                values = read_client(service.credentials, key)
            except DownloadError as error:
                problems.append(Problem.of(error))
                continue
            if values.get("address") and values.get("save_path") and values.get("media_root"):
                local_clients[key] = (values["media_root"], values["save_path"])
        fingerprint = (enabled, tuple(local_clients.items()), repr(config.payload()), repr(roots), repr(prefixes), repr(names),
                       repr(getattr(service.landing, "mounts", {})), logged_in,
                       hashlib.sha256(token.encode()).digest(), owner,
                       hashlib.sha256(qb_secret).digest(), tuple(problems))
        with self._lock:
            now = self.clock()
            if self._cached and self._cached[0] == fingerprint and now - self._cached[1] < 30:
                return self._cached[2]
            result = self._discover(config, roots, prefixes, names, token if probe else "", logged_in, owner)
            if not probe and self._cached:
                result["providers"].extend(row for row in self._cached[2]["providers"] if row.get("kind") != "local"
                                           and row["key"] != "pikpak")
            for key, (root, path) in local_clients.items():
                result["providers"].append(self._row(key, "local", root, path, names, kind="local", local_root=path))
            result["problems"] = list(dict.fromkeys((*problems, *result["problems"])))
            result["cloud_enabled"] = enabled
            if probe:
                self._cached = fingerprint, now, result
            return result

    @staticmethod
    def _cloud_state(service, config, problems):
        """云下载启用时的本机凭据快照：CloudDrive2 令牌与 PikPak 登录态，读到什么算什么。"""
        try:
            cloud = download_profiles.active(service.credentials, "clouddrive2", config.clouddrive_address)
        except CredentialError:
            cloud = None
            problems.append(Problem("labels.downloadsChannels.clouddriveTokenUnreadable"))
        token = str(cloud.get("token", "")) if cloud else ""
        owner = str(cloud.get("username", "")) if cloud else ""
        try:
            pikpak = service.credentials.describe(PIKPAK_CREDENTIAL)
        except CredentialError:
            pikpak = {"fields": []}
            problems.append(Problem("labels.downloadsChannels.pikpakSignInUnreadable"))
        return token, owner, "refresh_token" in pikpak["fields"]

    def _discover(self, config, roots, prefixes, names, token, logged_in, owner=""):
        """本地行与云行的汇总；云行只在有令牌（即云下载启用且已配置）时惰性探测。"""
        rows, problems = [], []
        channel_errors = {}
        direct_root = roots.get(root_key(config.pikpak_root)) if config.pikpak_root else None
        if logged_in and direct_root and direct_root[0] == "pikpak" and config.targets.get("pikpak"):
            rows.append(self._row("pikpak", "pikpak", direct_root[1], config.targets["pikpak"], names))
        if token:
            from . import downloads_channels_cloud
            cloud_rows, cloud_problems, cloud_errors = downloads_channels_cloud.discover(
                self, config, roots, prefixes, names, token, owner, rows)
            rows, problems, channel_errors = cloud_rows, cloud_problems, cloud_errors
        qb = self._qbittorrent(config, problems)
        if qb is not None:
            rows.append(self._row(
                "qbittorrent", "local", config.qbittorrent_media_root,
                config.qbittorrent_save_path, names, kind="local",
                local_root=config.qbittorrent_save_path))
        return {"providers": rows, "problems": list(dict.fromkeys(problems)), "channel_errors": channel_errors}

    def _qbittorrent(self, config, problems):
        """配置和凭据齐全就给出渠道；不在每次列表轮询里登录。

        qB 对连续失败登录会封禁来源，活动页每几秒取一次任务列表，渠道探测不能拿
        用户填错的密码反复试。实际连通性由设置页的「检查」按用户动作验证一次。
        """
        if not (config.qbittorrent_address and config.qbittorrent_save_path
                and config.qbittorrent_media_root):
            return None
        try:
            values = download_profiles.active(self.service.credentials, "qbittorrent", config.qbittorrent_address)
        except CredentialError:
            problems.append(Problem("labels.downloadsChannels.qbittorrentCredentialsUnreadable"))
            return None
        if not values.get("anonymous") and not (values.get("username") and values.get("password")):
            problems.append(Problem("labels.downloadsChannels.qbittorrentCredentialsMissing"))
            return None
        return True

    @staticmethod
    def _row(key, source, root, target, names, *, cloud_root="", can_cancel=True,
             kind="cloud", local_root=""):
        from . import media_identity, settings_file
        name = names.get(root_key(root)) or PureWindowsPath(root).name or root
        if key in LOCAL_PROVIDER_LABELS:
            label = f"{name} · {LOCAL_PROVIDER_LABELS[key]}"
        else:
            label = name if name == SOURCES[source].name else f"{name} · {SOURCES[source].name}"
        return {"key": key, "source": source, "label": label, "configured": True,
                "target": target, "root": root, "cloud_root": cloud_root,
                "kind": kind, "local_root": local_root, "can_cancel": can_cancel,
                **media_identity.ownership(settings_file.active(), root)}
