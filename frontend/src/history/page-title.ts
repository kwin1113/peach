import { t } from '../i18n';
import { PORTRAIT, orientParam } from '../core/stored-values';

/** 首页的竖屏栏：地址参数 `orient` 是 `portrait`（旧书签里的旧值也认）。 */
export const portraitColumn = (query: URLSearchParams) => orientParam(query.get('orient')) === PORTRAIT;

/** 首页那几栏（全部、JAV、竖屏都在 `/` 上）与搜索结果的标签页名称；不在 `/` 上是空串。 */
export function homeRouteLabel(pathname: string, search: string): string {
  if (pathname !== '/') return '';
  const query = new URLSearchParams(search);
  const term = (query.get('q') || '').trim();
  if (term) return t('navigation:pageTitle.search', { term });
  return query.get('jav') === '1' ? t('navigation:sidebar.jav') : portraitColumn(query) ? t('navigation:pageTitle.portrait') : '';
}

/** 媒体详情的标签页身份；仅使用当前地址对应的已呈现条目。 */
export function mediaRouteLabel(pathname: string, item: {
  id: number; display_code?: string | null; code?: string | null; name?: string | null;
} | null): string {
  const work = /^\/works\/([A-Za-z0-9_-]{2,64})$/.exec(pathname);
  if (work) return work[1]!.toUpperCase();
  if (!item || pathname !== `/assets/${item.id}`) return '';
  return [item.display_code, item.code, item.name].map(value => String(value || '').trim()).find(Boolean) || '';
}
