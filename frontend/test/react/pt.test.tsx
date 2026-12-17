import { QueryClientProvider, notifyManager } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { CLIENT_UPDATES_EVENT, noticeFailedResponse } from '../../src/core/service-status';
import { queryClient } from '../../src/react/query';
import { PtActivity } from '../../src/react/pt/tasks';
import { PtLineage } from '../../src/react/pt/lineage';
import { PtSearch } from '../../src/react/pt/search';
import { PtDownloaders } from '../../src/react/pt/settings';
import { mount, click, settle, type } from './render';

notifyManager.setScheduler(notify => notify());
afterEach(() => { queryClient.clear(); sessionStorage.clear() });

const task = { id: 'T1', title: 'ABC-123', revision: 1, ownership: 'peach_managed', asset_ids: [3],
  stale: false, download_state: 'completed', seeding_state: 'stalled', trackers: [{ state: 'ok', site_id: 'MT' }],
  organization_state: 'registered', metadata_state: 'pending', playable: true, allowed_actions: ['stop', 'remove_keep_files'] };
const status = { writable: true, configurable: true, connections: [{ id: 'S1', label: 'MT', enabled: true }], libraries: [{ id: 'L1', label: '电影' }],
  downloaders: [{ id: 'D1', label: 'qB', enabled: true, mappings: [{ id: 'M1', label: '电影目录', library_id: 'L1' }] }] };

/** 只允许访问 v1 服务，按路径收集每次写入的参数。 */
async function render(element: ReactElement, routes: Record<string, unknown>) {
  const writes: Array<{ path: string; body: Record<string, unknown> }> = [];
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    const path = url.replace(/^\/api\/v1\//, '');
    if (init.body) writes.push({ path, body: JSON.parse(String(init.body)) });
    const value = path === 'status' ? status : routes[path];
    if (value instanceof Error) throw value;
    return value instanceof Response ? value.clone() : Response.json(value ?? {}, { status: value ? 200 : 404 });
  });
  const host = await mount(<QueryClientProvider client={queryClient}>{element}</QueryClientProvider>);
  await settle();
  return { host, writes, press: async (name: string) => {
    await click([...host.querySelectorAll('button')].find(button => button.textContent?.trim() === name));
    await settle();
  } };
}

it('迁移期间的嵌套错误触发横幅，其他故障不触发', () => {
  const refresh = vi.fn();
  document.addEventListener(CLIENT_UPDATES_EVENT, refresh);
  noticeFailedResponse(503, { error: { message_code: 'other' } });
  noticeFailedResponse(503, { error: { message_code: 'api.ledger.migrating' } });
  document.removeEventListener(CLIENT_UPDATES_EVENT, refresh);
  expect(refresh).toHaveBeenCalledTimes(1);
});

it('预览不写下载器，确认携带原版本及一次性票据，观察任务不显示写操作', async () => {
  const { host, writes, press } = await render(<PtActivity />, {
    'activity-downloads': { client_tasks: { items: [task, { ...task, id: 'T2', ownership: 'adopted_observe' }] },
      pending_intents: [], legacy_tasks: [] },
    'tasks/T1/preview': { impact: { file_count: 2, asset_ids: [3], keep_files: true, remote_change: true },
      expires_at: new Date(Date.now() + 60000).toISOString(), confirmation_id: 'K1' },
    'tasks/T1/actions': { operation_id: 'O1' }, 'operations/O1': { state: 'unknown' },
  });
  expect(host.textContent).toContain('做种停滞');
  expect([...host.querySelectorAll('button')].filter(el => el.textContent === '暂停')).toHaveLength(1);
  await press('移除任务并保留文件');
  expect(writes).toEqual([{ path: 'tasks/T1/preview', body: { action: 'remove_keep_files', expected_revision: 1 } }]);
  await press('确认操作');
  expect(writes[1].body).toMatchObject({ expected_revision: 1, confirmation_id: 'K1', idempotency_key: expect.any(String) });
  expect(host.textContent).toContain('未知');
});

it('隐藏和恢复只改可见性，同步作品与网格缓存', async () => {
  queryClient.setQueryData(['item', 3], { id: 3, disposal: 'keep' });
  queryClient.setQueryData(['catalog-grid'], { pages: [] });
  const line = { ...task, asset_id: 3, paths: [], source: { label: 'MT' }, hidden: false };
  const { press, writes } = await render(<PtLineage id={3} />, { 'assets/3/lineage': line, 'assets/3/visibility': {} });
  line.hidden = true;
  await press('从媒体库隐藏');
  expect(queryClient.getQueryData(['item', 3])).toEqual({ id: 3, disposal: 'keep', pt_hidden: true });
  expect(queryClient.getQueryState(['catalog-grid'])?.isInvalidated).toBe(true);
  line.hidden = false;
  await press('恢复显示');
  expect(writes.map(write => write.body)).toEqual([{ hidden: true }, { hidden: false }]);
});

it('部分失败仍能提交另一站，丢失响应先按原键查回且不重发', async () => {
  const { host, press, writes } = await render(<PtSearch initial="ABC-123" />, {
    search: { search_id: 'A', expires_at: new Date(Date.now() + 600000).toISOString() },
    'search/A': { state: 'partial', revision: 1, sources: [{ connection_id: 'S2', status: 'timeout' }],
      items: [{ candidate_id: 'C', target_id: 'Y', site_id: 'MT', connection_id: 'S1', transport: 'torrent',
        name: 'ABC-123 4K', allowed_actions: ['select'], reasons: [], size_bytes: 4300, download_factor: '0' }] },
    intents: new TypeError(), 'intents/lookup': { intent_id: 'I1', submission_state: 'queued' },
    'intents/I1': { intent_id: 'I1', submission_state: 'queued' },
  });
  await press('搜索资源');
  expect(host.textContent).toContain('超时');
  await press('选择下载');
  await press('确认下载');
  expect(writes.map(write => write.path)).toEqual(['search', 'intents', 'intents/lookup']);
  expect(writes[1].body).toMatchObject({ mapping_id: 'M1', downloader_id: 'D1', idempotency_key: writes[2].body.idempotency_key });
  expect(host.textContent).toContain('查看任务');
});

it('只读探测目录，通过后才能保存，修改路径即丢弃旧凭证', async () => {
  const { host, press, writes } = await render(<PtDownloaders />, {
    downloaders: { items: [{ id: 'D1', driver: 'transmission', label: 'TR', revision: 2 }] },
    roots: { items: [{ root_id: 'S1', label: '下载', kind: 'source' }, { root_id: 'L1', label: '电影', kind: 'library' }] },
    mappings: { items: [] }, 'mappings/probe': { ok: true, checks: [], expires_at: new Date(Date.now() + 60000).toISOString(), probe_id: 'P' },
  });
  const path = host.querySelector<HTMLInputElement>('input[name="remote_root"]');
  await type(path, '/data');
  await press('检查路径');
  expect(writes[0].body).toMatchObject({ remote_root: '/data', allow_test_files: false, mode: 'index_in_place' });
  const save = () => [...host.querySelectorAll('button')].find(el => el.textContent === '保存映射');
  expect(save()?.disabled).toBe(false);
  await type(path, '/data/new');
  expect(save()?.disabled).toBe(true);
});
