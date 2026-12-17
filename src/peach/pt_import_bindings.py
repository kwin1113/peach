"""导入授权独立于取种意图。远端实例、任务代次与文件指纹缺一不可。"""
from __future__ import annotations

import json

from .pt_sites.base import utc_now_text
from .pt_staging import REGISTRY
from .pt_types import ACTION_DENIED, REVISION_CONFLICT, TARGET_BUSY, V1Error


# 别的实例只读登记时不改写未勾选任务的授权。冲突存在期间临时关闭已授权的远端动作。
# 非相关子查询每条 SQL 只需计算一次，同一表达式用于界面、受理与 RPC 发送前复查。
SHARED = """t.id IN (SELECT j.value FROM pt_import_binding peers
    JOIN pt_client_task p ON p.id=peers.client_task_id AND p.active_flag=1,
    json_each(peers.binding_json,'$.shared_with') j) AS import_conflict"""


def _insert(conn, stamp, item, snap, root, now):
    """按下载端和哈希单调分配任务代次，同事务建立每个文件的原件保护。"""
    downloader = stamp['downloader_id']
    generation = conn.execute("SELECT coalesce(max(task_generation),0)+1 FROM pt_client_task "
                              "WHERE downloader_id=? AND info_hash=?", (downloader, snap.info_hash)).fetchone()[0]
    task_id = conn.execute(
        "INSERT INTO pt_client_task(downloader_id,downloader_generation,task_generation,info_hash,hash_version,"
        "ownership,download_state,seeding_state,observed_at,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
        (downloader, stamp['generation'], generation, snap.info_hash, snap.hash_version, item['ownership'],
         snap.download_state, snap.seeding_state, now, now, now)).lastrowid
    conn.executemany("INSERT INTO pt_task_file(client_task_id,file_index,source_rel_path,source_abs_path,"
                     "created_at,updated_at) VALUES(?,?,?,?,?,?)",
                     ((task_id, f.index, f.name, str(root/f.name), now, now) for f in snap.files))
    return task_id, generation


def _renew(conn, existing, stamp, item, snap, root, now):
    """重授权不能覆盖本机管理权、关联不同实例或替换已有资产及文件血缘。"""
    from . import pt_ingest, pt_task_actions

    task_id = existing['id']
    if (existing['ownership'] == 'peach_managed' or existing['downloader_generation'] != stamp['generation']
            or existing['hash_version'] != snap.hash_version or existing['missing_flag']
            or task_id in pt_task_actions.busy_ids(conn)):
        raise V1Error(ACTION_DENIED, status_code=403)
    spec, files = pt_ingest.read_binding(conn, task_id)
    if (not spec or not pt_ingest.consistent(spec, files, snap)
            or any(str(root/f['source_rel_path']) != f['source_abs_path'] for f in files)):
        raise V1Error(REVISION_CONFLICT, status_code=409)
    conn.execute("UPDATE pt_client_task SET ownership=?,revision=revision+1,updated_at=? WHERE id=?",
                 (item['ownership'], now, task_id))
    return task_id, existing['task_generation']


def occupied_hashes(conn, key=None):
    """在途提交两端互斥。旧链路只有已经显式绑定的同一任务可复用，不依赖标签猜测。"""
    from .downloads import TRACKED_STATES

    states = tuple(sorted(TRACKED_STATES))
    slots = ','.join('?' for _ in states)
    return {row[0] for row in conn.execute(
        f"SELECT d.info_hash FROM download_task d WHERE d.state IN ({slots}) AND d.info_hash IS NOT NULL "
        "AND (? IS NULL OR d.info_hash=?) AND NOT EXISTS(SELECT 1 FROM pt_client_task t "
        "WHERE t.legacy_download_task_id=d.id AND t.info_hash=d.info_hash AND t.active_flag=1) "
        "UNION SELECT info_hash FROM pt_download_intent WHERE (? IS NULL OR info_hash=?) "
        "AND submit_attempt_id IS NOT NULL AND submission_state IN ('submitting','submit_unknown','blocked')",
        (*states, key, key, key, key))}


