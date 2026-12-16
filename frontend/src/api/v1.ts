/* `/api/v1` 专用取数入口（T003 第 15 章）。
 *
 * 与遗留层 `api()`（`src/api.ts` → `serverText`）彻底分离：v1 的失败正文是
 * 嵌套 `error` 对象，按 `message_code` / `message_params` 渲染，稳定原因码、
 * 可重试标记与下一步动作随错误带出；遗留 `serverText` 只认字符串形态的
 * `error`，两边互不影响。
 *
 * 迁移中的 503（`message_code === api.ledger.migrating`）复用
 * `core/service-status` 的检测入口：派发一次 `peach:client-updates`，
 * 顶部横幅立即查更新状态。 */
import { LEDGER_MIGRATING_CODE, noticeServiceUnavailable } from '../core/service-status';
import { serverLabel } from '../core/server-text';
import type { V1ErrorBody } from './v1-types';

/** v1 接口失败：原因码与信封字段原样保留，`message` 是渲染好的人话。 */
export class V1ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly messageCode: string;
  readonly messageParams: Record<string, unknown>;
  readonly retryable: boolean;
  readonly nextAction: string | null;
  readonly requestId: string | null;
  readonly currentRevision: number | null;
  /** 响应体原样，调用方需要 `current_revision` 之外的扩展字段时从这里取。 */
  readonly body: unknown;

  constructor(body: V1ErrorBody, status: number) {
    super(serverLabel(body.message_code, body.code, body.message_params));
    this.name = 'V1ApiError';
    this.status = status;
    this.code = body.code;
    this.messageCode = body.message_code;
    this.messageParams = body.message_params ?? {};
    this.retryable = body.retryable === true;
    this.nextAction = body.next_action ?? null;
    this.requestId = body.request_id ?? null;
    this.currentRevision = typeof body.current_revision === 'number' ? body.current_revision : null;
    this.body = body;
  }
}

/** 从失败正文里取嵌套 `error` 对象；形状不对（网关代答等）时返回 null。 */
export const v1ErrorBody = (payload: unknown): V1ErrorBody | null => {
  if (!payload || typeof payload !== 'object') return null;
  const error = (payload as { error?: unknown }).error;
  if (!error || typeof error !== 'object') return null;
  const body = error as Record<string, unknown>;
  if (typeof body.code !== 'string' || typeof body.message_code !== 'string') return null;
  return {
    code: body.code,
    message_code: body.message_code,
    message_params: (body.message_params && typeof body.message_params === 'object'
      ? body.message_params : {}) as Record<string, unknown>,
    retryable: body.retryable === true,
    next_action: typeof body.next_action === 'string' ? body.next_action : null,
    request_id: typeof body.request_id === 'string' ? body.request_id : null,
    ...(typeof body.current_revision === 'number' ? { current_revision: body.current_revision } : {}),
  };
};

/** 迁移中的 503 才算服务暂时用不了；其他 503 按普通失败交给调用方。 */
export const isLedgerMigrating = (status: number, body: V1ErrorBody | null): boolean =>
  status === 503 && body?.message_code === LEDGER_MIGRATING_CODE;

async function send<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetch(path, init);
  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    // 失败响应不一定是 JSON（网关超时页）；下面按状态码归类。
  }
  if (!response.ok) {
    const body = v1ErrorBody(payload);
    if (isLedgerMigrating(response.status, body)) noticeServiceUnavailable();
    if (body) throw new V1ApiError(body, response.status);
    throw new V1ApiError({
      code: response.status >= 500 ? 'INTERNAL_ERROR' : 'INVALID_INPUT',
      message_code: '', message_params: {}, retryable: response.status === 503,
      next_action: null, request_id: null,
    }, response.status);
  }
  return payload as T;
}

/** GET 一个 `/api/v1/...` 端点。 */
export async function v1Get<T>(path: string, signal?: AbortSignal): Promise<T> {
  return send<T>(path, {
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
    ...(signal ? { signal } : {}),
  });
}

/** 带 JSON 请求体的 v1 写操作。 */
export async function v1Send<T>(path: string, body: unknown, method = 'POST', signal?: AbortSignal): Promise<T> {
  return send<T>(path, {
    method, ...(signal ? { signal } : {}),
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify(body),
  });
}
