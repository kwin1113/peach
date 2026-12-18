/** 验证订阅管理的页面读数、批量操作、分页和按名字添加订阅。 */
import { act } from 'react';
import { notifyManager, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import * as legacyUi from '@peach/legacy/ui';

import { queryClient } from '../../src/react/query';
import { rememberPageSize } from '../../src/react/components/page-size-preferences';
import {
  errorHeadline, feedIntervalText, FEEDS_CHECK_URL, FEED_SOURCE_URL,
  FEEDS_LOOKUP_URL, FEEDS_URL, prefetchFollowManage, SUGGEST_DEBOUNCE_MS,
  type FeedLookup, type FeedsData,
} from '../../src/react/follow-manage/follow-manage';
import { FollowManagePage } from '../../src/react/follow-manage/follow-manage-page';

import { actionOrder, buttonNamed, choose, click, mountRoot, pending, settle, type } from './render';

// 客户端是模块级的单例（所有 React 根共用一个），用例之间不清就互相喂数据。
afterEach(() => queryClient.clear());
beforeEach(() => rememberPageSize('jav-feeds', 20));

/* Query 派发更新用的是它自己抓住的那个真 `setTimeout(0)`，假时钟推不动它：推完时钟
   断言到的还是上一帧的 DOM。用例里改成当场派发。 */
notifyManager.setScheduler((notify) => notify());

/* 铺满一整页的用例时限：表格不按行记忆化，每点一下整页 20 行连同勾选框、开关一起重画，单跑就要
   0.5–0.8 秒；全量测试十六片并行时整机慢六到七倍，会越过默认的 5 秒。15 秒仍能抓住真正卡死的用例。 */
const FULL_PAGE = { timeout: 15_000 };

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });

const refuse = (error: string) => ({ ok: false, status: 400, json: async () => ({ error }) });

interface Plan {
  /** 订阅源清单。 */
  feeds?: FeedsData | Promise<FeedsData>;
  /** 订阅源的开关、移除与按名字登记。回 `refuse(...)` 就是这一次被服务端挡回来。 */
  feedWrite?: (body: { action: string; id?: number; name?: string; ids?: string[] }) => unknown;
  /** 按女优名到 JavDB 搜演员卡的结果。回 `refuse(...)` 就是这一趟被服务端挡回来。 */
  lookup?: (q: string) => FeedLookup | ReturnType<typeof refuse> | Promise<FeedLookup>;
  performerSuggest?: (q: string) => { groups: { items: { value: string; entity_id: number; has_image?: boolean }[] }[] };
}

/** 按端点分流的假 fetch。写操作各回一个最小成功体。 */
function serve(plan: Plan = {}) {
  const fetcher = vi.fn(async (input: string, init?: RequestInit) => {
    const url = String(input);
    const body = init?.body ? JSON.parse(String(init.body)) : null;
    if (url === FEEDS_URL) return ok(await (plan.feeds ?? { sources: [], unread: 0 }));
    if (url === FEED_SOURCE_URL && plan.feedWrite) return plan.feedWrite(body);
    if (url === FEED_SOURCE_URL || url === FEEDS_CHECK_URL) return ok({ ok: true });
    if (url.startsWith(`${FEEDS_LOOKUP_URL}?`)) {
      const q = new URL(url, 'http://peach.test').searchParams.get('q') || '';
      const found = plan.lookup ? await plan.lookup(q) : { q, url: '', candidates: [], suggested: [], known: null };
      return 'candidates' in found ? ok(found) : found;
    }
    if (url.startsWith('/api/suggest?')) {
      const q = new URL(url, 'http://peach.test').searchParams.get('q') || '';
      return ok(plan.performerSuggest?.(q) ?? { groups: [] });
    }
    if (url.startsWith('/api/feeds/suggest?')) return ok({ items: [] });
    throw new Error(`没有安排这个端点：${url}`);
  });
  vi.stubGlobal('fetch', fetcher);
  return fetcher;
}

type Props = Parameters<typeof FollowManagePage>[0];

const shellProps = (over: Partial<Props> = {}): Props => ({
  tab: 'list', page: 1, sort: '', dir: '',
  route: vi.fn(),
  pageSize: 20, layout: 'default',
  savePreference: vi.fn(),
  toast: vi.fn(),
  readOnly: false, readOnlyMessage: '', writerUrl: '',
  ...over,
});

/** 走完真实的首屏路径：先 prefetch 落进缓存，再挂载。 */
async function open(plan: Plan = {}, over: Partial<Props> = {}) {
  const fetcher = serve(plan);
  const props = shellProps(over);
  await prefetchFollowManage(new AbortController().signal, props.tab);
  const mounted = await mountRoot(
    <QueryClientProvider client={queryClient}><FollowManagePage {...props} /></QueryClientProvider>);
  await settle();
  return { fetcher, props, ...mounted };
}

const tick = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) });

