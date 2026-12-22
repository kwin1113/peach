import { FormatPicker, VrBadge, formatMatches, formatFiltered, type FormatMode } from '../components/video-format';
/** 搜索只在用户操作时向站点发起请求。轮询、翻阅已有结果都只访问本机缓存。 */
import { useEffect, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { Note } from '../components/note';
import { StatusLabel, CountBadge } from '../components/status-label';
import { Input } from '@/components/base/input/input';
import { Button } from '@/components/base/buttons/button';
import { v1Get, v1Send, V1ApiError } from '../../api/v1';
import type { IntentAccepted } from '../../api/v1-types';
import { queryClient } from '../query';
import type { Task } from './tasks';
import { Receipt } from './intent';
import { API, block, Choice, choices, date, enc, headline, caption, label, note, Problem, pt, refreshPt,
  requestKey, row, stack, type Status, useAction, useRead, write } from './shared';

import { Destination, size, summary } from './destination';
import { available, chooseOne, toggleOne, type Candidate, type Search, type Results, type Source, type Submission } from './batch-selection';
import { LabelPriority, SiteLabels } from './site-labels';
import { qualityOrder, rankLabels } from './batch-selection';
import { BatchButton } from './batch';
import { BatchRecovery } from './batch-submit';

const pendingKey = 'peach.pt.pending';

/** 仅保留未决提交的关联 ID，刷新恢复时只允许查回，不自动重发。 */
function remembered(): Submission | undefined {
  try { return JSON.parse(sessionStorage.getItem(pendingKey) || 'null') || undefined }
  catch { return undefined }
}

/** 先写入原请求键再发单。只有查无记录才允许手动用原键重试。 */
function useSubmit() {
  const action = useAction();
  const [pending, setPending] = useState(remembered);
  const [missing, setMissing] = useState(false);
  const [receipt, setReceipt] = useState<IntentAccepted>();
  const clear = () => {
    setPending(undefined);
    setMissing(false);
    sessionStorage.removeItem(pendingKey);
  };
  const accept = (result: IntentAccepted) => {
    if (!result?.intent_id) throw new Error();
    setReceipt(result);
    clear();
    refreshPt();
  };
  const lookup = async (body: Submission) => {
    setMissing(false);
    try {
      accept(await v1Send<IntentAccepted>(API + 'intents/lookup', { idempotency_key: body.idempotency_key }));
    } catch (error) {
      if (error instanceof V1ApiError && error.status === 404) setMissing(true);
      else throw error;
    }
  };
  const submit = (body: Submission) => action.run(async () => {
    sessionStorage.setItem(pendingKey, JSON.stringify(body));
    setPending(body);
    setMissing(false);
    try { accept(await write<IntentAccepted>('intents', body)) }
    catch (error) {
      if (error instanceof V1ApiError && error.status < 500 && error.messageCode) {
        clear();
        throw error;
      }
      await lookup(body);
    }
  });
  return { action, submit, waiting: Boolean(pending), receipt, reset: () => setReceipt(undefined), recovery: pending && <div className={row}>
    <span role="status">{pt(missing ? 'notFound' : 'recheckingHint')}</span>
    {!action.busy && <Button size="small" variant="secondary" onClick={() => action.run(() => lookup(pending))}>{pt('lookup')}</Button>}
    {missing && <>
      <Button size="small" disabled={action.busy} onClick={() => submit(pending)}>{pt('retryOriginal')}</Button>
      <Button size="small" variant="secondary" disabled={action.busy} onClick={clear}>{pt('reselect')}</Button>
    </>}
  </div> };
}

/** 复制磁力只使用纯哈希，避免把跟踪参数带入剪贴板。 */
function Magnet({ hash }: { hash: string }) {
  const [copied, setCopied] = useState(false);
  const action = useAction();
  const link = 'magnet:?xt=urn:btih:' + hash;
  return <div className={row}>
    <Button size="small" variant="secondary" onClick={() => action.run(async () => {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    })}>{pt(copied ? 'copied' : 'copyMagnet')}</Button>
    {action.error ? <code>{link}</code> : null}
  </div>;
}

/** 二种游标各自处理。修订变化后由首屏开始重读，选择仅以候选 ID 保留。 */
function Matches({ search, status, submit, replace }: {
  search: Search; status: Status; submit?(body: Submission): void; replace?: Task;
}) {
  const [selected, select] = useState('');
  const [format, setFormat] = useState<FormatMode>('exclude_vr');
  const [order, setOrder] = useState<string[]>([]);
  const [selection, setSelection] = useState<string[]>([]);
  const [expired, setExpired] = useState(false);
  const action = useAction();
  const path = API + 'search/' + enc(search.search_id);
  const key = ['pt-search', search.search_id];
  useEffect(() => {
    const timer = setTimeout(() => setExpired(true), Math.max(0, Date.parse(search.expires_at) - Date.now()));
    return () => clearTimeout(timer);
  }, [search]);
  const query = useInfiniteQuery({
    queryKey: key, initialPageParam: '', gcTime: 0, retry: false, enabled: !expired,
    queryFn: ({ pageParam, signal }) => v1Get<Results>(path + (pageParam ? '?cursor=' + enc(pageParam) : ''), signal),
    getNextPageParam: last => last.next_cursor || undefined,
    refetchInterval: current => current.state.error || current.state.data?.pages[0].state !== 'running'
      ? false : Date.now() - search.started < 10000 ? 2000 : 5000,
  });
  const first = query.data?.pages[0];
  if (expired) return <span>{pt('expired')}</span>;
  if (query.error) return <Problem error={query.error} retry={query.refetch} />;
  if (!first) return <span role="status">{pt('running')}</span>;
  const raw = query.data?.pages.filter(page => page.revision === first.revision).flatMap(page => page.items) || [];
  // 先排除不选的格式，后续推荐、反选、换种与复核只能接触筛后的候选。
  const all = raw.filter(item => formatMatches(item, format));
  const original = replace?.replacement;
  // 换种只接受同一目标被原下载占用的 PT 发布，未知做种人数排在最后。
  const items = original ? all.filter(item => item.target_id === original.target_id && item.transport === 'torrent'
    && item.match === 'exact' && item.reasons.length === 1 && item.reasons[0] === 'IN_PROGRESS'
    && (item.site_id !== original.site_id || item.release_id !== original.release_id)
    && status.connections.some(c => c.enabled && c.id === item.connection_id))
    .sort((a, b) => (b.seeders ?? -1) - (a.seeders ?? -1))
    : rankLabels(order.length ? qualityOrder(all) : all, order);
  // 页面修订后只接受仍然有效的候选，防止旧勾选在权限变化后被提交。
  const options = replace ? [] : items.filter(item => available(item, status));
  const picked = chooseOne(options.filter(item => selection.includes(item.candidate_id)));
  const pick = (next: Candidate[]) => {
    select('');
    setSelection(next.map(item => item.candidate_id));
  };
  const controls = options.length > 0 && <div className={row}>
    <Button size="small" variant="secondary" onClick={() => pick(chooseOne(options, picked))}>{pt('batchAll')}</Button>
    <Button size="small" variant="secondary" onClick={() => pick(chooseOne(options, picked, true))}>{pt('batchInvert')}</Button>
    <span className={note}>{summary(picked)}</span>
    <BatchButton expires={Date.parse(search.expires_at)} items={picked} library={search.library} done={() => pick([])} />
  </div>;
  const next = (source: Source) => action.run(async () => {
    await v1Send(path + '/pages', { connection_id: source.connection_id, source_cursor: source.source_cursor ?? null, idempotency_key: requestKey() });
    await queryClient.invalidateQueries({ queryKey: key });
  });
  return <div className={stack}>
    <FormatPicker value={format} change={mode => { setFormat(mode); pick([]) }} />
    <div role="status" className={row}>
      <strong className={headline}>{label(first.state)}</strong><CountBadge value={items.length} />
    </div>
    {first.sources.map(source => <div className={row} key={source.connection_id}>
      <span className={note}>{status.connections.find(item => item.id === source.connection_id)?.label || label(source.connection_id)} · {label(source.status)}
        {source.received != null && ' · ' + source.received} {source.reason && label(source.reason)}
        {source.retry_after_s ? pt('retryLater', { seconds: source.retry_after_s }) : null}</span>
      {(source.source_cursor || ['error', 'timeout', 'rate_limited'].includes(source.status)) && source.status !== 'running' &&
        <Button size="small" variant="secondary" disabled={action.busy || query.isFetching} onClick={() => next(source)}>
          {pt(source.status === 'ok' ? 'nextSource' : 'retry')}
        </Button>}
    </div>)}
    <Problem error={action.error} />
    {!items.length && first.state !== 'running' && <Note tone="neutral">{raw.length && !all.length ? formatFiltered() : pt(replace ? 'switchEmpty' : order.length ? 'labelEmpty' : 'empty')}</Note>}
    {!replace && <LabelPriority items={all} value={order} change={next => {
      // 只替换已选作品的版本，不能因切换标签自动扩大手动勾选的作品范围。
      const targets = new Set(picked.map(item => item.target_id));
      setOrder(next);
      pick(chooseOne(rankLabels(next.length ? qualityOrder(all) : all, next)
        .filter(item => targets.has(item.target_id) && available(item, status) && item.match === 'exact')));
    }} />}
    {controls}
    {options.length > chooseOne(options).length && <span className={note}>{pt('batchVersions')}</span>}
    {items.map(item => {
      // 私有站点可能只返回磁力，不能将其当作已授权的公开来源。提交只引用候选和目标。
      const copy = item.transport === 'magnet' && item.allowed_actions.includes('magnet') && /^[0-9a-f]{40}$/i.test(item.release_id);
      const selectable = !replace && available(item, status);
      return <article className={block} key={item.candidate_id}>
        <div className={row}>
          {selectable ? <Checkbox isSelected={picked.some(value => value.candidate_id === item.candidate_id)}
            onChange={() => pick(toggleOne(picked, item))} className="min-w-0 wrap-anywhere">
            <strong className="text-body-medium">{item.name}</strong>
          </Checkbox> : <strong className="text-body-medium">{item.name}</strong>}
          <StatusLabel>{item.site_id}</StatusLabel><VrBadge inline item={item} />
        </div>
        <SiteLabels item={item} />
        <span className={caption}>{label(item.transport)} · {size(item.size_bytes)} · {pt('seeders')} {item.seeders ?? pt('unknown')}
          {' · '}{pt('factor')} {item.download_factor == null ? pt('unknown') : item.download_factor + '×'}
          {' · '}{item.promo_end_kind === 'fixed' ? date(item.promo_until) : label(item.promo_end_kind)}</span>
        {replace ? <ReplacementChoice task={replace} item={item} selected={selected} select={select} />
          : <span className={note}>{[label(item.match), ...item.reasons.map(label)].join(' · ')}</span>}
        {copy && <Magnet hash={item.release_id} />}
        {submit && selectable && !picked.length && (item.candidate_id === selected
          ? <Destination status={status} items={[item]} library={search.library} submit={bodies => submit(bodies[0])} cancel={() => select('')} />
          : <div><Button size="small" variant="secondary" onClick={() => select(item.candidate_id)}>{pt('select')}</Button></div>)}
      </article>;
    })}
    {options.length > 4 && controls}
    {query.hasNextPage && <Button size="small" variant="secondary" disabled={query.isFetching} onClick={() => query.fetchNextPage()}>{pt('more')}</Button>}
  </div>;
}

/** 作品浮窗和独立下载页共享搜索入口。离开页面即销毁轮询。 */
export function PtSearch({ initial = '', libraryId, codeDialog = false }: {
  initial?: string; libraryId?: string; codeDialog?: boolean;
}) {
  const status = useRead<Status>('status', 15000);
  const [term, setTerm] = useState(initial);
  const [queryType, setQueryType] = useState(codeDialog || initial ? 'code' : 'text');
  const [scope, setScope] = useState(codeDialog ? 'pt' : 'all');
  const [library, setLibrary] = useState('');
  const [search, setSearch] = useState<Search>();
  const submit = useSubmit();
  const action = useAction();
  const data = status.data;
  if (!data || status.error) return <Problem error={status.error} retry={status.refetch} />;
  if (!data.writable) return null;
  const target = data.libraries.find(item => item.id === (library || libraryId))?.id || data.libraries[0]?.id || '';
  const start = () => action.run(async () => {
    submit.reset();
    setSearch(undefined);
    const result = await v1Send<Search>(API + 'search', { library_id: target, query: term.trim(),
      query_type: queryType, scope, idempotency_key: requestKey() });
    void queryClient.invalidateQueries({ queryKey: ['pt-search', result.search_id] });
    setSearch({ ...result, library: target, started: Date.now() });
  });
  const disabled = !term.trim() || !target || action.busy || submit.waiting;
  return <section className={stack}>
    {/* 回车只启动搜索；下载控件在表单外，仍须单独选择并确认。 */}
    <form className={'@container ' + stack} onSubmit={event => { event.preventDefault(); if (!disabled) void start() }}>
      {/* 无论嵌入下载页还是窄弹窗，关键词和目标库、查询方式和范围始终成对排列。 */}
      <div className="inline-grid w-full min-w-0 grid-cols-1 items-end gap-3 @lg:grid-cols-2 @5xl:grid-cols-4">
        <Input label={pt('query')} value={term} onChange={setTerm} />
        <Choice name="library" value={target} options={data.libraries} select={setLibrary} />
        <Choice name="queryType" value={queryType} options={choices('code', 'text')} select={setQueryType} />
        <Choice name="scope" value={scope} options={choices('all', 'pt', 'magnet')} select={setScope} />
      </div>
      <div className={row}>
        <Button size="small" type="submit" disabled={disabled}>{pt('search')}</Button>
        <BatchButton library={target} disabled={!target || action.busy || submit.waiting} />
        {!target && <span>{pt('noLibrary')}</span>}
        {action.busy && <span role="status">{pt('running')}</span>}
      </div>
    </form>
    <Problem error={action.error || submit.action.error} />
    {submit.recovery}
    <BatchRecovery />
    {submit.receipt ? <Receipt accepted={submit.receipt} /> : search && !submit.waiting &&
      <Matches key={search.search_id} search={search} status={data} submit={submit.submit} />}
  </section>;
}

/** 只从按钮事件发起搜索，任务轮询、网络恢复和组件重新挂载都不会消耗站点额度。 */
export function useReplacement(task: Task, enabled: boolean) {
  const [open, setOpen] = useState(false);
  useEffect(() => { if (!enabled) setOpen(false) }, [enabled]);
  const [search, setSearch] = useState<Search>();
  const action = useAction();
  const start = () => action.run(async () => {
    if (!task.library_id || !enabled) return;
    setOpen(true);
    setSearch(undefined);
    const result = await v1Send<Search>(API + 'search', { library_id: task.library_id, query: task.title,
      query_type: 'code', scope: 'pt', idempotency_key: requestKey() });
    setSearch({ ...result, library: task.library_id, started: Date.now() });
  });
  const button = enabled && <Button size="small" variant="secondary" aria-expanded={open}
    disabled={action.busy && !open} onClick={() => open ? setOpen(false) : start()}>
    {pt(open ? 'switchCancel' : 'switchTorrent')}
  </Button>;
  const panel = enabled && open && <section className={'mt-1 rounded-xl bg-background-primary-default p-4 ' + stack}>
    <div className={row}>
      <strong className="flex-1">{pt('switchTitle', { code: task.title })}</strong>
      <Button size="small" variant="secondary" disabled={action.busy} onClick={start}>{pt('switchAgain')}</Button>
    </div>
    <span className={note}>{pt('switchHint')}</span>
    {action.busy && <span role="status">{pt('running')}</span>}
    <Problem error={action.error} />
    {search && <Alternatives key={search.search_id} search={search} task={task} />}
  </section>;
  return { button, panel };
}

/** 仅展开的面板订阅来源状态，避免为每一行重复轮询。 */
function Alternatives({ search, task }: { search: Search; task: Task }) {
  const status = useRead<Status>('status');
  if (!status.data || status.error) return <Problem error={status.error} retry={status.refetch} />;
  return <Matches search={search} status={status.data} replace={task} />;
}

interface SwitchPreview {
  confirmation_id: string; expires_at: string;
  impact: { keep_files: boolean; asset_ids: number[]; file_count: number; remote_change: boolean };
}

/** 确认只发送一次换种意图。旧种移除由服务端核实新任务后执行，浏览器不串联两个写命令。 */
function ReplacementChoice({ task, item, selected, select }: {
  task: Task; item: Candidate; selected: string; select(id: string): void;
}) {
  const action = useAction();
  const [ticket, setTicket] = useState<SwitchPreview & { revision: number }>();
  const [accepted, setAccepted] = useState<IntentAccepted>();
  const [unknown, setUnknown] = useState('');
  const current = selected === item.candidate_id;
  const preview = () => action.run(async () => {
    const result = await v1Send<SwitchPreview>(API + 'tasks/' + enc(task.id) + '/preview',
      { action: 'remove_keep_files', expected_revision: task.revision });
    if (!result.impact.keep_files || !result.impact.remote_change || result.impact.asset_ids.length) throw new Error();
    setTicket({ ...result, revision: task.revision });
    select(item.candidate_id);
  });
  // 响应丢失只查原键，不自动重投或再次取种。一次性预览票据不写浏览器存储。
  const lookup = async (key: string) => {
    setAccepted(await v1Send<IntentAccepted>(API + 'intents/lookup', { idempotency_key: key }));
    setUnknown('');
    refreshPt();
  };
  const confirm = () => action.run(async () => {
    if (!ticket || !current || ticket.revision !== task.revision || !(Date.parse(ticket.expires_at) > Date.now())) return;
    const key = requestKey();
    try {
      setAccepted(await write<IntentAccepted>('intents', {
        candidate_id: item.candidate_id, target_id: item.target_id, downloader_id: task.downloader_id,
        mapping_id: task.mapping_id, strategy: 'index_in_place', start_mode: 'after_verify', idempotency_key: key,
        replacement: { task_id: Number(task.id), expected_revision: task.revision, confirmation_id: ticket.confirmation_id },
      }));
    } catch (error) {
      if (error instanceof V1ApiError && error.status < 500) throw error;
      setUnknown(key);
      await lookup(key);
    }
  });
  if (accepted) return <span role="status">{pt('switchSent')}</span>;
  if (unknown) return <div className={row}>{pt('uncertain')}
    <Button size="small" disabled={action.busy} onClick={() => action.run(() => lookup(unknown))}>{pt('lookup')}</Button>
  </div>;
  return <>
    {current && ticket ? <>
      <span className="text-body-2-regular text-text-primary">{pt('switchWarning')}</span>
      <div className={row}>
        {ticket.revision === task.revision && Date.parse(ticket.expires_at) > Date.now()
          ? <Button size="small" disabled={action.busy} onClick={confirm}>{pt('switchConfirm')}</Button>
          : <span>{pt('expired')}</span>}
        <Button size="small" variant="secondary" disabled={action.busy} onClick={() => select('')}>{pt('back')}</Button>
      </div>
    </> : !selected && <div><Button size="small" variant="secondary" disabled={action.busy} onClick={preview}>
      {pt('switchSelect')}</Button></div>}
    <Problem error={action.error} />
  </>;
}
