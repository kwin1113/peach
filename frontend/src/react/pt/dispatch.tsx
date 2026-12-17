/** 旧磁力入口的执行归属。只在可信的下载渠道设置中按需读取，所有切换先冻结再核对。 */
import { useState } from 'react';
import { Button } from '@/components/base/buttons/button';
import { block, Choice, date, fields, label, note, Problem, pt, row, type Status, useAction, useRead, write } from './shared';

interface Channel { library_id: string; provider: string }
interface Scope {
  library_id: string; entry: string; provider: string; downloader_id: string; mapping_id: string;
}
type Owner = 'legacy' | 'v1' | 'frozen';
interface Binding extends Scope {
  owner: Owner; revision: number; generation: number; cutover_at: string;
  snapshot: { added_legacy_ids?: number[]; added_intent_ids?: string[];
    legacy_ids: number[]; unresolved_ids: number[]; intent_ids: string[]; unresolved_intent_ids: string[] };
}

const names = { legacy: 'dispatchLegacy', v1: 'dispatchV1', frozen: 'dispatchFrozen' };
const confirmation = { legacy: 'dispatchConfirmRestore', v1: 'dispatchConfirmCutover', frozen: 'dispatchConfirmFreeze' };
const entryLabel = (entry: string) => pt(entry === 'web' ? 'dispatchWeb' : 'dispatchBrowser');

/** 只列出服务端已盘点的编号，不能在网页端自行判断远端任务是否已完成。 */
function Snapshot({ binding }: { binding: Binding }) {
  const data = binding.snapshot;
  const groups = [
    ['dispatchLegacyIds', data.legacy_ids], ['dispatchIntentIds', data.intent_ids],
    ['dispatchAddedLegacy', data.added_legacy_ids], ['dispatchAddedIntents', data.added_intent_ids],
    ['dispatchUnresolved', data.unresolved_ids], ['dispatchUnresolvedIntents', data.unresolved_intent_ids],
  ] as const;
  return <div className={block}>
    <strong>{pt('dispatchActive')} · {pt(names[binding.owner])}</strong>
    <span className={note}>{pt('dispatchGeneration')} {binding.generation} · {pt('dispatchRevision')} {binding.revision}
      {' · '}{date(binding.cutover_at)}</span>
    {groups.map(([key, ids]) => <p key={key}>{pt(key)} · {ids?.length ? ids.join(', ') : '—'}</p>)}
  </div>;
}

/** 快照、目标、代次或入口变化时由上层换键，撤销尚未提交的确认。 */
function Controls({ binding, scope, generation, description, busy, send }: {
  binding?: Binding; scope: Scope; generation: number; description: string; busy: boolean; send(owner: Owner): void;
}) {
  const [next, propose] = useState<Owner>();
  const frozen = binding?.owner === 'frozen';
  const changed = binding && (binding.generation !== generation || binding.mapping_id !== scope.mapping_id);
  const pending = !!binding && !!(binding.snapshot.unresolved_ids.length || binding.snapshot.unresolved_intent_ids?.length);
  const ready = frozen && !changed && !pending;
  return <>
    {binding && <Snapshot binding={binding} />}
    {changed && <p>{pt('dispatchChanged')}</p>}
    {pending && <p>{pt('dispatchBlocked')}</p>}
    {next && (next === 'frozen' || ready) ? <section className={block} role="alert">
      <p>{pt(next === 'frozen' ? 'dispatchFreezeHelp' : 'dispatchVerify')}</p>
      <strong>{description} → {pt(names[next])}</strong>
      <div className={row}>
        <Button size="small" disabled={busy} onClick={() => { propose(undefined); send(next) }}>{pt(confirmation[next])}</Button>
        <Button size="small" variant="secondary" disabled={busy} onClick={() => propose(undefined)}>{pt('back')}</Button>
      </div>
    </section> : <div className={row}>
      <Button size="small" variant="secondary" disabled={busy} onClick={() => propose('frozen')}>
        {pt(frozen && !changed ? 'dispatchRefresh' : 'dispatchFreeze')}
      </Button>
      {ready && <>
        <Button size="small" variant="secondary" disabled={busy} onClick={() => propose('v1')}>{pt('dispatchCutover')}</Button>
        <Button size="small" variant="secondary" disabled={busy} onClick={() => propose('legacy')}>{pt('dispatchRestore')}</Button>
      </>}
    </div>}
  </>;
}

