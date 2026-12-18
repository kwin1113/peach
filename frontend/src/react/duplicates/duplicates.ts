/* 重复文件的数据契约与折算。
 *
 * 判据是「同番号 + 时长相近 + 分卷标记一致」，不是同番号即重复——合集、分卷和混入的广告
 * 都会共用一个 code，只按番号做「保留最大」会删掉内容。服务端已经按这条判完，前端只挑
 * 每组留谁。批量一律走 `dispose` 进回收站，可逆；永久删除仍只能从回收站单独执行。
 *
 * 数据管理页那张「重复文件」卡片读的是同一份真相的 `total`／`files`／`reclaimable`，
 * 所以它接下面这个 `DUPLICATES_KEY`，不另发一次 `?limit=1`：服务端两种 limit 都要把整张
 * 表扫一遍分完组，省下的只是回程字节，换来的却是两处读数可能对不上。 */
import { apiGet, apiSend } from '../../api';
import { queryClient } from '../query';
import { t } from '../../i18n';

/** 120 组够铺满这一页，再多的由「可回收」排序挤到后面。 */
export const DUPLICATES_URL = '/api/duplicates?limit=120';
/** 整页与数据管理页那张卡片共用这一个键。 */
export const DUPLICATES_KEY = ['duplicates'] as const;
/** 批量改判。单次上限 200，超过的分批发。 */
export const BATCH_URL = '/api/batch';
export const BATCH_LIMIT = 200;

/** `/api/duplicates` 里的一个文件。字段与 `web_batch.q_duplicates` 对齐。 */
export interface DuplicateFile {
  id: number;
  code?: string | null;
  has_cover?: boolean;
  cover_key?: string;
  cover_version?: string;
  name: string;
  path: string | null;
  location: string;
  drive: string;
  size: number | null;
  duration: number | null;
  is_largest: boolean;
  is_longest: boolean;
  /** 这组保留过、这一份是之后才加入的。 */
  is_new?: boolean;
}

export interface DuplicateGroup {
  code: string;
  files: DuplicateFile[];
  count: number;
  /** 每个文件都有 sha1 且完全相同才算确证字节一致。 */
  identical: boolean;
  /** `same_code_short_copy` 是同番号下一份明显短一截的副本。 */
  evidence?: string;
  drives: string[];
  cross_drive: boolean;
  reclaimable: number;
  /** 保留过的组又加入了几份；为 0 或缺省时这组从没保留过。 */
  new_files?: number;
}

export interface DuplicatesData {
  total: number;
  files: number;
  reclaimable: number;
  groups: DuplicateGroup[];
  has_more?: boolean;
  /** 标过「都保留」、当前组员都在保留记录里的组数；待处理那一份的各项不含它们。 */
  kept?: number;
}

/** 整组标记都保留，或撤销这个标记。服务端按组员 id 集合记：当前组员都在记录里就算已保留，
 *  少一份不会回来，只有新文件加入才重新列出。 */
export const keepGroup = (ids: readonly number[], keep: boolean) =>
  apiSend(BATCH_URL, { ids, operation: keep ? 'keep-duplicates' : 'reconsider-duplicates' });

/** 几组一起标都保留或取消保留。按整组装进请求，一次不超过 200 个文件。 */
export async function keepGroups(groups: readonly DuplicateGroup[], keep: boolean): Promise<void> {
  let batch: number[][] = [];
  let size = 0;
  const send = async () => {
    if (!batch.length) return;
    await apiSend(BATCH_URL, { groups: batch, operation: keep ? 'keep-duplicates' : 'reconsider-duplicates' });
    batch = [];
    size = 0;
  };
  for (const group of groups) {
    const ids = group.files.map((file) => file.id);
    if (size + ids.length > BATCH_LIMIT) await send();
    batch.push(ids);
    size += ids.length;
  }
  await send();
}

/** 已保留的那几组：「已保留」视图读它，能逐组或成批取消保留。 */
export const KEPT_DUPLICATES_URL = '/api/duplicates?limit=120&view=kept';
export const KEPT_DUPLICATES_KEY = ['duplicates', 'kept'] as const;

/** `q` 按番号或文件名找一组，由服务端在全部分组里筛。 */
const withQuery = (url: string, q = '') => (q ? `${url}&q=${encodeURIComponent(q)}` : url);
export const fetchDuplicates = (signal?: AbortSignal, q = '') =>
  apiGet<DuplicatesData>(withQuery(DUPLICATES_URL, q), signal);

export const fetchKeptDuplicates = (signal?: AbortSignal, q = '') =>
  apiGet<DuplicatesData>(withQuery(KEPT_DUPLICATES_URL, q), signal);

/** 一组的文件 id 连起来，当作这组在选择集里的键。 */
export const groupKey = (group: DuplicateGroup) => group.files.map((file) => file.id).join(',');

/** 进入重复文件页时重新获取分组。 */
export async function prefetchDuplicates(signal: AbortSignal): Promise<void> {
  await queryClient.fetchQuery({ queryKey: DUPLICATES_KEY, queryFn: () => fetchDuplicates(signal) });
}

/** 选择每组要保留的文件。all 表示整组移入回收站。 */
export type KeepRule = 'largest' | 'longest' | 'all';

/** 确认弹层里「每组保留……」那半句。 */
export const KEEP_LABELS: Record<string, string> = {
  largest: t('cleanup:duplicates.keepRuleLargest'), longest: t('cleanup:duplicates.keepRuleLongest'),
  all: t('cleanup:duplicates.keepRuleNone'),
};

/** 按服务端标记选取每组保留项，返回需要移入回收站的文件编号。 */
export function duplicateVictims(groups: readonly DuplicateGroup[], keep: KeepRule): number[] {
  const ids: number[] = [];
  for (const group of groups) {
    if (keep === 'all') {
      for (const file of group.files) ids.push(file.id);
      continue;
    }
    const flag = keep === 'longest' ? 'is_longest' : 'is_largest';
    const keeper = group.files.find((file) => file[flag]) ?? group.files[0];
    for (const file of group.files) if (file.id !== keeper?.id) ids.push(file.id);
  }
  return ids;
}

/** 这一批被回收的文件一共多少字节。确认弹层要点名这个数。 */
export function victimBytes(groups: readonly DuplicateGroup[], ids: readonly number[]): number {
  const victims = new Set(ids);
  return groups.reduce((total, group) => total + group.files.reduce(
    (sum, file) => sum + (victims.has(file.id) ? file.size || 0 : 0), 0), 0);
}

/** 批量改判。一次最多 200 条，分批串行发：并发发出去只是让服务端自己排队。 */
export async function batchOperate(ids: readonly number[], operation: 'dispose' | 'restore'): Promise<void> {
  for (let offset = 0; offset < ids.length; offset += BATCH_LIMIT) {
    await apiSend(BATCH_URL, { ids: ids.slice(offset, offset + BATCH_LIMIT), operation,
      ...(operation === 'dispose' ? { disposal_reason: 'duplicate' } : {}) });
  }
}

/** 页头说明行与汇总块那一句。 */
export const duplicatesLede = (data: DuplicatesData, formatSize: (bytes: number) => string) =>
  t('cleanup:duplicates.lede', { count: data.total, files: data.files, size: formatSize(data.reclaimable) });
