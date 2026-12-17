/** 接管仅在具备配置与写权限时打开。预览、选择和授权都绑定到同一下载器代次。 */
import { useState } from 'react';
import { Button } from '@/components/base/buttons/button';
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { fmtSize } from '@peach/legacy/core';
import { v1Get, v1Send, V1ApiError } from '../../../api/v1';
import type { Ownership } from '../../../api/v1-types';
import { API, block, Choice, date, enc, label, note, type Page, Problem, pt, requestKey, row, type Status, useAction, write } from '../shared';
import { access, controls, matches, Results, Review, type Selection, type Ticket, useExpiry } from './confirmation';

type Client = Status['downloaders'][number];
interface Candidate {
  candidate_id: string; title: string; mapping_id: string | null; existing_task_id?: string;
  ownership: Ownership; allowed_ownership: Ownership[]; allowed_actions: string[]; hash_version: number;
  download_state: string; seeding_state: string; shared_files: string[]; affected_tasks: string[]; conflicts: string[];
  files: { remote_index: number; source_rel_path: string; size_bytes: number }[];
}
interface Confirm {
  preview_id: string; expected_revision: number; choices: Selection[]; confirmation_id: string; idempotency_key: string;
}
interface Preview extends Page<Candidate> {
  preview_id: string; revision: number; expires_at: string; counts: { total: number; review: number; existing: number };
}


/** 已授权的范围与可选授权分开显示，不自动继承现有任务的控制能力。 */
function CandidateRow({ data, client, value, change, disabled }: {
  data: Candidate; client: Client; value?: Selection; change(next?: Selection): void; disabled: boolean;
}) {
  const id = data.candidate_id;
  const options = Object.entries(access).filter(([level]) => data.allowed_ownership.includes(level as Ownership))
    .map(([id, key]) => ({ id, label: pt(key) }));
  const actions = value?.actions || [];
  return <article className={block}>
    <Checkbox isSelected={Boolean(value)} isDisabled={disabled || !data.allowed_ownership.includes('adopted_observe')}
      onChange={on => change(on ? { candidate_id: id, ownership: 'adopted_observe' } : undefined)}>
      {data.title || id}
    </Checkbox>
    <p className={note}>{client.mappings.find(m => m.id === data.mapping_id)?.label || pt('NO_MAPPING')}
      {' · '}{label(data.ownership)} · {data.hash_version === 3 ? pt('importHybrid') : data.hash_version === 2 ? pt('pure_v2') : 'v1'}
      {' · '}{label(data.download_state)} · {label(data.seeding_state)}
      {data.existing_task_id && ' · ' + pt('importExistingId') + ' #' + data.existing_task_id}</p>
    {!!data.conflicts.length && <strong>{data.conflicts.map(reason => label(reason)).join(' · ')}</strong>}
    {!!data.shared_files.length && <p>{pt('importShared')} · {data.shared_files.join(' · ')}</p>}
    {!!data.affected_tasks.length && <p>{pt('importAffected')} · {data.affected_tasks.join(' · ')}</p>}
    {!!data.files.length && <details><summary className="cursor-pointer">{pt('files')} · {data.files.length}</summary>
      {data.files.map(file => <p className={note} key={file.remote_index}>
        #{file.remote_index} · {file.source_rel_path} · {fmtSize(file.size_bytes)}
      </p>)}
    </details>}
    {value && <>
      <Choice name="importScope" value={value.ownership} options={options} disabled={disabled || options.length < 2}
        select={level => change({ candidate_id: id, ownership: level as Ownership })} />
      {value.ownership === 'adopted_index' && <p className={note}>{pt('importIndexHelp')}</p>}
      {value.ownership === 'adopted_manage' && <>
        <p className={note}>{pt('importManageHelp')}</p>
        <div className={row}>{controls.filter(action => data.allowed_actions.includes(action)).map(action =>
          <Checkbox key={action} isSelected={actions.includes(action)} isDisabled={disabled}
            onChange={on => change({ ...value, actions: on ? [...actions, action] : actions.filter(item => item !== action) })}>
            {pt(action)}
          </Checkbox>)}</div>
      </>}
    </>}
  </article>;
}

