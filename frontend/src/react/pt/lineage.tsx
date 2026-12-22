/** 原地入库的文件归下载器所有。详情卡只调独立的可见性接口。 */
import { Button } from '@/components/base/buttons/button';
import { V1ApiError } from '../../api/v1';
import type { DownloadState, SeedingState, OrganizationState, MetadataState } from '../../api/v1-types';
import { CATALOG_VISIBILITY_QUERIES } from '../catalog-grid/catalog-queries';
import { replaceCatalogItem } from '../catalog-grid/catalog-grid';
import type { MediaItem } from '../catalog-grid/types';
import { queryClient } from '../query';
import { type Status, block, date, fields, label, note, Problem, pt, row, useAction, useRead, write } from './shared';

export interface Snapshot {
  download_state: DownloadState; seeding_state: SeedingState; organization_state: OrganizationState;
  trackers: { site_id?: string; state: string; observed_at?: string }[];
  metadata_state: MetadataState; observed_at?: string; stale: boolean; syncing?: boolean; playable: boolean; hidden: boolean;
}
interface Lineage extends Snapshot {
  source: { label: string } | null; client_task_id: string; downloader_id: string;
  paths: { source_root: string; source_rel_path: string; source_abs_path?: string;
    library_root?: string; library_rel_path?: string; library_abs_path?: string; created_here: boolean }[];
}

/** 四个阶段分别取自服务端，下载完成不能推断做种或可播放。 */
export function States({ data, progress, compact }: { data: Snapshot; progress?: number | null; compact?: boolean }) {
  const trackers = data.trackers.map(tracker => [tracker.site_id, label(tracker.state),
    tracker.observed_at && date(tracker.observed_at)].filter(Boolean).join(' '));
  // 下载队列首行已有进度与做种信息。没有开始入库的影片不提前显示未就绪或不可播放。
  const values = compact ? [
    ...(trackers.length ? [['tracker', trackers.join(' · ')]] : []),
    ...(data.seeding_state === 'tracker_error' && data.download_state !== 'completed' ? [['seed', label(data.seeding_state)]] : []),
    ...(data.download_state === 'completed' && data.metadata_state !== 'none' ? [['metadata', label(data.metadata_state)]] : []),
    ...(data.download_state === 'completed' && data.organization_state === 'registered'
      ? [['play', pt(data.playable ? 'playable' : 'unavailable')]] : []),
  ] : [
    ['download', label(data.download_state) + (progress == null ? '' : ' · ' + Math.round(progress * 100) + '%')],
    ['seed', label(data.seeding_state)], ['tracker', trackers.join(' · ') || pt('unknown')],
    ['ingest', label(data.organization_state)], ['metadata', label(data.metadata_state)],
    ['play', pt(data.playable ? 'playable' : 'unavailable')],
  ];
  return <>
    <dl className={fields}>
      {values.map(([name, value]) => <div key={name} className="min-w-0">
        <dt className={note}>{pt(name)}</dt><dd>{value}</dd>
      </div>)}
    </dl>
    <span className={note}>{!compact && data.stale && <strong>{pt(data.syncing ? 'syncing' : 'stale')} · </strong>}{pt('observed')} {date(data.observed_at)}</span>
  </>;
}

/** 详情和网格是两份独立缓存。隐藏后留住当前浮窗，重查所有媒体列表。 */
async function changeVisibility(id: number, hidden: boolean) {
  await write('assets/' + id + '/visibility', { hidden }, 'PUT');
  const patch = { pt_hidden: hidden };
  queryClient.setQueryData<MediaItem>(['item', id], item => item && { ...item, ...patch });
  replaceCatalogItem(id, patch);
  for (const prefix of CATALOG_VISIBILITY_QUERIES) {
    void queryClient.invalidateQueries({ queryKey: [prefix] });
  }
}

/** 没有血缘的普通作品正常返回 404。任务页也可通过资产号恢复已隐藏的作品。 */
export function PtLineage({ id }: { id: number }) {
  const query = useRead<Lineage>('assets/' + id + '/lineage');
  const action = useAction();
  const status = useRead<Status>(query.data ? 'status' : '');
  if (query.error instanceof V1ApiError && query.error.status === 404) return null;
  const data = query.data;
  if (!data) return <Problem error={query.error} retry={query.refetch} />;
  return <section className={block}>
    <strong>{pt('origin')} · {data.source?.label || pt('unknown')}</strong>
    <span className={note}>{status.data?.downloaders.find(item => item.id === data.downloader_id)?.label || data.downloader_id} · {pt('task')} {data.client_task_id}</span>
    {data.paths.map((path, index) => <dl key={index}>
      <dt className={note}>{pt('original')}</dt><dd>{path.source_abs_path || [path.source_root, path.source_rel_path].join(' / ')}</dd>
      <dt className={note}>{pt('libraryPath')}</dt><dd>{path.library_abs_path ||
        (path.library_rel_path ? [path.library_root, path.library_rel_path].join(' / ') : pt('inPlace'))}</dd>
    </dl>)}
    <States data={data} />
    <div className={row}>
      {status.data?.writable && !status.error && !query.error && <Button variant="secondary" size="small" disabled={action.busy || query.isFetching}
        onClick={() => action.run(() => changeVisibility(id, !data.hidden))}>{pt(data.hidden ? 'show' : 'hide')}</Button>}
      <span className={note}>{pt('visibilityNote')}</span>
    </div>
    <Problem error={action.error || query.error || status.error} />
  </section>;
}
