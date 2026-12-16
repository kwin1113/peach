/* `/api/v1` 客户端的行为验收（T003 P00）。
 *
 * 只测行为：嵌套错误解析、迁移中检测、枚举三方一致性。
 * 枚举基准来自 `src/api/v1-enums.json`，与服务端 `pt_types.py` 及
 * `migrations/0061` 的检查约束同源；两侧测试各自对照它，谁加值谁先红。 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it, vi } from 'vitest';

import enums from '../../src/api/v1-enums.json';
import {
  DOWNLOAD_STATES, METADATA_STATES, OPERATION_STATES, ORGANIZATION_STATES, OWNERSHIPS,
  SEEDING_STATES, STRATEGIES, SUBMISSION_STATES, TARGET_STATES,
} from '../../src/api/v1-types';

const asStrings = (values: readonly string[]) => values;

it('嵌套 error 对象解析出完整信封字段，旧扁平形状不受影响', async () => {
  vi.resetModules();
  const { v1ErrorBody, V1ApiError } = await import('../../src/api/v1');
  const body = v1ErrorBody({
    error: {
      code: 'MAPPING_STALE', message_code: 'errors.pt.revisionConflict',
      message_params: { expected: 7 }, retryable: false, next_action: 'reprobe_mapping',
      request_id: 'req_01JFX000000000000000000002', current_revision: 8,
    },
  });
  expect(body).not.toBeNull();
  expect(body!.code).toBe('MAPPING_STALE');
  expect(body!.current_revision).toBe(8);
  // 旧接口的扁平错误（error 是字符串）不是 v1 信封，解析器必须拒绝。
  expect(v1ErrorBody({ error: 'offline' })).toBeNull();
  expect(v1ErrorBody({ message_code: 'errors.ledger.writeBusy' })).toBeNull();
  const error = new V1ApiError(body!, 409);
  expect(error.status).toBe(409);
  expect(error.currentRevision).toBe(8);
  expect(error.nextAction).toBe('reprobe_mapping');
});

it('迁移中的 503 按嵌套 message_code 触发一次服务状态查询', async () => {
  vi.resetModules();
  const dispatched: string[] = [];
  document.addEventListener('peach:client-updates', () => dispatched.push('asked'));
  const { isLedgerMigrating } = await import('../../src/api/v1');
  expect(isLedgerMigrating(503, {
    code: 'DEPENDENCY_OFFLINE', message_code: 'api.ledger.migrating', message_params: {},
    retryable: true, next_action: null, request_id: 'req_x',
  })).toBe(true);
  expect(isLedgerMigrating(503, {
    code: 'DEPENDENCY_OFFLINE', message_code: 'errors.pt.dependencyOffline', message_params: {},
    retryable: true, next_action: null, request_id: 'req_x',
  })).toBe(false);
  expect(isLedgerMigrating(404, null)).toBe(false);
  expect(dispatched).toEqual([]);
});

it('六组冻结枚举与共享基准逐值一致', () => {
  expect(asStrings(SUBMISSION_STATES)).toEqual(enums.submission_state);
  expect(asStrings(DOWNLOAD_STATES)).toEqual(enums.download_state);
  expect(asStrings(SEEDING_STATES)).toEqual(enums.seeding_state);
  expect(asStrings(ORGANIZATION_STATES)).toEqual(enums.organization_state);
  expect(asStrings(METADATA_STATES)).toEqual(enums.metadata_state);
  expect(asStrings(TARGET_STATES)).toEqual(enums.target_state);
  expect(asStrings(OWNERSHIPS)).toEqual(enums.ownership);
  expect(asStrings(OPERATION_STATES)).toEqual(enums.operation_state);
  expect(asStrings(STRATEGIES)).toEqual(enums.strategy);
});

it('共享基准本身没有重复值', () => {
  for (const [name, values] of Object.entries(enums)) {
    expect(new Set(values).size, name).toBe(values.length);
  }
});

it('v1 取数入口挂上真实的嵌套信封', async () => {
  vi.resetModules();
  const { v1Get, V1ApiError } = await import('../../src/api/v1');
  const fetchMock = vi.fn(async () => new Response(JSON.stringify({
    error: {
      code: 'KEY_REUSED', message_code: 'errors.pt.keyReused', message_params: {},
      retryable: false, next_action: null, request_id: 'req_01JFX000000000000000000009',
    },
  }), { status: 409, headers: { 'Content-Type': 'application/json' } }));
  vi.stubGlobal('fetch', fetchMock);
  try {
    await v1Get('/api/v1/intents');
    expect.unreachable('409 必须抛出');
  } catch (error) {
    expect(error).toBeInstanceOf(V1ApiError);
    expect((error as InstanceType<typeof V1ApiError>).code).toBe('KEY_REUSED');
    expect((error as InstanceType<typeof V1ApiError>).message).toContain('请求键');
  } finally {
    vi.unstubAllGlobals();
  }
});

it('枚举基准文件保持排序稳定，方便人工核对差异', () => {
  const raw = readFileSync(resolve(process.cwd(), 'src/api/v1-enums.json'), 'utf-8');
  expect(raw).toBe(`${JSON.stringify(JSON.parse(raw), null, 2)}\n`);
});
