/** 独立下载队列。只轮询 Peach 账本，下载器的刷新由后端按自己的节奏执行。 */
import { downloadsSkeleton, queueFilters as filters, queueRow } from '../../downloads-skeleton';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RiArrowDownLine, RiCheckLine, RiErrorWarningLine, RiFolderOpenLine, RiPauseLine,
  RiRefreshLine, RiSearchLine, RiTimeLine } from '@remixicon/react';
import { Chip } from '@/components/base/badges/chip';
import { Button } from '@/components/base/buttons/button';
import { v1Get, v1Send, V1ApiError } from '../../api/v1';
import type { OperationStatus, Ownership } from '../../api/v1-types';
import { type Intent, IntentRow } from './intent';
import { PtLineage, type Snapshot, States } from './lineage';
import { Imports } from './imports/imports';
import { Organization } from './organize/organization';
import { PtSearch, useReplacement } from './search';
import { API, block, card, date, enc, label, note, type Page, Problem, pt, refreshPt,
  requestKey, row, type Status, useAction, useRead, write } from './shared';

interface FileRow { file_index: number; remote_index?: number | null; kind?: 'video' | 'subtitle' | null; source_rel_path: string; asset_id?: number; is_padding: boolean; is_main: boolean }
export interface Task extends Omit<Snapshot, 'trackers'> {
  // 队列只包含摘要，展开后由详情接口补充 Tracker。
  trackers?: Snapshot['trackers'];
  removed?: boolean; pending_action?: string | null;
  rotation?: { count: number; streak: number; last_at?: string; idle_minutes?: number | null; enabled?: boolean } | null;
  library_id?: string; downloader_id?: string; switch_state?: string | null;
  replacement?: { target_id: string; site_id: string; release_id: string } | null;
  size_bytes?: number | null; download_bps?: number | null; eta_seconds?: number | null;
  mapping_id?: string | null; mapping_mode?: string | null;
  id: string; revision: number; title: string; ownership: Ownership; downloader_label: string;
  asset_ids: number[]; progress: number | null; allowed_actions: string[]; files?: FileRow[];
}
interface Activity {
  pending_intents: Intent[]; client_tasks: Page<Task>; as_of: string;
}
interface Preview {
  confirmation_id: string; expires_at: string; action: string; revision: number;
  impact: { downloader_label: string; file_count: number; asset_ids: number[]; keep_files: boolean; remote_change: boolean };
}
const dangerous = ['remove_keep_files', 'release_control'];
const actions = ['start', 'stop', 'verify', ...dangerous];

