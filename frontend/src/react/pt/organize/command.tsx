/** 整理和撤回共用一次性提交状态。在命令结果明确之前只允许核对。 */
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/base/buttons/button';
import { V1ApiError, v1Get } from '../../../api/v1';
import type { OperationStatus } from '../../../api/v1-types';
import { CATALOG_VISIBILITY_QUERIES } from '../../catalog-grid/catalog-queries';
import { queryClient } from '../../query';
import { API, enc, label, Problem, pt, refreshPt, requestKey, row, stack, useAction, write } from '../shared';

interface Operation extends OperationStatus {
  results: { plan_id: string; organization_state: string; reason?: string }[];
}

/** 202 只拿 operation_id。直到读到终态才刷新媒体路径、列表和已挂载详情。 */
export function useOrganizationCommand() {
  const [id, setId] = useState('');
  const [lost, setLost] = useState(false);
  const action = useAction();
  const operation = useQuery({
    queryKey: ['pt-operation', id], enabled: !!id, gcTime: 0, retry: false,
    queryFn: ({ signal }) => v1Get<Operation>(API + 'operations/' + enc(id), signal),
    refetchInterval: current => ['pending', 'running'].includes(current.state.data?.state || '') ? 3000 : false,
  });
  const data = operation.data;
  const settled = data && !['pending', 'running', 'unknown'].includes(data.state);
  const blocked = action.busy || lost || (!!id && !settled);
  useEffect(() => {
    if (!id || !settled) return;
    refreshPt();
    for (const key of ['item', ...CATALOG_VISIBILITY_QUERIES]) {
      void queryClient.invalidateQueries({ queryKey: [key] });
    }
  }, [id, settled]);

  /** 同一动作只生成一个请求键。响应丢失或任务状态未知时转到只读查询。 */
  const submit = (path: string, body: Record<string, unknown>) => action.run(async () => {
    if (blocked) return;
    setId('');
    try {
      const result = await write<{ operation_id: string }>('organization/' + path, { ...body, idempotency_key: requestKey() });
      if (!result?.operation_id) throw new Error();
      setId(result.operation_id);
    } catch (error) {
      if (!(error instanceof V1ApiError) || error.status >= 500) setLost(true);
      throw error;
    }
  });
  const feedback = <div className={stack} role="status">
    {data && <>
      <strong>{pt('planProgress')} · {label(data.state)} {data.progress != null && Math.round(data.progress * 100) + '%'}</strong>
      {data.reason && <span>{label(data.reason)}</span>}
      {data.results.map((item, index) => <p key={index}>{item.plan_id} · {label(item.organization_state)} {item.reason && label(item.reason)}</p>)}
    </>}
    <Problem error={action.error || operation.error} />
    {(lost || data?.state === 'unknown' || operation.error) && <div className={row}>
      <span>{pt('planUnknown')}</span>
      <Button size="small" variant="secondary" onClick={() => id ? operation.refetch() : refreshPt()}>{pt('reconcile')}</Button>
    </div>}
  </div>;
  return { submit, blocked, feedback };
}
