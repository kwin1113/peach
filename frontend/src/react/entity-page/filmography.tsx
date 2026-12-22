import { FormatPicker, VrBadge, formatMatches, type VideoFormat, type FormatMode } from '../components/video-format';
/** 艺人详情默认加载历史片单。本次浏览的补充来源与多选不写回订阅。 */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { appSettingsStore, javLayout, storeJavLayout, JAV_LAYOUTS, cardRatio, gridLayout } from '@peach/appearance';
import { coverImage, coverUrl, remoteCoverUrl } from '@peach/card-art';
import { MediaGrid } from '../catalog-grid/catalog-grid-page';
import { CatalogDisplayControls } from '../catalog-grid/catalog-view-toggle';
import { useCatalogView } from '../catalog-grid/catalog-view';
import { Segments } from '../entity-filter/entity-filter-page';
import { ModalFrame, ModalHeader } from '../components/modal-frame';
import { ArtSlot } from '../components/art-slot';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/base/buttons/button';
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { SearchField } from '@/components/base/search-field/search-field';
import { FilterOption, FilterOptions } from '../components/filter-options';
import { Progress } from '../components/progress';
import { StatusLabel } from '../components/status-label';
import { Note } from '../components/note';
import { apiGet } from '../../api';
import { interfaceLanguage, t } from '../../i18n';
import { Pagination } from '../components/table-pagination';
import { BatchButton } from '../pt/batch';
import { Select, SelectItem } from '../components/select';
import { card, note, row, stack } from '../pt/shared';

interface Source { id: string; name?: string; proof?: string }
interface Work {
  video_format?: VideoFormat;
  asset_id?: number; code: string; key: string; title: string; date: string; cover: string;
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
    if (work.state === 'owned' && work.asset_id) prior.asset_id = work.asset_id;
    // 合并来源时保留任一明确 VR 证据，不能被先到的普通或未知分类覆盖。
    if (work.video_format === 'vr' || !prior.video_format || prior.video_format === 'unknown') prior.video_format = work.video_format;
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
    ? <span role="status">{tr('cooldown', { time: new Date(entry.retryAt).toLocaleTimeString(interfaceLanguage) })}</span>
    : <Button size="small" variant="secondary" onClick={retry}>{tr('retry')}</Button>;
}

const states: Work['state'][] = ['owned', 'missing', 'downloading', 'tracked'];
const kinds: Work['kind'][] = ['solo', 'group', 'compilation', 'unknown'];

/** 空集合表示不限。首次点选缩小范围，继续点按增减选项，选满或取消最后一项恢复不限。 */
function Facet<T extends string>({ options, value, change, reset, invert }: {
  options: T[]; value: T[]; change(next: T[]): void; reset: string; invert: string;
}) {
  function toggle(option: T) {
    const next = value.includes(option) ? value.filter(item => item !== option) : [...value, option];
    change(next.length === options.length ? [] : next);
  }
  const label = tr(reset === 'title' ? 'stateLabel' : 'kindLabel');
  return <div className={row}>
    <span className="min-w-16 text-body-2-regular text-text-secondary">{label}</span>
    {/* 窄屏将反选放在行标题右侧，保留整行宽度给筛选项。 */}
    <Button size="xs" variant="ghost" className="ml-auto bg-transparent sm:order-last sm:ml-0" disabled={!value.length}
      onClick={() => change(options.filter(item => !value.includes(item)))}>{tr(invert)}</Button>
    <FilterOptions label={label}>
      <FilterOption active={!value.length} name={tr(reset)} change={() => change([])} />
      {options.map(option => <FilterOption key={option} active={value.includes(option)} name={tr(option)}
        change={() => toggle(option)} />)}
    </FilterOptions>
  </div>;
}

