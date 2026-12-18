"""从 SubtitleCat 为本地整理库补齐中文外挂字幕。手选和自动任务共用相同的文件边界。"""
from __future__ import annotations

from contextlib import closing
from datetime import UTC, datetime
import json
import os
from pathlib import Path, PureWindowsPath
import re
import secrets
import sqlite3
import subprocess
import tempfile
import threading
import time

from . import media_identity, pt_staging, settings_file, subtitle_search, subtitles
from .catalog_rules import release_code_from_text, same_release_code
from .migrations import readonly_recovery_active
from .scan import VIDEO

_QUERY = """SELECT id,code,path FROM asset WHERE location='local' AND medium='video'
    AND disposal IS NULL AND trim(code)<>'' AND NOT EXISTS
    (SELECT 1 FROM pt_asset_visibility v WHERE v.asset_id=asset.id)"""
_LOCK = threading.RLock()


def _roots():
    """只承认媒体库中显式配置的本地挂载，绝不把下载暂存区当作字幕写入根。"""
    entries = media_identity.catalog(settings_file.active())[1].values()
    staging = [p.resolve() for p in pt_staging.source_roots().values()]
    for item in entries:
        root = Path(item.get('mount') or '')
        if item['location'] != 'local' or not root.is_absolute() or root.resolve() != root:
            continue
        if any(root.is_relative_to(p) or p.is_relative_to(root) for p in staging):
            continue
        yield PureWindowsPath(item['root']), root


def _target(row):
    """按账本盘符还原路径，拒绝目录穿越和链接，绑定文件身份防止下载期间换片。"""
    code = row['code'].strip()
    if not re.fullmatch('[A-Za-z0-9_-]{3,80}', code) or not same_release_code(release_code_from_text(code), code):
        return None
    path = PureWindowsPath(row['path'])
    for declared, root in _roots():
        if not path.is_relative_to(declared):
            continue
        parts = path.relative_to(declared).parts
        if not parts or any(':' in p or p == '..' for p in parts):
            continue
        video = root.joinpath(*parts)
        if video.suffix.lower() not in VIDEO or not video.is_file() or video.resolve() != video:
            continue
        stat = video.stat()
        return (row['id'], code, video, stat.st_dev, stat.st_ino, stat.st_size, stat.st_mtime_ns)
    return None


def _embedded(video):
    """仅读本地文件头的字幕轨标签，探测失败时暂停自动下载。"""
    result = subprocess.run(['ffprobe', '-v', 'error', '-protocol_whitelist', 'file',
                             '-select_streams', 's', '-show_entries', 'stream_tags=language,title',
                             '-of', 'json', str(video)], timeout=20, capture_output=True, check=True)
    for track in json.loads(result.stdout).get('streams', []):
        tags = track.get('tags', {})
        if (tags.get('language', '').lower().split('-')[0] in ('chi', 'zho', 'zh', 'cmn')
                or re.search('中文|简体|繁体|Chinese', tags.get('title', ''), re.I)):
            return True
    return False


def _exists(video):
    """尊重已有同目录中文轨和无语言标记的同名字幕，含大小写不同的自备文件。"""
    for item in video.parent.iterdir():
        if not subtitles.subtitle_format(item.name):
            continue
        paired, method = subtitles.pair(item.name, [video.name])
        if paired and (method == subtitles.EXACT or subtitles.language_of(item.name).startswith('zh')):
            return True
    return False


def _srt(vtt):
    """从已解析的 WebVTT 恢复标准 SRT 编号和毫秒，拦截空时间轴及伪装网页。"""
    cues = []
    stamp = r'(\d{2}:[0-5]\d:[0-5]\d)\.(\d{3})'
    for block in re.split(r'\n\s*\n', vtt.strip()):
        line, _, body = block.partition('\n')
        match = re.fullmatch(stamp + ' --> ' + stamp, line)
        if not match or not body.strip():
            continue
        start, ms, end, tail = match.groups()
        if (start, ms) >= (end, tail):
            continue
        cues.append(f'{len(cues)+1}\n{start},{ms} --> {end},{tail}\n{body.strip()}\n')
    data = '\n'.join(cues)
    if not re.search('[一-鿿]', data) or re.search(r'<(?:html|script|iframe|!doctype)\b', data, re.I):
        return None
    return data.encode('utf-8')


