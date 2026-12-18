import { useState } from 'react';
import { Button } from '@/components/base/buttons/button';
import { fmtSize } from '@peach/legacy/core';
import type { Mapping } from './mappings';
import type { Candidate, Submission } from './batch-selection';
import { Choice, choices, fields, note, pt, requestKey, row, stack, type Status, useOptions } from './shared';

export const size = (bytes?: number) => bytes ? fmtSize(bytes) : pt('unknown');

/** 空间只合计已知大小，缺少大小的磁力单独计数。 */
export function summary(items: Candidate[]) {
  const unknown = items.filter(item => !item.size_bytes).length;
  const bytes = items.reduce((sum, item) => sum + (item.size_bytes || 0), 0);
  return pt('batchTotal', { count: items.length, size: fmtSize(bytes) }) +
    (unknown ? pt('batchUnknown', { count: unknown }) : '');
}

/** 只有当前媒体库下已启用且有映射的实例可用。切换实例同时重置路径。 */
export function Destination({ items, status, library, submit, cancel, batch = false }: {
  items: Candidate[]; status: Status; library: string; batch?: boolean; submit(bodies: Submission[]): void; cancel(): void;
}) {
  // R/W 级只看根标签，C 级在确认前显示下载器对应的实际目录。
  const directories = useOptions<Mapping>('mappings', status.configurable);
  const clients = status.downloaders.filter(client => client.enabled && client.mappings.some(mapping => mapping.library_id === library));
  const [id, select] = useState(clients.length === 1 ? clients[0].id : '');
  const [mapping, setMapping] = useState('');
  const [start, setStart] = useState('after_verify');
  const client = clients.find(value => value.id === id);
  const mappings = client?.mappings.filter(value => value.library_id === library) || [];
  const selected = mappings.find(value => value.id === mapping) || (!mapping && mappings.length === 1 ? mappings[0] : undefined);
  const directory = status.configurable && !directories.error &&
    directories.data?.find(value => value.active && value.mapping_id === selected?.id)?.remote_root;
  return <div className={stack}>
    <div className={fields}>
      <Choice name="client" value={client?.id || ''} options={clients} select={value => { select(value); setMapping('') }} />
      <Choice name="mapping" value={selected?.id || ''} options={mappings} select={setMapping} />
      {items.some(item => item.transport === 'magnet') && <span className={note}>{pt('magnetStart')}</span>}
      {items.some(item => item.transport === 'torrent') && <Choice name="startMode" value={start} options={choices('after_verify', 'hold')} select={setStart} />}
    </div>
    {!clients.length && <span>{pt('noClient')}</span>}
    <p>{batch ? summary(items) : items[0].site_id} → {client?.label} · {directory || selected?.label} · {pt(selected?.auto_hardlink ? 'autoHardlink' : 'inPlace')}{!batch && ' · ' + pt('space') + ' ' + size(items[0].size_bytes)}</p>
    <div className={row}>
      <Button size="small" disabled={!client || !selected} onClick={() => client && selected && submit(items.map((item): Submission => ({
        candidate_id: item.candidate_id, target_id: item.target_id, downloader_id: client.id, mapping_id: selected.id,
        strategy: selected.auto_hardlink ? 'hardlink' : 'index_in_place', start_mode: item.transport === 'magnet' ? 'after_verify' : start, idempotency_key: requestKey(),
      })))}>{pt(batch ? 'batchConfirm' : 'submit')}</Button>
      <Button size="small" variant="secondary" onClick={cancel}>{pt('back')}</Button>
    </div>
  </div>;
}
