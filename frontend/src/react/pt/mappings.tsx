/** S1 只允许原地入库。探测是只读的，既不创建测试文件，也不创建目录。 */
import { useEffect, useState } from 'react';
import { Button } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { fmtSize } from '@peach/legacy/core';
import { v1Send } from '../../api/v1';
import type { Endpoint } from './settings';
import { API, block, Choice, date, fields, label, note, Problem, pt, row, stack, useAction, useOptions, write } from './shared';

interface Root { root_id: string; label: string; kind: string; mount_state: string; available_bytes?: number }
export interface Mapping {
  mapping_id: string; downloader_id: string; source_root_id: string; library_root_id: string;
  remote_root: string; active: boolean; version: number; revision: number;
}
interface Probe {
  probe_id: string; ok: boolean; expires_at: string; checks: { name: string; state: string; reason?: string }[];
  sample?: { remote_path: string; source_path: string };
}

/** 根 ID 严格来自后台。挂载状态和剩余空间在路径选择前即可看到。 */
function options(roots: Root[], kind: string) {
  return roots.filter(root => root.kind === kind).map(root => ({
    id: root.root_id, label: root.label + ' · ' + label(root.mount_state) +
      (root.available_bytes == null ? '' : ' · ' + fmtSize(root.available_bytes)),
  }));
}

/** 改目录、实例、代次、已有版本即清除旧探测，保存时只传探测票据。 */
export function Mappings({ clients }: { clients: Endpoint[] }) {
  const roots = useOptions<Root>('roots');
  const mappings = useOptions<Mapping>('mappings');
  const action = useAction();
  const [id, select] = useState('');
  const [source, setSource] = useState('');
  const [library, setLibrary] = useState('');
  const [remote, setRemote] = useState('');
  const [probe, setProbe] = useState<Probe>();
  const client = clients.find(item => item.id === id) || (!id && clients.length === 1 ? clients[0] : undefined);
  const sources = options(roots.data || [], 'source');
  const libraries = options(roots.data || [], 'library');
  const origin = source || (sources.length === 1 ? sources[0].id : '');
  const target = library || (libraries.length === 1 ? libraries[0].id : '');
  const valid = client && remote.trim() && mappings.data && sources.some(item => item.id === origin) && libraries.some(item => item.id === target);
  // 下载器换代会让全部旧映射失效，重新保存仍须携带同一对根的最后版本。
  const previous = mappings.data?.filter(item => item.downloader_id === client?.id &&
    item.source_root_id === origin && item.library_root_id === target).sort((a, b) => b.version - a.version)[0];
  useEffect(() => setProbe(undefined), [client?.id, client?.revision, previous?.mapping_id, previous?.revision, origin, target, remote]);
  useEffect(() => {
    if (!probe?.ok) return;
    const timer = setTimeout(() => setProbe(undefined), Math.max(0, Date.parse(probe.expires_at) - Date.now()));
    return () => clearTimeout(timer);
  }, [probe]);
  const check = () => action.run(async () => {
    setProbe(undefined);
    setProbe(await v1Send<Probe>(API + 'mappings/probe', { downloader_id: client?.id, remote_root: remote.trim(),
      source_root_id: origin, library_root_id: target, mode: 'index_in_place', allow_test_files: false }));
  });
  const save = () => action.run(async () => {
    setProbe(undefined);
    if (!probe?.ok || !(Date.parse(probe.expires_at) > Date.now())) return;
    await write('mappings', { downloader_id: client?.id, probe_id: probe.probe_id,
      mode: 'index_in_place', expected_revision: previous?.revision });
    setRemote('');
  });
  return <section className={block}>
    <strong>{pt('paths')}</strong>
    {mappings.data?.filter(item => item.active).map(item => <p key={item.mapping_id}>
      {clients.find(value => value.id === item.downloader_id)?.label} · {item.remote_root} → {item.source_root_id} · {item.library_root_id}
    </p>)}
    <div className={fields}>
      <Choice name="client" select={select} value={client?.id || ''} options={clients} disabled={action.busy} />
      <Input label={pt('remote')} name="remote_root" value={remote} onChange={setRemote} isDisabled={action.busy}
        placeholder={client?.default_save_path} />
      <Choice name="sourceRoot" select={setSource} value={origin} options={sources} disabled={action.busy} />
      <Choice name="library" select={setLibrary} value={target} options={libraries} disabled={action.busy} />
    </div>
    <p className={note}>{pt(previous ? 'newVersion' : 'mappingHelp')}</p>
    <div className={row}>
      <Button size="small" variant="secondary" disabled={action.busy || !valid} onClick={check}>{pt('probePath')}</Button>
      <Button size="small" disabled={action.busy || !valid || !probe?.ok} onClick={save}>{pt('savePath')}</Button>
    </div>
    {probe && <div className={stack} role="status">
      {probe.checks.map(check => <span key={check.name}>{label(check.name)} · {label(check.state)} {check.reason && label(check.reason)}</span>)}
      {probe.sample && <span>{probe.sample.remote_path} → {probe.sample.source_path}</span>}
      {probe.expires_at && <span className={note}>{pt('validUntil')} {date(probe.expires_at)}</span>}
    </div>}
    <Problem error={action.error || roots.error || mappings.error} />
  </section>;
}
