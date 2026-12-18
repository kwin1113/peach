import { selectionSurface, selectionDock, setSelectionMode, toggleSelection as toggleSelected } from '../react/catalog-grid/selection-controller';
import { javSelectPage, requestJavSelection } from '../jav-controls';
import { enterPageSelection, pageSelectionActive, togglePageSelection } from '../react/components/page-selection';
import { ENTER_SELECTION_EVENT } from '../selection';
import { selectSurface } from '../shell';
/* selection 域控制器：本域状态与动作，启动由 Application 的生命周期统一安装。 */
import { loadCatalog, pushGridPage } from './catalog.js';
import { lastSelectedId, selectMode, selected, state, writeShell } from './../shell/index';
import { photoViewActive, pushEntityPage, setPhotoSize } from './entity.js';
import { batchDockApi, loadBatchDock } from '../react/application-residents';
import { censorOn, preferencesState } from './preferences.js';
import { configureHoverPreview, releaseHoverPreviews } from './../card-art/hover';
import { $, api } from '../core';
import { loadingState } from './loading.js';
import { applicationEffects } from './effects';
import { confirmModal, setActionBusy } from '../ui-kit';
import { openBatchRegionDialog } from '../react/batch-dock/batch-region-dialog';
import { reloadAfterWrite } from './layout.js';
import { receiptsState } from './receipts.js';
import { photoSize } from './../appearance/layout';
import { applyDensity, toggleDensity } from './../appearance/density';
import { installCardArt, refitNativeImages, upgradeCover } from './../card-art/framing';
import { t } from '../i18n';
import { batchAction } from '../react/batch-dock/batch-dock-api';
import { confirmBody } from '../react/components/bulk-action';
export const selectionState = { batchDockProps: undefined, trashCount: undefined, currentSelectSurface: undefined, REGION_CHOICES: undefined, BATCH_RUNNERS: undefined, coverRecheck: undefined };

export function paintSelection(){
  // 卡片网格与垃圾队列的选中态归 React：每次推一份新的集合，卡片按引用比较才看得出变了。
  pushGridPage({selected:new Set(selected),selectMode});
  pushEntityPage({selected:new Set(selected),selectMode});
  /* 底部浮条归常驻组件 `batch-dock`（`react/batch-dock/`）：壳推计数与语境，每种语境列哪几颗键由它按语境定。 */
  selectionState.batchDockProps=selectionDockProps();
  /* 浮条宿主在 `#main` 外面，玻璃贴图的观察器看不到它长出来，画完补扫一遍。 */
  if(batchDockApi()){batchDockApi().render(selectionState.batchDockProps);preferencesState.syncGlassOptics()}
}

export function setSelectMode(on,clear=false) {
    writeShell(setSelectionMode({selected},selectionSnapshot(),selectionSurface(location.pathname),!!on,clear));
    document.body.classList.toggle('select-mode',selectMode);
    if(selectMode)releaseHoverPreviews();
    $('#selectMode').setAttribute('aria-pressed',String(selectMode));paintSelection();
  }

export function visibleCardIds(){return [...loadingState.gridCards()].map(card=>+card.dataset.id)}

export function toggleSelection(id,range=false) {
    writeShell(toggleSelected({selected},selectionSnapshot(),selectionSurface(location.pathname),visibleCardIds(),id,range));
    setSelectMode(true);
  }

export function selectCardRectangle(ids,add) {
  if(!selectMode&&!ids.length)return;
  if(!add)selected.clear();
  for(const id of ids)selected.add(id);
  const anchor=ids.at(-1)??null;
  writeShell({lastSelectedId:anchor});
  if(selectMode)paintSelection();
  else setSelectMode(true);
}

/* 浮条上每颗键的确认文案与撤销方式都在 `batch-dock-api.ts` 声明；这里照声明弹窗、写入、回执。 */
function declaredAction(operation){
  const {context,junkDismissed}=selectionState.batchDockProps;
  const action=batchAction(context,operation,junkDismissed);
  if(!action?.confirm||!action.reversal)throw new Error(`batch action ${operation} is not declared`);
  return action;
}

