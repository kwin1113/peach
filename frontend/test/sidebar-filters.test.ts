import { expect, it } from 'vitest';
import { normalizeSidebarFilterPreferences } from '../src/sidebar-filters';

it('旧偏好恢复仅保留馆藏筛选与顺序，不恢复已移除的动态入口', () => {
  expect(normalizeSidebarFilterPreferences({
    catalog: ['region', 'followingTags', 'duration'], follow: ['storage', 'duration'],
  })).toEqual({ catalog: ['region', 'duration'] });
});
