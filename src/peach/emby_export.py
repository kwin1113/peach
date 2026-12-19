"""Peach 内置的 NAS 同步任务。只读 Peach 账本，生成 Emby 本地电影资料并通知专用实例。"""
from __future__ import annotations

from collections import defaultdict
from contextlib import closing
import hashlib
import io
import json
import logging
import os
from pathlib import Path, PureWindowsPath
import re
import sqlite3
import stat
import tempfile
import threading
import time
from xml.etree import ElementTree as ET

import httpx
from PIL import Image

from peach.catalog_rules import normalise_code_key
from peach.catalog_vocabulary import is_performer_marker
from peach.entities import normalize_entity_name
from peach.pt_resource_labels import labels_by_asset
from peach.web_catalog import tag_not_hidden


def _records(database: Path):
    """在一个短只读事务里获取已入库的影片和关系，写文件时不占用账本。"""
    with closing(sqlite3.connect(database.resolve().as_uri() + "?mode=ro", uri=True, timeout=5)) as db:
        db.row_factory = sqlite3.Row
        db.create_function("peach_normalize", 1, normalize_entity_name)
        db.execute("BEGIN")
        movies = db.execute("""
            SELECT id,path,code,catalog_title,original_title,studio,release_date,rating
            FROM asset WHERE medium='video' AND location='local' AND disposal IS NULL
            AND code IS NOT NULL AND catalog_title IS NOT NULL
            AND NOT EXISTS (SELECT 1 FROM pt_asset_visibility v WHERE v.asset_id=asset.id)
            ORDER BY id""").fetchall()
        people = defaultdict(list)
        tags = defaultdict(list)
        for asset, name in db.execute("""SELECT ae.asset_id,e.canonical_name FROM asset_entity ae
            JOIN entity e ON e.id=ae.entity_id WHERE ae.role='performer' ORDER BY ae.asset_id,e.id"""):
            people[asset].append(name)
        # 与 Peach 页面共用标签可见性，涵盖别名和单片隐藏设置。
        visible = tag_not_hidden("t.asset_id", "peach_normalize(t.tag)")
        for asset, tag in db.execute(
            "SELECT t.asset_id,t.tag FROM asset_tag t WHERE " + visible + " ORDER BY t.asset_id,t.tag"
        ):
            # 演员已有专门的 actor 节点，不能把旧版演员标记当成题材。
            if not is_performer_marker(tag):
                tags[asset].append(tag)
        resources = labels_by_asset(db)
    return movies, people, tags, resources


def _snapshots(metadata: Path, keys: set[str]):
    """每轮只列举一次快照目录，匹配最长番号，避免前缀相同的影片串用简介。"""
    result = defaultdict(list)
    for path in metadata.glob("*.json"):
        prefix = path.stem
        while "-" in prefix:
            prefix = prefix.rsplit("-", 1)[0]
            if prefix in keys:
                result[prefix].append(path)
                break
    return result


def _plot(snapshots) -> str:
    """只取当前番号的已缓存简介，不向站点发请求，也不把源地址写入媒体库。"""
    for path in sorted(snapshots):
        if path.is_symlink() or path.stat().st_size > 8_000_000:
            continue
        try:
            item = json.loads(path.read_text(encoding="utf-8"))
        except (ValueError, OSError):
            continue
        if isinstance(item, dict):
            for field in ("plot", "description", "summary"):
                text = item.get(field)
                if isinstance(text, str) and text.strip():
                    return text.strip()[:6000]
    return ""


def _movie(row, people, genres, labels, plot):
    """保留番号和片名。个人百分制评分只映射至十分制用户评分。"""
    node = ET.Element("movie")

    def add(parent, field, value):
        """过滤 XML 1.0 不允许的控制字符，转义由标准库处理。"""
        if value is not None and str(value).strip():
            ET.SubElement(parent, field).text = re.sub(
                r"[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]", "", str(value).strip())

    title, code = row["catalog_title"].strip(), row["code"].strip()
    add(node, "title", title if title.upper().startswith(code.upper()) else f"{code} {title}")
    add(node, "originaltitle", row["original_title"])
    add(node, "sorttitle", code)
    add(node, "studio", row["studio"])
    add(node, "plot", plot)
    date = row["release_date"] or ""
    if re.fullmatch(r"\d{4}(-\d\d-\d\d)?", date):
        add(node, "year", date[:4])
        if len(date) == 10:
            add(node, "premiered", date)
    if row["rating"] is not None:
        add(node, "userrating", f'{row["rating"] / 10:g}')
    for name in dict.fromkeys(people):
        add(ET.SubElement(node, "actor"), "name", name)
    # Emby 按风格浏览内容题材，按标签筛选实际下载的版本。
    for genre in dict.fromkeys(genres):
        add(node, "genre", genre)
    for label in labels:
        add(node, "tag", label)
    ET.indent(node)
    return ET.tostring(node, encoding="utf-8", xml_declaration=True)


