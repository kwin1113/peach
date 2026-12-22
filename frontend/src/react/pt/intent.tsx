import { useState } from 'react';
import { Button, ButtonLink } from '@/components/base/buttons/button';
import type { IntentAccepted } from '../../api/v1-types';
import { queueCard } from '../../downloads-skeleton';
import { StatusLabel } from '../components/status-label';
import { date, enc, label, note, Problem, pt, requestKey, row, useAction, useRead, write } from './shared';

export interface Intent extends IntentAccepted {
  target_id: string; code_key?: string; downloader_id: string; reason?: string; revision: number;
  allowed_actions: string[]; updated_at: string; retry_at?: string;
}

/** 仅按服务端授权操作。提交结果未知只能核对，重取种子需再次告知配额风险。 */
export function IntentRow({ value, writable, destination }: { value: Intent; writable: boolean; destination?: string }) {
  const action = useAction();
  const [consent, setConsent] = useState<number>();
  const allowed = value.submission_state === 'submit_unknown' ? [] : ['confirm', 'reconcile', 'retry_acquire', 'cancel'];
  const send = (name: string) => action.run(async () => {
    if (name === 'retry_acquire' && consent !== value.revision) { setConsent(value.revision); return }
    setConsent(undefined);
    await write('intents/' + enc(value.intent_id) + '/actions', { action: name, expected_revision: value.revision, idempotency_key: requestKey() });
  });
  // 仅有提交尝试时核对下载器，否则是取种阶段。通用错误不能推断特定依赖离线。
  const reason = value.reason === 'DEPENDENCY_OFFLINE'
    ? pt(value.allowed_actions?.includes('reconcile') ? 'clientUnconfirmed' : 'acquireUnconfirmed') : label(value.reason);
  return <div className={queueCard}>
    <div className={row}>
      <strong className="text-title-3-medium text-text-primary">{value.code_key || value.target_id}</strong>
      <StatusLabel tone={value.submission_state === 'blocked' ? 'warning' : 'neutral'}>{label(value.submission_state)}</StatusLabel>
    </div>
    {value.reason && value.submission_state !== 'submit_unknown' && <span>{reason}</span>}
    <span className={note}>{[destination, value.updated_at && date(value.updated_at)].filter(Boolean).join(' · ')}</span>
    {/* 仅在服务端明确承诺自动恢复时给出预计时间，前端不主动发起取种。 */}
    {value.submission_state === 'queued' && value.reason === 'RATE_LIMITED' && value.retry_at &&
      <span role="status">{pt('resumeAfterLimit', { time: date(value.retry_at) })}</span>}
    {consent !== undefined && consent === value.revision && <span role="alert">{pt('quotaWarning')}</span>}
    {writable && <div className={row}>
      {allowed.filter(name => value.allowed_actions?.includes(name)).map(name =>
        <Button key={name} size="small" variant="secondary" disabled={action.busy} onClick={() => send(name)}>
          {pt(name === 'retry_acquire' && consent === value.revision ? 'acceptRisk' : name)}
        </Button>)}
    </div>}
    <Problem error={action.error} />
  </div>;
}

/** 提交获受理后只读取意图进度，进入下载页后再控制下载器。 */
export function Receipt({ accepted }: { accepted: IntentAccepted }) {
  const intent = useRead<Intent>('intents/' + enc(accepted.intent_id), 5000);
  const current = intent.data || accepted;
  return <div className={row} role="status">
    <span>{label(current.submission_state)}</span>
    <ButtonLink href="/downloads" size="small">{pt('viewTasks')}</ButtonLink>
    <Problem error={intent.error} retry={intent.refetch} />
  </div>;
}
