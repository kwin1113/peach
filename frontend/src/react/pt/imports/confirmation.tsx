/** 接管使用一次性确认票。票据和原键只保存在当前组件内，不能进入查询缓存。 */
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/base/buttons/button';
import { v1Get } from '../../../api/v1';
import type { OperationStatus, Ownership } from '../../../api/v1-types';
import { API, block, date, enc, label, note, Problem, pt, refreshPt, row } from '../shared';

export interface Selection { candidate_id: string; ownership: Ownership; actions?: string[] }
export interface Ticket {
  confirmation_id: string; expires_at: string;
  impact: { total: number; observe: number; index: number; manage: number; actions: string[];
    shared_files: string[]; affected_tasks: string[] };
}
type Receipt = Omit<OperationStatus, 'results'> & {
  results: { candidate_id: string; task_id?: string; state: string; ownership: Ownership; reason?: string }[];
};
export const access = {
  adopted_observe: 'importObserve', adopted_index: 'importIndex', adopted_manage: 'importManage',
} as const;
export const controls = ['start', 'stop', 'verify', 'remove_keep_files'];

/** 时钟恢复或后台标签节流时仍在实际提交前检查有效期。 */
export function useExpiry(deadline?: string) {
  const [, wake] = useState(0);
  const end = deadline ? Date.parse(deadline) : Infinity;
  useEffect(() => {
    if (!Number.isFinite(end)) return;
    const id = setTimeout(() => wake(count => count + 1), Math.max(0, end - Date.now()));
    return () => clearTimeout(id);
  }, [end]);
  return !(end > Date.now());
}

/** 额外比对返回的影响摘要，既不签收多余权限，也不把缺项当作完整授权。 */
export function matches(items: Selection[], { impact }: Ticket) {
  const count = (level: Ownership) => items.filter(item => item.ownership === level).length;
  const granted = new Set(items.flatMap(item => item.actions || []));
  return items.length === impact.total && count('adopted_observe') === impact.observe &&
    count('adopted_index') === impact.index && count('adopted_manage') === impact.manage &&
    impact.actions.every(action => granted.has(action)) && [...granted].every(action => impact.actions.includes(action));
}

/** 管理权限逐任务列明，不能只显示多项操作的并集。 */
export function Review({ ticket, choices, title, client }: {
  ticket: Ticket; choices: Selection[]; title(id: string): string; client: string;
}) {
  const { impact } = ticket;
  return <section role="alert" className={block}>
    <strong>{client} · {pt('importReview')}</strong>
    <p>{pt('importScopeCount', { observe: impact.observe, index: impact.index, manage: impact.manage })}</p>
    {choices.map(value => <p key={value.candidate_id}>
      {title(value.candidate_id)} · {label(value.ownership)}
      {value.actions?.map(action => ' · ' + label(action))}
    </p>)}
    {!!impact.shared_files.length && <p>{pt('importShared')} · {impact.shared_files.join(' · ')}</p>}
    {!!impact.affected_tasks.length && <p>{pt('importAffected')} · {impact.affected_tasks.join(' · ')}</p>}
    <span className={note}>{pt('validUntil')} {date(ticket.expires_at)}</span>
  </section>;
}

/** 202 只表示已受理。结果未知或查回失败时只开放回读，不重发操作。 */
export function Results({ operation, title, reset }: { operation: string; title(id: string): string; reset(): void }) {
  const result = useQuery({
    queryKey: ['pt-operation', operation], gcTime: 0, retry: false,
    queryFn: ({ signal }) => v1Get<Receipt>(API + 'operations/' + enc(operation), signal),
    refetchInterval: query => ['pending', 'running'].includes(query.state.data?.state || '') ? 2000 : false,
  });
  const value = result.data;
  const done = !!value && ['succeeded', 'failed', 'partial', 'cancelled'].includes(value.state);
  useEffect(() => { if (done) refreshPt() }, [done]);
  return <section className={block} role="status">
    <strong>{pt('importReceipt')} · {label(value?.state || 'pending')}</strong>
    <Problem error={result.error} retry={result.refetch} />
    {value?.reason && <p>{label(value.reason)}</p>}
    {value?.results.map(item => <p key={item.candidate_id}>
      {title(item.candidate_id)} · {label(item.state)} · {label(item.ownership)}
      {item.task_id && ' · ' + pt('task') + ' #' + item.task_id}
      {item.reason && ' · ' + label(item.reason)}
    </p>)}
    {value?.results.some(item => item.ownership === 'adopted_index' && item.state === 'succeeded') &&
      <p className={note}>{pt('importStabilizing')}</p>}
    <div className={row}>
      {done && <Button size="small" variant="secondary" onClick={reset}>{pt('importAgain')}</Button>}
      {value?.state === 'unknown' && <Button size="small" variant="secondary" onClick={() => result.refetch()}>{pt('reconcile')}</Button>}
    </div>
  </section>;
}
