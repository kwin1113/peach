import { CLEANUP_HASH_REDIRECTS } from '../cleanup-routes';

/** 产品地址规范化，API 与媒体端点使用自己的契约。 */
export function canonicalPath(path: string): string {
  const url = new URL(path, 'https://peach.invalid');
  const details: [RegExp, string][] = [[/^\/item\/(\d+)$/, '/assets/'],
    [/^\/jav\/movie\/([A-Za-z0-9_-]{2,64})$/, '/works/']];
  for (const [pattern, prefix] of details) {
    const match = pattern.exec(url.pathname);
    if (match) { url.pathname = prefix + (prefix === '/works/' ? match[1]!.toUpperCase() : match[1]); break }
  }
  const queue = /^\/(mix|parts|editions|playlists)\/(\d+)\/(\d+)$/.exec(url.pathname);
  if (queue) {
    url.pathname = `/assets/${queue[3]}`;
    url.searchParams.set(queue[1] === 'playlists' ? 'playlist' : queue[1]!, queue[2]!);
  }
  const pages: Record<string, string> = { '/activity': '/tasks', '/scraping': '/sources',
    '/follow-manage': '/subscriptions', '/configuration': '/settings/library', '/diagnostics': '/settings/diagnostics' };
  url.pathname = pages[url.pathname] || url.pathname;
  // 老通知和书签可能携带核对筛选与编辑参数。纯下载锚点打开主队列。
  if (url.pathname === '/tasks' && (url.hash === '#downloads' || url.searchParams.has('downloads'))) {
    url.pathname = '/downloads';
    if (!url.searchParams.has('downloads')) url.hash = '';
  }
  // 动态和在线词表已下线，旧书签不能继续请求旧接口或带入旧筛选。
  if (/^\/(follow|posts)(?:\/|$)/.test(url.pathname)
      || (url.pathname === '/subscriptions' && url.searchParams.get('tab') === 'tags')) return '/subscriptions';
  if (url.pathname === '/creators') return '/performers';
  if (['/performers', '/tags'].includes(url.pathname) && url.searchParams.get('scope') === 'online') return url.pathname;
  const cleanup = url.pathname === '/data-cleanup' ? CLEANUP_HASH_REDIRECTS[url.hash] : undefined;
  if (cleanup) {
    url.pathname = cleanup;
    url.hash = '';
  }
  return url.pathname + url.search + url.hash;
}
