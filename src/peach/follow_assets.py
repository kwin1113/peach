"""人物档案头像和站点图标的本地缓存，沿用旧目录，读取失败时保留已有图片。"""
from __future__ import annotations

import hashlib
import os
import time
from pathlib import Path
from typing import Callable

import httpx
from filelock import FileLock

from .images import measure_image_size
from .fsutil import atomic_path
from .user_agent import USER_AGENT

#: 落在 `generated/` 下的目录名。头像与来源图标各占一个子目录，方便按类清理。
ROOT_NAME = "follow-assets"
#: 元数据图片的体积上限。头像 160×160 的 webp 十几 KB、favicon 几 KB；超过这个数的
#: 不是头像，多半是站点回了整页 HTML 或一张海报。
MAX_BYTES = 2 * 1024 * 1024
FETCH_TIMEOUT = 8.0
#: 一次重取失败后隔多久再试。人物页一屏几十张头像，站点挂掉时不能每次重绘都打几十枪。
RETRY_SECONDS = 3600

_MAGIC = (
    (b"\x89PNG\r\n\x1a\n", "image/png"),
    (b"\xff\xd8\xff", "image/jpeg"),
    (b"GIF87a", "image/gif"),
    (b"GIF89a", "image/gif"),
    (b"\x00\x00\x01\x00", "image/x-icon"),
    (b"BM", "image/bmp"),
)


def sniff(data: bytes) -> str | None:
    """字节 → 图片 MIME；认不出就是 None。"""
    for magic, mime in _MAGIC:
        if data.startswith(magic):
            return mime
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    if data[4:12] in (b"ftypavif", b"ftypavis"):
        return "image/avif"
    head = data[:2048].lstrip()
    if head.startswith(b"<svg") or (head.startswith(b"<?xml") and b"<svg" in head):
        return "image/svg+xml"
    return None


def content_type(path: Path) -> str:
    """已落盘文件的 MIME。落盘前已经 `sniff` 过，这里认不出只可能是文件被人改了。"""
    with path.open("rb") as handle:
        return sniff(handle.read(2048)) or "application/octet-stream"


def cache_path(root: Path, kind: str, key: str) -> Path:
    digest = hashlib.sha256(f"{kind}:{key}".encode("utf-8")).hexdigest()[:32]
    return root / kind / f"{digest}.img"


def avatar_cache_key(*, service: str, id: str) -> str:
    """旧版人物档案头像沿用原有的本机缓存键。"""
    return f'official:{service}:{id}'


def is_fresh(path: Path, ttl: int | None, now: float | None = None) -> bool:
    """`ttl` 为 None 表示从不重取：文件在就算新鲜。"""
    try:
        age = (now if now is not None else time.time()) - path.stat().st_mtime
    except OSError:
        return False
    return ttl is None or 0 <= age < ttl


def largest_image(client: httpx.Client, tier_lists: list[list[str]]) -> bytes | None:
    """几份头像候选里留像素最多的那张。

    每一份按档位从大到小排好，取到第一张能用的就停；几份之间比实际像素，不比档位名
    ——`_400x400` 那档在原图更小时回的仍是原图。一张都取不到回 None。
    """
    best, best_area = None, 0
    for tiers in tier_lists:
        for url in tiers:
            body = fetch_image(client, url)
            if body is None:
                continue
            size = measure_image_size(body)
            if size and size[0] * size[1] > best_area:
                best, best_area = body, size[0] * size[1]
            break
    return best


def fetch_image(client: httpx.Client, url: str) -> bytes | None:
    """取一张图。不是 200、不是图、太大、网络出错都返回 None。不带任何凭据。"""
    try:
        response = client.get(
            url, headers={"User-Agent": USER_AGENT, "Accept": "image/*,*/*;q=0.5"},
            timeout=FETCH_TIMEOUT, follow_redirects=True)
    except (OSError, httpx.HTTPError):
        return None
    body = response.content
    if response.status_code != 200 or not body or len(body) > MAX_BYTES:
        return None
    return body if sniff(body) else None


def cached_image(root: Path, kind: str, key: str, ttl: int | None,
                 fetch: Callable[[], bytes | None], now: float | None = None) -> Path | None:
    """本地那份能用就用；到期了先重取，取不到继续用旧的；从没取到过才是 None。

    重取失败留一个 `.failed` 标记，`RETRY_SECONDS` 内不再出网——等站点恢复的这段时间里
    页面照常显示旧图，只是不再每次重绘都去碰它。
    """
    path = cache_path(root, kind, key)
    if is_fresh(path, ttl, now):
        return path
    path.parent.mkdir(parents=True, exist_ok=True)
    with FileLock(path.with_suffix(".lock")):
        if is_fresh(path, ttl, now):
            return path
        marker = path.with_suffix(".failed")
        if is_fresh(marker, RETRY_SECONDS, now):
            return path if path.exists() else None
        body = fetch()
        if body:
            with atomic_path(path) as partial:
                partial.write_bytes(body)
            _stamp(path, now)
            marker.unlink(missing_ok=True)
            return path
        marker.write_bytes(b"")
        _stamp(marker, now)
        return path if path.exists() else None


def _stamp(path: Path, now: float | None) -> None:
    """新鲜度按 mtime 算，所以调用方给了「现在」就把 mtime 也定在那一刻，两边用同一个钟。"""
    if now is not None:
        os.utime(path, (now, now))
