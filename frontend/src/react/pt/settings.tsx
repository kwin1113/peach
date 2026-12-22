/** 连接和下载器共用探测、新建、修订锁与凭据生命周期。路径映射单独固化版本。 */
import { useState } from 'react';
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { Chip } from '@/components/base/badges/chip';
import { Button, ButtonLink } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { v1Send } from '../../api/v1';
import { StatusLabel } from '../components/status-label';
import { FieldsetTitle } from '../components/fieldset';
import { Dispatch } from './dispatch';
import { Mappings } from './mappings';
import { API, block, card, Choice, choices, date, enc, fields, headline, tile, caption, label, note, type Option, Problem, pt,
  row, type Status, useAction, useOptions, useRead, write } from './shared';

/** 站点配置与远端实测分开展示，搜索成功不能作为实际取种凭据。 */
interface Report {
  stages?: Record<string, { state: string; reason?: string; checked_at?: string }>;
  mode?: string;
  download_config?: 'preset' | 'custom' | 'missing';
  ok: boolean; state: string; reason?: string; revision: number;
  capabilities?: Record<string, { state: string; reason?: string; checked_at?: string }>;
  risks?: string[]; protocol?: string; app_version?: string; default_save_path?: string;
}
// 与站方公开建议和后端默认值一致。旧配置在首次打开时无需保存即可使用。
const caps = { search_day: 1000, detail_hour: 100, acquire_hour: 100, acquire_day: 1000 };
type LimitKey = keyof typeof caps;
const limitKeys = Object.keys(caps) as LimitKey[];
/** 编辑时保留原始输入，让清空、越界和小数能显示错误而不自动改变数值。 */
function limitDraft(saved?: typeof caps) {
  return Object.fromEntries(limitKeys.map(k => [k, String(saved?.[k] ?? caps[k] * 0.8)]));
}

export interface Endpoint extends Option, Report {
  limits?: typeof caps; limits_revision?: number;
  enabled: boolean; site_id?: string; kind?: string; driver?: string; categories?: string[]; uses?: string[]; secret_present: boolean;
}
type Kind = 'connections' | 'downloaders';
const list = (value: string) => value.split(/[,，\s]+/).filter(Boolean);

/** 观测时间属于单个阶段，连接测试与实际下载可发生在完全不同的日期。 */
function SiteStages({ data }: { data: Report }) {
  const stages = data.stages || {};
  const names = ['auth', stages.latest ? 'latest' : 'search', 'resolve', 'receive'];
  const needsReview = [stages.resolve, stages.receive].some(item => ['blocked', 'uncertain'].includes(item?.state));
  return <div className="flex min-w-0 flex-col gap-2" role="status">
    <dl className="inline-grid w-full min-w-0 grid-cols-2 gap-2 @xl:grid-cols-4">
      {names.map(name => {
        const item = stages[name];
        const state = item?.state;
        const color = state === 'verified' ? 'lime' : state === 'blocked' ? 'rose' : state === 'uncertain' ? 'orange' : 'neutral';
        const status = state === 'verified' ? 'verified' : state === 'blocked' ? 'failed' : state === 'uncertain' ? 'stageUncertain' : 'stageUnknown';
        return <div key={name} className={tile + ' flex min-w-0 flex-col gap-1.5'}>
          <dt className="text-body-2-medium">{pt(name === 'search' ? 'stageSearch' : name)}</dt>
          <dd className="flex flex-col items-start gap-1">
            <Chip color={color} variant="caption">{pt(status)}</Chip>
            {item?.checked_at && <time className={caption} dateTime={item.checked_at}>{date(item.checked_at)}</time>}
            {item?.reason && <span className="text-body-2-regular">{label(item.reason)}</span>}
          </dd>
        </div>;
      })}
    </dl>
    {data.download_config && <p className={note}>{pt({
      preset: 'downloadPreset', custom: 'downloadCustom', missing: 'downloadMissing',
    }[data.download_config])}</p>}
    {needsReview && <div className={row}>
      <span className={note}>{pt('reviewOriginal')}</span>
      <ButtonLink href="/downloads" size="small">{pt('viewTasks')}</ButtonLink>
    </div>}
  </div>;
}

