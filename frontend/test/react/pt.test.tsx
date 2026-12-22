import { QueryClientProvider, notifyManager } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { CLIENT_UPDATES_EVENT, noticeFailedResponse } from '../../src/core/service-status';
import { queryClient } from '../../src/react/query';
import { PtActivity } from '../../src/react/pt/tasks';
import { PtLineage } from '../../src/react/pt/lineage';
import { BatchButton } from '../../src/react/pt/batch';
import { PtSearch } from '../../src/react/pt/search';
import { PtConnections, PtDownloaders } from '../../src/react/pt/settings';
import { mount, click, settle, type, choose } from './render';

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
    const route = path === 'status' ? routes.status || status : routes[path];
    const value = typeof route === 'function' ? route(writes.at(-1)?.body) : route;
    if (value instanceof Error) throw value;
    return value instanceof Response ? value.clone() : Response.json(value ?? {}, { status: value ? 200 : 404 });
  });
  const host = await mount(<QueryClientProvider client={queryClient}>{element}</QueryClientProvider>);
  await settle();
  return { host, writes, press: async (name: string) => {
    await click([...(document.querySelector('[role=dialog]') || host).querySelectorAll('button')].find(button => button.textContent?.trim() === name));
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
    'activity-downloads?view=queue': { client_tasks: { items: [task, { ...task, id: 'T2', ownership: 'adopted_observe' }] },
      pending_intents: [], legacy_tasks: [] },
    'tasks/T1/preview': { impact: { file_count: 2, asset_ids: [3], keep_files: true, remote_change: true },
      expires_at: new Date(Date.now() + 60000).toISOString(), confirmation_id: 'K1' },
    'tasks/T1/actions': { operation_id: 'O1' }, 'operations/O1': { state: 'unknown' },
  });
  await press('详情');
  expect(host.textContent).toContain('做种中，等待连接');
  expect([...host.querySelectorAll('button')].filter(el => el.textContent === '暂停')).toHaveLength(1);
  await press('移除任务并保留文件');
  expect(writes).toEqual([{ path: 'tasks/T1/preview', body: { action: 'remove_keep_files', expected_revision: 1 } }]);
  await press('确认操作');
  expect(writes[1].body).toMatchObject({ expected_revision: 1, confirmation_id: 'K1', idempotency_key: expect.any(String) });
  expect(host.textContent).toContain('正在移除');
});

it('暂停只提交一次，等待下载器和短暂断网后均自动读取到成功', async () => {
  let reads = 0;
  const active = { ...task, download_state: 'downloading', seeding_state: 'not_ready', asset_ids: [], progress: 0.109 };
  const { host, press, writes } = await render(<PtActivity />, {
    'activity-downloads?view=queue': () => ({ client_tasks: { items: [reads < 3 ? active :
      { ...active, download_state: 'paused', allowed_actions: ['start'] }] } }),
    'tasks/T1/actions': { operation_id: 'O3' },
    'operations/O3': () => ++reads === 1 ? { state: 'unknown', reason: 'CLIENT_STATE_PENDING', next_action: 'poll' }
      : reads === 2 ? Error('offline') : { state: 'succeeded' },
    'tasks/T1': active,
  });
  await press('暂停');
  expect(host.textContent).toContain('正在暂停');
  expect(host.textContent).not.toMatch(/核对结果|依赖服务离线/);
  await press('详情');
  expect(host.textContent).not.toMatch(/未就绪|暂不可用|11%/);
  await vi.waitFor(() => expect(host.textContent).toContain('恢复下载'), { timeout: 8000 });
  expect(writes).toHaveLength(1);
}, 10000);

it('暂停回包丢失仅用原键查回，不重发控制指令', async () => {
  const { press, host, writes } = await render(<PtActivity />, {
    'activity-downloads?view=queue': { client_tasks: { items: [{ ...task, download_state: 'downloading' }] } },
    'tasks/T1/actions': Error('lost'),
    'tasks/T1/actions/lookup': { operation_id: 'O4' }, 'operations/O4': { state: 'running' },
  });
  await press('暂停');
  expect(writes.map(w => w.path)).toEqual(['tasks/T1/actions', 'tasks/T1/actions/lookup']);
  expect(writes[1].body).toEqual({ idempotency_key: writes[0].body.idempotency_key });
  expect(host.textContent).toContain('正在暂停');
  expect(host.textContent).not.toContain('操作结果未知');
});

