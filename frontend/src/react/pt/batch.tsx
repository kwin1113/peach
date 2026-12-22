import { FormatPicker, VrBadge, formatMatches, formatFiltered, type FormatMode } from '../components/video-format';
/** 批量搜 PT 与手动多选共用复核弹窗。搜索只拉首个站点页，缓存分页不重复消耗站点配额。 */
import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchItem } from '../item-detail/item-detail';
import { Textarea } from '@/components/base/textarea/textarea';
import { Button } from '@/components/base/buttons/button';
import { v1Get, v1Send } from '../../api/v1';
import { ModalFrame, ModalHeader } from '../components/modal-frame';
import { Destination, size, summary } from './destination';
import { available, chooseOne, free, parseCodes, recommend, type Candidate, type Results, type Search } from './batch-selection';
import { LabelPriority, SiteLabels } from './site-labels';
import { DeliveryList, useBatchSubmit } from './batch-submit';
import { API, block, Choice, date, enc, headline, label, note, Problem, pt, requestKey, row, stack,
  type Status, useAction, useRead } from './shared';

interface Work {
  code: string;
  choices: Candidate[];
  // 未手选时跟随推荐，显式跳过不会因其他行的重试而恢复。
  manual?: string;
  error?: unknown;
  warning?: string;
  unavailable?: string;
  expires: number;
}
interface Review { items: Candidate[]; library: string; expires?: number }

/** 轮询当前搜索直到结束。关闭弹窗或点击停止后不再发出下一个站点请求。 */
async function searchWork(code: string, library: string, status: Status, signal: AbortSignal): Promise<Work> {
  const session = await v1Send<Search>(API + 'search', { library_id: library, query: code, query_type: 'code',
    scope: 'pt', idempotency_key: requestKey() }, 'POST', signal);
  const path = API + 'search/' + enc(session.search_id);
  const expires = Date.parse(session.expires_at);
  let page = await v1Get<Results>(path, signal);
  while (page.state === 'running' && !signal.aborted) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    signal.throwIfAborted();
    page = await v1Get<Results>(path, signal);
  }
  const warning = page.sources.filter(source => source.status !== 'ok').map(source =>
    label(source.reason || source.status) + (source.retry_after_s ? pt('retryLater', { seconds: source.retry_after_s }) : '')).join(' · ');
  const sources = page.sources;
  const items = [...page.items];
  while (page.next_cursor) {
    page = await v1Get<Results>(path + '?cursor=' + enc(page.next_cursor), signal);
    items.push(...page.items);
  }
  const choices = recommend(items, status);
  // 站点空页与本地防重分开提示。只解释精确命中的阻断原因，不用相似番号推断馆藏。
  const reasons = new Set(items.filter(item => item.match === 'exact').flatMap(item => item.reasons));
  const blocked = ['ALREADY_OWNED', 'IN_PROGRESS', 'IGNORED'].find(reason => reasons.has(reason));
  const empty = !items.length && sources.length > 0 && sources.every(s => s.status === 'ok' && s.received === 0);
  const unavailable = blocked || (empty ? 'batchNoResults' : undefined);
  return { code, choices, warning, expires, unavailable };
}

/** 优惠证据不足时明确提示可能计流量；不按标题里的 FREE 字样判断。 */
function Info({ item }: { item: Candidate }) {
  const promotion = free(item) ? pt('batchFree') + (item.promo_until ? ' · ' + date(item.promo_until) : '')
    : pt('batchMetered') + (item.download_factor != null ? ' · ' + item.download_factor + '×' : '');
  return <><VrBadge inline item={item} /><SiteLabels item={item} /><span className={note}>{[item.site_id, size(item.size_bytes), item.transport === 'torrent' && promotion,
    item.chinese_subtitles && pt('batchChinese'), item.height && item.height + 'p',
    pt('seeders') + ' ' + (item.seeders ?? pt('unknown'))].filter(Boolean).join(' · ')}</span></>;
}

