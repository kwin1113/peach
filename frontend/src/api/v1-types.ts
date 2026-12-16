/* `/api/v1` 的类型契约（T003 第 15 章）。
 *
 * 枚举值以 `v1-enums.json` 为三方共同的一份：服务端 `pt_types.py`、
 * `migrations/0061` 的 SQL 检查约束与这里逐值一致；两侧行为测试各自
 * 对照该文件，任何一侧加值都会在测试里红。
 *
 * ID 均为不透明字符串（`asset_id`、`entity.id` 沿用旧整数形态）；
 * 时间是 UTC 毫秒文本，字节为非负整数，倍率为十进制字符串，进度 0–1。 */

export const SUBMISSION_STATES = [
  'pending_confirm', 'queued', 'rechecking', 'acquiring', 'acquisition_unknown',
  'submitting', 'submit_unknown', 'submitted', 'blocked', 'rejected', 'cancelled',
] as const;
export type SubmissionState = typeof SUBMISSION_STATES[number];

export const DOWNLOAD_STATES = ['pending', 'downloading', 'checking', 'paused', 'completed', 'error', 'unknown'] as const;
export type DownloadState = typeof DOWNLOAD_STATES[number];

export const SEEDING_STATES = ['not_ready', 'seeding', 'uploading', 'stalled', 'tracker_error', 'stopped', 'unknown'] as const;
export type SeedingState = typeof SEEDING_STATES[number];

export const ORGANIZATION_STATES = ['waiting', 'planned', 'writing', 'verified', 'registered', 'conflict', 'failed', 'reverted'] as const;
export type OrganizationState = typeof ORGANIZATION_STATES[number];

export const METADATA_STATES = ['none', 'pending', 'partial', 'ready', 'failed'] as const;
export type MetadataState = typeof METADATA_STATES[number];

export const TARGET_STATES = [
  'waiting_release', 'searching', 'waiting_match', 'review', 'reserved', 'satisfied', 'ignored',
] as const;
export type TargetState = typeof TARGET_STATES[number];

export const OWNERSHIPS = ['peach_managed', 'adopted_observe', 'adopted_index', 'adopted_manage'] as const;
export type Ownership = typeof OWNERSHIPS[number];

export const OPERATION_STATES = ['pending', 'running', 'succeeded', 'partial', 'failed', 'cancelled', 'unknown'] as const;
export type OperationState = typeof OPERATION_STATES[number];

export const STRATEGIES = ['index_in_place', 'hardlink', 'copy'] as const;
export type Strategy = typeof STRATEGIES[number];

/** 嵌套 `error` 对象：字段集合冻结，未知端不得增删。 */
export interface V1ErrorBody {
  code: string;
  message_code: string;
  message_params: Record<string, unknown>;
  retryable: boolean;
  next_action: string | null;
  request_id: string | null;
  current_revision?: number;
}

/** v1 响应统一携带请求 ID。 */
export interface RequestIdResponse {
  request_id: string;
}

/** `POST /api/v1/intents` 的 202 响应。 */
export interface IntentAccepted extends RequestIdResponse {
  intent_id: string;
  submission_state: SubmissionState;
  client_task_id: string | null;
  next_action: string;
}

/** `GET /api/v1/operations/{id}` 的业务视图。 */
export interface OperationStatus extends RequestIdResponse {
  state: OperationState;
  revision: number;
  progress: number | null;
  results: Array<Record<string, unknown>>;
  reason: string | null;
  next_action: string | null;
}