it('订阅源未取得时保留首屏骨架，取得后展示 JAV 列表', async () => {
  const delayed = pending<FeedsData>();
  serve({ feeds: delayed.answer });
  const ready = vi.fn();
  const initial = prefetchFollowManage(new AbortController().signal).then(ready);
  await settle();
  expect(ready).not.toHaveBeenCalled();
  await delayed.release(FEEDS);
  await initial;
  const { host } = await mountRoot(<QueryClientProvider client={queryClient}>
    <FollowManagePage {...shellProps()} />
  </QueryClientProvider>);
  await settle();
  const panel = host.querySelector('#follow-panel-list')!;
  expect(panel.querySelector('[data-skeleton]')).toBeNull();
  expect(panel.querySelector('section[aria-label*="JAV"]')).not.toBeNull();
});

const checkboxNamed = (root: ParentNode, name: string) =>
  root.querySelector<HTMLInputElement>(`input[type="checkbox"][aria-label="${name}"]`);

const buttonLabelled = (root: ParentNode, name: string) =>
  root.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`);

const sentBody = (fetcher: ReturnType<typeof serve>, url: string) =>
  fetcher.mock.calls.filter(([input, init]) => String(input) === url && !!(init as RequestInit | undefined)?.method)
    .map(([, init]) => JSON.parse(String((init as RequestInit).body)));

it('报错的那一行：traceback 取异常行，别的取第一行非空', () => {
  expect(errorHeadline('Traceback (most recent call last):\n  File "a.py"\nValueError: 坏了\n')).toBe('ValueError: 坏了');
  expect(errorHeadline('\n  HTTP 429 Too Many Requests\nRetry-After: 60')).toBe('HTTP 429 Too Many Requests');
  expect(errorHeadline('')).toBe('');
});

it('订阅源频率：一小时以内按分钟，两天以内按小时，再长按天', () => {
  expect(feedIntervalText(30)).toBe('每 30 分钟');
  expect(feedIntervalText(720)).toBe('每 12 小时');
  expect(feedIntervalText(2879)).toBe('每 48 小时');
  expect(feedIntervalText(2880)).toBe('每 2 天');
  expect(feedIntervalText(525600)).toBe('每 365 天');
});

it('没有订阅源时提示可添加的来源类型', async () => {
  const { host } = await open();
  expect(host.querySelectorAll('[data-empty-state]')).toHaveLength(1);
  expect(host.textContent).toContain('还没有订阅源');
  expect(host.textContent).toContain('按女优名添加');
});

it('订阅列表空状态直接切换添加页签并保留页面宿主', async () => {
  const { host, props } = await open();
  const empty = [...host.querySelectorAll('[data-empty-state]')].find(node => node.textContent?.includes('还没有订阅源'))!;
  const overview = host.querySelector('[aria-label="订阅概览"]');
  const button = buttonNamed('添加订阅', empty);
  expect(button).not.toBeNull();
  // 这一屏的主动作就是它：工具条和「检查全部」只在有来源时才画。
  expect(buttonNamed('检查全部', host)).toBeNull();
  await click(button);
  await settle();
  expect(host.querySelector('[role="tab"][aria-selected="true"]')?.textContent).toBe('添加订阅');
  expect(host.querySelector('[aria-label="订阅概览"]')).toBe(overview);
  expect(props.route).toHaveBeenLastCalledWith(expect.objectContaining({ tab: 'add' }));
});

const FEEDS: FeedsData = {
  unread: 3,
  sources: [
    { id: 4, kind: 'performer', kind_label: 'JAV 订阅', name: '甲 的新作', url: 'https://feeds.test/a',
      entity_id: 41, entity_name: '甲', has_image: true, enabled: true, interval_minutes: 720,
      last_fetched_at: null, last_error: null, last_new_count: 0, seen: 2 },
    { id: 5, kind: 'performer', kind_label: 'JAV 订阅', name: '乙 的新作', url: 'https://feeds.test/b',
      entity_id: 42, entity_name: '乙', has_image: false, enabled: false, interval_minutes: 30,
      last_fetched_at: null, last_error: '站点 503', last_new_count: 0, seen: 0 },
  ],
};

/** 一格里读得到的字：名字前那个退首字母的圆框标了 aria-hidden，不算进去。 */
const shown = (cell: Element) => {
  const copy = cell.cloneNode(true) as Element;
  copy.querySelectorAll('[aria-hidden]').forEach((node) => node.remove());
  return copy.textContent?.trim();
};

const feedReads = (fetcher: ReturnType<typeof serve>) =>
  fetcher.mock.calls.filter(([input, init]) => String(input) === FEEDS_URL && !(init as RequestInit | undefined)?.method).length;

type Confirmation = Parameters<typeof legacyUi.confirmModal>[0];

/** 确认弹层记下写了什么；`accept` 为真就替人点主按钮。`outcomes` 是每次写入的结局：
 *  成功为 null，失败是弹层会摆在正文下面的那句原因。 */
function stubConfirm(accept: boolean) {
  const asked: Confirmation[] = [];
  const outcomes: Promise<string | null>[] = [];
  vi.spyOn(legacyUi, 'confirmModal').mockImplementation((async (options: Confirmation) => {
    asked.push(options);
    if (!accept) return { confirmed: false };
    const outcome = Promise.resolve(options.onConfirm?.())
      .then(() => null, (cause: Error) => cause.message);
    outcomes.push(outcome);
    return { confirmed: (await outcome) === null };
  }) as typeof legacyUi.confirmModal);
  return { asked, outcomes };
}

it('订阅列表首屏带着订阅源清单，开关、移除与立即拉取都落到订阅源的接口上', async () => {
  stubConfirm(true);
  const { host, fetcher } = await open({ feeds: FEEDS }, { tab: 'list' });
  expect(host.querySelector('[role="tab"][aria-selected="true"]')?.textContent).toBe('订阅列表');
  expect([...host.querySelectorAll('[role="columnheader"]:not([data-table-space])')].map((cell) => cell.textContent?.trim()))
    .toEqual(['', '名称', '类型', '来源', '状态', '频率', '上次拉取', '上次新增', '操作']);
  const first = checkboxNamed(host, '选择 甲 的新作')!.closest('[role="row"]')!;
  expect([...first.querySelectorAll('[role="rowheader"]:not([data-table-space]),[role="gridcell"]:not([data-table-space])')].map(shown))
    .toEqual(['', '甲 的新作', 'JAV 订阅', 'feeds.test', '未检查', '每 12 小时', '还没拉过', '0 条', '']);
  expect(first.querySelector('a')?.getAttribute('href')).toBe('https://feeds.test/a');
  // 名字前的圆框由 `card-art` 的回落链拼：身份引用带着有没有图，图有了才叠上去。
  expect(first.querySelector('[role="rowheader"] img')?.getAttribute('src'))
    .toBe('/entity-image?kind=performer&id=41&thumb=1');
  const second = checkboxNamed(host, '选择 乙 的新作')!.closest('[role="row"]')!;
  expect(second.querySelector('[role="rowheader"] img')).toBeNull();
  expect(second.querySelector('[role="rowheader"] [aria-hidden]')?.textContent).toBe('乙');
  expect(host.textContent).toContain('1 条订阅源拉取失败');
  expect(host.textContent).toContain('乙 的新作：站点 503');
  expect(host.textContent).toContain('2 个订阅源 · 3 条未看');
  expect(host.textContent).not.toContain('正在读订阅源');
  expect(feedReads(fetcher)).toBe(1);
  await click(host.querySelector('[aria-label="启用 乙 的新作"]'));
  await settle();
  await click(buttonLabelled(host, '拉取 乙 的新作'));
  await settle();
  await click(buttonLabelled(host, '移除 甲 的新作'));
  await settle();
  await click(buttonNamed('立即拉取', host));
  await settle();
  expect(sentBody(fetcher, FEED_SOURCE_URL)).toEqual([
    { action: 'enabled', id: 5, enabled: true }, { action: 'remove', id: 4 },
  ]);
  // 行尾的拉取键只点名这一条，停着的也拉；「立即拉取」才是全部启用的源。
  // 都在后台发起：服务端不占着线程等这一轮跑完。
  expect(sentBody(fetcher, FEEDS_CHECK_URL)).toEqual([{ sources: [5], background: true }, { all: true, background: true }]);
  expect(feedReads(fetcher)).toBeGreaterThan(1);
});

it('同一个人的两页各一行，旧艺名那页在名字旁写出站上的名字；顶上按人数计订阅', async () => {
  const page = (id: number, pageName: string, name = '森日向子', entity = 8112) => ({
    id, kind: 'javdb-actor', kind_label: 'JAV 订阅', name, page_name: pageName,
    url: `https://javdb.com/actors/${id}`, entity_id: entity, entity_name: name, has_image: true,
    enabled: true, interval_minutes: 360, last_fetched_at: null, last_error: null, last_new_count: 0, seen: 0,
  });
  const { host } = await open({ feeds: { unread: 81, sources: [
    page(3, '白石アイリ'), page(4, '森日向子'), page(2, '涼森玲夢, 涼森れむ', '凉森玲梦', 7746),
  ] } }, { tab: 'list' });
  const names = [...host.querySelectorAll('[role="rowheader"]')].map(shown);
  // 只有一行的人不写页名：站上标题栏那串写法摆出来只是噪音。
  expect(names).toEqual(['森日向子白石アイリ', '森日向子', '凉森玲梦']);
  const readings = [...host.querySelector('[aria-label="订阅概览"]')!.children].map((card) => card.textContent);
  expect(readings).toEqual(['JAV 订阅2 位', '未看新作81 条']);
});

