import { describe, expect, it, vi } from 'vitest';
import { pendingRecommendations, searchRecommendations } from '../../src/react/search/recommendations';

describe('搜索图片推荐', () => {
  it('作品保留各自详情地址，已停用的作者、帖子、图片不再展示', async () => {
    const request = vi.fn(async (_url: string) => ({
      items: { items: [{ id: 11, name: '本地作品' }] },
      jav: { items: [{ id: 12, asset_id: 12, code: 'ABW-101', performer_refs: [
        { id: 15, name: '女优', has_image: true }, { id: 16, name: '共演者', has_image: true },
      ] }] },
      feeds: { items: [{ id: 12, code: 'ABW-102', cover_url: '/release-cover' }] },
      latest: { 15: { id: 30, code: 'ABW-099', release_date: '2025-02-01' } },
      words: ['ABW-101', '女优'],
    }));
    const { groups, words } = await searchRecommendations(request);
    expect(request.mock.calls).toEqual([['/api/search/recommendations']]);
    expect(words).toEqual(['ABW-101', '女优']);
    const entry = (kind: string) => groups.find(group => group.kind === kind)!.items[0]!;
    expect(entry('asset').id).toBe(11);
    expect(entry('jav').href).toBe('/assets/12');
    expect(entry('jav').identity).toMatchObject({
      is_jav: true, performers: ['女优', '共演者'],
      performer_entities: [{ id: 15, name: '女优' }, { id: 16, name: '共演者' }],
    });
    expect(entry('release').href).toBe('/works/ABW-102');
    expect(entry('release').card?.sourceWork).toBe(true);
    expect(groups.some(group => ['post', 'author', 'photo'].includes(group.kind))).toBe(false);
    expect(entry('performer').entity_id).toBe(15);
    expect(entry('performer').subtitle).toBe('最新作 ABW-099 · 2025-02-01');
    // 每组带着整池，「换一批」在池里翻页。
    expect(groups.find(group => group.kind === 'jav')).toMatchObject({ offset: 0, size: 5 });
    expect(groups.map(group => group.kind)).toEqual(pendingRecommendations().map(group => group.kind));
  });

  it('服务端某一份没取到只缺那一组，忽略历史创作者数据', async () => {
    const { groups } = await searchRecommendations(async () => ({
      items: { items: [{ id: 11, name: '本地作品' }] }, jav: null, follow: null, feeds: null,
      authors: { items: [{ k: '作者', key: 'name:作者' }] }, latest: {}, words: [],
    }));
    expect(groups.find(group => group.kind === 'asset')!.items).toHaveLength(1);
    expect(groups.find(group => group.kind === 'jav')!.items).toEqual([]);
    expect(groups.find(group => group.kind === 'performer')!.action).toBe('订阅新作');
    expect(groups.some(group => group.pending)).toBe(false);
  });
});
