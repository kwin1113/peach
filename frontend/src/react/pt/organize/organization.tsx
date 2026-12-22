/** 下载页的入库整理独立于旧版库内重命名。只有已原地登记的文件可以发起预览。 */
import { useEffect, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { v1Get } from '../../../api/v1';
import { Button } from '@/components/base/buttons/button';
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { fmtSize } from '@peach/legacy/core';
import { useOrganizationCommand } from './command';
import { API, type Page, block, card, entry, headline, Choice, date, enc, label, note, Problem, pt, row, stack, useAction, useRead, write } from '../shared';
import { FieldsetTitle } from '../../components/fieldset';
import type { Task } from '../tasks';

interface PlanItem {
  file_index: number; remote_index: number; source_rel_path: string; target_rel_path: string;
  kind: string; size_bytes: number; created_here: boolean; state: string; reason?: string;
}
interface Plan {
  plan_id: string; client_task_id: string; mapping_id: string; strategy: string;
  revision: number; organization_state: string; conflict_count: number; updated_at: string;
}
interface Detail extends Plan {
  items: PlanItem[]; required_bytes: number; conflicts: { reason: string; target_rel_path?: string }[];
  revertible: boolean; revert_phase?: string;
}
interface Preview extends Detail {
  confirmation_id?: string; confirmation_expires_at?: string; expires_at: string;
}

/** 只展示 API 提供的相对路径，不在客户端推断文件名。 */
function PlanFiles({ plan }: { plan: Detail }) {
  return <div className={stack}>
    <strong>{label(plan.strategy)} · {pt('spaceRequired')} {fmtSize(plan.required_bytes)}</strong>
    {plan.conflicts.length > 0 && <div role="alert">
      <p>{pt('planConflict')}</p>
      {plan.conflicts.map((conflict, index) => <p key={index}>{label(conflict.reason)} {conflict.target_rel_path}</p>)}
    </div>}
    {plan.items.map(item => <div key={item.target_rel_path + item.file_index}>
      <span className={note}>{label(item.kind)} · {fmtSize(item.size_bytes)} · {label(item.state)} {item.reason && label(item.reason)}</span>
      <p>{item.source_rel_path} → {item.target_rel_path}</p>
    </div>)}
  </div>;
}

/** 上传的 selected_files 采用下载器原始索引，不能把排序位置或 file_index 当成远端编号。 */
function Draft({ task, apply, previous }: { task: Task; apply(plan: Preview): void; previous?: Detail }) {
  const action = useAction();
  const [preview, setPreview] = useState<Preview>();
  const [expired, setExpired] = useState(false);
  const deadline = preview?.confirmation_expires_at && Math.min(Date.parse(preview.confirmation_expires_at), Date.parse(preview.expires_at));
  useEffect(() => {
    if (!deadline) return;
    const timer = setTimeout(() => setExpired(true), Math.max(0, deadline - Date.now()));
    return () => clearTimeout(timer);
  }, [deadline]);
  const files = (task.files || []).filter(file => file.remote_index != null && !file.is_padding &&
    (file.kind === 'video' || file.kind === 'subtitle'));
  // 重试时从历史明细中恢复远端索引，不能重新勾选上一次未纳入计划的主片。
  const [omitted, setOmitted] = useState<number[]>(() => !previous ? [] :
    files.filter(file => !previous.items.some(item => item.remote_index === file.remote_index)).map(file => file.remote_index!));
  const selected = files.filter(file => !omitted.includes(file.remote_index!));
  const ready = selected.some(file => file.kind === 'video') &&
    !task.files?.some(file => file.kind === 'video' && !selected.includes(file));
  const check = () => action.run(async () => {
    setPreview(undefined);
    const data = await write<Preview>('organization/preview', {
      task_id: task.id, mapping_id: task.mapping_id, strategy: task.mapping_mode,
      selected_files: selected.map(file => file.remote_index), template_revision: 1,
    });
    // 慢响应到达时票据可能已经失效，首帧就禁止提交，不等待定时器。
    setExpired(Boolean(data.confirmation_id) && !(Math.min(Date.parse(data.confirmation_expires_at || ''), Date.parse(data.expires_at)) > Date.now()));
    setPreview(data);
  });
  return <section className={block}>
    <strong>{pt('sourceFiles')} · {label(task.mapping_mode)}</strong>
    {files.map(file => <Checkbox key={file.remote_index} isDisabled={action.busy}
      isSelected={!omitted.includes(file.remote_index!)} onChange={value => {
        setPreview(undefined);
        setOmitted(value ? omitted.filter(index => index !== file.remote_index) : [...omitted, file.remote_index!]);
      }}>{file.source_rel_path}</Checkbox>)}
    {!ready && <p role="alert">{pt('allParts')}</p>}
    {action.busy && <p role="status">{pt('planPreparing')}</p>}
    <div className={row}>
      <Button size="small" variant="secondary" disabled={action.busy || !ready} onClick={check}>
        {pt(previous || expired ? 'retryPlan' : 'previewPlan')}
      </Button>
    </div>
    <Problem error={action.error} />
    {preview && <PlanFiles plan={preview} />}
    {preview?.confirmation_id && deadline && !preview.conflict_count && !preview.conflicts.length &&
      (expired ? <p role="alert">{pt('planExpired')}</p> : <div className={row}>
        <Button size="small" disabled={action.busy} onClick={() => {
          if (Date.now() >= deadline) { setExpired(true); return }
          setPreview(undefined);
          apply(preview);
        }}>{pt('applyPlan')}</Button>
        <span className={note}>{pt('validUntil')} {date(preview.confirmation_expires_at)}</span>
      </div>)}
  </section>;
}

/** 映射必须在写探测后通过，观察任务与不完整快照均不可发起整理。 */
function eligible(task: Task) {
  return task.ownership !== 'adopted_observe' && !task.stale && task.download_state === 'completed'
    && task.asset_ids.length && task.mapping_id && ['hardlink', 'copy'].includes(task.mapping_mode || '');
}

type Actions = { writable: boolean; apply(plan: Preview): void; revert(plan: Plan): void };

/** 只有可证明由本计划创建的目录项才可能清理，原件和复用的文件必须保留。 */
function Revert({ plan, revert }: { plan: Detail; revert(plan: Plan): void }) {
  const [confirm, ask] = useState(false);
  if (!confirm) return <div className={row}>
    <Button size="small" variant="secondary" onClick={() => ask(true)}>
      {pt(plan.revert_phase === 'cleanup' ? 'resumeRevert' : 'revert')}
    </Button>
  </div>;
  return <section className={block}>
    <p>{pt('revertHelp')}</p>
    {plan.items.map(item => <p key={item.target_rel_path + item.file_index}>
      {pt(item.created_here ? 'removeDerived' : 'keepDerived')} · {item.target_rel_path}
    </p>)}
    <div className={row}>
      <Button size="small" variant="danger" onClick={() => { ask(false); revert(plan) }}>{pt('confirmRevert')}</Button>
      <Button size="small" variant="secondary" onClick={() => ask(false)}>{pt('back')}</Button>
    </div>
  </section>;
}

/** 从详情恢复失败/冲突项时必须重新确认实际任务和路径，不使用历史计划签发的票据。 */
function HistoryDetail({ id, writable, apply, revert }: Actions & { id: string }) {
  const details = useRead<Detail>('organization/plans/' + enc(id), 10000);
  const plan = details.data;
  const retry = writable && plan && !plan.revert_phase && ['failed', 'conflict', 'planned'].includes(plan.organization_state);
  const current = useRead<Task>(retry ? 'tasks/' + enc(plan.client_task_id) : '', 10000);
  const task = current.data;
  return <div className={stack}>
    <Problem error={details.error || current.error} />
    {plan && <PlanFiles plan={plan} />}
    {writable && plan && !details.error && (plan.revertible || plan.revert_phase === 'cleanup') &&
      <Revert key={plan.revision} plan={plan} revert={revert} />}
    {retry && task && !current.error && !details.error &&
      (eligible(task) && task.mapping_id === plan.mapping_id && task.mapping_mode === plan.strategy
        ? <Draft key={id + ':' + plan.revision} task={task} previous={plan} apply={apply} />
        : <span className={note}>{pt('planChanged')}</span>)}
  </div>;
}

/** 列表使用服务器的快照游标。只对展开的计划读取明细和文件检查点。 */
function History({ writable, apply, revert }: Actions) {
  const [id, select] = useState('');
  const plans = useInfiniteQuery({
    queryKey: ['pt', 'organization/plans'], initialPageParam: '', gcTime: 0, retry: false, refetchInterval: 15000,
    queryFn: ({ pageParam, signal }) => v1Get<Page<Plan>>(API + 'organization/plans' +
      (pageParam ? '?cursor=' + enc(pageParam) : ''), signal),
    getNextPageParam: page => page.next_cursor || undefined,
  });
  const items = plans.data?.pages.flatMap(page => page.items);
  return <div className={block}>
    <h4 className={headline}>{pt('plans')}</h4>
    <Problem error={plans.error} retry={plans.refetch} />
    {items?.length === 0 && <span className={note}>{pt('planEmpty')}</span>}
    {items?.map(plan => <article className={entry} key={plan.plan_id}>
      <div className={row}>
        <strong>{pt('task')} {plan.client_task_id} · {label(plan.strategy)} · {label(plan.organization_state)}</strong>
        {plan.conflict_count > 0 && <span>{pt('planCount', { total: plan.conflict_count })}</span>}
        <span className={note}>{date(plan.updated_at)}</span>
        <Button size="small" variant="secondary" aria-expanded={plan.plan_id === id}
          onClick={() => select(plan.plan_id === id ? '' : plan.plan_id)}>{pt(plan.plan_id === id ? 'collapse' : 'viewPlan')}</Button>
      </div>
      {plan.plan_id === id && <HistoryDetail id={id} writable={writable && !plans.error} apply={apply} revert={revert} />}
    </article>)}
    {plans.hasNextPage && <Button size="small" variant="secondary" disabled={plans.isFetching} onClick={() => plans.fetchNextPage()}>
      {pt('more')}
    </Button>}
  </div>;
}

/** 列表负责选择，真正取文件时按 ID 重读最新映射。 */
export function Organization({ tasks, writable }: { tasks: Task[]; writable: boolean }) {
  const command = useOrganizationCommand();
  const [open, setOpen] = useState(false);
  const [selected, select] = useState('');
  const apply = (plan: Preview) => {
    setOpen(false);
    void command.submit('apply', { plan_id: plan.plan_id, confirmation_id: plan.confirmation_id, expected_revision: plan.revision });
  };
  const options = tasks.filter(eligible).map(task => ({ id: task.id, label: task.title + ' · ' + task.downloader_label }));
  const id = selected || (options.length === 1 ? options[0].id : '');
  const detail = useRead<Task>(writable && open && id ? 'tasks/' + enc(id) : '', 10000);
  const task = detail.data;
  return <aside className={card}>
    <FieldsetTitle>{pt('organization')}</FieldsetTitle>
    <p className={note}>{pt('organizationHelp')}</p>
    {command.feedback}
    {!writable && <span className={note}>{pt('planSetup')}</span>}
    {writable && !command.blocked && (options.length ? <>
      <div className={row}>
        <Button size="small" variant="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>
          {pt(open ? 'collapse' : 'newPlan')}
        </Button>
      </div>
      {open && <>
        <Choice name="task" options={options} value={id} select={select} />
        <Problem error={detail.error} retry={detail.refetch} />
        {task && !detail.error && eligible(task) && <Draft key={task.id + ':' + task.mapping_id} task={task} apply={apply} />}
      </>}
    </> : <p className={note}>{pt('planSetup')}</p>)}
    <History writable={writable && !command.blocked} apply={apply} revert={plan => {
      setOpen(false);
      void command.submit('plans/' + enc(plan.plan_id) + '/revert', { expected_revision: plan.revision });
    }} />
  </aside>;
}
