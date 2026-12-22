/** 订阅配置和规则试算。创建时只传前一次试算的摘要，不能把已改动的草稿配上旧票据。 */
import { FieldsetTitle } from '../../components/fieldset';
import { Note } from '../../components/note';
import { useId, useState } from 'react';
import { Button } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { fmtSize } from '@peach/legacy/core';
import { EntityChips, type Choice as Performer } from '../../item-detail/item-edit';
import { v1Send } from '../../../api/v1';
import { API, block, card, Choice, choices, date, enc, fields, label, note, Problem, pt, requestKey, row,
  type Status, useAction, useRead, write } from '../shared';

import { type Subscription, Subscriptions } from './history';
import { Conditions, destinations, initial, type Rule, sourceName, Summary, validRule } from './rule';

interface Example {
  code?: string; title?: string; size_bytes?: number; connection_id?: string; outcome: string; reason_code: string;
}
interface Preview {
  preview_id: string; rule_digest: string; matched: number; skipped: number; unknown: number;
  estimated_bytes: number; auto_allowed: boolean; examples: Example[]; unavailable_connections?: string[];
  coverage: { sample_count: number; from: string; until: string };
}

/** 服务端返回的覆盖区间与决策原因直接呈现，样本为空也不能推断作品尚未发布。 */
function Results({ data, status }: { data: Preview; status: Status }) {
  const coverage = data.coverage;
  return <section className={block}>
    <p className={note}>{pt('coverage')} · {date(coverage.from)} – {date(coverage.until)} · {coverage.sample_count}</p>
    {!coverage.sample_count && <p>{pt('noCoverage')}</p>}
    <div className={row}>
      {(['matched', 'skipped', 'unknown'] as const).map(kind => <strong key={kind}>{pt(kind)} {data[kind]}</strong>)}
      <span>{pt('space')} {fmtSize(data.estimated_bytes)}</span>
    </div>
    {!!data.unavailable_connections?.length && <p>{pt('unavailableSources')} · {data.unavailable_connections.map(id => sourceName(status, id)).join(' / ')}</p>}
    {data.examples.map((entry, index) => <p key={index}>
      {label(entry.outcome)} · {entry.title || entry.code} · {label(entry.reason_code)}
      {entry.connection_id && ' · ' + sourceName(status, entry.connection_id)}
      {entry.size_bytes != null && ' · ' + fmtSize(entry.size_bytes)}
    </p>)}
  </section>;
}

