import { afterEach, expect, it, vi } from 'vitest';
import { notifyManager } from '@tanstack/react-query';

import { queryClient } from '../../src/query/client';

import { DownloadSettings } from '../../src/react/settings/download-settings';
import type { DownloadSettingsState } from '../../src/react/bundle';
import { buttonNamed, click, fetchMock, mount, section, sentBody, settle, submit, type } from './render';

vi.mock('../../src/react/settings/jav-browser-settings', () => ({ JavBrowserSettings: () => null }));

notifyManager.setScheduler(notify => notify());
afterEach(() => queryClient.clear());

const state = (patch: Partial<DownloadSettingsState> = {}): DownloadSettingsState => ({
  available: true,
  config: { wait_hours: 168 },
  local_roots: [],
  qbittorrent: { address: '', save_path: '', media_root: '', username: '', password_set: false },
  providers: [{ key: 'qbittorrent', label: 'qBittorrent' }],
  max_wait_hours: 1440,
  ...patch,
});

const field = (host: HTMLElement, label: string) =>
  [...host.querySelectorAll('label')].find((node) => node.textContent?.trim() === label)
    ?.closest('[data-input-size]')?.querySelector('input') ?? null;

it('读取本机配置只预填当前下载器，改填远端地址后移除本机建议', async () => {
  const fetcher = vi.fn(async (url: string) => {
    let body;
    if (url.endsWith('/qbittorrent/detect')) {
      body = { found: true, address: 'http://127.0.0.1:8080', username: 'local-user',
        save_path: '/media/downloads', rpc_enabled: false };
    } else if (url.endsWith('/profile')) {
      body = { found: false };
    } else {
      throw new Error(url);
    }
    return { ok: true, status: 200, json: async () => body };
  });
  vi.stubGlobal('fetch', fetcher);
  const host = await mount(<DownloadSettings initial={state({ local_client_detection: true })} receipt={vi.fn()} />);
  await settle();
  const address = field(host, 'qBittorrent 地址');
  expect(address?.value).toBe('http://127.0.0.1:8080');
  expect(field(host, 'qBittorrent 用户名')?.value).toBe('local-user');
  expect(host.textContent).toContain('请先在客户端开启远程控制');
  await type(address, 'http://192.0.2.10:8080');
  expect(field(host, 'qBittorrent 用户名')?.value).toBe('');
  expect(fetcher.mock.calls.map(call => call[0])).toEqual(['/api/configuration/downloads/local/qbittorrent/detect']);
});

it('五种下载版本默认显示为馆藏徽章，保存顺序后可以恢复默认排序', async () => {
  const order = ['chinese-subtitles', 'uncensored', 'uncensored-crack', 'uncensored-leak', 'censored'];
  const fetcher = fetchMock(200, state({ config: { ...state().config, edition_preferences: order } }));
  vi.stubGlobal('fetch', fetcher);
  const host = await mount(<DownloadSettings initial={state()} receipt={vi.fn()} />);
  const versions = host.querySelector('[aria-label="优先下载的版本"]')!;
  expect([...versions.querySelectorAll('.javedition')].map((badge) => badge.textContent))
    .toEqual(['中字', '无码', '无码流出', '无码破解', '有码']);
  expect(versions.querySelector('.javedition.cracked')?.textContent).toBe('无码破解');
  await click(versions.querySelector('button[aria-label="上移 无码破解"]'));
  await submit(section(host, '下载偏好'));
  await settle();
  expect(sentBody(fetcher).edition_preferences).toEqual(order);
  await click(buttonNamed('恢复默认排序', versions));
  await submit(section(host, '下载偏好'));
  await settle();
  expect(sentBody(fetcher, 1).edition_preferences).toEqual([]);
});

it('等待上限是整数框：保存时带上框里正在写的数，越界时标错不提交', async () => {
  const fetcher = fetchMock(200, state());
  vi.stubGlobal('fetch', fetcher);
  const host = await mount(<DownloadSettings initial={state()} receipt={vi.fn()} />);
  const hours = host.querySelector<HTMLInputElement>('[data-settings-field="hours"] input')!;
  expect(hours.value).toBe('168');
  await type(hours, '2000');
  await submit(section(host, '下载偏好'));
  await settle();
  expect(fetcher).not.toHaveBeenCalled();
  expect(hours.getAttribute('aria-invalid')).toBe('true');
  await type(hours, '24');
  await submit(section(host, '下载偏好'));
  await settle();
  expect(sentBody(fetcher)).toEqual({ wait_hours: 24, edition_preferences: [] });
});

it('本机下载器可选目录，改用远端下载器后保留路径并允许手填', async () => {
  const fetcher = fetchMock(200, { path: 'C:\\selected' });
  vi.stubGlobal('fetch', fetcher);
  const initial = state({ qbittorrent: {
    address: '127.0.0.1:8080', save_path: 'C:\\downloads', media_root: '', username: '', password_set: false,
  } });
  const host = await mount(<DownloadSettings initial={initial} receipt={vi.fn()} />);
  const card = section(host, '本地下载')!;
  const picker = () => card.querySelector<HTMLButtonElement>('button[aria-label="选择文件夹"]');
  await click(picker());
  expect(fetcher.mock.calls.map(call => call[0])).toEqual(['/api/pick-folder']);
  expect(sentBody(fetcher)).toMatchObject({ initial: 'C:\\downloads' });
  expect(field(host, '下载器保存目录')?.value).toBe('C:\\selected');
  await type(field(host, 'qBittorrent 地址'), 'http://192.0.2.10:8080');
  expect(picker()).toBeNull();
  await type(field(host, '下载器保存目录'), '/srv/downloads');
  expect(field(host, '下载器保存目录')?.value).toBe('/srv/downloads');
});

it('本地下载卡显示 qB 检查结果，密码不回显', async () => {
  const fetcher = fetchMock(200, {
    ok: true, address: 'http://192.0.2.10:8085', version: 'v4.6.4', webapi_version: '2.9.3',
    save_path: '/vol1/media/Peach', media_root: 'R:\\media', problems: [],
  });
  vi.stubGlobal('fetch', fetcher);
  const host = await mount(<DownloadSettings initial={state({
    local_roots: [{ root: 'R:\\media', label: '本地库' }],
    qbittorrent: {
      address: 'http://192.0.2.10:8085', save_path: '/vol1/media/Peach',
      media_root: 'R:\\media', username: 'admin', password_set: true,
    },
  })} receipt={vi.fn()} />);
  expect(field(host, 'qBittorrent 地址')?.value).toBe('http://192.0.2.10:8085');
  expect(field(host, 'qBittorrent 密码')?.placeholder).toBe('已保存，留空不改');
  const card = section(host, '本地下载')!;
  await click(buttonNamed('检查连接', card));
  await settle();
  expect(fetcher.mock.calls[0]?.[0]).toBe('/api/configuration/downloads/qbittorrent/check');
  expect(host.textContent).toContain('v4.6.4');
  expect(host.textContent).toContain('2.9.3');
  expect(host.textContent).toContain('本地库 · R:\\media');
});

it('只读端整块不可操作，并说明原因', async () => {
  const host = await mount(<DownloadSettings initial={state({ available: false })} receipt={vi.fn()} />);
  expect(buttonNamed('保存配置', host)?.disabled).toBe(true);
  expect(host.textContent).toContain('下载只在允许修改数据库的设备上可用');
});