def _video(root: Path, path: str):
    """只接受约定库根下的真实文件。拒绝穿越、目录链接、非视频和下载暂存区。"""
    try:
        rel = PureWindowsPath(path).relative_to(PureWindowsPath(os.environ.get("PEACH_EMBY_ROOT", r"L:\Library")))
    except ValueError:
        return None
    if len(rel.parts) < 2 or any(p in (".", "..") or ":" in p for p in rel.parts):
        return None
    file = root.joinpath(*rel.parts)
    if file.suffix.lower() not in {".mp4", ".mkv", ".avi", ".wmv", ".m4v", ".mov", ".ts", ".m2ts", ".webm", ".iso"}:
        return None
    return file if file.resolve() == file and file.is_file() else None


def _digest(data):
    """用内容摘要判断该文件是否仍由导出程序管理。"""
    return hashlib.sha256(data).hexdigest()


def _save(path: Path, data: bytes, previous: str | None):
    """通过同目录临时文件发布。保留自备、手改及多硬链接文件，绝不就地改写。"""
    digest = _digest(data)
    exists = os.path.lexists(path)
    if exists:
        info = path.lstat()
        if not previous or not stat.S_ISREG(info.st_mode) or info.st_nlink != 1:
            return None
        if digest == previous or info.st_size > 32_000_000 or _digest(path.read_bytes()) != previous:
            return None
    with tempfile.NamedTemporaryFile(dir=path.parent, prefix=".peach-emby-", delete=False) as f:
        tmp = Path(f.name)
        try:
            f.write(data)
            f.flush()
            os.fchmod(f.fileno(), 0o644)
            os.fsync(f.fileno())
            if exists:
                # 核验和提交之间用户替换了文件时，交给用户保管。
                if path.lstat() != info:
                    return None
                os.replace(tmp, path)
            else:
                os.link(tmp, path)
        finally:
            tmp.unlink(missing_ok=True)
    return digest