it('订阅源表里点一行的空白处就是选这一行，选中了底部浮出批量操作，暂停先确认、只写状态要变的源', async () => {
  const { asked } = stubConfirm(true);
  const { host, fetcher, props } = await open({ feeds: FEEDS }, { tab: 'list' });
  const row = () => checkboxNamed(host, '选择 乙 的新作')!.closest('[role="row"]')!;
  const blank = () => [...row().querySelectorAll('[role="rowheader"],[role="gridcell"]')]
    .find((cell) => cell.textContent?.trim() === '每 30 分钟')!;
  expect(host.querySelector('[data-selection-dock]')).toBeNull();

  await click(blank());
  expect(row().hasAttribute('data-follow-selected')).toBe(true);
  expect(host.textContent).toContain('已选 1 条订阅源');
  await click(blank());
  expect(row().hasAttribute('data-follow-selected')).toBe(false);
  expect(host.querySelector('[data-selection-dock]')).toBeNull();

  await click(checkboxNamed(host, '选择 甲 的新作'));
  await click(checkboxNamed(host, '选择 乙 的新作'));
  expect(host.textContent).toContain('已选 2 条订阅源');
  await click([...host.querySelectorAll('[data-selection-dock] button')].find((b) => b.textContent === '暂停'));
  await settle();
  expect(asked[0]).toMatchObject({ title: '暂停所选订阅源', body: expect.stringContaining('将暂停选中的 2 条订阅源') });
  // 乙 本来就停着，只写真的要变的那条；撤销也只改回这一条。
  expect(sentBody(fetcher, FEED_SOURCE_URL)).toEqual([{ action: 'enabled', id: 4, enabled: false }]);
  expect(props.toast).toHaveBeenCalledWith('已暂停 2 条订阅源', { undo: expect.any(Function) });
  expect(host.querySelector('[data-selection-dock]')).toBeNull();
});

