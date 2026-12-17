/** 在下载渠道设置里验证磁力派发范围，不接触外部服务。 */
import { QueryClientProvider, notifyManager } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';
import { PtDownloaders } from '../../src/react/pt/settings';
import { queryClient } from '../../src/react/query';
import { buttonNamed, choose, click, mount, settle } from './render';

notifyManager.setScheduler(notify => notify());
afterEach(() => queryClient.clear());

const target = { library_id: 'L1', downloader_id: 'D1', mapping_id: 'M1', entry: 'web', provider: 'qbittorrent' };
const scope = { ...target, owner: 'frozen', revision: 2, generation: 1, cutover_at: '2026-12-17T00:00:00Z',
  snapshot: { legacy_ids: [15, 16], unresolved_ids: [] as number[], intent_ids: ['I1'], unresolved_intent_ids: [] as string[] } };

/** 动态记录服务器修订变化，每次刷新读取服务器已接受的版本。 */
async function open(items: typeof scope[] = [], configurable = true, channels = [{ provider: 'qbittorrent', library_id: 'L1' }]) {
  const requests: string[] = [];
  const writes: (typeof target & { owner: string; expected_revision: number })[] = [];
  const status = { configurable, writable: true, libraries: [{ id: 'L1', label: '电影' }],
    downloaders: [{ id: 'D1', driver: 'qbittorrent', label: '家用实例', generation: 1, enabled: true,
      mappings: [{ id: 'M1', library_id: 'L1', label: '电影目录' }] },
    { id: 'D2', driver: 'transmission', label: '其他库实例', generation: 1, enabled: true,
      mappings: [{ id: 'M2', library_id: 'L2', label: '其他库目录' }] }] };
  vi.stubGlobal('fetch', (url: string, init: RequestInit) => {
    const path = url.replace(/^\/api\/v1\//, '');
    requests.push(path);
    if (path === 'dispatch/switch' && init.body) {
      const body = JSON.parse(String(init.body));
      writes.push(body);
      items = [{ ...scope, ...body, revision: body.expected_revision + 1 }];
      return Promise.resolve(Response.json(items[0]));
    }
    const response = path === 'status' ? status : { items: path === 'dispatch/bindings' ? items : [], channels };
    return Promise.resolve(Response.json(response));
  });
  const host = await mount(<QueryClientProvider client={queryClient}><PtDownloaders /></QueryClientProvider>);
  await settle();
  const button = (name: string) => buttonNamed(name, host);
  const press = async (name: string) => { await click(button(name)); await settle() };
  return { host, requests, writes, press, button };
}

it('普通写入权限不能获取或更改磁力派发快照', async () => {
  const { requests, button } = await open([], false);
  expect(requests).not.toContain('dispatch/bindings');
  expect(button('磁力入口归属')).toBeNull();
});

it('首次只能冻结同库映射，展示清点编号，核对后才可切换或回退', async () => {
  const { host, writes, press, button } = await open();
  await press('磁力入口归属');
  expect(host.textContent).not.toContain('其他库实例');
  expect(button('切换到统一派发')).toBeNull();
  await press('冻结并核对');
  expect(writes).toHaveLength(0);
  await press('确认冻结');
  expect(writes[0]).toEqual({ ...target, expected_revision: 0, owner: 'frozen' });
  expect(host.textContent).toContain('15, 16');
  expect(host.textContent).toContain('I1');
  await press('切换到统一派发');
  expect(writes).toHaveLength(1);
  await press('确认切换');
  expect(writes[1]).toEqual({ ...target, expected_revision: 1, owner: 'v1' });
  expect(button('回退到原派发')).toBeNull();
  await press('冻结并核对');
  await press('确认冻结');
  await press('回退到原派发');
  await press('确认回退');
  expect(writes[3]).toEqual({ ...target, expected_revision: 3, owner: 'legacy' });
});

it('存在未决任务禁止更改归属，切换浏览器入口不复用网页修订', async () => {
  const { host, writes, press, button } = await open([{ ...scope, snapshot: { ...scope.snapshot, unresolved_ids: [15] } }]);
  await press('磁力入口归属');
  expect(host.textContent).toContain('尚有未决任务');
  expect(button('切换到统一派发')).toBeNull();
  expect(button('回退到原派发')).toBeNull();
  await choose(host.querySelector('[aria-haspopup=listbox][aria-label*=磁力来源]'), '浏览器脚本');
  await press('冻结并核对');
  await press('确认冻结');
  expect(writes[0]).toEqual({ ...target, entry: 'browser', expected_revision: 0, owner: 'frozen' });
});

it('实例代次或映射过期必须重新冻结', async () => {
  const { press, button } = await open([{ ...scope, generation: 0, mapping_id: 'old' }]);
  await press('磁力入口归属');
  expect(button('切换到统一派发')).toBeNull();
  expect(button('回退到原派发')).toBeNull();
  expect(button('冻结并核对')).not.toBeNull();
});

it('未决意图同样阻止切换，手动刷新冻结快照时沿用当前版本', async () => {
  const { host, press, button, writes } = await open([{ ...scope, snapshot: { ...scope.snapshot, unresolved_intent_ids: ['I77'] } }]);
  await press('磁力入口归属');
  expect(host.textContent).toContain('I77');
  expect(button('切换到统一派发')).toBeNull();
  await press('重新核对');
  await press('确认冻结');
  expect(writes[0]).toEqual({ ...target, owner: 'frozen', expected_revision: 2 });
});

it('旧渠道已有其他绑定时禁止跨实例重绑，明确告知冲突', async () => {
  const { host, button, press } = await open([{ ...scope, downloader_id: 'D9' }]);
  await press('磁力入口归属');
  expect(host.textContent).toContain('此入口已绑定其他实例');
  expect(button('冻结并核对')).toBeNull();
  expect(button('切换到统一派发')).toBeNull();
});

it('冻结范围列出新增编号，用户核对期间修订变化必须重新确认', async () => {
  const initial = { ...scope, snapshot: { ...scope.snapshot, added_legacy_ids: [16], added_intent_ids: ['I1'] } };
  const { host, press, button, writes } = await open([initial]);
  await press('磁力入口归属');
  expect(host.textContent).toContain('新增原任务 · 16');
  expect(host.textContent).toContain('新增意图 · I1');
  await press('切换到统一派发');
  expect(button('确认切换')).not.toBeNull();
  queryClient.setQueryData(['pt', 'dispatch/bindings'], { items: [{ ...initial, revision: 3 }], channels: [{ provider: 'qbittorrent', library_id: 'L1' }] });
  await settle();
  expect(button('确认切换')).toBeNull();
  expect(writes).toHaveLength(0);
});


it('未配置旧本地渠道时不显示其他库的可写目标', async () => {
  const { host, press, button } = await open([], true, [{ provider: 'qbittorrent', library_id: 'L2' }]);
  await press('磁力入口归属');
  expect(host.textContent).not.toContain('家用实例');
  expect(host.textContent).toContain('请先配置');
  expect(button('冻结并核对')).toBeNull();
});
