/** 艺人历史片单只在用户打开后请求。当前窗口的补充来源与多选不写回订阅。 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { apiGet } from '../../api';
import { t } from '../../i18n';
import { ModalFrame, ModalHeader } from '../components/modal-frame';
import { Pagination } from '../components/table-pagination';
import { BatchButton, batchCodeLimit } from '../pt/batch';
import { Select, SelectItem } from '../components/select';
import { note, row, stack } from '../pt/shared';

interface Source { id: string; name?: string; proof?: string }
interface Work {
  code: string; key: string; title: string; date: string; cover: string;
  kind: 'solo' | 'group' | 'compilation' | 'unknown'; state: 'missing' | 'owned' | 'downloading' | 'tracked';
}
interface List { items: Work[]; sources: Source[] }
interface Page { items: Work[]; retry_after_s?: number; next?: number; total?: number; limited?: boolean }
interface History { retryAt?: number; source: Source; items: Work[]; page: number; total?: number; state: 'loading' | 'failed' | 'done' | 'limited' }
const pageSize = 24;
const tr = (key: string, values: Record<string, number | string> = {}) => t('catalog:filmography.' + key, values);
const url = (entity: number) => '/api/jav/filmography?entity=' + entity;
const provider = (id: string) => id.startsWith('dmm:') ? 'DMM' : 'JavDB';

/** 一条来源顺序取页。失败保留前页、重试从断点开始，站点重复返回首页时及时止步。 */
function useHistory(entity: number, sources: Source[]) {
  const [history, setHistory] = useState<Record<string, History>>({});
  const active = useRef(new Map<string, AbortController>());
  /** 仅为当前来源持有取消令牌，避免双击重试并发拉取同一页。 */
  const load = async (source: Source, previous?: History) => {
    const id = source.id;
    if (active.current.has(id)) return;
    const controller = new AbortController();
    active.current.set(id, controller);
    const { signal } = controller;
    let progress: History = { source, items: previous?.items || [], page: previous?.page || 1, state: 'loading' };
    const update = (change: Partial<History>) => {
      progress = { ...progress, ...change };
      const snapshot = progress;
      if (!signal.aborted) setHistory(current => ({ ...current, [id]: snapshot }));
    };
    update({});
    try {
      while (!signal.aborted) {
        const params = new URLSearchParams({ source: id, page: String(progress.page) });
        if (source.proof) params.set('proof', source.proof);
        const data = await apiGet<Page>(url(entity) + '&' + params, signal);
        if (signal.aborted) break;
        if (data.retry_after_s) {
          update({ state: 'failed', retryAt: Date.now() + data.retry_after_s * 1000 });
          break;
        }
        const next = data.next;
        if (next && (next !== progress.page + 1 || !data.items.length)) throw new Error();
        const items = progress.items.concat(data.items);
        // 来源页码发生漂移时不把同一首页反复计入进度。
        const repeated = progress.page > 1 && data.items.length > 0 &&
          data.items.every((work, index) => progress.items[index]?.key === work.key) &&
          data.items.length === progress.items.length / (progress.page - 1);
        if (repeated) throw new Error();
        update({ items, page: next || progress.page, total: data.total ?? progress.total,
          state: data.limited ? 'limited' : next ? 'loading' : 'done' });
        if (!next) break;
      }
    } catch {
      if (!signal.aborted) update({ state: 'failed' });
    } finally {
      if (active.current.get(id) === controller) active.current.delete(id);
    }
  };
  useEffect(() => {
    const requests = active.current;
    for (const source of sources) void load(source);
    return () => {
      for (const request of requests.values()) request.abort();
      requests.clear();
    };
  }, [entity, sources]);
  return { history, load };
}

/** 以服务端归一番号合并，保留馆藏优先级并用互补来源补齐缺图、发行日与出演类型。 */
function mergeWorks(local: Work[], sources: History[]) {
  const items = new Map<string, Work>();
  const rank = { owned: 3, downloading: 2, tracked: 1, missing: 0 };
  for (const work of [...local, ...sources.flatMap(source => source.items)]) {
    const prior = items.get(work.key);
    if (!prior) { items.set(work.key, { ...work }); continue }
    if (rank[work.state] > rank[prior.state]) prior.state = work.state;
    if (!prior.cover) prior.cover = work.cover;
    if (!prior.date || (work.date && work.date < prior.date)) prior.date = work.date;
    if (!prior.title || prior.title === prior.code) prior.title = work.title;
    if (prior.kind === 'unknown' || work.kind === 'compilation') prior.kind = work.kind;
  }
  return [...items.values()].sort((a, b) => b.date.localeCompare(a.date) || a.key.localeCompare(b.key));
}

