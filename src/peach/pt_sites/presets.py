"""站点预设只按适配器类型选择，站点显示名和搜索结果不能授予网络权限。"""

import re
from dataclasses import dataclass


@dataclass(frozen=True)
class SitePreset:
    """API 根、下载域和精确 Tracker 主机分开维护，三种授权不可互换。"""

    api_root: str
    download_hosts: tuple[str, ...]
    tracker_hosts: tuple[str, ...]
    # 仅信任这些精确的跳转边，不把交付域用作 API、首跳下载域或 Tracker。
    redirects: tuple[tuple[str, str], ...] = ()


MTEAM = SitePreset("https://api.m-team.cc/api", ("m-team.cc",), ("tracker.m-team.cc",),
                   redirects=(("api.m-team.cc", "fr1.halomt.com"),))
PRESETS = {"mteam": MTEAM}
_HOST = re.compile(r"[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?")


def valid_host(value: object) -> bool:
    """只接受裸主机名，拒绝端口、路径、空标签和通配符。"""
    return isinstance(value, str) and len(value) <= 253 and all(_HOST.fullmatch(s) for s in value.split("."))


def tracker_hosts(kind: str, profile: dict) -> list[str]:
    """旧账本缺省时使用预设。显式自定义列表完全替代预设，损坏的授权一律不放行。"""
    hosts = profile.get("tracker_hosts", [])
    if not isinstance(hosts, list) or not all(valid_host(s) for s in hosts):
        return []
    if hosts:
        return list(dict.fromkeys(s.lower() for s in hosts))
    preset = PRESETS.get(kind)
    return list(preset.tracker_hosts) if preset else []