/** 逐个搜索，失败保留原行，重试不重复查询其他番号。修改输入后移除旧结果。 */
function CodePicker({ codes, status, library, review, hidden, initialFormat }: {
  initialFormat?: FormatMode;
  codes: string[]; status: Status; library?: string; review(value: Review): void; hidden: boolean;
}) {
  const [text, setText] = useState(() => parseCodes(codes.join('\n')).join('\n'));
  const [target, setTarget] = useState(library || status.libraries[0]?.id || '');
  const [format, setFormat] = useState<FormatMode>(initialFormat || 'exclude_vr');
  const [order, setOrder] = useState<string[]>([]);
  const [works, setWorks] = useState<Work[]>([]);
  const [progress, setProgress] = useState('');
  const action = useAction();
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  const queries = parseCodes(text);
  const tooLong = queries.some(code => code.length > 256);
  const start = (batch: string[], retry = false) => action.run(async () => {
    const control = controller.current = new AbortController();
    // 重搜产生新的候选 ID，仅手动跳过可跨搜索保留，不能把过期版本带入复核。
    const skipped = new Set(works.filter(work => work.manual === 'skip').map(work => work.code));
    if (!retry) setWorks([]);
    for (const [index, code] of batch.entries()) {
      if (control.signal.aborted) break;
      setProgress((index + 1) + ' / ' + batch.length + ' · ' + code);
      let work: Work;
      try { work = await searchWork(code, target, status, control.signal) }
      catch (error) { work = { code, choices: [], expires: 0, error } }
      if (control.signal.aborted) break;
      if (skipped.has(code)) work.manual = 'skip';
      setWorks(rows => retry ? rows.map(item => item.code === code ? work : item) : [...rows, work]);
    }
    setProgress('');
  });
  // 格式先于标签和默认排序。保留全部原始候选，切换格式不再向站点发请求。
  const ranked = works.map(work => {
    const choices = recommend(work.choices.filter(item => formatMatches(item, format)), status, order);
    const selected = work.manual ? choices.find(item => item.candidate_id === work.manual) : choices[0];
    return { ...work, choices, selected, filtered: !!work.choices.length && !choices.length };
  });
  const changeOrder = (next: string[]) => {
    setOrder(next);
    // 改变推荐规则时重新选版，但尊重用户明确跳过的作品。
    setWorks(rows => rows.map(work => work.manual && work.manual !== 'skip' ? { ...work, manual: undefined } : work));
  };
  const chosen = ranked.filter(work => work.selected);
  const items = chooseOne(chosen.flatMap(work => work.selected || []));
  const expires = Math.min(...chosen.map(work => work.expires));
  if (hidden) return null;
  return <>
    <Textarea label={pt('batchCodes')} rows={3} placeholder={'ABC-123\nABC-124'}
      value={text} isDisabled={action.busy} onChange={next => { setText(next); setWorks([]); setOrder([]) }} />
    <Choice name="library" value={target} options={status.libraries} disabled={action.busy}
      select={value => { setTarget(value); setWorks([]); setOrder([]) }} />
    {tooLong && <span role="alert">{pt('batchLong')}</span>}
    <p className={note}>{pt('batchHint', { count: queries.length })}</p>
    <div className={row}>
      {action.busy ? <>
        <span role="status">{progress}</span>
        <Button size="small" variant="secondary" onClick={() => controller.current?.abort()}>{pt('batchStop')}</Button>
      </> : <Button size="small" disabled={tooLong || !target || !queries.length}
        onClick={() => start(queries)}>{pt('batchStart')}</Button>}
      {!target && <span>{pt('noLibrary')}</span>}
    </div>
    <Problem error={action.error} />
    <FormatPicker value={format} change={mode => { setFormat(mode); changeOrder(order) }} />
    <LabelPriority items={works.flatMap(work => work.choices).filter(item => formatMatches(item, format))} value={order} change={changeOrder} />
    {ranked.map(work => <div key={work.code} className={block}>
      <div className={row}>
        <strong className={headline}>{work.code}</strong>
        {work.warning && <span>{work.warning}</span>}
        {work.filtered && <span className={note}>{formatFiltered()}</span>}
        {!work.filtered && !work.choices.length && !work.error && (work.unavailable || !work.warning) && <span>{pt(work.unavailable || 'batchEmpty')}</span>}
        <Problem error={work.error} />
        {((!work.choices.length && !work.filtered) || work.warning || work.expires <= Date.now()) &&
          <Button size="small" variant="secondary" disabled={action.busy} onClick={() => start([work.code], true)}>{pt('retry')}</Button>}
      </div>
      {!!work.choices.length && <>
        <Choice name="batchSource" value={work.selected?.candidate_id || 'skip'}
          options={[{ id: 'skip', label: pt('batchSkip') }, ...work.choices.map((item, index) => ({
            id: item.candidate_id, label: (index ? '' : pt('batchBest') + ' · ') + item.site_id + ' · ' + item.name + ' · ' + size(item.size_bytes) + (item.site_labels?.length ? ' · ' + item.site_labels.join(' / ') : ''),
          }))]} select={id => setWorks(rows => rows.map(entry => entry.code === work.code
            ? { ...entry, manual: id } : entry))} />
        {work.selected && <Info item={work.selected} />}
      </>}
    </div>)}
    {works.length > 0 && <div className={row + ' justify-between border-t border-separator-border pt-3'}>
      <strong>{summary(items)}</strong>
      {items.length < chosen.length && <span>{pt('batchDedup')}</span>}
      <Button size="small" disabled={action.busy || !items.length}
        onClick={() => review({ items, library: target, expires })}>{pt('batchDownload')}</Button>
    </div>}
  </>;
}