it('批量移除先弹确认并说清条数，确认后逐条移除、Toast 报条数', async () => {
  const { asked, outcomes } = stubConfirm(true);
  const { host, fetcher, props } = await open({ feeds: FEEDS }, { tab: 'list' });
  await click(checkboxNamed(host, '选择 甲 的新作'));
  await click(checkboxNamed(host, '选择 乙 的新作'));
  await click([...host.querySelectorAll('[data-selection-dock] button')].find((b) => b.textContent === '移除'));
  expect(asked[0]).toMatchObject({ title: '移除 2 条订阅源', confirmLabel: '移除所选订阅源', danger: true });
  expect(await outcomes[0]).toBeNull();
  await settle();
  expect(sentBody(fetcher, FEED_SOURCE_URL)).toEqual([{ action: 'remove', id: 4 }, { action: 'remove', id: 5 }]);
  expect(props.toast).toHaveBeenCalledWith('已移除 2 条订阅源');
});

it('点移除先弹确认：标题与主按钮同一个动词，正文点名这条源，取消就什么都不发', async () => {
  const { asked } = stubConfirm(false);
  const { host, fetcher, props } = await open({ feeds: FEEDS }, { tab: 'list' });
  await click(buttonLabelled(host, '移除 甲 的新作'));
  await settle();
  expect(asked).toHaveLength(1);
  const [modal] = asked;
  expect(modal).toMatchObject({ title: '移除订阅源', confirmLabel: '移除订阅源', danger: true });
  expect(modal!.cancelLabel ?? '取消').toBe('取消');
  expect(modal!.body).toBe('将移除订阅源「甲 的新作」，之后不再拉取它的新作；已经拉到的新作保留。');
  expect(sentBody(fetcher, FEED_SOURCE_URL)).toEqual([]);
  expect(props.toast).not.toHaveBeenCalled();
});

it('确认移除后才写入，Toast 与主按钮同一个动词并点名这条源，清单随后重取', async () => {
  const { outcomes } = stubConfirm(true);
  const { host, fetcher, props } = await open({ feeds: FEEDS }, { tab: 'list' });
  const before = feedReads(fetcher);
  await click(buttonLabelled(host, '移除 甲 的新作'));
  expect(await outcomes[0]).toBeNull();
  await settle();
  expect(sentBody(fetcher, FEED_SOURCE_URL)).toEqual([{ action: 'remove', id: 4 }]);
  expect(props.toast).toHaveBeenCalledWith('已移除订阅源「甲 的新作」');
  expect(feedReads(fetcher)).toBeGreaterThan(before);
});

it('移除被服务端挡回时把原因交给弹层，不发 Toast、不重取清单', async () => {
  const { outcomes } = stubConfirm(true);
  const { host, fetcher, props } = await open(
    { feeds: FEEDS, feedWrite: () => refuse('订阅源正在拉取') }, { tab: 'list' });
  const before = feedReads(fetcher);
  await click(buttonLabelled(host, '移除 甲 的新作'));
  expect(await outcomes[0]).toBe('订阅源正在拉取');
  await settle();
  expect(sentBody(fetcher, FEED_SOURCE_URL)).toEqual([{ action: 'remove', id: 4 }]);
  expect(props.toast).not.toHaveBeenCalled();
  expect(feedReads(fetcher)).toBe(before);
});

it('只读订阅管理的查找、开关、移除与拉取都停用', async () => {
  const { host, unmount } = await open({ feeds: FEEDS }, { tab: 'list', readOnly: true });
  expect(host.querySelector('input[type="url"]')).toBeNull();
  expect(buttonNamed('立即拉取', host)?.disabled).toBe(true);
  expect(buttonLabelled(host, '移除 甲 的新作')?.disabled).toBe(true);
  expect(host.querySelector<HTMLInputElement>('input[aria-label="启用 甲 的新作"]')?.disabled).toBe(true);
  await unmount();
  queryClient.clear();
  const add = await open({}, { tab: 'add', readOnly: true });
  expect(nameField(add.host).disabled).toBe(true);
});

