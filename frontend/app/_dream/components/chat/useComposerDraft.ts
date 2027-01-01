// [Input] Original composer submission, upload state, effective tool permission and draft defaults.
// [Sync] 2027-01-01: Preserve Stop and the editable draft when the running turn cannot accept queued input.
// [Output] Shared draft/files/permission state with optional landing draft retention until acceptance.
// [Sync] 2026-12-18: hold the landing draft through rejection and release only the accepted submission.
// [Pos] Headless Web/native composer state extracted from AIInputDock; no DOM, HTTP or runtime ownership.
// [Sync] 2026-11-02: expose the existing draft snapshot to the native restoration owner and accept completed attachment references.
import {useCallback,useEffect,useState} from 'react';
import type {TFunction} from 'i18next';
import type {ToolChoice} from '../../lib/chat-schema';
import type {UploadedFile} from './AIInputDock.helpers';

export function buildToolChoiceOptions(t:TFunction):{value:ToolChoice;label:string;title:string}[] {
  return [
    {value:'auto',label:t('chat.inputDock.toolChoiceAuto'),title:t('chat.inputDock.toolChoiceAutoTitle')},
    {value:'manual',label:t('chat.inputDock.toolChoiceManual'),title:t('chat.inputDock.toolChoiceManualTitle')},
  ];
}

export interface ComposerDraftSnapshot {query:string;uploadedFiles:UploadedFile[];toolChoice:ToolChoice;}
export interface ComposerDraftOptions {
  onSendMessage: (message:string,files?:UploadedFile[],toolChoice?:ToolChoice) => void | Promise<void>;
  disabled: boolean;
  sendBlocked?: boolean;
  loading: boolean;
  onStop?: () => void | Promise<void>;
  fullAccessEnabled: boolean;
  defaultToolChoice: ToolChoice;
  retainUntilAccepted?: boolean;
  initialDraft?: string;
  initialFiles?: UploadedFile[];
  onDraftChange?: (draft:ComposerDraftSnapshot) => void;
  onUploadBlocked: () => void;
  releasePreview: (url?:string) => void;
}

export default function useComposerDraft({onSendMessage,disabled,sendBlocked=false,loading,onStop,fullAccessEnabled,defaultToolChoice,retainUntilAccepted=false,initialDraft,initialFiles,onDraftChange,onUploadBlocked,releasePreview}:ComposerDraftOptions) {
  const [query,setQuery] = useState(() => initialDraft ?? '');
  const [uploadedFiles,setUploadedFiles] = useState<UploadedFile[]>(() => initialFiles ?? []);
  const [toolChoice,setToolChoice] = useState<ToolChoice>(defaultToolChoice);
  useEffect(()=>{onDraftChange?.({query,uploadedFiles,toolChoice});},[query,uploadedFiles,toolChoice,onDraftChange]);
  const sendDisabled = disabled || sendBlocked || (loading && !onStop);
  const handleSend = useCallback(() => {
    if (sendDisabled) return;
    if (uploadedFiles.some(file => file.isUploading)) {onUploadBlocked();return;}
    const trimmedQuery = query.trim();
    if (!trimmedQuery && uploadedFiles.length === 0) return;
    if (!retainUntilAccepted) {
      setQuery('');
      setUploadedFiles([]);
    }
    const settleDraft = () => {
      if (retainUntilAccepted) {
        setQuery(current => current === query ? '' : current);
        setUploadedFiles(current => current.filter(file => !uploadedFiles.includes(file)));
      }
      uploadedFiles.forEach(file => releasePreview(file.previewUrl));
    };
    const restoreDraft = () => {
      if (retainUntilAccepted) return;
      setQuery(current => current || trimmedQuery);
      setUploadedFiles(current => current.length > 0 ? current : uploadedFiles);
    };
    try {
      void Promise.resolve(onSendMessage(trimmedQuery,uploadedFiles.length > 0 ? uploadedFiles : undefined,fullAccessEnabled ? 'auto' : toolChoice))
        .then(settleDraft,restoreDraft);
    } catch {restoreDraft();}
  },[sendDisabled,uploadedFiles,query,onSendMessage,fullAccessEnabled,toolChoice,onUploadBlocked,releasePreview,retainUntilAccepted]);
  const hasUploadingFiles = uploadedFiles.some(file => file.isUploading);
  const hasDraftContent = query.trim().length > 0 || uploadedFiles.length > 0;
  return {
    query,setQuery,uploadedFiles,setUploadedFiles,toolChoice,setToolChoice,handleSend,hasUploadingFiles,hasDraftContent,
    showStopAction:loading && Boolean(onStop) && (sendBlocked || !hasDraftContent),
    canSend:!sendDisabled && !hasUploadingFiles && hasDraftContent,
  };
}