/** 探测仅报告可验证的能力，未测试项保留未知状态。 */
function ProbeInfo({ data }: { data?: Report }) {
  if (data?.stages) return <SiteStages data={data} />;
  return data ? <div className={note} role="status">
    <p>{label(data.state)} {data.reason && label(data.reason)} {data.app_version} {data.protocol} {data.default_save_path}</p>
    <div className={row}>
      {Object.entries(data.capabilities || {}).map(([name, item]) => <span key={name} title={date(item.checked_at)}>
        {label(name)} · {label(item.state)} {item.reason && label(item.reason)}
      </span>)}
    </div>
    {data.download_config && <p>{pt({
      preset: 'downloadPreset', custom: 'downloadCustom', missing: 'downloadMissing',
    }[data.download_config])}</p>}
    {data.risks?.map(risk => <p key={risk}>{label(risk)}</p>)}
  </div> : null;
}

/** 草稿凭据只放组件内，离开或成功保存即销毁。编辑时空地址不覆盖已存端点。 */
function Editor({ kind, saved, close }: { kind: Kind; saved?: Endpoint; close(): void }) {
  const site = kind === 'connections';
  const [driver, setDriver] = useState(saved?.kind || saved?.driver || (site ? 'mteam' : 'qbittorrent'));
  const [uses, setUses] = useState(saved?.uses || [driver === 'rss' ? 'latest' : 'search']);
  const [restore, setRestore] = useState(false);
  const [limits, setLimits] = useState(() => limitDraft(saved?.limits));
  const [advanced, setAdvanced] = useState(false);
  const [name, setName] = useState(saved?.label || '');
  const [id, setId] = useState(saved?.site_id || 'mteam');
  const [mode, setMode] = useState(saved ? 'keep' : 'normal');
  const [address, setAddress] = useState('');
  const [trackers, setTrackers] = useState('');
  const [hosts, setHosts] = useState('');
  const [categories, setCategories] = useState(saved?.categories?.join(', ') || '');
  const [user, setUser] = useState('');
  const [secret, setSecret] = useState('');
  const [change, setChange] = useState(saved ? 'keep' : 'replace');
  const [report, setReport] = useState<Report>();
  const action = useAction();
  const rss = driver === 'rss';
  const mteam = driver === 'mteam';
  const replace = change === 'replace';
  // 站点预设在后端生效，前端留空表示使用默认值，编辑旧配置时不覆盖已有授权。
  const showOptions = !mteam || advanced;
  const labelValue = name.trim() || (mteam && !saved ? pt('mteam') : '');
  const originalLimits = limitDraft(saved?.limits);
  const changedLimits = mteam && limitKeys.some(k => limits[k] !== originalLimits[k]);
  const validLimits = limitKeys.every(k => /^[1-9][0-9]*$/.test(limits[k]) && Number(limits[k]) <= caps[k])
    && Number(limits.acquire_hour) <= Number(limits.acquire_day);
  const valid = (!mteam || validLimits) && labelValue && (!site || (id.trim() && uses.some(use => use !== 'auto'))) && (address.trim() || (saved && !rss) || mteam || (saved && !replace))
    && (!saved || !address.trim() || change !== 'keep') && (!replace || rss || (site ? secret || (!saved && !mteam) : !saved || user || secret));

  // 只发明确填写的覆盖项，空 profile 会让服务端撤销原本有效的探测。
  const profile = {
    ...(mteam && mode !== 'keep' ? { mode } : {}),
    ...(restore ? { tracker_hosts: [], download_hosts: [] } : {}),
    ...(trackers.trim() ? { tracker_hosts: list(trackers) } : {}),
    ...(mteam && hosts.trim() ? { download_hosts: list(hosts) } : {}),
  };
  /** 切换协议后清掉上一个站点的凭据和授权，不带到另一个站点。 */
  const selectDriver = (value: string) => {
    setLimits(limitDraft()); setDriver(value); setId(value); setAdvanced(false); setTrackers(''); setHosts(''); setCategories('');
    setUses([value === 'rss' ? 'latest' : 'search']); setReport(undefined); setAddress(''); setSecret(''); setUser('');
  };
  // 探测与新建从同一份表单取值，旧站点的授权范围和未编辑的主机白名单不变。
  const body = () => ({
    label: labelValue,
    ...(saved ? { expected_revision: saved.revision, secret_action: change } : {}),
    ...(site ? {
      ...(changedLimits ? { limits: Object.fromEntries(limitKeys.map(k => [k, Number(limits[k])])),
        ...(saved ? { expected_limits_revision: saved.limits_revision ?? 0 } : {}) } : {}),
      ...(!saved ? { site_id: id.trim(), kind: driver } : {}), uses,
      ...(address.trim() ? { endpoint_profile: address.trim() } : {}),
      ...(Object.keys(profile).length ? { profile } : {}),
      categories: list(categories),
      ...(replace && !rss ? { secret: { [mteam ? 'x_api_key' : 'api_key']: secret } } : {}),
    } : {
      ...(!saved ? { driver, mapping_ids: [] } : {}),
      ...(address.trim() ? { endpoint: address.trim() } : {}),
      ...(replace ? { auth: { username: user, password: secret } } : {}),
    }),
  });
  const save = () => action.run(async () => {
    // 只改额度时沿用连接修订，避免影响之前提交的下载请求。
    const onlyLimits = saved && changedLimits && !Object.keys(profile).length && !address.trim()
      && labelValue === saved.label && change === 'keep' && categories === (saved.categories?.join(', ') || '')
      && uses.join() === (saved.uses || ['search']).join();
    const draft = body();
    if (saved) await write(kind + '/' + enc(saved.id), onlyLimits
      ? { limits: 'limits' in draft ? draft.limits : undefined, expected_revision: saved.revision,
          expected_limits_revision: saved.limits_revision ?? 0 } : draft, 'PATCH');
    else await write(kind, body());
    close();
  });
  return <div className={block} onInput={() => setReport(undefined)}>
    <h4 className={headline}>{pt(saved ? 'edit' : site ? 'addSite' : 'addClient')}</h4>
    <div className={fields}>
      <Choice name="protocol" disabled={!!saved || action.busy} value={driver}
        options={site ? choices('mteam', 'torznab', 'rss') : choices('qbittorrent', 'transmission')}
        select={selectDriver} />
      {mteam && <Choice name="mode" value={mode} disabled={action.busy} options={saved ? choices('keep', 'normal', 'adult') : choices('normal', 'adult')}
        select={value => { setMode(value); setReport(undefined) }} />}
      {saved && <Choice name="credentials" value={change} options={choices('keep', 'replace', 'clear')} disabled={action.busy}
        select={value => { setChange(value); setSecret(''); setUser(''); setAddress('') }} />}
      {!site && replace && <Input label={pt('user')} value={user} onChange={setUser} isDisabled={action.busy} autoComplete="off" />}
      {replace && !rss && <Input label={pt(site ? 'apiKey' : 'password')} type="password" autoComplete="new-password"
        value={secret} onChange={setSecret} isDisabled={action.busy} />}
    </div>
    {mteam && <div className={row}>
      <Button size="small" variant="secondary" aria-expanded={advanced} disabled={action.busy}
        onClick={() => setAdvanced(!advanced)}>{pt(advanced ? 'collapseAdvanced' : 'advancedSettings')}</Button>
      <span className={note}>{pt(saved ? 'keepSiteSettings' : 'mteamDefaults')}</span>
    </div>}
    {saved && mteam && advanced && <div className={row}>
      <Button size="small" variant="secondary" disabled={action.busy} aria-pressed={restore}
        onClick={() => { setRestore(!restore); setTrackers(''); setHosts('') }}>
        {pt(restore ? 'undoHostReset' : 'resetHosts')}
      </Button>
      <span className={note}>{pt('hostResetHint')}</span>
    </div>}
    {restore && <p>{pt('hostResetPending')}</p>}
    {showOptions && <div className={fields}>
      <Input label={pt('label')} value={name} placeholder={mteam ? pt('mteam') : undefined} onChange={setName} isDisabled={action.busy} />
      {site && <Input label={pt('siteId')} value={id} onChange={setId} isDisabled={!!saved || action.busy} />}
      {(!saved || replace || (!rss && change === 'clear')) && <Input label={pt(rss ? 'feed' : 'endpoint')} type={rss ? 'password' : 'text'}
        placeholder={saved ? pt('unchanged') : mteam ? pt('defaultMteam') : undefined} autoComplete="off"
        value={address} onChange={setAddress} isDisabled={action.busy} />}
      {site && <>
        <Input label={pt('trackerHosts')} placeholder={saved ? pt('unchanged') : undefined} value={trackers} onChange={setTrackers} isDisabled={action.busy || restore} />
        {mteam && <Input label={pt('downloadHosts')} placeholder={saved ? pt('unchanged') : undefined} value={hosts} onChange={setHosts} isDisabled={action.busy || restore} />}
        <Input label={pt('categories')} value={categories} onChange={setCategories} isDisabled={action.busy} />
      </>}
    </div>}
    {mteam && advanced && <fieldset className="flex min-w-0 flex-col gap-2">
      <legend>{pt('rateLimits')}</legend>
      <div className={fields}>
        {limitKeys.map(k => <label key={k} className="flex min-w-0 flex-col gap-1 text-body-2-medium">
          {pt(k)}
          <input className="h-9 w-full min-w-0 rounded-lg border border-border-button-default bg-background-primary-default px-3 text-body-regular tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring" type="number"
            min={1} max={caps[k]} step={1} value={limits[k]} disabled={action.busy}
            onChange={e => setLimits({ ...limits, [k]: e.target.value })} />
        </label>)}
      </div>
      <div className={row}>
        <Button size="small" variant="secondary" disabled={action.busy}
          onClick={() => { setReport(undefined); setLimits(limitDraft()) }}>{pt('resetLimits')}</Button>
        <span className={note}>{pt('rateHelp')}</span>
      </div>
    </fieldset>}
    {mteam && !validLimits && <p role="alert">{pt('rateError')}</p>}
    {site && showOptions && <fieldset className="flex min-w-0 flex-col gap-2">
      <legend>{pt('uses')}</legend>
      <div className={row}>
        {(rss ? ['latest', 'auto'] : ['search', 'latest', 'auto']).map(use =>
          <Checkbox key={use} isDisabled={action.busy} isSelected={uses.includes(use)} onChange={checked => {
            setReport(undefined);
            setUses(checked ? [...uses, use] : uses.filter(entry => entry !== use));
          }}>{pt(use === 'auto' ? 'authorizeAuto' : use)}</Checkbox>)}
      </div>
      <p className={note}>{pt('sitePermissionHelp')}</p>
    </fieldset>}
    {showOptions && <p className={note}>{pt(site ? 'hostHelp' : 'clientHelp')}</p>}
    {saved && change !== 'keep' && <p>{pt('changedSecret')}</p>}
    <div className={row}>
      {!saved && <Button size="small" variant="secondary" disabled={action.busy || !valid}
        onClick={() => action.run(async () => setReport(await v1Send<Report>(API + kind + '/probe', body())))}>{pt('probe')}</Button>}
      <Button size="small" disabled={action.busy || !valid || (!saved && !report?.ok)} onClick={save}>{pt('save')}</Button>
      {saved && <Button size="small" variant="secondary" disabled={action.busy} onClick={close}>{pt('back')}</Button>}
    </div>
    <ProbeInfo data={report} />
    <Problem error={action.error} />
  </div>;
}

