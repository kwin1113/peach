"""下载器路径映射：多映射、最长前缀互译，拒绝越界与向上跳转。

映射行来自 `pt_path_mapping`（`remote_root` / `source_root_id` / `library_root_id` /
`mode` / `version`）。`source_root_id` 指向源根的路径由调用方（P05/P06 的根注册表）
解析后以 `source_root` 传入——协议层不查根注册表，只做纯路径翻译。

翻译规则：
- 多条映射并存时按「最长前缀」匹配，前缀按路径段对齐（`/data/a` 不匹配 `/data/abc`）；
- 待翻译路径必须落在某条映射的根内，否则 `path_outside_mapping`；
- 余段里出现 `..`、`.` 或空段视为向上跳转或畸形，`mapping_escape`，不做归一化补救。
"""
from __future__ import annotations

from dataclasses import dataclass

from .base import MAPPING_ESCAPE, PATH_OUTSIDE_MAPPING, DownloaderError


@dataclass(frozen=True)
class MappingSpec:
    """一条已解析的路径映射：`source_root` 是 `source_root_id` 解析后的容器内路径。"""

    mapping_id: int
    version: int
    remote_root: str
    source_root: str
    source_root_id: str = ""
    library_root_id: str = ""
    mode: str = ""


@dataclass(frozen=True)
class MappedPath:
    """翻译结果：目标路径与命中的映射（上层据此绑定 `mapping_id` 与版本）。"""

    path: str
    mapping: MappingSpec


def _segments(value: str) -> list[str]:
    return [segment for segment in str(value).split("/") if segment]


def _checked_root(value: str, field: str) -> str:
    root = str(value or "")
    if not root.startswith("/") or any(segment in ("", ".", "..") for segment in _segments(root)):
        raise DownloaderError("invalid_argument",
                              {"details": f"{field} must be an absolute normalized posix path"},
                              detail=f"invalid mapping {field}")
    return "/" + "/".join(_segments(root))


class PathTranslator:
    """远端（下载器侧）与源侧（Peach 容器侧）路径互译。"""

    def __init__(self, mappings: list[MappingSpec] | tuple[MappingSpec, ...]) -> None:
        if not mappings:
            raise DownloaderError("invalid_argument", {"details": "at least one mapping is required"},
                                  detail="empty mapping set")
        checked = [MappingSpec(spec.mapping_id, spec.version,
                               _checked_root(spec.remote_root, "remote_root"),
                               _checked_root(spec.source_root, "source_root"),
                               spec.source_root_id, spec.library_root_id, spec.mode)
                  for spec in mappings]
        # 最长前缀优先：根更长的排前面；并列时按 mapping_id 稳定排序。
        self._by_remote = sorted(checked, key=lambda spec: (-len(spec.remote_root), spec.mapping_id))
        self._by_source = sorted(checked, key=lambda spec: (-len(spec.source_root), spec.mapping_id))

    @property
    def mappings(self) -> tuple[MappingSpec, ...]:
        return tuple(self._by_remote)

    def remote_to_source(self, remote_path: str) -> MappedPath:
        """下载器侧绝对路径 → Peach 侧绝对路径。"""
        return self._translate(remote_path, self._by_remote, "remote_root", "source_root")

    def source_to_remote(self, source_path: str) -> MappedPath:
        """Peach 侧绝对路径 → 下载器侧绝对路径（投递保存目录时用）。"""
        return self._translate(source_path, self._by_source, "source_root", "remote_root")

    def _translate(self, path: str, ordered: list[MappingSpec],
                   from_field: str, to_field: str) -> MappedPath:
        target = str(path or "")
        for spec in ordered:
            remainder = self._remainder(target, getattr(spec, from_field))
            if remainder is None:
                continue
            return MappedPath(self._join(getattr(spec, to_field), remainder), spec)
        raise DownloaderError(PATH_OUTSIDE_MAPPING, {"path": target},
                              detail=f"path outside registered {from_field} roots")

    @staticmethod
    def _remainder(path: str, root: str) -> list[str] | None:
        """路径相对某根的余段：根本身就是合法目标（余段为空）。"""
        if not path.startswith("/"):
            return None
        # 不预先过滤空段：`//` 与 `.`/`..` 一样属于需要拒绝的畸形，而不是静默归一。
        head = path.split("/")[1:]
        root_segments = _segments(root)
        if head[:len(root_segments)] != root_segments:
            return None
        remainder = [] if head[len(root_segments):] == [""] else head[len(root_segments):]
        if any(segment in ("", ".", "..") for segment in remainder):
            raise DownloaderError(MAPPING_ESCAPE, {"path": path},
                                  detail="path attempts to escape the mapping root")
        return remainder

    @staticmethod
    def _join(root: str, remainder: list[str]) -> str:
        if not remainder:
            return root
        joined = "/".join(remainder)
        return f"{root}/{joined}" if root != "/" else f"/{joined}"
