/** JAV 订阅列表与人物查找。预取和页面共用一个查询键，不再请求创作者接口。 */
import { apiGet, apiSend } from '../../api';
import type { FaceRef } from '../../card-art/markup';
import { clampPage, pageCount } from '../../pagination';
import { pollUntil } from '../../polling';
import { queryClient } from '../query';
import { t } from '../../i18n';
import { rememberFeedSourceCount } from './feed-source-layout';
export const FEEDS_URL = '/api/feeds';
export const FEED_SOURCE_URL = '/api/feeds/source';
export const FEEDS_CHECK_URL = '/api/feeds/check';
/** 订阅拉取在后台跑时，隔多久读一次进度。 */
const FEED_CHECK_POLL_MS = 3000;
export const FEEDS_LOOKUP_URL = '/api/feeds/lookup';
const FEEDS_SUGGEST_URL = '/api/feeds/suggest';
export const FEEDS_KEY = ['follow-manage', 'feeds'] as const;
/** 订阅源的拉取频率：一小时以内按分钟，两天以内按小时，再长按天。 */
export function feedIntervalText(minutes: number): string {
  const value = Number(minutes) || 0;
  if (value >= 2880) return t('follow:feedInterval.days', { count: Math.round(value / 1440) });
  if (value >= 60) return t('follow:feedInterval.hours', { count: Math.round(value / 60) });
  return t('follow:feedInterval.minutes', { count: value });
}

/** 一段报错在列表里只露的那一行。Python traceback 的第一行永远是「Traceback (most recent call
 *  last):」，说明不了什么，取最后一行的异常类型与消息；别的取第一行非空。 */