/** 复启必须用刚探测得到的 revision，停用则保留原任务与引用。 */
function Saved({ item, kind }: { item: Endpoint; kind: Kind }) {
  const [edit, setEdit] = useState(false);
  const [report, setReport] = useState<Report>();
  const action = useAction();
  const probe = () => write<Report>(kind + '/probe', { [kind === 'connections' ? 'connection_id' : 'downloader_id']: item.id });
  const toggle = () => action.run(async () => {
    let revision = item.revision;
    if (!item.enabled) {
      const tested = await probe();
      setReport(tested);
      if (!tested.ok) return;
      revision = tested.revision;
    }
    await write(kind + '/' + enc(item.id), { enabled: !item.enabled, expected_revision: revision }, 'PATCH');
  });
  // 列表刷新后及时替换旧探测回包，避免把后续取种或凭据变更遮住。
  const current = report && (kind === 'downloaders' || report.revision > item.revision) ? report : item;
  return <article className={'@container ' + block}>
    <div className={row}>
      <h4 className={headline}>{item.label}</h4>
      <span className={note}>{label(item.kind || item.driver)}</span>
      <StatusLabel tone={item.enabled ? 'success' : 'neutral'}>{pt(item.enabled ? 'enabled' : 'disabled')}</StatusLabel>
    </div>
    <div className={row}>
      {item.mode && <Chip color="blue">{label(item.mode)}</Chip>}
      {item.uses?.map(use => <Chip key={use} color="neutral">{label(use)}</Chip>)}
      <span className={note}>{pt(item.secret_present ? 'savedSecret' : 'noSecret')}</span>
    </div>
    <ProbeInfo data={current} />
    {edit ? <Editor kind={kind} saved={item} close={() => { setEdit(false); setReport(undefined) }} /> : <div className={row}>
      <Button size="small" variant="secondary" disabled={action.busy} onClick={() => action.run(async () => setReport(await probe()))}>{pt('probe')}</Button>
      <Button size="small" variant="secondary" disabled={action.busy} onClick={() => setEdit(true)}>{pt('edit')}</Button>
      <Button size="small" variant="secondary" disabled={action.busy} onClick={toggle}>{pt(item.enabled ? 'disable' : 'enable')}</Button>
    </div>}
    <Problem error={action.error} />
  </article>;
}

