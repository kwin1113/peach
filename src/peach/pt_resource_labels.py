"""PT 版本标签只跟随真实下载和主文件绑定，不按番号传播给同片其他版本。"""
from __future__ import annotations

import json

from .pt_sites.base import site_labels


def backfill(con):
    """恢复旧任务时冻结已有标签。只补已提交的 PT 任务，绝不为补标签访问站点。"""
    rows = con.execute("""
        SELECT i.id,i.budget_json,o.summary_json
        FROM pt_download_intent i
        JOIN pt_client_task t ON t.id=i.client_task_id AND t.info_hash=i.info_hash
        LEFT JOIN pt_release_observation o ON o.id=i.observation_id
          AND o.connection_id=json_extract(i.budget_json,'$.connection_id')
          AND o.remote_release_id=json_extract(i.budget_json,'$.remote_id')
        WHERE i.submission_state='submitted' AND json_valid(i.budget_json)
          AND json_type(i.budget_json,'$.resource_labels') IS NULL
          AND json_extract(i.budget_json,'$.connection_id') IS NOT NULL
          AND json_extract(i.budget_json,'$.release.remote_id')=json_extract(i.budget_json,'$.remote_id')
    """).fetchall()
    for intent_id, raw, observation in rows:
        data = json.loads(raw)
        # 已下载时的详情优先，只有缺失时才允许同连接、同发布的本地记录补足。
        labels = site_labels(data["release"].get("site_labels"))
        if not labels and observation:
            try:
                summary = json.loads(observation)
            except ValueError:
                continue
            if isinstance(summary, dict):
                labels = site_labels(summary.get("site_labels"))
        if labels:
            con.execute("UPDATE pt_download_intent SET budget_json=json_set(budget_json,"
                        "'$.resource_labels',json(?)) WHERE id=?", (json.dumps(labels), intent_id))


def labels_by_asset(con, asset_id=None):
    """详情按单个资产查，Emby 一次批量读取。仅取脱敏标签，不向页面暴露任务快照。"""
    where = " AND f.asset_id=?" if asset_id is not None else ""
    rows = con.execute("""
        SELECT f.asset_id, json_extract(i.budget_json,'$.resource_labels')
        FROM pt_task_file f JOIN pt_download_intent i ON i.client_task_id=f.client_task_id
        WHERE f.is_main=1 AND f.is_padding=0 AND f.asset_id IS NOT NULL
          AND i.submission_state='submitted' AND json_valid(i.budget_json)
          AND json_type(i.budget_json,'$.resource_labels')='array'
        """ + where + " ORDER BY i.id,f.id", (asset_id,) if asset_id is not None else ())
    result = {}
    for aid, encoded in rows:
        # 分卷各自关联对应资产。同一文件有重复绑定时仅显示去重后的站点名称。
        result[aid] = list(site_labels([*result.get(aid, []), *json.loads(encoded)]))
    return result
