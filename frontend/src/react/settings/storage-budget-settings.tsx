import { useState } from 'react';
import { Button } from '@/components/base/buttons/button';
import { SettingsRow } from '@/components/application/settings/settings-rows';
import { Switch } from '@/components/base/switch/switch';
import { ConfigurationNumber } from '../components/configuration-fields';
import { apiSend } from '../../api';
import type { StoragePolicy, StorageState } from '../bundle';
import { ErrorText, Footer, Help, Rows, Section, Stack } from './section';
import { busyProps, useAction } from './use-action';
import { codedText, serverLabelList } from '../../core/server-text';
import { t } from '../../i18n';
import { useFieldValidation } from './field-validation';

const NUMBERS = [
  ['minimum_free_gib', t('settings:storageLimits.reservedSpace'), t('settings:storageLimits.reservedSpaceHelp')],
  ['data_max_gib', t('settings:storageLimits.dataLimit'), t('settings:storageLimits.dataLimitHelp')],
  ['cache_max_gib', t('settings:storageLimits.cacheLimit'), t('settings:storageLimits.cacheLimitHelp')],
] as const;
type Limit = (typeof NUMBERS)[number][0];
const limitError = (raw: string) => !raw.trim() || (/^\d+$/.test(raw.trim()) && Number(raw) <= 1048576)
  ? '' : t('settings:storageLimits.invalidLimit');

type LastCheck = NonNullable<NonNullable<StorageState['budget']>['last_check']>;
/** 触线原因按当前界面语言：`reason_codes` 与 `reasons` 同序，缺 code 的照原文。 */
const reasonTexts = (check: LastCheck) =>
  serverLabelList(check.reasons, check.reason_codes?.map(item => item?.code ?? null),
    check.reason_codes?.map(item => item?.params ?? null));

export function StorageBudgetSettings({ initial, after, receipt }: {
  initial: NonNullable<StorageState['budget']>;
  after(storage: StorageState): void;
  receipt(message: string): void;
}) {
  const [policy, setPolicy] = useState(initial.policy);
  const action = useAction(codedText(initial, 'error'));
  const [drafts, setDrafts] = useState<Partial<Record<Limit, string>>>({});
  const validation = useFieldValidation<Limit>();
  const update = <K extends keyof StoragePolicy>(key: K, value: StoragePolicy[K]) =>
    setPolicy(current => current ? { ...current, [key]: value } : current);
  const check = initial.last_check;
  if (!policy) return <Section title={t('settings:storageLimits.title')}><Stack><ErrorText>{action.error || t('settings:storageLimits.loadFailed')}</ErrorText></Stack></Section>;
  const limit = (key: Limit) => {
    const value = drafts[key] ?? (policy[key] ? String(policy[key]) : '');
    return {
      'data-settings-field': key,
      value,
      validationBehavior: 'aria' as const,
      isInvalid: Boolean(validation.errors[key]),
      hint: validation.errors[key],
      onBlur: () => validation.update(key, limitError(value)),
      onChange: (raw: string) => {
        setDrafts(current => ({ ...current, [key]: raw }));
        validation.update(key);
      },
    };
  };

  return <Section id="storageBudgetSettings" title={t('settings:storageLimits.title')} onSubmit={event => {
    event.preventDefault();
    const fields: Limit[] = policy.enabled ? NUMBERS.map(([key]) => key) : [];
    const errors = Object.fromEntries(fields.map(key => [key, limitError(limit(key).value)]));
    if (!validation.check(event.currentTarget, errors)) return;
    // 旧版响应可能附带额外缓存路径，仅保存当前表单管理的本地容量策略。
    const { enabled, auto_clean, minimum_free_gib, data_max_gib, cache_max_gib } = policy;
    const updated: StoragePolicy = { enabled, auto_clean, minimum_free_gib, data_max_gib, cache_max_gib };
    for (const key of fields) updated[key] = Number(limit(key).value);
    void action.run('save', signal => apiSend<StorageState>('/api/configuration/storage/policy', updated, 'POST', signal),
      result => { setDrafts({}); setPolicy(result.budget?.policy ?? updated); after(result); receipt(t('settings:storageLimits.saved')); });
  }}>
    <Rows>
      <SettingsRow label={t('settings:storageLimits.enable')} description={t('settings:storageLimits.enableHelp')}>
        <Switch aria-label={t('settings:storageLimits.enable')} isSelected={policy.enabled} isDisabled={Boolean(action.busy)}
          onChange={value => update('enabled', value)} />
      </SettingsRow>
      {policy.enabled ? <>
      {NUMBERS.map(([key, label, description]) => <SettingsRow key={key} label={label} description={description}>
        <ConfigurationNumber aria-label={t('settings:storageLimits.limitGib', { label })} unit="GiB" size="small" minValue={0} maxValue={1048576}
          className="w-44 shrink-0" placeholder={key === 'minimum_free_gib' ? t('settings:shared.auto') : t('settings:shared.noLimit')}
          {...limit(key)}
          isDisabled={Boolean(action.busy)} />
      </SettingsRow>)}
      <SettingsRow label={t('settings:storageLimits.autoClean')} description={t('settings:storageLimits.autoCleanHelp')}>
        <Switch aria-label={t('settings:storageLimits.autoClean')} isSelected={policy.auto_clean} isDisabled={Boolean(action.busy)}
          onChange={value => update('auto_clean', value)} />
      </SettingsRow>
      </> : null}
    </Rows>
    {policy.enabled ? <Stack divided>
      <Help>{t('settings:storageLimits.limitsHelp')}</Help>
      {check?.paused ? <ErrorText>{t('settings:storageLimits.pausedWithReasons', { reasons: reasonTexts(check).join(t('shell:format.semicolonSeparator')) })}</ErrorText> : null}
      {action.error ? <ErrorText>{action.error}</ErrorText> : null}
    </Stack> : action.error ? <Stack><ErrorText>{action.error}</ErrorText></Stack> : null}
    <Footer><Button type="submit" {...busyProps(action.busy === 'save')}>{t('settings:shared.saveSettings')}</Button></Footer>
  </Section>;
}
