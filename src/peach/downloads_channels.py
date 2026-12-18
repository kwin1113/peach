"""根据本地下载器配置与媒体库目录生成可用渠道，不连接下载器。"""
from __future__ import annotations

from pathlib import PureWindowsPath

from . import download_profiles
from .downloads import LOCAL_PROVIDER_LABELS, DownloadError, Problem
from .downloads_rpc_settings import RPC_PROVIDERS, read_client
from .follow_secrets import CredentialError


def root_key(value):
    """用统一的目录格式查找媒体库显示名。"""
    return str(PureWindowsPath(value)).rstrip("\\").casefold()


class LibraryChannels:
    """按本机当前凭据和已保存的目录映射列出下载器。"""

    def __init__(self, service, names):
        self.service, self.names = service, names

    def local_snapshot(self):
        """旧版任务与 PT 设置使用相同的本地渠道。"""
        return self()

    def __call__(self):
        """仅读取本地配置，某个客户端凭据损坏时保留其他可用渠道。"""
        config = self.service.config
        names = {root_key(root): name for root, name in self.names().items()}
        problems, rows = [], []
        if self._qbittorrent(config, problems):
            rows.append(self._row("qbittorrent", config.qbittorrent_media_root, config.qbittorrent_save_path, names))
        for key in RPC_PROVIDERS:
            try:
                values = read_client(self.service.credentials, key)
            except DownloadError as error:
                problems.append(Problem.of(error))
                continue
            if values.get("address") and values.get("save_path") and values.get("media_root"):
                rows.append(self._row(key, values["media_root"], values["save_path"], names))
        return {"providers": rows, "problems": list(dict.fromkeys(problems)), "channel_errors": {}}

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
    def _row(key, root, target, names):
        """下载器保存目录映射到本地媒体库，保留媒体库的归属信息。"""
        from . import media_identity, settings_file
        name = names.get(root_key(root)) or PureWindowsPath(root).name or root
        return {"key": key, "source": "local", "label": f"{name} · {LOCAL_PROVIDER_LABELS[key]}",
                "configured": True, "target": target, "root": root,
                "kind": "local", "local_root": target, "can_cancel": True,
                **media_identity.ownership(settings_file.active(), root)}
