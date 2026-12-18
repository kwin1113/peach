"""同一下载服务的账号与目录在切换目标时按来源恢复。凭据只保存在现有本机凭据库。"""
from __future__ import annotations

import hashlib
import json
from urllib.parse import urlsplit

from .downloads import LOCAL_PROVIDER_LABELS, clean_address
from .follow_secrets import CredentialError
from .user_messages import UserValueError

CLIENTS = frozenset(LOCAL_PROVIDER_LABELS)


def origin(address):
    if not address:
        return ""
    url = urlsplit(clean_address(address))
    return f"{url.scheme}://{url.hostname}:{url.port or (443 if url.scheme == 'https' else 80)}"


def active(store, key, address):
    record = store.load("download-" + key)
    if not record:
        return {}
    values = dict(record.values)
    if "address" in values and origin(values["address"]) != origin(address):
        return {}
    return values


def current(service, key):
    if key == "qbittorrent":
        conf = service.config
        return {**active(service.credentials, key, conf.qbittorrent_address), "address": conf.qbittorrent_address,
                "media_root": conf.qbittorrent_media_root, "save_path": conf.qbittorrent_save_path}
    if key not in CLIENTS:
        raise UserValueError("errors.webDownloads.unknownChannel", {"key": key})
    record = service.credentials.load("download-" + key)
    return dict(record.values) if record else {}


def _archive(store, key, address):
    digest = hashlib.sha256(origin(address).encode()).hexdigest()
    name = f"download-{key}-profile-{digest}"
    record = store.load(name)
    try:
        accounts = json.loads(record.values["accounts"]) if record else {}
        if not isinstance(accounts, dict) or not all(isinstance(item, dict) for item in accounts.values()):
            raise ValueError
    except (ValueError, KeyError):
        raise CredentialError("errors.downloadRpc.credentials", {"client": key}) from None
    return name, accounts, record.values.get("last", "") if record else ""


def remember(store, key, values):
    if not values.get("address"):
        return
    name, accounts, _ = _archive(store, key, values["address"])
    username = values.get("username", "")
    accounts[username] = values
    store.save(name, {"last": username, "accounts": json.dumps(accounts, ensure_ascii=False)})


def lookup(service, key, address, username=None):
    saved = current(service, key)
    if origin(saved.get("address")) == origin(address) and (
            username is None or username == saved.get("username", "")):
        return saved
    if not address:
        return {}
    _, accounts, last = _archive(service.credentials, key, address)
    return accounts.get(last if username is None else username, {})


def public(values):
    return {"found": bool(values.get("address")), "address": values.get("address", ""),
            "username": values.get("username", ""), "password_set": bool(values.get("password")),
            "save_path": values.get("save_path", ""), "media_root": values.get("media_root", "")}

