/** 搜索只在用户操作时向站点发起请求。轮询、翻阅已有结果都只访问本机缓存。 */
import { useEffect, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Input } from '@/components/base/input/input';
import { Button } from '@/components/base/buttons/button';
import { v1Get, v1Send, V1ApiError } from '../../api/v1';
import type { IntentAccepted } from '../../api/v1-types';
import { queryClient } from '../query';
import { Receipt } from './intent';
import { API, block, Choice, choices, date, enc, fields, label, note, Problem, pt, refreshPt,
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
function Matches({ search, status, submit }: { search: Search; status: Status; submit(body: Submission): void }) {
  const [selected, select] = useState('');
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
  const all = query.data?.pages.filter(page => page.revision === first.revision).flatMap(page => page.items) || [];
  const items = rankLabels(order.length ? qualityOrder(all) : all, order);
  // 页面修订后只接受仍然有效的候选，防止旧勾选在权限变化后被提交。
  const options = items.filter(item => available(item, status));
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
    {!items.length && first.state === 'complete' && <p>{pt(order.length ? 'labelEmpty' : 'empty')}</p>}
    <LabelPriority items={all} value={order} change={next => {
      // 只替换已选作品的版本，不能因切换标签自动扩大手动勾选的作品范围。
      const targets = new Set(picked.map(item => item.target_id));
      setOrder(next);
      pick(chooseOne(rankLabels(next.length ? qualityOrder(all) : all, next)
        .filter(item => targets.has(item.target_id) && available(item, status) && item.match === 'exact')));
    }} />
    {controls}
    {options.length > chooseOne(options).length && <span className={note}>{pt('batchVersions')}</span>}
    {items.map(item => {
      // 私有站点可能只返回磁力，不能将其当作已授权的公开来源。提交只引用候选和目标。
      const copy = item.transport === 'magnet' && item.allowed_actions.includes('magnet') && /^[0-9a-f]{40}$/i.test(item.release_id);
      const selectable = available(item, status);
      return <article className={block} key={item.candidate_id}>
        <label className={row}>
          {selectable && <input type="checkbox" className="size-4 shrink-0 cursor-pointer"
            checked={picked.some(value => value.candidate_id === item.candidate_id)}
            onChange={() => pick(toggleOne(picked, item))} />}
          <strong>{item.site_id} · {item.name}</strong>
        </label>
        <SiteLabels item={item} />
        <span>{label(item.transport)} · {size(item.size_bytes)} · {pt('seeders')} {item.seeders ?? pt('unknown')}
          {' · '}{pt('factor')} {item.download_factor == null ? pt('unknown') : item.download_factor + '×'}
          {' · '}{item.promo_end_kind === 'fixed' ? date(item.promo_until) : label(item.promo_end_kind)}</span>
        <span className={note}>{[label(item.match), ...item.reasons.map(label)].join(' · ')}</span>
        {copy && <Magnet hash={item.release_id} />}
        {selectable && !picked.length && (item.candidate_id === selected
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
    <form className={stack} onSubmit={event => { event.preventDefault(); if (!disabled) void start() }}>
      <div className={fields}>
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
