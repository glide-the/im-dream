// [Sync] 2026-12-20: Provide one selection and feedback state for the native action row and its full-width status.
// [Input] Original IM model hook, native authenticated transport and App-owned config refresh.
// [Output] Migrated native SelectModel backed by unchanged catalog, callable checks and save confirmation.
// [Pos] Native presentation adapter; no runtime, model-routing or preference schema ownership.
// [Sync] 2026-11-13: reread saved model/catalog on scene return after any pending save completes.
import {useEffect,useRef,useState,type ReactNode} from 'react';
import useModelConfig from '../../hooks/useModelConfig';
import {clientFetch} from '../../../../src/platform/transport';
import {SelectModel} from './SelectModel.native';
import type {ComposerModelSelectorProps, SelectModelProps} from './modelSelection';
const noBrowserEvent=()=>{};
type ModelFeedback = Pick<SelectModelProps,'error'|'status'|'saving'|'onReload'>;
export default function ComposerModelSelector({onBlockedChange,children,...props}:ComposerModelSelectorProps & {
  children:(selector:ReactNode,feedback:ModelFeedback)=>ReactNode;
}){
  const [saveAcknowledged,setSaveAcknowledged]=useState(false);
  const state=useModelConfig({transport:clientFetch,onConfigSaved:()=>{setSaveAcknowledged(true);props.onConfigSaved?.();},onSessionExpired:props.onSessionExpired,onWorkspaceModeChanged:noBrowserEvent,onImFullAccessChanged:noBrowserEvent});
  const wasActive=useRef(props.active!==false);
  useEffect(()=>{
    if(props.active===false){wasActive.current=false;return;}
    if(!wasActive.current&&!state.saving){wasActive.current=true;state.setModelLoadNonce(value=>value+1);}
  },[props.active,state.saving,state.setModelLoadNonce]);
  useEffect(()=>{onBlockedChange?.(state.saving||state.modelSaveUnconfirmed);},[onBlockedChange,state.saving,state.modelSaveUnconfirmed]);
  const error=state.configReadError||state.modelCatalogError||(state.modelSaveUnconfirmed?state.modelStatus:null);
  const feedback:ModelFeedback={
    error,
    status:state.modelSaveUnconfirmed||state.saving||saveAcknowledged?null:state.modelStatus,
    saving:state.saving,
    onReload:()=>state.setModelLoadNonce(value=>value+1),
  };
  const selector=<SelectModel {...feedback} models={state.modelOptions} currentModel={state.selectedModel}
    defaultAlias={state.defaultModelAlias} onSelect={alias=>{setSaveAcknowledged(false);state.handleModelChange(alias);}}
    loading={state.configLoading} disabled={props.disabled} active={props.active}/>;
  return children(selector,feedback);
}
