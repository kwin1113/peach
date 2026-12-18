/* 来源可达性在 React 页面一侧的用法。数据管理页要知道本次扫描可使用哪些本地目录。
 *
 * 地址、查询键与取数函数和壳共用，声明在 `src/query/media-sources.ts`，按 `@peach/query` 引用，
 * 主包里的实例只有一份。服务端定期探测；页面进入时读取最新快照。 */
import { fetchMediaSources, MEDIA_SOURCES_KEY, type MediaSourcesData, type MediaSourceStatus } from '@peach/query';

import { queryClient } from './query';
import { SCANNABLE_LOCATIONS } from '../core/media-sources';

export { fetchMediaSources, MEDIA_SOURCES_KEY } from '@peach/query';
export type { MediaSourcesData, MediaSourceStatus } from '@peach/query';

export async function prefetchMediaSources(signal: AbortSignal): Promise<void> {
  await queryClient.fetchQuery({ queryKey: MEDIA_SOURCES_KEY, queryFn: () => fetchMediaSources(signal) });
}

/** 挂载存储来源。`online` 这类在线来源不落盘，不参与扫描与对账。 */
export { SCANNABLE_LOCATIONS } from '../core/media-sources';

export const scannableSources = (data: MediaSourcesData | undefined): MediaSourceStatus[] =>
  (data?.sources ?? []).filter((source) => SCANNABLE_LOCATIONS.includes(source.location));