export function errorHeadline(text: string): string {
  const lines = String(text || '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (!lines.length) return '';
  return /^Traceback \(most recent call last\)/.test(lines[0]!) ? lines[lines.length - 1]! : lines[0]!;
}

/** 一页的边界。总量、页数与当前页都按同一份计算，页脚那句读数和切片不会各说各的。 */
export interface PageWindow { page: number; pages: number; total: number; start: number; end: number }

export function pageWindow(total: number, size: number, page: number): PageWindow {
  const pages = pageCount(total, size);
  const current = clampPage(page, pages);
  const start = (current - 1) * size;
  return { page: current, pages, total, start, end: Math.min(start + size, total) };
}
export interface FeedSource {
  id: number;
  kind: string;
  kind_label: string;
  kind_label_code?: string;
  /** 挂着人物时是她在数据库里的统称，否则是存下的名字。 */
  name: string;
  /** 上次拉取时这一页在站上挂的名字。同一个人的旧艺名页靠它和本名页分开。 */
  page_name?: string;
  url: string;
  entity_id: number | null;
  entity_name: string | null;
  /** 这位有没有资料图：有就在名字前画 `/entity-image` 的圆框，没有退首字母。 */
  has_image?: boolean;
  image_version?: string;
  /** 资料图的人脸取景，和 `has_image` 出自同一份身份引用。 */
  avatar_focus?: unknown;
  enabled: boolean;
  interval_minutes: number;
  last_fetched_at: string | null;
  last_error: string | null;
  last_error_code?: string;
  last_error_params?: Record<string, unknown>;
  last_new_count: number;
  seen: number;
}

export interface FeedsData {
  sources: FeedSource[];
  unread: number;
}

/** 认不出的响应当读失败：没有 sources 的那份不是订阅源的数据，画出来只会在第一次取长度时炸掉。 */
export async function fetchFeeds(signal?: AbortSignal): Promise<FeedsData> {
  const payload = await apiGet<FeedsData>(FEEDS_URL, signal);
  if (!Array.isArray(payload?.sources)) throw new Error(t('follow:feedSources.readFailed'));
  rememberFeedSourceCount(payload.sources.length);
  return payload;
}

export const setFeedEnabled = (id: number, enabled: boolean, signal?: AbortSignal) =>
  apiSend(FEED_SOURCE_URL, { action: 'enabled', id, enabled }, 'POST', signal);

export const removeFeed = (id: number, signal?: AbortSignal) =>
  apiSend(FEED_SOURCE_URL, { action: 'remove', id }, 'POST', signal);

/** 拉取走的是和定时同一条路：不点名就是「全部启用的源」，点名几条就只拉那几条，停用的也拉。
 *  在后台发起、再按进度读到这一轮结束：请求不占着服务端线程等，这一轮被暂停也只是页面这边停在忙态。 */
export async function checkFeeds(signal?: AbortSignal, ids?: number[]): Promise<void> {
  const started = await apiSend<{ status?: string }>(FEEDS_CHECK_URL,
    { ...(ids?.length ? { sources: ids } : { all: true }), background: true }, 'POST', signal);
  if (started?.status !== 'running') return;
  await pollUntil<{ status?: string }>({
    signal: signal ?? new AbortController().signal, everyMs: FEED_CHECK_POLL_MS,
    read: (polling) => apiGet<{ status?: string }>(FEEDS_CHECK_URL, polling),
    apply: () => {},
    done: (job) => job.status !== 'running',
  });
}

export type FeedSubscription = 'enabled' | 'paused' | 'missing';

/** JavDB 搜出来的一张演员卡。字段以 `web_feeds.q_feed_lookup` 为准。 */
export interface FeedCandidate {
  /** 站内 id，登记时送回去的就是它。 */
  id: string;
  /** 这个人在站上的全部写法。 */
  names: string[];
  /** 记录类型：無碼那条带 `無碼`，有碼那条是空串。 */
  record: string;
  url: string;
  subscription: FeedSubscription;
  avatar_url?: string | null;
  portrait?: FaceRef | null;
  /** 这个 id 已经在数据库里谁名下。 */
  held_by: { id: number; name: string } | null;
  /** 卡上的写法对得上数据库里哪几位的正名或别名。 */
  matched: { id: number; name: string }[];
}

export interface FeedLookup {
  q: string;
  url: string;
  candidates: FeedCandidate[];
  /** 名字对得上、又只有一个人的那几张，先替用户勾上；同名不止一位时是空的。 */
  suggested: string[];
  dmm_candidates?: Omit<FeedCandidate, 'matched' | 'record'>[];
  dmm_selection?: string;
  dmm_unavailable?: { error: string; error_code?: string; error_params?: Record<string, unknown> };
  /** 数据库里按这个名字认得出的那位；认不出是 null，登记时会新建。`subscribable` 是她已有
   *  JavDB 演员页或 DMM 编号、不经搜索就能订，`following` 是已经在订。 */
  known: {
    id: number; name: string; subscribable: boolean; following: boolean;
    sources: { id: string; provider: 'javdb' | 'dmm'; url: string; names: string[]; subscription: FeedSubscription }[];
    portrait?: FaceRef;
  } | null;
  /** JavDB 这一趟没搜成的原因。 */
  unavailable?: string;
  unavailable_code?: string;
  unavailable_params?: Record<string, unknown>;
}

export const lookupFeedActor = (name: string, signal?: AbortSignal) =>
  apiGet<FeedLookup>(`${FEEDS_LOOKUP_URL}?q=${encodeURIComponent(name)}`, signal);

export const suggestFeedActors = (name: string, signal: AbortSignal) =>
  apiGet<{ items: { name: string; provider: 'JavDB' | 'DMM'; avatar_url?: string }[] }>(
    `${FEEDS_SUGGEST_URL}?q=${encodeURIComponent(name)}`, signal);

export interface FeedFollowed {
  entity_id: number;
  entity_name: string;
  /** 这位是这一次新建到数据库里的。 */
  created: boolean;
  sources: number[];
}

/** 来源地址由服务端按勾选的演员编号拼出。 */
export const followFeedPages = (name: string, ids: string[], dmmIds: string[], dmmSelection?: string, signal?: AbortSignal) =>
  apiSend<FeedFollowed>(FEED_SOURCE_URL, {
    action: 'follow-pages', name, ids, dmm_ids: dmmIds, dmm_selection: dmmSelection,
  }, 'POST', signal);


/** 列表和添加页的读数均来自订阅源。保留路由预取签名，避免切页重复请求。 */
export async function prefetchFollowManage(signal: AbortSignal, _tab = 'list'): Promise<void> {
  await queryClient.prefetchQuery({ queryKey: FEEDS_KEY, queryFn: () => fetchFeeds(signal) });
}

export const SUGGEST_DEBOUNCE_MS = 250;
