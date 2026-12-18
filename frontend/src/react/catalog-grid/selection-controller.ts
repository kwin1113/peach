import { junkRoute } from '../../junk-queue';
import { selectRange } from '../../selection';

export type SelectionSurface = 'catalog' | 'junk';
export interface SelectionSets { selected: Set<number> }
export interface SelectionState {
  selectMode: boolean;
  selectSurface: string;
  lastSelectedId: number | null;
}

export interface SelectionDock {
  count: number;
  context: SelectionSurface | 'trash';
  junkDismissed: boolean;
}

/** 目录和回收站共享选择范围，垃圾文件独立。 */
export function selectionSurface(pathname: string): SelectionSurface {
  return pathname === '/junk-files' ? 'junk' : 'catalog';
}

/** 保留常驻集合的引用，仅在明确清空时重置选择与起点。 */
export function setSelectionMode(sets: SelectionSets, state: Readonly<SelectionState>,
  surface: SelectionSurface, on: boolean, clear = false): SelectionState {
  if (clear) sets.selected.clear();
  return {
    selectMode: on,
    selectSurface: on ? (state.selectMode ? state.selectSurface : surface) : '',
    lastSelectedId: clear ? null : state.lastSelectedId,
  };
}

/** 跨业务范围或进入不可选择页面时清空；目录内部导航沿用选择。 */
export function syncSelectionSurface(sets: SelectionSets, state: Readonly<SelectionState>,
  pathname: string, canSelect: boolean): SelectionState {
  const surface = selectionSurface(pathname);
  return state.selectMode && (!canSelect || state.selectSurface !== surface)
    ? setSelectionMode(sets, state, surface, false, true) : { ...state };
}

/** 展示顺序由页面提供，不能把混合流里的短视频带入目录 Shift 范围。 */
export function toggleSelection(sets: SelectionSets, state: Readonly<SelectionState>,
  surface: SelectionSurface, visible: number[], id: number, range = false): SelectionState {
  return {
    ...setSelectionMode(sets, state, surface, true),
    lastSelectedId: selectRange(sets.selected, visible, state.lastSelectedId, id, range),
  };
}

/** 批量操作覆盖整份选择集，计数包含未在当前屏幕上的已选作品。 */
export function selectionDock(sets: SelectionSets, pathname: string, search: string,
  catalogState: string): SelectionDock {
  const surface = selectionSurface(pathname);
  return {
    count: sets.selected.size,
    context: surface === 'catalog' && catalogState === 'trash' ? 'trash' : surface,
    junkDismissed: junkRoute(search).view === 'dismissed',
  };
}
