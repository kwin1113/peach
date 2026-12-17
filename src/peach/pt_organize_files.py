"""入库整理的文件边界。沿冻结根逐级打开目录，发布、查证和撤回均不跟随符号链接。"""
from __future__ import annotations

from contextlib import contextmanager
import os
from pathlib import Path
import stat

from .file_identity import fingerprint
from .pt_types import V1Error


@contextmanager
def parent(ctx, item, *, source=False, create=False):
    """锁定目录描述符。中间目录被换成符号链接时不能越过授权根。"""
    root = Path(ctx['source' if source else 'target'])
    rel = Path(item['source_rel_path' if source else 'target_rel_path'])
    path = item['source_path' if source else 'target_abs_path']
    if not root.is_absolute() or rel.anchor or '..' in rel.parts or not rel.name or root / rel != Path(path):
        raise V1Error('MAPPING_STALE', status_code=409)
    flags = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW
    fd = os.open(root, flags)
    try:
        current = os.fstat(fd)
        if [current.st_dev, current.st_ino] != ctx['roots'][0 if source else 1]:
            raise V1Error('MAPPING_STALE', status_code=409)
        for part in rel.parts[:-1]:
            if create:
                try:
                    os.mkdir(part, dir_fd=fd)
                    os.fsync(fd)
                except FileExistsError:
                    pass
            child = os.open(part, flags, dir_fd=fd)
            os.close(fd)
            fd = child
            if os.fstat(fd).st_dev != current.st_dev:
                raise V1Error('MAPPING_STALE', status_code=409)
        yield fd, rel.name
    finally:
        os.close(fd)


@contextmanager
def reader(fd, name):
    """只读普通文件，拒绝符号链接、设备和 FIFO。"""
    raw = os.open(name, os.O_RDONLY | os.O_NONBLOCK | os.O_NOFOLLOW, dir_fd=fd)
    with os.fdopen(raw, 'rb') as stream:
        info = os.fstat(raw)
        if not stat.S_ISREG(info.st_mode) or not fingerprint(info):
            raise V1Error('SOURCE_CHANGED', status_code=409)
        yield stream, info


def verify(ctx, item, *, source=False):
    """提交点前及撤回前逐项复查已持久化的文件身份和基本可读性。"""
    with parent(ctx, item, source=source) as (fd, name), reader(fd, name) as (stream, info):
        expected = item['source_id' if source else 'target_id']
        if not stream.read(1) or fingerprint(info) != expected:
            raise V1Error('SOURCE_CHANGED' if source else 'FILE_CONFLICT', status_code=409)
        return info


def publish(ctx, item):
    """硬链接永不覆盖。已存在的同 inode 路径只可复用，不能据此推定创建权。"""
    with parent(ctx, item, source=True) as (src, old), reader(src, old) as (_, original):
        if fingerprint(original) != item['source_id']:
            raise V1Error('SOURCE_CHANGED', status_code=409)
        with parent(ctx, item, create=True) as (dst, new):
            if ctx['strategy'] != 'hardlink':
                raise V1Error('LINK_UNAVAILABLE', status_code=409)
            try:
                os.link(old, new, src_dir_fd=src, dst_dir_fd=dst, follow_symlinks=False)
                os.fsync(dst)
                created = True
            except FileExistsError:
                created = False
            with reader(dst, new) as (_, result):
                if fingerprint(result) != item['source_id']:
                    raise V1Error('FILE_CONFLICT', status_code=409)
                item.update(created_here=created, target_id=fingerprint(result), state='verified')
