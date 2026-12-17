-- 存量任务授权独立于取种和提交记录，批次回执清理不能使权限丢失或扩大。
CREATE TABLE pt_import_binding (
    client_task_id INTEGER PRIMARY KEY REFERENCES pt_client_task(id) ON DELETE RESTRICT,
    mapping_id INTEGER NOT NULL REFERENCES pt_path_mapping(id) ON DELETE RESTRICT,
    binding_json TEXT NOT NULL CHECK (json_valid(binding_json) AND json_type(binding_json) = 'object'),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE INDEX pt_import_binding_mapping ON pt_import_binding(mapping_id);

-- 每个库、旧入口、渠道与下载实例只保留一个归属。冻结和清点必须在允许切换前提交。
CREATE TABLE pt_dispatch_binding (
    library_id TEXT NOT NULL,
    entry TEXT NOT NULL CHECK (entry IN ('web','browser')),
    provider TEXT NOT NULL CHECK (provider IN ('qbittorrent','transmission')),
    downloader_id INTEGER NOT NULL REFERENCES pt_downloader(id) ON DELETE RESTRICT,
    generation INTEGER NOT NULL CHECK (generation > 0),
    mapping_id INTEGER NOT NULL REFERENCES pt_path_mapping(id) ON DELETE RESTRICT,
    owner TEXT NOT NULL CHECK (owner IN ('frozen','legacy','v1')),
    revision INTEGER NOT NULL CHECK (revision > 0),
    cutover_at TEXT NOT NULL,
    snapshot_json TEXT NOT NULL CHECK (json_valid(snapshot_json) AND json_type(snapshot_json) = 'object'),
    PRIMARY KEY (library_id,entry,provider,downloader_id)
);

-- 一个历史任务只能指向一笔新意图。旧账本若有重复关联，让迁移失败并报告，绝不静默删行。
CREATE UNIQUE INDEX pt_download_intent_legacy ON pt_download_intent(legacy_download_task_id)
    WHERE legacy_download_task_id IS NOT NULL;