/** 挂载时验证配置权限，未获授权不加载凭据状态或路径清单。 */
function Settings({ kind }: { kind: Kind }) {
  const status = useRead<Status>('status', 15000);
  if (status.error) return <Problem error={status.error} retry={status.refetch} />;
  if (!status.data) return null;
  return status.data.configurable && status.data.writable ? <Endpoints kind={kind} status={status.data} /> : <p className={note}>{pt('permission')}</p>;
}

/** 成功后更换编辑器实例，清除浏览器内暂存的密码或 RSS 地址。 */
function Endpoints({ kind, status }: { kind: Kind; status: Status }) {
  const entries = useOptions<Endpoint>(kind, true, kind === 'connections' ? 30000 : false);
  const [iteration, reset] = useState(0);
  return <section className={card}>
    <FieldsetTitle>{pt(kind)}</FieldsetTitle>
    {kind === 'connections' && <p className={note}>{pt('stageHint')}</p>}
    <Problem error={entries.error} retry={entries.refetch} />
    {entries.data?.map(item => <Saved key={item.id} item={item} kind={kind} />)}
    <Editor key={iteration} kind={kind} close={() => reset(iteration + 1)} />
    {kind === 'downloaders' && <Dispatch status={status} />}
    {kind === 'downloaders' && entries.data?.length ? <Mappings clients={entries.data} /> : null}
  </section>;
}

/** 站点设置入口。 */
export function PtConnections() { return <Settings kind="connections" /> }
/** 下载器与路径设置入口。 */
export function PtDownloaders() { return <Settings kind="downloaders" /> }