def _publish(db, target, data):
    """先在同一目录完成写入，再以禁止覆盖的方式发布并登记。网络等待不占账本事务。"""
    aid, _, video, *_ = target
    path = video.with_suffix('.zh.srt')
    with tempfile.NamedTemporaryFile(dir=video.parent, prefix='.peach-sub-', delete=False) as f:
        tmp = Path(f.name)
        try:
            f.write(data)
            f.flush()
            os.fchmod(f.fileno(), 0o644)
            os.fsync(f.fileno())
            info = tmp.stat()
            linked = False
            try:
                with db.write_transaction() as conn:
                    row = conn.execute(_QUERY + ' AND id=?', (aid,)).fetchone()
                    if not row or _target(row) != target:
                        return 'unavailable'
                    if _exists(video):
                        return 'exists'
                    origin = PureWindowsPath(row['path'])
                    now = datetime.now(UTC).isoformat(timespec='seconds')
                    mtime = datetime.fromtimestamp(info.st_mtime, UTC).isoformat(timespec='seconds')
                    tracks = subtitles.directory_sidecars(origin.parent, {path.name: (info.st_size, mtime)}, [origin.name])
                    if conn.execute("""SELECT 1 FROM asset_subtitle WHERE location='local'
                            AND path=? COLLATE NOCASE AND asset_id<>?""", (tracks[0].path, aid)).fetchone():
                        return 'unavailable'
                    try:
                        os.link(tmp, path)
                    except FileExistsError:
                        return 'exists'
                    linked = True
                    if subtitles.record(conn, 'local', tracks, now) != (1, 0):
                        raise ValueError('subtitle pairing')
            except Exception:
                # 事务失败只清理由本次发布、且仍与临时文件同一 inode 的字幕。
                if linked and not path.is_symlink() and path.exists() and path.samefile(tmp):
                    path.unlink()
                raise
        finally:
            tmp.unlink(missing_ok=True)
    return 'saved'


