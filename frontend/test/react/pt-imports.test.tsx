/** 存量接管只经任务中心操作。每个测试用同一入口核对权限与实际发送的确认参数。 */
import { QueryClientProvider, notifyManager } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';
import { PtActivity } from '../../src/react/pt/tasks';
import { queryClient } from '../../src/react/query';
import { buttonNamed, choose, click, mount, settle } from './render';

notifyManager.setScheduler(notify => notify());
afterEach(() => queryClient.clear());

const status = { writable: true, configurable: true, libraries: [{ id: 'L', label: '电影' }], connections: [],
  downloaders: [{ id: 'D', label: 'qB', enabled: true, generation: 1,
    mappings: [{ id: 'M', label: '电影原件', library_id: 'L' }] }] };
const candidate = { candidate_id: 'A', title: 'Alpha', mapping_id: 'M', ownership: 'adopted_observe',
  allowed_ownership: ['adopted_observe', 'adopted_index', 'adopted_manage'], allowed_actions: ['verify', 'stop'],
  hash_version: 3, download_state: 'completed', seeding_state: 'seeding', shared_files: ['main.mkv'], affected_tasks: ['T9'],
  files: [{ remote_index: 8, source_rel_path: 'alpha/video.mkv', size_bytes: 1024 }], conflicts: ['shared_files'] };
const expiry = () => new Date(Date.now() + 60_000).toISOString();
const page = () => ({ preview_id: 'P', revision: 3, expires_at: expiry(), counts: { total: 3, review: 1, existing: 1 },
  items: [candidate, { ...candidate, candidate_id: 'X', title: 'Excluded', allowed_ownership: [],
    hash_version: 2, conflicts: ['pure_v2'] }], next_cursor: 'next/2' });