def _retire(conn, existing, item, now):
    """只有明确勾选的旧代导入任务才可保留为历史，绝不撤销其他任务的授权。"""
    from . import pt_task_actions

    key = existing['id']
    if (existing['downloader_generation'] != item['proof']['previous_generation']
            or existing['ownership'] != 'adopted_observe' or item['ownership'] != 'adopted_observe'
            or existing['legacy_download_task_id'] or key in pt_task_actions.busy_ids(conn)
            or conn.execute("SELECT 1 FROM pt_download_intent WHERE client_task_id=?", (key,)).fetchone()
            or not conn.execute("SELECT 1 FROM pt_import_binding WHERE client_task_id=?", (key,)).fetchone()):
        raise V1Error(ACTION_DENIED, status_code=403)
    conn.execute("UPDATE pt_client_task SET active_flag=0,revision=revision+1,updated_at=? WHERE id=?", (now, key))


def apply(conn, stamp, mapping, item, snap):
    """核对 T2 提交占用和当前任务修订，只有同一快照才能在写锁内授予权限。"""
    now = utc_now_text()
    proof = item['proof']
    root = REGISTRY.source_root(mapping['source_root_id'])
    existing = conn.execute("SELECT * FROM pt_client_task WHERE downloader_id=? AND info_hash=? AND active_flag=1",
                            (stamp['downloader_id'], snap.info_hash)).fetchone()
    if ((existing and existing['id']) != proof['task_id']
            or existing and existing['revision'] != proof['revision']):
        raise V1Error(REVISION_CONFLICT, status_code=409)
    if occupied_hashes(conn, snap.info_hash):
        raise V1Error(TARGET_BUSY, status_code=409)
    if existing and existing['downloader_generation'] != stamp['generation']:
        _retire(conn, existing, item, now)
        existing = None
    if existing:
        task_id, generation = _renew(conn, existing, stamp, item, snap, root, now)
    else:
        task_id, generation = _insert(conn, stamp, item, snap, root, now)
    # 旧 T3 的文件索引可能与客户端序号不同，按已核对的文件名对齐，绝不重排原有资产关系。
    by_name = {f.name: f for f in snap.files}
    entries = {str(r[0]): by_name[r[1]] for r in conn.execute(
        'SELECT file_index,source_rel_path FROM pt_task_file WHERE client_task_id=? AND is_padding=0', (task_id,))}
    grant = dict(ownership=item['ownership'], actions=item['actions'], granted_at=now,
                 shared_with=proof['shared_with'],
                 downloader_id=stamp['downloader_id'], downloader_generation=stamp['generation'],
                 task_generation=generation, info_hash=snap.info_hash, hash_version=snap.hash_version,
                 infohash_v2=snap.infohash_v2, task_added_at=snap.added_at,
                 library_id=proof['library_id'], code_key=proof['code_key'],
                 index_state='reserved' if proof['code_key'] else 'review',
                 file_sizes={k: f.size for k, f in entries.items()}, remote_indices={k: f.index for k, f in entries.items()})
    conn.execute("INSERT INTO pt_import_binding(client_task_id,mapping_id,binding_json,created_at,updated_at)"
                 " VALUES(?,?,?,?,?) ON CONFLICT(client_task_id) DO UPDATE SET mapping_id=excluded.mapping_id,"
                 "binding_json=excluded.binding_json,updated_at=excluded.updated_at",
                 (task_id, mapping['id'], json.dumps(grant), now, now))
    return task_id


def grant(row):
    """持久授权必须与当前实例、任务代次、完整身份及权限档位一致。"""
    if row['ownership'] not in ('adopted_index', 'adopted_manage') or not row['binding_json']:
        return None
    data = json.loads(row['binding_json'])
    if any(data.get(k) != row[k] for k in ('downloader_id', 'downloader_generation', 'task_generation',
                                           'info_hash', 'hash_version', 'ownership')):
        return None
    return data


def can_index(row):
    """只有本机任务或具有有效接管凭据的任务可以登记、申请整理。"""
    return row['ownership'] == 'peach_managed' or bool(grant(row))


def revoke(conn, task_id, now):
    """撤回权限保留血缘和原始授权时间，旧范围不再生效。"""
    conn.execute("UPDATE pt_import_binding SET binding_json=json_set(binding_json,"
                 "'$.ownership','adopted_observe','$.actions',json('[]'),'$.revoked_at',?),"
                 "updated_at=? WHERE client_task_id=?", (now, now, task_id))
