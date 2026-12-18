"""从 SubtitleCat 为本地整理库补齐中文外挂字幕。手选和自动任务共用相同的文件边界。"""
from __future__ import annotations

from contextlib import closing
from datetime import UTC, datetime
from dataclasses import dataclass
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

from . import media_identity, pt_staging, settings_file, subtitle_memory, subtitle_ranking, subtitle_search, subtitles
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


def _inventory(video):
    """按内容复用既有同片 SRT，跳过链接和大文件，任何自备文件都不会被改写。"""
    by_digest = {}
    occupied = set()
    for path in video.parent.iterdir():
        occupied.add(path.name.casefold())
        if (path.suffix.lower() != '.srt' or path.is_symlink() or not path.is_file()
                or path.stat().st_size > subtitle_search.MAX_BYTES):
            continue
        paired, kind = subtitles.pair(path.name, [video.name])
        if paired and kind in (subtitles.EXACT, subtitles.SUFFIX):
            by_digest.setdefault(subtitle_ranking.fingerprint(path.read_bytes()), path)
    return occupied, by_digest


def _publish(db, target, entries, existing):
    """同一批次先写临时文件，在一次事务内逐个禁止覆盖地发布。失败只清理本次建立的链接。"""
    aid, _, video, *_ = target
    if not existing and _exists(video):
        return dict(status='exists')
    occupied, known = _inventory(video)
    # 首选轨沿用历史命名，备选轨带有独立编号，便于 Emby 区分语言相同的版本。
    # Emby 4.7 把 zh 解释为简体。繁体使用该实例识别的 cht，编号跨语种共享。
    slots = (n for n in range(1, 100) if all(
        video.with_suffix(('' if n == 1 else f'.SC{n:02d}') + lang).name.casefold() not in occupied
        for lang in ('.zh.srt', '.cht.srt', '.chs.srt')))
    pending = []
    retained = []
    with tempfile.TemporaryDirectory(dir=video.parent, prefix='.peach-sub-') as tmp:
        for choice, data in entries:
            path = known.get(subtitle_ranking.fingerprint(data))
            if path is None:
                slot = next(slots, None)
                if slot is None:
                    return dict(status='unavailable')
                suffix = '.cht.srt' if choice['language'] == 'zh-Hant' else '.zh.srt'
                path = video.with_suffix(('' if slot == 1 else f'.SC{slot:02d}') + suffix)
                staged = Path(tmp) / str(len(pending))
                with staged.open('xb') as f:
                    f.write(data)
                    f.flush()
                    os.fchmod(f.fileno(), 0o644)
                    os.fsync(f.fileno())
                pending.append((staged, path))
            retained.append(path.name)
        linked = []
        try:
            with db.write_transaction() as conn:
                row = conn.execute(_QUERY + ' AND id=?', (aid,)).fetchone()
                if not row or _target(row) != target:
                    return dict(status='unavailable')
                if not existing and _exists(video):
                    return dict(status='exists')
                origin = PureWindowsPath(row['path'])
                now = datetime.now(UTC).isoformat(timespec='seconds')
                stats = {}
                for staged, path in pending:
                    info = staged.stat()
                    mtime = datetime.fromtimestamp(info.st_mtime, UTC).isoformat(timespec='seconds')
                    stats[path.name] = (info.st_size, mtime)
                tracks = subtitles.directory_sidecars(origin.parent, stats, [origin.name])
                for track in tracks:
                    if conn.execute("""SELECT 1 FROM asset_subtitle WHERE location='local'
                            AND path=? COLLATE NOCASE AND asset_id<>?""", (track.path, aid)).fetchone():
                        return dict(status='unavailable')
                for staged, path in pending:
                    os.link(staged, path)
                    linked.append((staged, path))
                if tracks and subtitles.record(conn, 'local', tracks, now) != (len(pending), 0):
                    raise ValueError('subtitle pairing')
        except Exception:
            for staged, path in linked:
                if not path.is_symlink() and path.exists() and path.samefile(staged):
                    path.unlink()
            raise
    # 只保留本地播放标识和评分依据，避免将下载票据、路径或站点标题带入持久层。
    versions = []
    for name, (choice, _) in zip(retained, entries):
        variant = re.search(r'\.SC(\d{2})\.(?:zh|cht)\.srt$', name, re.I)
        details = {k: choice[k] for k in ('language', 'score', 'coverage', 'lines', 'recommended')}
        versions.append(dict(details, key=subtitles.file_key(name), version=variant[1] if variant else '01'))
    return dict(status='saved', added=len(pending), retained=len(retained), versions=versions)


