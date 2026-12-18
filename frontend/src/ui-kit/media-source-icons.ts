/* 本地媒体、在线订阅和 SMB 共享统一使用雪碧图。 */
import { MEDIA_SOURCE_REGISTRY } from '../core/media-sources';

export const MEDIA_SOURCE_ICONS: Readonly<Record<string, string>> = {
  ...Object.fromEntries(MEDIA_SOURCE_REGISTRY.map((source) => [source.id, source.icon])),
  online: 'rss',
  smb: 'network',
};