function declaredConfirm(action,count){
  return {title:action.confirm.title,confirmLabel:action.confirm.title,danger:action.reversal==='irreversible'&&!!action.danger,
    holdToConfirm:!!action.holdToConfirm,
    body:confirmBody(action.confirm.body(count),action.reversal,action.confirm.recovery)};
}

export async function runCatalogBatch(operation,button){
  if(!selected.size)return;
  return runCatalogBatchFor(operation,[...selected],button,declaredAction(operation),()=>setSelectMode(false,true));
}

export async function runCatalogBatchFor(operation,ids,button,action=batchAction('catalog',operation),cleared=()=>{}){
  const done={like:'shell:batchCatalog.doneLike',seen:'shell:batchCatalog.doneSeen',later:'shell:batchCatalog.doneLater',dispose:'shell:batchCatalog.doneDispose',restore:'shell:batchCatalog.doneRestore',delete:'shell:batchCatalog.doneDelete'};
  if(!ids.length||!action)return;
  return confirmModal({...declaredConfirm(action,ids.length),onConfirm:async()=>{
  setActionBusy(button);
  try{const r=await api('/api/batch',{method:'POST',body:JSON.stringify({ids,operation})});
    if(r.blocked&&r.blocked.length)throw new Error(`${t('shell:trash.partlyPurged', { purged: r.purged, count: r.blocked.length })}\n`
      +r.blocked.slice(0,5).map(x=>t('shell:trash.blockedItem', { path: x.path, reason: x.reason })).join('\n'));
    cleared();await reloadAfterWrite();
    const inverse=operation==='dispose'?'restore':operation==='restore'?'dispose':
      ['like','seen','later'].includes(operation)?`revert-${operation}`:null;
    receiptsState.actionReceipt(t(done[operation], { count: ids.length }),{undo:action.reversal==='undo'&&inverse?async()=>{
      if(inverse==='dispose'&&r.restored_reasons){
        for(const reason of [null,'manual','junk','duplicate','missing']){
          const group=ids.filter(id=>r.restored_reasons[id]===reason);
          if(group.length)await api('/api/batch',{method:'POST',body:JSON.stringify({ids:group,operation:inverse,disposal_reason:reason})});
        }
      }else await api('/api/batch',{method:'POST',body:JSON.stringify({ids,operation:inverse,
        ...(r.previous?{previous:r.previous}:{})})});
      await reloadAfterWrite();
    }:null})}
  catch(error){setActionBusy(button,false);throw error}
  finally{setActionBusy(button,false);paintSelection()}
  }});
}

export async function pickBatchRegion(){
  const ids=[...selected];if(!ids.length)return;
  const {body}=declaredConfirm(declaredAction('region'),ids.length);
  const {confirmed,result}=await openBatchRegionDialog({description:body,
    choices:selectionState.REGION_CHOICES.map(([key,label])=>({key,label})),
    apply:async({key,label})=>{
      await api('/api/batch',{method:'POST',body:JSON.stringify({ids,operation:'region',region:key})});
      return {region:key,label};
    }});
  if(!confirmed)return;
  setSelectMode(false,true);await reloadAfterWrite();
  receiptsState.actionReceipt(result.region==='none'
    ? t('shell:batchRegion.cleared', { count: ids.length }) : t('shell:batchRegion.set', { region: result.label, count: ids.length }));
}

