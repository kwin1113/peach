-- T003 P00b · PT v1 关系底座：13 张增量表（第 09 章）。
--
-- 删除规则分层：
--   * `pt_*` 内部强血缘一律 RESTRICT——配置停用、意图终止与任务失踪都保留历史；
--   * 跨旧核心表（asset / entity / want_item / task_run / download_task）禁用 RESTRICT，
--     不挡 `delete_asset_rows` / `record_rehome.move` / `merge_entity` / `delete_entities`：
--     可见性跟随资产 CASCADE，血缘与订阅规则在实体侧 SET NULL，任务运行与旧任务 SET NULL。
-- 观测、回执等高频表不挂 `ledger_revision` 触发器（notify=False 写入）；仅
-- `pt_asset_visibility` 登记独立修订，插入与删除各递增一次，重复隐藏不递增。
-- 时间一律 ISO-8601 UTC 毫秒文本；字节为 64 位非负整数；倍率为十进制字符串。

CREATE TABLE pt_site_connection (
    id INTEGER PRIMARY KEY,
    site_id TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('mteam', 'torznab', 'rss')),
    name TEXT NOT NULL,
    label TEXT NOT NULL,
    account_key TEXT,
    endpoint_profile TEXT NOT NULL DEFAULT '',
    profile_json TEXT NOT NULL DEFAULT '{}',
    credential_ref TEXT,
    capabilities_json TEXT,
    budget_json TEXT NOT NULL DEFAULT '{}',
    cooldown_until TEXT,
    revision INTEGER NOT NULL DEFAULT 1,
    enabled INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(name)
);

CREATE TABLE pt_downloader (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    label TEXT NOT NULL,
    driver TEXT NOT NULL CHECK (driver IN ('qbittorrent', 'transmission')),
    endpoint TEXT NOT NULL,
    credential_ref TEXT,
    generation INTEGER NOT NULL DEFAULT 1,
    app_version TEXT,
    protocol TEXT,
    capabilities_json TEXT,
    revision INTEGER NOT NULL DEFAULT 1,
    enabled INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(name)
);

-- 映射只新增版本：修改 = 新版本行，在途任务仍绑定原版本，因此版本号按下载端唯一。
CREATE TABLE pt_path_mapping (
    id INTEGER PRIMARY KEY,
    downloader_id INTEGER NOT NULL REFERENCES pt_downloader(id) ON DELETE RESTRICT,
    version INTEGER NOT NULL,
    remote_root TEXT NOT NULL,
    source_root_id TEXT NOT NULL,
    library_root_id TEXT NOT NULL,
    mode TEXT NOT NULL,
    probe_result_json TEXT,
    revision INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(downloader_id, version)
);

-- 站点发布快照：高频只写表，不挂修订触发器；观测行可被清理，
-- 业务证据保存在意图的 manifest 快照里，因此下游引用按 SET NULL 断开。
CREATE TABLE pt_release_observation (
    id INTEGER PRIMARY KEY,
    connection_id INTEGER NOT NULL REFERENCES pt_site_connection(id) ON DELETE RESTRICT,
    remote_release_id TEXT NOT NULL,
    code_key TEXT,
    size_bytes INTEGER,
    download_factor TEXT,
    upload_factor TEXT,
    promo_end_kind TEXT NOT NULL DEFAULT 'unknown'
        CHECK (promo_end_kind IN ('none', 'fixed', 'indefinite', 'unknown')),
    promo_until TEXT,
    seeders INTEGER,
    summary_json TEXT,
    observed_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    UNIQUE(connection_id, remote_release_id)
);
CREATE INDEX pt_release_observation_code ON pt_release_observation(code_key);

