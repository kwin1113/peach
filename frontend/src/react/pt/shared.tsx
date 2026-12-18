/** PT 页只走 v1 API。非 HTTPS 的 NAS 局域网也能用 getRandomValues 生成请求键。 */
import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/base/buttons/button';
import { v1Get, v1Send, V1ApiError } from '../../api/v1';
import { t, interfaceLanguage } from '../../i18n';
import { queryClient } from '../query';
import { Select, SelectItem } from '../components/select';
import { cardClass } from '../components/card';

export const API = '/api/v1/';
export const enc = encodeURIComponent;
export const stack = 'flex min-w-0 flex-col gap-3 [overflow-wrap:anywhere]';
export const row = 'flex min-w-0 flex-wrap items-center gap-2';
export const fields = 'grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-3';
export const card = cardClass({ padding: 'default' }) + ' ' + stack + ' text-body-medium text-text-primary';
export const block = 'border-t border-separator-border pt-3 ' + stack;
export const note = 'text-body-2-regular text-text-tertiary';
export const pt = (key: string, args: Record<string, string | number> = {}) => t('manage:pt.' + key, { defaultValue: key, ...args });
export const label = (value?: string | null) => pt(value || 'unknown');
export const date = (utc?: string | null) => utc ? new Date(utc).toLocaleString(interfaceLanguage) : pt('unknown');
export const requestKey = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');

export interface Option { id: string; label: string }
export interface Page<T> { items: T[]; next_cursor?: string | null }
export interface Status {
  writable: boolean; configurable: boolean; organizable?: boolean; libraries: Option[];
  mounts?: { id: string; library_id: string; state: string }[];
  downloadable?: boolean;
  subscription_connections?: (Option & { enabled: boolean; kind: string; uses: string[] })[];
  connections: (Option & { enabled: boolean })[];
  downloaders: (Option & { enabled: boolean; generation?: number; driver?: string; mappings: (Option & { library_id: string; mode?: string; auto_hardlink?: boolean })[] })[];
}

/** 无活跃页面即丢弃 PT 缓存，重新进入时按最新权限和实例代次读取。 */
export function useRead<T>(path: string, poll: number | false = false) {
  return useQuery({
    queryKey: ['pt', path], queryFn: ({ signal }) => v1Get<T>(API + path, signal),
    enabled: Boolean(path), refetchInterval: poll, retry: false, gcTime: 0, refetchOnMount: 'always',
  });
}

/** 带游标的只读列表。配置页需要全部选项，不能默默丢掉第二页的实例。 */
export function useOptions<T>(path: string, enabled = true, poll: number | false = false) {
  return useQuery({
    queryKey: ['pt', path], enabled, refetchInterval: poll, retry: false, gcTime: 0, refetchOnMount: 'always',
    queryFn: async ({ signal }) => {
      const rows: T[] = [];
      let cursor = '';
      do {
        const page: Page<T> = await v1Get(API + path + (cursor ? '?cursor=' + enc(cursor) : ''), signal);
        rows.push(...page.items);
        cursor = page.next_cursor || '';
      } while (cursor);
      return rows;
    },
  });
}

/** 凡改变 PT 数据的写操作，都更新活动视图。搜索缓存另外按 search_id 失效。 */
export function refreshPt() { void queryClient.invalidateQueries({ queryKey: ['pt'] }) }
export async function write<T>(path: string, body: unknown, method = 'POST'): Promise<T> {
  try {
    return await v1Send<T>(API + path, body, method);
  } finally {
    // 冲突或丢包后同样重读。绝不在这里重试写操作。
    refreshPt();
  }
}

/** 同步锁阻断同一帧双击。凭据和票据保留在组件内，不写入 MutationCache。 */
export function useAction() {
  const locked = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  const run = async (action: () => Promise<void>) => {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setError(undefined);
    try { await action() } catch (problem) { setError(problem) }
    finally { locked.current = false; setBusy(false) }
  };
  return { run, busy, error };
}

/** 错误正文仅显示已翻译的服务消息，不回显网络异常中的地址。 */
export function Problem({ error, retry }: { error: unknown; retry?: () => void }) {
  return error ? <div role="alert" className={row}>
    <span>{error instanceof V1ApiError ? error.message : pt('unreachable')}</span>
    {retry && <Button size="small" variant="secondary" onClick={retry}>{pt('retry')}</Button>}
  </div> : null;
}

/** 下拉只传不透明 ID，避免把显示名、目录等当服务端标识。 */
export function Choice({ name, value, options, select, disabled }: {
  name: string; value: string; options: Option[]; select(value: string): void; disabled?: boolean;
}) {
  return <Select className="w-full min-w-0" prefix={pt(name)} aria-label={pt(name)} selectedKey={value || null}
    isDisabled={disabled || !options.length} placeholder={pt('choose')} onSelectionChange={key => key !== null && select(String(key))}>
    {options.map(option => <SelectItem key={option.id} id={option.id}>{option.label}</SelectItem>)}
  </Select>;
}
export const choices = (...ids: string[]) => ids.map(id => ({ id, label: pt(id) }));