/** 刚好铺满两页的订阅源：每页 20 条起，第二页只剩一条。 */
const twoPagesOfFeeds = (unread = 0) => ({ unread, sources: Array.from({ length: 21 }, (_, i) => ({
  ...FEEDS.sources[0], id: i + 1, name: `来源 ${i + 1}`, entity_name: `来源 ${i + 1}`,
})) });

it('JAV 订阅分页保留跨页选择', FULL_PAGE, async () => {
  const { host } = await open({ feeds: twoPagesOfFeeds() }, { tab: 'list' });
  const rows = () => host.querySelectorAll('[role="row"][data-key]');
  expect(rows()).toHaveLength(20);
  expect(host.textContent).toContain('1–20 / 21 个订阅源');
  await click(checkboxNamed(host, '选择 来源 1'));
  await click(buttonNamed('下一页', host));
  expect(rows()).toHaveLength(1);
  expect(host.textContent).toContain('21–21 / 21 个订阅源');
  expect(host.textContent).toContain('已选 1 条订阅源');
  await click(checkboxNamed(host, '选择 来源 21'));
  await click(buttonNamed('上一页', host));
  expect(checkboxNamed(host, '选择 来源 1')?.checked).toBe(true);
  expect(host.textContent).toContain('已选 2 条订阅源');
});

it('JAV 订阅频率按分钟数对全集排序并回到首页', FULL_PAGE, async () => {
  const feeds = twoPagesOfFeeds();
  feeds.sources = feeds.sources.map((source, index) => ({ ...source, interval_minutes: (21 - index) * 15 }));
  const { host } = await open({ feeds }, { tab: 'list' });
  await click(checkboxNamed(host, '选择 来源 1'));
  await click(buttonNamed('下一页', host));
  await click(host.querySelector('th[data-key="interval"]'));
  const table = host.querySelector('[aria-label="JAV 订阅源"]')!;
  const rows = table.querySelectorAll('tbody tr');
  expect(rows).toHaveLength(20);
  expect(rows[0]!.textContent).toContain('来源 21');
  expect(rows[19]!.textContent).toContain('来源 2');
  expect(host.textContent).toContain('1–20 / 21 个订阅源');
  expect(host.textContent).toContain('已选 1 条订阅源');
});

it('JAV 订阅换页容量回到首页，状态栏照全集计数', FULL_PAGE, async () => {
  const { host } = await open({ feeds: twoPagesOfFeeds(81) }, { tab: 'list' });
  await click(buttonNamed('下一页', host));
  await choose(host.querySelector('button[aria-label="每页显示数量"]'), '每页 10 条');
  expect(host.querySelectorAll('[role="row"][data-key]')).toHaveLength(10);
  expect(host.textContent).toContain('1–10 / 21 个订阅源');
  expect(host.querySelector('footer')?.textContent).toContain('未看 81 · 已启用 21 / 21');
});

it('移除末页的最后一个订阅源会显示有效页', FULL_PAGE, async () => {
  stubConfirm(true);
  const feeds = twoPagesOfFeeds();
  const plan: Plan = { feeds, feedWrite: ({ id }) => {
    plan.feeds = { ...feeds, sources: feeds.sources.filter(source => source.id !== id) };
    return ok({ ok: true });
  } };
  const { host } = await open(plan, { tab: 'list' });
  await click(buttonNamed('下一页', host));
  await click(buttonLabelled(host, '移除 来源 21'));
  await settle();
  expect(host.querySelectorAll('[role="row"][data-key]')).toHaveLength(20);
  expect(host.textContent).toContain('1–20 / 20 个订阅源');
});

// ── 添加 JAV 订阅：按名字搜演员卡、勾选、登记 ─────────────────────────────

/** 女优名输入框。BoardUI 的 `Input` 把无障碍名称落在外层字段上，输入框在它里面。 */
function nameField(root: ParentNode): HTMLInputElement {
  const named = root.querySelector('[aria-label="女优名"]');
  const field = named instanceof HTMLInputElement ? named : named?.querySelector('input');
  if (!field) throw new Error('女优名输入框没有画出来');
  return field;
}

const actorPanel = (root: ParentNode) => root.querySelector('section[aria-label="添加 JAV 订阅"]')!;

const card = (id: string, names: string[], record = '', held_by: { id: number; name: string } | null = null) =>
  ({ id, names, record, url: `https://javdb.com/actors/${id}`, held_by, matched: [], subscription: 'missing' as const });

const LOOKUP: FeedLookup = {
  q: '瀬戸環奈', url: 'https://javdb.com/search?f=actor&q=x', known: null, suggested: ['Kn01', 'Kn02'],
  candidates: [card('Kn01', ['瀬戸環奈', '瀨戶環奈']), card('Kn02', ['瀬戸環奈'], '無碼'), card('Zz99', ['別人さん'])],
};

