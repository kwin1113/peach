/** 订阅与已持久化决策各自使用独立游标。翻页时保留前页，重新进入时回到最新快照。 */
import { StatusLabel } from '../../components/status-label';
import { useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Button } from '@/components/base/buttons/button';
import { fmtSize } from '@peach/legacy/core';
import { v1Get } from '../../../api/v1';
import { API, block, entry, headline, date, enc, label, note, type Page, Problem, pt, row,
  type Status, useAction, useRead, write } from '../shared';
import { type Rule, sourceName, Summary } from './rule';

export interface Subscription {
  id: string; revision: number; enabled: boolean; mode: 'auto' | 'notify'; preview_valid: boolean;
  rule: Rule; pending_count: number; next_run_at?: string; previewed_at?: string; object_label?: string;
  target_counts?: { satisfied: number; in_progress: number; missing: number; review: number };
  coverage: Record<string, { page?: number; complete?: boolean; watermark?: string; reason?: string }>;
}
interface Decision {
  id: string; rule_revision: number; outcome: string; reason_code: string; decided_at: string; rule?: Rule;
  connection_id?: string; title?: string; code?: string; target_id?: string; intent_id?: string; size_bytes?: number;
}

/** 查询参数已经包含库 ID 时追加游标，不能覆盖库过滤条件。 */
function usePages<T>(path: string) {
  return useInfiniteQuery({
    queryKey: ['pt', path], initialPageParam: '', retry: false, gcTime: 0, refetchInterval: 15000,
    queryFn: ({ pageParam, signal }) => v1Get<Page<T>>(API + path +
      (pageParam ? (path.includes('?') ? '&' : '?') + 'cursor=' + enc(pageParam) : ''), signal),
    getNextPageParam: page => page.next_cursor || undefined,
  });
}

/** 决策绑定当时规则快照，不能用当前版本补写旧条件。 */
function Audit({ path, status }: { path: string; status: Status }) {
  const detail = useRead<Subscription>(path, 15000);
  const log = usePages<Decision>(path + '/decisions');
  const current = detail.data;
  const rows = log.data?.pages.flatMap(page => page.items);
  return <section className={block}>
    <Problem error={detail.error} retry={detail.refetch} />
    {current && <>
      <Summary rule={current.rule} name={current.object_label} status={status} />
      <p className={note}>{pt('lastPreview')} · {date(current.previewed_at)}</p>
      {Object.entries(current.coverage).map(([key, item]) => {
        const [source, code] = key.split(':');
        return <p key={key} className={note}>{sourceName(status, source)} {code} · {pt('subPage')} {item.page ?? '—'}
          {' · '}{item.reason ? label(item.reason) : pt(item.complete ? 'complete' : 'partial')}
          {item.watermark && ' · ' + item.watermark}</p>;
      })}
    </>}
    <Problem error={log.error} retry={log.refetch} />
    {rows?.length === 0 && <p>{pt('noDecisions')}</p>}
    {rows?.map(event => <article className={block} key={event.id}>
      <strong>{label(event.outcome)} · {label(event.reason_code)}</strong>
      <p>{event.code} {event.title} {event.connection_id && sourceName(status, event.connection_id)}
        {event.size_bytes != null && ' · ' + fmtSize(event.size_bytes)}</p>
      <p className={note}>{date(event.decided_at)} · v{event.rule_revision}
        {event.target_id && ' · ' + pt('targetId') + ' #' + event.target_id}
        {event.intent_id && ' · ' + pt('intentId') + ' #' + event.intent_id}</p>
      {event.rule && <details><summary className="cursor-pointer">{pt('ruleSnapshot')}</summary>
        <Summary status={status} rule={event.rule} />
      </details>}
    </article>)}
    {log.hasNextPage && <Button size="small" variant="secondary" disabled={log.isFetching}
      onClick={() => log.fetchNextPage()}>{pt('more')}</Button>}
  </section>;
}

interface Actions { status: Status; edit(rule: Subscription): void }

/** 直接恢复仅限预览有效的提醒规则。自动规则需重新核对下载范围、额度与权限。 */
function Entry({ data, status, edit }: Actions & { data: Subscription }) {
  const action = useAction();
  const [open, show] = useState(false);
  const path = 'subscriptions/' + enc(data.id);
  const counts = data.target_counts;
  const object = data.rule.object;
  const toggle = () => action.run(async () => {
    await write(path, { expected_revision: data.revision, enabled: !data.enabled }, 'PATCH');
  });
  return <article className={entry}>
    <div className={row}>
      <h4 className={headline}>{data.object_label || (object.type === 'work' ? object.code : pt('performer') + ' #' + object.id)}</h4>
      <StatusLabel tone={data.enabled ? 'success' : 'neutral'}>{pt(data.enabled ? 'enabled' : 'paused')}</StatusLabel>
      <span className={note}>v{data.revision} · {label(data.rule.history)} · {label(data.mode)}</span>
    </div>
    {counts && <p>{pt('satisfied')} {counts.satisfied} · {pt('in_progress')} {counts.in_progress} · {pt('subMissing')} {counts.missing} · {pt('subReview')} {counts.review}</p>}
    <p className={note}>{pt('pendingCount')} {data.pending_count}
      {data.next_run_at && ' · ' + pt('nextRun') + ' ' + date(data.next_run_at)}</p>
    {!data.preview_valid && <p>{pt('staleRule')}</p>}
    <div className={row}>
      <Button size="small" variant="secondary" aria-expanded={open} onClick={() => show(!open)}>{pt(open ? 'collapse' : 'decisions')}</Button>
      {status.writable && <>
        <Button size="small" variant="secondary" disabled={action.busy} onClick={() => edit(data)}>{pt('editRule')}</Button>
        {(data.enabled || (data.preview_valid && data.mode === 'notify')) &&
          <Button size="small" variant="secondary" disabled={action.busy} onClick={toggle}>{pt(data.enabled ? 'pauseRule' : 'resumeRule')}</Button>}
      </>}
    </div>
    <Problem error={action.error} />
    {open && <Audit path={path} status={status} />}
  </article>;
}

/** 列表和编辑器分开挂载，避免后台刷新时偷偷替换用户正在编辑的修订号。 */
export function Subscriptions({ status, library, performerId, edit }: Actions & { library: string; performerId?: number }) {
  const list = usePages<Subscription>('subscriptions?library_id=' + enc(library));
  const items = list.data?.pages.flatMap(page => page.items).filter(item =>
    !performerId || (item.rule.object.type === 'performer' && item.rule.object.id === performerId));
  return <>
    <Problem error={list.error} retry={list.refetch} />
    {!list.hasNextPage && items?.length === 0 && <p className={note}>{pt('noSubscriptions')}</p>}
    {!!items?.length && status.writable && <p className={note}>{pt('pausedHelp')}</p>}
    {items?.map(data => <Entry key={data.id} data={data} status={status} edit={edit} />)}
    {list.hasNextPage && <Button size="small" variant="secondary" disabled={list.isFetching}
      onClick={() => list.fetchNextPage()}>{pt('more')}</Button>}
  </>;
}