export async function runJunkBatch(operation,button){
  const ids=[...selected];if(!ids.length)return;
  const done={'dismiss-junk':'shell:batchJunk.doneNotJunk','reconsider-junk':'shell:batchJunk.doneRecheck',dispose:'shell:batchJunk.doneDispose'};
  const action=declaredAction(operation);
  return confirmModal({...declaredConfirm(action,ids.length),onConfirm:async()=>{
  setActionBusy(button);
  try{
    await api('/api/batch',{method:'POST',body:JSON.stringify({ids,operation,
      ...(operation==='dispose'?{disposal_reason:'junk'}:{})})});
    setSelectMode(false,true);await loadCatalog();
    const inverse=operation==='dispose'?'restore':operation==='dismiss-junk'?'reconsider-junk':
      operation==='reconsider-junk'?'dismiss-junk':null;
    receiptsState.actionReceipt(t(done[operation], { count: ids.length }),{undo:inverse?async()=>{
      await api('/api/batch',{method:'POST',body:JSON.stringify({ids,operation:inverse})});
      await loadCatalog();
    }:null});
  }catch(error){setActionBusy(button,false);throw error}
  finally{setActionBusy(button,false);paintSelection()}
  }});
}

export function mountBatchDock(){
  loadBatchDock({root:$('[data-batch-dock]'),run:(group,operation,button)=>{void selectionState.BATCH_RUNNERS[group]?.(operation,button)}})
    .then(dock=>{dock.render(selectionState.batchDockProps);preferencesState.syncGlassOptics()}).catch(()=>{});
}

export function installSelection11() {
selectionState.batchDockProps = {count:0,context:'catalog',junkDismissed:false};
selectionState.trashCount = null;
selectionState.currentSelectSurface = ()=>selectionSurface(location.pathname);
applicationEffects.handler($('#selectMode'), 'onclick', ()=>{
  if(javSelectPage(location.pathname,location.search)){requestJavSelection(location.search);return}
  if(pageSelectionActive(location.pathname)){togglePageSelection();return}
  setSelectMode(!selectMode,!selectMode?false:true)
});
applicationEffects.listen(window, ENTER_SELECTION_EVENT, ()=>{
  if(javSelectPage(location.pathname,location.search)){requestJavSelection(location.search,true);return}
  if(pageSelectionActive(location.pathname)){enterPageSelection();return}
  if(!selectMode)setSelectMode(true);
});
$('#selectMode').disabled=false;
selectionState.REGION_CHOICES = [['jp',t('shell:region.japan')],['kr',t('shell:region.korea')],['cn',t('shell:region.china')],['west',t('shell:region.western')],
  ['other',t('shell:region.other')],['none',t('shell:region.clear')]];
selectionState.BATCH_RUNNERS = {batch:runCatalogBatch,region:pickBatchRegion,junk:runJunkBatch,
  clear:()=>setSelectMode(false,true)};
applicationEffects.handler($('#density'), 'onclick', ()=>{if(photoViewActive()){
    setPhotoSize(photoSize()==='big'?'small':'big');return}
  toggleDensity()});
applyDensity();
configureHoverPreview({
  selecting:()=>selectMode,
  censored:()=>censorOn(),
  enabled:()=>preferencesState.appSettings.hoverPreview,
  delaySeconds:()=>preferencesState.appSettings.hoverDelaySeconds,
});
applicationEffects.listen(window, 'pagehide', ()=>releaseHoverPreviews());
applicationEffects.listen(document, 'visibilitychange', ()=>{if(document.hidden)releaseHoverPreviews()});
installCardArt();
selectionState.coverRecheck = 0;
applicationEffects.listen(window, 'resize', ()=>{
  refitNativeImages($('#index'));
  // 窗口放大后卡片跟着变大，先前够用的派生档可能就不够了；只增不减，换回来的原件留着。
  // 等拖动停下再量：逐张量尺寸要读样式和盒子，跟着每一帧 resize 跑就是一次次强制排版。
  clearTimeout(selectionState.coverRecheck);
  selectionState.coverRecheck=applicationEffects.delay(()=>$('#index').querySelectorAll('img.cover').forEach(img=>{
    if(img.complete)upgradeCover(img)}),200);
}, {passive:true});
}

function selectionSnapshot(){return {selectMode,selectSurface,lastSelectedId}}
export function selectionDockProps(){return selectionDock({selected},location.pathname,location.search,state.state)}
