-- 只有已入库文件的版次证据和旧任务归属能影响目录。下载进度、做种和心跳不触发。
-- 复用 asset_catalog 修订，使列表、索引和跨会话结果订阅在同一事务观察到变化。
CREATE TRIGGER pt_source_added AFTER INSERT ON pt_task_file
WHEN NEW.asset_id IS NOT NULL
BEGIN
    UPDATE ledger_revision SET n=n+1 WHERE tbl='asset_catalog';
END;

CREATE TRIGGER pt_source_removed AFTER DELETE ON pt_task_file
WHEN OLD.asset_id IS NOT NULL
BEGIN
    UPDATE ledger_revision SET n=n+1 WHERE tbl='asset_catalog';
END;

CREATE TRIGGER pt_source_changed
AFTER UPDATE OF asset_id,source_rel_path,is_padding,is_main,client_task_id,file_index ON pt_task_file
WHEN (OLD.asset_id IS NOT NULL OR NEW.asset_id IS NOT NULL)
 AND (OLD.asset_id IS NOT NEW.asset_id OR OLD.source_rel_path IS NOT NEW.source_rel_path
      OR OLD.is_padding IS NOT NEW.is_padding OR OLD.is_main IS NOT NEW.is_main
      OR OLD.client_task_id IS NOT NEW.client_task_id OR OLD.file_index IS NOT NEW.file_index)
BEGIN
    UPDATE ledger_revision SET n=n+1 WHERE tbl='asset_catalog';
END;

CREATE TRIGGER pt_source_task_insert AFTER INSERT ON pt_client_task
WHEN NEW.legacy_download_task_id IS NOT NULL
BEGIN
    UPDATE ledger_revision SET n=n+1 WHERE tbl='asset_catalog';
END;

CREATE TRIGGER pt_source_task_delete AFTER DELETE ON pt_client_task
WHEN OLD.legacy_download_task_id IS NOT NULL
BEGIN
    UPDATE ledger_revision SET n=n+1 WHERE tbl='asset_catalog';
END;

CREATE TRIGGER pt_source_task_update AFTER UPDATE OF legacy_download_task_id ON pt_client_task
WHEN OLD.legacy_download_task_id IS NOT NEW.legacy_download_task_id
BEGIN
    UPDATE ledger_revision SET n=n+1 WHERE tbl='asset_catalog';
END;

CREATE TRIGGER pt_source_intent_insert AFTER INSERT ON pt_download_intent
WHEN NEW.legacy_download_task_id IS NOT NULL
BEGIN
    UPDATE ledger_revision SET n=n+1 WHERE tbl='asset_catalog';
END;

CREATE TRIGGER pt_source_intent_delete AFTER DELETE ON pt_download_intent
WHEN OLD.legacy_download_task_id IS NOT NULL
BEGIN
    UPDATE ledger_revision SET n=n+1 WHERE tbl='asset_catalog';
END;

CREATE TRIGGER pt_source_intent_update AFTER UPDATE OF legacy_download_task_id,client_task_id ON pt_download_intent
WHEN OLD.legacy_download_task_id IS NOT NEW.legacy_download_task_id
  OR (NEW.legacy_download_task_id IS NOT NULL AND OLD.client_task_id IS NOT NEW.client_task_id)
BEGIN
    UPDATE ledger_revision SET n=n+1 WHERE tbl='asset_catalog';
END;
