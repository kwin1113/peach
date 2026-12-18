"""PT 原地索引与独立可见性。文件检查在写事务外进行。"""
from __future__ import annotations

import json
import ntpath
import os
import re
import stat
from dataclasses import dataclass
from datetime import UTC, datetime
from pathlib import Path, PureWindowsPath

from . import catalog_rules, subtitles
from .file_identity import FileIdentityIndex, fingerprint
from .platform import staging_ledger_path
from .pt_staging import LOCATION

from .pt_types import NOT_FOUND, V1Error


def _now() -> str:
    """PT 写入统一使用 UTC 毫秒时间。"""
    return datetime.now(UTC).isoformat(timespec='milliseconds').replace('+00:00', 'Z')


def apply_visibility(connection, asset_id: int, hidden: bool, reason: str | None = None) -> bool:
    """在调用者事务内幂等修改展示范围，保留首次隐藏理由及时间。"""
    if not connection.execute('SELECT 1 FROM asset WHERE id=?', (asset_id,)).fetchone():
        raise V1Error(NOT_FOUND, status_code=404)
    if hidden:
        return connection.execute(
            'INSERT INTO pt_asset_visibility(asset_id,hidden_reason,hidden_at) VALUES(?,?,?) '
            'ON CONFLICT(asset_id) DO NOTHING', (asset_id, reason, _now())).rowcount > 0
    return connection.execute('DELETE FROM pt_asset_visibility WHERE asset_id=?', (asset_id,)).rowcount > 0


def set_visibility(database, asset_id: int, hidden: bool, reason: str | None = None) -> bool:
    """提交实际变化后才通知缓存，状态与下载任务及回收站完全分离。"""
    with database.write_transaction(notify=False) as connection:
        changed = apply_visibility(connection, asset_id, hidden, reason)
    if changed:
        database.after_commit()
    return changed


@dataclass(frozen=True)
class SourceFile:
    """从映射、远端清单和本地文件三方检验得到的可读文件。"""

    file_id: int
    path: Path
    ledger_path: str
    info: os.stat_result

    @property
    def mtime(self):
        """文件时间按旧资产格式保留到秒。"""
        return datetime.fromtimestamp(self.info.st_mtime, UTC).isoformat(timespec='seconds')


def binding(database, task_id: int):
    """取回 T3 已绑定的不可变映射版本和文件清单。观察任务不自动认领。"""
    with database.read_connection() as c:
        return read_binding(c, task_id)


def read_binding(c, task_id):
    """复用当前事务读取血缘，原生任务保持原来真实的提交凭据。"""
    spec = c.execute(
        "SELECT i.id intent_id,i.target_id,i.strategy,i.budget_json,"
        "m.remote_root,m.source_root_id,t.library_id,t.code_key,t.target_state "
        "FROM pt_download_intent i JOIN pt_path_mapping m ON m.id=i.mapping_id "
        "JOIN pt_target t ON t.id=i.target_id WHERE i.client_task_id=? "
        "AND i.submission_state='submitted' ORDER BY i.id LIMIT 1", (task_id,)).fetchone()
    files = c.execute("SELECT * FROM pt_task_file WHERE client_task_id=? ORDER BY file_index",
                      (task_id,)).fetchall()
    if not spec:
        spec = c.execute(
            "SELECT NULL intent_id,NULL target_id,'index_in_place' strategy,b.binding_json budget_json,"
            "m.remote_root,m.source_root_id,json_extract(b.binding_json,'$.library_id') library_id,"
            "json_extract(b.binding_json,'$.code_key') code_key,json_extract(b.binding_json,'$.index_state') target_state "
            "FROM pt_import_binding b JOIN pt_path_mapping m ON m.id=b.mapping_id "
            "WHERE b.client_task_id=?", (task_id,)).fetchone()
    return spec, files


def consistent(spec, files, snapshot) -> bool:
    """回读时按种子文件索引与下载器索引对照匹配，拒绝同哈希换代或被移动的任务。"""
    budget = json.loads(spec['budget_json'] or '{}')
    # 纯 v2 不能只核对下载器的 40 位截断值；混合种子必须两部分身份都稳定。
    if 'infohash_v2' in budget and (budget['infohash_v2'] != snapshot.infohash_v2
            or budget['info_hash'] != snapshot.info_hash or budget['hash_version'] != snapshot.hash_version
            or snapshot.hash_version == 3 and snapshot.infohash_v1 != snapshot.info_hash):
        return False
    if budget.get('task_added_at') and budget['task_added_at'] != snapshot.added_at:
        return False
    if not snapshot.save_root or snapshot.save_root.rstrip('/') != spec['remote_root'].rstrip('/'):
        return False
    # T3 已清除重复清单。名字和填充标志来自血缘表，原始大小和远端索引来自 T3 回执。
    expected = budget.get('file_sizes', {})
    indices = budget.get('remote_indices', {})
    entries = {entry.index: entry for entry in snapshot.files}
    if not files or len(entries) != len(snapshot.files) or len(expected) != len(files):
        return False
    for row in files:
        index = str(row['file_index'])
        if index not in expected:
            return False
        if row['is_padding'] and index not in indices:
            # 省略的填充项不能按原索引取出下一条正片。
            continue
        entry = entries.pop(indices.get(index), None)
        if entry is None or entry.name != row['source_rel_path'] or entry.size != expected[index]:
            return False
    return not entries


