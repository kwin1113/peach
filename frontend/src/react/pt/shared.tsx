/** PT 页只走 v1 API。非 HTTPS 的 NAS 局域网也能用 getRandomValues 生成请求键。 */
import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/base/buttons/button';
import { v1Get, v1Send, V1ApiError } from '../../api/v1';
import { t, interfaceLanguage } from '../../i18n';
import { queryClient } from '../query';
import { Select, SelectItem } from '../components/select';
import { Note } from '../components/note';
import { cardClass } from '../components/card';

export const API = '/api/v1/';
export const enc = encodeURIComponent;
export const stack = 'flex min-w-0 flex-col gap-3 [overflow-wrap:anywhere]';
export const row = 'flex min-w-0 flex-wrap items-center gap-2';
/** 嵌入的表单跟随卡片可用宽度排列，输入框与无外置标签的选择器沿底部对齐。 */
export const fields = 'inline-grid w-full min-w-0 items-end grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-3';
// 管理页外层沿用设置卡，结果条目在卡内抬高一层。避免同色面板相互淹没。
export const card = cardClass({ padding: 'default', className: 'max-sm:p-4' }) + ' ' + stack + ' text-body-regular text-text-primary';
export const tile = cardClass({ variant: 'raised', radius: 'tile', padding: 'tile' });
export const entry = tile + ' ' + stack;
export const headline = 'min-w-0 text-title-3-medium text-text-primary wrap-anywhere';
export const caption = 'text-caption-1-regular tabular-nums text-text-secondary';
export const block = 'border-t border-separator-border pt-3 ' + stack;
export const note = 'text-body-2-regular text-text-secondary wrap-anywhere';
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
  return error ? <Note tone="error" action={retry && <Button size="small" variant="secondary" onClick={retry}>
    {pt('retry')}
  </Button>}>{error instanceof V1ApiError ? error.message : pt('unreachable')}</Note> : null;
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