/** 受理状态和下载状态分开。丢失响应只能用原键查本机账本，不能重发控制指令。 */
function useControls(task: Task, writable: boolean) {
  const [preview, setPreview] = useState<Preview>();
  const [sent, track] = useState<{ key: string; name: string; operation?: string }>();
  const action = useAction();
  const path = 'tasks/' + enc(task.id);
  const lookup = useQuery({
    queryKey: ['pt-receipt', task.id, sent?.key], enabled: !!sent && !sent.operation, gcTime: 0, retry: false,
    queryFn: () => v1Send<{ operation_id: string }>(API + path + '/actions/lookup', { idempotency_key: sent!.key }),
    refetchInterval: query => query.state.data || query.state.errorUpdateCount >= 5 ? false : 3000,
  });
  const operation = sent?.operation || lookup.data?.operation_id;
  const result = useQuery({
    queryKey: ['pt-operation', operation], enabled: Boolean(operation), gcTime: 0, retry: false,
    queryFn: ({ signal }) => v1Get<OperationStatus>(API + 'operations/' + enc(operation!), signal),
    // 未确认时只轮询回执。短暂网络错误后自动恢复，不提供会重复写入的重试按钮。
    refetchInterval: query => {
      const value = query.state.data;
      return !value || value.next_action === 'poll' || ['pending', 'running', 'unknown'].includes(value.state) ? 3000 : false;
    },
  });
  const state = result.data?.state;
  const waiting = !!sent && (!state || result.data?.next_action === 'poll' || ['pending', 'running', 'unknown'].includes(state));
  useEffect(() => { if (state && !waiting) refreshPt() }, [state, waiting]);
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
  const blocked = action.busy || task.stale || !!task.pending_action || waiting || !writable;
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
    track(undefined);
    const key = requestKey();
    try {
      const reply = await write<{ operation_id: string }>(path + '/actions', { ...body,
        idempotency_key: key, confirmation_id: ticket?.confirmation_id });
      track({ key, name, operation: reply.operation_id });
    } catch (problem) {
      if (problem instanceof V1ApiError && problem.status < 500) throw problem;
      track({ key, name });
    }
  });
  // 未完成任务的启停放在首行，已完成任务要展开后再操作，避免误停做种。
  const quick = task.download_state !== 'completed';
  const available = writable && !task.removed && task.ownership !== 'adopted_observe'
    ? actions.filter(name => task.allowed_actions.includes(name) &&
      (task.ownership !== 'adopted_index' || name === 'release_control')) : [];
  const buttons = (primary: boolean) => available.filter(name => (quick && ['stop', 'start'].includes(name)) === primary)
    .map(name => <Button key={name} size="small" variant="secondary" disabled={blocked || !!preview} onClick={() => send(name)}>
      {pt(name === 'start' && quick ? 'resumeDownload' : name)}</Button>);
  const secondary = <>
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
    </div> : <div className={row}>{buttons(false)}</div>}
  </>;
  const pending = task.pending_action || (waiting && operation ? sent?.name : undefined);
  const reason = result.data?.reason;
  // 正常等待仅显示动作，失败才补充原因。切换筛选后仍可由队列中的动作恢复提示。
  const feedback = <>
    {waiting && !operation && <div role="status" className={row}>
      {lookup.errorUpdateCount >= 5 ? <>
        {pt('receiptMissing')}
        <Button size="small" variant="secondary" onClick={() => lookup.refetch()}>{pt('checkReceipt')}</Button>
      </> : pt('checkingReceipt')}
    </div>}
    {pending && <div role="status" className="mt-1 text-body-2-regular text-text-secondary">
      {pt('progress_' + pending)}
      {result.error ? ' · ' + pt('pollInterrupted') : waiting && reason && reason !== 'CLIENT_STATE_PENDING' &&
        ' · ' + pt(['CLIENT_TASK_CHANGED', 'CLIENT_TASK_MISSING', 'CLIENT_READ_FAILED'].includes(reason) ? reason : 'pollingClient')}
    </div>}
    {state === 'failed' && <div role="alert">{reason === 'ACTION_DENIED' ? pt('controlDenied') : label(reason || 'failed')}</div>}
    <Problem error={action.error} />
  </>;
  return { primary: buttons(true), secondary, feedback, blocked: blocked || !!preview };
}

/** 只提醒仍在下载或排队的任务，已恢复、暂停或已在换种的任务不重复催促。 */
function needsRotationReview(task: Task) {
  return !task.removed && !task.stale && !task.pending_action && !task.switch_state && (task.rotation?.streak ?? 0) >= 3
    && ['downloading', 'pending'].includes(task.download_state) && !task.download_bps;
}

type Filter = typeof filters[number];
type Entry = { task: Task; intent?: never } | { intent: Intent; task?: never };

/** 用下载阶段归类，另为快照失效或有异常的任务保留「需处理」入口。 */
function matches(entry: Entry, filter: Filter): boolean {
  if (filter === 'queueAll') return true;
  if (entry.intent) {
    const waiting = ['queued', 'rechecking', 'acquiring', 'submitting', 'submit_unknown'].includes(entry.intent.submission_state);
    return waiting ? filter === 'queueWaiting' : filter === 'queueIssues';
  }
  const task = entry.task;
  // 已确认移除的任务只留在全部历史中，不参与活跃计数或异常提醒。
  if (task.removed) return false;
  switch (filter) {
    case 'queueActive': return ['downloading', 'checking'].includes(task.download_state);
    case 'queueWaiting': return task.download_state === 'pending';
    case 'queuePaused': return task.download_state === 'paused';
    case 'queueDone': return task.download_state === 'completed';
    // 短暂的同步等待不计入异常，但真实错误仍独立显示；控制权限继续由 stale 限制。
    case 'queueIssues': return (task.switch_state === 'submitted' && !task.pending_action) || needsRotationReview(task) || (task.stale && !task.syncing) || ['error', 'unknown'].includes(task.download_state)
      || ['conflict', 'failed'].includes(task.organization_state) || task.seeding_state === 'tracker_error'
      || task.metadata_state === 'failed';
  }
}