/** 只使用 Peach 的同源图片接口。先尝试本地封面，再尝试站点签名图、已有番号资料和本地视频海报。 */
function FilmCover({ work, size }: { work: Work; size: 'big' | 'small' | 'list' }) {
  const [failed, setFailed] = useState<string[]>([]);
  const [preview, setPreview] = useState(false);
  const local = work.state === 'owned' && work.asset_id;
  const sources = [
    local && work.code && coverUrl(work, true),
    work.cover?.startsWith('/cover-image?') && work.cover,
    work.code && remoteCoverUrl(work),
    local && '/poster?id=' + local + '&c=4',
  ];
  const src = sources.find((url): url is string => !!url && !failed.includes(url));
  const title = work.code || work.title;
  const compact = size === 'list';
  const cls = compact ? 'relative flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg' : 'w-full';
  // 远程资源缺失时仅替换图片，保留状态、番号和可操作的勾选区域。
  if (!src) return <div data-media-pic="" className={cls}><span data-media-nopic="">{work.code || tr('noCode')}</span><VrBadge item={work} /></div>;
  const fail = () => setFailed(previous => previous.includes(src) ? previous : [...previous, src]);
  const layout = size === 'big' ? 'big' : 'small';
  const poster = src.startsWith('/poster?');
  const label = tr('preview', { title });
  return <>
    <button type="button" data-media-pic="" className={cls} aria-label={label} title={label} onClick={() => setPreview(true)}>
      {compact || poster
        ? <img src={src} loading="lazy" className="size-full object-contain" alt="" onError={fail} />
        : <ArtSlot artwork={{ kind: 'cover', html: coverImage({ code: work.code, title: work.title }, layout, false, { source: src }) }}
            onFailed={fail} />}
      <VrBadge item={work} />
    </button>
    {preview && <ModalFrame isOpen width="collections" fitVisualViewport onOpenChange={setPreview}>
      <ModalHeader title={title} onClose={() => setPreview(false)} />
      <div data-modal-body="" className="min-h-0 overflow-auto">
        <img className="mx-auto max-h-[75dvh] w-full object-contain" alt={title} src={src} onError={fail} />
      </div>
    </ModalFrame>}
  </>;
}

/** 同一份作品在两种视图共用选择和跳转规则。未入库记录没有资产 ID，不接入本地文件操作。 */
function FilmTile({ work, size, checked, disabled, toggle }: {
  work: Work; size: 'big' | 'small' | 'list'; checked: boolean; disabled: boolean; toggle(next: boolean): void;
}) {
  const compact = size === 'list';
  return <article data-film-work="" data-media-card={compact ? undefined : ''} data-selected={checked ? '' : undefined}
    className={compact ? 'flex min-w-0 items-center gap-3 border-t border-separator-border pt-3' : undefined}>
    <FilmCover work={work} size={size} />
    <div className="min-w-0 flex-1">
      <div className={row}>
        <Checkbox size="sm" isDisabled={disabled} isSelected={checked} onChange={toggle}>
          <strong className="text-body-medium">{work.code || tr('noCode')}</strong>
        </Checkbox>
        <StatusLabel tone={work.state === 'owned' ? 'success' : work.state === 'downloading' ? 'progress' : 'neutral'}>
          {tr(work.state)}
        </StatusLabel>
      </div>
      <div className="line-clamp-2 text-body-2-regular" title={work.title}>{work.title}</div>
      <div className={row}>
        <span className={note}>{work.date || tr('undated')} · {tr(work.kind)}</span>
        {work.state === 'owned' && !!work.asset_id &&
          <a className="underline" href={'/assets/' + work.asset_id}>{tr('openLocal')}</a>}
      </div>
    </div>
  </article>;
}

