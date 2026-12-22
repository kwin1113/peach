/** 艺人历史作品采用模拟资料源，验证详情直接加载、跨页去重、缺图与隔离的批量选择。 */
import { act } from 'react';
import { javLayout, storeJavLayout } from '@peach/appearance';
import { catalogView, setCatalogView } from '../../src/react/catalog-grid/catalog-view';
import { QueryClientProvider, notifyManager } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';
import { queryClient } from '../../src/react/query';
import { Filmography } from '../../src/react/entity-page/filmography';
import { buttonNamed, click, mount, settle, type } from './render';

notifyManager.setScheduler(notify => notify());
afterEach(() => { queryClient.clear(); vi.unstubAllGlobals() });

/** 不访问外部网络。相同番号的本地与外站记录具备互补信息。 */
function work(code: string, state = 'missing', kind = 'solo', date = '2025-03-01') {
  return { key: code, code, title: code + ' test', state, kind, date, cover: '' };
}

/** 挂载真实入口，记录查询和投递行为。 */
async function open(partial = false, vr = false) {
  const calls: string[] = [];
  vi.stubGlobal('fetch', async (url: string) => {
    calls.push(url);
    const args = new URL(url, 'http://test').searchParams;
    if (url === '/api/v1/status') return Response.json({ writable: true, libraries: [{ id: 'a', label: '库' }] });
    if (args.get('source') === 'javdb:b') {
      if (partial) { partial = false; return Response.json({}, { status: 503 }) }
      return Response.json({ items: [work('CC-003', 'missing', 'compilation', '2021-04-02')] });
    }
    if (args.get('page') === '2') return Response.json({ items: [work('BB-002', 'downloading')] });
    if (args.get('source')) return Response.json({ items: [{ ...work('AA-001'), video_format: vr ? 'vr' : 'unknown' }, work('DD-004', 'missing', 'group')], next: 2 });
    return Response.json({ items: [work('AA-001', 'owned')], sources: [{ id: 'dmm:1' }, { id: 'javdb:b' }] });
  });
  await mount(<QueryClientProvider client={queryClient}><Filmography id={8} name="Test" /></QueryClientProvider>);
  await settle();
  return calls;
}

it('多来源合并，馆藏优先，缺图仍可搜索，批量只预填缺失番号', async () => {
  const calls = await open();
  expect(document.querySelectorAll('[data-film-work]')).toHaveLength(4);
  expect(document.body.textContent).toContain('已入库 1 / 4 部');
  // 馆藏进度是容量读数，与后台加载中的任务进度语义不同。
  expect(document.querySelector('[role="meter"][aria-label="馆藏进度"]')?.getAttribute('aria-valuenow')).toBe('1');
  expect(document.querySelector('[role="group"][aria-label="作品类型"]')).toBeTruthy();
  expect([...document.querySelectorAll<HTMLInputElement>('[data-film-work] input')].map(box => box.disabled).sort()).toEqual([false, false, true, true]);
  await click(buttonNamed('未入库'));
  expect(document.querySelectorAll('[data-film-work]')).toHaveLength(2);
  await type(document.querySelector('[data-film-search] input'), 'CC-003');
  expect(document.querySelectorAll('[data-film-work]')).toHaveLength(1);
  await click(buttonNamed('全选本页'));
  await click(buttonNamed('批量搜 PT'));
  await settle();
  expect(document.querySelector('textarea')?.value).toBe('CC-003');
  expect(calls.some(url => url.includes('/api/v1/search') || url.includes('intents'))).toBe(false);
});

it('单站失败仍展示其他片单，仅重试失败来源，按年份和合集过滤', async () => {
  const calls = await open(true);
  expect(document.querySelectorAll('[data-film-work]')).toHaveLength(3);
  await click(buttonNamed('重试'));
  await settle();
  expect(calls.filter(url => url.includes('page=2'))).toHaveLength(1);
  await click(buttonNamed('合集'));
  expect(document.querySelectorAll('[data-film-work]')).toHaveLength(1);
  expect(document.querySelector('[data-film-work]')?.textContent).toContain('2021');
});

