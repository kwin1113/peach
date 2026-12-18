/** 从用户界面验证订阅试算与授权，不接触真实站点和下载器。 */
import { QueryClientProvider, notifyManager } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';
import { PtSubscriptions } from '../../src/react/pt/subscriptions/subscriptions';
import { queryClient } from '../../src/react/query';
import { mount, choose, click, settle, type } from './render';

notifyManager.setScheduler(notify => notify());
afterEach(() => queryClient.clear());

const preview = { preview_id: 'P1', rule_digest: 'digest', matched: 1, skipped: 2, unknown: 3, auto_allowed: false,
  estimated_bytes: 1024, coverage: { sample_count: 6, from: '2026-12-01T00:00:00Z', until: '2026-12-08T00:00:00Z' },
  examples: [{ connection_id: '7', title: 'ABC-123 HD', reason_code: 'LOWER_RANK', outcome: 'skipped' }] };
const status = { writable: true, downloadable: true, libraries: [{ id: 'lib', label: '电影' }],
  subscription_connections: [{ id: '7', label: 'MT', kind: 'mteam', uses: ['search', 'latest', 'auto'], enabled: true }],
  downloaders: [{ id: '4', enabled: true, label: 'qB', mappings: [{ id: '5', label: '媒体目录', library_id: 'lib', mode: 'hardlink', auto_hardlink: true }] }] };