@dataclass(frozen=True)
class Batch:
    """同一批候选与目标文件绑定。票据只允许保存已经评分的字节。"""
    expires: float
    target: tuple
    choices: list
    existing: bool


class LibrarySubtitles:
    """每个实例一份候选和自动化状态。持久化仅包含资产 ID、结果和下次检查时间。"""

    def __init__(self, state):
        """搜索票据只存在进程内，重启后必须重新选片。"""
        self.state = state
        self.root = state.web_contract.follow_state_root / 'library-subtitles'
        self.batches = {}
        self.busy = set()

    def configure(self, enabled, limit=None):
        """管理员显式开启后才向站点发出后台查询，关闭不删除已入库的文件。"""
        self.root.mkdir(parents=True, exist_ok=True)
        if limit is not None:
            if type(limit) is not int or not 1 <= limit <= subtitle_ranking.MAX_LIMIT:
                raise ValueError('subtitle limit')
            with self._jobs() as db:
                db.execute("REPLACE INTO preferences VALUES ('limit', ?)", (limit,))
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
        db.execute('CREATE TABLE IF NOT EXISTS preferences(name TEXT PRIMARY KEY,value INTEGER)')
        db.execute('CREATE TABLE IF NOT EXISTS versions(id INTEGER PRIMARY KEY,summary TEXT)')
        return closing(db)

    def info(self, aid=None):
        """返回无敏感信息的开关、结果和重试时间。"""
        result = dict(enabled=(self.root / 'enabled').is_file())
        with self._jobs() as db:
            pref = db.execute("SELECT value FROM preferences WHERE name='limit'").fetchone()
            result['limit'] = pref[0] if pref else subtitle_ranking.DEFAULT_LIMIT
            if aid is not None:
                job = db.execute('SELECT status,due FROM jobs WHERE id=?', (aid,)).fetchone()
                versions = db.execute('SELECT summary FROM versions WHERE id=?', (aid,)).fetchone()
                result['versions'] = json.loads(versions[0]) if versions else []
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

    def _duration(self, aid, video):
        """先取账本探测值，释放数据库连接后再决定是否调用 ffprobe。"""
        with self.state.database.read_connection() as db:
            row = db.execute('SELECT duration FROM asset WHERE id=?', (aid,)).fetchone()
        return subtitle_ranking.duration(video, row[0] if row else None)

    def _allowed(self, automatic):
        """每次外部请求前检查是否仍允许继续，避免停用后继续取文件。"""
        return self._ready() and (not automatic or (self.root / 'enabled').is_file())

    def _candidates(self, code, limit, automatic):
        """跨批补足预算。相同详情和语种只计一次，优先考察不同来源的简体字幕。"""
        seen = set()
        sources = []
        for offset in range(0, 60, subtitle_search.PAGE_SIZE):
            if not self._allowed(automatic):
                break
            try:
                page = subtitle_search.search(code, offset)
            except subtitle_search.SubtitleSearchError:
                if not sources:
                    raise
                break
            for row in page['results']:
                if not subtitle_search._matches(row['title'], code):
                    continue
                for index, (_, lang) in enumerate(subtitle_search.TARGETS['zh']):
                    identity = (row['id'], index)
                    if lang not in row['languages'] or identity in seen:
                        continue
                    seen.add(identity)
                    sources.append((identity, dict(title=row['title'][:200], language=lang)))
            if len(sources) >= limit or not page['more']:
                break
        sources.sort(key=lambda item: item[0][1])
        return sources[:limit]

    def _remember(self, target, ranked, existing):
        """手动确认不再二次请求站点。最多缓存 10 分钟、64 MiB，按批淘汰。"""
        now = time.monotonic()
        with _LOCK:
            self.batches = {k: v for k, v in self.batches.items() if v.expires > now}
            key = secrets.token_urlsafe(18)
            for index, (choice, _) in enumerate(ranked):
                choice['token'] = f'{key}.{index}'
            self.batches[key] = Batch(now + 600, target, ranked, existing)
            while len(self.batches) > 1 and (len(self.batches) > 32 or
                    sum(len(data) for batch in self.batches.values() for _, data in batch.choices) > 64 * 1024**2):
                self.batches.pop(next(iter(self.batches)))

    def search(self, aid, *, automatic=False, refresh=False):
        """下载、校验及评分。坏文件或单次请求失败不阻止其余候选。"""
        target = self._resolve(aid)
        if not target or not self._allowed(automatic):
            return dict(status='unavailable')
        _, code, video, *_ = target
        existing = _exists(video)
        if not refresh and (existing or _embedded(video)):
            return dict(status='exists')
        limit = self.info()['limit']
        entries = []
        attempted = failures = 0
        for (sid, index), choice in self._candidates(code, limit, automatic):
            if not self._allowed(automatic):
                return dict(status='unavailable')
            attempted += 1
            try:
                data = _srt(subtitle_search.load_chinese(sid, index, code))
            except (subtitle_search.SubtitleSearchError, subtitles.SubtitleUndecodable):
                failures += 1
                continue
            if data:
                entries.append((choice, data))
        ranked = subtitle_ranking.rank(entries, self._duration(aid, video)) if entries else []
        if ranked:
            self._remember(target, ranked, existing)
        status = 'found' if ranked else 'offline' if failures else 'invalid' if attempted else 'missing'
        return dict(status=status, choices=[choice for choice, _ in ranked], attempted=attempted, limit=limit)

    def save(self, aid, token, *, automatic=False, keep_all=False):
        """只接受当前作品的短期候选，重新确认文件身份及写入权限。"""
        with _LOCK:
            batch = self.batches.get(token.partition('.')[0])
        if not batch or batch.expires < time.monotonic() or batch.target[0] != aid:
            return dict(status='expired')
        selected = next((entry for entry in batch.choices if entry[0]['token'] == token), None)
        if not selected:
            return dict(status='expired')
        if not self._allowed(automatic) or self._resolve(aid) != batch.target:
            return dict(status='unavailable')
        entries = [selected]
        if keep_all:
            entries.extend(item for item in batch.choices if item is not selected)
        result = _publish(self.state.database, batch.target, entries, batch.existing)
        if result['status'] == 'saved':
            selected_key = result['versions'][0]['key']
            prior = self.info(aid)['versions']
            # 单独选用其它轨时保留之前的评估记录，不把手选误报为评分第一。
            known = {v['key'] for v in result['versions']}
            for old in prior:
                if old['key'] not in known:
                    if selected[0]['recommended']:
                        old['recommended'] = False
                    result['versions'].append(old)
            with self._jobs() as db:
                db.execute('REPLACE INTO versions VALUES (?,?)', (aid, json.dumps(result['versions'])))
            if not automatic:
                # 手选仅改变播放器选轨记忆，不覆盖原文件或更改续播位置。
                memory = subtitle_memory.SubtitleMemory(self.root.parent / 'player-subtitles', f'item:{aid}')
                memory.update('sidecar:' + selected_key)
        return result

    def run(self, aid, token=None, *, automatic=False, keep_all=False):
        """同片内部串行，不把外部请求放在全局锁或账本事务内。"""
        with _LOCK:
            if aid in self.busy:
                return dict(status='busy')
            self.busy.add(aid)
        try:
            return self._run(aid, token, automatic, keep_all)
        finally:
            with _LOCK:
                self.busy.discard(aid)

    def _run(self, aid, token, automatic, keep_all):
        """记录各类结果及下次重试时间，手动操作不受定时器限制。"""
        try:
            response = self.save(aid, token, keep_all=keep_all) if token else self.search(
                aid, automatic=automatic, refresh=not automatic)
            if automatic and response['status'] == 'found':
                response = self.save(aid, response['choices'][0]['token'], automatic=True, keep_all=True)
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
        if not self._allowed(True):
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