class LibrarySubtitles:
    """每个实例一份候选和自动化状态。持久化仅包含资产 ID、结果和下次检查时间。"""

    def __init__(self, state):
        """搜索票据只存在进程内，重启后必须重新选片。"""
        self.state = state
        self.root = state.web_contract.follow_state_root / 'library-subtitles'
        self.choices = {}

    def configure(self, enabled):
        """管理员显式开启后才向站点发出后台查询，关闭不删除已入库的文件。"""
        self.root.mkdir(parents=True, exist_ok=True)
        flag = self.root / 'enabled'
        if enabled:
            flag.touch()
        else:
            flag.unlink(missing_ok=True)
        return self.info()

    def _jobs(self):
        """独立保存重试时钟，避免修改 Peach 账本结构。"""
        self.root.mkdir(parents=True, exist_ok=True)
        db = sqlite3.connect(self.root / 'status.sqlite', isolation_level=None)
        db.execute('CREATE TABLE IF NOT EXISTS jobs(id INTEGER PRIMARY KEY,status TEXT,due INTEGER)')
        return closing(db)

    def info(self, aid=None):
        """返回无敏感信息的开关、结果和重试时间。"""
        result = dict(enabled=(self.root / 'enabled').is_file())
        if aid is not None:
            with self._jobs() as db:
                job = db.execute('SELECT status,due FROM jobs WHERE id=?', (aid,)).fetchone()
            result.update(status=job[0] if job else 'idle', due=job[1] if job else None)
        return result

    def _ready(self):
        """后台和手动保存均不得绕过只读或恢复屏障。"""
        return (self.state.ledger_background_ready and not self.state.database.corrupted
                and not getattr(self.state.sync, 'read_only', False) and not readonly_recovery_active())

    def _resolve(self, aid):
        """重新读取影片，不接收前端传来的番号、路径或下载地址。"""
        with self.state.database.read_connection() as db:
            row = db.execute(_QUERY + ' AND id=?', (aid,)).fetchone()
        return _target(row) if row else None

    def search(self, aid):
        """过滤同番号简繁候选，搜索结果与资产、版本和语言绑定十分钟。"""
        target = self._resolve(aid)
        if not target:
            return dict(status='unavailable')
        _, code, video, *_ = target
        if _exists(video) or _embedded(video):
            return dict(status='exists')
        result = []
        for offset in range(0, 18, subtitle_search.PAGE_SIZE):
            page = subtitle_search.search(code, offset)
            for row in page['results']:
                if not subtitle_search._matches(row['title'], code):
                    continue
                for index, (_, lang) in enumerate(subtitle_search.TARGETS['zh']):
                    if lang not in row['languages']:
                        continue
                    token = secrets.token_urlsafe(24)
                    with _LOCK:
                        now = time.monotonic()
                        self.choices = {k: v for k, v in self.choices.items() if v[0] > now}
                        if len(self.choices) >= 512:
                            self.choices.pop(next(iter(self.choices)))
                        self.choices[token] = (now + 600, target, row['id'], index)
                    result.append(dict(token=token, title=row['title'][:200], language=lang))
            if result or not page['more']:
                break
        result.sort(key=lambda item: item['language'] != 'zh-Hans')
        return dict(status='found' if result else 'missing', choices=result)

    def save(self, aid, token, *, automatic=False):
        """提交前重验文件、开关和写入权限，已有字幕无需再下载。"""
        with _LOCK:
            candidate = self.choices.get(token)
        if not candidate or candidate[0] < time.monotonic() or candidate[1][0] != aid:
            return dict(status='expired')
        _, target, sid, index = candidate
        if not self._ready() or (automatic and not self.info()['enabled']) or self._resolve(aid) != target:
            return dict(status='unavailable')
        if _exists(target[2]):
            return dict(status='exists')
        data = _srt(subtitle_search.load_chinese(sid, index, target[1]))
        if not data:
            return dict(status='invalid')
        if not self._ready() or (automatic and not self.info()['enabled']):
            return dict(status='unavailable')
        return dict(status=_publish(self.state.database, target, data))

    def run(self, aid, token=None, *, automatic=False):
        """调用的统一出口。失败按类型延后，只记录状态，不记录站点内容和媒体路径。"""
        try:
            response = self.save(aid, token) if token else self.search(aid)
            if automatic and response['status'] == 'found':
                # 最多尝试三份候选，避免一份坏字幕挡住其余可用版本。
                for choice in response['choices'][:3]:
                    response = self.save(aid, choice['token'], automatic=True)
                    if response['status'] != 'invalid':
                        break
        except (subtitle_search.SubtitleSearchError, subtitles.SubtitleUndecodable):
            response = dict(status='offline')
        except (OSError, ValueError, subprocess.SubprocessError, sqlite3.Error):
            response = dict(status='failed')
        status = response['status']
        if status not in ('found', 'expired') and (automatic or status != 'unavailable'):
            delay = 86400 if status in ('missing', 'exists', 'saved', 'invalid') else 3600
            with self._jobs() as db:
                db.execute('REPLACE INTO jobs VALUES (?,?,?)', (aid, status, int(time.time()) + delay))
        return response

    def tick(self):
        """一分钟最多处理一部。缺资料的等下一轮，分卷不自动套用整片字幕。"""
        if not self.info()['enabled'] or not self._ready():
            return
        with self.state.database.read_connection() as db:
            rows = db.execute(_QUERY + """ AND trim(catalog_title)<>'' ORDER BY id""").fetchall()
        with self._jobs() as db:
            due = dict(db.execute('SELECT id,due FROM jobs'))
        # 未处理的新入库排在所有历史复查之前，其余任务按到期时间排队。
        now = time.time()
        for row in sorted(rows, key=lambda item: due.get(item['id'], -1)):
            if due.get(row['id'], 0) > now or re.search(r'(?i)[._ -](?:cd|part|disc)\s*\d+', PureWindowsPath(row['path']).stem):
                continue
            self.run(row['id'], automatic=True)
            return


def service(state):
    """同一个应用复用一组短期候选，应用重建后不复用其他实例的票据。"""
    with _LOCK:
        if not hasattr(state, 'library_subtitles'):
            state.library_subtitles = LibrarySubtitles(state)
        return state.library_subtitles
