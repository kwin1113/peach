/** 将试算、保存和历史记录共用的规则展示放在一起，保持当时的单位、限制和优先次序。 */
import { useState } from 'react';
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { Input } from '@/components/base/input/input';
import { block, Choice, choices, fields, label, note, pt, row, type Status } from '../shared';

const GiB = 1024 ** 3;
const quotas = ['daily_count', 'daily_bytes', 'hourly_count', 'hourly_bytes'] as const;
const limits = ['min_height', 'min_seeders', 'min_bytes', 'max_bytes', 'promo_margin_s'] as const;
const flags = ['exact_code', 'exclude_compilation', 'free_only', 'require_known_end_time'] as const;
const editions = ['censored', 'chinese-subtitles', 'uncensored', 'uncensored-leak', 'uncensored-crack'];

export interface Rule extends Partial<Record<typeof quotas[number], number>> {
  object: { type: 'work'; code: string } | { type: 'performer'; id: number };
  history: string; search_connections: string[]; latest_connections: string[];
  require: Partial<Record<typeof flags[number], boolean> & Record<typeof limits[number], number> & { editions: string[] }>;
  strategy: string; transports: string[]; allow_partial: boolean; timezone: string;
  edition_goal: string; prefer: string[]; downloader_id?: string; mapping_id?: string;
}

/** 默认只追新、禁止部分来源自动派发。首次试算无需下载器。 */
export const initial: Rule = {
  object: { type: 'work', code: '' }, history: 'new_only', search_connections: [], latest_connections: [],
  require: { free_only: true, exact_code: true, exclude_compilation: true, promo_margin_s: 300 },
  edition_goal: 'default', prefer: ['chinese-subtitles', 'resolution_desc', 'size_desc'],
  daily_count: 1, daily_bytes: 10 * GiB, timezone: 'Asia/Shanghai', allow_partial: false,
  strategy: 'index_in_place', transports: ['torrent'],
};

/** 已停用的旧站点也必须可见并可从规则移除。 */
export function sourceName(status: Status, id: string) {
  return status.subscription_connections?.find(s => s.id === id)?.label || '#' + id;
}

/** 严格限定为当前库的下载目标，同时绑定下载器和映射。 */
export function destinations(status: Status, library: string) {
  return (status.downloaders || []).filter(client => client.enabled).flatMap(client =>
    client.mappings.filter(m => m.library_id === library).map(m => ({
      id: m.id, downloader: client.id, automatic: m.auto_hardlink, label: client.label + ' · ' + m.label,
    })));
}

/** 数量须是整数，容量允许小数 GiB；输入过程中保留用户刚输入的小数点。 */
function Amount({ name, value, disabled, change }: {
  name: string; value?: number; disabled: boolean; change(v?: number): void;
}) {
  const bytes = name.endsWith('_bytes');
  const [raw, input] = useState(value == null ? '' : String(value / (bytes ? GiB : 1)));
  return <Input name={name} label={pt(name)} value={raw} isDisabled={disabled}
    isInvalid={Number.isNaN(value) || (name.startsWith('daily') && !value)}
    onChange={text => {
      input(text);
      if (!text) return change();
      const n = bytes ? Math.round(Number(text) * GiB) : Number(text);
      const valid = (bytes ? /^\d+(\.\d*)?$/ : /^\d+$/).test(text) && Number.isSafeInteger(n) &&
        (n > 0 || !/^(daily|hourly)/.test(name));
      change(valid ? n : NaN);
    }} />;
}

/** 不把无效条件序列化成 null，否则会意外放开硬限制。 */
export function validRule(rule: Rule) {
  return Boolean((rule.object.type === 'work' ? rule.object.code.trim() : rule.object.id) &&
    (rule.search_connections.length || rule.latest_connections.length) && rule.timezone.trim() &&
    rule.daily_bytes && rule.daily_count && rule.transports.length &&
    !quotas.some(k => Number.isNaN(rule[k])) && !limits.some(k => Number.isNaN(rule.require[k])) &&
    (rule.require.min_bytes || 0) <= (rule.require.max_bytes ?? Infinity));
}

/** 版次优先级按点击顺序记录，取消再勾选可移到末尾。 */
function toggle(values: string[], key: string) {
  if (values.includes(key)) return values.filter(value => value !== key);
  return [...values, key];
}

/** 与决策器顺序一致，先来源和版次，再按清晰度降序和指定体积排序。 */
function ranking(prefer: string[]) {
  const order = prefer.filter(key => editions.includes(key));
  const size = prefer.includes('size_asc') ? 'size_asc' : 'size_desc';
  const ptFirst = prefer.includes('pt_first');
  const build = (selected = order, direction = size, first = ptFirst) =>
    [...(first ? ['pt_first'] : []), ...selected, 'resolution_desc', direction];
  return { order, size, ptFirst, build };
}

