"""云下载渠道的目录探测：CloudDrive2 令牌校验、挂载点读取与候选目录换算。

本模块顶层导入 `grpc`/`protobuf`（经 `downloads_clouddrive` 与 `clouddrive_proxy`），
只允许被 `downloads_channels` 在云下载启用且已配置令牌时惰性导入；云下载停用的进程
不得加载它（S0 网盘解耦）。
"""
from __future__ import annotations

import hashlib

from google.protobuf.empty_pb2 import Empty

from .downloads import DownloadError, Problem
from .downloads_channels import root_key
from .downloads_clouddrive import (
    CloudDriveClient, PROBE_TIMEOUT, legacy_cloud_path, token_path, verify_account, within_token_root,
)
from .clouddrive_proxy import media_remote_path
from .push_discovery import normalise_prefix
from .error_reporting import local_event, redact
from .media_sources import SOURCES
from .user_messages import nested_message


def _probe_failure(error: DownloadError, token: str) -> DownloadError:
    """保存探测原因前先清理远端返回的细节，令牌仅用于 RPC。"""
    params = dict(error.params)
    if isinstance(details := params.get("details"), str):
        params["details"] = redact(details.replace(token, "<credential>"))
    return DownloadError(error.failure, error.code, params, channel_down=error.channel_down)


def discover(catalog, config, roots, prefixes, names, token, owner, direct):
    """按令牌探测云端可离线下载的目录，返回 (渠道行, 问题, 渠道错误)。

    `direct` 是已拼好的直连渠道行（PikPak 根目录），云端候选会跳过它覆盖的根。
    `catalog` 是 `LibraryChannels` 实例：借用它的 `_row` 拼行、`client` 工厂（测试注入）
    与 `service.upgrade_cloud_targets` 保存换算出的目标目录。
    """
    rows = list(direct)
    problems, channel_errors = [], {}
    if not (roots and config.clouddrive_address and token):
        return rows, problems, channel_errors
    phase = 'connect'
    try:
        verify_account(config.clouddrive_address, owner)
        factory = catalog.client or CloudDriveClient
        with factory(config.clouddrive_address, token, timeout=PROBE_TIMEOUT) as client:
            phase = 'token_permissions'
            info = client.token_info()
            permissions = info.permissions
            if not (permissions.allow_add_offline_download and permissions.allow_list_offline_downloads):
                error = DownloadError("config", "labels.downloadsChannels.tokenNeedsOffline")
                channel_errors["clouddrive"] = error
                problems.append(Problem.of(error))
            else:
                mounts = []
                if getattr(permissions, "allow_get_mounts", False):
                    try:
                        mounts = client.call("GetMountPoints", Empty(), "readLibraryMounts").mountPoints
                    except DownloadError as error:
                        local_event('download-channel-probe', error, operation='mount_points',
                                    source='clouddrive', failure=error.failure)
                phase = 'library_mapping'
                token_root = getattr(info, "rootDir", "") or "/"
                candidates = _candidates(catalog.service, config, token_root, roots, prefixes, mounts,
                                         rows, names, problems)
                seen = set()
                upgrades = {}
                for key, mapping_key, source, root, target, prefix, confirm_saved in candidates:
                    if key in seen:
                        continue
                    seen.add(key)
                    try:
                        folder = client.folder(target)
                        if folder.can_offline:
                            row = catalog._row(key, source, root, target, names, cloud_root=prefix,
                                               can_cancel=folder.can_manage and bool(
                                                   permissions.allow_modify_offline_downloads))
                            if key != mapping_key:
                                row["legacy_key"] = mapping_key
                            rows.append(row)
                            if confirm_saved:
                                upgrades[source] = target
                        else:
                            channel_errors[key] = DownloadError(
                                "config", "errors.downloadsClouddrive.offlineUnsupported", {"target": target})
                    except DownloadError as error:
                        safe_error = _probe_failure(error, token)
                        channel_errors[key] = safe_error
                        local_event('download-channel-probe', error, operation='folder_capabilities',
                                    source=source, failure=error.failure)
                        name = names.get(root_key(root)) or SOURCES[source].name
                        problems.append(Problem("labels.downloadsChannels.libraryCapabilityCheckFailed",
                                                {"name": name, "reason": nested_message(safe_error)}))
                if upgrades:
                    try:
                        catalog.service.upgrade_cloud_targets(config, upgrades)
                    except OSError as error:
                        local_event('download-channel-probe', error, operation='upgrade_targets',
                                    source='clouddrive')
    except DownloadError as error:
        safe_error = _probe_failure(error, token)
        channel_errors["clouddrive"] = safe_error
        local_event('download-channel-probe', error, operation=phase,
                    source='clouddrive', failure=error.failure)
        problems.append(Problem.of(safe_error))
    return rows, problems, channel_errors


def _candidates(service, config, token_root, roots, prefixes, mounts, direct, names, problems):
    candidates = []
    landing = service.landing
    for source, root in roots.values():
        if any(root_key(row["root"]) == root_key(root) for row in direct):
            continue
        index = list(landing.declared_roots[source]).index(root)
        mapped = getattr(landing, "mounts", {}).get(source, ())
        mount = mapped[index] if index < len(mapped) else root
        remote = media_remote_path(root, mount, prefixes, mounts)
        if not remote:
            problems.append(Problem("labels.downloadsChannels.libraryNotMapped",
                                     {"name": names.get(root_key(root)) or SOURCES[source].name}))
            continue
        raw_prefix = prefix = normalise_prefix(remote)
        saved = config.targets.get(source, "")
        old_target = (legacy_cloud_path(token_root, saved)
                      if source in config.legacy_cloud_targets and within_token_root(token_root, saved) == saved
                      else None)
        relative_prefix = legacy_cloud_path(token_root, prefix)
        if relative_prefix and within_token_root(token_root, prefix) == prefix and (
                (saved and token_path(token_root, saved) is not None
                 and token_path(relative_prefix, saved) is not None)
                or (old_target and token_path(prefix, saved) is not None)):
            prefix = relative_prefix
        upgrade = bool(old_target and token_path(prefix, old_target) is not None)
        target = old_target if upgrade else saved
        use_saved = bool(target and token_path(prefix, target) is not None)
        target = target if use_saved else prefix
        verified_setting = use_saved and source in config.legacy_cloud_targets and (
            token_path(token_root, target) is not None)
        digest = hashlib.sha256((raw_prefix + "\0" + root_key(root)).encode()).hexdigest()[:16]
        mapping_key = f"clouddrive:{source}:{digest}"
        key = "115" if source == "115" and use_saved else mapping_key
        candidates.append((key, mapping_key, source, root, within_token_root(token_root, target), prefix,
                           verified_setting))
    return candidates
