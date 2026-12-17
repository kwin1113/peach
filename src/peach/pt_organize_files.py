"""入库整理的文件边界。沿冻结根逐级打开目录，发布、查证和撤回均不跟随符号链接。"""
from __future__ import annotations

from contextlib import contextmanager
import hashlib
import os
from pathlib import Path
import stat

from . import file_browser_io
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


def _identity(info):
    """临时文件在拷贝过程中大小会变化，仅比较目录项的底层身份。"""
    return [info.st_dev, info.st_ino, getattr(info, 'st_birthtime_ns', 0)]


def _copy(stream, original, dst, tmp, new, item, save):
    """拷贝放在目标目录，写前登记临时文件身份，刷盘并对照流式摘要后排他发布。"""
    try:
        with reader(dst, new) as (existing, info):
            # 发布后停电或已有同内容目标只证明可以补登记，不能获得删除授权。
            if (info.st_size != original.st_size or os.path.samestat(info, original)
                    or hashlib.file_digest(existing, 'sha256').hexdigest() != item['sha256']):
                raise V1Error('FILE_CONFLICT', status_code=409)
            return False
    except FileNotFoundError:
        pass
    try:
        with reader(dst, tmp) as (_, info):
            if _identity(info) != item.get('temporary_id') or info.st_nlink != 1:
                raise V1Error('FILE_CONFLICT', status_code=409)
        os.unlink(tmp, dir_fd=dst)
    except FileNotFoundError:
        pass
    raw = os.open(tmp, os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW | os.O_RDWR, 0o600, dir_fd=dst)
    with os.fdopen(raw, 'w+b') as output:
        item['temporary_id'] = _identity(os.fstat(raw))
        save()
        stream.seek(0)
        while block := stream.read(1024 * 1024):
            output.write(block)
        output.flush()
        output.seek(0)
        if (os.fstat(raw).st_size != original.st_size
                or hashlib.file_digest(output, 'sha256').hexdigest() != item['sha256']):
            raise V1Error('SOURCE_CHANGED', status_code=409)
        os.utime(raw, ns=(original.st_atime_ns, original.st_mtime_ns))
        os.fsync(raw)
        if (fingerprint(os.fstat(stream.fileno())) != item['source_id']
                or not os.path.samestat(os.stat(tmp, dir_fd=dst, follow_symlinks=False), os.fstat(raw))):
            raise V1Error('SOURCE_CHANGED', status_code=409)
        file_browser_io.publish_exclusive(dst, tmp, new)
    return True


def independent(ctx, item):
    """封面、NFO 的后续修改必须与下载原件隔离。"""
    return ctx['strategy'] == 'copy' or (ctx['strategy'] == 'hardlink' and item['kind'] == 'sidecar')


def publish(ctx, item, plan_id, save):
    """发布前冻结源摘要。已有路径只可复用，不能据此推定创建权。"""
    with parent(ctx, item, source=True) as (src, old), reader(src, old) as (stream, original):
        digest = hashlib.file_digest(stream, 'sha256').hexdigest()
        if fingerprint(original) != item['source_id'] or digest != item.get('sha256', digest):
            raise V1Error('SOURCE_CHANGED', status_code=409)
        item['sha256'] = digest
        save()
        if ctx['strategy'] == 'index_in_place':
            item.update(target_id=item['source_id'], state='verified')
            return
        with parent(ctx, item, create=True) as (dst, new):
            if independent(ctx, item):
                tmp = f".peach-copy-{plan_id}-{item['file_index']}.tmp"
                created = _copy(stream, original, dst, tmp, new, item, save)
            else:
                # 映射探测使用的是样本；每个实际文件都要核实运行身份与属主，绝不放宽权限。
                if (not hasattr(os, 'geteuid') or not original.st_mode & stat.S_IRUSR
                        or (original.st_uid, original.st_gid) != (os.geteuid(), os.getegid())):
                    raise V1Error('LINK_UNAVAILABLE', status_code=409)
                try:
                    os.link(old, new, src_dir_fd=src, dst_dir_fd=dst, follow_symlinks=False)
                    os.fsync(dst)
                    created = True
                except FileExistsError:
                    created = False
            with reader(dst, new) as (published, result):
                if not independent(ctx, item):
                    if fingerprint(result) != item['source_id']:
                        raise V1Error('FILE_CONFLICT', status_code=409)
                elif hashlib.file_digest(published, 'sha256').hexdigest() != digest:
                    raise V1Error('FILE_CONFLICT', status_code=409)
                item.update(created_here=created, target_id=fingerprint(result), state='verified')


def existing(ctx, item):
    """预览查证现有文件。相同 inode 或相同摘要的独立副本可以复用，不能授予删除权。"""
    try:
        with parent(ctx, item) as (fd, name), reader(fd, name) as (stream, info):
            if independent(ctx, item):
                with parent(ctx, item, source=True) as (src, old), reader(src, old) as (source, original):
                    same = (not os.path.samestat(original, info) and info.st_size == original.st_size
                            and hashlib.file_digest(stream, 'sha256').digest()
                            == hashlib.file_digest(source, 'sha256').digest())
            else:
                same = fingerprint(info) == item['source_id']
            if not same:
                raise V1Error('FILE_CONFLICT', status_code=409)
            return fingerprint(info)
    except FileNotFoundError:
        return None


def original(ctx, item):
    """撤回时逐文件重读原件摘要，不能以相同大小和时间戳代替可用性。"""
    with parent(ctx, item, source=True) as (fd, name), reader(fd, name) as (stream, info):
        if (fingerprint(info) != item['source_id'] or hashlib.file_digest(stream, 'sha256').hexdigest()
                != item['sha256'] or fingerprint(os.fstat(stream.fileno())) != item['source_id']):
            raise V1Error('REVERT_BLOCKED', status_code=409)
        return info


def cleanup(ctx, item):
    """回切后只摘掉本计划有排他创建回执且身份仍匹配的派生目录项。"""
    if not item['created_here']:
        item['state'] = 'retained'
        return
    original(ctx, item)
    with parent(ctx, item) as (fd, name):
        try:
            with reader(fd, name) as (stream, info):
                if (fingerprint(info) != item['target_id'] or hashlib.file_digest(stream, 'sha256').hexdigest()
                        != item['sha256'] or fingerprint(os.stat(name, dir_fd=fd, follow_symlinks=False))
                        != item['target_id']):
                    raise V1Error('REVERT_BLOCKED', status_code=409)
                verify(ctx, item, source=True)
                os.unlink(name, dir_fd=fd)
                os.fsync(fd)
        except FileNotFoundError:
            # 断电可能发生在 unlink 之后、检查点之前。源缺失不能当作目标缺失。
            verify(ctx, item, source=True)
            try:
                os.stat(name, dir_fd=fd, follow_symlinks=False)
            except FileNotFoundError:
                pass
            else:
                raise V1Error('REVERT_BLOCKED', status_code=409)
    item['state'] = 'removed'
