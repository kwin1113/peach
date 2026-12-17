"""T4 只负责账本原子切换与提交后刷新。磁盘探测和下载器请求由调用者在事务外完成。"""
from __future__ import annotations

from datetime import UTC, datetime
from pathlib import Path, PureWindowsPath

from . import folder_rules, pt_metadata, subtitles
from .file_identity import FileIdentityIndex
from .pt_types import V1Error


def _mtime(info):
    """沿用资产表秒精度，文件身份另保留纳秒指纹。"""
    return datetime.fromtimestamp(info.st_mtime, UTC).isoformat(timespec='seconds')


def _move(conn, item, old, new, now, info):
    """保留原有 ID、人工列和历史，只改扫描可观察的文件列。"""
    location, path = new
    if conn.execute("SELECT 1 FROM asset WHERE location=? AND path=? COLLATE NOCASE AND id!=?",
                    (location, path, item['asset_id'])).fetchone():
        raise V1Error('FILE_CONFLICT', status_code=409)
    updated = conn.execute(
        "UPDATE asset SET location=?,path=?,name=?,size=?,mtime=?,last_seen=? "
        "WHERE id=? AND location=? AND path=? AND medium='video' AND disposal IS NULL",
        (location, path, PureWindowsPath(path).name, info.st_size, _mtime(info), now,
         item['asset_id'], *old)).rowcount
    if updated != 1:
        raise V1Error('SOURCE_CHANGED', status_code=409)


def _subtitle(conn, item, video, old, new, now, info):
    """精确切换这一轨，不能覆盖别的资产已登记的字幕。"""
    location, path = new
    if conn.execute("SELECT 1 FROM asset_subtitle WHERE location=? AND path=? COLLATE NOCASE",
                    (location, path)).fetchone():
        raise V1Error('FILE_CONFLICT', status_code=409)
    conn.execute('DELETE FROM asset_subtitle WHERE asset_id=? AND location=? AND path=?',
                 (item['asset_id'], *old))
    stats = {PureWindowsPath(path).name: (info.st_size, _mtime(info))}
    paired = subtitles.directory_sidecars(PureWindowsPath(path).parent, stats, [PureWindowsPath(video).name])
    if subtitles.record(conn, location, paired, now) != (1, 0):
        raise V1Error('FILE_CONFLICT', status_code=409)


def switch(conn, ctx, stats, now, *, reverse=False):
    """视频先于字幕提交。逐个核对原文件血缘，避免资产已被迁走却留下派生标记。"""
    videos = {}
    deferred = list(ctx['omitted'])
    for item in ctx['items']:
        if item['state'] == 'pending':
            deferred.append(item)
            continue
        origin = ('pt_staging', item['source_ledger'])
        library = (ctx['location'], item['target_ledger'])
        if reverse:
            origin, library = library, origin
        info = stats[item['file_id']]
        if item['kind'] == 'video':
            _move(conn, item, origin, library, now, info)
            videos[item['asset_id']] = library[1]
        elif item['kind'] == 'subtitle':
            _subtitle(conn, item, videos[item['asset_id']], origin, library, now, info)
        count = conn.execute(
            "UPDATE pt_task_file SET library_path=?,created_here=?,updated_at=? "
            "WHERE id=? AND source_abs_path=? AND library_path IS ?",
            (None if reverse else item['target_abs_path'], item['created_here'] and not reverse,
             now, item['file_id'], item['source_path'], item['target_abs_path'] if reverse else None)).rowcount
        if count != 1:
            raise V1Error('FILE_CONFLICT', status_code=409)
    for item in deferred:
        # 未选字幕不写入正式目录，但必须跟随规范路径解绑，回切时再恢复原配对。
        origin = ('pt_staging', item['source_ledger'])
        if reverse:
            _subtitle(conn, item, videos[item['asset_id']], (ctx['location'], item['target_ledger']),
                      origin, now, stats[item['file_id']])
        else:
            conn.execute('DELETE FROM asset_subtitle WHERE asset_id=? AND location=? AND path=?',
                         (item['asset_id'], *origin))
    if reverse:
        # 回切与清理阶段标识在同一事务内提交，恢复不得再创建派生文件。
        ctx['revert_phase'] = 'cleanup'
    ctx['post'] = ['index', 'media']


def refresh(state, ctx, save):
    """只重做未完成的提交后工作，不能因索引、目录规则或采集失败而重写文件。"""
    videos = [i for i in ctx['items'] if i['kind'] == 'video']
    if 'index' in ctx['post']:
        index = FileIdentityIndex(state.database.db_path)
        with state.database.read_connection() as conn:
            for item in videos:
                reverse = ctx.get('revert_phase') == 'cleanup' or ctx['strategy'] == 'index_in_place'
                native = Path(item['source_path'] if reverse else item['target_abs_path'])
                ledger = item['source_ledger'] if reverse else item['target_ledger']
                index.observe(conn, 'pt_staging' if reverse else ctx['location'], ledger,
                              native, native.stat(follow_symlinks=False))
                state.hls_session_plans.forget_asset(item['asset_id'])
        index.save()
        ctx['post'].remove('index')
        save()
    if 'media' in ctx['post']:
        with state.database.write_transaction() as conn:
            folder_rules.apply_new(conn, [i['asset_id'] for i in videos])
            for item in videos:
                pt_metadata.register(conn, item['asset_id'])
        state.pt.collect.set()
        ctx['post'].remove('media')
        save()
