"""按映射原子发布下载完成区，仅供播放、目录、路径转换和独立挂载巡检。"""
from __future__ import annotations

import json
import os
import threading
from dataclasses import dataclass
from hashlib import sha256
from pathlib import Path, PureWindowsPath

LOCATION = 'pt_staging'


def source_roots() -> dict[str, Path]:
    """只从运维声明读取下载根，网络请求与数据库记录都不能指定任意绝对目录。"""
    raw = os.environ.get('PEACH_PT_STAGING_ROOTS')
    data = json.loads(raw) if raw else {'downloads': '/storage/downloads/complete'}
    if not isinstance(data, dict) or any(
        not key or not isinstance(path, str) or not Path(path).is_absolute()
        or '..' in Path(path).parts or Path(path).parent == Path(path) for key, path in data.items()
    ):
        raise ValueError('invalid staging roots')
    return {key: Path(path) for key, path in data.items()}


@dataclass(frozen=True)
class StagingRoot:
    """一个下载根只能属于一个目标库；不同下载器可复用同一根。"""

    root_id: str
    library_id: str
    path: Path

    @property
    def declared(self) -> str:
        """逻辑根不随 NAS 挂载位置变化，且根 ID 中的路径字符不会进入账本。"""
        return 'P:\\PeachPT\\' + sha256(self.root_id.encode()).hexdigest()[:32]


def _overlap(a, b) -> bool:
    """同时拒绝同根、子目录和父目录。"""
    return a.is_relative_to(b) or b.is_relative_to(a)


def _build_roots(mappings, config, sources) -> tuple[StagingRoot, ...]:
    """按持久库标识构造一整代映射，逻辑路径和实际挂载分别检查。"""
    from .media_identity import catalog
    _, stored = catalog(config)
    physical = [Path(r['mount']).resolve() for r in stored.values()
                if r.get('mount') and Path(r['mount']).is_absolute()]
    logical = [PureWindowsPath(r['root']) for r in stored.values()]
    result = {}
    for key, target in mappings:
        if key in stored or key not in sources or target not in stored:
            raise ValueError('unknown staging or library root')
        path = Path(sources[key])
        if not path.is_absolute() or path.parent == path or '..' in path.parts:
            raise ValueError('invalid staging directory')
        root = StagingRoot(key, stored[target]['library_id'], path.resolve())
        if key in result:
            if result[key] != root:
                raise ValueError('conflicting staging library')
            continue
        if (any(_overlap(root.path, other) for other in physical)
                or any(_overlap(PureWindowsPath(root.declared), other) for other in logical)):
            raise ValueError('staging root overlap')
        result[key] = root
        physical.append(root.path)
        logical.append(PureWindowsPath(root.declared))
    return tuple(result.values())


class StagingRootsRegistry:
    """串行构造映射，读者只观察不可变快照，不等待磁盘探测。"""

    def __init__(self):
        """与单进程账本服务同生命周期。"""
        self._lock = threading.RLock()
        self._roots: tuple[StagingRoot, ...] = ()
        self._monitor = None

    def refresh(self, database, *, config=None, sources=None, monitor=None) -> None:
        """启动、映射提交和重新载入时调用，保留旧版本绑定以继续为在途任务服务。"""
        from . import settings_file
        with self._lock:
            with database.read_connection() as conn:
                mappings = conn.execute('SELECT DISTINCT source_root_id,library_root_id FROM pt_path_mapping '
                                        'ORDER BY source_root_id,library_root_id').fetchall()
            roots = _build_roots(mappings, config or settings_file.active(),
                                 source_roots() if sources is None else sources) if mappings else ()
            if monitor is not None:
                self._monitor = monitor
            if self._monitor is not None and (roots or self._roots):
                self._monitor.set_staging_roots(roots)
            self._roots = roots

    def clear(self) -> None:
        """应用停机时撤销临时根目录的授权。"""
        with self._lock:
            if self._monitor is not None and self._roots:
                self._monitor.set_staging_roots(())
            self._roots = ()
            self._monitor = None

    def roots(self) -> tuple[StagingRoot, ...]:
        """一次读取同一代全部根。"""
        return self._roots

    def source_root(self, source_root_id: str) -> Path:
        """只解析已绑定的下载根。"""
        for root in self._roots:
            if root.root_id == source_root_id:
                return root.path
        raise KeyError(source_root_id)

    def resolve(self, raw) -> tuple[StagingRoot, tuple[str, ...]] | None:
        """账本路径按完整组件匹配，禁止通过父目录或另一个盘符越界。"""
        candidate = PureWindowsPath(raw)
        for root in self._roots:
            prefix = PureWindowsPath(root.declared)
            if candidate.is_relative_to(prefix):
                tail = candidate.relative_to(prefix).parts
                if '..' not in tail and not any(':' in part for part in tail):
                    return root, tail
        return None

    def require_online(self, path) -> None:
        """写入资产前执行挂载哨兵的同步检查。"""
        if self._monitor is not None:
            self._monitor.require_mount_writable(path)


REGISTRY = StagingRootsRegistry()