/** 始终优先展示传输任务。按阶段分组，不随速率和完成比例跳动。 */
function priority(entry: Entry) {
  if (entry.task?.removed) return filters.length;
  const rank = (['queueActive', 'queueIssues', 'queueWaiting', 'queuePaused', 'queueDone'] as const)
    .findIndex(filter => matches(entry, filter));
  return rank < 0 ? filters.length - 1 : rank;
}

/** 统一容量与速率的二进制单位。低速时保留小数，避免误报为零。 */
function bytes(value: number) {
  const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB'];
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit++ }
  return Number(value.toFixed(value < 10 ? 2 : 1)) + ' ' + units[unit];
}

/** 仅采用下载器的估时；没有稳定估计时不基于瞬时速度推测。 */
function eta(seconds: number) {
  if (seconds < 60) return pt('etaSeconds', { value: seconds });
  if (seconds < 3600) return pt('etaMinutes', { value: Math.floor(seconds / 60) });
  if (seconds < 86400) return pt('etaHours', { value: Math.floor(seconds / 3600), minutes: Math.floor(seconds / 60) % 60 });
  return pt('etaDays', { value: Math.floor(seconds / 86400), hours: Math.floor(seconds / 3600) % 24 });
}

/** 失联只保留容量和上次进度，排队、校验与完成记录不显示实时下载速度。 */
function Transfer({ task }: { task: Task }) {
  const live = !task.stale && task.download_state === 'downloading';
  const speed = live ? task.download_bps : null;
  if (!task.size_bytes && speed == null) return null;
  return <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption-1-regular tabular-nums text-text-secondary">
    {speed != null && <span className="font-medium text-text-primary">{bytes(speed)}/s</span>}
    {!!task.size_bytes && <span>{bytes(task.size_bytes)}</span>}
    {speed != null && speed > 0 && task.eta_seconds != null && task.eta_seconds > 0 &&
      <span>{eta(task.eta_seconds)}</span>}
  </div>;
}