/** 强制条件先于偏好，独立版本目标不会覆盖旧版。 */
export function Conditions({ rule, change, disabled }: { rule: Rule; change(v: Partial<Rule>): void; disabled: boolean }) {
  const require = rule.require;
  const rank = ranking(rule.prefer);
  return <>
    <div className={row}>
      {flags.map(key => <Checkbox key={key} isSelected={!!require[key]}
        isDisabled={disabled || (key === 'require_known_end_time' && !require.free_only)}
        onChange={value => change({ require: { ...require, [key]: value,
          ...(key === 'free_only' && !value ? { require_known_end_time: false } : {}) } })}>{pt(key)}</Checkbox>)}
    </div>
    <details className={block}>
      <summary className="cursor-pointer">{pt('ruleFilters')}</summary>
      <p className={note}>{pt('marginHelp')}</p>
      <div className={fields}>
        {limits.map(key => <Amount key={key} name={key} disabled={disabled || (key === 'promo_margin_s' && !require.free_only)} value={require[key]}
          change={value => change({ require: { ...require, [key]: value } })} />)}
        <Choice name="editionGoal" value={rule.edition_goal} options={choices('default', ...editions)} disabled={disabled}
          select={edition_goal => change({ edition_goal, require: {
            ...require, editions: edition_goal === 'default' ? undefined : [edition_goal],
          } })} />
      </div>
      <p>{pt('rankHelp')}</p>
      <div className={row}>{editions.map(key => <Checkbox key={key} isDisabled={disabled} isSelected={rank.order.includes(key)}
        onChange={() => change({ prefer: rank.build(toggle(rank.order, key)) })}>
        {rank.order.includes(key) && (rank.order.indexOf(key) + 1) + '. '}{pt(key)}
      </Checkbox>)}</div>
      <Choice name="sizeOrder" value={rank.size} options={choices('size_desc', 'size_asc')} disabled={disabled}
        select={size => change({ prefer: rank.build(rank.order, size) })} />
      <div className={row}>
        {['torrent', 'magnet'].map(key => <Checkbox key={key} isSelected={rule.transports.includes(key)}
          isDisabled={disabled} onChange={() => change({ transports: toggle(rule.transports, key) })}>{pt(key)}</Checkbox>)}
        <Checkbox isSelected={rank.ptFirst} isDisabled={disabled}
          onChange={first => change({ prefer: rank.build(rank.order, rank.size, first) })}>{pt('pt_first')}</Checkbox>
        <Checkbox isSelected={rule.allow_partial} isDisabled={disabled}
          onChange={allow_partial => change({ allow_partial })}>{pt('allow_partial')}</Checkbox>
      </div>
    </details>
    <p>{pt('subBudget')}</p>
    <div className={fields}>
      {quotas.map(key => <Amount key={key} name={key} disabled={disabled} value={rule[key]}
        change={value => change({ [key]: value })} />)}
      <Input name="timezone" label={pt('timezone')} value={rule.timezone} isDisabled={disabled}
        onChange={timezone => change({ timezone })} />
    </div>
  </>;
}

/** 每次自动授权与历史审计都列出当时范围、额度和风险开关。 */
export function Summary({ rule, status, name }: { rule: Rule; status: Status; name?: string }) {
  const object = rule.object.type === 'work' ? rule.object.code : name || pt('performer') + ' #' + rule.object.id;
  const client = status.downloaders.find(d => d.id === rule.downloader_id);
  const mapping = client?.mappings.find(m => m.id === rule.mapping_id);
  const require = rule.require;
  const amount = (key: string, value: number) => pt(key) + ' ' + value / (key.endsWith('_bytes') ? GiB : 1);
  return <>
    <p>{object} · {label(rule.history)} · {label(rule.edition_goal)} · {rule.transports.map(v => label(v)).join(' / ')}</p>
    <p>{[...new Set([...rule.search_connections, ...rule.latest_connections])].map(id => sourceName(status, id)).join(' / ')}
      {client && mapping && ' · ' + client.label + ' · ' + mapping.label}
      {mapping?.auto_hardlink && ' · ' + pt('autoHardlink')}
      {rule.mapping_id && !mapping && ' · ' + pt('mapping') + ' #' + rule.mapping_id}
      {rule.allow_partial && ' · ' + pt('allow_partial')}</p>
    <p>{quotas.flatMap(k => rule[k] == null ? [] : [amount(k, rule[k])]).join(' · ')} · {rule.timezone}</p>
    <p>{[...flags.filter(k => require[k]).map(k => pt(k)), ...limits.flatMap(k => require[k] == null || (k === 'promo_margin_s' && !require.free_only) ? [] : [amount(k, require[k])]),
      ...(require.editions || []).map(v => label(v))].join(' · ')}</p>
    <p>{ranking(rule.prefer).build().map(v => label(v)).join(' › ')}</p>
  </>;
}
