import { act } from 'react';
import { notifyManager, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';

import { queryClient } from '../../src/react/query';
import { FeedPreferenceRows, VideoThumbnailRow, TaskSpeedSettings } from '../../src/react/settings/service-preferences';
import { configurationContentSkeleton } from '../../src/configuration-skeleton';
import { buttonNamed, choose, click, mount, pending, settle, type } from './render';

notifyManager.setScheduler((notify) => notify());

afterEach(() => { queryClient.clear(); localStorage.removeItem('peach.number.feedScheduleSetting') });

function server() {
  const settings = {};
  const feedSchedule: Record<string, unknown> = { available: true, enabled: true, interval_minutes: 360 };
  const thumbnails = { mode: 'precise', status: 'idle' };
  const routes: Record<string, object> = {
    '/api/settings': settings,
    '/api/feeds/schedule': feedSchedule, '/api/thumbnail-jobs': thumbnails,
  };
  const posts: { url: string; body: Record<string, unknown> }[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    // 「立即重试」回来的是同一份调度状态，服务端已把它标成运行中。
    const rerun = url.endsWith('/run');
    const data = routes[rerun ? url.slice(0, -'/run'.length) : url];
    if (!data) throw new Error(`没有登记的地址：${url}`);
    if (init?.method === 'POST') {
      const body = JSON.parse(String(init.body));
      posts.push({ url, body });
      Object.assign(data, rerun ? { running: true, last_error: null } : body);
    }
    return { ok: true, status: 200, json: async () => ({ ...data }) };
  }));
  return { posts, settings, feedSchedule, thumbnails };
}

it('每趟采集上限三项默认显示现有档位，改了按设置保存', async () => {
  const { posts } = server();
  const receipt = vi.fn();
  const host = await mount(<QueryClientProvider client={queryClient}><TaskSpeedSettings receipt={receipt} /></QueryClientProvider>);
  await settle();
  expect(host.querySelector('#sourceBudgetRequestsSetting button')?.textContent).toContain('6,000 次');
  expect(host.querySelector('#sourceBudgetHoursSetting button')?.textContent).toContain('4 小时');
  expect(host.querySelector('#sourceBudgetGigabytesSetting button')?.textContent).toContain('1 GB');
  await choose(host.querySelector('#sourceBudgetHoursSetting button'), '12 小时');
  await settle();
  expect(posts).toEqual([{ url: '/api/settings', body: { sourceBudgetHours: 12 } }]);
  expect(receipt).toHaveBeenCalledWith('已保存每趟采集上限');
});

const mountFeedRows = async () => {
  const host = await mount(<QueryClientProvider client={queryClient}><FeedPreferenceRows /></QueryClientProvider>);
  await settle();
  return host;
};

it('默认任务档位通过共享设置保存，并显示保存回执', async () => {
  const { posts } = server();
  const receipt = vi.fn();
  const host = await mount(<QueryClientProvider client={queryClient}><TaskSpeedSettings receipt={receipt} /></QueryClientProvider>);
  await settle();
  await click(buttonNamed('标准', host));
  const slider = document.querySelector('input[type="range"]')!;
  await act(async () => {
    slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    slider.dispatchEvent(new KeyboardEvent('keyup', { key: 'Home', bubbles: true }));
  });
  await vi.waitFor(() => expect(buttonNamed('低占用', host)).not.toBeNull());
  expect(posts).toEqual([{ url: '/api/settings', body: { taskSpeedMode: 'low' } }]);
  expect(receipt).toHaveBeenCalledWith('已保存默认处理速度');
});

it('订阅源拉取读出间隔，没有失败时调度不出提示', async () => {
  server();
  const host = await mountFeedRows();
  expect(host.textContent).toContain('订阅源拉取');
  expect(host.querySelector<HTMLInputElement>('input[aria-label="订阅源拉取间隔"]')?.value).toBe('360');
  expect(host.querySelector('[role="alert"]')).toBeNull();
});

