import { QueryClientProvider, notifyManager } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { CLIENT_UPDATES_EVENT, noticeFailedResponse } from '../../src/core/service-status';
import { queryClient } from '../../src/react/query';
import { PtActivity } from '../../src/react/pt/tasks';
import { PtLineage } from '../../src/react/pt/lineage';
import { PtSearch } from '../../src/react/pt/search';
import { PtConnections, PtDownloaders } from '../../src/react/pt/settings';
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
    const value = path === 'status' ? routes.status || status : routes[path];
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
  queryClient.setQueryData(['catalog-summary', 'exclude_vertical=1', 0], { total: 2 });
  queryClient.setQueryData(['catalog-short-layout', 'seed', 6], { cuts: [] });
  const line = { ...task, asset_id: 3, paths: [], source: { label: 'MT' }, hidden: false };
  const { press, writes } = await render(<PtLineage id={3} />, { 'assets/3/lineage': line, 'assets/3/visibility': {} });
  line.hidden = true;
  await press('从媒体库隐藏');
  expect(queryClient.getQueryData(['item', 3])).toEqual({ id: 3, disposal: 'keep', pt_hidden: true });
  expect(queryClient.getQueryState(['catalog-grid'])?.isInvalidated).toBe(true);
  expect(queryClient.getQueryState(['catalog-summary', 'exclude_vertical=1', 0])?.isInvalidated).toBe(true);
  expect(queryClient.getQueryState(['catalog-short-layout', 'seed', 6])?.isInvalidated).toBe(true);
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
    mappings: { items: [{ mapping_id: 'old', source_root_id: 'S1', library_root_id: 'L1',
      downloader_id: 'D1', revision: 3, version: 2, active: false }] },
    'mappings/probe': { ok: true, checks: [], expires_at: new Date(Date.now() + 60000).toISOString(), probe_id: 'P' },
  });
  const path = host.querySelector<HTMLInputElement>('input[name="remote_root"]');
  await type(path, '/data');
  await press('检查路径');
  expect(writes[0].body).toMatchObject({ remote_root: '/data', allow_test_files: false, mode: 'index_in_place' });
  const save = () => [...host.querySelectorAll('button')].find(el => el.textContent === '保存映射');
  expect(save()?.disabled).toBe(false);
  await type(path, '/data/new');
  expect(save()?.disabled).toBe(true);
  await press('检查路径');
  await press('保存映射');
  expect(writes[2].body).toEqual({ mode: 'index_in_place', probe_id: 'P', expected_revision: 3, downloader_id: 'D1' });
});

it('只读模式仍可看任务和 Tracker，不出现搜索、下载控制和凭据表单', async () => {
  const { host, writes } = await render(<><PtActivity /><PtConnections /></>, {
    status: { ...status, writable: false, configurable: false, mounts: [{ id: 'S1', state: 'frozen' }] },
    'activity-downloads': { client_tasks: { items: [{ ...task, trackers: [{ state: 'working' }] }] },
      pending_intents: [], legacy_tasks: [] },
  });
  expect(host.textContent).toContain('通信正常');
  expect(host.textContent).toContain('挂载异常');
  expect(host.textContent).not.toContain('暂停');
  expect(host.textContent).not.toContain('搜索资源');
  expect(host.querySelector('input[type=password]')).toBeNull();
  expect(writes).toEqual([]);
});

it('普通任务控制直接发动作，未知提交只展示核对按钮', async () => {
  const { press, host, writes } = await render(<PtActivity />, {
    'activity-downloads': { client_tasks: { items: [task] }, pending_intents: [{ intent_id: 'I2', revision: 4,
      submission_state: 'submit_unknown', allowed_actions: ['cancel', 'retry_acquire', 'reconcile'] }], legacy_tasks: [] },
    'tasks/T1/actions': { operation_id: 'O2' }, 'operations/O2': { state: 'succeeded' },
    'intents/I2/actions': { intent_id: 'I2' },
  });
  expect(host.textContent).not.toContain('再次取种');
  expect(host.textContent).not.toContain('取消提交');
  await press('核对结果');
  await press('暂停');
  expect(writes).toEqual([
    { path: 'intents/I2/actions', body: { action: 'reconcile', expected_revision: 4, idempotency_key: expect.any(String) } },
    { path: 'tasks/T1/actions', body: { action: 'stop', expected_revision: 1, idempotency_key: expect.any(String) } },
  ]);
});

it('恢复未决提交先查旧键，查无记录也不自动重试，人工重试保持原参数', async () => {
  const pending = { idempotency_key: 'old', downloader_id: 'D1', target_id: 'M', mapping_id: 'X', candidate_id: 'Y',
    strategy: 'index_in_place', start_mode: 'hold' };
  sessionStorage.setItem('peach.pt.pending', JSON.stringify(pending));
  const { writes, press } = await render(<PtSearch />, {
    intents: { intent_id: 'I2', submission_state: 'queued' }, 'intents/I2': { intent_id: 'I2', submission_state: 'queued' },
  });
  expect(writes).toEqual([]);
  await press('查回提交记录');
  expect(writes).toEqual([{ path: 'intents/lookup', body: { idempotency_key: 'old' } }]);
  await press('按原请求重试');
  expect(writes[1]).toEqual({ path: 'intents', body: pending });
  expect(sessionStorage.getItem('peach.pt.pending')).toBeNull();
});

it('启用站点使用已保存 ID 探测，并用探测后的新修订启用', async () => {
  const { press, writes } = await render(<PtConnections />, {
    connections: { items: [{ id: 'S1', kind: 'mteam', revision: 3, enabled: false, label: 'MT', secret_present: true }] },
    'connections/probe': { ok: true, revision: 4, state: 'ok' }, 'connections/S1': { enabled: true },
  });
  await press('检查并启用');
  expect(writes).toEqual([
    { path: 'connections/probe', body: { connection_id: 'S1' } },
    { path: 'connections/S1', body: { enabled: true, expected_revision: 4 } },
  ]);
});

it('站点新建只提交已检查的配置，凭据不会进入查询缓存', async () => {
  const { host, press, writes } = await render(<PtConnections />, {
    connections: { items: [] }, 'connections/probe': { ok: true, state: 'ok' },
  });
  await type(host.querySelector<HTMLInputElement>('input[type=text]'), 'Test');
  await type(host.querySelector<HTMLInputElement>('input[type=password]'), 'test-credential');
  await press('检查连接');
  await press('保存配置');
  expect(writes[1].body).toEqual(writes[0].body);
  expect(writes[1].body).toMatchObject({ kind: 'mteam', label: 'Test', secret: { x_api_key: 'test-credential' } });
  expect(host.querySelector<HTMLInputElement>('input[type=password]')?.value).toBe('');
  expect(JSON.stringify(queryClient.getQueriesData({ queryKey: ['pt'] }))).not.toContain('test-credential');
});

it('站点用途独立配置，自动投递必须主动授权并保留已有搜索权限', async () => {
  const { host, writes, press } = await render(<PtConnections />, {
    connections: { items: [{ id: '19', site_id: 'site', kind: 'mteam', label: '站点', revision: 8, enabled: true, uses: ['search'] }] },
    'connections/19': { id: '19' },
  });
  await press('编辑');
  const [search, latest, auto] = host.querySelectorAll<HTMLInputElement>('input[type=checkbox]');
  expect([search.checked, latest.checked, auto.checked]).toEqual([true, false, false]);
  await click(latest);
  await click(auto);
  await press('保存配置');
  expect(writes[0].body).toMatchObject({ expected_revision: 8, secret_action: 'keep', uses: ['search', 'latest', 'auto'] });
});
