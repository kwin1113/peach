/** 手动多选与番号批量搜索共用原生标签，排序和勾选都只处理本次结果。 */
import { RiArrowDownLine, RiArrowUpLine } from '@remixicon/react';
import { Chip } from '@/components/base/badges/chip';
import { Button } from '@/components/base/buttons/button';
import { labelKey, type Candidate } from './batch-selection';
import { FilterOption, FilterOptions } from '../components/filter-options';
import { headline, note, pt, row, stack } from './shared';

/** 保留原始标签名称，以归一化值合并大小写和全半角差异。 */
export function SiteLabels({ item }: { item: Candidate }) {
  if (!item.site_labels?.length) return null;
  return <div className={row} aria-label={pt('siteLabels')}>
    {item.site_labels.map(name => <Chip key={name} variant="caption" color="neutral">{name}</Chip>)}
  </div>;
}

/** 已选项始终可撤销。部分站点重试后即使某个标签消失，也不悄悄放宽选择。 */
export function LabelPriority({ items, value, change }: {
  items: Candidate[]; value: string[]; change(next: string[]): void;
}) {
  const names = new Map<string, string>();
  for (const name of [...value, ...items.flatMap(item => item.site_labels ?? [])]) {
    if (!names.has(labelKey(name))) names.set(labelKey(name), name);
  }
  if (!names.size) return null;
  // 排序操作只交换相邻两项，便于触屏和键盘用户精确调整。
  const move = (index: number, delta: number) => {
    const next = [...value];
    const [entry] = next.splice(index, 1);
    next.splice(index + delta, 0, entry!);
    change(next);
  };
  return <section aria-label={pt('labelPriority')} className={stack + ' border-t border-separator-border pt-3'}>
    <div className={row}>
      <strong className={headline}>{pt('labelPriority')}</strong>
      {!!value.length && <Button size="xs" variant="ghost" onClick={() => change([])}>{pt('labelClear')}</Button>}
    </div>
    <p className={note}>{pt('labelHint')}</p>
    <FilterOptions label={pt('siteLabels')}>
      {[...names.values()].map(name => <FilterOption key={name} name={name} active={value.includes(name)}
        change={() => change(value.includes(name) ? value.filter(x => x !== name) : [...value, name])} />)}
    </FilterOptions>
    {!!value.length && <ol className={row}>
      {value.map((name, index) => <li key={name} className={row + ' rounded-lg bg-background-primary-default px-2 py-1'}>
        <span className="text-body-2-medium">{index + 1}. {name}</span>
        {value.length > 1 && <>
          <Button iconOnly size="xs" variant="ghost" leadingIcon={RiArrowUpLine} disabled={!index}
            aria-label={pt('labelUp', { name })} onClick={() => move(index, -1)} />
          <Button iconOnly size="xs" variant="ghost" leadingIcon={RiArrowDownLine} disabled={index === value.length - 1}
            aria-label={pt('labelDown', { name })} onClick={() => move(index, 1)} />
        </>}
      </li>)}
    </ol>}
    {!!value.length && <span className={note}>{pt('labelTraffic')}</span>}
  </section>;
}