it('JAV 联想显示头像，按回车查找时在输入框内显示 Spinner，完成后展示结果表', async () => {
  vi.useFakeTimers();
  let finish!: (result: FeedLookup) => void;
  const lookup = vi.fn(() => new Promise<FeedLookup>(resolve => { finish = resolve }));
  const { host } = await open({ lookup, performerSuggest: () => ({
    groups: [{ items: [{ value: '瀬戸環奈', entity_id: 9, has_image: true }] }],
  }) }, { tab: 'add' });
  const input = nameField(host);
  await focus(input);
  await type(input, '瀬戸');
  await tick(SUGGEST_DEBOUNCE_MS);
  await settle();
  const menu = document.querySelector('[aria-label="艺人查找建议"]')!;
  expect(menu.querySelector('img')?.getAttribute('src')).toContain('id=9');
  await press(input, 'ArrowDown');
  await press(input, 'Enter');
  expect(lookup).toHaveBeenCalledWith('瀬戸環奈');
  expect(input.closest('form')?.getAttribute('aria-busy')).toBe('true');
  expect(input.closest('form')?.querySelector('[data-action-spinner]')).not.toBeNull();
  expect(actorPanel(host).textContent).toContain('正在搜索 JavDB 和 DMM');
  expect(actorPanel(host).querySelector('[data-task-progress]')).toBeNull();
  await act(async () => { finish(LOOKUP) });
  await settle();
  expect(input.closest('form')?.hasAttribute('aria-busy')).toBe(false);
  expect(actorPanel(host).querySelector('a[href="https://javdb.com/actors/Kn01"]')).not.toBeNull();
});

it('订阅列表展示已有 JAV 订阅并沿用订阅源开关', async () => {
  const { host, fetcher } = await open({ feeds: FEEDS });
  expect(host.querySelector('section[aria-label="JAV 订阅列表"]')).not.toBeNull();
  expect(host.textContent).toContain('甲 的新作');
  expect(host.textContent).not.toContain('添加 JAV 订阅');
  await click(host.querySelector('[aria-label="启用 甲 的新作"]'));
  await settle();
  expect(sentBody(fetcher, FEED_SOURCE_URL)).toEqual([{ action: 'enabled', id: 4, enabled: false }]);
});

it('添加订阅可以查女优并订阅，成功后进入含新订阅的订阅列表', async () => {
  const lookup = vi.fn(() => LOOKUP);
  const plan: Plan = { feeds: { sources: [], unread: 0 }, lookup };
  plan.feedWrite = () => {
    plan.feeds = FEEDS;
    return ok({ ok: true, entity_id: 9, entity_name: '瀬戸環奈', created: false, sources: [4] });
  };
  const { host, fetcher, props } = await open(plan, { tab: 'add' });
  await type(nameField(host), '瀬戸環奈');
  await act(async () => {
    nameField(host).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  });
  await settle();
  expect(lookup).toHaveBeenCalledWith('瀬戸環奈');
  await click(buttonNamed('添加订阅（2）', host));
  await settle();
  expect(sentBody(fetcher, FEED_SOURCE_URL)).toEqual([
    { action: 'follow-pages', name: '瀬戸環奈', ids: ['Kn01', 'Kn02'], dmm_ids: [] },
  ]);
  expect(props.route).toHaveBeenCalledWith(expect.objectContaining({ tab: 'list' }));
  expect(host.querySelector('section[aria-label="JAV 订阅列表"]')).not.toBeNull();
});

const boxNamed = (root: ParentNode, text: string) =>
  [...root.querySelectorAll('[role="row"]')].find((row) => row.textContent?.includes(text))
    ?.querySelector<HTMLInputElement>('input[type="checkbox"]');

it('按名字查找列出每张演员卡，同一个人的两张先勾上；说清会新建，添加后送 id、Toast 点名并重取清单', async () => {
  const lookup = vi.fn(() => LOOKUP);
  const feedWrite = vi.fn(() => ok({ ok: true, entity_id: 9, entity_name: '瀬戸環奈', created: true, sources: [7, 8] }));
  const { host, fetcher, props } = await open({ feeds: FEEDS, lookup, feedWrite }, { tab: 'add' });
  const before = feedReads(fetcher);
  expect(buttonNamed('查找', actorPanel(host))).toBeNull();
  await type(nameField(host), ' 瀬戸環奈 ');
  await press(nameField(host), 'Enter');
  await settle();
  expect(lookup).toHaveBeenCalledWith('瀬戸環奈');
  expect(boxNamed(host, '瀨戶環奈')?.checked).toBe(true);
  expect(boxNamed(host, '無碼')?.checked).toBe(true);
  expect(boxNamed(host, '別人さん')?.checked).toBe(false);
  expect(host.textContent).toContain('数据库里还没有「瀬戸環奈」，会新建一位');
  expect([...host.querySelectorAll('a')].find((a) => a.textContent?.includes('Kn01'))?.getAttribute('href'))
    .toBe('https://javdb.com/actors/Kn01');

  await click(boxNamed(host, '無碼'));
  expect(buttonNamed('添加订阅（1）', host)).not.toBeNull();
  expect(actionOrder(buttonNamed('添加订阅（1）', host)!.parentElement)).toEqual(['关闭', '添加订阅（1）']);
  await click(buttonNamed('添加订阅（1）', host));
  await settle();
  expect(feedWrite).toHaveBeenCalledWith({ action: 'follow-pages', name: '瀬戸環奈', ids: ['Kn01'], dmm_ids: [] });
  expect(props.toast).toHaveBeenCalledWith('已新建「瀬戸環奈」并订阅她的新作');
  expect(feedReads(fetcher)).toBeGreaterThan(before);
  // 订阅成功回到订阅列表。
  expect(boxNamed(host, '無碼')).toBeUndefined();
  expect(host.querySelector('input[aria-label="女优名"]')).toBeNull();
  expect(host.querySelector('section[aria-label="JAV 订阅列表"]')).not.toBeNull();
});

