/** 每条投递都走现有意图接口。浏览器只暂存未决请求的 ID，不存标题、链接或凭据。 */
import { useEffect, useState } from 'react';
import { Button, ButtonLink } from '@/components/base/buttons/button';
import { v1Send, V1ApiError } from '../../api/v1';
import type { IntentAccepted } from '../../api/v1-types';
import type { Candidate, Submission } from './batch-selection';
import { API, block, label, Problem, pt, refreshPt, row, useAction } from './shared';

const prefix = 'peach.pt.batch.';
interface Delivery {
  body: Submission;
  state: 'waiting' | 'sending' | 'unknown' | 'missing' | 'rejected' | 'accepted';
  accepted?: IntentAccepted;
  error?: unknown;
}

/** 断网时只允许查回，只有服务端明确无记录或拒绝后才能由用户按原键重试。 */
async function deliver(body: Submission, lookup = false): Promise<Delivery> {
  const key = prefix + body.idempotency_key;
  if (!lookup) sessionStorage.setItem(key, JSON.stringify(body));
  try {
    const accepted = await v1Send<IntentAccepted>(API + (lookup ? 'intents/lookup' : 'intents'),
      lookup ? { idempotency_key: body.idempotency_key } : body);
    if (!accepted?.intent_id) throw new Error();
    sessionStorage.removeItem(key);
    return { body, state: 'accepted', accepted };
  } catch (error) {
    if (lookup) return error instanceof V1ApiError && error.status === 404
      ? { body, state: 'missing' } : { body, state: 'unknown', error };
    if (error instanceof V1ApiError && error.status < 500 && error.messageCode) {
      sessionStorage.removeItem(key);
      return { body, state: 'rejected', error };
    }
    return deliver(body, true);
  }
}

/** 串行受理，局部失败不重跑整批。下载页根据服务端回执继续取种与核对 qB。 */
export function useBatchSubmit() {
  const action = useAction();
  const [rows, setRows] = useState<Delivery[]>([]);
  const run = (bodies: Submission[], lookup = false, start = false) => action.run(async () => {
    if (start) setRows(bodies.map(body => ({ body, state: 'waiting' })));
    const update = (next: Delivery) => setRows(current => current.map(item =>
      item.body.idempotency_key === next.body.idempotency_key ? next : item));
    try {
      for (const body of bodies) {
        update({ body, state: 'sending' });
        update(await deliver(body, lookup));
      }
    } finally { refreshPt() }
  });
  return { rows, action, run };
}

/** 已受理只展示原始状态，不把 Peach 接单误报成 qB 已下载。 */
export function DeliveryList({ delivery, items }: { delivery: ReturnType<typeof useBatchSubmit>; items: Candidate[] }) {
  const { rows, run, action } = delivery;
  return <>
    <div className={row} role="status">
      <strong>{pt('batchAccepted', { count: rows.filter(item => item.accepted).length, total: rows.length })}</strong>
      {!action.busy && <ButtonLink href="/downloads" size="small">{pt('viewTasks')}</ButtonLink>}
    </div>
    <Problem error={action.error} />
    {rows.map(({ body, state, error, accepted }, index) => <div className={block} key={body.idempotency_key}>
      <strong>{items[index].name}</strong>
      <div className={row}>
        <span>{accepted ? label(accepted.submission_state) : pt(({ waiting: 'batchWait', sending: 'submitting',
          unknown: 'recheckingHint', missing: 'notFound', rejected: 'rejected', accepted: 'submitted' })[state])}</span>
        {['missing', 'unknown', 'rejected'].includes(state) &&
          <Button size="small" variant="secondary" disabled={action.busy} onClick={() => run([body], state === 'unknown')}>
            {pt(state === 'unknown' ? 'lookup' : 'retryOriginal')}</Button>}
      </div>
      <Problem error={error} />
    </div>)}
  </>;
}

/** 页面刷新后只恢复未决请求的查回入口，不在缺少作品预览时重发。 */
function unresolved(): Submission[] {
  try {
    return Object.keys(sessionStorage).filter(key => key.startsWith(prefix))
      .map(key => JSON.parse(sessionStorage.getItem(key) || 'null')).filter(body => body?.idempotency_key);
  } catch { return [] }
}

/** 显式查回，查无记录才能移除本地标记。 */
export function BatchRecovery() {
  const [pending, setPending] = useState(unresolved);
  // 关闭批量弹窗后在下载页继续提供未决记录的核对入口。
  useEffect(() => {
    const sync = () => setPending(unresolved());
    window.addEventListener('peach:batch-closed', sync);
    return () => window.removeEventListener('peach:batch-closed', sync);
  }, []);
  const action = useAction();
  const [message, setMessage] = useState('');
  const check = (body: Submission) => action.run(async () => {
    const result = await deliver(body, true);
    if (result.error) throw result.error;
    if (result.state === 'missing') sessionStorage.removeItem(prefix + body.idempotency_key);
    window.dispatchEvent(new Event('peach:batch-closed'));
    setMessage(result.accepted ? label(result.accepted.submission_state) : pt('batchMissing'));
    refreshPt();
  });
  return <>
    {pending.map(body => <div key={body.idempotency_key} className={row}>
      <span>{pt('recheckingHint')} · #{body.target_id}</span>
      <Button size="small" disabled={action.busy} onClick={() => check(body)}>{pt('lookup')}</Button>
    </div>)}
    {message && <span role="status">{message}</span>}
    <Problem error={action.error} />
  </>;
}