/** 路径选择变化时旧预览和选择一起撤销。追加分页之前校验预览身份和版本。 */
function Picker({ client }: { client: Client }) {
  const [mappings, select] = useState<string[]>([]);
  const [preview, update] = useState<Preview>();
  const [selected, save] = useState<Selection[]>([]);
  const [ticket, sign] = useState<Ticket>();
  const [message, warn] = useState('');
  const [operation, track] = useState('');
  const [replay, remember] = useState<Confirm>();
  const action = useAction();
  const expired = useExpiry(preview?.expires_at);
  const ticketExpired = useExpiry(ticket?.expires_at);
  const valid = selected.length > 0 && selected.every(c => c.ownership !== 'adopted_manage' || c.actions?.length);
  const title = (id: string) => preview?.items.find(item => item.candidate_id === id)?.title || id;
  const reset = () => { update(undefined); save([]); sign(undefined); warn(''); track(''); remember(undefined) };
  const read = () => action.run(async () => {
    reset();
    update(await v1Send<Preview>(API + 'imports/preview', { downloader_id: client.id, mapping_ids: mappings }));
  });
  const more = () => action.run(async () => {
    if (!preview?.next_cursor) return;
    const next = await v1Get<Preview>(API + 'imports/' + enc(preview.preview_id) + '?cursor=' + enc(preview.next_cursor));
    if (next.preview_id !== preview.preview_id || next.revision !== preview.revision) {
      reset();
      warn('importMismatch');
      return;
    }
    update({ ...next, items: [...preview.items, ...next.items] });
  });
  // 先签票，确认前不产生任何接管写入。失效或内容不匹配时要求用户重新核对。
  const review = () => action.run(async () => {
    if (!preview || !valid || !(Date.parse(preview.expires_at) > Date.now())) return;
    sign(undefined);
    warn('');
    const data = await v1Send<Ticket>(API + 'imports/' + enc(preview.preview_id) + '/confirmation',
      { choices: selected, expected_revision: preview.revision });
    if (!(Date.parse(data.expires_at) > Date.now())) return warn('PREVIEW_EXPIRED');
    if (!matches(selected, data)) return warn('importMismatch');
    sign(data);
  });
  // 回执丢失只允许用完全相同的参数人工重放。服务端若已接受，先返还原操作编号。
  const submit = (body: Confirm) => action.run(async () => {
    sign(undefined);
    try {
      const result = await write<{ operation_id: string }>('imports/confirm', body);
      remember(undefined);
      track(result.operation_id);
    } catch (error) {
      if (!(error instanceof V1ApiError) || error.status >= 500) remember(body);
      else reset();
      throw error;
    }
  });
  if (operation) return <Results operation={operation} title={title} reset={reset} />;
  if (replay) return <div role="alert" className={block}>
    {pt('importReplay')}
    <Button size="small" variant="secondary" disabled={action.busy} onClick={() => submit(replay)}>{pt('retryOriginal')}</Button>
    <Problem error={action.error} />
  </div>;
  return <>
    <div className={row}>
      {client.mappings.map(m => <Checkbox key={m.id} isSelected={mappings.includes(m.id)} isDisabled={action.busy}
        onChange={checked => { reset(); select(checked ? [...mappings, m.id] : mappings.filter(id => id !== m.id)) }}>
        {m.label}
      </Checkbox>)}
      <Button variant="secondary" size="small" disabled={action.busy || !mappings.length} onClick={read}>{pt('importRead')}</Button>
    </div>
    <Problem error={action.error} />
    {(message || expired || ticketExpired) && <p role="alert">{pt(message || 'PREVIEW_EXPIRED')}</p>}
    {preview && !expired && <>
      <p>{pt('importCount', preview.counts)} · {pt('validUntil')} {date(preview.expires_at)}</p>
      {!preview.items.length && <p>{pt('importNone')}</p>}
      {preview.items.map(data => <CandidateRow key={data.candidate_id} data={data} client={client} disabled={action.busy}
        value={selected.find(value => value.candidate_id === data.candidate_id)}
        change={next => {
          sign(undefined);
          warn('');
          // 改选不改变既有顺序，便于对照签票和回执。
          const index = selected.findIndex(value => value.candidate_id === data.candidate_id);
          if (index < 0 && next) save([...selected, next]);
          else save(selected.flatMap((value, i) => i === index ? (next ? [next] : []) : [value]));
        }} />)}
      <div className={row}>
        {preview.next_cursor && <Button size="small" variant="secondary" disabled={action.busy} onClick={more}>{pt('more')}</Button>}
        <strong>{pt('importSelected', { total: selected.length })}</strong>
        {(!ticket || ticketExpired) && <Button size="small" disabled={action.busy || !valid} onClick={review}>{pt('importCheck')}</Button>}
      </div>
      {ticket && !ticketExpired && <>
        <Review ticket={ticket} choices={selected} title={title} client={client.label} />
        <div className={row}>
          <Button size="small" disabled={action.busy || !valid} onClick={() => {
            if (!(Math.min(Date.parse(ticket.expires_at), Date.parse(preview.expires_at)) > Date.now())) {
              sign(undefined);
              warn('PREVIEW_EXPIRED');
              return;
            }
            return submit({ preview_id: preview.preview_id, expected_revision: preview.revision,
              choices: selected, confirmation_id: ticket.confirmation_id, idempotency_key: requestKey() });
          }}>{pt('importConfirm')}</Button>
          <Button size="small" variant="secondary" disabled={action.busy} onClick={() => sign(undefined)}>{pt('back')}</Button>
        </div>
      </>}
    </>}
  </>;
}

/** 保持折叠，不主动访问任何下载器。换实例或目录映射后必须重新预览。 */
export function Imports({ clients }: { clients: Client[] }) {
  const [open, show] = useState(false);
  const [chosen, select] = useState('');
  const options = clients.filter(client => client.enabled && client.mappings.length);
  const client = options.find(item => item.id === chosen) || options[0];
  return <section className={block}>
    <div className={row}><Button variant="secondary" size="small" aria-expanded={open}
      onClick={() => show(!open)}>{pt(open ? 'collapse' : 'importExisting')}</Button></div>
    {open && <>
      <p className={note}>{pt('importExplain')}</p>
      {!client ? <p>{pt('noClient')}</p> : <>
        <Choice name="client" value={client.id} options={options} select={select} />
        <Picker key={[client.id, client.generation, ...client.mappings.map(m => m.id)].join(':')} client={client} />
      </>}
    </>}
  </section>;
}
