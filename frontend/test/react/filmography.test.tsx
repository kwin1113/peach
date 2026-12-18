/** 艺人历史作品采用模拟资料源，验证默认无请求、跨页去重、缺图与隔离的批量选择。 */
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
async function open(partial = false) {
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
    if (args.get('source')) return Response.json({ items: [work('AA-001'), work('DD-004', 'missing', 'group')], next: 2 });
    return Response.json({ items: [work('AA-001', 'owned')], sources: [{ id: 'dmm:1' }, { id: 'javdb:b' }] });
  });
  await mount(<QueryClientProvider client={queryClient}><Filmography id={8} name="Test" /></QueryClientProvider>);
  expect(calls).toEqual([]);
  await click(buttonNamed('全部作品'));
  await settle();
  return calls;
}

it('多来源合并，馆藏优先，缺图仍可搜索，批量只预填缺失番号', async () => {
  const calls = await open();
  expect(document.querySelectorAll('[data-film-work]')).toHaveLength(4);
  expect(document.body.textContent).toContain('已入库 1 / 4 部');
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
  await click(buttonNamed('全部作品'));
  await settle();
  expect(document.body.textContent).toContain('站点冷却中');
  expect(buttonNamed('重试')).toBeNull();
  expect(calls).toHaveLength(2);
  expect(document.querySelectorAll('[data-film-work]')).toHaveLength(1);
});