/** 使用脱敏的两页数据。请求失败和权限变化均由测试显式模拟。 */
async function open(routes: Record<string, unknown> = {}) {
  const writes: { path: string; body: Record<string, unknown> }[] = [];
  const defaults: Record<string, unknown> = { status, 'activity-downloads?view=queue': { client_tasks: { items: [] } },
    'imports/preview': page(), 'imports/P?cursor=next%2F2': { ...page(), next_cursor: null,
      items: [{ ...candidate, title: 'Beta', candidate_id: 'B', allowed_ownership: ['adopted_observe'] }] } };
  vi.stubGlobal('fetch', (url: string, init: RequestInit) => {
    const path = url.replace(/^\/api\/v1\//, '');
    if (init.body) writes.push({ path, body: JSON.parse(String(init.body)) });
    const value = routes[path] ?? defaults[path];
    if (value instanceof Error) return Promise.reject(value);
    return Promise.resolve(value instanceof Response ? value.clone() : Response.json(value || {}, { status: value ? 200 : 404 }));
  });
  const host = await mount(<QueryClientProvider client={queryClient}><PtActivity /></QueryClientProvider>);
  await settle();
  const button = (name: string) => buttonNamed(name, host);
  const press = async (name: string) => { await click(button(name)); await settle() };
  const checkbox = (name: string) => [...host.querySelectorAll('label')].find(element =>
    element.textContent?.includes(name) && element.querySelector('input[type=checkbox]'))?.querySelector<HTMLInputElement>('input');
  const check = async (name: string) => { await click(checkbox(name)); await settle() };
  const preview = async () => { await press('接管已有任务'); await check('电影原件'); await press('只读预览') };
  return { button, check, checkbox, host, press, preview, writes };
}

it.each([{ writable: false }, { configurable: false }])('缺少写入或配置权限时不加载接管入口 %o', async flags => {
  const { button, writes } = await open({ status: { ...status, ...flags } });
  expect(button('接管已有任务')).toBeNull();
  expect(writes).toEqual([]);
});

it('只读取勾选的映射，识别混合及纯 v2，跨页保留选择并默认零授权', async () => {
  const { check, press, preview, host, checkbox, writes, button } = await open();
  await preview();
  expect(writes).toEqual([{ path: 'imports/preview', body: { downloader_id: 'D', mapping_ids: ['M'] } }]);
  expect(host.textContent).toContain('混合种子');
  expect(host.textContent).toContain('纯 v2');
  expect(host.textContent).toContain('alpha/video.mkv');
  expect(host.textContent).toContain('main.mkv');
  expect(host.textContent).toContain('T9');
  expect(checkbox('Alpha')?.checked).toBe(false);
  expect(checkbox('Excluded')?.disabled).toBe(true);
  expect(button('核对接管范围')?.disabled).toBe(true);
  await check('Alpha');
  await press('加载更多');
  expect(checkbox('Alpha')?.checked).toBe(true);
  expect(checkbox('Beta')?.checked).toBe(false);
  expect(writes).toHaveLength(1);
});

/** 签票绑定最终权限清单。只有明确选择管理时，动作权限才能传入服务端。 */
const ticket = (change = {}) => ({ confirmation_id: 'token', expires_at: expiry(),
  impact: { total: 2, observe: 1, index: 0, manage: 1, actions: ['verify'], shared_files: ['a.mkv'], affected_tasks: ['9'] },
  ...change });
const pick = (host: HTMLElement, option: string) => choose(host.querySelector('[aria-haspopup=listbox][aria-label*=授权范围]'), option);

it('逐项选择管理权限，改选使签票失效，按任务原名展示部分失败原因', async () => {
  const { host, preview, check, press, writes, button, checkbox } = await open({
    'imports/P/confirmation': ticket(), 'imports/confirm': { operation_id: 'O' },
    'operations/O': { state: 'partial', results: [
      { candidate_id: 'A', ownership: 'adopted_manage', task_id: '11', state: 'succeeded' },
      { candidate_id: 'B', ownership: 'adopted_observe', state: 'failed', reason: 'MAPPING_STALE' },
    ] },
  });
  await preview();
  await check('Alpha');
  await pick(host, '逐项授权管理');
  expect(checkbox('启动')).toBeUndefined();
  expect(checkbox('移除任务并保留文件')).toBeUndefined();
  expect(button('核对接管范围')?.disabled).toBe(true);
  await check('重新校验');
  await press('加载更多');
  await check('Beta');
  await press('核对接管范围');
  const choices = [{ candidate_id: 'A', ownership: 'adopted_manage', actions: ['verify'] },
    { candidate_id: 'B', ownership: 'adopted_observe' }];
  expect(writes[1]).toEqual({ path: 'imports/P/confirmation', body: { choices, expected_revision: 3 } });
  expect(host.querySelector('[role=alert]')?.textContent).toContain('a.mkv');
  expect(host.querySelector('[role=alert]')?.textContent).toContain('Alpha');
  await pick(host, '原地登记');
  expect(button('确认接管')).toBeNull();
  expect(checkbox('重新校验')).toBeUndefined();
  await pick(host, '逐项授权管理');
  expect(checkbox('重新校验')?.checked).toBe(false);
  await check('重新校验');
  await press('核对接管范围');
  await press('确认接管');
  expect(writes[3]).toEqual({ path: 'imports/confirm', body: { choices, confirmation_id: 'token', preview_id: 'P',
    expected_revision: 3, idempotency_key: expect.any(String) } });
  expect(host.textContent).toContain('部分完成');
  expect(host.textContent).toContain('Beta · 失败');
  expect(host.textContent).toContain('Alpha · 成功');
  expect(button('确认接管')).toBeNull();
});

it('观察或登记不携带动作，确认响应丢失只允许人工原键重放', async () => {
  const routes: Record<string, unknown> = { 'imports/P/confirmation': ticket({
    impact: { total: 1, observe: 0, index: 1, manage: 0, actions: [], shared_files: [], affected_tasks: [] } }),
    'imports/confirm': new Error('lost') };
  const { host, press, preview, check, writes } = await open(routes);
  await preview();
  await check('Alpha');
  await pick(host, '原地登记');
  await press('核对接管范围');
  expect(writes[1].body.choices).toEqual([{ candidate_id: 'A', ownership: 'adopted_index' }]);
  await press('确认接管');
  expect(writes).toHaveLength(3);
  routes['imports/confirm'] = { operation_id: 'O' };
  routes['operations/O'] = { state: 'succeeded', results: [{ candidate_id: 'A', task_id: '8', state: 'succeeded', ownership: 'adopted_index' }] };
  await press('按原请求重试');
  expect(writes[3]).toEqual(writes[2]);
  expect(host.textContent).toContain('Alpha · 成功');
});

it('过期的确认票不能提交，实例代次变化清空候选和签票', async () => {
  const current = { ...status };
  const { host, press, preview, check, button, writes } = await open({ status: current,
    'imports/P/confirmation': ticket({ expires_at: new Date(Date.now() - 1000).toISOString() }) });
  await preview();
  await check('Alpha');
  await press('核对接管范围');
  expect(button('确认接管')).toBeNull();
  expect(host.textContent).toContain('预览已过期');
  queryClient.setQueryData(['pt', 'status'], { ...current, downloaders: [{ ...current.downloaders[0], generation: 2 }] });
  await settle();
  expect(host.textContent).not.toContain('Alpha');
  expect(writes).toHaveLength(2);
});

it('只登记任务只允许本地解除，观察没有控制；解除仍需预览并明确保留原件', async () => {
  const entry = { id: '10', revision: 5, title: 'Entry', allowed_actions: ['start', 'release_control', 'remove_keep_files'],
    asset_ids: [], trackers: [], download_state: 'completed', seeding_state: 'seeding', ownership: 'adopted_index' };
  const { press, button, writes } = await open({
    'activity-downloads?view=queue': { client_tasks: { items: [entry, { ...entry, id: '11', ownership: 'adopted_observe' }] } },
    'tasks/10/preview': { impact: { downloader_label: 'qB', file_count: 1, asset_ids: [], keep_files: true, remote_change: false },
      expires_at: expiry(), confirmation_id: 'release' },
    'tasks/10/actions': { operation_id: 'U' }, 'operations/U': { state: 'succeeded' },
  });
  await press('详情');
  expect(button('启动')).toBeNull();
  expect(button('移除任务并保留文件')).toBeNull();
  await press('解除接管');
  expect(writes).toHaveLength(1);
  await press('确认操作');
  expect(writes[1].body).toMatchObject({ action: 'release_control', expected_revision: 5, confirmation_id: 'release' });
});
