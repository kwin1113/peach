"""人物头像只使用档案已登记的公开资料链接。"""
from __future__ import annotations

import hashlib
import json
import sqlite3
from pathlib import Path
from urllib.parse import urlsplit

from . import interface_text
from .avatar_picker import Choice, MAX_IMAGE_BYTES, PickerError, prepare_image
from .avatar_provider import AvatarCandidateCache
from .follow_avatar import profile_identities


def cached_profile_avatar(providers_root: Path, entity_id: int, params: dict) -> tuple[bytes, dict] | None:
    """仅复用当前实体、同一 X 账号且原图哈希一致的采集证据。"""
    if params.get("service") != "profile":
        return None
    accounts = {f"x:{handle}".casefold()
                for service, handle in profile_identities(str(params.get("id") or ""))
                if service == "twitter"}
    if not accounts:
        return None
    # 采集器写 social；picker.keep 写 social-web，后者的时间是保存时间而非抓取时间。
    for path in sorted((providers_root / "social" / "evidence").glob(f"performer-{int(entity_id)}-*.json"),
                       key=lambda path: path.stat().st_mtime_ns, reverse=True):
        try:
            record = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if (record.get("entity_id") != entity_id or record.get("provider") != "social-web"
                or record.get("source_kind") != "official_profile"
                or str(record.get("external_id") or "").casefold() not in accounts):
            continue
        url = str(record.get("upstream_url") or "")
        parsed = urlsplit(url)
        if (parsed.scheme != "https" or parsed.hostname != "pbs.twimg.com"
                or not parsed.path.startswith("/profile_images/")):
            continue
        body = AvatarCandidateCache(path.parent.parent).lookup(url)
        if body and hashlib.sha256(body).hexdigest() == record.get("sha256"):
            return body, record
    return None


def _profile(url: str) -> dict:
    parsed = urlsplit(url)
    host = (parsed.hostname or "").removeprefix("www.")
    path = parsed.path.strip("/").split("/")
    service = {"x.com": "twitter", "twitter.com": "twitter", "patreon.com": "patreon",
               "pixiv.net": "pixiv", "lit.link": "litlink"}.get(host)
    handle = path[-1] if service == "pixiv" and path[0] == "users" else path[0]
    identity = f"{service}:{handle}"
    if service and profile_identities(identity):
        return {"service": "profile", "id": identity}
    if host.endswith(".fanbox.cc"):
        return {"service": "fanbox", "id": host.removesuffix(".fanbox.cc")}
    return {}


def choices(connection: sqlite3.Connection, entity_id: int, *,
            providers_root: Path | None = None) -> list[Choice]:
    """列举只读本地元数据；图片仅在候选可见或用户进入框选时取。"""
    result: list[Choice] = []
    for link_id, url, label in connection.execute(
            "SELECT id,url,label FROM entity_link WHERE entity_id=? AND link_kind IN ('social','official')",
            (entity_id,)):
        profile = _profile(url)
        if profile:
            cached = cached_profile_avatar(providers_root, entity_id, profile) if providers_root else None
            detail_code, detail_params = "", ()
            if cached is not None:
                date = str(cached[1].get("cached_at") or "")[:10]
                detail_code = "labels.avatarOnline.cachedOn" if date else "labels.avatarOnline.cached"
                detail_params = (("date", date),) if date else ()
            ref = f"sha256:{cached[1]['sha256']}" if cached else f"follow-link:{link_id}"
            result.append(Choice(ref=ref, source="social", label=label or urlsplit(url).hostname,
                                 detail=interface_text.text(f"server:{detail_code}", dict(detail_params))
                                 if detail_code else "",
                                 detail_code=detail_code, detail_params=detail_params))
    return result


def resolve(ref: str, connection: sqlite3.Connection, entity_id: int, *,
            avatar) -> tuple[bytes, dict]:
    """旧动态头像和帖子不能再作为头像候选；每次取图重新验证人物归属。"""
    if not ref.startswith("follow-link:") or not any(
            ref == choice.ref for choice in choices(connection, entity_id)):
        raise PickerError("errors.avatarOnline.notThisCreator")
    row = connection.execute("SELECT url FROM entity_link WHERE id=? AND entity_id=?",
                             (int(ref.split(":")[1]), entity_id)).fetchone()
    body = avatar(_profile(row[0]))
    provider = "social-web"
    if not body:
        raise PickerError("errors.avatarOnline.imageNotFound")
    if len(body) > MAX_IMAGE_BYTES:
        raise PickerError("errors.avatarOnline.imageOverLimit")
    body = prepare_image(body)
    return body, {"source": "avatar picker", "provider": provider, "external_id": ref}
