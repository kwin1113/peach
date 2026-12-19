import { expect, it } from 'vitest';

it('从旧下载书签冷启动时直接进入队列且不增加历史条目', async () => {
  const previous = window.history.length;
  window.history.replaceState({ usr: { source: 'bookmark' } }, '', '/tasks#downloads');
  const { peachHistory } = await import('../../src/history');
  expect(peachHistory.navigation.location.pathname).toBe('/downloads');
  expect(location.hash).toBe('');
  expect(peachHistory.navigation.location.state).toEqual({ source: 'bookmark' });
  expect(window.history.length).toBe(previous);
});
