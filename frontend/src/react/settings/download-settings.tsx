/* 下载设置只连接本机或 NAS 上的下载器。 */
import { useEffect, useState, type ReactNode } from 'react';

import { Button } from '@/components/base/buttons/button';
import { cx } from '@/utils/cx';
import { apiSend } from '../../api';
import { EDITION_TONE, editionName } from '../../core/jav-title';
import { serverLabel } from '../../core/server-text';
import { ConfigurationNumber } from '../components/configuration-fields';
import { NavigationOrderRows } from '../components/navigation-order';
import { useFieldValidation } from './field-validation';
import { ErrorText, FieldLabel, Footer, Help, Section, Stack } from './section';
import { busyProps, useAction } from './use-action';
import { t } from '../../i18n';
import type { DownloadSettingsState } from '../bundle';
import { PtDownloaders } from '../pt/settings';
import { ConfigurationContents } from './configuration-contents';
import { JavBrowserSettings } from './jav-browser-settings';
import { LocalDownloadSettings } from './local-download-settings';

/** PT 下载器与本地下载配置独立加载，避免一处失败影响另一处。 */
export function DownloadGroup({ initial, receipt, active, issues }: {
  initial?: DownloadSettingsState;
  receipt(message: string): void;
  active: boolean;
  issues?: ReactNode;
}) {
  return (
    <>
      {issues}
      {active && <PtDownloaders />}
      {initial ? <DownloadSettings initial={initial} receipt={receipt} active={active} /> : null}
    </>
  );
}

/** 本地下载保存后，刷新浏览器添加时可选的下载器。 */
export function DownloadSettings({ initial, receipt, active = true }: {
  initial: DownloadSettingsState;
  receipt(message: string): void;
  active?: boolean;
}) {
  const [state, setState] = useState(initial);
  // 媒体目录可在另一个分区更新，保留本页已经保存的下载器状态。
  useEffect(() => {
    setState(current => ({ ...current, local_roots: initial.local_roots }));
  }, [initial.local_roots]);
  return (
    <ConfigurationContents entries={[
      { id: 'downloads-local', label: t('settings:localDownload.title'), content: <LocalDownloadSettings active={active} state={state} settle={setState} receipt={receipt} /> },
      { id: 'downloads-preferences', label: t('settings:localDownload.preferencesTitle'),
        content: <DownloadPreferences state={state} receipt={receipt} /> },
      { id: 'downloads-browser', label: t('settings:javBrowser.title'), content: <JavBrowserSettings receipt={receipt} active={active} refreshKey={JSON.stringify([
        state.qbittorrent, state.local_clients, state.local_roots,
      ])} /> },
    ]} />
  );
}

/** 下载偏好独立提交，避免覆盖另一个表单中保存的下载器地址与凭据。 */
function DownloadPreferences({ state, receipt }: { state: DownloadSettingsState; receipt(message: string): void }) {
  const [hours, setHours] = useState(String(state.config.wait_hours));
  const [order, setOrder] = useState(state.config.edition_preferences ?? []);
  const validation = useFieldValidation<'hours'>();
  const action = useAction();
  const disabled = !state.available || Boolean(action.busy);
  const hoursError = () => {
    if (!/^\d+$/.test(hours.trim())) return serverLabel('errors.downloads.waitHoursNotNumber', '');
    return Number(hours) < 1 || Number(hours) > state.max_wait_hours
      ? serverLabel('errors.downloads.waitHoursOutOfRange', '', { max: state.max_wait_hours }) : '';
  };
  return (
    <Section title={t('settings:localDownload.preferencesTitle')} onSubmit={event => {
      event.preventDefault();
      if (disabled || !validation.check(event.currentTarget, { hours: hoursError() })) return;
      const body = { wait_hours: Number(hours), edition_preferences: order };
      void action.run('save', signal => apiSend<DownloadSettingsState>('/api/configuration/downloads', body, 'POST', signal),
        next => {
          setHours(String(next.config.wait_hours));
          setOrder(next.config.edition_preferences ?? []);
          receipt(t('settings:shared.settingsSaved'));
        });
    }}>
      <Stack>
        <ConfigurationNumber label={t('settings:localDownload.maxWait')} minValue={1} maxValue={state.max_wait_hours}
          data-settings-field="hours" validationBehavior="aria" isInvalid={Boolean(validation.errors.hours)}
          hint={validation.errors.hours || t('settings:localDownload.waitHint', { max: state.max_wait_hours })}
          onBlur={() => validation.update('hours', hoursError())}
          value={hours} isDisabled={disabled} onChange={value => { setHours(value); validation.update('hours'); }} />
        <EditionPreferences values={order} disabled={disabled} onChange={setOrder} />
        {action.error ? <ErrorText>{action.error}</ErrorText> : null}
      </Stack>
      <Footer>
        <Button type="submit" disabled={disabled} {...busyProps(Boolean(action.busy))}>{t('settings:shared.saveSettings')}</Button>
      </Footer>
    </Section>
  );
}

const DEFAULT_EDITION_ORDER = Object.keys(EDITION_TONE);

/** 只要排序未显式保存，就沿用服务端的默认选种顺序。 */
function EditionPreferences({ values, disabled, onChange }: {
  values: string[];
  disabled: boolean;
  onChange(values: string[]): void;
}) {
  const title = t('settings:localDownload.editionPreferences');
  const keys = [...values, ...DEFAULT_EDITION_ORDER.filter((id) => !values.includes(id))];
  const labels = Object.fromEntries(DEFAULT_EDITION_ORDER.map((id) => [id, editionName(id)]));
  const order = { label: title, keys, defaults: DEFAULT_EDITION_ORDER, commit: onChange };

  return (
    <div className="flex flex-col gap-2" role="group" aria-label={title}>
      <div className="flex flex-col gap-1">
        <FieldLabel>{title}</FieldLabel>
        <Help>{t(values.length ? 'settings:localDownload.editionPreferencesHelp' : 'settings:localDownload.editionPreferencesDefault')}</Help>
      </div>
      <NavigationOrderRows order={order} labels={labels} fixed={disabled ? keys : []} reset={false}
        render={(key) => <small className={cx('javedition', EDITION_TONE[key])}>{labels[key]}</small>} />
      {values.length ? <Button type="button" variant="secondary" size="small" className="self-start"
        disabled={disabled} onClick={() => onChange([])}>{t('settings:localDownload.resetEditionPreferences')}</Button> : null}
    </div>
  );
}