def inspect_sources(registry, spec, files, snapshot, *, sidecars=False) -> list[SourceFile]:
    """仅接受原映射下稳定、完整、已选择的普通文件，不沿符号链接到达另一目录。"""
    root = registry.source_root(spec['source_root_id'])
    if not any(r.path == root and r.library_id == spec['library_id'] for r in registry.roots()):
        raise ValueError('target library changed')
    registry.require_online(root)
    entries = {entry.name: entry for entry in snapshot.files}
    result, seen = [], set()
    for row in files:
        if row['is_padding']:
            continue
        name = row['source_rel_path']
        entry = entries[name]
        path = root / name
        if not entry.selected:
            continue
        if (not path.is_relative_to(root) or path != Path(row['source_abs_path']) or not name
                or name.casefold() in seen or entry.size != entry.completed or 'incomplete' in path.parts):
            raise ValueError('incomplete or conflicting source')
        seen.add(name.casefold())
        ledger = staging_ledger_path(path)
        info = path.stat(follow_symlinks=False)
        if not stat.S_ISREG(info.st_mode) or info.st_size != entry.size or not fingerprint(info):
            raise ValueError('unexpected file identity')
        companion = sidecars and path.suffix.lower() in ('.nfo', '.jpg', '.jpeg', '.png', '.tbn')
        if (path.suffix.lower() not in catalog_rules.VIDEO_EXTENSIONS and not companion
                and not subtitles.subtitle_format(path.name)):
            continue
        if path.suffix.lower() == '.strm' or not info.st_size:
            continue
        with path.open('rb') as stream:
            if not stream.read(1) or fingerprint(os.fstat(stream.fileno())) != fingerprint(info):
                raise ValueError('unstable source')
        result.append(SourceFile(row['id'], path, ledger, info))
    return result


# 只剥离带分隔符的明确版本/分辨率，保留 CD、分卷字母和其他不确定的尾部。
_PT_VERSION_TAIL = re.compile(r"(?:[-_. ](?:c|ch|uc|中字|中文字幕|[48]k|720p|1080p|2160p|4320p))+$", re.I)


def video_part(path: Path) -> str:
    """入库与硬链接目标统一识别，例如 ABC-123-C 是单片，ABC00123_2_8K 是第二卷。"""
    stem = _PT_VERSION_TAIL.sub("", path.stem)
    return catalog_rules.part_marker(stem + path.suffix)


def main_files(candidates: list[SourceFile], code: str) -> list[SourceFile]:
    """稳定番号并且分卷连续才可自动入库，不按体积猜测正片。"""
    videos = [f for f in candidates if f.path.suffix.lower() in catalog_rules.VIDEO_EXTENSIONS
              and not catalog_rules.is_local_extra(f.path.name, f.ledger_path)]
    keyed = []
    for item in videos:
        parsed = catalog_rules.release_code_from_filename(item.path.name)
        if not parsed or catalog_rules.normalise_code_key(parsed) != catalog_rules.normalise_code_key(code):
            return []
        marker = video_part(item.path)
        if marker and not marker.isdecimal():
            return []
        keyed.append((int(marker or 0), item))
    if len(keyed) == 1 and keyed[0][0] in (0, 1):
        return videos
    if len({item.path.parent for item in videos}) != 1:
        return []
    keyed.sort(key=lambda pair: pair[0])
    if [n for n, _ in keyed] != list(range(1, len(keyed) + 1)):
        return []
    return [item for _, item in keyed]


def _subtitles(conn, candidates, videos, now):
    """只消费清单内同目录匹配的字幕，不将附件注册为独立资产。"""
    for parent in {PureWindowsPath(item.ledger_path).parent for item in videos}:
        names = [item.path.name for item in videos if PureWindowsPath(item.ledger_path).parent == parent]
        stats = {f.path.name: (f.info.st_size, f.mtime) for f in candidates
                 if PureWindowsPath(f.ledger_path).parent == parent}
        matching = [s for s in subtitles.directory_sidecars(parent, stats, names) if s.video and s.pairing != 'code']
        subtitles.record(conn, LOCATION, matching, now)