/** 仅从本机读取已选作品的番号，避免把作品名、路径或内部 ID 作为 PT 关键词。 */
function LibraryPicker({ ids, ...props }: Omit<Parameters<typeof CodePicker>[0], 'codes'> & { ids: number[] }) {
  const read = useQuery({
    queryKey: ['pt-selected-codes', ids], retry: false, gcTime: 0, staleTime: Infinity,
    queryFn: async ({ signal }) => {
      const codes: string[] = [];
      for (const id of ids) {
        const item = await fetchItem(id, signal);
        if (item.code) codes.push(item.code);
      }
      return codes;
    },
  });
  if (read.error) return <Problem error={read.error} retry={read.refetch} />;
  if (!read.data) return <span role="status">{pt('running')}</span>;
  return <>
    {!props.hidden && read.data.length < ids.length && <span>{pt('batchNoCode', { count: ids.length - read.data.length })}</span>}
    <CodePicker {...props} codes={read.data} />
  </>;
}

/** 打开时固定一份选择快照。确认后逐条送往同一下载器，忙碌期间不允许误关。 */
function BatchDialog({ initial, codes, library, close, assetIds, initialFormat }: {
  initialFormat?: FormatMode;
  initial?: Review; codes: string[]; assetIds?: number[]; library?: string; close(submitted: boolean): void;
}) {
  const status = useRead<Status>('status');
  const [review, setReview] = useState(initial);
  const delivery = useBatchSubmit();
  const submitted = !!delivery.rows.length;
  const dismiss = () => { if (!delivery.action.busy) close(submitted) };
  const data = status.data;
  const [, setNow] = useState(Date.now);
  useEffect(() => {
    if (!review || submitted) return;
    // 确认停留期间更新限免标记及候选过期状态。
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [review, submitted]);
  const expired = !!review && ((review.expires ?? Infinity) <= Date.now() || !data?.writable ||
    !review.items.every(item => available(item, data)));
  return <ModalFrame isOpen fitVisualViewport surfaceClassName="peach-react" width="collections" onOpenChange={open => { if (!open) dismiss() }}>
    <ModalHeader title={pt(review ? 'batchDownload' : 'batchSearch')} onClose={dismiss} closeDisabled={delivery.action.busy} />
    <div data-modal-body="" data-modal-content="" className="flex min-w-0 flex-col gap-4 overflow-y-auto">
      <Problem error={status.error} retry={status.refetch} />
      {data && !data.writable && <p>{pt('batchReadOnly')}</p>}
      {!initial && data?.writable && (assetIds
        ? <LibraryPicker initialFormat={initialFormat} ids={assetIds} status={data} review={setReview} hidden={!!review} />
        : <CodePicker initialFormat={initialFormat} codes={codes} status={data} library={library} review={setReview} hidden={!!review} />)}
      {review && submitted && <DeliveryList delivery={delivery} items={review.items} />}
      {review && !submitted && data && <>
        <p>{pt('batchCheck')}</p>
        {review.items.map(item => <div key={item.candidate_id} className={block}>
          <strong>{item.name}</strong><Info item={item} />
        </div>)}
        {expired ? <div className={row}><span>{pt('expired')}</span>
          <Button size="small" onClick={() => initial ? dismiss() : setReview(undefined)}>{pt('back')}</Button></div>
          : <Destination batch items={review.items} status={data} library={review.library}
            cancel={() => initial ? dismiss() : setReview(undefined)} submit={bodies => delivery.run(bodies, false, true)} />}
      </>}
    </div>
  </ModalFrame>;
}

/** 多选栏只预填番号，打开弹窗不会访问外部站点。 */
export function BatchButton({ items, codes, library, disabled, done, expires, assetIds, initialFormat }: {
  initialFormat?: FormatMode;
  items?: Candidate[]; codes?: string[]; assetIds?: number[]; library?: string; disabled?: boolean; done?(): void; expires?: number;
}) {
  const [open, setOpen] = useState<{ initial?: Review; codes: string[]; assetIds?: number[] }>();
  return <>
    <Button size="small" variant="secondary" disabled={disabled || (items && !items.length) || (codes && !codes.length)}
      onClick={() => setOpen({ initial: items && library ? { items, library, expires } : undefined, codes: codes || [], assetIds })}>
      {pt(items ? 'batchDownload' : 'batchSearch')}
    </Button>
    {open && <BatchDialog {...open} initialFormat={initialFormat} library={library} close={submitted => {
      setOpen(undefined);
      if (submitted) {
        window.dispatchEvent(new Event('peach:batch-closed'));
        done?.();
      }
    }} />}
  </>;
}