/** 只有用户明确选择时加载未绑定的身份，保留同名候选各自的站点编号以供分辨。 */
function MoreSources({ entity, history, add }: {
  entity: number; history: Record<string, History>; add(source: Source): void;
}) {
  const [show, setShow] = useState(false);
  const search = useQuery({
    queryKey: ['film-candidates', entity], enabled: show, retry: false, staleTime: 300000, refetchOnWindowFocus: false,
    queryFn: ({ signal }) => apiGet<{ sources: Source[]; unavailable: string[] }>(url(entity) + '&match=1', signal),
  });
  const choices = search.data?.sources.filter(item => !history[item.id]) || [];
  return <div className={row}>
    <Button size="small" variant="secondary" aria-expanded={show} onClick={() => setShow(!show)}>{tr('more')}</Button>
    {show && <>
      <span className={note}>{tr('temporary')}</span>
      {search.isFetching && <span role="status">{tr('matching')}</span>}
      {search.error && <Button variant="secondary" size="small" onClick={() => search.refetch()}>{tr('retry')}</Button>}
      {search.data && !choices.length && <span>{tr('noMore')}</span>}
      {search.data?.unavailable.map(site => <span key={site}>{site} · {tr('failed')}</span>)}
      {choices.map(item => <Button key={item.id} size="small" variant="secondary" onClick={() => add(item)}>
        {item.name} · {item.id}
      </Button>)}
    </>}
  </div>;
}

/** 已触发冷却时只在本地等候。到期后允许手动重试，不自动发起站点访问。 */
function RetrySource({ entry, retry }: { entry: History; retry(): void }) {
  const [now, tick] = useState(Date.now);
  const wait = (entry.retryAt || 0) - now;
  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => tick(Date.now()), Math.min(wait, 3600000));
    return () => clearTimeout(timer);
  }, [wait]);
  return wait > 0 && entry.retryAt
    ? <span role="status">{tr('cooldown', { time: new Date(entry.retryAt).toLocaleTimeString() })}</span>
    : <Button size="small" variant="secondary" onClick={retry}>{tr('retry')}</Button>;
}