-- 业务目标锚定 (library_id, code_key, edition_goal)；无番号手动项以保留前缀的
-- 临时键占用 code_key，禁止自动合并。entity / want_item 断链只丢关联，不删目标。
CREATE TABLE pt_target (
    id INTEGER PRIMARY KEY,
    library_id TEXT NOT NULL,
    code_key TEXT NOT NULL,
    edition_goal TEXT NOT NULL DEFAULT 'default',
    target_state TEXT NOT NULL CHECK (target_state IN (
        'waiting_release', 'searching', 'waiting_match', 'review', 'reserved', 'satisfied', 'ignored')),
    entity_id INTEGER REFERENCES entity(id) ON DELETE SET NULL,
    want_item_id INTEGER REFERENCES want_item(id) ON DELETE SET NULL,
    revision INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(library_id, code_key, edition_goal)
);

-- 远端任务镜像：历史代次保留多行，唯一性只约束当前代（active_flag=1）。
CREATE TABLE pt_client_task (
    id INTEGER PRIMARY KEY,
    downloader_id INTEGER NOT NULL REFERENCES pt_downloader(id) ON DELETE RESTRICT,
    downloader_generation INTEGER NOT NULL,
    task_generation INTEGER NOT NULL DEFAULT 1,
    info_hash TEXT NOT NULL,
    hash_version INTEGER NOT NULL DEFAULT 1,
    ownership TEXT NOT NULL CHECK (ownership IN (
        'peach_managed', 'adopted_observe', 'adopted_index', 'adopted_manage')),
    download_state TEXT NOT NULL CHECK (download_state IN (
        'pending', 'downloading', 'checking', 'paused', 'completed', 'error', 'unknown')),
    seeding_state TEXT NOT NULL CHECK (seeding_state IN (
        'not_ready', 'seeding', 'uploading', 'stalled', 'tracker_error', 'stopped', 'unknown')),
    trackers_json TEXT NOT NULL DEFAULT '[]',
    missing_flag INTEGER NOT NULL DEFAULT 0 CHECK (missing_flag IN (0, 1)),
    active_flag INTEGER NOT NULL DEFAULT 1 CHECK (active_flag IN (0, 1)),
    observed_at TEXT NOT NULL,
    legacy_download_task_id INTEGER REFERENCES download_task(id) ON DELETE SET NULL,
    revision INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE UNIQUE INDEX pt_client_task_active_hash
    ON pt_client_task(downloader_id, info_hash) WHERE active_flag = 1;
CREATE UNIQUE INDEX pt_client_task_legacy
    ON pt_client_task(legacy_download_task_id) WHERE legacy_download_task_id IS NOT NULL;
CREATE INDEX pt_client_task_downloader ON pt_client_task(downloader_id);

-- 下载意图：任务引用确认前为空；目标占用与哈希占用按状态集合分别建部分唯一索引。
-- T2 起 submitting/submit_unknown 的 info_hash 必须非空，由领域层保证。
CREATE TABLE pt_download_intent (
    id INTEGER PRIMARY KEY,
    target_id INTEGER NOT NULL REFERENCES pt_target(id) ON DELETE RESTRICT,
    observation_id INTEGER REFERENCES pt_release_observation(id) ON DELETE SET NULL,
    downloader_id INTEGER NOT NULL REFERENCES pt_downloader(id) ON DELETE RESTRICT,
    downloader_generation INTEGER NOT NULL,
    mapping_id INTEGER REFERENCES pt_path_mapping(id) ON DELETE RESTRICT,
    submission_state TEXT NOT NULL CHECK (submission_state IN (
        'pending_confirm', 'queued', 'rechecking', 'acquiring', 'acquisition_unknown',
        'submitting', 'submit_unknown', 'submitted', 'blocked', 'rejected', 'cancelled')),
    strategy TEXT NOT NULL CHECK (strategy IN ('index_in_place', 'hardlink', 'copy')),
    start_mode TEXT NOT NULL DEFAULT 'after_verify' CHECK (start_mode IN ('after_verify', 'hold')),
    attempt_count INTEGER NOT NULL DEFAULT 0,
    submit_attempt_id TEXT,
    info_hash TEXT,
    budget_json TEXT,
    manifest_json TEXT,
    client_task_id INTEGER REFERENCES pt_client_task(id) ON DELETE RESTRICT,
    legacy_download_task_id INTEGER REFERENCES download_task(id) ON DELETE SET NULL,
    reason TEXT,
    revision INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
-- 目标占用：占用中同目标只允许一个活跃意图；同请求由回执排重，竞争失败者不写行。
CREATE UNIQUE INDEX pt_download_intent_active_target
    ON pt_download_intent(target_id) WHERE submission_state IN (
        'queued', 'rechecking', 'acquiring', 'acquisition_unknown',
        'submitting', 'submit_unknown', 'submitted', 'blocked');
-- 提交哈希占用：下发阶段起同端同哈希唯一；blocked 仅在已有提交尝试时占用。
CREATE UNIQUE INDEX pt_download_intent_submitting_hash
    ON pt_download_intent(downloader_id, info_hash) WHERE submission_state IN ('submitting', 'submit_unknown')
    OR (submission_state = 'blocked' AND submit_attempt_id IS NOT NULL);
CREATE INDEX pt_download_intent_target ON pt_download_intent(target_id);

-- T3 之后的文件血缘：原件路径始终保留，资产断链只丢绑定，不做种原件由
-- FileProtectionGuard（P06）在应用层保护，不靠外键锁死已停种的清理。
CREATE TABLE pt_task_file (
    id INTEGER PRIMARY KEY,
    client_task_id INTEGER NOT NULL REFERENCES pt_client_task(id) ON DELETE RESTRICT,
    file_index INTEGER NOT NULL,
    source_rel_path TEXT NOT NULL,
    source_abs_path TEXT NOT NULL,
    library_path TEXT,
    created_here INTEGER NOT NULL DEFAULT 0 CHECK (created_here IN (0, 1)),
    asset_id INTEGER REFERENCES asset(id) ON DELETE SET NULL,
    is_padding INTEGER NOT NULL DEFAULT 0 CHECK (is_padding IN (0, 1)),
    is_main INTEGER NOT NULL DEFAULT 0 CHECK (is_main IN (0, 1)),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(client_task_id, file_index)
);
CREATE INDEX pt_task_file_asset ON pt_task_file(asset_id);

CREATE TABLE pt_organization_plan (
    id INTEGER PRIMARY KEY,
    client_task_id INTEGER NOT NULL REFERENCES pt_client_task(id) ON DELETE RESTRICT,
    mapping_id INTEGER NOT NULL REFERENCES pt_path_mapping(id) ON DELETE RESTRICT,
    strategy TEXT NOT NULL CHECK (strategy IN ('index_in_place', 'hardlink', 'copy')),
    organization_state TEXT NOT NULL CHECK (organization_state IN (
        'waiting', 'planned', 'writing', 'verified', 'registered', 'conflict', 'failed', 'reverted')),
    items_json TEXT NOT NULL,
    conflict_count INTEGER NOT NULL DEFAULT 0,
    revision INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE INDEX pt_organization_plan_state ON pt_organization_plan(organization_state);

CREATE TABLE pt_subscription_rule (
    id INTEGER PRIMARY KEY,
    connection_id INTEGER NOT NULL REFERENCES pt_site_connection(id) ON DELETE RESTRICT,
    entity_id INTEGER REFERENCES entity(id) ON DELETE SET NULL,
    kind TEXT NOT NULL CHECK (kind IN ('performer', 'work', 'rss', 'latest')),
    label TEXT,
    rule_version INTEGER NOT NULL DEFAULT 1,
    rule_json TEXT NOT NULL,
    mode TEXT NOT NULL DEFAULT 'notify' CHECK (mode IN ('notify', 'auto')),
    cursor_json TEXT,
    quota_json TEXT NOT NULL DEFAULT '{}',
    cooldown_until TEXT,
    preview_digest TEXT,
    previewed_at TEXT,
    revision INTEGER NOT NULL DEFAULT 1,
    enabled INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

-- 决策日志：待处理项按规则版本与来源事件去重；历史按 (rule_id, decided_at, id) 分页。
CREATE TABLE pt_subscription_decision (
    id INTEGER PRIMARY KEY,
    rule_id INTEGER NOT NULL REFERENCES pt_subscription_rule(id) ON DELETE RESTRICT,
    rule_revision INTEGER NOT NULL,
    source_key TEXT NOT NULL,
    observation_id INTEGER REFERENCES pt_release_observation(id) ON DELETE SET NULL,
    target_id INTEGER REFERENCES pt_target(id) ON DELETE RESTRICT,
    intent_id INTEGER REFERENCES pt_download_intent(id) ON DELETE RESTRICT,
    outcome TEXT NOT NULL,
    reason_code TEXT NOT NULL,
    evidence_json TEXT,
    decided_at TEXT NOT NULL,
    created_at TEXT NOT NULL
);
CREATE UNIQUE INDEX pt_subscription_decision_pending
    ON pt_subscription_decision(rule_id, rule_revision, source_key) WHERE outcome = 'pending';
CREATE INDEX pt_subscription_decision_page ON pt_subscription_decision(rule_id, decided_at, id);

-- 有副作用命令的回执：重放按 (actor, operation, idempotency_key) 查原记录，
-- 摘要不同拒绝；执行进度在 task_run，业务快照在这里，运行记录被清理只置空 run_id。
CREATE TABLE pt_request_receipt (
    id INTEGER PRIMARY KEY,
    actor TEXT NOT NULL,
    operation TEXT NOT NULL,
    idempotency_key TEXT NOT NULL,
    request_digest TEXT NOT NULL,
    response_json TEXT NOT NULL,
    state TEXT NOT NULL CHECK (state IN (
        'pending', 'running', 'succeeded', 'partial', 'failed', 'cancelled', 'unknown')),
    operation_id TEXT UNIQUE,
    run_id INTEGER REFERENCES task_run(id) ON DELETE SET NULL,
    business_ref_json TEXT,
    results_json TEXT,
    revision INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    finalized_at TEXT,
    expires_at TEXT,
    UNIQUE(actor, operation, idempotency_key)
);
CREATE INDEX pt_request_receipt_cleanup ON pt_request_receipt(expires_at) WHERE expires_at IS NOT NULL;

-- 隐藏标记：存在一行即隐藏，删除该行即恢复；与回收站、重扫和文件操作解耦。
-- 资产删除时级联清理；仅此表登记独立修订。隐藏/恢复的生命周期是「插行/删行」：
-- 重复隐藏撞主键根本插不进来，不会递增（第 09 章）；UPDATE 触发器只服务
-- 隐藏理由等字段的修正——那确实是可见性相关的变化，应当作废缓存。
CREATE TABLE pt_asset_visibility (
    asset_id INTEGER PRIMARY KEY REFERENCES asset(id) ON DELETE CASCADE,
    hidden_reason TEXT,
    hidden_at TEXT NOT NULL
);
INSERT INTO ledger_revision(tbl, n) VALUES('pt_asset_visibility', 0);
CREATE TRIGGER rev_pt_asset_visibility_insert AFTER INSERT ON pt_asset_visibility BEGIN
    UPDATE ledger_revision SET n=n+1 WHERE tbl='pt_asset_visibility';
END;
CREATE TRIGGER rev_pt_asset_visibility_update AFTER UPDATE ON pt_asset_visibility BEGIN
    UPDATE ledger_revision SET n=n+1 WHERE tbl='pt_asset_visibility';
END;
CREATE TRIGGER rev_pt_asset_visibility_delete AFTER DELETE ON pt_asset_visibility BEGIN
    UPDATE ledger_revision SET n=n+1 WHERE tbl='pt_asset_visibility';
END;
