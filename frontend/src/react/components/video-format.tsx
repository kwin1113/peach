/** 格式独立于作品类型和 PT 标签，未知格式默认保留。 */
import { FilterOption, FilterOptions } from './filter-options';
import { StatusLabel } from './status-label';
import { t } from '../../i18n';
import { FilterDropdown } from './filter-dropdown';

import { formatMode, modes, type FormatMode, type VideoFormat } from './video-format-model';
export { formatMatches, type FormatMode, type VideoFormat } from './video-format-model';

/** 区分格式排除与站点没有结果。 */
export const formatFiltered = () => t('catalog:videoFormat.filtered');

/** 工具栏使用单选菜单，艺人片单与下载弹窗直接列出选项。 */
export function FormatPicker({ value, change, menu }: {
  value?: string; change(mode: FormatMode): void; menu?: string;
}) {
  const current = formatMode(value);
  const label = (name: string) => t('catalog:videoFormat.' + name);
  if (menu) return <FilterDropdown id={menu} single searchable={false}
    label={label('title') + ' · ' + label(current)} active={current !== 'exclude_vr'}
    choices={modes.map(id => ({ id, label: label(id), selected: current === id }))}
    onSelect={next => { if (next !== current) change(formatMode(next)) }} />;
  return <div className="flex min-w-0 flex-wrap items-center gap-2">
    <span className="min-w-16 text-body-2-regular text-text-secondary">{label('title')}</span>
    <FilterOptions label={label('title')}>
      {modes.map(mode => <FilterOption key={mode} name={label(mode)} active={mode === current} change={() => change(mode)} />)}
    </FilterOptions>
  </div>;
}

/** 放在封面左下角，避开已有的来源和时长标记；列表及站点结果内联显示。 */
export function VrBadge({ item, inline }: { item: { video_format?: VideoFormat }; inline?: boolean }) {
  return item.video_format === 'vr' ? <StatusLabel tone="progress" data-vr-badge=""
    className={inline ? undefined : 'pointer-events-none absolute bottom-2 left-2 z-10'}>VR</StatusLabel> : null;
}
