import type { ReactNode } from 'react';
import { cx } from '@/utils/cx';
import { SEGMENT, SEGMENTED_TRACK } from './segmented';
import { CountBadge } from './status-label';

/** 管理区与片单复用原版分段器的轨道和选中面。允许换行，手机上无需横向滚动找选项。 */
export function FilterOptions({ label, children, counts = false }: {
  label: string; children: ReactNode; counts?: boolean;
}) {
  return <div role="group" aria-label={label} className={cx(SEGMENTED_TRACK,
    'flex-wrap overflow-visible', counts ? 'max-sm:grid max-sm:w-full max-sm:grid-cols-3'
      : 'max-sm:w-full')}>
    {children}
  </div>;
}

/** 保留按钮的按下语义以兼容反选和多选。计数独立于名称，状态改变时焦点留在当前选项。 */
export function FilterOption({ name, active, change, count }: {
  name: string; active: boolean; change(): void; count?: number | string;
}) {
  return <button type="button" aria-label={count === undefined ? undefined : name} aria-pressed={active}
    data-selected={active ? '' : undefined} onClick={change}
    className={cx(SEGMENT, 'min-w-0 max-w-full justify-center whitespace-normal wrap-anywhere border-0 bg-transparent',
      count === undefined && 'max-sm:grow max-sm:basis-[30%] max-sm:px-1.5 max-sm:text-body-2-medium',
      count !== undefined && 'max-sm:gap-1 max-sm:px-1')}>
    {name}{count !== undefined && <CountBadge value={count} />}
  </button>;
}