it('站点冷却显示本地重试时间且不自动重发请求', async () => {
  const calls: string[] = [];
  vi.stubGlobal('fetch', async (path: string) => {
    calls.push(path);
    return Response.json(path.includes('source=') ? { items: [], retry_after_s: 180 }
      : { items: [work('ZZ-001')], sources: [{ id: 'javdb:a' }] });
  });
  await mount(<QueryClientProvider client={queryClient}><Filmography id={9} name="Test" /></QueryClientProvider>);
  await settle();
  expect(document.body.textContent).toContain('站点冷却中');
  expect(buttonNamed('重试')).toBeNull();
  expect(calls).toHaveLength(2);
  expect(document.querySelectorAll('[data-film-work]')).toHaveLength(1);
});

/** 同组并集、跨组交集，反选基于所有可能选项，不能因缺少某类结果而漏掉它。 */
it('直接展示全部作品，按状态和类型独立多选、反选、还原', async () => {
  const calls = await open();
  const codes = () => [...document.querySelectorAll('[data-film-work] strong')].map(el => el.textContent).sort();
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  expect(codes()).toEqual(['AA-001', 'BB-002', 'CC-003', 'DD-004']);
  const initial = calls.length;
  await click(buttonNamed('已入库'));
  await click(buttonNamed('下载中'));
  expect(codes()).toEqual(['AA-001', 'BB-002']);
  await click(buttonNamed('反选状态'));
  expect(codes()).toEqual(['CC-003', 'DD-004']);
  await click(buttonNamed('合集'));
  await click(buttonNamed('反选类型'));
  expect(codes()).toEqual(['DD-004']);
  await click(buttonNamed('单人'));
  expect(buttonNamed('单人')?.getAttribute('aria-pressed')).toBe('false');
  await click(buttonNamed('全部作品'));
  expect(codes()).toEqual(['DD-004']);
  await click(buttonNamed('全部类型'));
  expect(codes()).toHaveLength(4);
  expect(calls).toHaveLength(initial);
});

it('有其他任务的作品单独保留，未入库排除它，反选合集保留未知类型', async () => {
  vi.stubGlobal('fetch', async () => Response.json({ items: [
    work('A-001', 'tracked'), work('B-002', 'missing', 'unknown'), work('C-003', 'missing', 'compilation'),
  ], sources: [] }));
  await mount(<QueryClientProvider client={queryClient}><Filmography id={1} name="Test" /></QueryClientProvider>);
  await settle();
  await click(buttonNamed('未入库'));
  await click(buttonNamed('合集'));
  await click(buttonNamed('反选类型'));
  expect(document.querySelectorAll('[data-film-work]')).toHaveLength(1);
  expect(document.querySelector('[data-film-work]')?.textContent).toContain('B-002');
  await click(buttonNamed('其他已有任务'));
  expect(document.querySelectorAll('[data-film-work]')).toHaveLength(2);
  await click(buttonNamed('全选本页'));
  expect(document.querySelectorAll('[data-film-work] input:checked')).toHaveLength(1);
});

it('先勾选再排除合集，批量搜 PT 不会带入已排除的番号', async () => {
  await open();
  await click(buttonNamed('全选本页'));
  await click(buttonNamed('合集'));
  await click(buttonNamed('反选类型'));
  await click(buttonNamed('批量搜 PT'));
  await settle();
  expect(document.querySelector('textarea')?.value).toBe('DD-004');
});

