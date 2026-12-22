/** 单条和批量共享同一套候选权限、目标和提交字段。 */
import type { Page, Status } from './shared';

export interface Search { search_id: string; expires_at: string; library: string; started: number }
export interface Candidate {
  video_format?: import('../components/video-format').VideoFormat;
  candidate_id: string; target_id: string; connection_id: string; site_id: string; release_id: string;
  site_labels?: string[]; code_key?: string; height?: number; chinese_subtitles?: boolean; verified_free?: boolean;
  name: string; transport: 'torrent' | 'magnet'; allowed_actions: string[]; reasons: string[]; match: string;
  size_bytes?: number; seeders?: number; download_factor?: string; promo_end_kind?: string; promo_until?: string;
}
export interface Source {
  connection_id: string; status: string; source_cursor?: string | null; received?: number; retry_after_s?: number; reason?: string;
}
export interface Results extends Page<Candidate> { revision: number; sources: Source[]; state: string }
export interface Submission {
  candidate_id: string; target_id: string; downloader_id: string; mapping_id: string;
  strategy: 'index_in_place' | 'hardlink'; start_mode: string; idempotency_key: string;
}

/** 私站只有种子可投递。公开磁力要求来源和哈希同时合格。 */
export function available(item: Candidate, status: Status) {
  return item.allowed_actions.includes('select') && (item.transport === 'torrent'
    ? status.connections.some(value => value.id === item.connection_id && value.enabled)
    : item.connection_id === 'magnet' && item.allowed_actions.includes('magnet') && /^[0-9a-f]{40}$/i.test(item.release_id));
}

/** 目标相同代表同一作品，跨连接的同站发布也只取一次。 */
function conflicts(a: Candidate, b: Candidate) {
  return a.target_id === b.target_id || (a.site_id === b.site_id && !!a.release_id && a.release_id === b.release_id);
}

/** 同目标选另一个版本时直接替换，避免两份都被受理。 */
export function toggleOne(picked: Candidate[], item: Candidate) {
  return picked.some(x => x.candidate_id === item.candidate_id)
    ? picked.filter(x => x.candidate_id !== item.candidate_id)
    : [...picked.filter(x => !conflicts(x, item)), item];
}

/** 全选时保留手选版本，反选按作品计算，不能换个发布又把同一作品选中。 */
export function chooseOne(items: Candidate[], picked: Candidate[] = [], invert = false) {
  const result = invert ? [] : [...picked];
  for (const item of items) {
    if (invert && picked.some(x => conflicts(x, item))) continue;
    if (!result.some(x => conflicts(x, item))) result.push(item);
  }
  return result;
}

/** 日期式番号的下划线有片商含义，保留分隔符；不把不确定的别名强行合并。 */
export function parseCodes(text: string) {
  return [...new Set(text.normalize('NFKC').toUpperCase().split(/[\s,;、]+/).filter(Boolean))];
}

/** 推荐只信服务端已核实的优惠，展示和确认时再次排除已结束的活动。 */
export function free(item: Candidate, now = Date.now()) {
  return !!item.verified_free && (item.promo_end_kind === 'indefinite' ||
    (item.promo_end_kind === 'fixed' && Date.parse(item.promo_until || '') > now));
}

/** 展示名称保留站点原文，仅在同一标签比较时忽略大小写和全半角差异。 */
export const labelKey = (text: string) => text.normalize('NFKC').trim().toLowerCase();

/** 按最高优先级命中项分组。末组保留无标签和未命中项，各组内保持传入的默认排序。 */
export function rankLabels(items: Candidate[], order: string[]): Candidate[] {
  if (!order.length) return items;
  const ranks = new Map(order.map((name, index) => [labelKey(name), index]));
  const groups: Candidate[][] = Array.from({ length: order.length + 1 }, () => []);
  for (const item of items) {
    const rank = Math.min(...(item.site_labels ?? []).map(name => ranks.get(labelKey(name)) ?? Infinity));
    groups[Number.isFinite(rank) ? rank : order.length].push(item);
  }
  return groups.flat();
}

/** 同一标签内仍按已核实优惠、字幕、画质和做种排序。未选择时沿用原排序。 */
export function qualityOrder(items: Candidate[]) {
  const now = Date.now();
  return [...items].sort((a, b) => Number(free(b, now)) - Number(free(a, now)) ||
    Number(!!b.chinese_subtitles) - Number(!!a.chinese_subtitles) ||
    (b.height ?? 0) - (a.height ?? 0) || (b.seeders ?? -1) - (a.seeders ?? -1));
}

/** 优先级不能使模糊匹配、无权限或非 PT 结果变为可投递。 */
export function recommend(items: Candidate[], status: Status, order: string[] = []) {
  const eligible = items.filter(item => item.match === 'exact' && item.transport === 'torrent' && available(item, status));
  return rankLabels(qualityOrder(eligible), order);
}