/** 只模拟文档中的 /api/v1 响应。保留路径、方法和命令正文以检查授权。 */
async function show(routes: Record<string, unknown> = {}) {
  const writes: { path: string; method: string; body: Record<string, unknown> }[] = [];
  const defaults: Record<string, unknown> = { status, 'subscriptions?library_id=lib': { items: [] },
    'subscriptions/preview': preview, subscriptions: { id: '12' } };
  vi.stubGlobal('fetch', (url: string, init: RequestInit) => {
    const path = url.replace(/^\/api\/v1\//, '');
    if (init.body) writes.push({ path, method: init.method || '', body: JSON.parse(String(init.body)) });
    const result = routes[path] ?? defaults[path];
    return Promise.resolve(Response.json(result || {}, { status: result ? 200 : 404 }));
  });
  const host = await mount(<QueryClientProvider client={queryClient}><PtSubscriptions /></QueryClientProvider>);
  await settle();
  const button = (name: string) => [...host.querySelectorAll('button')].find(node => node.textContent?.trim() === name);
  const press = async (name: string) => { await click(button(name)); await settle() };
  const check = (name: string) => click([...host.querySelectorAll('label')].find(node => node.querySelector('input') && node.textContent?.includes(name))?.querySelector('input'));
  const create = async () => {
    await press('新建订阅');
    await type(host.querySelector<HTMLInputElement>('input[name=code]'), 'ABC-123');
    await check('搜索 · MT');
  };
  return { writes, host, press, button, check, create };
}

it('试算只读历史样本，分组呈现原因，改条件清除旧预览，默认只提醒', async () => {
  const { host, writes, create, check, press, button } = await show();
  await create();
  await press('试算');
  expect(writes[0].body).toMatchObject({ library_id: 'lib', sample_window: '7d', rule: {
    object: { type: 'work', code: 'ABC-123' }, search_connections: ['7'], latest_connections: [],
    require: { free_only: true, exact_code: true }, strategy: 'index_in_place',
  } });
  expect(host.textContent).toContain('命中 1');
  expect(host.textContent).toContain('排除 2');
  expect(host.textContent).toContain('未知 3');
  expect(host.textContent).toContain('优先级较低');
  expect(button('开启自动下载')).toBeUndefined();
  await check('仅免费');
  expect(button('保存为仅提醒')).toBeUndefined();
  await press('试算');
  await press('保存为仅提醒');
  expect(writes[2].body).toEqual({ preview_id: 'P1', rule_digest: 'digest', mode: 'notify', idempotency_key: expect.any(String) });
});

it('要求下载目标及站点授权，明确展示范围、预算并二次确认后才开启自动下载', async () => {
  const { host, writes, create, press, button, check } = await show({ 'subscriptions/preview': { ...preview, auto_allowed: true } });
  await create();
  await press('试算');
  expect(button('开启自动下载')).toBeUndefined();
  const chooseBy = (name: string, option: string) => choose(host.querySelector('[aria-haspopup="listbox"][aria-label*="' + name + '"]'), option);
  await chooseBy('下载目标', 'qB · 媒体目录');
  await chooseBy('订阅范围', '补齐历史缺失');
  await chooseBy('试算区间', '近 30 天');
  await check('要求已知优惠结束时间');
  await check('追新 · MT');
  await type(host.querySelector<HTMLInputElement>('input[name=daily_bytes]'), '1.5');
  await type(host.querySelector<HTMLInputElement>('input[name=hourly_count]'), '2');
  await type(host.querySelector<HTMLInputElement>('input[name=min_height]'), '1080');
  await press('试算');
  expect(writes[1].body).toMatchObject({ sample_window: '30d', rule: {
    history: 'missing', latest_connections: ['7'], search_connections: ['7'], transports: ['torrent'],
    downloader_id: '4', mapping_id: '5', strategy: 'hardlink', daily_bytes: 1610612736, hourly_count: 2, allow_partial: false,
    require: { require_known_end_time: true, min_height: 1080, promo_margin_s: 300 },
  } });
  await press('开启自动下载');
  expect(writes).toHaveLength(2);
  const summary = host.querySelector('[role=alert]');
  expect(summary?.textContent).toContain('qB · 媒体目录');
  expect(summary?.textContent).toContain('补齐历史缺失');
  expect(summary?.textContent).toContain('ABC-123');
  expect(summary?.textContent).toContain('1.5');
  await press('确认自动下载');
  expect(writes[2].body).toEqual({ preview_id: 'P1', rule_digest: 'digest', mode: 'auto', idempotency_key: expect.any(String) });
});

const rule = { object: { type: 'work', code: 'ABC-123' }, history: 'missing', edition_goal: 'default',
  search_connections: ['7'], latest_connections: [], transports: ['torrent'], daily_bytes: 1073741824,
  daily_count: 1, timezone: 'Asia/Shanghai', require: { free_only: true }, allow_partial: false,
  prefer: ['size_asc'], strategy: 'index_in_place', downloader_id: '4', mapping_id: '5' };
const saved = { id: '12', library_id: 'lib', enabled: true, revision: 4, rule, preview_valid: true, mode: 'auto',
  pending_count: 3, coverage: { '7': { page: 2, complete: false } },
  target_counts: { satisfied: 4, in_progress: 3, missing: 2, review: 1 } };
const routes = { 'subscriptions?library_id=lib': { items: [saved] }, 'subscriptions/12': saved,
  'subscriptions/12/decisions': { items: [{ id: '1', rule_revision: 2, outcome: 'skipped',
    title: '旧规则测试', reason_code: 'LOWER_RANK', rule: { ...rule, daily_count: 13 } }], next_cursor: 'cursor&2' },
  'subscriptions/12/decisions?cursor=cursor%262': { items: [{ id: '2', rule_revision: 1,
    title: '第二页', outcome: 'unknown', reason_code: 'NOT_FREE' },
    { id: '3', rule_revision: 1, title: '已派发样本', outcome: 'accepted', reason_code: 'ACCEPTED' }] } };

it('决策按当时版本展示并翻页；暂停只改当前修订', async () => {
  const { host, press, writes } = await show(routes);
  expect(host.textContent).toContain('ABC-123');
  expect(host.textContent).toContain('待派发 3');
  await press('最近决策');
  expect(host.textContent).toContain('旧规则测试');
  expect(host.textContent).toContain('每日任务数 13');
  expect(host.textContent).toContain('已收藏 4');
  await press('加载更多');
  expect(host.textContent).toContain('第二页');
  expect(host.textContent).toContain('已受理 · 已创建下载意图');
  await press('暂停订阅');
  expect(writes).toEqual([{ path: 'subscriptions/12', method: 'PATCH', body: { enabled: false, expected_revision: 4 } }]);
});

it('已失效的自动规则只能复算后单独授权恢复，不能直接启用', async () => {
  const paused = { ...saved, enabled: false, preview_valid: false };
  const { writes, press, button } = await show({ ...routes, 'subscriptions?library_id=lib': { items: [paused] },
    'subscriptions/12': paused, 'subscriptions/preview': { ...preview, auto_allowed: true } });
  expect(button('恢复订阅')).toBeUndefined();
  await press('编辑并试算');
  await press('试算');
  expect(writes[0].body.rule).toEqual(rule);
  await press('开启自动下载');
  await press('确认自动下载');
  expect(writes[1]).toEqual({ path: 'subscriptions/12', method: 'PATCH',
    body: { expected_revision: 4, preview_id: 'P1', mode: 'auto', enabled: true } });
});

it('只读端看得到决策和进度，不能新增、编辑或暂停规则', async () => {
  const { host, press, button } = await show({ ...routes, status: { ...status, writable: false } });
  expect(button('新建订阅')).toBeUndefined();
  expect(button('暂停订阅')).toBeUndefined();
  expect(button('编辑并试算')).toBeUndefined();
  await press('最近决策');
  expect(host.textContent).toContain('旧规则测试');
});

it('已有角色通过搜索选择实体，不向服务端提交名字；来源不可达时禁止自动下载', async () => {
  const { host, writes, press, button, check } = await show({
    '/api/suggest?q=test&kind=performer&limit=8': { groups: [{ kind: 'performer', items: [{ value: 'Test', entity_id: 114 }] }] },
    'subscriptions/preview': { ...preview, auto_allowed: true, unavailable_connections: ['7'] },
  });
  await press('新建订阅');
  await choose(host.querySelector('[aria-haspopup=listbox][aria-label*=订阅对象]'), '人物');
  await type(host.querySelector<HTMLInputElement>('input[role=combobox]'), 'test');
  await settle();
  await click(host.querySelector('[data-entity-option="114"]'));
  await check('搜索 · MT');
  await choose(host.querySelector('[aria-haspopup=listbox][aria-label*=下载目标]'), 'qB · 媒体目录');
  await press('试算');
  expect(writes[0].body.rule).toMatchObject({ object: { type: 'performer', id: 114 }, history: 'new_only' });
  expect(host.textContent).toContain('不可达站点 · MT');
  expect(button('开启自动下载')).toBeUndefined();
});

it.each([
  ['下载服务未就绪', { downloadable: false }],
  ['站点未授权', { subscription_connections: [{ ...status.subscription_connections[0], uses: ['search'] }] }],
])('%s 时只能保存提醒，即使拿到了自动预览票据', async (_, change) => {
  const { host, create, press, button } = await show({
    status: { ...status, ...change }, 'subscriptions/preview': { ...preview, auto_allowed: true },
  });
  await create();
  await choose(host.querySelector('[aria-haspopup=listbox][aria-label*=下载目标]'), 'qB · 媒体目录');
  await press('试算');
  expect(button('保存为仅提醒')).toBeDefined();
  expect(button('开启自动下载')).toBeUndefined();
});

it('有效的提醒规则允许直接恢复，列表翻页保留库条件和游标', async () => {
  const reminder = { ...saved, mode: 'notify', enabled: false };
  const { press, writes } = await show({ 'subscriptions?library_id=lib': { items: [], next_cursor: 'p+1' },
    'subscriptions?library_id=lib&cursor=p%2B1': { items: [reminder] }, 'subscriptions/12': reminder });
  await press('加载更多');
  await press('恢复订阅');
  expect(writes[0]).toEqual({ path: 'subscriptions/12', method: 'PATCH', body: { enabled: true, expected_revision: 4 } });
});

it('非法预算及筛选范围禁止试算，空样本显示覆盖提示', async () => {
  const { host, press, create, button, writes } = await show({ 'subscriptions/preview': {
    ...preview, coverage: { ...preview.coverage, sample_count: 0 }, matched: 0, skipped: 0, unknown: 0, examples: [],
  } });
  await create();
  const fill = (key: string, text: string) => type(host.querySelector<HTMLInputElement>('input[name=' + key + ']'), text);
  await fill('daily_count', '0');
  expect(button('试算')?.disabled).toBe(true);
  await fill('daily_count', '1');
  await fill('min_bytes', '8');
  await fill('max_bytes', '2');
  expect(button('试算')?.disabled).toBe(true);
  await fill('max_bytes', '');
  await press('试算');
  expect(writes[0].body.rule).toMatchObject({ require: { min_bytes: 8589934592 } });
  expect(host.textContent).toContain('无法判断是否已发布');
});

it('版次按选择顺序优先，体积二选一；允许非免费时不能声称校验优惠截止时间', async () => {
  const { host, create, press, writes, check } = await show();
  await create();
  await check('要求已知优惠结束时间');
  await check('仅免费');
  expect([...host.querySelectorAll('label')].find(node => node.textContent?.includes('要求已知优惠结束时间'))?.querySelector('input')?.disabled).toBe(true);
  await check('有码');
  await choose(host.querySelector('[aria-haspopup=listbox][aria-label*=体积排序]'), '体积从小到大');
  await press('试算');
  expect(writes[0].body.rule).toMatchObject({
    prefer: ['chinese-subtitles', 'censored', 'resolution_desc', 'size_asc'],
    require: { free_only: false, require_known_end_time: false },
  });
});