it('回车也是查找；勾的卡已在数据库里谁名下就说会挂给谁，分属两个人时添加键停用', async () => {
  const held = { ...LOOKUP, suggested: [], candidates: [
    card('Kn01', ['瀬戸環奈'], '', { id: 3, name: '甲' }), card('Kn02', ['瀬戸環奈'], '無碼', { id: 4, name: '乙' }),
  ] };
  const { host, fetcher } = await open({ feeds: FEEDS, lookup: () => held }, { tab: 'add' });
  await type(nameField(host), '瀬戸環奈');
  await act(async () => {
    nameField(host).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  });
  await settle();
  expect(host.querySelector('a[href="https://javdb.com/actors/Kn01"]')?.closest('[role="row"]')?.textContent).toContain('甲');
  expect(host.textContent).toContain('勾选要订阅的来源页。');
  await click(boxNamed(host, '無碼'));
  expect(host.textContent).toContain('会登记到「乙」名下');
  expect(buttonNamed('添加订阅（1）', host)?.disabled).toBe(false);
  await click(boxNamed(host, '甲'));
  expect(host.textContent).toContain('所选页面分属不同的人：甲、乙');
  expect(buttonNamed('添加订阅（2）', host)?.disabled).toBe(true);
  expect(sentBody(fetcher, FEED_SOURCE_URL)).toEqual([]);
});

it('JavDB 有结果时仍列出已关联的 DMM 页，源站名和订阅状态随各自行显示', async () => {
  const urls = ['https://video.dmm.co.jp/av/list/?actress=123', 'https://video.dmm.co.jp/av/list/?actress=124'];
  const lookup = (): FeedLookup => ({ ...LOOKUP, suggested: ['Kn01', 'Kn02'], candidates: [
    { ...card('Kn01', ['源站名字'], '', { id: 5, name: '瀬戸環奈' }), subscription: 'enabled' },
    card('Kn02', ['另一个演员']),
  ], known: { id: 5, name: '瀬戸環奈', subscribable: true, following: true, sources: [
    { id: 'Kn01', provider: 'javdb', url: LOOKUP.candidates[0]!.url, names: ['源站名字'], subscription: 'enabled' },
    { id: '123', provider: 'dmm', url: urls[0]!, names: ['旧艺名'], subscription: 'paused' },
    { id: '124', provider: 'dmm', url: urls[1]!, names: ['现艺名'], subscription: 'missing' },
  ] } });
  const { host } = await open({ feeds: FEEDS, lookup }, { tab: 'add' });
  await type(nameField(host), '瀬戸環奈');
  await press(nameField(host), 'Enter');
  await settle();
  const rows = (url: string) => actorPanel(host).querySelector(`a[href="${url}"]`)?.closest('[role="row"]');
  expect(rows(LOOKUP.candidates[0]!.url)?.textContent).toContain('已订阅');
  expect(rows(LOOKUP.candidates[0]!.url)?.querySelector('input')?.disabled).toBe(true);
  expect(rows(LOOKUP.candidates[0]!.url)?.querySelector('input')?.checked).toBe(true);
  expect(rows(LOOKUP.candidates[1]!.url)?.querySelector('input')?.checked).toBe(false);
  expect(actorPanel(host).querySelectorAll(`a[href="${LOOKUP.candidates[0]!.url}"]`)).toHaveLength(1);
  expect(rows(urls[0]!)?.textContent).toContain('已暂停');
  expect(rows(urls[0]!)?.textContent).toContain('旧艺名');
  expect(rows(urls[1]!)?.textContent).toContain('未订阅');
  expect(rows(urls[1]!)?.textContent).toContain('现艺名');
  await click(rows(urls[0]!)?.querySelector('input'));
  await click(rows(urls[1]!)?.querySelector('input'));
  expect(buttonNamed('添加订阅（2）', host)?.disabled).toBe(false);
});