/** 片单与筛选区。跨页勾选以番号为准，新到的状态若变为在库或下载中，提交清单同步排除。 */
function Timeline({ entity, local }: { entity: number; local: List }) {
  const { history, load } = useHistory(entity, local.sources);
  const items = useMemo(() => mergeWorks(local.items, Object.values(history)), [local.items, history]);
  const [state, setState] = useState('all');
  const [kind, setKind] = useState('all');
  const [year, setYear] = useState('all');
  const [text, setText] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(new Set<string>());
  const pending = Object.values(history).some(entry => entry.state === 'loading');
  const partial = Object.values(history).some(entry => ['failed', 'limited'].includes(entry.state));
  const years = [...new Set(items.map(item => item.date.slice(0, 4)).filter(Boolean))];
  const visible = items.filter(item => (state === 'all' || item.state === state) &&
    (kind === 'all' || item.kind === kind) && (year === 'all' || item.date.startsWith(year)) &&
    (item.code + ' ' + item.title).toLowerCase().includes(text.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(visible.length / pageSize));
  const current = Math.min(page, pages);
  const shown = visible.slice((current - 1) * pageSize, current * pageSize);
  const canPick = (item: Work) => !!item.code && item.state === 'missing';
  const codes = items.filter(item => canPick(item) && selected.has(item.code)).map(item => item.code);
  const available = shown.filter(canPick);
  const all = available.length > 0 && available.every(item => selected.has(item.code));
  const overLimit = !all && new Set([...codes, ...available.map(item => item.code)]).size > batchCodeLimit;
  /** 仅保留目前仍能提交的番号，跨页总数遵循 PT 面板上限。 */
  const pick = (works: Work[], checked: boolean) => {
    const next = new Set(codes);
    for (const item of works) {
      if (!checked) next.delete(item.code);
      else if (next.size < batchCodeLimit) next.add(item.code);
    }
    setSelected(next);
  };
  const owned = items.filter(item => item.state === 'owned').length;
  const list = useRef<HTMLDivElement>(null);
  const change = (next: number) => { setPage(next); if (list.current) list.current.scrollTop = 0 };
  return <>
    <div data-modal-body="" data-modal-content="" ref={list} className="min-h-0 overflow-y-auto">
      <div className={stack}>
        <div className={row}>
          <strong>{tr('progress', { owned, total: items.length })}</strong>
          <span className={note}>{tr(pending ? 'loading' : partial ? 'partial' : 'known')}</span>
        </div>
        <progress className="h-1.5 w-full" max={items.length || 1} value={owned} aria-label={tr('collection')} />
        <div className={row}>
          {!local.sources.length && <span className={note}>{tr('noSources')}</span>}
          {Object.values(history).map(entry => <div className={row} key={entry.source.id}>
            <span className={note}>{provider(entry.source.id)} · {entry.items.length}
              {entry.total != null ? ' / ' + entry.total : ''} · {tr(entry.state)}</span>
            {entry.state === 'failed' && <RetrySource entry={entry} retry={() => load(entry.source, entry)} />}
          </div>)}
        </div>
        <MoreSources entity={entity} history={history} add={load} />
        <div className={row}>
          {['all', 'owned', 'missing', 'downloading', 'tracked'].map(value => <Button key={value} size="small"
            aria-pressed={state === value} variant={state === value ? 'primary' : 'secondary'}
            onClick={() => { setState(value); change(1) }}>{tr(value)}</Button>)}
        </div>
        <div className={row}>
          {['all', 'solo', 'group', 'compilation', 'unknown'].map(value => <Button key={value} size="small"
            aria-pressed={kind === value} variant={kind === value ? 'primary' : 'secondary'}
            onClick={() => { setKind(value); change(1) }}>{tr(value === 'all' ? 'anyKind' : value)}</Button>)}
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div data-film-search=""><Input label={tr('search')} value={text} onChange={value => { setText(value); change(1) }} /></div>
          <Select prefix={tr('year')} aria-label={tr('year')} selectedKey={year}
            onSelectionChange={key => { if (key !== null) { setYear(String(key)); change(1) } }}>
            {['all', ...years].map(value => <SelectItem key={value} id={value}>{value === 'all' ? tr('all') : value}</SelectItem>)}
          </Select>
        </div>
        <div className={row}>
          <strong>{tr('results', { count: visible.length })}</strong>
          <Button size="small" variant="secondary" disabled={!available.length || overLimit}
            onClick={() => pick(available, !all)}>{tr(all ? 'unselect' : 'select')}</Button>
          {(overLimit || codes.length >= batchCodeLimit) && <span className={note}>{tr('limit', { count: batchCodeLimit })}</span>}
        </div>
        {!visible.length && !pending && <p>{tr('empty')}</p>}
        {shown.map((work, index) => <div key={work.key}>
          {(!index || work.date.slice(0, 4) !== shown[index - 1].date.slice(0, 4)) &&
            <h3 className="mb-2 text-title-2-medium">{work.date.slice(0, 4) || tr('undated')}</h3>}
          <label data-film-work="" className="flex min-w-0 items-center gap-3 border-t border-separator-border pt-3">
            <input type="checkbox" className="size-4 shrink-0" disabled={!canPick(work) || (codes.length >= batchCodeLimit && !selected.has(work.code))}
              checked={canPick(work) && selected.has(work.code)} onChange={event => pick([work], event.target.checked)} />
            {work.cover && <img src={work.cover} alt="" loading="lazy" className="h-14 w-20 shrink-0 rounded-lg object-cover"
              onError={event => { event.currentTarget.hidden = true }} />}
            <div className="min-w-0 flex-1">
              <div className={row}>
                <strong>{work.code || tr('noCode')}</strong>
                <span className={note}>{work.date} · {tr(work.kind)} · {tr(work.state)}</span>
              </div>
              <div className="line-clamp-2 text-body-2-regular">{work.title}</div>
            </div>
          </label>
        </div>)}
        {pages > 1 && <Pagination page={current} pages={pages} onPage={change} label={tr('title')} />}
      </div>
    </div>
    <footer data-modal-footer="actions">
      <div className={row}>
        <span>{tr('selected', { count: codes.length })}</span>
        {!!codes.length && <Button size="small" variant="ghost" onClick={() => setSelected(new Set())}>{tr('clear')}</Button>}
        <BatchButton codes={codes} disabled={pending} done={() => setSelected(new Set())} />
        {pending && <span className={note}>{tr('loading')}</span>}
      </div>
    </footer>
  </>;
}

/** 用户打开弹窗后才读取本机和远程片单，关闭后取消正在翻页的请求。 */
export function Filmography({ id, name }: { id: number; name: string }) {
  const [open, setOpen] = useState(false);
  const list = useQuery({
    queryKey: ['filmography', id], enabled: open, refetchOnWindowFocus: false, retry: false, gcTime: 0, refetchOnReconnect: false,
    queryFn: ({ signal }) => apiGet<List>(url(id), signal),
  });
  return <>
    <Button size="small" onClick={() => setOpen(true)}>{tr('title')}</Button>
    {open && <ModalFrame isOpen width="collections" onOpenChange={setOpen} fitVisualViewport>
      <ModalHeader title={name + ' · ' + tr('title')} onClose={() => setOpen(false)} />
      {list.isPending ? <p role="status">{tr('loading')}</p> : list.error
        ? <Button size="small" onClick={() => list.refetch()}>{tr('retry')}</Button>
        : <Timeline key={id} entity={id} local={list.data} />}
    </ModalFrame>}
  </>;
}
