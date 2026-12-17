/** 任务中心的 PT 段。只轮询 Peach 账本，下载器的刷新由后端按自己的节奏执行。 */
import { useEffect, useState } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { Button } from '@/components/base/buttons/button';
import { v1Get, v1Send, V1ApiError } from '../../api/v1';
import type { OperationStatus, Ownership } from '../../api/v1-types';
import { type Intent, IntentRow } from './intent';
import { PtLineage, type Snapshot, States } from './lineage';
import { Imports } from './imports/imports';
import { Organization } from './organize/organization';
import { PtSearch } from './search';
import { API, block, card, date, enc, label, note, type Page, Problem, pt, refreshPt,
  requestKey, row, type Status, useAction, useRead, write } from './shared';

interface FileRow { file_index: number; remote_index?: number | null; kind?: 'video' | 'subtitle' | null; source_rel_path: string; asset_id?: number; is_padding: boolean; is_main: boolean }
export interface Task extends Snapshot {
  mapping_id?: string | null; mapping_mode?: string | null;
  id: string; revision: number; title: string; ownership: Ownership; downloader_label: string;
  asset_ids: number[]; progress: number | null; allowed_actions: string[]; files?: FileRow[];
}
interface Activity {
  pending_intents: Intent[]; client_tasks: Page<Task>; as_of: string;
  legacy_tasks: { id: string; provider: string; state: string; code: string; progress?: number; updated_at: string }[];
}
interface Preview {
  confirmation_id: string; expires_at: string; action: string; revision: number;
  impact: { downloader_label: string; file_count: number; asset_ids: number[]; keep_files: boolean; remote_change: boolean };
}
const dangerous = ['remove_keep_files', 'release_control'];
const actions = ['start', 'stop', 'verify', ...dangerous];

/** 202 只表示已接单。未知结果只有回读入口，不得把同一动作再发一次。 */
function Controls({ task }: { task: Task }) {
  const [preview, setPreview] = useState<Preview>();
  const [operation, setOperation] = useState('');
  const [uncertain, setUncertain] = useState(false);
  const action = useAction();
  const path = 'tasks/' + enc(task.id);
  const result = useQuery({
    queryKey: ['pt-operation', operation], enabled: Boolean(operation), gcTime: 0, retry: false,
    queryFn: ({ signal }) => v1Get<OperationStatus>(API + 'operations/' + enc(operation), signal),
    refetchInterval: query => ['pending', 'running'].includes(query.state.data?.state || '') ? 3000 : false,
  });
  const state = result.data?.state;
  useEffect(() => { if (state && !['pending', 'running'].includes(state)) refreshPt() }, [state]);
  // 任务版本变化、断开或票据到期都撤销确认。
  useEffect(() => {
    if (!preview) return;
    if (task.stale || preview.revision !== task.revision || !task.allowed_actions.includes(preview.action)) {
      setPreview(undefined);
      return;
    }
    const timer = setTimeout(() => setPreview(undefined), Math.max(0, Date.parse(preview.expires_at) - Date.now()));
    return () => clearTimeout(timer);
  }, [preview, task]);
  const blocked = action.busy || task.stale || uncertain || Boolean(operation && (!state || ['pending', 'running', 'unknown'].includes(state)));
  const send = (name: string, ticket?: Preview) => action.run(async () => {
    const body = { action: name, expected_revision: task.revision };
    if (!ticket && dangerous.includes(name)) {
      const data = await v1Send<Preview>(API + path + '/preview', body);
      if (name === 'release_control' && data.impact.remote_change) return;
      setPreview({ ...data, action: name, revision: task.revision });
      return;
    }
    setPreview(undefined);
    if (ticket && (!ticket.impact.keep_files || ticket.revision !== task.revision || !(Date.parse(ticket.expires_at) > Date.now()))) return;
    setOperation('');
    try {
      const reply = await write<{ operation_id: string }>(path + '/actions', { ...body,
        idempotency_key: requestKey(), confirmation_id: ticket?.confirmation_id });
      setOperation(reply.operation_id);
    } catch (problem) {
      if (!(problem instanceof V1ApiError) || problem.status >= 500) setUncertain(true);
      throw problem;
    }
  });
  return <>
    {preview ? <div className={block}>
      <strong>{pt(preview.action)} · {preview.impact.downloader_label}</strong>
      <span>{pt(preview.impact.remote_change ? 'remoteImpact' : 'localImpact', {
        files: preview.impact.file_count, assets: preview.impact.asset_ids.length })}</span>
      <span className={note}>{pt('validUntil')} {date(preview.expires_at)}</span>
      <div className={row}>
        <Button size="small" variant="danger" disabled={blocked || !preview.impact.keep_files}
          onClick={() => send(preview.action, preview)}>{pt('confirmAction')}</Button>
        <Button size="small" variant="secondary" disabled={action.busy} onClick={() => setPreview(undefined)}>{pt('back')}</Button>
      </div>
    </div> : <div className={row}>
      {/* 仅登记最多能撤回本地授权，即使服务端误列动作也不能远程控制。 */}
      {actions.filter(name => task.allowed_actions.includes(name) &&
        (task.ownership !== 'adopted_index' || name === 'release_control')).map(name =>
        <Button key={name} size="small" variant="secondary" disabled={blocked} onClick={() => send(name)}>{pt(name)}</Button>)}
    </div>}
    {operation && <div role="status" className={row}>{pt('result')} · {label(state || 'pending')} {result.data?.reason && label(result.data.reason)}
      {(state === 'unknown' || result.error) && <Button size="small" variant="secondary" onClick={() => result.refetch()}>{pt('reconcile')}</Button>}
    </div>}
    {uncertain && <div role="alert">{pt('uncertain')}</div>}
    <Problem error={action.error || result.error} />
  </>;
}