/** 搜索和追新分别授权，用户主动选择后才把对应的连接 ID 写入规则。 */
function Editor({ status, library, saved, performer, finish }: {
  status: Status; library: string; saved?: Subscription; performer?: Actor; finish(): void;
}) {
  const labelId = useId();
  const [rule, setRule] = useState<Rule>(saved?.rule || (performer
    ? { ...initial, object: { type: 'performer', id: performer.id } } : initial));
  const [actor, setActor] = useState<Performer | undefined>(rule.object.type === 'performer'
    ? { id: rule.object.id, name: saved?.object_label || performer?.name || '#' + rule.object.id } : undefined);
  const [window, setWindow] = useState('7d');
  const [confirm, setConfirm] = useState(false);
  const mappings = destinations(status, library);
  const [preview, setPreview] = useState<Preview>();
  const [keys, setKeys] = useState({ notify: '', auto: '' });
  const action = useAction();
  const sources = status.subscription_connections?.filter(source => source.enabled) || [];
  const change = (fields: Partial<Rule>) => {
    setPreview(undefined);
    setConfirm(false);
    setRule({ ...rule, ...fields });
  };
  const staleDestination = rule.mapping_id && !mappings.some(m => m.id === rule.mapping_id && m.downloader === rule.downloader_id);
  const staleSource = (use: 'search' | 'latest') => rule[use === 'search' ? 'search_connections' : 'latest_connections']
    .filter(id => !sources.some(s => s.id === id && s.uses.includes(use)));
  const valid = validRule(rule) && !staleDestination && !staleSource('search').length && !staleSource('latest').length;
  // 当前服务能力、站点许可与本次试算要同时有效。缺失字段不能视为已授权。
  const permitted = status.downloadable && valid && preview?.auto_allowed && !preview.unavailable_connections?.length && rule.transports.includes('torrent') &&
    mappings.some(m => m.id === rule.mapping_id && m.downloader === rule.downloader_id) &&
    [...rule.search_connections, ...rule.latest_connections].every(id => sources.find(s => s.id === id)?.uses.includes('auto'));
  const check = () => action.run(async () => {
    setPreview(undefined);
    const data = await v1Send<Preview>(API + 'subscriptions/preview', { library_id: library, sample_window: window, rule });
    setConfirm(false);
    setKeys({ notify: requestKey(), auto: requestKey() });
    setPreview(data);
  });
  const save = (mode: 'notify' | 'auto') => action.run(async () => {
    if (!valid || !preview || (mode === 'auto' && !(permitted && confirm))) return;
    if (saved) {
      await write('subscriptions/' + enc(saved.id), { expected_revision: saved.revision, preview_id: preview.preview_id,
        mode, enabled: true }, 'PATCH');
    } else await write('subscriptions', { preview_id: preview.preview_id, rule_digest: preview.rule_digest,
      mode, idempotency_key: keys[mode] });
    finish();
  });
  return <section className={block}>
    {saved && !saved.enabled && <p>{pt('resumeEdit')}</p>}
    <div className={fields}>
      {!performer && <Choice name="subObject" value={rule.object.type} options={choices('work', 'performer')} disabled={action.busy}
        select={type => {
          if (type !== rule.object.type) change({ object: type === 'performer'
            ? { type, id: actor?.id || 0 } : { type: 'work', code: '' } });
        }} />}
      {rule.object.type === 'performer' && <div data-pt-performer="" className="min-w-0">
        <span id={labelId}>{pt('performer')}</span>
        {performer || action.busy ? <p>{actor?.name}</p> : <EntityChips kind="performer" single
          labelledBy={labelId} values={actor ? [actor] : []} picker={{ allowCreate: false, placeholder: pt('findPerformer') }}
          onChange={items => {
            const value = items[0];
            setActor(value);
            change({ object: { type: 'performer', id: value?.id || 0 } });
          }} />}
      </div>}
      {rule.object.type === 'work' && <Input name="code" label={pt('code')} value={rule.object.code} isDisabled={action.busy}
        onChange={code => change({ object: { type: 'work', code } })} />}
      <Choice name="history" value={rule.history} options={choices('new_only', 'missing')} disabled={action.busy}
        select={history => change({ history })} />
      <Choice name="sampleWindow" value={window} options={choices('7d', '30d', '90d')} disabled={action.busy}
        select={value => { setWindow(value); change({}) }} />
    </div>
    {!sources.length && <p className={note}>{pt('noSources')}</p>}
    <div className={row}>
      {(['search', 'latest'] as const).map(use => {
        const field = use === 'search' ? 'search_connections' : 'latest_connections';
        const ids = rule[field];
        return [...sources.filter(source => source.uses.includes(use)), ...staleSource(use).map(id =>
          ({ id, label: sourceName(status, id) + ' · ' + pt('unusableSource') }))].map(source =>
          <Checkbox key={use + source.id} isSelected={ids.includes(source.id)} isDisabled={action.busy}
            onChange={checked => change({ [field]: checked ? [...ids, source.id] : ids.filter(id => id !== source.id) })}>
            {pt(use === 'search' ? 'subSearch' : 'subLatest')} · {source.label}
          </Checkbox>);
      })}
    </div>
    <Conditions rule={rule} change={change} disabled={action.busy} />
    <Choice name="destination" value={rule.mapping_id || 'notify'} options={[...choices('notify'), ...mappings]} disabled={action.busy}
      select={id => {
        const item = mappings.find(m => m.id === id);
        change({ downloader_id: item?.downloader, mapping_id: item?.id, strategy: item?.automatic ? 'hardlink' : 'index_in_place' });
      }} />
    {staleDestination && <p>{pt('unusableDestination')}</p>}
    {!valid && <p className={note}>{pt('badRule')}</p>}
    <div className={row}><Button size="small" variant="secondary" disabled={!valid || action.busy} onClick={check}>{pt('previewRule')}</Button></div>
    <Problem error={action.error} />
    {preview && <>
      <Results data={preview} status={status} />
      {!permitted && <p className={note}>{pt('autoHelp')}</p>}
      {permitted && confirm && <div role="alert" className={block}>
        <strong>{pt('autoWarning')}</strong>
        <p>{pt('library')} · {status.libraries.find(item => item.id === library)?.label}</p>
        <Summary status={status} rule={rule} name={actor?.name} />
      </div>}
      <div className={row}>
        <Button size="small" disabled={action.busy || !valid} onClick={() => save('notify')}>{pt('saveNotify')}</Button>
        {permitted && (confirm
          ? <Button size="small" disabled={action.busy} onClick={() => save('auto')}>{pt('confirmAuto')}</Button>
          : <Button size="small" variant="secondary" disabled={action.busy} onClick={() => setConfirm(true)}>{pt('startAuto')}</Button>)}
      </div>
    </>}
  </section>;
}

interface Actor { id: number; name: string }

/** 人物页主动展开才读 PT 配置，常规关注不会产生订阅或下载权限。 */
export function PerformerSubscriptions(performer: Actor) {
  const [open, setOpen] = useState(false);
  return <div className="my-3 min-w-0">
    <Button size="small" variant="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>{pt('subscriptions')}</Button>
    {open && <PtSubscriptions performer={performer} />}
  </div>;
}

/** 设置与人物入口共用同一个媒体库级订阅视图，切库时丢弃旧库中的草稿。 */
export function PtSubscriptions({ performer }: { performer?: Actor }) {
  const status = useRead<Status>('status', 15000);
  const [selected, select] = useState('');
  const [editing, edit] = useState<boolean | Subscription>(false);
  const [saved, done] = useState(false);
  if (status.error) return <Problem error={status.error} retry={status.refetch} />;
  const data = status.data;
  // 旧服务或残缺状态响应不能提供订阅能力，仍需保持同页其它来源配置可用。
  if (!Array.isArray(data?.libraries)) return null;
  const library = data.libraries.some(item => item.id === selected) ? selected : data.libraries[0]?.id || '';
  return <section className={card}>
    <FieldsetTitle>{pt('subscriptions')}</FieldsetTitle>
    <p className={note}>{pt('subHelp')}</p>
    {!library && <p>{pt('noLibrary')}</p>}
    <Choice name="library" value={library} options={data.libraries} select={value => { select(value); done(false); edit(false) }} />
    {saved && <Note tone="success">{pt('subSaved')}</Note>}
    {library && data.writable && <>
      <div className={row}><Button size="small" variant="secondary" aria-expanded={!!editing} onClick={() => { done(false); edit(!editing) }}>
        {pt(editing ? 'back' : 'newSubscription')}
      </Button></div>
      {editing && <Editor key={library} performer={performer} saved={typeof editing === 'object' ? editing : undefined} status={data} library={library} finish={() => { edit(false); done(true) }} />}
    </>}
    {library && (!editing || !data.writable) && <Subscriptions status={data} library={library} performerId={performer?.id}
      edit={rule => { done(false); edit(rule) }} />}
  </section>;
}
