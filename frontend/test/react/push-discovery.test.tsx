import { expect, it, vi } from 'vitest';

import { PushDiscoveryForm } from '../../src/react/settings/push-discovery-settings';
import type { PushDiscoveryState } from '../../src/react/bundle';
import { buttonNamed, click, fetchMock, mount, sentBody, settle, switches } from './render';

const state = (patch: Partial<PushDiscoveryState> = {}): PushDiscoveryState => ({
  enabled: true, watch_local: true, available: true,
  local_running: true, local_message: '', local_roots: ['R:\\media'],
  queue: { pending: 0, submitted: 3, ingested: 3, missing: 0, dropped: 0, timed_out: 0, failed: 0 },
  ...patch,
});

it('自动发现只提交本地文件监视与入库开关', async () => {
  const fetcher = fetchMock(200, state({ watch_local: false }));
  vi.stubGlobal('fetch', fetcher);
  const host = await mount(<PushDiscoveryForm initial={state()} receipt={vi.fn()} />);
  expect(switches(host)).toHaveLength(2);
  await click(switches(host)[1]);
  await click(buttonNamed('保存配置', host));
  await settle();
  expect(sentBody(fetcher)).toEqual({ enabled: true, watch_local: false });
});

it('入库失败时给出服务端记下的原因与失败数，没有失败时不出现', async () => {
  const queue = { ...state().queue, failed: 2, last_error: 'database is locked' };
  const failing = await mount(<PushDiscoveryForm initial={state({ queue })} receipt={vi.fn()} />);
  const alert = failing.querySelector('[role="alert"]');
  expect(alert?.textContent).toContain('最近一次入库失败');
  expect(alert?.textContent).toContain('database is locked');
  expect(failing.textContent).toContain('已入库 3 个文件，2 个入库失败');

  const healthy = await mount(<PushDiscoveryForm initial={state()} receipt={vi.fn()} />);
  expect(healthy.querySelector('[role="alert"]')).toBeNull();
  expect(healthy.textContent).not.toContain('入库失败');

  const disabled = await mount(<PushDiscoveryForm initial={state({ enabled: false, queue })} receipt={vi.fn()} />);
  expect(disabled.querySelector('[role="alert"]')).toBeNull();
});