it('JavDB 搜不成时，库里已有编号的她可以直接订，原因照样说明', async () => {
  const lookup = vi.fn(() => ({ ...LOOKUP, suggested: [], candidates: [], unavailable: 'JavDB 没有搜成：来源正在冷却',
    known: { id: 5, name: '瀬戸環奈', subscribable: true, following: false,
      sources: [{ id: '123', provider: 'dmm' as const, url: 'https://video.dmm.co.jp/av/list/?actress=123',
        names: [], subscription: 'missing' as const }] } }));
  const feedWrite = vi.fn(() => ok({ ok: true, entity_id: 5, entity_name: '瀬戸環奈', created: false, sources: [7] }));
  const { host, props } = await open({ feeds: FEEDS, lookup, feedWrite }, { tab: 'add' });
  await type(nameField(host), '瀬戸環奈');
  await press(nameField(host), 'Enter');
  await settle();
  expect(host.textContent).toContain('JavDB 没有搜成：来源正在冷却');
  expect(host.textContent).toContain('未订阅');
  expect(host.textContent).not.toContain('JavDB 和 DMM 均未找到匹配的艺人。');
  expect(host.querySelector('a[href="https://video.dmm.co.jp/av/list/?actress=123"]')).not.toBeNull();
  await click(boxNamed(host, '未订阅'));
  await click(buttonNamed('添加订阅（1）', host));
  await settle();
  expect(feedWrite).toHaveBeenCalledWith({ action: 'follow-pages', name: '瀬戸環奈', ids: [], dmm_ids: ['123'] });
  expect(props.toast).toHaveBeenCalledWith('已订阅「瀬戸環奈」的新作');
});

it('馆藏没有这位艺人时可勾选网上找到的 DMM 页面', async () => {
  const url = 'https://video.dmm.co.jp/av/list/?actress=1099472';
  const lookup = (): FeedLookup => ({
    ...LOOKUP, known: null, candidates: [], suggested: [], dmm_selection: 'lookup-selection',
    dmm_candidates: [{ id: '1099472', names: ['瀬戸環奈'], url, subscription: 'missing', held_by: null }],
  });
  const feedWrite = vi.fn(() => ok({ ok: true, entity_id: 9, entity_name: '瀬戸環奈', created: true, sources: [7] }));
  const { host } = await open({ feeds: FEEDS, lookup, feedWrite }, { tab: 'add' });
  await type(nameField(host), '瀬戸環奈');
  await press(nameField(host), 'Enter');
  await settle();
  const row = actorPanel(host).querySelector(`a[href="${url}"]`)?.closest('[role="row"]');
  expect(row?.textContent).toContain('未订阅');
  expect(row?.querySelector('input')?.checked).toBe(false);
  await click(row?.querySelector('input'));
  await click(buttonNamed('添加订阅（1）', host));
  await settle();
  expect(feedWrite).toHaveBeenCalledWith({
    action: 'follow-pages', name: '瀬戸環奈', ids: [], dmm_ids: ['1099472'], dmm_selection: 'lookup-selection',
  });
});

it('查找被服务端挡回时原因摆在卡里，没有候选时直说', async () => {
  const first = await open({ feeds: FEEDS, lookup: () => refuse('JavDB 回的是登入页') }, { tab: 'add' });
  await type(nameField(first.host), '甲');
  await press(nameField(first.host), 'Enter');
  await settle();
  expect(first.host.textContent).toContain('JavDB 回的是登入页');
  await first.unmount();
  queryClient.clear();

  const none = await open({ feeds: FEEDS }, { tab: 'add' });
  await type(nameField(none.host), '乙');
  await press(nameField(none.host), 'Enter');
  await settle();
  expect(none.host.textContent).toContain('JavDB 和 DMM 均未找到匹配的艺人。');
  expect(buttonNamed('关闭', none.host)).not.toBeNull();
});

it('只读的这台说清楚、指向写入端，写操作一律停用', async () => {
  const writer = 'https://writer.example/follow-manage';
  const list = await open({}, { readOnly: true, readOnlyMessage: '本机是只读副本', writerUrl: writer });
  expect(list.host.textContent).toContain('本机只能浏览');
  expect(list.host.textContent).toContain('本机是只读副本');
  expect([...list.host.querySelectorAll('a')].find((a) => a.textContent?.includes('前往写入端管理订阅'))
    ?.getAttribute('href')).toBe(writer);
  expect(list.host.querySelector('[data-empty-state] button')).toBeNull();
  await list.unmount();
});

const press = (el: Element, key: string) => act(async () => {
  el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
});

const focus = (el: HTMLElement) => act(async () => { el.focus() });

it('订阅管理只读 JAV 订阅，添加页不请求创作者来源、别名或凭据', async () => {
  const { host, fetcher } = await open({ feeds: FEEDS }, { tab: 'add' });
  expect(actorPanel(host)).not.toBeNull();
  expect(fetcher.mock.calls.map(([url]) => String(url)).filter(url => url.startsWith('/api/follow'))).toEqual([]);
  expect(host.textContent).not.toMatch(/创作者|关注来源/);
  expect(host.querySelector('[data-measured-reading="releases"]')?.getAttribute('href')).toBe('/jav?tab=releases');
});