def _outputs(video, row, key, people, genres, labels, covers, snapshots, images):
    """视频同名 NFO 支持多分卷。优先使用已裁剪的竖版，宽图独立作为背景。"""
    folder = video.parent
    nfo = video.with_suffix(".nfo")
    if nfo.name.lower() == "movie.nfo" or not os.path.lexists(folder / "movie.nfo"):
        yield nfo, _movie(row, people, genres, labels, _plot(snapshots))
    for target, source in (("poster", covers / "front"), ("fanart", covers)):
        # 避免旁路创建同用途封面，改变用户图片的显示优先级。
        alternatives = {video.stem.lower() + "-" + target, target}
        if target == "poster":
            alternatives.update(("folder", "cover"))
        if any(p.stem.lower() in alternatives and p.name != target + ".jpg"
               and p.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp", ".tbn") for p in folder.iterdir()):
            continue
        image = source / (key + ".jpg")
        if target == "poster" and not image.is_file():
            image = covers / (key + ".jpg")
        if not image.is_file() or image.is_symlink() or image.stat().st_size > 32_000_000:
            continue
        # 以源文件路径和版本判断是否需要重新读图。更新前仍须通过目标摘要核验。
        output = folder / (target + ".jpg")
        info = image.stat()
        version = [str(image), info.st_ino, info.st_size, info.st_mtime_ns, info.st_ctime_ns]
        if images.get(str(output)) == version and os.path.lexists(output):
            continue
        data = image.read_bytes()
        with Image.open(io.BytesIO(data)) as img:
            if img.format != "JPEG":
                continue
            img.verify()
        yield output, data
        # 仅在调用方成功处理后记录，写入失败时下一轮必须重试。
        images[str(output)] = version


def _checkpoint(state: Path, value):
    """原子保存归属和待刷新标记，以便容器重启后接着处理。"""
    tmp = state.with_suffix(".tmp")
    tmp.write_text(json.dumps(value, ensure_ascii=False), encoding="utf-8")
    os.replace(tmp, state)


def sync(database, library, covers, metadata, state, notify):
    """历史和增量共用一次对账，变更合并成一次通知，失败时下一轮补发。"""
    saved = json.loads(state.read_text()) if state.exists() else {"files": {}, "videos": {}}
    files = saved["files"]
    videos = {}
    tracks = {}
    wrote = errors = 0
    rows, people, genres, resources = _records(database)
    snapshots = _snapshots(metadata, {normalise_code_key(row["code"]) for row in rows})
    root = library.resolve(strict=True)
    # 独立容器的 /library 缓存键已失效，切换后重新核验图片，保留相对路径记录的文件归属。
    images = {k: v for k, v in saved.get("images", {}).items() if Path(k).is_relative_to(root)}
    for row in rows:
        key = normalise_code_key(row["code"])
        if not re.fullmatch(r"[A-Za-z0-9_-]{1,80}", key) or not row["catalog_title"].strip():
            continue
        try:
            video = _video(root, row["path"])
            if video is None:
                continue
            aid = row["id"]
            videos[str(aid)] = str(video.relative_to(root))
            # 只变更字幕时也要刷新。只比较文件版本，不读取或复制用户的字幕内容。
            for track in video.parent.iterdir():
                if (track.suffix.lower() in (".srt", ".ass", ".ssa", ".vtt")
                        and (track.stem == video.stem or track.stem.startswith(video.stem + "."))
                        and not track.is_symlink() and track.is_file()):
                    stat_info = track.stat()
                    tracks[str(track.relative_to(root))] = [stat_info.st_size, stat_info.st_mtime_ns]
            for path, data in _outputs(video, row, key, people[aid], genres[aid], resources.get(aid, []),
                                      covers, snapshots[key], images):
                name = str(path.relative_to(root))
                digest = _save(path, data, files.get(name))
                if digest:
                    files[name] = digest
                    wrote += 1
        except (OSError, ValueError, Image.DecompressionBombError):
            errors += 1
    if wrote or saved["videos"] != videos or saved.get("tracks", {}) != tracks:
        saved.update(videos=videos, tracks=tracks, pending=True)
    if saved.get("pending") or images != saved.get("images"):
        saved["images"] = images
        _checkpoint(state, saved)
    if saved.get("pending"):
        notify()
        saved["pending"] = False
        _checkpoint(state, saved)
    return {"videos": len(videos), "written": wrote, "errors": errors}


def _refresh():
    """仅通知隔离网络里的新 Emby。密钥来自只读文件，不进 URL、参数和日志。"""
    token = Path("/run/secrets/emby").read_text().strip()
    with httpx.Client(trust_env=False, timeout=15) as client:
        response = client.post("http://peach-emby:8096/emby/Library/Refresh", headers={"X-Emby-Token": token})
        response.raise_for_status()


class EmbySync:
    """由 Peach 账本生命周期管理，默认关闭。复用原同步器的归属清单和待刷新记录。"""

    def __init__(self, database, covers, metadata, writable, *, library=Path("/storage/library"),
                 state=Path("/emby-state/emby.json")):
        """库和状态沿用 NAS 的绑定目录，密钥仍由刷新时读取，不进入账本。"""
        self.enabled = os.environ.get("PEACH_EMBY_SYNC") == "1"
        self.database = database
        self.covers = covers
        self.metadata = metadata
        self.library = library
        self.state = state
        self.writable = writable
        self.status = {"state": "waiting" if self.enabled else "disabled"}
        self._stop = threading.Event()
        self._guard = threading.Lock()
        self._thread = None

    def start(self):
        """仅在启用且账本激活后启动一条线程，重入时不重复调度。"""
        with self._guard:
            if not self.enabled or self._thread is not None or self._stop.is_set():
                return
            self._thread = threading.Thread(target=self._run, name="peach-emby-sync", daemon=True)
            self._thread.start()

    def stop(self):
        """立即唤醒空闲任务，等正在写入的轮次完成，再释放主服务资源。"""
        with self._guard:
            self._stop.set()
            thread = self._thread
        if thread is not None:
            thread.join()
            self.status = {"state": "stopped"}

    def _run(self):
        """首轮立即接管，之后每轮结束等待一分钟。慢盘不会堆积并行任务。"""
        while not self._stop.is_set():
            self.tick()
            if self._stop.wait(60):
                break

    def tick(self):
        """单轮失败不阻断 Peach。只暴露统计、时间和异常类型，不输出路径和响应。"""
        if not self.enabled or self._stop.is_set():
            return
        try:
            if not self.writable():
                self.status = {"state": "paused"}
                return
            # NAS 使用 Linux 文件锁，多个 Web 进程共享同一绑定目录也不会同时写 NFO。
            import fcntl
            with self.state.with_suffix(".lock").open("a") as lock:
                try:
                    fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
                except BlockingIOError:
                    self.status = {"state": "busy"}
                    return
                # 挂载缺失时不能把现有作品、封面或简介当成已删除。
                if not all(p.is_dir() for p in (self.library, self.covers, self.metadata)):
                    raise FileNotFoundError
                result = sync(self.database, self.library, self.covers, self.metadata, self.state, _refresh)
            self.status = {"state": "error" if result["errors"] else "ok", "checked_at": int(time.time()), **result}
        except Exception as exc:
            self.status = {"state": "error", "checked_at": int(time.time()), "error": type(exc).__name__}
            logging.getLogger(__name__).warning("Emby sync failed: %s", type(exc).__name__)
