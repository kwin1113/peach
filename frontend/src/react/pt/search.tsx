/** 搜索只在用户操作时向站点发起请求。轮询、翻阅已有结果都只访问本机缓存。 */
import { useEffect, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Input } from '@/components/base/input/input';
import { Button } from '@/components/base/buttons/button';
import { fmtSize } from '@peach/legacy/core';
import { v1Get, v1Send, V1ApiError } from '../../api/v1';
import type { IntentAccepted } from '../../api/v1-types';
import { queryClient } from '../query';
import type { Mapping } from './mappings';
import { Receipt } from './intent';
import { API, block, Choice, choices, date, enc, fields, label, note, type Page, Problem, pt, refreshPt,
  requestKey, row, stack, type Status, useAction, useOptions, useRead, write } from './shared';

interface Search { search_id: string; expires_at: string; library: string; started: number }
interface Candidate {
  candidate_id: string; target_id: string; connection_id: string; site_id: string; release_id: string;
  name: string; transport: 'torrent' | 'magnet'; allowed_actions: string[]; reasons: string[]; match: string;
  size_bytes?: number; seeders?: number; download_factor?: string; promo_end_kind?: string; promo_until?: string;
}
interface Source {
  connection_id: string; status: string; source_cursor?: string | null; received?: number; retry_after_s?: number; reason?: string;
}
interface Results extends Page<Candidate> { revision: number; sources: Source[]; state: string }
interface Submission {
  candidate_id: string; target_id: string; downloader_id: string; mapping_id: string;
  strategy: 'index_in_place' | 'hardlink'; start_mode: string; idempotency_key: string;
}

const pendingKey = 'peach.pt.pending';
const size = (bytes?: number) => bytes ? fmtSize(bytes) : pt('unknown');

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

/** 只有当前媒体库下已启用且有映射的实例可用。切换实例同时重置路径。 */
function Destination({ item, status, library, submit, cancel }: {
  item: Candidate; status: Status; library: string; submit(body: Submission): void; cancel(): void;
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
      {item.transport === 'magnet'
        ? <span className={note}>{pt('magnetStart')}</span>
        : <Choice name="startMode" value={start} options={choices('after_verify', 'hold')} select={setStart} />}
    </div>
    {!clients.length && <span>{pt('noClient')}</span>}
    <p>{item.site_id} → {client?.label} · {directory || selected?.label} · {pt(selected?.auto_hardlink ? 'autoHardlink' : 'inPlace')} · {pt('space')} {size(item.size_bytes)}</p>
    <div className={row}>
      <Button size="small" disabled={!client || !selected} onClick={() => client && selected && submit({
        candidate_id: item.candidate_id, target_id: item.target_id, downloader_id: client.id, mapping_id: selected.id,
        strategy: selected.auto_hardlink ? 'hardlink' : 'index_in_place', start_mode: item.transport === 'magnet' ? 'after_verify' : start, idempotency_key: requestKey(),
      })}>{pt('submit')}</Button>
      <Button size="small" variant="secondary" onClick={cancel}>{pt('back')}</Button>
    </div>
  </div>;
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
function Matches({ search, status, submit }: { search: Search; status: Status; submit(body: Submission): void }) {
  const [selected, select] = useState('');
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
  const items = query.data?.pages.filter(page => page.revision === first.revision).flatMap(page => page.items) || [];
  const next = (source: Source) => action.run(async () => {
    await v1Send(path + '/pages', { connection_id: source.connection_id, source_cursor: source.source_cursor ?? null, idempotency_key: requestKey() });
    await queryClient.invalidateQueries({ queryKey: key });
  });
  return <div className={stack}>
    <strong role="status">{label(first.state)} · {items.length}</strong>
    {first.sources.map(source => <div className={row} key={source.connection_id}>
      <span>{status.connections.find(item => item.id === source.connection_id)?.label || label(source.connection_id)} · {label(source.status)}
        {source.received != null && ' · ' + source.received} {source.reason && label(source.reason)}
        {source.retry_after_s ? pt('retryLater', { seconds: source.retry_after_s }) : null}</span>
      {(source.source_cursor || ['error', 'timeout', 'rate_limited'].includes(source.status)) && source.status !== 'running' &&
        <Button size="small" variant="secondary" disabled={action.busy || query.isFetching} onClick={() => next(source)}>
          {pt(source.status === 'ok' ? 'nextSource' : 'retry')}
        </Button>}
    </div>)}
    <Problem error={action.error} />
    {!items.length && first.state === 'complete' && <p>{pt('empty')}</p>}
    {items.map(item => {
      // 私有站点可能只返回磁力，不能将其当作已授权的公开来源。提交只引用候选和目标。
      const copy = item.transport === 'magnet' && item.allowed_actions.includes('magnet') && /^[0-9a-f]{40}$/i.test(item.release_id);
      const available = item.allowed_actions.includes('select') && (item.transport === 'torrent'
        ? status.connections.some(value => value.id === item.connection_id && value.enabled)
        : copy && item.connection_id === 'magnet');
      return <article className={block} key={item.candidate_id}>
        <strong>{item.site_id} · {item.name}</strong>
        <span>{label(item.transport)} · {size(item.size_bytes)} · {pt('seeders')} {item.seeders ?? pt('unknown')}
          {' · '}{pt('factor')} {item.download_factor == null ? pt('unknown') : item.download_factor + '×'}
          {' · '}{item.promo_end_kind === 'fixed' ? date(item.promo_until) : label(item.promo_end_kind)}</span>
        <span className={note}>{[label(item.match), ...item.reasons.map(label)].join(' · ')}</span>
        {copy && <Magnet hash={item.release_id} />}
        {available && (item.candidate_id === selected
          ? <Destination status={status} item={item} library={search.library} submit={submit} cancel={() => select('')} />
          : <div><Button size="small" variant="secondary" onClick={() => select(item.candidate_id)}>{pt('select')}</Button></div>)}
      </article>;
    })}
    {query.hasNextPage && <Button size="small" variant="secondary" disabled={query.isFetching} onClick={() => query.fetchNextPage()}>{pt('more')}</Button>}
  </div>;
}

/** 作品浮窗和空库时的任务中心共享搜索入口。离开页面即销毁轮询。 */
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
    <form className={stack} onSubmit={event => { event.preventDefault(); if (!disabled) void start() }}>
      <div className={fields}>
        <Input label={pt('query')} value={term} onChange={setTerm} />
        <Choice name="library" value={target} options={data.libraries} select={setLibrary} />
        <Choice name="queryType" value={queryType} options={choices('code', 'text')} select={setQueryType} />
        <Choice name="scope" value={scope} options={choices('all', 'pt', 'magnet')} select={setScope} />
      </div>
      <div className={row}>
        <Button size="small" type="submit" disabled={disabled}>{pt('search')}</Button>
        {!target && <span>{pt('noLibrary')}</span>}
        {action.busy && <span role="status">{pt('running')}</span>}
      </div>
    </form>
    <Problem error={action.error || submit.action.error} />
    {submit.recovery}
    {submit.receipt ? <Receipt accepted={submit.receipt} /> : search && !submit.waiting &&
      <Matches key={search.search_id} search={search} status={data} submit={submit.submit} />}
  </section>;
}
