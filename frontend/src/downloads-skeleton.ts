import { t } from './i18n';
import { cardClass } from './react/components/card';

/** 首屏和实际队列按同一顺序排列，窄屏把进度和按钮置于标题下方。 */
export const queueFilters = ['queueAll', 'queueActive', 'queueWaiting', 'queuePaused', 'queueDone', 'queueIssues'] as const;
export const queueRow = 'inline-grid w-full min-w-0 items-center gap-x-4 gap-y-2 lg:grid-cols-[minmax(0,1fr)_minmax(10rem,28%)_13rem]';

/** 外壳加载脚本与 React 请求数据期间共用骨架。仅使用内置语言包，不插入任务内容。 */
export function downloadsSkeleton() {
  const label = (key: string) => t('manage:pt.' + key);
  const bar = (width: string, height = 16) =>
    `<span class="skeleton" style="width:${width};height:${height}px;max-width:100%"></span>`;
  const item = `<div class="border-t border-separator-border py-4 ${queueRow}">
    <div class="flex min-w-0 flex-col gap-2">${bar('9rem', 20)}${bar('12rem')}</div>
    ${bar('100%', 8)}<div class="flex justify-end">${bar('11rem', 32)}</div></div>`;
  return `<div inert aria-hidden="true" class="flex min-w-0 flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-title-1-medium text-text-primary">${label('queueTitle')}</h1>${bar('15rem', 32)}
    </div>${bar('13rem', 20)}
    <div class="${cardClass({ padding: 'default' })} flex min-w-0 flex-col gap-3">
      <div class="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <div class="inline-grid w-full grid-cols-3 gap-1 sm:flex sm:w-auto sm:flex-wrap">
          ${queueFilters.map(key => `<span class="inline-grid h-8 place-items-center px-3 text-body-2-regular text-text-secondary">${label(key)} —</span>`).join('')}
        </div>${bar('16rem', 36)}
      </div>${bar('9rem')}<div>${item.repeat(6)}</div>
    </div></div>`;
}