/** 直接使用与馆藏共用的视图设置，切换时不重取片单、不丢勾选、不触发 PT。 */
it('媒体网格可切大图、小图与列表，保留筛选和多选并能预览整张封面', async () => {
  const view = catalogView(), size = javLayout();
  try {
    setCatalogView('cards');
    storeJavLayout('big');
    const calls = await open();
    const count = calls.length;
    expect(document.querySelectorAll('[data-media-grid] > [data-media-card]')).toHaveLength(4);
    await click(buttonNamed('未入库'));
    await click(buttonNamed('全选本页'));
    const checked = () => document.querySelectorAll('[data-film-work] input:checked').length;
    expect(checked()).toBe(2);
    expect(document.querySelector('[data-media-grid] img.front')).not.toBeNull();
    await click(document.querySelector('[data-film-work] [data-media-pic]'));
    expect(document.querySelector('[role="dialog"] img')?.getAttribute('src')).toMatch(/^\/cover-image/);
    expect(checked()).toBe(2);
    await click(document.querySelector('[role="dialog"] button'));
    await act(async () => storeJavLayout('small'));
    expect(document.querySelector('[data-media-grid] img.whole')).not.toBeNull();
    await act(async () => setCatalogView('list'));
    expect(document.querySelector('[data-media-grid]')).toBeNull();
    expect(document.querySelectorAll('[data-film-work]')).toHaveLength(2);
    expect(checked()).toBe(2);
    await act(async () => setCatalogView('cards'));
    expect(checked()).toBe(2);
    expect(calls).toHaveLength(count);
  } finally {
    await act(async () => { setCatalogView(view); storeJavLayout(size) });
  }
});

/** 只有具备真实资产 ID 的作品可以进入本地播放器。 */
it('入库作品使用本地封面与详情，在线作品没有本地操作', async () => {
  vi.stubGlobal('fetch', async () => Response.json({ items: [
    { ...work('A-001', 'owned'), asset_id: 42 },
    { ...work('B-002'), cover: '/cover-image?catalog=signed' },
  ], sources: [] }));
  await mount(<QueryClientProvider client={queryClient}><Filmography id={3} name="Test" /></QueryClientProvider>);
  await settle();
  expect(document.querySelectorAll('[data-film-work] a[href^="/assets/"]')).toHaveLength(1);
  expect(document.querySelector('a[href="/assets/42"]')).not.toBeNull();
  expect(document.querySelector('[data-film-work] img[src^="/cover?code=A-001"]')).not.toBeNull();
  expect(document.querySelector('[data-film-work] img[src="/cover-image?catalog=signed"]')).not.toBeNull();
});

it('跨页全选超过 30 部仍可传给 PT，已入库和下载中仍不可勾选', async () => {
  const rows = Array.from({ length: 32 }, (_, i) => work('TEST-' + (101 + i)));
  vi.stubGlobal('fetch', async (path: string) => path === '/api/v1/status'
    ? Response.json({ writable: true, libraries: [{ id: 'a', label: '库' }] })
    : Response.json({ items: [...rows, work('BB-001', 'owned'), work('CC-001', 'downloading')], sources: [] }));
  await mount(<QueryClientProvider client={queryClient}><Filmography id={9} name="Test" /></QueryClientProvider>);
  await settle();
  await click(buttonNamed('全选本页'));
  await click(buttonNamed('2'));
  await click(buttonNamed('全选本页'));
  await click(buttonNamed('批量搜 PT'));
  await settle();
  expect(document.querySelector('textarea')?.value.split('\n').sort()).toEqual(rows.map(r => r.code));
});

it('艺人跨站去重保留 VR 证据，独立于作品类型筛选', async () => {
  await open(false, true);
  expect(document.querySelectorAll('[data-film-work]')).toHaveLength(3);
  await click(buttonNamed('VR 影片'));
  expect(document.querySelectorAll('[data-film-work]')).toHaveLength(1);
  expect(document.querySelector('[data-film-work]')?.textContent).toContain('AA-001');
  expect(document.querySelector('[data-film-work] [data-vr-badge]')).not.toBeNull();
});
