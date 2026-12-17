/** 作品可见性变化时，本页写入与其他页收到的账本版本必须刷新同一组视图。
 *  首页首批条目使用 count=0，筛选栏总数是独立的 summary_only 请求。竖屏带也有独立缓存。 */
export const CATALOG_VISIBILITY_QUERIES = [
  'catalog-grid', 'catalog-summary', 'catalog-short-layout', 'catalog-folders', 'catalog-assignment-videos',
  'media-directory', 'item-related', 'item-queue', 'entity-items', 'stats', 'index', 'immerse-list',
];