def _bind(conn, item, code, now):
    """只插入新资产，保留同路径已登记的人工字段和续播；歧义目录拒绝自动改绑。"""
    previous = conn.execute("SELECT id,path,size,medium,disposal FROM asset WHERE location=? AND path=? COLLATE NOCASE",
                            (LOCATION, item.ledger_path)).fetchall()
    if previous:
        asset_id, path, size, medium, disposal = previous[0]
        if len(previous) != 1 or path != item.ledger_path or size != item.info.st_size or medium != 'video' or disposal:
            raise ValueError('ambiguous asset')
    else:
        asset_id = conn.execute(
            "INSERT INTO asset(location,path,name,medium,code,size,mtime,first_seen,last_seen) "
            "VALUES(?,?,?,'video',?,?,?,?,?)", (LOCATION, item.ledger_path, ntpath.basename(item.ledger_path),
                                                code, item.info.st_size, item.mtime, now, now)).lastrowid
    changed = conn.execute(
        "UPDATE pt_task_file SET asset_id=?,is_main=1,updated_at=? WHERE id=? AND asset_id IS NULL "
        "AND source_abs_path=?", (asset_id, now, item.file_id, str(item.path))).rowcount
    if not changed:
        raise ValueError('file binding changed')
    return asset_id


def _advance_index(conn, task, spec, state, now):
    """原生意图更新关联目标，独立导入只更新对应授权中的登记状态。"""
    if spec['target_id'] is not None:
        conn.execute("UPDATE pt_target SET target_state=?,revision=revision+1,updated_at=? "
                     "WHERE id=? AND target_state='reserved'", (state, now, spec['target_id']))
    else:
        conn.execute("UPDATE pt_import_binding SET binding_json=json_set(binding_json,'$.index_state',?),"
                     "updated_at=? WHERE client_task_id=? AND binding_json=?",
                     (state, now, task['id'], spec['budget_json']))


def _register(database, task, spec, candidates, videos):
    """写锁内只核对代次并登记视频、字幕和目标，文件身份缓存放在提交之后。"""
    identities = FileIdentityIndex(database.db_path)
    now = _now()
    with database.write_transaction() as conn:
        conn.execute("BEGIN IMMEDIATE")
        current = conn.execute(
            "SELECT 1 FROM pt_client_task t JOIN pt_downloader d ON t.downloader_id=d.id "
            "WHERE t.id=? AND t.active_flag=1 AND t.missing_flag=0 AND d.enabled=1 AND t.revision=? "
            "AND t.ownership!='adopted_observe' AND t.downloader_generation=d.generation "
            "AND t.download_state='completed'", (task['id'], task['revision'])).fetchone()
        if not current:
            raise ValueError('task changed')
        bound = [_bind(conn, item, spec['code_key'], now) for item in videos]
        # 把采集回执同资产一起提交，避免提交后停电导致永久漏采。回调只负责唤醒。
        from .pt_metadata import register
        for asset_id in bound:
            register(conn, asset_id)
        _subtitles(conn, candidates, videos, now)
        for item in videos:
            identities.observe(conn, LOCATION, item.ledger_path, item.path, item.info)
        _advance_index(conn, task, spec, 'satisfied', now)
    identities.save()
    return bound


class Ingest:
    """在两次轮询之间保存文件指纹，重启后重新计时。"""

    def __init__(self, database, registry, on_ingested=None):
        """回调只消费已经提交的新绑定。"""
        self.db, self.registry, self.on_ingested = database, registry, on_ingested
        self.samples = {}

    def forget(self, task_id):
        """失去完整性证据时清除待核验状态。"""
        self.samples.pop(task_id, None)

    def observe(self, task, spec, files, snapshot, now: float) -> bool:
        """返回是否需要五秒后快速复查；不持写锁等待磁盘和下载器。"""
        key = task['id']
        # 硬链接同样先登记原件。链接失败时仍能播放，成功后沿用原资产 ID。
        if (not spec or spec['strategy'] not in ('index_in_place', 'hardlink') or spec['target_state'] != 'reserved'
                or task['ownership'] == 'adopted_observe' or any(f['asset_id'] for f in files)
                or snapshot.download_state != 'completed' or snapshot.error_kind):
            self.forget(key)
            return False
        candidates = inspect_sources(self.registry, spec, files, snapshot)
        videos = main_files(candidates, spec['code_key'])
        if not videos:
            self.forget(key)
            with self.db.write_transaction(notify=False) as conn:
                _advance_index(conn, task, spec, 'review', _now())
            return False
        signature = [(item.file_id, item.ledger_path, fingerprint(item.info)) for item in candidates]
        previous, since = self.samples.get(key, (None, 0))
        if previous != signature:
            self.samples[key] = (signature, now)
            return True
        if now - since < 5:
            return True
        bound = _register(self.db, task, spec, candidates, videos)
        self.forget(key)
        if self.on_ingested:
            for asset_id in bound:
                self.on_ingested(asset_id)
        return False