/** 取一位小数，下载中不能因四舍五入提前显示 100%。缺失快照不虚构进度。 */
function TaskRow({ task, writable }: { task: Task; writable: boolean }) {
  const [open, setOpen] = useState(false);
  const controls = useControls(task, writable);
  const replace = Boolean(!controls.blocked && writable && task.replacement && !task.stale && !task.removed && task.library_id &&
    task.mapping_id && task.downloader_id && task.ownership === 'peach_managed' && !task.asset_ids.length &&
    task.allowed_actions.includes('remove_keep_files') && ['pending', 'downloading', 'paused', 'error'].includes(task.download_state));
  const replacement = useReplacement(task, replace);
  const detail = useRead<Task>(open ? 'tasks/' + enc(task.id) : '', 10000);
  const done = task.download_state === 'completed';
  const active = matches({ task }, 'queueActive');
  const issue = matches({ task }, 'queueIssues');
  const percent = task.progress == null ? null : Math.min(done ? 100 : 99.9, Math.max(0, Math.round(task.progress * 1000) / 10));
  const Icon = issue ? RiErrorWarningLine : done ? RiCheckLine : active ? RiArrowDownLine
    : task.download_state === 'paused' ? RiPauseLine : RiTimeLine;
  const tone = issue ? 'bg-status-rose-background text-status-rose-text' : done ? 'bg-status-lime-background text-status-lime-text'
    : active ? 'bg-status-blue-background text-status-blue-text' : 'bg-background-secondary-default text-text-secondary';
  const name = task.title || task.id;
  // 只有确定可播放的单一资产才可直达，分卷仍由详情逐项核对。
  const href = task.playable && !task.hidden && task.asset_ids.length === 1 ? '/assets/' + task.asset_ids[0] : undefined;
  return <article className="min-w-0 border-t border-separator-border py-4" aria-label={name}>
    <div className={queueRow}>
      <div className="flex min-w-0 items-center gap-3">
        <span className={'hidden size-9 shrink-0 place-items-center rounded-xl sm:grid ' + tone}><Icon size={19} aria-hidden /></span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-w-0 items-center gap-2">
            <strong className="min-w-0 truncate text-body-1-medium text-text-primary" title={name}>
              {href ? <a href={href} className="hover:underline">{name}</a> : name}
            </strong>
            <Chip color={issue ? 'rose' : done ? 'lime' : active ? 'blue' : 'neutral'}>
              {task.removed ? pt('taskRemoved') : task.download_state === 'pending' ? pt('queueWaiting') : label(task.download_state)}
            </Chip>
          </div>
          {!task.removed && <Transfer task={task} />}
        </div>
      </div>
      <div className="flex min-w-0 items-center gap-2">
        {task.removed ? null : done ? <span className="text-caption-1-regular text-text-secondary">
          {label(task.seeding_state)} · {label(task.organization_state)}
        </span> : <>
          <div role="progressbar" aria-label={name} aria-valuenow={percent ?? undefined}
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-background-tertiary-default">
            {percent != null && <div className={'h-full rounded-full ' + (issue ? 'bg-status-rose-text' : 'bg-status-blue-text')}
              style={{ width: percent + '%' }} />}
          </div>
          <span className="min-w-12 text-right text-caption-1-semibold tabular-nums">{percent == null ? '—' : percent + '%'}</span>
        </>}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">
        {controls.primary}
        {replacement.button}
        <Button size="small" variant="ghost" className="bg-transparent text-text-secondary" aria-expanded={!!open} onClick={() => setOpen(!open)}>
          {pt(open ? 'collapse' : 'queueDetails')}
        </Button>
      </div>
    </div>
    {task.hidden && <span className={note}>{pt('hidden')}</span>}
    {!task.removed && task.stale && <span className={note}>{pt(task.syncing ? 'syncing' : 'stale')}</span>}
    {controls.feedback}
    {!task.removed && task.rotation && (task.rotation.count > 0 || (task.rotation.idle_minutes ?? 0) > 0) &&
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption-1-regular text-text-secondary lg:ml-12">
        {!!task.rotation.count && <span>{pt('rotationCount', { count: task.rotation.count })}</span>}
        {!!task.rotation.idle_minutes && <span>{pt('rotationIdle', { minutes: task.rotation.idle_minutes })}</span>}
        {needsRotationReview(task) && <span className="text-status-rose-text">
          {pt('rotationReview', { times: task.rotation.streak })}
        </span>}
      </div>}
    {!task.removed && task.switch_state && !task.pending_action && <p role="status" className={note}>
      {task.switch_state === 'submitted' ? pt('switchReview') : pt('switchPending', { state: label(task.switch_state) })}
    </p>}
    {replacement.panel}
    {/* 控制状态留在行内，文件和关联作品只在展开时读取。 */}
    {open && <div>
      <div className="mt-3 flex min-w-0 flex-col gap-3 rounded-xl bg-background-secondary-default p-4">
        <span className={note}>{[name, task.downloader_label, label(task.ownership)].filter(Boolean).join(' · ')}</span>
        {task.rotation?.last_at && <span className={note}>{pt('rotationLast', { time: date(task.rotation.last_at) })}</span>}
        {!task.removed && <States data={{ ...task, trackers: detail.data?.trackers ?? task.trackers ?? [] }} compact />}
        {controls.secondary}
        <Problem error={detail.error} retry={detail.refetch} />
        {!!detail.data?.files?.length && <strong>{pt('files')}</strong>}
        {detail.data?.files?.map(file => <span className={note} key={file.file_index}>{file.source_rel_path}</span>)}
        {(detail.data?.asset_ids || task.asset_ids).map(id => <PtLineage key={id} id={id} />)}
      </div>
    </div>}
  </article>;
}

