import { useState, type FormEvent, type ReactNode } from 'react';
import { SettingsRow } from '../components/settings-row';
import { Button } from '@/components/base/buttons/button';
import { Switch } from '@/components/base/switch/switch';
import { StatusLabel } from '../components/status-label';

import { apiSend, errorMessage } from '../../api';
import type { PushDiscoveryState } from '../bundle';
import { Note } from '../components/note';
import { ErrorText, Footer, Rows, Section, Stack } from './section';
import { busyProps, useAction } from './use-action';
import { codedText } from '../../core/server-text';
import { joinList, t } from '../../i18n';

const SAVE_URL = '/api/configuration/push-discovery';

/** 状态只在对应的监视功能启用时展示。 */
function DiscoveryStatusRow({ label, help, status, children }: {
  label: string; help: string; status?: string; children: ReactNode;
}) {
  return (
    <SettingsRow label={label} description={<><span>{help}</span>{status ? <span className="block">{status}</span> : null}</>}>
      {children}
    </SettingsRow>
  );
}

/** 管理本机文件系统监视和新文件自动入库。 */
export function PushDiscoveryForm({ initial, receipt }: {
  initial: PushDiscoveryState;
  receipt(message: string): void;
}) {
  const [state, setState] = useState(initial);
  const [failure, setFailure] = useState('');
  const action = useAction();
  // 状态取自最近一次保存的配置，避免未提交的开关影响运行状态。
  const [live, setLive] = useState(initial);

  const settle = (next: PushDiscoveryState, message: string) => {
    setState(next);
    setLive(next);
    setFailure('');
    receipt(message);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFailure('');
    const body = {
      enabled: state.enabled, watch_local: state.watch_local,
    };
    void action.run('save', (signal) => apiSend<PushDiscoveryState>(SAVE_URL, body, 'POST', signal),
      (next) => settle(next, t('settings:shared.settingsSaved')), (cause) => setFailure(errorMessage(cause)));
  };

  const ingested = [
    t('settings:pushDiscovery.ingestedCount', { count: live.queue.ingested }),
    live.queue.failed ? t('settings:pushDiscovery.failedCount', { count: live.queue.failed }) : '',
    live.queue.pending ? t('settings:pushDiscovery.pendingCount', { count: live.queue.pending }) : '',
  ].filter(Boolean).join(t('shell:format.clauseSeparator'));
  const watching = live.local_running
    ? t('settings:pushDiscovery.monitoring', { paths: joinList(live.local_roots) }) : (live.local_message ? codedText(live, 'local_message') : '') || t('settings:pushDiscovery.notRunningDetail');

  return (
    <Section id="pushDiscovery" guide="discovery" title={t('settings:fileDiscovery.title')} onSubmit={submit}>
      <Stack>
        <div className="flex flex-wrap items-center gap-2"><span className="text-body-regular text-text-secondary">{t('settings:pushDiscovery.localMonitoring')}</span>
          <StatusLabel tone={!live.enabled || !live.watch_local ? 'neutral' : live.local_running ? 'progress' : 'warning'}>{!live.enabled || !live.watch_local ? t('settings:shared.notEnabled') : live.local_running ? t('settings:shared.running') : t('settings:pushDiscovery.notRunning')}</StatusLabel></div>
      </Stack>
      <Rows>
        <DiscoveryStatusRow label={t('settings:fileDiscovery.autoImport')} help={t('settings:fileDiscovery.autoImportHelp')}
          status={live.enabled ? ingested : undefined}>
          <Switch aria-label={t('settings:fileDiscovery.autoImport')} isSelected={state.enabled} isDisabled={!state.available}
            onChange={(enabled) => setState({ ...state, enabled })} />
        </DiscoveryStatusRow>
        <DiscoveryStatusRow label={t('settings:fileDiscovery.monitorLocal')} help={t('settings:fileDiscovery.monitorLocalHelp')}
          status={live.enabled && live.watch_local ? watching : undefined}>
          <Switch aria-label={t('settings:fileDiscovery.monitorLocal')} isSelected={state.watch_local}
            isDisabled={!state.available || !state.enabled}
            onChange={(watchLocal) => setState({ ...state, watch_local: watchLocal })} />
        </DiscoveryStatusRow>
      </Rows>
      {/* 原因是服务端记下的最近一次入库异常，下一个文件入库成功时清空；漏掉的那个文件由
          定期全量扫描补上，所以这里只报原因，不给重试。 */}
      {live.enabled && live.queue.last_error ? (
        <Stack divided>
          <Note tone="error" title={t('settings:pushDiscovery.lastImportFailed')}>{live.queue.last_error}</Note>
        </Stack>
      ) : null}
      {failure || action.error
        ? <Stack divided><ErrorText>{failure || action.error}</ErrorText></Stack> : null}
      <Footer>
        <Button type="submit" disabled={!state.available} {...busyProps(action.busy === 'save')}>
          {t('settings:shared.saveSettings')}
        </Button>
      </Footer>
    </Section>
  );
}