it('重进下载页区分正在换种与已保留旧种，等待提交时不催用户再次核对', async () => {
  const { host } = await render(<PtActivity />, {
    'activity-downloads?view=queue': { client_tasks: { items: [
      { ...task, allowed_actions: [], pending_action: 'replace', switch_state: 'submitted' },
    ] }, pending_intents: [{ intent_id: 'I2', code_key: 'A', submission_state: 'submit_unknown',
      reason: 'DEPENDENCY_OFFLINE', allowed_actions: ['reconcile'] }] },
  });
  expect(host.textContent).toContain('正在移除原种');
  expect(host.textContent).not.toMatch(/请核对|依赖服务离线|核对结果/);
  expect(host.textContent).toContain('正在自动确认');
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

it('下载页换种只搜同番号，排除原发布和错号，确认保留文件后才投递', async () => {
  const alternative = { candidate_id: 'C', target_id: '7', site_id: 'MT', connection_id: 'S1', transport: 'torrent',
    release_id: '43', code_key: task.title, name: 'ABC-123 4K', allowed_actions: [], reasons: ['IN_PROGRESS'],
    match: 'exact', size_bytes: 1024, seeders: 12, site_labels: ['中字'] };
  const { host, press, writes } = await render(<PtActivity />, {
    'activity-downloads?view=queue': { client_tasks: { items: [task, { ...task, id: '12', downloader_id: 'D1',
      library_id: 'L1', mapping_id: 'M1', download_state: 'downloading', asset_ids: [], seeding_state: 'not_ready',
      replacement: { target_id: '7', site_id: 'MT', release_id: '42' } }] }, pending_intents: [] },
    search: { search_id: 'A', expires_at: new Date(Date.now() + 600000).toISOString() },
    'search/A': { state: 'complete', revision: 1, sources: [], items: [alternative,
      { ...alternative, candidate_id: 'D', release_id: '42', name: '原发布' },
      { ...alternative, candidate_id: 'E', target_id: '9', name: '其他作品' }] },
    'tasks/12/preview': { confirmation_id: 'OK', expires_at: new Date(Date.now() + 60000).toISOString(),
      impact: { keep_files: true, asset_ids: [], file_count: 1, remote_change: true } },
    intents: { intent_id: 'I1', submission_state: 'queued' }, 'intents/I1': { intent_id: 'I1', submission_state: 'queued' },
  });
  await press('换种');
  expect(writes[0].body).toMatchObject({ library_id: 'L1', query: task.title, query_type: 'code', scope: 'pt' });
  expect(host.textContent).toContain('ABC-123 4K');
  expect(host.textContent).not.toMatch(/原发布|其他作品/);
  await press('选用此种');
  expect(writes.map(w => w.path)).toEqual(['search', 'tasks/12/preview']);
  expect(host.textContent).toContain('保留原文件');
  await press('确认换种');
  expect(writes.map(w => w.path)).toEqual(['search', 'tasks/12/preview', 'intents']);
  expect(writes[2].body).toMatchObject({ candidate_id: 'C', target_id: '7', mapping_id: 'M1', downloader_id: 'D1',
    replacement: { task_id: 12, expected_revision: 1, confirmation_id: 'OK' } });
});

it('换种无其他结果时可以退出，已完成和过期任务不给入口', async () => {
  const waiting = { ...task, id: '7', downloader_id: 'D1', mapping_id: 'M1', library_id: 'L1',
    download_state: 'pending', asset_ids: [], replacement: { target_id: '7', site_id: 'MT', release_id: '42' } };
  const { host, press, writes } = await render(<PtActivity />, {
    'activity-downloads?view=queue': { client_tasks: { items: [waiting, { ...waiting, id: '9', stale: true },
      { ...waiting, id: '10', download_state: 'completed' }] }, pending_intents: [] },
    search: { search_id: 'B', expires_at: new Date(Date.now() + 600000).toISOString() },
    'search/B': { state: 'complete', revision: 1, sources: [], items: [] },
  });
  expect([...host.querySelectorAll('button')].filter(b => b.textContent === '换种')).toHaveLength(1);
  await press('换种');
  expect(host.textContent).toContain('原任务保持不变');
  await press('取消换种');
  expect(writes.map(w => w.path)).toEqual(['search']);
});

it('部分失败仍能提交另一站，丢失响应先按原键查回且不重发', async () => {
  const { host, press, writes } = await render(<PtSearch initial="ABC-123" />, {
    status: { ...status, downloaders: [{ ...status.downloaders[0],
      mappings: [{ ...status.downloaders[0].mappings[0], mode: 'hardlink', auto_hardlink: true }] }] },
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
  expect(host.textContent).toContain('自动硬链接');
  await press('确认下载');
  expect(writes.map(write => write.path)).toEqual(['search', 'intents', 'intents/lookup']);
  expect(writes[1].body).toMatchObject({ mapping_id: 'M1', downloader_id: 'D1', strategy: 'hardlink', idempotency_key: writes[2].body.idempotency_key });
  expect(host.textContent).toContain('查看下载');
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
  const { host, writes, press } = await render(<><PtActivity /><PtConnections /></>, {
    status: { ...status, writable: false, configurable: false, mounts: [{ id: 'S1', state: 'frozen' }] },
    'activity-downloads?view=queue': { client_tasks: { items: [{ ...task, trackers: [{ state: 'working' }] }] },
      pending_intents: [], legacy_tasks: [] },
  });
  await press('详情');
  expect(host.textContent).toContain('通信正常');
  expect(host.textContent).toContain('挂载异常');
  expect([...host.querySelectorAll('button')].some(el => el.textContent === '暂停')).toBe(false);
  expect(host.textContent).not.toContain('搜索资源');
  expect(host.querySelector('input[type=password]')).toBeNull();
  expect(writes).toEqual([]);
});

it('限流排队显示自动恢复时间，不提供重复取种操作', async () => {
  const { host, writes } = await render(<PtActivity />, {
    'activity-downloads?view=queue': { client_tasks: { items: [] }, pending_intents: [{
      intent_id: 'I4', revision: 3, submission_state: 'queued', reason: 'RATE_LIMITED',
      retry_at: '2026-12-19T15:11:22.000Z', allowed_actions: ['cancel'],
    }] },
  });
  expect(host.textContent).toContain('站点限流');
  expect(host.textContent).toContain('自动重试');
  expect(host.textContent).not.toContain('再次取种');
  expect(writes).toEqual([]);
});

it('不支持的种子版本显示处理建议，保留阻止状态且不自动取种', async () => {
  const { host, writes } = await render(<PtActivity />, {
    'activity-downloads?view=queue': { client_tasks: { items: [] }, pending_intents: [{
      intent_id: 'I5', revision: 1, submission_state: 'blocked', reason: 'meta_version_unsupported',
      allowed_actions: ['retry_acquire', 'cancel'],
    }] },
  });
  await click(host.querySelector('[aria-label="需处理"]'));
  expect(host.textContent).toContain('已阻止');
  expect(host.textContent).toContain('请选择其他 v1 种子');
  expect(host.textContent).not.toContain('meta_version_unsupported');
  expect(writes).toEqual([]);
});

it('取种地址被拒时说明具体原因，二次确认才重试原任务', async () => {
  const { host, press, writes } = await render(<PtActivity />, {
    'activity-downloads?view=queue': { client_tasks: { items: [] }, pending_intents: [{
      intent_id: 'I3', revision: 4, submission_state: 'acquisition_unknown',
      reason: 'DOWNLOAD_ADDRESS_REJECTED', allowed_actions: ['retry_acquire', 'cancel'],
    }] },
    'intents/I3/actions': { intent_id: 'I3' },
  });
  expect(host.textContent).toContain('取种地址未通过安全校验');
  expect(host.textContent).not.toContain('依赖服务离线');
  await press('再次取种');
  expect(writes).toEqual([]);
  expect(host.textContent).toContain('可能重复消耗配额');
  await press('确认再次取种');
  expect(writes).toEqual([{ path: 'intents/I3/actions', body: {
    action: 'retry_acquire', expected_revision: 4, idempotency_key: expect.any(String),
  } }]);
});

it('普通任务控制直接发动作，自动确认耗尽后才展示核对按钮', async () => {
  const { press, host, writes } = await render(<PtActivity />, {
    'activity-downloads?view=queue': { client_tasks: { items: [task] }, pending_intents: [{ intent_id: 'I2', revision: 4,
      submission_state: 'blocked', allowed_actions: ['reconcile'] }], legacy_tasks: [] },
    'tasks/T1/actions': { operation_id: 'O2' }, 'operations/O2': { state: 'succeeded' },
    'intents/I2/actions': { intent_id: 'I2' },
  });
  expect(host.textContent).not.toContain('再次取种');
  expect(host.textContent).not.toContain('取消提交');
  await press('核对结果');
  await press('详情');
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

it('站点按阶段显示实际时间，待核对可打开原任务，RSS 不展示关键词搜索', async () => {
  const checked_at = '2026-12-17T03:04:05Z';
  const verified = { state: 'verified', checked_at };
  const { host, writes } = await render(<PtConnections />, {
    connections: { items: [
      { id: '1', label: 'MT', kind: 'mteam', mode: 'adult', enabled: true, download_config: 'preset',
        stages: { auth: verified, search: verified, resolve: verified,
          receive: { state: 'uncertain', reason: 'CLIENT_OFFLINE', checked_at } } },
      { id: '2', label: 'Feed', kind: 'rss', stages: { auth: verified, latest: verified } },
    ] },
  });
  const [mt, rss] = host.querySelectorAll('article');
  expect(mt.textContent).toContain('成人');
  expect(mt.textContent).toContain('下载器接收');
  expect(mt.textContent).toContain('待核对');
  expect(mt.textContent).toContain('下载器离线');
  expect(mt.querySelectorAll('time')).toHaveLength(4);
  expect(mt.querySelector('time')?.dateTime).toBe(checked_at);
  expect(mt.querySelector('a')?.getAttribute('href')).toBe('/downloads');
  expect(rss.textContent).toContain('最新发布');
  expect(rss.textContent).not.toContain('搜索');
  expect(rss.textContent).toContain('未验证');
  expect(writes).toEqual([]);
});

it('M-Team 高级设置校验、恢复并独立保存同账号额度', async () => {
  const limits = { search_day: 500, detail_hour: 80, acquire_hour: 50, acquire_day: 300 };
  const { host, press, writes } = await render(<PtConnections />, {
    connections: { items: [{ id: '1', label: 'MT', site_id: 'mt', kind: 'mteam', revision: 5, enabled: true,
      uses: ['search'], limits, limits_revision: 2, secret_present: true }] }, 'connections/1': {},
  });
  await press('编辑');
  await press('高级设置');
  const inputs = [...host.querySelectorAll<HTMLInputElement>('input[type=number]')];
  expect(inputs.map(input => input.value)).toEqual(['500', '80', '50', '300']);
  await type(inputs[2], '101');
  expect([...host.querySelectorAll('button')].find(b => b.textContent === '保存配置')?.disabled).toBe(true);
  await press('恢复默认额度');
  expect(inputs.map(input => input.value)).toEqual(['800', '80', '80', '800']);
  await type(inputs[2], '35');
  await press('保存配置');
  expect(writes[0].body).toMatchObject({ expected_revision: 5, expected_limits_revision: 2,
    limits: { search_day: 800, detail_hour: 80, acquire_hour: 35, acquire_day: 800 } });
  expect(writes[0].body).not.toHaveProperty('profile');
});

it('自定义站点仅在显式选择时恢复默认下载主机与 Tracker，凭据保持原样', async () => {
  const { press, writes } = await render(<PtConnections />, {
    connections: { items: [{ id: '1', label: 'MT', site_id: 'mt', kind: 'mteam', revision: 5, enabled: true,
      uses: ['search'], download_config: 'custom', secret_present: true }] }, 'connections/1': {},
  });
  await press('编辑');
  await press('高级设置');
  await press('恢复预设主机');
  await press('保存配置');
  expect(writes[0].body).toMatchObject({ secret_action: 'keep', expected_revision: 5,
    profile: { tracker_hosts: [], download_hosts: [] } });
});

it('M-Team 默认只填密钥和分区即可检查，下载配置和实际取种分开显示', async () => {
  const { host, press, writes } = await render(<PtConnections />, {
    connections: { items: [] }, 'connections/probe': { ok: true, state: 'ok', download_config: 'preset',
      capabilities: { search: { state: 'verified' }, resolve: { state: 'unknown' } } },
  });
  expect(host.textContent).not.toContain('允许的 Tracker 主机');
  expect(host.querySelectorAll('input')).toHaveLength(1);
  await type(host.querySelector<HTMLInputElement>('input[type=password]'), 'test-credential');
  await press('检查连接');
  expect(writes[0].body).toMatchObject({ kind: 'mteam', label: 'M-Team', site_id: 'mteam',
    profile: { mode: 'normal' }, uses: ['search'], secret: { x_api_key: 'test-credential' } });
  expect(host.textContent).toContain('下载配置完整');
  expect(host.textContent).toContain('取种');
  await press('保存配置');
  expect(writes[1].body).toEqual(writes[0].body);
});

it('站点新建只提交已检查的配置，凭据不会进入查询缓存', async () => {
  const { host, press, writes } = await render(<PtConnections />, {
    connections: { items: [] }, 'connections/probe': { ok: true, state: 'ok' },
  });
  await press('高级设置');
  await type(host.querySelector<HTMLInputElement>('input[type=text]'), 'Test');
  const tracker = [...host.querySelectorAll('input')].find(e => e.labels?.[0]?.textContent === '允许的 Tracker 主机');
  await type(tracker, 'custom.example,backup.example');
  await type(host.querySelector<HTMLInputElement>('input[type=password]'), 'test-credential');
  await press('检查连接');
  await press('保存配置');
  expect(writes[1].body).toEqual(writes[0].body);
  expect(writes[1].body).toMatchObject({ profile: { tracker_hosts: ['custom.example', 'backup.example'] } });
  expect(writes[1].body).toMatchObject({ kind: 'mteam', label: 'Test', secret: { x_api_key: 'test-credential' } });
  expect(host.querySelector<HTMLInputElement>('input[type=password]')?.value).toBe('');
  expect(JSON.stringify(queryClient.getQueriesData({ queryKey: ['pt'] }))).not.toContain('test-credential');
});

it('空下载器可明确授权自动硬链接，首个真实文件需要逐件校验', async () => {
  const probe = { ok: false, checks: [{ name: 'hardlink', state: 'unknown', reason: 'WRITE_PROBE_REQUIRED' }],
    expires_at: new Date(Date.now() + 60000).toISOString(), probe_id: 'P8' };
  const { host, press, writes } = await render(<PtDownloaders />, {
    downloaders: { items: [{ id: 'D1', driver: 'transmission', label: 'TR', revision: 2 }] },
    roots: { items: [{ root_id: 'S1', label: '下载', kind: 'source' }, { root_id: 'L1', label: '电影', kind: 'library' }] },
    mappings: { items: [] }, 'mappings/probe': probe,
  });
  await type(host.querySelector<HTMLInputElement>('input[name="remote_root"]'), '/data');
  const mode = () => [...host.querySelectorAll('button')].find(button => button.textContent?.includes('整理方式'));
  const save = () => [...host.querySelectorAll('button')].find(button => button.textContent === '保存映射');
  await choose(mode(), '硬链接');
  await click(host.querySelector('input[type=checkbox]'));
  await click(host.querySelectorAll('input[type=checkbox]')[1]);
  probe.ok = true;
  probe.checks = [{ name: 'hardlink', state: 'ok', reason: '' },
    { name: 'ownership', state: 'unknown', reason: 'SAMPLE_REQUIRED' }];
  await press('检查路径');
  expect(save()?.disabled).toBe(false);
  expect(writes[0].body).toMatchObject({ auto_hardlink: true, allow_test_files: true });
  await press('保存映射');
  expect(writes[1].body).toMatchObject({ auto_hardlink: true, mode: 'hardlink' });
});

it('硬链接写探测必须单独授权，切换策略撤销授权且不沿用探测票据', async () => {
  const probe = { ok: false, checks: [{ name: 'hardlink', state: 'unknown', reason: 'WRITE_PROBE_REQUIRED' }],
    expires_at: new Date(Date.now() + 60000).toISOString(), probe_id: 'P8' };
  const { host, press, writes } = await render(<PtDownloaders />, {
    downloaders: { items: [{ id: 'D1', driver: 'transmission', label: 'TR', revision: 2 }] },
    roots: { items: [{ root_id: 'S1', label: '下载', kind: 'source' }, { root_id: 'L1', label: '电影', kind: 'library' }] },
    mappings: { items: [] }, 'mappings/probe': probe,
  });
  await type(host.querySelector<HTMLInputElement>('input[name="remote_root"]'), '/data');
  const mode = () => [...host.querySelectorAll('button')].find(button => button.textContent?.includes('整理方式'));
  const save = () => [...host.querySelectorAll('button')].find(button => button.textContent === '保存映射');
  await choose(mode(), '硬链接');
  await press('检查路径');
  expect(writes[0].body).toMatchObject({ mode: 'hardlink', allow_test_files: false });
  expect(writes[0].body).not.toHaveProperty('idempotency_key');
  expect(save()?.disabled).toBe(true);
  await click(host.querySelector('input[type=checkbox]'));
  probe.ok = true;
  probe.checks = [{ name: 'hardlink', state: 'ok', reason: '' }];
  await press('检查路径');
  expect(save()?.disabled, '缺少下载原件属主证据不能保存').toBe(true);
  probe.checks.push({ name: 'ownership', state: 'ok', reason: '' });
  await press('检查路径');
  expect(writes[1].body).toMatchObject({ mode: 'hardlink', allow_test_files: true, idempotency_key: expect.any(String) });
  expect(save()?.disabled).toBe(false);
  await choose(mode(), '复制');
  expect(save()?.disabled).toBe(true);
  expect(host.querySelector<HTMLInputElement>('input[type=checkbox]')?.checked).toBe(false);
  await click(host.querySelector('input[type=checkbox]'));
  probe.checks = [{ name: 'write', state: 'ok', reason: '' }];
  await press('检查路径');
  await press('保存映射');
  expect(writes.at(-1)?.body).toMatchObject({ mode: 'copy', probe_id: 'P8' });
});

/** 远端索引与内部索引特意错开，覆盖多文件、空索引和补齐文件。 */
function organizationRoutes() {
  const clientTask = { ...task, id: '81', mapping_id: '12', mapping_mode: 'hardlink',
    files: [{ file_index: 0, remote_index: 9, kind: 'video', source_rel_path: 'Season/CD1.mkv', is_main: true, asset_id: 3 },
      { file_index: 1, remote_index: 3, kind: 'subtitle', source_rel_path: 'Season/CD1.srt', is_main: false },
      { file_index: 2, remote_index: null, kind: null, source_rel_path: 'Unknown.mkv', is_main: false },
      { file_index: 3, remote_index: 7, kind: null, source_rel_path: 'padding', is_main: false, is_padding: true }] };
  const plan = { plan_id: '93', client_task_id: '81', mapping_id: '12', strategy: 'hardlink', revision: 5,
    organization_state: 'planned', conflict_count: 0, conflicts: [] as { reason: string }[], required_bytes: 0, revertible: false,
    items: [{ file_index: 0, remote_index: 9, source_rel_path: 'Season/CD1.mkv', target_rel_path: 'ABC-123/ABC-123.CD1.mkv',
      kind: 'video', state: 'planned', created_here: false, size_bytes: 2097152 }] };
  return { status: { ...status, organizable: true }, 'tasks/81': clientTask,
    'activity-downloads?view=queue': { client_tasks: { items: [clientTask] }, pending_intents: [], legacy_tasks: [] },
    'organization/plans': { items: [] as (typeof plan)[] }, 'organization/plans/93': plan,
    'organization/preview': { ...plan, confirmation_id: 'ticket',
      confirmation_expires_at: new Date(Date.now() + 60000).toISOString(), expires_at: new Date(Date.now() + 600000).toISOString() },
  };
}

it('整理预览只发送用户选中的远端索引，改选后清除预览', async () => {
  const { host, press, writes } = await render(<PtActivity />, organizationRoutes());
  await press('文件整理');
  await press('创建整理计划');
  const boxes = host.querySelectorAll<HTMLInputElement>('input[type=checkbox]:not([disabled])');
  expect(boxes.length).toBe(2);
  await click(boxes[1]);
  await press('预览整理');
  expect(writes).toEqual([{ path: 'organization/preview', body: {
    task_id: '81', mapping_id: '12', strategy: 'hardlink', selected_files: [9], template_revision: 1,
  } }]);
  expect(host.textContent).toContain('ABC-123/ABC-123.CD1.mkv');
  await click(boxes[1]);
  expect(host.textContent).not.toContain('ABC-123/ABC-123.CD1.mkv');
});

it('确认整理消费预览票据，未知结果只核对不重发', async () => {
  const { host, press, writes } = await render(<PtActivity />, {
    ...organizationRoutes(), 'organization/apply': { operation_id: 'op1' },
    'operations/op1': { state: 'unknown', results: [{ plan_id: '93', organization_state: 'writing' }] },
  });
  await press('文件整理');
  await press('创建整理计划');
  await press('预览整理');
  await press('确认整理');
  expect(writes[1]).toEqual({ path: 'organization/apply', body: {
    plan_id: '93', confirmation_id: 'ticket', expected_revision: 5, idempotency_key: expect.any(String),
  } });
  expect(host.textContent).toContain('未知');
  expect(host.textContent).toContain('写入中');
  await press('核对结果');
  expect(host.textContent).not.toContain('确认整理');
  expect(writes.length).toBe(2);
});

it('从历史冲突计划恢复所选文件，重新预览时列出冲突且不允许强制覆盖', async () => {
  const routes = organizationRoutes();
  const plan = routes['organization/plans/93'];
  plan.conflict_count = 1;
  plan.organization_state = 'conflict';
  plan.conflicts = [{ reason: 'FILE_CONFLICT' }];
  routes['organization/plans'].items.push(plan);
  const { host, press, writes } = await render(<PtActivity />, {
    ...routes, 'organization/preview': { ...plan, confirmation_id: null, confirmation_expires_at: null },
  });
  await press('文件整理');
  await press('查看计划');
  expect(host.textContent).toContain('文件冲突');
  await press('重新预览');
  expect(writes[0].body).toMatchObject({ task_id: '81', mapping_id: '12', selected_files: [9], strategy: 'hardlink' });
  expect(host.textContent).toContain('已有文件将保留');
  expect(host.textContent).not.toContain('确认整理');
});

it.each(['registered', 'cleanup'])('撤回 %s 先按逐文件创建证据列出清理与保留，再提交当前修订', async mode => {
  const routes = organizationRoutes();
  const plan = { ...routes['organization/plans/93'], organization_state: mode === 'cleanup' ? 'failed' : 'registered',
    revertible: mode === 'registered', revert_phase: mode === 'cleanup' ? 'cleanup' : null };
  plan.items = [{ ...plan.items[0], created_here: true },
    { ...plan.items[0], file_index: 2, target_rel_path: 'ABC-123/ABC-123.srt', kind: 'subtitle' }];
  routes['organization/plans'].items.push(plan);
  const { host, press, writes } = await render(<PtActivity />, {
    ...routes, 'organization/plans/93': plan, 'organization/plans/93/revert': { operation_id: 'op3' },
    'operations/op3': { state: 'succeeded', results: [{ plan_id: '93', organization_state: 'reverted' }] },
  });
  await press('文件整理');
  await press('查看计划');
  await press(mode === 'cleanup' ? '继续撤回' : '撤回整理');
  expect(writes).toEqual([]);
  expect(host.textContent).toContain('核验后清理 · ABC-123/ABC-123.CD1.mkv');
  expect(host.textContent).toContain('保留 · ABC-123/ABC-123.srt');
  expect(host.textContent).not.toContain('重新预览');
  await press('确认撤回');
  expect(writes).toEqual([{ path: 'organization/plans/93/revert', body: {
    expected_revision: 5, idempotency_key: expect.any(String),
  } }]);
  expect(host.textContent).toContain('已撤回');
});

it('同组分卷必须全部选择，未归类的附件不可选', async () => {
  const routes = organizationRoutes();
  routes['tasks/81'].files.push({ file_index: 5, remote_index: 42, kind: 'video',
    source_rel_path: 'Season/CD2.mkv', is_main: true, asset_id: 4 },
    { file_index: 6, remote_index: 96, kind: null, source_rel_path: 'trailer.mkv', is_main: false, is_padding: false });
  const { host, press } = await render(<PtActivity />, routes);
  await press('文件整理');
  await press('创建整理计划');
  const boxes = host.querySelectorAll<HTMLInputElement>('input[type=checkbox]:not([disabled])');
  expect(boxes.length).toBe(3);
  await click(boxes[2]);
  expect(host.textContent).toContain('请选中全部分卷');
  expect([...host.querySelectorAll('button')].find(button => button.textContent === '预览整理')?.disabled).toBe(true);
});

it('票据过期只可重新预览，旧票据不能提交', async () => {
  const routes = organizationRoutes();
  routes['organization/preview'].confirmation_expires_at = new Date(Date.now() - 100).toISOString();
  const { host, press, writes } = await render(<PtActivity />, routes);
  await press('文件整理');
  await press('创建整理计划');
  await press('预览整理');
  expect(host.textContent).not.toContain('确认整理');
  expect(host.textContent).toContain('确认已过期');
  expect(writes.map(write => write.path)).toEqual(['organization/preview']);
});
it('站点用途独立配置，自动投递必须主动授权并保留已有搜索权限', async () => {
  const { host, writes, press } = await render(<PtConnections />, {
    connections: { items: [{ id: '19', site_id: 'site', kind: 'mteam', label: '站点', revision: 8, enabled: true, uses: ['search'] }] },
    'connections/19': { id: '19' },
  });
  await press('编辑');
  await press('高级设置');
  const [search, latest, auto] = host.querySelectorAll<HTMLInputElement>('input[type=checkbox]');
  expect([search.checked, latest.checked, auto.checked]).toEqual([true, false, false]);
  await click(latest);
  await click(auto);
  await press('保存配置');
  expect(writes[0].body).toMatchObject({ expected_revision: 8, secret_action: 'keep', uses: ['search', 'latest', 'auto'] });
  // 未编辑分区和主机时不发送 profile，避免重置原 Tracker 或让站点失效。
  expect(writes[0].body).not.toHaveProperty('profile');
});

it('公开磁力保留复制且仅允许复核后启动，私有站点磁力不能直接转投', async () => {
  const item = { candidate_id: 'M', target_id: 'T', site_id: 'magnet', connection_id: 'magnet', transport: 'magnet',
    release_id: 'a'.repeat(40), name: 'ABC-123', allowed_actions: ['magnet', 'select'], reasons: [] };
  const { host, press, writes } = await render(<PtSearch initial="ABC-123" />, {
    status: { ...status, configurable: false, connections: [] },
    search: { search_id: 'A', expires_at: new Date(Date.now() + 600000).toISOString() },
    'search/A': { state: 'complete', revision: 1, sources: [], items: [item,
      { ...item, candidate_id: 'P', site_id: 'MT', connection_id: 'S1' },
      { ...item, candidate_id: 'N', allowed_actions: ['magnet'] }] },
    intents: { intent_id: 'I', submission_state: 'queued' },
    'intents/I': { intent_id: 'I', submission_state: 'queued' },
  });
  await press('搜索资源');
  const options = [...host.querySelectorAll('button')];
  expect(options.filter(node => node.textContent?.trim() === '选择下载')).toHaveLength(1);
  expect(options.some(node => node.textContent?.trim() === '复制磁力链接')).toBe(true);
  await press('选择下载');
  expect(host.querySelector('[aria-label*=启动方式]')).toBeNull();
  expect(host.textContent).toContain('复核后启动');
  await press('确认下载');
  expect(writes[1]).toEqual({ path: 'intents', body: { candidate_id: 'M', target_id: 'T', downloader_id: 'D1',
    mapping_id: 'M1', strategy: 'index_in_place', start_mode: 'after_verify', idempotency_key: expect.any(String) } });
});

/** 模拟同一作品的不同发布和不同作品，取种只通过候选 ID。 */
function release(id: string, code: string) {
  return { candidate_id: id, release_id: id, target_id: code, code_key: code, site_id: 'MT', connection_id: 'S1',
    transport: 'torrent', name: code + ' ' + id, allowed_actions: ['select'], reasons: [], match: 'exact', size_bytes: 1024 };
}
const session = { search_id: 'A', expires_at: new Date(Date.now() + 600000).toISOString() };
const complete = { state: 'complete', revision: 1, sources: [] };

it('批量下载按目标去重，反选和确认前不提交，响应丢失只查回失败项并复用原键', async () => {
  let lost = true;
  const { host, writes, press } = await render(<PtSearch initial="test" />, {
    search: session, 'search/A': { ...complete, items: [release('1', 'ABC-123'), release('2', 'ABC-123'),
      release('3', 'ABC-124'), { ...release('4', 'ABC-125'), allowed_actions: [] }] },
    intents: (body: { candidate_id: string }) => {
      if (body.candidate_id === '3' && lost) { lost = false; return new TypeError() }
      return { intent_id: 'I' + body.candidate_id, submission_state: 'queued' };
    },
  });
  await press('搜索资源');
  await press('全选可下载');
  expect(host.textContent).toContain('已选 2 项');
  await press('反选');
  expect(host.textContent).toContain('已选 0 项');
  await press('全选可下载');
  await click(host.querySelectorAll('input[type=checkbox]')[1]);
  await press('批量下载');
  expect(writes).toHaveLength(1);
  await press('确认批量下载');
  expect(writes.map(w => w.path)).toEqual(['search', 'intents', 'intents', 'intents/lookup']);
  expect(writes.slice(1, 3).map(w => w.body.candidate_id)).toEqual(['2', '3']);
  await press('按原请求重试');
  expect(writes.at(-1)?.path).toBe('intents');
  expect(writes.at(-1)?.body).toEqual(writes[2].body);
  expect(writes.filter(w => w.body.candidate_id === '2')).toHaveLength(1);
});

it('批量搜 PT 先去重，排除非精确项，按免费、中字、画质和做种排序，未确认不下载', async () => {
  const { host, press, writes } = await render(<PtSearch />, {
    search: (body: { query: string }) => ({ ...session, search_id: body.query }),
    'search/ABC-123': { ...complete, items: [
      { ...release('a', 'ABC-123'), height: 4320, download_factor: '0' },
      ...[0, 1, 2, 3].map(n => ({ ...release('b' + n, 'ABC-123'), verified_free: true, promo_end_kind: 'indefinite',
        chinese_subtitles: n > 0, height: n === 1 ? 720 : 2160, seeders: n })),
    ] },
    'search/ABC-124': { ...complete, items: [{ ...release('c', 'ABC-124'), match: 'review' }] },
  });
  await press('批量搜 PT');
  await type(document.querySelector('textarea'), 'abc-123，ABC-123\nABC-124');
  await press('开始批量搜索');
  expect(writes.map(w => w.body.query)).toEqual(['ABC-123', 'ABC-124']);
  expect(document.body.textContent).toContain('无可下载的精确匹配');
  await press('批量下载');
  await press('确认批量下载');
  expect(writes.filter(w => w.path === 'intents').map(w => w.body.candidate_id)).toEqual(['b3']);
});

it('已选艺人作品仅读取本地番号，无番号的作品不发送标题或文件路径', async () => {
  const { press, writes } = await render(<BatchButton assetIds={[1, 2, 3]} />, {
    '/api/item?id=1': { id: 1, code: 'ABC-123' }, '/api/item?id=2': { id: 2, name: 'local-only' },
    '/api/item?id=3': { id: 3, code: 'ABC-124' },
  });
  await press('批量搜 PT');
  expect(document.querySelector('textarea')?.value).toBe('ABC-123\nABC-124');
  expect(document.body.textContent).toContain('已跳过 1 部没有番号的作品');
  expect(writes).toEqual([]);
});

it('批量回执未知时仅允许查询，查回受理状态不重发或保留未决标记', async () => {
  let offline = true;
  const { press, writes } = await render(<PtSearch initial="ABC-123" />, {
    search: session, 'search/A': { ...complete, items: [release('a', 'ABC-123')] },
    intents: new TypeError(), 'intents/lookup': () => offline ? new TypeError() : { intent_id: 'i', submission_state: 'queued' },
  });
  await press('搜索资源');
  await press('全选可下载');
  await press('批量下载');
  await press('确认批量下载');
  expect(document.body.textContent).not.toContain('按原请求重试');
  expect(Object.keys(sessionStorage).filter(key => key.startsWith('peach.pt.batch.'))).toHaveLength(1);
  offline = false;
  await press('查回提交记录');
  expect(writes.map(w => w.path)).toEqual(['search', 'intents', 'intents/lookup', 'intents/lookup']);
  expect(Object.keys(sessionStorage).filter(key => key.startsWith('peach.pt.batch.'))).toEqual([]);
});

it('下载队列全量计数并置顶后页下载，搜索与分批展示互不干扰', async () => {
  const pending = Array.from({ length: 62 }, (_, n) => ({ ...task, id: String(n), title: 'WAIT-' + n,
    download_state: 'pending', progress: 0 }));
  const active = { ...task, id: '103', title: 'LIVE-103', download_state: 'downloading', progress: .432,
    size_bytes: 1073741824, download_bps: 2097152, eta_seconds: 125 };
  const { host, writes, press } = await render(<PtActivity />, {
    'activity-downloads': { client_tasks: { items: pending.slice(0, 30), next_cursor: 'next' } },
    'activity-downloads?view=queue': { client_tasks: { items: [...pending, active] },
      pending_intents: [{ intent_id: 'I', submission_state: 'blocked', target_id: 'blocked' }] },
  });
  const queue = host.querySelector('[aria-label="下载队列"]')!;
  const count = (name: string) => queue.querySelector('[aria-label="' + name + '"]')?.textContent;
  expect(count('全部')).toContain('64');
  expect(count('下载中')).toContain('1');
  expect(queue.querySelector('article')?.getAttribute('aria-label')).toBe('LIVE-103');
  expect(queue.textContent).toContain('2 MiB/s');
  expect(queue.textContent).toContain('1 GiB');
  expect(queue.textContent).toContain('剩余 2 分');
  expect(queue.textContent).not.toContain('WAIT-61');
  await click(queue.querySelector('[aria-label="排队中"]'));
  expect(queue.querySelectorAll('article')).toHaveLength(30);
  await press('加载更多');
  expect(queue.querySelectorAll('article')).toHaveLength(60);
  await type(queue.querySelector('input')!, 'wait-61');
  expect(queue.textContent).toContain('WAIT-61');
  expect(count('全部')).toContain('64');
  expect(count('排队中')).toContain('62');
  expect(queue.querySelectorAll('article')).toHaveLength(1);
  // 清除关键词只重置文本和分页，不能把正在查看的排队筛选一起清掉。
  const clear = queue.querySelector('[aria-label="清除搜索"]');
  expect(clear).toBeTruthy();
  await click(clear);
  expect(queue.querySelector('[aria-label="排队中"]')?.getAttribute('aria-pressed')).toBe('true');
  expect(queue.querySelectorAll('article')).toHaveLength(30);
  expect(writes).toEqual([]);
});

it('下载速度区分零值和失效快照，不能把上次的估时当作当前进度', async () => {
  const active = { ...task, download_state: 'downloading', progress: .99999, eta_seconds: 60 };
  const { host } = await render(<PtActivity />, {
    'activity-downloads?view=queue': { client_tasks: { items: [
      { ...active, title: 'ZERO', download_bps: 0 },
      { ...active, id: 'T2', title: 'OLD', download_bps: 2048, stale: true, syncing: true },
      { ...active, id: 'T3', title: 'NO-ETA', download_bps: 1024, eta_seconds: null },
    ] } },
  });
  const queue = host.querySelector('[aria-label="下载队列"]')!;
  expect(queue.querySelector('article[aria-label="ZERO"]')?.textContent).toContain('0 B/s');
  expect(queue.querySelector('article[aria-label="OLD"]')?.textContent).not.toContain('KiB/s');
  expect(queue.textContent).toContain('1 KiB/s');
  expect(queue.textContent).not.toContain('剩余');
  expect(queue.textContent).toContain('99.9%');
});

it('独立下载队列按状态和番号筛选，进度来自下载器，筛选不写入', async () => {
  const { host, writes } = await render(<PtActivity />, {
    'activity-downloads?view=queue': { client_tasks: { items: [task,
      { ...task, id: 'T2', title: 'DEF-456', download_state: 'downloading', progress: .426 },
      { ...task, id: 'T3', title: 'GHJ-891', download_state: 'pending', progress: null }] } },
  });
  const queue = host.querySelector('[aria-label="下载队列"]')!;
  expect(queue).toBeTruthy();
  expect(queue.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('42.6');
  await click(queue.querySelector('[aria-label="排队中"]'));
  expect(queue.textContent).toContain('GHJ-891');
  expect(queue.textContent).not.toContain('DEF-456');
  await click(queue.querySelector('[aria-label="全部"]'));
  await type(queue.querySelector('input')!, 'def');
  expect(queue.textContent).toContain('DEF-456');
  expect(queue.textContent).not.toContain('ABC-123');
  expect(writes).toEqual([]);
});

it('单次搜索切换格式不重新搜站，VR 在显式选择后显示角标', async () => {
  const { host, press, writes } = await render(<PtSearch initial="ABC-123" />, {
    search: { ...session, search_id: 'A' },
    'search/A': { ...complete, items: [{ ...release('vr', 'ABC-123'), video_format: 'vr' }] },
  });
  await press('搜索资源');
  expect(host.textContent).toContain('已被影片格式筛除');
  await press('VR 影片');
  expect(host.querySelector('[data-vr-badge]')).toBeTruthy();
  expect(writes.map(w => w.path)).toEqual(['search']);
});

it('批量默认排除 VR 且保留未知，不因免费或标签回退选入 VR，可原地切换', async () => {
  const { press, writes } = await render(<PtSearch />, {
    search: (body: { query: string }) => ({ ...session, search_id: body.query }),
    'search/ABC-123': { ...complete, items: [
      { ...release('vr', 'ABC-123'), video_format: 'vr', verified_free: true, promo_end_kind: 'indefinite' },
      { ...release('normal', 'ABC-123'), video_format: 'unknown' }] },
    'search/ABC-124': { ...complete, items: [{ ...release('vr2', 'ABC-124'), video_format: 'vr' }] },
  });
  await press('批量搜 PT');
  await type(document.querySelector('textarea'), 'ABC-123 ABC-124');
  await press('开始批量搜索');
  expect(document.body.textContent).toContain('已选 1 项');
  expect(document.body.textContent).toContain('ABC-123 normal');
  expect(document.body.textContent).toContain('已被影片格式筛除');
  await press('VR 影片');
  expect(document.body.textContent).toContain('已选 2 项');
  expect(writes.map(w => w.path)).toEqual(['search', 'search']);
});

it('站点标签按选择顺序优先于免费，未命中回退默认排序，调整顺序仅重排本地结果', async () => {
  const { press, writes } = await render(<PtSearch />, {
    search: (body: { query: string }) => ({ ...session, search_id: body.query }),
    'search/ABC-123': { ...complete, items: [
      { ...release('free', 'ABC-123'), verified_free: true, promo_end_kind: 'indefinite', site_labels: ['4K'] },
      { ...release('first', 'ABC-123'), site_labels: ['中字'] },
      { ...release('second', 'ABC-123'), site_labels: ['AI破解'] },
      { ...release('blocked', 'ABC-123'), site_labels: ['AI破解'], allowed_actions: [] },
    ] },
    'search/ABC-124': { ...complete, items: [{ ...release('fallback', 'ABC-124'), site_labels: ['中字'] }] },
    'search/ABC-125': { ...complete, items: [
      { ...release('other', 'ABC-125'), height: 2160, site_labels: ['HDR'] },
      { ...release('none', 'ABC-125'), verified_free: true, promo_end_kind: 'indefinite' },
      { ...release('review', 'ABC-125'), match: 'review', site_labels: ['中字'] },
    ] },
    intents: () => ({ intent_id: 'I', submission_state: 'queued' }),
  });
  await press('批量搜 PT');
  await type(document.querySelector('textarea'), 'ABC-123 ABC-124 ABC-125');
  await press('开始批量搜索');
  await press('中字');
  await press('AI破解');
  expect(document.body.textContent).toContain('已选 3 项');
  expect(document.body.textContent).toContain('ABC-123 first');
  await click(document.querySelector('button[aria-label="上移 AI破解"]'));
  expect(document.body.textContent).toContain('ABC-123 second');
  await press('批量下载');
  expect(writes.map(x => x.path)).toEqual(['search', 'search', 'search']);
  await press('确认批量下载');
  expect(writes.slice(3).map(x => x.body.candidate_id)).toEqual(['second', 'fallback', 'none']);
});

it('手动搜索保留无标签作品，同一作品全选时优先高排名版本', async () => {
  const { host, press, writes } = await render(<PtSearch initial="test" />, {
    search: session, 'search/A': { ...complete, items: [
      release('none', 'ABC-123'), { ...release('one', 'ABC-123'), site_labels: ['AI破解'] },
      { ...release('two', 'ABC-123'), site_labels: ['中字'] }, release('excluded', 'ABC-124'),
    ] },
    intents: () => ({ intent_id: 'I', submission_state: 'queued' }),
  });
  await press('搜索资源');
  await press('中字');
  await press('AI破解');
  expect(host.textContent).toContain('ABC-124 excluded');
  await press('全选可下载');
  await press('批量下载');
  await press('确认批量下载');
  expect(writes.slice(1).map(x => x.body.candidate_id)).toEqual(['two', 'excluded']);
});

it('手动跳过优先于标签调整和单行重试', async () => {
  const { press, writes } = await render(<PtSearch />, {
    search: session, 'search/A': { ...complete, sources: [{ status: 'timeout' }],
      items: [{ ...release('one', 'ABC-123'), site_labels: ['中字'] }] },
  });
  await press('批量搜 PT');
  await type(document.querySelector('textarea'), 'ABC-123');
  await press('开始批量搜索');
  await choose([...document.querySelectorAll('[data-modal-body] button')].find(b => b.textContent?.includes('资源版本')), '跳过这部');
  expect(document.body.textContent).toContain('已选 0 项');
  await press('中字');
  await press('重试');
  expect(writes).toHaveLength(2);
  expect(document.body.textContent).toContain('已选 0 项');
});

it('超过 30 个番号仍依次搜索，保留去重与下载确认', async () => {
  const codes = Array.from({ length: 31 }, (_, i) => 'DEMO-' + (101 + i));
  const { press, writes } = await render(<BatchButton codes={[...codes, codes[0]]} />, {
    search: session, 'search/A': { ...complete, items: [] },
  });
  await press('批量搜 PT');
  await press('开始批量搜索');
  expect(writes.map(w => w.body.query)).toEqual(codes);
  expect(writes.every(w => w.path === 'search')).toBe(true);
});

it('站点失败时只提示失败，不误报无精确匹配', async () => {
  const { press } = await render(<BatchButton codes={['ABC-123']} />, {
    search: session, 'search/A': { ...complete, state: 'failed', items: [],
      sources: [{ status: 'error', reason: 'SOURCE_FAILED' }] },
  });
  await press('批量搜 PT');
  await press('开始批量搜索');
  expect(document.body.textContent).toContain('站点请求失败');
  expect(document.body.textContent).not.toContain('无可下载的精确匹配');
});

it('批量搜索分开展示已有任务、已入库、站点无资源和精确匹配失败', async () => {
  const { press, writes } = await render(<BatchButton codes={['AA-101', 'AA-102', 'AA-103', 'AA-104']} />, {
    search: (body: { query: string }) => ({ ...session, search_id: body.query }),
    'search/AA-101': { ...complete, items: [{ ...release('a', 'AA-101'), allowed_actions: [], reasons: ['IN_PROGRESS'] }] },
    'search/AA-102': { ...complete, items: [{ ...release('b', 'AA-102'), allowed_actions: [], reasons: ['ALREADY_OWNED'] }] },
    'search/AA-103': { ...complete, sources: [{ status: 'ok', received: 0 }], items: [] },
    'search/AA-104': { ...complete, sources: [{ status: 'ok', received: 1 }], items: [] },
  });
  await press('批量搜 PT');
  await press('开始批量搜索');
  const text = document.body.textContent!;
  for (const reason of ['已有任务', '媒体库已有', '站点未返回资源']) expect(text).toContain(reason);
  expect(text.match(/无可下载的精确匹配/g)).toHaveLength(1);
  expect(writes).toHaveLength(4);
});

it('短暂延迟显示同步中，需处理保留持续失联和真实异常', async () => {
  const delayed = { ...task, title: 'SYNC', stale: true, syncing: true, allowed_actions: [] };
  const { host } = await render(<PtActivity />, {
    'activity-downloads?view=queue': { client_tasks: { items: [
      delayed,
      { ...delayed, id: 'T2', title: 'LOST', syncing: false },
      { ...delayed, id: 'T3', title: 'FAILED', download_state: 'error' },
    ] } },
  });
  const queue = host.querySelector('[aria-label="下载队列"]')!;
  expect(queue.textContent).toContain('同步中');
  await click(queue.querySelector('[aria-label="需处理"]'));
  expect(queue.textContent).not.toContain('SYNC');
  expect(queue.textContent).toContain('LOST');
  expect(queue.textContent).toContain('FAILED');
});

it('已移除的未完成任务保留历史，不列入暂停和需处理', async () => {
  const { host } = await render(<PtActivity />, {
    'activity-downloads?view=queue': { client_tasks: { items: [
      { ...task, download_state: 'paused', removed: true, allowed_actions: [], stale: true },
    ] } },
  });
  const queue = host.querySelector('[aria-label="下载队列"]')!;
  expect(queue.textContent).toContain('已移除');
  for (const tab of ['已暂停', '需处理']) {
    await click(queue.querySelector('[aria-label="' + tab + '"]'));
    expect(queue.textContent).not.toContain(task.title);
  }
});

it('轮换累计保留，连续三次停滞才提醒换种，已恢复和暂停不再提醒', async () => {
  const waiting = { ...task, download_state: 'pending', asset_ids: [], rotation: { count: 5, streak: 3, last_at: '2026-01-01T01:00:00Z' } };
  const { host, writes } = await render(<PtActivity />, {
    'activity-downloads?view=queue': { client_tasks: { items: [waiting,
      { ...waiting, id: '2', title: '恢复', rotation: { count: 6, streak: 0 } },
      { ...waiting, id: '3', title: '暂停', download_state: 'paused' }] }, pending_intents: [] },
  });
  expect(host.textContent).toContain('已轮换 5 次');
  expect(host.textContent).toContain('已轮换 6 次');
  expect(host.textContent?.match(/建议换种/g)).toHaveLength(1);
  await click(host.querySelector('[aria-label="需处理"]'));
  expect(host.querySelectorAll('article')).toHaveLength(1);
  expect(writes).toEqual([]);
});
