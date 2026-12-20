"""同番号 PT 换种。先独立验证新下载，只有原任务移除回执成功才交接目标。"""
from __future__ import annotations

import json

from . import pt_receipts, pt_submission as tx, pt_task_actions as actions
from .pt_sites.base import utc_now_text


def eligible(task):
    """只允许受管、未完成且尚未开始做种的任务。"""
    return (task['ownership'] == 'peach_managed' and actions.online(task)
            and task['download_state'] in ('pending', 'downloading', 'paused', 'error')
            and task['seeding_state'] in ('not_ready', 'stopped'))


def original(con, task_id, revision):
    """再次检查原任务，排队限流期间发生的完成、授权或配置变化都阻止继续。"""
    task = actions.task_row(con, task_id)
    if (not eligible(task) or task['revision'] != revision or task_id in actions.busy_ids(con)
            or con.execute('SELECT 1 FROM pt_task_file WHERE client_task_id=? AND asset_id IS NOT NULL',
                           (task_id,)).fetchone()):
        tx.conflict('TARGET_BUSY')
    return task


def reserve(con, task_id, revision, draft, data, site):
    """用独立版次暂存新意图，原目标持续占用。每个任务至多有一个在途替代版本。"""
    task = original(con, task_id, revision)
    old = con.execute("""
        SELECT i.*, g.edition_goal, s.site_id FROM pt_download_intent i
        JOIN pt_target g ON g.id=i.target_id
        JOIN pt_site_connection s ON s.id=json_extract(i.budget_json,'$.connection_id')
        WHERE i.client_task_id=? AND i.submission_state='submitted' AND i.target_id=?
          AND g.target_state='reserved' AND i.info_hash=? AND i.downloader_generation=?
    """, (task_id, draft['target_id'], task['info_hash'], task['generation'])).fetchone()
    if (not old or old['edition_goal'].startswith('replacement:') or old['downloader_id'] != draft['downloader_id']
            or old['mapping_id'] != draft['mapping_id'] or data['code'] != data['target_code']
            or data['code'].startswith('manual:')):
        tx.conflict('TARGET_BUSY')
    if old['site_id'] == site['site_id'] and json.loads(old['budget_json'])['remote_id'] == data['remote_id']:
        tx.conflict('RELEASE_ALREADY_REQUESTED')
    goal = f'replacement:{task_id}'
    now = utc_now_text()
    con.execute("INSERT INTO pt_target(library_id,code_key,edition_goal,target_state,created_at,updated_at) "
                "VALUES(?,?,?,'waiting_match',?,?) ON CONFLICT DO NOTHING",
                (data['library_id'], data['target_code'], goal, now, now))
    target = con.execute('SELECT id FROM pt_target WHERE library_id=? AND code_key=? AND edition_goal=?',
                         (data['library_id'], data['target_code'], goal)).fetchone()[0]
    tx.reserve_target(con, target)
    data['replacement'] = dict(task_id=task_id, revision=revision)
    return target


def check_paths(con, ref, manifest):
    """未完成文件可能仍在 qB 暂存目录。即使完成目录为空，也不得复用原种的顶层路径。"""
    paths = {f['source_rel_path'].split('/')[0].casefold() for f in manifest['files']}
    for row in con.execute('SELECT source_rel_path FROM pt_task_file WHERE client_task_id=?', (ref['task_id'],)):
        if row[0].split('/')[0].casefold() in paths:
            tx.conflict('PATH_CONFLICT')


def schedule(con, ref, new_id):
    """启动新种后登记一次保留文件移除。执行器还会在发送前回读两个远端任务。"""
    task = original(con, **ref)
    new = actions.task_row(con, new_id)
    if new['ownership'] != 'peach_managed' or not actions.online(new) or new_id in actions.busy_ids(con):
        return
    binding = dict(**ref, action='remove_keep_files', downloader_id=task['downloader_id'],
                   generation=task['generation'], task_generation=task['task_generation'],
                   info_hash=task['info_hash'], replacement_id=new_id)
    op = pt_receipts.issue_operation_id()
    pt_receipts.accept(con, actor='owner', operation=actions.OPERATION,
                       idempotency_key=f'pt-replacement-task-{new_id}',
                       digest=pt_receipts.request_digest(actions.OPERATION, binding),
                       response=dict(operation_id=op), operation_id=op,
                       business_ref=binding, now=utc_now_text())


def transfer(con, old):
    """原任务确认移除后，由已提交的替代任务接续原来的订阅目标和入库状态。"""
    new = con.execute("""
        SELECT i.id, i.target_id, t.target_state FROM pt_download_intent i
        JOIN pt_target t ON t.id=i.target_id JOIN pt_client_task c ON c.id=i.client_task_id
        WHERE t.edition_goal=? AND i.submission_state='submitted' AND c.active_flag=1
          AND c.ownership='peach_managed' AND json_extract(i.budget_json,'$.replacement.task_id')=?
    """, (f"replacement:{old['client_task_id']}", old['client_task_id'])).fetchone()
    if not new:
        return
    now = utc_now_text()
    con.execute("UPDATE pt_download_intent SET target_id=?,revision=revision+1,updated_at=? WHERE id=?",
                (old['target_id'], now, new['id']))
    con.execute("UPDATE pt_target SET target_state=?,revision=revision+1,updated_at=? WHERE id=?",
                (new['target_state'], now, old['target_id']))
    con.execute("UPDATE pt_target SET target_state='ignored',revision=revision+1,updated_at=? WHERE id=?",
                (now, new['target_id']))
