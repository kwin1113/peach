/** 目录、片单和 PT 共用的格式筛选规则。 */
export type VideoFormat = 'vr' | 'flat' | 'unknown';
export type FormatMode = VideoFormat | 'all' | 'exclude_vr';
export const modes: FormatMode[] = ['exclude_vr', 'all', 'flat', 'vr', 'unknown'];

/** 旧书签或不认识的参数均使用浏览默认值。 */
export function formatMode(value?: string | null): FormatMode {
  return modes.find(mode => mode === value) || 'exclude_vr';
}

/** 服务端负责解析证据。浏览器只筛已有结果，旧快照没有格式时按未知处理。 */
export function formatMatches(item: { video_format?: VideoFormat }, mode: FormatMode) {
  const value = item.video_format || 'unknown';
  return mode === 'all' || (mode === 'exclude_vr' ? value !== 'vr' : value === mode);
}
