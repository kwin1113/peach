import { describe, expect, it, vi } from 'vitest';
import { boardPageSkeleton, detailSkeletonBody } from '../src/board-skeleton';
import { wireBoardSegments } from '../src/board-controls';
import { catalogView, setCatalogView } from '../src/react/catalog-grid/catalog-view';
import { rememberFeedSourceCount } from '../src/react/follow-manage/feed-source-layout';

vi.mock('@peach/legacy/core', async importOriginal => ({
  ...await importOriginal<object>(),
  icon: (name: string) => `<svg aria-hidden="true" data-icon="${name}"></svg>`,
}));

describe('Board 页面骨架', () => {
  it('下载页加载时就显示队列标题与筛选，不借用后台任务分组', () => {
    const html = boardPageSkeleton('/downloads');
    expect(html).toContain('下载队列');
    expect(html).toContain('排队中');
    expect(html).not.toContain('最近完成');
  });
  it.each([
    ['subscriptions', '来源与订阅'], ['downloads', '下载渠道'], ['network', '网络与访问'], ['maintenance', '应用与维护'],
  ])('配置深链 %s 使用对应分区', (key, label) => {
    const root = document.createElement('div');
    root.innerHTML = boardPageSkeleton(`/settings/${key}`);
    expect(root.querySelector('.ui-board-local-nav [aria-selected="true"]')?.textContent).toBe(label);
    expect(root.querySelector('[aria-label="媒体库与目录"]')).toBeNull();
  });
  it.each(['/stats', '/taste', '/subscriptions', '/settings/library', '/settings/diagnostics', '/tasks', '/downloads', '/duplicates', '/quality-goals', '/playlists', '/settings/maintenance/repairs'])('为 %s 提供单一等待语义', path => {
    const root = document.createElement('div');
    root.innerHTML = boardPageSkeleton(path);
    expect(root.querySelectorAll('[role="status"]')).toHaveLength(1);
    expect(root.querySelector('[aria-hidden="true"]')).not.toBeNull();
    expect(root.querySelector('[aria-hidden="true"][inert]')).not.toBeNull();
    for (const control of root.querySelectorAll('button, input, a, summary')) {
      expect(control.closest('[inert]')).not.toBeNull();
    }
  });
  it('JAV 新作分区在列表模式下画新作自己的表格骨架，下排有卡片／列表开关、没有文件夹开关', () => {
    const before = location.pathname + location.search;
    history.replaceState(null, '', '/jav?tab=releases');
    const view = catalogView();
    setCatalogView('list');
    const root = document.createElement('div');
    root.innerHTML = boardPageSkeleton('/jav');
    setCatalogView(view);
    history.replaceState(null, '', before);
    expect([...root.querySelectorAll('[data-catalog-table] th')].map(node => node.textContent).filter(Boolean))
      .toEqual(['作品', '艺人', '厂牌', '标签', '发行时间', '时长', '来源评分', '操作']);
    expect(root.querySelector('[data-skeleton="jav-discover"]')).toBeNull();
    expect(root.querySelector('[aria-label="馆藏显示方式"] [aria-checked="true"]')?.getAttribute('aria-label')).toBe('列表');
    expect(root.querySelector('[data-folder-mode-toggle]')).toBeNull();
  });
  it('JAV 新作分区骨架只画正文：两排头像占位与新作自己的排序键，标题和页签留给常驻页头', () => {
    const before = location.pathname + location.search;
    history.replaceState(null, '', '/jav?tab=releases&sort=duration&dir=asc');
    const root = document.createElement('div');
    root.innerHTML = boardPageSkeleton('/jav');
    history.replaceState(null, '', before);
    expect(root.querySelector('h2[data-page-title]')).toBeNull();
    expect(root.querySelector('[data-index-search]')).toBeNull();
    expect(root.querySelector('form')).toBeNull();
    expect(root.querySelectorAll('[data-catalog-tier] [data-catalog-placeholder]').length).toBeGreaterThan(0);
    expect(root.querySelector('[data-entity-tag="external"]')).toBeNull();
    expect([...root.querySelectorAll('[data-entity-sort]')].map(node => node.textContent)).toEqual(['发行时间', '来源评分', '时长', '番号', '口味']);
    expect(root.querySelector('[data-entity-sort][data-sort-current="true"]')?.getAttribute('data-entity-sort')).toBe('duration');
    expect(root.querySelector('[data-entity-batch]')?.getAttribute('aria-label')).toBe('换一批');
  });
  it('统计预留四张指标卡，未知页面交给自身骨架', () => {
    const root = document.createElement('div');
    root.innerHTML = boardPageSkeleton('/stats');
    expect(root.querySelectorAll('[data-stats-metrics] > section')).toHaveLength(4);
    expect(boardPageSkeleton('/assets/5')).toBe('');
  });
  it.each([
    ['/stats', '[data-stats-chart]', 2],
    ['/tasks', '.activitysection', 2],
    ['/duplicates', '[data-duplicate-group] .duplicate-row', 4],
    ['/quality-goals', '.peach-react [data-quality-goals] [data-media-grid] > [data-jav-skeleton-card]', 6],
    ['/subscriptions', '.peach-react [data-section-items]', 1],
    ['/settings/library', '.peach-react .ui-configpage section[aria-label="媒体库与目录"]', 1],
    ['/playlists', '.ui-playlistcards > .playlistcard', 6],
  ] as const)('%s 复用最终内容容器', (path, selector, count) => {
    const root = document.createElement('div');
    root.innerHTML = boardPageSkeleton(path);
    expect(root.querySelectorAll(selector)).toHaveLength(count);
    expect(root.querySelector('.skeleton-cards')).toBeNull();
  });
  it('详情保留媒体区和资料侧栏，不创建播放器', () => {
    const root = document.createElement('div');
    root.innerHTML = detailSkeletonBody();
    expect(root.querySelector('[data-stage-grid] > [data-stage-media]')).not.toBeNull();
    expect(root.querySelector('[data-stage-grid] > [data-stage-side] > [data-stage-side-content]')).not.toBeNull();
    expect(root.querySelectorAll('video, audio, iframe')).toHaveLength(0);
  });
  const follow = (options: Parameters<typeof boardPageSkeleton>[1] = {}) => {
    const root = document.createElement('div');
    root.innerHTML = boardPageSkeleton('/subscriptions', options);
    return root;
  };
  it('有 JAV 订阅源时只画订阅表，不再预留创作者面板', () => {
    try {
      rememberFeedSourceCount(3);
      const feeds = follow().querySelector('[data-feed-sources-skeleton]')!;
      expect(feeds.querySelector('h3')?.textContent).toBe('JAV 订阅源');
      expect(feeds.querySelectorAll('tbody tr')).toHaveLength(3);
      expect(feeds.nextElementSibling).toBeNull();
      expect(follow({ followTab: 'add' }).querySelector('[data-feed-sources-skeleton]')).toBeNull();
      rememberFeedSourceCount(0);
      expect(follow().querySelector('[data-feed-sources-skeleton]')).toBeNull();
    } finally { localStorage.removeItem('peach.follow.feed-source-count.v1'); }
  });
  it('订阅骨架的分类使用 Pills，选中订阅列表', () => {
    const root = follow();
    wireBoardSegments(root);
    expect(root.querySelector('.board-segment-thumb')).toBeNull();
    expect(root.querySelector('[data-section-items] [aria-selected=true]')?.textContent).toBe('订阅列表');
    const track = root.querySelector('[data-section-items]')!;
    expect([...track.children].map((span) => span.textContent)).toEqual(['订阅列表', '添加订阅']);
  });
  it('订阅骨架选中地址栏 `?tab=` 那一枚页签，列表以外的页签不画订阅列表的工具行', () => {
    const add = follow({ followTab: 'add' });
    expect(add.querySelector('[data-section-items] [aria-selected=true]')?.textContent).toBe('添加订阅');
    expect(add.querySelector('.ui-follow-skeleton-toolbar')).toBeNull();
    expect(add.querySelector('.ui-follow-skeleton-surface')).not.toBeNull();
    expect(follow({ followTab: 'tags' }).querySelector('[data-section-items] [aria-selected=true]')?.textContent).toBe('订阅列表');
    expect(follow({ followTab: 'feeds' }).querySelector('[data-section-items] [aria-selected=true]')?.textContent).toBe('订阅列表');
    expect(follow({ followTab: 'wants' }).querySelector('[data-section-items] [aria-selected=true]')?.textContent).toBe('订阅列表');
    expect(follow({ followTab: 'nope' }).querySelector('[data-section-items] [aria-selected=true]')?.textContent).toBe('订阅列表');
  });
  it('口味骨架画在 React 岛里，按浏览器记录那一页排', () => {
    const root = document.createElement('div');
    root.innerHTML = boardPageSkeleton('/taste');
    expect(root.querySelector('.peach-react')).not.toBeNull();
    const [evidence, dimensions] = [...root.querySelectorAll('[data-taste-segments]')];
    expect([...evidence!.children].map((segment) => segment.textContent)).toEqual(['Peach 观看与评价', '浏览器记录']);
    expect(evidence!.querySelector('[data-selected]')?.textContent).toBe('浏览器记录');
    expect([...dimensions!.children].map((segment) => segment.textContent)).toEqual(['标签', '创作者', '女优', '常访问网站', '浏览线索']);
    expect([...root.querySelectorAll('[data-taste-metrics] > section > div:nth-child(2) > p:first-child')].map((label) => label.textContent))
      .toEqual(['浏览记录', '口味维度', '浏览线索', '浏览器书签']);
    expect(root.querySelector('[data-taste-portrait]')?.textContent).toContain('浏览器画像');
    expect([...root.querySelectorAll('h3')].map((h3) => h3.textContent))
      .toEqual(['浏览活跃时间', '每日活跃', '创作者线索来源']);
  });
});