/** 任务详情按需加载文件，恢复入口按资产展示，不能以任务总体标记代替单个文件。 */
function TaskRow({ task, writable }: { task: Task; writable: boolean }) {
  const [open, setOpen] = useState(false);
  const detail = useRead<Task>(open ? 'tasks/' + enc(task.id) : '', 10000);
  const observe = task.ownership === 'adopted_observe';
  return <article className={block}>
    <strong>{task.title || task.id}</strong>
    <span className={note}>{task.downloader_label} · {label(task.ownership)} {task.hidden && pt('hidden')}</span>
    <States data={task} progress={task.progress} />
    {!observe && writable && <Controls task={task} />}
    <div className={row}>
      <Button size="small" variant="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>{pt(open ? 'collapse' : 'files')}</Button>
    </div>
    {open && <>
      <Problem error={detail.error} retry={detail.refetch} />
      {detail.data?.files?.map(file => <span className={note} key={file.file_index}>{file.source_rel_path}</span>)}
      {(detail.data?.asset_ids || task.asset_ids).map(id => <PtLineage key={id} id={id} />)}
    </>}
  </article>;
}

/** 首屏待确认意图独立于任务分页。用同一聚合游标读取后续任务，避免跨接口混排。 */
export function PtActivity() {
  const status = useRead<Status>('status', 15000);
  const feed = useInfiniteQuery({
    queryKey: ['pt', 'activity-downloads'], initialPageParam: '', gcTime: 0, retry: false,
    refetchOnMount: 'always', refetchInterval: 5000,
    queryFn: ({ pageParam, signal }) => v1Get<Activity>(API + 'activity-downloads' + (pageParam ? '?cursor=' + enc(pageParam) : ''), signal),
    getNextPageParam: last => last.client_tasks?.next_cursor || undefined,
  });
  const first = feed.data?.pages[0];
  const writable = Boolean(status.data?.writable && !status.error && !feed.error);
  const tasks = feed.data?.pages.flatMap(page => page.client_tasks?.items || []) || [];
  return <><aside className={card}>
    <div className={row}><h2 className="text-title-2-medium text-text-primary">{pt('tasks')}</h2>
      {first?.as_of && <span className={note}>{date(first.as_of)}</span>}</div>
    <Problem error={feed.error || status.error} retry={refreshPt} />
    {status.data?.mounts?.filter(value => value.state !== 'online').map(value =>
      <p key={value.id} role="status">{pt('mount')} · {value.id} · {label(value.state)}</p>)}
    {first?.pending_intents?.map(value => <IntentRow key={value.intent_id} value={value} writable={writable}
      destination={status.data?.downloaders.find(item => item.id === value.downloader_id)?.label} />)}
    {writable && <PtSearch />}
    {writable && status.data?.configurable && <Imports clients={status.data.downloaders} />}
    {tasks.map(task => <TaskRow key={task.id} task={task} writable={writable} />)}
    {first?.client_tasks && !first.client_tasks.items.length && <p className={note}>{pt('noTasks')}</p>}
    {feed.hasNextPage && <Button size="small" variant="secondary" disabled={feed.isFetching} onClick={() => feed.fetchNextPage()}>{pt('more')}</Button>}
    {first?.legacy_tasks?.length ? <details className={block}>
      <summary>{pt('legacy')}</summary>
      {first.legacy_tasks.map(item => <p key={item.id}>{item.code} · {item.provider} · {label(item.state)} · {date(item.updated_at)}</p>)}
    </details> : null}
  </aside>
    {status.data?.organizable !== undefined && <Organization tasks={tasks} writable={writable && status.data.organizable} />}
  </>;
}