const DISPLAY_BATCH = 30;

/** 每次仅查询一次本地摘要。统计、排序和搜索覆盖全队列，分批渲染只限制 DOM 数量。 */
export function PtActivity() {
  const [filter, choose] = useState<Filter>('queueAll');
  const [term, search] = useState('');
  const [tool, show] = useState('');
  const status = useRead<Status>('status', 15000);
  const [limit, setLimit] = useState(DISPLAY_BATCH);
  const feed = useRead<Activity>('activity-downloads?view=queue', 5000);
  const snapshot = feed.data;
  const writable = Boolean(status.data?.writable && !status.error && !feed.error);
  // 请求失败时缓存仍可浏览，但不能继续把旧速度标为实时读数。
  const items = snapshot?.client_tasks?.items || [];
  const tasks = feed.error ? items.map(task => ({ ...task, stale: true, download_bps: null, eta_seconds: null,
    rotation: task.rotation && { ...task.rotation, idle_minutes: null } })) : items;
  const entries: Entry[] = [
    ...(snapshot?.pending_intents ?? []).map(intent => ({ intent })),
    ...tasks.map(task => ({ task })),
  ];
  // 过滤仅在本机内存中进行。不会把输入发给 PT 站，也不会额外占用取种额度。
  const needle = term.trim().toLowerCase();
  const found = entries.filter(({ task, intent }) => !needle || (task
    ? [task.title, task.id, task.downloader_label]
    : [intent.code_key, intent.target_id, status.data?.downloaders.find(d => d.id === intent.downloader_id)?.label])
    .some(value => value?.toLowerCase().includes(needle)));
  // 同组按任务 ID 升序，先展示较早进入队列的任务，避免每轮观测时间变动造成卡片反复换位。
  const results = found.filter(entry => matches(entry, filter)).sort((a, b) =>
    priority(a) - priority(b) || (a.task && b.task ? Number(a.task.id) - Number(b.task.id) : 0));
  const visible = results.slice(0, limit);
  const rates = tasks.filter(t => !t.removed && !t.stale && t.download_state === 'downloading' && t.download_bps != null);
  const speed = rates.reduce((sum, t) => sum + (t.download_bps ?? 0), 0);
  // 首次打开工具后再挂载，避免首屏同时渲染另一整份任务列表；切换时保留草稿。
  const [visited, visit] = useState<string[]>([]);
  const toggle = (name: string) => {
    visit(current => current.includes(name) ? current : [...current, name]);
    show(tool === name ? '' : name);
  };
  if (feed.isPending || (status.isPending && !feed.error)) {
    // 与首屏路由共享静态骨架，仅包含内置翻译和固定样式。
    return <div role="status" aria-label={pt('queueLoading')} dangerouslySetInnerHTML={{ __html: downloadsSkeleton() }} />;
  }
  return <div className="flex min-w-0 flex-col gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h1 className="text-title-1-medium text-text-primary">{pt('queueTitle')}</h1>
        {!feed.error && rates.length > 0 && <span className="inline-flex items-center gap-1 text-body-2-medium tabular-nums text-status-blue-text">
          <RiArrowDownLine size={16} aria-hidden />{bytes(speed)}/s
        </span>}
      </div>
      <div className={row}>
        <Button size="small" variant="secondary" iconOnly aria-label={pt('queueRefresh')} leadingIcon={RiRefreshLine}
          disabled={feed.isFetching} onClick={refreshPt} />
        {status.data?.organizable !== undefined && <Button size="small" variant="secondary" leadingIcon={RiFolderOpenLine}
          aria-expanded={tool === 'organize'} onClick={() => toggle('organize')}>{pt('queueOrganize')}</Button>}
        {writable && <Button size="small" leadingIcon={RiSearchLine} aria-expanded={tool === 'search'}
          onClick={() => toggle('search')}>{pt('queueSearch')}</Button>}
      </div>
    </div>
    {tasks.some(t => t.rotation?.enabled && !t.removed && ['downloading', 'pending'].includes(t.download_state)) &&
      <details className={note}>
        <summary className="cursor-pointer text-text-secondary">{pt('rotationTitle')}</summary>
        <p className="mt-1">{pt('rotationPolicy')}</p>
      </details>}
    <Problem error={feed.error || status.error} retry={refreshPt} />
    {status.data?.mounts?.filter(value => value.state !== 'online').map(value =>
      <p key={value.id} role="status">{pt('mount')} · {value.id} · {label(value.state)}</p>)}
    {/* 搜索与整理保留会话，切换工具不会清空已选的资源或未决提交。 */}
    {visited.includes('search') && writable && <div hidden={tool !== 'search'}><div className={card}><PtSearch /></div></div>}
    {visited.includes('organize') && status.data?.organizable !== undefined && <div hidden={tool !== 'organize'}>
      <Organization tasks={tasks} writable={writable && status.data.organizable} />
    </div>}
    <section aria-label={pt('queueTitle')} className={card}>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <div className="inline-grid w-full min-w-0 grid-cols-3 items-center gap-1 sm:flex sm:w-auto sm:flex-wrap">
          {filters.map(name => <Button key={name} size="small" variant={filter === name ? 'primary' : 'ghost'}
            className={filter === name ? '' : 'bg-transparent text-text-secondary hover:bg-background-tertiary-default'}
            aria-label={pt(name)} aria-pressed={filter === name} onClick={() => { choose(name); setLimit(DISPLAY_BATCH) }}>
            {pt(name)} <span className="ml-1 tabular-nums opacity-75">{snapshot ? entries.filter(entry => matches(entry, name)).length : '—'}</span>
          </Button>)}
        </div>
        <label className="flex h-9 w-full items-center gap-2 rounded-lg border border-separator-border px-3 text-text-secondary focus-within:ring-2 focus-within:ring-border-focus-ring sm:w-64">
          <RiSearchLine size={16} aria-hidden />
          <input type="search" className="min-w-0 flex-1 bg-transparent text-body-2-regular outline-none" value={term}
            aria-label={pt('queueFilter')} placeholder={pt('queueFilter')} onChange={event => { search(event.target.value); setLimit(DISPLAY_BATCH) }} />
        </label>
      </div>
      {snapshot && (needle || results.length > DISPLAY_BATCH) &&
        <span className={note}>{pt('queueShown', { shown: visible.length, total: results.length })}</span>}
      <div className="min-w-0">
        {visible.map(entry => entry.task
          ? <TaskRow key={'task-' + entry.task.id} task={entry.task} writable={writable} />
          : <IntentRow key={'intent-' + entry.intent.intent_id} value={entry.intent} writable={writable}
              destination={status.data?.downloaders.find(item => item.id === entry.intent.downloader_id)?.label} />)}
        {snapshot && !visible.length && !feed.error && <div role="status" className="flex flex-col items-center gap-3 py-10 text-text-secondary">
          <RiArrowDownLine aria-hidden size={28} />
          {pt(entries.length ? 'queueEmpty' : 'noTasks')}
          {(term || filter !== 'queueAll') && <Button size="small" variant="secondary" onClick={() => { search(''); choose('queueAll'); setLimit(DISPLAY_BATCH) }}>
            {pt('queueClear')}</Button>}
        </div>}
      </div>
      {visible.length < results.length && <Button size="small" variant="secondary"
        onClick={() => setLimit(n => n + DISPLAY_BATCH)}>{pt('more')}</Button>}
      {snapshot?.as_of && <span className={note}>{pt('observed')} {date(snapshot.as_of)}</span>}
    </section>
    {writable && status.data?.configurable && <Imports clients={status.data.downloaders} />}
  </div>;
}