it('订阅源拉取可以改间隔、关掉再打开，关掉时记住原来的间隔', async () => {
  const { posts } = server();
  const host = await mountFeedRows();
  const input = host.querySelector<HTMLInputElement>('input[aria-label="订阅源拉取间隔"]')!;
  await type(input, '720');
  await act(async () => input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })));
  await settle();
  await click(host.querySelector('#feedScheduleSetting input[role="switch"]'));
  await settle();
  expect(host.querySelector<HTMLInputElement>('input[aria-label="订阅源拉取间隔"]')?.closest<HTMLElement>('[data-number-fields]')?.hidden).toBe(true);
  await click(host.querySelector('#feedScheduleSetting input[role="switch"]'));
  await settle();
  expect(posts).toEqual([
    { url: '/api/feeds/schedule', body: { enabled: true, interval_minutes: 720 } },
    { url: '/api/feeds/schedule', body: { enabled: false, interval_minutes: 360 } },
    { url: '/api/feeds/schedule', body: { enabled: true, interval_minutes: 720 } },
  ]);
  localStorage.removeItem('peach.number.feedScheduleSetting');
});

it('订阅源拉取失败时写出原因；正在跑的一轮与关闭的调度不显示旧原因', async () => {
  const { feedSchedule } = server();
  Object.assign(feedSchedule, { last_error: 'JavDB 返回 429', consecutive_failures: 1 });
  const failing = await mountFeedRows();
  const alerts = [...failing.querySelectorAll('[role="alert"]')].map((node) => node.textContent);
  expect(alerts).toHaveLength(1);
  expect(alerts[0]).toContain('上次自动拉取失败');
  expect(alerts[0]).toContain('JavDB 返回 429');
  expect(alerts[0]).not.toContain('连续失败');
  queryClient.clear();

  Object.assign(feedSchedule, { enabled: false });
  const quiet = await mountFeedRows();
  expect(quiet.querySelector('[role="alert"]')).toBeNull();
  expect(quiet.querySelector<HTMLInputElement>('#feedScheduleSetting input[role="switch"]')?.checked).toBe(false);
});

it('订阅调度失败后可以立即重试，启动后收起错误原因', async () => {
  const { posts, feedSchedule } = server();
  Object.assign(feedSchedule, { last_error: '上游断了', consecutive_failures: 1 });
  const host = await mountFeedRows();
  await click(buttonNamed('立即重试', host.querySelector('[role="alert"]')!));
  await settle();
  expect(posts).toEqual([{ url: '/api/feeds/schedule/run', body: {} }]);
  expect(host.querySelector('[role="alert"]')).toBeNull();
  expect(host.querySelector('[role="status"]:not([hidden])')?.textContent).toContain('正在拉取订阅源');
});

it('缩略图选择提交原档位，保存后的控件显示采集间隔', async () => {
  const { posts } = server();
  const host = await mount(<QueryClientProvider client={queryClient}><VideoThumbnailRow /></QueryClientProvider>);
  await settle();
  await choose(host.querySelector('[aria-haspopup="listbox"]'), '每 30 秒一张');
  await settle();
  expect(posts).toEqual([{ url: '/api/thumbnail-jobs', body: { mode: 'coarse' } }]);
  expect(host.querySelector('[aria-haspopup="listbox"]')?.textContent).toContain('每 30 秒一张');
});

it('首次读取时「订阅采集」就是一行，与配置页整页骨架同一组行；读回之后行数不变', async () => {
  const hold = pending<unknown>();
  vi.stubGlobal('fetch', vi.fn(() => hold.answer));
  const host = await mount(<QueryClientProvider client={queryClient}><FeedPreferenceRows /></QueryClientProvider>);
  const labels = (root: ParentNode) => [...root.querySelectorAll('section[aria-label="订阅采集"] p.text-body-regular')].map((node) => node.textContent);
  const page = document.createElement('div');
  page.innerHTML = configurationContentSkeleton('来源与订阅');
  const waiting = labels(host);
  expect(waiting).toEqual(['订阅源拉取']);
  expect(labels(page), '整页骨架画的也是这一行').toEqual(waiting);
  expect(host.querySelector<HTMLInputElement>('#feedScheduleSetting input[role="switch"]')?.disabled).toBe(true);
  server();
  await hold.release({ ok: true, status: 200, json: async () => ({ available: true, enabled: true, interval_minutes: 360 }) });
  await settle();
  expect(labels(host)).toEqual(waiting);
});

it('只读取 JAV 订阅拉取调度，不再查询创作者定时任务', async () => {
  server();
  const host = await mountFeedRows();
  expect(host.querySelector('#feedScheduleSetting')).not.toBeNull();
  expect(vi.mocked(fetch).mock.calls.map(([url]) => String(url))).toEqual(['/api/feeds/schedule']);
  expect(host.textContent).not.toMatch(/自动检查更新|首次采集范围|头像刷新/);
});