/** 片单与筛选区。跨页勾选以番号为准，新到的状态若变为在库或下载中，提交清单同步排除。 */
function Timeline({ entity, local, toolbar }: { entity: number; local: List; toolbar?: Element }) {
  // 和本地媒体共用显示偏好；切换视图只换渲染方式，筛选、页码、片单请求和选择状态由本层持有。
  const settings = appSettingsStore();
  useSyncExternalStore(settings.subscribe, settings.version, settings.version);
  const view = useCatalogView();
  const size = view === 'list' ? 'list' : javLayout();
  const ratio = cardRatio(gridLayout({ active: true, home: false, portrait: false }));
  const { history, load } = useHistory(entity, local.sources);
  const items = useMemo(() => mergeWorks(local.items, Object.values(history)), [local.items, history]);
  const [state, setState] = useState<Work['state'][]>([]);
  const [kind, setKind] = useState<Work['kind'][]>([]);
  const [format, setFormat] = useState<FormatMode>('exclude_vr');
  const [year, setYear] = useState('all');
  const [text, setText] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(new Set<string>());
  const pending = Object.values(history).some(entry => entry.state === 'loading');
  const partial = Object.values(history).some(entry => ['failed', 'limited'].includes(entry.state));
  const years = [...new Set(items.map(item => item.date.slice(0, 4)).filter(Boolean))];
  const visible = items.filter(item => formatMatches(item, format) && (!state.length || state.includes(item.state)) &&
    (!kind.length || kind.includes(item.kind)) && (year === 'all' || item.date.startsWith(year)) &&
    (item.code + ' ' + item.title).toLowerCase().includes(text.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(visible.length / pageSize));
  const current = Math.min(page, pages);
  const shown = visible.slice((current - 1) * pageSize, current * pageSize);
  const canPick = (item: Work) => !!item.code && item.state === 'missing';
  // 保留跨页勾选，但 PT 只收到当前筛选范围内的番号。恢复筛选后仍能看到原来的选择。
  const chosen = (item: Work) => canPick(item) && selected.has(item.code);
  const picked = items.filter(chosen).map(item => item.code);
  const codes = visible.filter(chosen).map(item => item.code);
  const hidden = picked.length - codes.length;
  const available = shown.filter(canPick);
  const all = available.length > 0 && available.every(item => selected.has(item.code));
  /** 跨页累积当前仍可下载的番号，取消本页选择时保留其他页。 */
  const pick = (works: Work[], checked: boolean) => {
    const next = new Set(picked);
    for (const item of works) {
      if (!checked) next.delete(item.code);
      else next.add(item.code);
    }
    setSelected(next);
  };
  const owned = items.filter(item => item.state === 'owned').length;
  const list = useRef<HTMLDivElement>(null);
  /** 只在翻页时回到作品区，调整筛选或输入搜索词时保持视口位置。 */
  function change(next: number) {
    setPage(next);
    list.current?.scrollIntoView?.({ block: 'start' });
  }
  const tools = <div className={card} data-film-tools="">
    <div className={row + ' justify-between'}>
      <div className="flex min-w-0 grow basis-44 flex-wrap items-center gap-x-2 gap-y-1">
        <strong className="text-title-3-medium">{tr('progress', { owned, total: items.length })}</strong>
        <span className={note}>{tr(pending ? 'loading' : partial ? 'partial' : 'known')}</span>
      </div>
      {/* 视图和卡片大小一起换行，不能让两组图标挤窄馆藏读数。 */}
      <div className="flex max-w-full flex-wrap items-center gap-2">
        <CatalogDisplayControls cardLayout={<Segments label={t('catalog:entityFilter.javCardLayout')}
          value={javLayout()} options={JAV_LAYOUTS} onChange={storeJavLayout} />} />
      </div>
    </div>
    <Progress meter tinted label={tr('collection')} max={items.length || 1} value={owned} />
    <div className={row + ' justify-between'}>
      <div className={row}>
        {!local.sources.length && <span className={note}>{tr('noSources')}</span>}
        {Object.values(history).map(entry => <div className={row} key={entry.source.id}>
          <span className={note}>{provider(entry.source.id)} · {entry.items.length}
            {entry.total != null ? ' / ' + entry.total : ''} · {tr(entry.state)}</span>
          {entry.state === 'failed' && <RetrySource entry={entry} retry={() => load(entry.source, entry)} />}
        </div>)}
      </div>
      <MoreSources entity={entity} history={history} add={load} />
    </div>
    <div className="inline-grid w-full min-w-0 items-center gap-2 border-t border-separator-border pt-3 sm:grid-cols-[minmax(0,1fr)_13rem]">
      <div data-film-search=""><SearchField aria-label={tr('search')} placeholder={tr('search')}
        clearLabel={t('catalog:shared.clearSearch')} value={text} onChange={value => { setText(value); setPage(1) }} /></div>
      <Select prefix={tr('year')} aria-label={tr('year')} selectedKey={year}
        onSelectionChange={key => { if (key !== null) { setYear(String(key)); setPage(1) } }}>
        {['all', ...years].map(value => <SelectItem key={value} id={value}>{value === 'all' ? tr('all') : value}</SelectItem>)}
      </Select>
    </div>
    <Facet options={states} value={state} reset="title" invert="invertState"
      change={next => { setState(next); setPage(1) }} />
    <FormatPicker value={format} change={mode => { setFormat(mode); setPage(1) }} />
    <Facet options={kinds} value={kind} reset="anyKind" invert="invertKind"
      change={next => { setKind(next); setPage(1) }} />
    <div ref={list} className={row + ' scroll-mt-24 border-t border-separator-border pt-3'}>
      <strong className="text-body-medium">{tr('results', { count: visible.length })}</strong>
      <span className={note + ' mr-auto'}>{tr('coverHint')}</span>
      <Button size="small" variant="secondary" disabled={!available.length}
        onClick={() => pick(available, !all)}>{tr(all ? 'unselect' : 'select')}</Button>
      <span className={note}>{tr('selected', { count: codes.length })}</span>
      {hidden > 0 && <span className={note}>{tr('hiddenSelected', { count: hidden })}</span>}
      {!!picked.length && <Button size="small" variant="ghost" onClick={() => setSelected(new Set())}>{tr('clear')}</Button>}
      <BatchButton initialFormat={format} codes={codes} disabled={pending} done={() => setSelected(new Set())} />
      {pending && <span className={note}>{tr('loading')}</span>}
    </div>
  </div>;
  const tiles = shown.map(work => <FilmTile key={work.key} work={work} size={size}
    disabled={!canPick(work)}
    checked={canPick(work) && selected.has(work.code)} toggle={next => pick([work], next)} />);
  return <div className={stack}>
    {toolbar ? createPortal(tools, toolbar) : tools}
    {!visible.length && !pending && <Note tone="neutral">{tr('empty')}</Note>}
    {view === 'cards' ? <div data-entity-grid="" data-film-size={size} style={{ '--card-ratio': ratio } as CSSProperties}>
      <MediaGrid>{tiles}</MediaGrid>
    </div> : <div className={stack} data-catalog-view-mode="list">{tiles}</div>}
    {pages > 1 && <Pagination page={current} pages={pages} onPage={change} label={tr('title')} />}
  </div>;
}

/** 进入艺人详情即加载。离开时取消片单请求，保留 PT 操作本身的确认流程。 */
export function Filmography({ id, name, toolbar }: { id: number; name: string; toolbar?: Element }) {
  const list = useQuery({
    queryKey: ['filmography', id], refetchOnWindowFocus: false, retry: false, gcTime: 0, refetchOnReconnect: false,
    queryFn: ({ signal }) => apiGet<List>(url(id), signal),
  });
  return <section className={stack} aria-label={name + ' · ' + tr('title')} data-filmography="">
    {list.isPending ? <p role="status">{tr('loading')}</p> : list.error
      ? <Button size="small" onClick={() => list.refetch()}>{tr('retry')}</Button>
      : <Timeline key={id} entity={id} local={list.data} toolbar={toolbar} />}
  </section>;
}
