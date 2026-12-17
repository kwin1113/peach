"""PT 做种防线。每次危险操作读取同一个 SQLite 快照，不凭下载器在线状态解除保护。"""
from __future__ import annotations

from collections.abc import Callable
from contextlib import closing
import json
import os
from pathlib import Path, PureWindowsPath
import sqlite3
import stat

from .migrations import readonly_recovery_active, readonly_uri
from .platform import translate_ledger_path
from .user_messages import UserPermissionError

_BINDING: tuple[Path, Callable[[str], Path]] | None = None
PROTECTED = 'errors.pt.protected'


def configure(database: Path, source_root: Callable[[str], Path]) -> None:
    """运行时一次发布账本和解析器，不能把两个服务实例的映射混用。"""
    global _BINDING
    _BINDING = (Path(database), source_root)


def reset() -> None:
    """运行时退出后释放实例引用，不把临时账本带入另一个应用。"""
    global _BINDING
    _BINDING = None


def _path(raw) -> Path:
    """路径比较按本机挂载进行，账本 Windows 路径只读转换。"""
    return translate_ledger_path(raw) if isinstance(raw, str) else Path(raw)


def _absolute(value) -> Path:
    """持久化的本地路径必须可独立解释，遇到错误路径不能降级为无保护。"""
    path = _path(value)
    if not path.is_absolute() or '..' in path.parts:
        raise ValueError('invalid protection path')
    return path


def _targets(raw):
    """在途整理的正片、字幕及逐项临时目标都由清单保护。"""
    items = json.loads(raw)
    if isinstance(items, dict):
        items = items['items']
    for item in items:
        yield _absolute(item.get('target_path') or item.get('target_abs_path') or item['library_path'])


def _known_roots(connection, resolver):
    """映射按版本冻结，不能仅保护最新版本，也不能把远端路径直接当本地路径。"""
    roots = {}
    for mapping_id, key in connection.execute('SELECT id,source_root_id FROM pt_path_mapping'):
        if resolver is None:
            raise ValueError('PT staging not initialized')
        roots[mapping_id] = _absolute(resolver(key))
    return roots


class FileProtectionGuard:
    """一次操作一个快照。调用方传入账本或连接，服务运行期也可使用 configure 的绑定。"""

    def __init__(self, database=None):
        """读取当前映射、未决清单、落地血缘及未登记的整理目标。数据库错误时拒绝操作。"""
        self.ready = False
        self.roots = set()
        self.files = set()
        self.assets = set()
        self.targets = set()
        self.derived = {}
        self._identities = None
        if readonly_recovery_active():
            return
        binding = _BINDING
        default, resolver = binding if binding else (None, None)
        database = database if database is not None else default
        try:
            if isinstance(database, sqlite3.Connection):
                self._load(database, resolver)
            elif database is not None:
                with closing(sqlite3.connect(readonly_uri(Path(database).resolve()), uri=True, timeout=1)) as db:
                    # T2→T3 在一笔事务切换，独立 SELECT 之间不得看到两个版本。
                    db.execute('BEGIN')
                    self._load(db, resolver)
            # 无服务绑定的底层 IO 子进程只负责二次校验文件身份，主进程先完成账本检查。
            self.ready = True
        except (sqlite3.Error, OSError, KeyError, RuntimeError, TypeError, ValueError, AttributeError):
            self.ready = False

    def _load(self, db, resolver):
        """旧库完全无 PT 表时仅执行文件安全检查；部分迁移不完整则闭锁。"""
        if not db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name GLOB 'pt_*'").fetchone():
            if _BINDING is not None:
                raise ValueError('PT schema not ready')
            return
        roots = _known_roots(db, resolver)
        self.roots.update(roots.values())
        for mapping_id, raw in db.execute(
                "SELECT mapping_id,manifest_json FROM pt_download_intent "
                "WHERE submission_state IN ('submitting','submit_unknown') "
                "OR (submission_state='blocked' AND submit_attempt_id IS NOT NULL)"):
            for item in json.loads(raw)['files']:
                relative = PureWindowsPath(item['source_rel_path'])
                if relative.anchor or '..' in relative.parts or not relative.parts:
                    raise ValueError('unsafe manifest')
                self.files.add(roots[mapping_id].joinpath(*relative.parts))
        for asset, source, target, created in db.execute(
                "SELECT asset_id,source_abs_path,library_path,created_here FROM pt_task_file"):
            source = _absolute(source)
            self.files.add(source)
            if asset is not None:
                self.assets.add(asset)
            if target and created:
                self.derived[_absolute(target)] = (source, asset)
        for (raw,) in db.execute("SELECT items_json FROM pt_organization_plan "
                                 "WHERE organization_state IN ('planned','writing','verified')"):
            self.targets.update(_targets(raw))

    def covers(self, path, *, subtree=False):
        """只做路径比较，供目录枚举、扫描和删空目录的批量过滤。"""
        if not self.ready:
            return True
        path = _path(path)
        if path in self.targets or path in self.files or any(
                path.is_relative_to(root) for root in self.roots):
            return True
        return subtree and any(p.is_relative_to(path) for p in self.files | self.roots | self.targets)

    def _source_identities(self):
        """按设备及 inode 识别不同挂载前缀指向同一个对象；原件缺失不释放其路径。"""
        if self._identities is None:
            identities = set()
            for path in self.files:
                try:
                    info = path.stat()
                except FileNotFoundError:
                    continue
                identities.add((info.st_dev, info.st_ino))
            self._identities = identities
        return self._identities

    def _unsafe(self, path, *, asset_id=None, purge=False, recursive=False):
        """只有有创建证据且仍与原件同 inode 的派生链接允许仅删该目录项。"""
        if self.covers(path, subtree=True):
            return True
        try:
            info = path.stat(follow_symlinks=False)
        except FileNotFoundError:
            return asset_id in self.assets
        if stat.S_ISLNK(info.st_mode) or self.covers(path.resolve(strict=True), subtree=True):
            return True
        if stat.S_ISDIR(info.st_mode):
            return recursive and any(self._unsafe(child, recursive=True) for child in path.iterdir())
        if not stat.S_ISREG(info.st_mode):
            return True
        if purge and path in self.derived and info.st_nlink > 1:
            source, owner = self.derived[path]
            if owner == asset_id and source != path and os.path.samestat(source.stat(), info):
                return False
        return (asset_id in self.assets or info.st_nlink > 1
                or (info.st_dev, info.st_ino) in self._source_identities())

    def protected(self, path=None, *, asset_id=None, recursive=False, purge=False):
        """目录改名检查所有后代。stat、链接解析或子树遍历异常时拒绝变更。"""
        if not self.ready:
            return True
        if not path:
            return asset_id in self.assets
        try:
            return self._unsafe(_path(path), asset_id=asset_id, recursive=recursive, purge=purge)
        except (OSError, ValueError, RuntimeError):
            return True

    def require(self, path, **kwargs):
        """批量操作把拒绝转换为逐项可读错误，保留文件及账本。"""
        if self.protected(path, **kwargs):
            raise UserPermissionError(PROTECTED)


def is_transient_media_file(path, guard: FileProtectionGuard | None = None) -> bool:
    """扫描和推送发现共享临时文件、未完成区、做种原件与在途整理过滤。"""
    name = str(path).replace('\\', '/').casefold()
    if name.endswith(('.!qb', '.part', '.tmp')) or '/downloads/incomplete/' in f'/{name}/':
        return True
    return (guard or FileProtectionGuard()).covers(path)