/** 仅在目标库选择可用 BT 实例和有效映射。旧目标失效时不得静默改投另一实例。 */
function Bindings({ status }: { status: Status }) {
  const list = useRead<{ items: Binding[]; channels: Channel[] }>('dispatch/bindings', 15000);
  const action = useAction();
  const [entry, setEntry] = useState('web');
  const [libraryId, setLibrary] = useState(status.libraries[0]?.id || '');
  const [clientId, setClient] = useState('');
  const [mappingId, setMapping] = useState('');
  const library = status.libraries.find(l => l.id === libraryId);
  // 老入口只有协议标识。每个协议和入口组合在所有媒体库之间只能有一条绑定。
  const bound = (provider?: string) => list.data?.items.find(item => item.provider === provider && item.entry === entry);
  const matching = status.downloaders.filter(c => c.enabled && ['qbittorrent', 'transmission'].includes(c.driver || '') &&
    c.generation != null && c.mappings.some(m => m.library_id === libraryId) &&
    list.data?.channels?.some(channel => channel.library_id === libraryId && channel.provider === c.driver));
  const clients = matching.filter(c => {
    const current = bound(c.driver);
    return !current || (current.library_id === libraryId && current.downloader_id === c.id);
  });
  const client = clients.find(c => c.id === clientId) || (!clientId && clients.length === 1 ? clients[0] : undefined);
  const mappings = client?.mappings.filter(m => m.library_id === libraryId) || [];
  const mapping = mappings.find(m => m.id === mappingId) || (!mappingId && mappings.length === 1 ? mappings[0] : undefined);
  const binding = bound(client?.driver);
  const conflict = binding && (binding.library_id !== libraryId || binding.downloader_id !== client?.id);
  const scope = library && client && mapping && client.driver ? {
    library_id: libraryId, entry, provider: client.driver, downloader_id: client.id, mapping_id: mapping.id,
  } : undefined;
  const busy = list.isFetching || action.busy;
  const send = (owner: Owner) => action.run(async () => {
    if (!scope || conflict || !list.data || list.error) return;
    await write<Binding>('dispatch/switch', { ...scope, expected_revision: binding?.revision ?? 0, owner });
  });
  return <>
    <p className={note}>{pt('dispatchHelp')}</p>
    <div className={fields}>
      <Choice name="library" options={status.libraries} value={libraryId} disabled={action.busy}
        select={value => { setLibrary(value); setClient(''); setMapping('') }} />
      <Choice name="dispatchScope" value={entry} disabled={action.busy} select={setEntry}
        options={['web', 'browser'].map(id => ({ id, label: entryLabel(id) }))} />
      <Choice name="client" options={clients} value={client?.id || ''} disabled={action.busy}
        select={value => { setClient(value); setMapping('') }} />
      <Choice name="mapping" options={mappings} value={mapping?.id || ''} disabled={action.busy} select={setMapping} />
    </div>
    {list.data && !matching.length && <p>{pt('dispatchNoChannel')}</p>}
    <Problem error={list.error} retry={list.refetch} />
    <Problem error={action.error} />
    {(conflict || clients.length < matching.length) && <p>{pt('dispatchConflict')}</p>}
    {list.data && !list.error && !conflict && scope && client?.generation != null &&
      <Controls key={JSON.stringify([scope, client.generation, binding?.revision])}
        binding={binding} scope={scope} generation={client.generation} busy={busy} send={send}
        description={[library?.label, entryLabel(entry), label(client.driver), client.label, mapping?.label].join(' · ')} />}
  </>;
}

/** 配置权限由下载器设置校验，未打开面板时不请求切换快照。 */
export function Dispatch({ status }: { status: Status }) {
  const [open, show] = useState(false);
  return <section className={block}>
    <div className={row}><Button size="small" variant="secondary" aria-expanded={open}
      onClick={() => show(!open)}>{pt(open ? 'collapse' : 'dispatchPanel')}</Button></div>
    {open && <Bindings status={status} />}
  </section>;
}
