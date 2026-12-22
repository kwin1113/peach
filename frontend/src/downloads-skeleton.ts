import { t } from './i18n';
import { SEGMENT, SEGMENTED_TRACK } from './react/components/segmented';
import { cardClass } from './react/components/card';

/** 首屏和实际队列按同一顺序排列，窄屏把进度和按钮置于标题下方。 */
export const queueFilters = ['queueAll', 'queueActive', 'queueWaiting', 'queuePaused', 'queueDone', 'queueIssues'] as const;
export const queueCard = cardClass({ padding: 'none', className: 'flex min-w-0 flex-col gap-2 px-5 py-4 max-sm:px-4 wrap-anywhere' });
// 旧页面已经占用 grid 类。用 inline-grid 在 flex 布局里建立真正的网格，按内容区宽度换行。
export const queueRow = 'inline-grid w-full min-w-0 items-center gap-x-4 gap-y-2 @3xl:grid-cols-[minmax(0,1fr)_minmax(9rem,25%)_13rem]';
export const queueHeader = 'flex min-w-0 flex-wrap items-center justify-between gap-3';
export const queueTitle = 'text-display-4-medium text-text-primary';
export const queueList = 'flex min-w-0 flex-col gap-3';
export const queueLayout = '@container flex min-w-0 flex-col gap-4';

/** 外壳加载脚本与 React 请求数据期间共用骨架。仅使用内置语言包，不插入任务内容。 */
export function downloadsSkeleton() {
  const label = (key: string) => t('manage:pt.' + key);
  const bar = (width: string, height = 16) =>
    `<span class="skeleton inline-block align-middle" style="width:${width};height:${height}px;max-width:100%"></span>`;
  const item = `<div class="${queueCard}"><div class="${queueRow}">
    <div class="flex min-w-0 flex-col gap-2">${bar('9rem', 24)}${bar('12rem')}</div>
    ${bar('100%', 8)}<div class="flex justify-end">${bar('11rem', 32)}</div></div></div>`;
  return `<div inert aria-hidden="true" class="${queueLayout}">
    <div class="${queueHeader}">
      <h1 class="${queueTitle}">${label('queueTitle')}</h1>${bar('15rem', 32)}
    </div>${bar('13rem', 20)}
    <div class="${queueList}">
      <div class="${queueHeader}">
        <div class="${SEGMENTED_TRACK} flex-wrap max-sm:grid max-sm:w-full max-sm:grid-cols-3">
          ${queueFilters.map(key => `<span class="${SEGMENT} justify-center">${label(key)} —</span>`).join('')}
        </div><div class="w-full sm:w-64">${bar('100%', 36)}</div>
      </div>${bar('9rem')}<div class="${queueList}">${item.repeat(6)}</div>
    </div></div>`;
}
