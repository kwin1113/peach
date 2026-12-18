import { afterEach, describe, expect, it } from 'vitest';
import {
  configurationContentSkeleton, rememberShape, SHAPE_KEY,
} from '../../src/configuration-skeleton';
import { downloadsShape, maintenanceShape, networkShape } from '../../src/react/settings/configuration-shape';
import type { ConfigurationData } from '../../src/react/bundle';

const draw = (section: string) => {
  const root = document.createElement('div');
  root.innerHTML = configurationContentSkeleton(section);
  return root;
};
const sections = (root: ParentNode) => [...root.querySelectorAll('section[aria-label]')]
  .filter(node => !node.parentElement?.closest('section[aria-label]')).map(node => node.getAttribute('aria-label'));
const card = (root: ParentNode, name: string) => root.querySelector(`section[aria-label="${name}"]`)!;

afterEach(() => localStorage.clear());

it('AI 接入加载时四张服务卡各有一个文字标题和可访问名称', () => {
  const root = draw('AI 接入');
  const names = ['Claude', 'OpenAI', 'DeepSeek', 'OpenCode'];
  expect(sections(root)).toEqual([...names, '任务与提示词', 'AI 用量']);
  for (const name of names) {
    expect(card(root, name).firstElementChild?.textContent).toBe(name);
  }
});

it('订阅设置加载时仅显示通用站点入口和 JAV 调度，移除创作者凭据表单', () => {
  const root = draw('来源与订阅');
  expect(root.textContent).toContain('采集来源与登录状态');
  expect(root.textContent).toContain('订阅源拉取');
  expect(root.textContent).not.toMatch(/来源凭据|首次采集范围|FANBOX/);
});

describe('随配置变化的分区按上次记录的结构画', () => {
  it('资源搜索：没有记录时没有索引器行，有记录时按条数与展开态', () => {
    const empty = card(draw('来源与订阅'), '资源搜索');
    expect(empty.querySelectorAll('.border-t.pt-2')).toHaveLength(0);
    expect([...empty.querySelectorAll('button')].map(key => [key.textContent, key.disabled])).toEqual([['添加索引器', true], ['保存配置', true]]);
    rememberShape('indexers', { open: [true, false, false] });
    const recorded = card(draw('来源与订阅'), '资源搜索');
    expect(recorded.querySelectorAll('.border-t.pt-2')).toHaveLength(3);
    expect([...recorded.querySelectorAll('span.text-body-medium')].map(node => node.textContent)).toEqual(['名称', 'Torznab 地址', 'API key']);
  });

  it('媒体库：没有记录时一个媒体库一个文件夹，有记录时照每个媒体库的文件夹数', () => {
    const first = card(draw('媒体库与入库'), '媒体库与目录');
    expect(first.querySelectorAll('[data-library-block]')).toHaveLength(1);
    expect(first.querySelectorAll('[data-folder-row]')).toHaveLength(1);
    rememberShape('media', { folders: [3, 1] });
    const root = draw('媒体库与入库');
    expect([...card(root, '媒体库与目录').querySelectorAll('[data-library-block]')].map(block => block.querySelectorAll('[data-folder-row]').length)).toEqual([3, 1]);
    expect(sections(root)).toEqual(['媒体库与目录', '自动发现新文件', '番号识别规则', '视频预览', '视频播放']);
  });

  it('下载渠道按本地下载器配置绘制，不受旧版缓存影响', () => {
    expect(sections(draw('下载渠道'))).toEqual(['浏览器添加 JAV']);
    rememberShape('downloads', { localDownload: true });
    const root = draw('下载渠道');
    expect(sections(root)).toEqual(['本地下载', '下载偏好', '浏览器添加 JAV']);
  });

  it('坏记录按没有记录处理', () => {
    localStorage.setItem(SHAPE_KEY, JSON.stringify({ media: { folders: 'x' }, indexers: { open: 3 }, downloads: null }));
    const root = draw('媒体库与入库');
    expect(card(root, '媒体库与目录').querySelectorAll('[data-folder-row]')).toHaveLength(1);
    expect(sections(draw('下载渠道'))).toEqual(['浏览器添加 JAV']);
    expect(card(draw('来源与订阅'), '资源搜索').querySelectorAll('.border-t.pt-2')).toHaveLength(0);
  });

  it('骨架里没有按像素记下的正文高度', () => {
    rememberShape('indexers', { open: [false] });
    for (const name of ['媒体库与入库', '来源与订阅', '下载渠道', '网络与访问', '应用与维护']) {
      expect(configurationContentSkeleton(name)).not.toMatch(/--skeleton-h|--remembered-h/);
    }
    expect(Object.keys(localStorage)).toEqual([SHAPE_KEY]);
  });
});

describe('整页配置记下的结构', () => {
  const data = {
    editable: true, port_editable: false, notice: '', revision: '', media_dirs: [], library_count: 1, port: 8900,
    facts: [{ term: '版本', value: '1' }, { term: 'FFmpeg', value: '未找到' }],
    access: { mode: 'password', revision: 'r' },
    tunnel: { enabled: false, state: 'stopped', url: '', error: '', available: true, mode: 'named', hostname: '', token_set: false, named_available: true },
    peach_proxy: { mode: 'proxy', proxy_saved: true, needs_selection: false },
    downloads: { qbittorrent: { address: '' } },
  } as unknown as ConfigurationData;

  it('从配置算出几块、哪种表单，不含任何值', () => {
    expect(downloadsShape(data)).toEqual({ localDownload: true, localFolderPicker: false });
    expect(networkShape(data)).toEqual({ port: false, addresses: 0, networkEditable: false, lan: false,
      proxyAddress: true, access: 'password', tunnelNamed: true, tunnelNamedMode: true, tunnelNote: false, apiToken: false });
    expect(maintenanceShape(data)).toMatchObject({ facts: ['版本', 'FFmpeg'], reporting: false, uninstall: false, storageRows: 0 });
  });

  it('网络与访问按记录画访问密码的表单；没有记录时按服务端默认的系统口令', () => {
    const fresh = card(draw('网络与访问'), '访问密码');
    expect([...fresh.querySelectorAll('span.text-body-medium')].map(node => node.textContent)).toEqual(['设置访问密码 *', '确认访问密码 *']);
    rememberShape('network', networkShape(data));
    const root = draw('网络与访问');
    expect(sections(root)).toEqual(['访问密码', '已登录的设备', 'Cloudflare 公网入口', 'Peach 代理']);
    expect([...card(root, '访问密码').querySelectorAll('span.text-body-medium')].map(node => node.textContent))
      .toEqual(['当前访问密码 *', '新访问密码 *', '确认访问密码 *']);
  });
});
