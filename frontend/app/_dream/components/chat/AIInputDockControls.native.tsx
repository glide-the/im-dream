// [Sync] 2026-12-20: Keep native actions in a single row while attachment choices scroll separately.
// [Sync] 2026-12-19: Release the attachment-menu system and sheet handler when this composer is hidden.
// [Sync] 2026-11-13: keep attachment, truncated Chinese Agent/model and action controls on one line.
// [Sync] 2026-11-13: forward Thread tool selection to the grouped native Agent/tools sheet.
// [Sync] 2026-11-13: one Agent/tools entry and a separate migrated model selector.
// [Sync] 2026-11-13: replace segmented mode controls with the native Chat tools menu.
// [Sync] 2026-10-29: follow the persisted native appearance and original explicit/system token palettes.
// [Input] Shared original composer state, attachment/sketch callbacks and the caller's Agent context control.
// [Output] Original attachment choices, Full access or Auto/Manual and one trailing Send/Stop/loading action.
// [Pos] Native AIInputDock action row; rich editor, uploads and HTTP remain owned by their existing adapters.
import {useState,type ReactNode} from 'react';
import {ActivityIndicator,Pressable,ScrollView,StyleSheet,View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {useSystemBack} from '../../../../src/components/NativeBackView.native';
import InkLabel from '../../../../src/components/InkLabel.native';
import useInkColors from '../../../../src/components/useInkColors.native';
import useComposerDraft from './useComposerDraft';
import ComposerToolsMenu from './ComposerToolsMenu.native';
import ComposerModelSelector from './ComposerModelSelector.native';
import type {ComposerToolsMenuProps} from './ComposerToolsMenu.types';
import type {DeckChatSelectorProps} from '../deck/deckAgentSelection';
import {IconArrowUp,IconPlus,IconRefresh,IconStop} from './Icons';

export interface AIInputDockControlsProps {
  tools?:ComposerToolsMenuProps['tools'];onToolsChange?:ComposerToolsMenuProps['onToolsChange'];
  draft:Pick<ReturnType<typeof useComposerDraft>,'toolChoice'|'setToolChoice'|'handleSend'|'showStopAction'|'canSend'|'hasUploadingFiles'>;
  compact?:boolean;
  attachmentMenu?:{open:boolean;setOpen:(value:boolean)=>void};
  disabled:boolean;
  loading:boolean;
  fullAccessEnabled:boolean;
  stopPending?:boolean;
  loadingLabel?:string;
  contextControl?:ReactNode;
  onStop?:() => void | Promise<void>;
  onChooseFiles:() => void;
  onOpenSketch:() => void;
  onManageTools?:()=>void;
  active?:boolean;
  agentSelection?:DeckChatSelectorProps;
  onModelConfigSaved?:()=>void;
  onModelSessionExpired?:()=>void;
  onModelBlocked?:(blocked:boolean)=>void;
}

export default function AIInputDockControls({attachmentMenu,compact=false,tools,onToolsChange,draft,disabled,loading,fullAccessEnabled,stopPending=false,loadingLabel,contextControl,onStop,onChooseFiles,onOpenSketch,onManageTools,active,agentSelection,onModelConfigSaved,onModelSessionExpired,onModelBlocked}:AIInputDockControlsProps) {
  const {t} = useTranslation();
  const colors = useInkColors();
  const [localOpen,setLocalOpen] = useState(false);
  const addOpen=attachmentMenu?.open??localOpen;
  const setAddOpen=attachmentMenu?.setOpen??setLocalOpen;
  useSystemBack(active !== false && addOpen, () => setAddOpen(false));
  const passiveLoading = loading && !onStop;
  const actionLabel = draft.showStopAction
    ? t(stopPending ? 'chat.inputDock.stopping' : 'chat.inputDock.stopGenerating')
    : passiveLoading ? loadingLabel ?? t('chat.inputDock.generating') : t('chat.inputDock.sendAria');
  const actionDisabled = draft.showStopAction ? stopPending : passiveLoading || !draft.canSend;
  const background = actionDisabled ? colors['color-disabled-bg'] : draft.showStopAction ? colors['color-state-danger'] : colors['color-text-primary'];
  const foreground = actionDisabled ? colors['color-text-muted'] : draft.showStopAction ? colors['color-text-on-action'] : colors['color-bg-paper'];
  return <>
    {addOpen ? <ScrollView keyboardShouldPersistTaps="handled" style={styles.choices}>
        <View accessibilityLabel={t('chat.inputDock.addAttachmentAria')} style={[styles.addOptions,{borderColor:colors['color-border-paper'],backgroundColor:colors['color-bg-app']}]}>
          <Pressable accessibilityRole="button" disabled={disabled} accessibilityState={{disabled}} onPress={() => {setAddOpen(false);onChooseFiles();}} style={styles.addOption}>
            <InkLabel style={{color:colors['color-text-primary']}}>{t('chat.inputDock.sketch.uploadFile')}</InkLabel>
          </Pressable>
          <Pressable accessibilityRole="button" disabled={disabled} accessibilityState={{disabled}} onPress={() => {setAddOpen(false);onOpenSketch();}} style={styles.addOption}>
            <InkLabel style={{color:colors['color-text-primary']}}>{t('chat.inputDock.sketch.title')}</InkLabel>
          </Pressable>
        </View>
    </ScrollView> : null}
    <ComposerModelSelector disabled={disabled} active={active} onConfigSaved={onModelConfigSaved}
      onSessionExpired={onModelSessionExpired} onBlockedChange={onModelBlocked}>
      {(selector,{error,status,saving,onReload})=><>
        {error || status ? <View style={styles.modelFeedback}>
          <ScrollView testID="composer-model-feedback" keyboardShouldPersistTaps="handled"
            style={{flex:1,maxHeight:compact?56:88}}>
            <InkLabel accessibilityRole={error?'alert':'text'} style={{fontSize:12,color:colors[error?'color-state-error':'color-text-muted']}}>
              {error || status || ''}
            </InkLabel>
          </ScrollView>
          {error ? <Pressable accessibilityRole="button" accessibilityLabel={t('chat.modelMenu.reload')}
            disabled={saving} accessibilityState={{disabled:saving}} onPress={onReload} style={styles.action}>
            <IconRefresh width={18} height={18} color={colors['color-text-primary']} />
          </Pressable> : null}
        </View> : null}
        <View style={[styles.row,compact&&{marginTop:2}]}>
          <View style={styles.leading}>
            <View style={styles.add}>
              <Pressable accessibilityRole="button" accessibilityLabel={t('chat.inputDock.addAttachmentAria')} accessibilityState={{expanded:addOpen,disabled}} disabled={disabled}
                onPress={() => setAddOpen(!addOpen)} style={[styles.addButton,{borderColor:colors['color-border-paper'],backgroundColor:colors['color-bg-app']}]}>
                <IconPlus width={20} height={20} color={colors['color-text-secondary']} />
              </Pressable>
            </View>
            {contextControl}
            <ComposerToolsMenu tools={tools} onToolsChange={onToolsChange} agentSelection={agentSelection} toolChoice={draft.toolChoice} onToolChoice={draft.setToolChoice} fullAccessEnabled={fullAccessEnabled} disabled={disabled} loading={loading} onManageTools={onManageTools} active={active}/>
          </View>
          <View style={styles.trailing}>
            {selector}
            <Pressable accessibilityRole="button" accessibilityLabel={actionLabel} accessibilityHint={!draft.showStopAction && draft.hasUploadingFiles ? t('chat.inputDock.waitingUpload') : undefined}
              accessibilityState={{disabled:actionDisabled,busy:draft.showStopAction ? stopPending : passiveLoading}} disabled={actionDisabled}
              onPress={() => {if (draft.showStopAction) {void onStop?.();} else if (!passiveLoading) draft.handleSend();}}
              style={[styles.action,{backgroundColor:background}]}>
              {(draft.showStopAction && stopPending) || passiveLoading ? <ActivityIndicator size="small" color={foreground} />
                : draft.showStopAction ? <IconStop width={14.4} height={14.4} color={foreground} /> : <IconArrowUp width={17.6} height={17.6} color={foreground} />}
            </Pressable>
          </View>
        </View>
      </>}
    </ComposerModelSelector>
  </>;
}

const styles = StyleSheet.create({
  modelFeedback:{flexDirection:'row',alignItems:'center',marginTop:2,gap:4},
  trailing:{flexDirection:'row',alignItems:'center',justifyContent:'flex-end',gap:4,flex:1,minWidth:0},
  row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:4,marginTop:8,minWidth:0},
  leading:{flex:1,flexDirection:'row',alignItems:'center',flexWrap:'nowrap',gap:4,minWidth:0},add:{maxWidth:'100%'},
  addButton:{height:44,width:44,borderWidth:1,borderRadius:999,alignItems:'center',justifyContent:'center',alignSelf:'flex-start'},
  choices:{flexGrow:0,flexShrink:1,minHeight:60,maxHeight:180},addOptions:{flexDirection:'row',flexWrap:'wrap',gap:5.6,marginTop:6.4,padding:5.6,borderWidth:1,borderRadius:10.4},
  addOption:{minHeight:44,maxWidth:'100%',paddingVertical:6.4,paddingHorizontal:10.4,justifyContent:'center',borderRadius:6.4},
  action:{width:44,height:44,flexShrink:0,borderRadius:999,alignItems:'center',justifyContent:'center'},
});
