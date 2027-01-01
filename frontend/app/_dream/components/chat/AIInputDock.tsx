// [Sync] 2027-01-01: Pass the input queue block separately so the draft can keep its Stop action.
// [Sync] 2026-12-18: retain landing submissions and own local image URLs through upload, acceptance and unmount.
// [Sync] 2026-12-18: give attachment choices a full composer row and announce upload failures without moving the draft.
// [Sync] 2026-11-26: block sending during input reconciliation while keeping the draft editable.
// [Sync] 2026-11-19: private media and download elements consume Bearer-fetched bytes.
import { AuthenticatedImage } from './AuthenticatedResource';
// [Sync] 2026-11-13: capture current Thread tools as the fourth send argument; no connection mutation.
// [Sync] 2026-11-13: forward retained Chat visibility to Agent/tools and model controls for close/reload on navigation.
// [Sync] 2026-11-13: merge Agent/tools trigger and migrate model selection over original IM data and send state.
// [Sync] 2026-11-13: compact attachment/Agent/tools toolbar; service selection uses the original MCP management API.
// [Sync] 2026-11-02: adopt display-only Kastention naming; existing behavior and technical identities remain.
// [Sync] 2026-10-10: bind image operation/model ownership and preserve real call identity through original authorization, files and history.
// [Sync] 2026-09-27: use one trailing action: Send for a draft, Stop for an empty active turn.
// [Sync] 2026-09-26: allow a running turn to accept a new draft and restore it after queue rejection.
// [Sync] 2026-09-14: same-origin Cookie session with in-memory CSRF; no Browser OAuth Bearer/storage.
import { BRAND_NAME } from '../../constants/brand';
import { browserRequestHeaders } from '../../lib/browserSession';
// [Input] Consume SketchInputDialog, file upload, common/Deck Skill discovery, input-dock helpers, chat icons, auth, and keyboard helpers.
// [Output] Render the Markdown-aware chat input, slash suggestions, file/sketch attachments, and message submit/stop actions.
// [Sync] 2026-10-09: add a local sketch entry; share file upload and return completion without changing message DTOs.
// [Pos] chat-input-dock component node in frontend/app/_dream/components/chat
// [Sync] 2026-10-28: share original Skill discovery and keyboard state; preserve the Web listbox, DOM and draft-only selection.
// [Sync] 2026-10-28: share the existing draft/send/rejection state through useComposerDraft; Web DOM, upload, Tiptap and callbacks remain.
// [Sync] 2026-10-28: share the original size formatter/limit and workspace response reader with native upload; endpoints and ordering remain unchanged.
// [Sync] 2026-05-25: remove frontend customer-context props and move helper exports to AIInputDock.helpers.
// [Sync] 2026-05-27: add internal toolChoice state with Auto/逐步确认 segmented toggle; sends selected toolChoice via onSendMessage.
// [Sync] 2026-06-09: hide the manual approval switch when IM full-access mode
//                    is enabled; show static "完全访问" and send auto mode.
// [Sync] 2026-06-09: subscribe to same-tab IM full-access config events so
//                    draft chat input updates immediately after Settings changes.
// [Sync] 2026-06-09: show stop button when loading+onStop; spinner when loading without onStop.
// [Sync] 2026-06-12: use centralized API_BASE for cross-origin system config and workspace file APIs.
// [Sync] 2026-06-25: expose a stopPending state so backend stop requests cannot
//                    be double-submitted from the stop button.
// [Sync] 2026-07-20: i18n — tool-choice toggle, upload errors/hints, aria labels, and
//                    send/stop button copy resolve through the chat.inputDock namespace
//                    (en + zh) via useTranslation.
// [Sync] 2026-08-06: replace the plain textarea with MarkdownInputEditor; user-authored rich text is
//                    serialized to Markdown before transport and rendered through the shared chat chain.
// [Sync] 2026-08-11: accept a passive loading label so subagent-only activity is
//                    announced accurately without exposing a non-functional Stop action.
// [Sync] 2026-08-13: suggest installed Deck Skills when a Chat draft starts with slash.
// [Sync] 2026-08-17: accept nonce-scoped Deck preview copy as an editable, unsent Chat draft.
// [Sync] 2026-09-04: include backend-owned common Skills in slash suggestions without requiring a Deck.
// [Sync] 2026-10-12: show the built-in compact command with the latest actual context-use snapshot.
// [Sync] 2026-10-13: bind the package draft to this Thread and pass the existing upload-size policy.
// [Sync] 2026-09-18: keep the mobile send action visible and make Enter send while Shift+Enter inserts a line break.
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useFileUpload } from '../../hooks/useFileUpload';
import { toFileProxyUrl } from '../../lib/toFileProxyUrl';
import type { ChatToolDescriptor, ToolChoice } from '../../lib/chat-schema';
import { contextUsagePercentage, type ContextUsageSnapshot } from '../../lib/context-compaction';
import { IconArrowUp, IconFile, IconLoader, IconStop, IconX } from './Icons';
import {
  runWithFileDialogTaskLock,
  shouldHandleOpenFileDialogSignal,
  shouldShowUploadHint,
  type UploadedFile,
} from './AIInputDock.helpers';
import { shouldSendMessageOnKeyDown } from './interaction-utils';

import { subscribeImFullAccessChanged } from '../../lib/system-config-events';
import { API_BASE } from '../../lib/apiBase';
import MarkdownInputEditor from './MarkdownInputEditor';
import SketchInputDialog from './SketchInputDialog';
import './AIInputDock.css';
import ComposerToolsMenu from './ComposerToolsMenu';
import {useChatToolSelection} from '../../hooks/useChatToolSelection';
import ComposerModelSelector from './ComposerModelSelector';
import type {DeckChatSelectorProps} from '../deck/deckAgentSelection';
import useComposerDraft from './useComposerDraft';
import {readWorkspaceUploadResponse} from '../../api/workspaceFileUpload';
import {MAX_UPLOAD_FILE_SIZE_BYTES,formatFileSize} from './AIInputDock.helpers';
import useComposerSkills from './useComposerSkills';

type AIInputDockMode = 'simple' | 'full';

interface AIInputDockProps {
  /** Whether the retained Chat surface is currently visible. */
  active?: boolean;
  onSendMessage: (
    message: string,
    files?: UploadedFile[],
    toolChoice?: ToolChoice,
    tools?: readonly ChatToolDescriptor[],
  ) => void | Promise<void>;
  retainUntilAccepted?: boolean;
  placeholder?: string;
  disabled?: boolean;
  sendBlocked?: boolean;
  loading?: boolean;
  /** Accessible status for passive loading states that do not expose Stop. */
  loadingLabel?: string;
  defaultToolChoice?: ToolChoice;
  openFileDialogSignal?: number;
  imageMaterial?: File;
  onImageMaterialConsumed?: () => void;
  onStop?: () => void | Promise<void>;
  stopPending?: boolean;
  mode?: AIInputDockMode;
  workspaceSessionId?: string;
  fullAccessEnabled?: boolean;
  /** Optional business context control rendered with the composer controls. */
  contextControl?: ReactNode;
  agentSelection?:DeckChatSelectorProps;
  onModelConfigSaved?:()=>void;
  onModelSessionExpired?:()=>void;
  /** Immutable Deck whose enabled plugin Skills may be suggested. */
  deckId?: string;
  /** Existing thread whose frozen plugin receipt narrows suggestions. */
  threadId?: string;
  /** Whether this Chat can materialize and execute workspace-backed Skills. */
  workspaceEnabled?: boolean;
  contextUsage?: ContextUsageSnapshot;
  /** External draft text to apply only when prefillNonce changes. */
  prefill?: string;
  /** Request identity that prevents rerenders from overwriting user edits. */
  prefillNonce?: number;
}

function generateFileId(): string {
  return `file_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function revokeObjectPreviewUrl(url?: string) {
  if (url?.startsWith('blob:')) {
    URL.revokeObjectURL(url);
  }
}

function shouldSendWithKeyboard(
  event: KeyboardEvent<HTMLElement>,
): boolean {
  return shouldSendMessageOnKeyDown({
    key: event.key,
    shiftKey: event.shiftKey,
    isComposing: event.nativeEvent.isComposing,
  });
}

export default function AIInputDock({
  active = true,
  onSendMessage,
  retainUntilAccepted = false,
  placeholder = `Ask ${BRAND_NAME}…`,
  disabled = false,
  sendBlocked = false,
  loading = false,
  loadingLabel,
  defaultToolChoice = 'auto',
  openFileDialogSignal,
  imageMaterial,
  onImageMaterialConsumed,
  onStop,
  stopPending = false,
  mode = 'simple',
  workspaceSessionId,
  fullAccessEnabled,
  contextControl,
  agentSelection,
  onModelConfigSaved,
  onModelSessionExpired,
  deckId,
  threadId,
  workspaceEnabled = true,
  contextUsage,
  prefill,
  prefillNonce,
}: AIInputDockProps) {
  const { t } = useTranslation();
  const [modelBlocked,setModelBlocked]=useState(false);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [sketchOpen, setSketchOpen] = useState(false);
  const addMenuRef = useRef<HTMLDivElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const addOptionsId = useId();
  const [isDragOver, setIsDragOver] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [resolvedFullAccessEnabled, setResolvedFullAccessEnabled] = useState(fullAccessEnabled ?? false);
  const toolSelection=useChatToolSelection(threadId);
  const localPreviewUrls = useRef(new Set<string>());
  const releasePreview = useCallback((url?: string) => {
    if (url && localPreviewUrls.current.delete(url)) revokeObjectPreviewUrl(url);
  }, []);
  const {query,setQuery,uploadedFiles,setUploadedFiles,toolChoice,setToolChoice,handleSend,hasUploadingFiles,showStopAction,canSend} = useComposerDraft({
    onSendMessage:(text,files,choice)=>onSendMessage(text,files,choice,toolSelection.tools),disabled:disabled||modelBlocked,sendBlocked,loading,onStop,fullAccessEnabled:resolvedFullAccessEnabled,defaultToolChoice,initialDraft:prefill,
    onUploadBlocked:() => setUploadError(t('chat.inputDock.waitForUpload')),releasePreview,retainUntilAccepted,
  });
  const skills=useComposerSkills({query,setQuery,focused:isInputFocused,workspaceEnabled,deckId,threadId});
  const matchingSkillCommands=skills.matches,activeSkillIndex=skills.activeIndex,selectSkillCommand=skills.select;
  const skillListboxId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastHandledOpenFileDialogSignalRef = useRef(0);
  const lastAppliedPrefillNonceRef = useRef<number | undefined>(undefined);
  const { upload, error: uploadHookError } = useFileUpload();

  useEffect(() => {
    if (!addMenuOpen) return;
    addMenuRef.current?.querySelector<HTMLButtonElement>('[data-add-option]')?.focus();
    const dismiss = (event: globalThis.PointerEvent) => {
      if (event.target instanceof Node && !addMenuRef.current?.contains(event.target) && !addButtonRef.current?.contains(event.target)) setAddMenuOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [addMenuOpen]);

  useEffect(() => {
    if (prefillNonce === undefined || lastAppliedPrefillNonceRef.current === prefillNonce) return;
    lastAppliedPrefillNonceRef.current = prefillNonce;
    setQuery(prefill ?? '');
    skills.resetDismissal();
  }, [prefill, prefillNonce]);

  const dismissAttachmentOptions = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Escape' || !addMenuOpen) return;
    event.preventDefault();
    event.stopPropagation();
    setAddMenuOpen(false);
    addButtonRef.current?.focus();
  };

  const contextPercent = contextUsagePercentage(contextUsage);

  useEffect(() => {
    if (fullAccessEnabled !== undefined) {
      setResolvedFullAccessEnabled(fullAccessEnabled);
      return undefined;
    }

    let active = true;
    const unsubscribe = subscribeImFullAccessChanged((enabled) => {
      setResolvedFullAccessEnabled(enabled);
    });

    void (async () => {
      try {
        const response = await fetch(`${API_BASE}/api/system-config`, {
          headers: { ...browserRequestHeaders() },
        });
        if (!response.ok) return;
        const payload = (await response.json()) as { data?: { im_full_access_enabled?: boolean }; im_full_access_enabled?: boolean };
        const config = payload.data ?? payload;
        if (active) {
          setResolvedFullAccessEnabled(config.im_full_access_enabled === true);
        }
      } catch {
        // Keep default non-full-access UI on config fetch failures.
      }
    })();

    return () => {
      active = false;
      unsubscribe();
    };
  }, [fullAccessEnabled]);

  const openAttachmentDialog = useCallback(() => {
    runWithFileDialogTaskLock(() => {
      fileInputRef.current?.click();
    });
  }, []);

  useEffect(() => {
    if (
      !shouldHandleOpenFileDialogSignal(
        openFileDialogSignal,
        lastHandledOpenFileDialogSignalRef.current,
      )
    ) {
      return;
    }
    lastHandledOpenFileDialogSignalRef.current = openFileDialogSignal;
    openAttachmentDialog();
  }, [openAttachmentDialog, openFileDialogSignal]);

  useEffect(() => {
    const urls = localPreviewUrls.current;
    return () => {
      urls.forEach(url => revokeObjectPreviewUrl(url));
      urls.clear();
    };
  }, []);

  const syncFileToWorkspace = useCallback(
    async (file: File) => {
      if (!workspaceSessionId) {
        return undefined;
      }

      const formData = new FormData();
      formData.set('sessionId', workspaceSessionId);
      formData.set('path', 'files');
      formData.append('file', file);

      const response = await fetch(`${API_BASE}/api/workspace/files`, {
        method: 'POST',
        headers: { ...browserRequestHeaders() },
        body: formData,
      });

      return readWorkspaceUploadResponse(response,t('chat.inputDock.workspaceSyncFailed'));
    },
    [workspaceSessionId, t],
  );

  const uploadFileToStorage = useCallback(
    async (fileId: string, file: File) => {
      try {
        const workspaceMetadata = await syncFileToWorkspace(file);
        const result = await upload(file, {
          filename: file.name,
          contentType: file.type || 'application/octet-stream',
          onProgress: (progress) => {
            setUploadedFiles((prev) =>
              prev.map((entry) => (entry.id === fileId ? { ...entry, progress } : entry)),
            );
          },
        });

        if (!result) {
          setUploadedFiles((prev) => {
            releasePreview(prev.find(entry => entry.id === fileId)?.previewUrl);
            return prev.filter((entry) => entry.id !== fileId);
          });
          return false;
        }

        setUploadedFiles((prev) =>
          prev.map((entry) =>
            entry.id === fileId
              ? {
                  ...entry,
                  url: result.url,
                  storageKey: result.key,
                  progress: 100,
                  isUploading: false,
                  workspacePath: workspaceMetadata?.workspacePath,
                  savedAt: workspaceMetadata?.savedAt,
                  hash: workspaceMetadata?.hash,
                }
              : entry,
          ),
        );
        return true;
      } catch (error) {
        setUploadedFiles((prev) => {
          const current = prev.find((entry) => entry.id === fileId);
          releasePreview(current?.previewUrl);
          return prev.filter((entry) => entry.id !== fileId);
        });
        setUploadError(error instanceof Error ? error.message : t('chat.inputDock.uploadFailed'));
        return false;
      }
    },
    [releasePreview, syncFileToWorkspace, upload, t],
  );

  const handleFiles = useCallback(
    async (files: FileList | readonly File[] | null, uploadSource: 'click' | 'paste' | 'drag'): Promise<boolean[]> => {
      if (!files?.length) {
        return [];
      }

      const nextFiles: UploadedFile[] = [];
      const filesToUpload: Array<{ id: string; file: File } | null> = [];
      setUploadError(null);

      Array.from(files).forEach((file) => {
        if (file.size > MAX_UPLOAD_FILE_SIZE_BYTES) {
          setUploadError(t('chat.inputDock.fileTooLarge', { name: file.name, max: formatFileSize(MAX_UPLOAD_FILE_SIZE_BYTES) }));
          filesToUpload.push(null);
          return;
        }

        const id = generateFileId();
        const previewUrl = file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined;
        if (previewUrl) localPreviewUrls.current.add(previewUrl);
        nextFiles.push({
          id,
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          size: file.size,
          previewUrl,
          progress: 0,
          isUploading: true,
          file,
          uploadSource,
        });
        filesToUpload.push({ id, file });
      });

      if (!nextFiles.length) {
        return filesToUpload.map(() => false);
      }

      setUploadedFiles((prev) => [...prev, ...nextFiles]);
      return Promise.all(filesToUpload.map(entry => entry ? uploadFileToStorage(entry.id, entry.file) : false));
    },
    [uploadFileToStorage, t],
  );

  const consumedImageMaterial = useRef<File | null>(null);
  useEffect(() => {
    if (!imageMaterial || consumedImageMaterial.current === imageMaterial) return;
    consumedImageMaterial.current = imageMaterial;
    onImageMaterialConsumed?.();
    void handleFiles([imageMaterial], 'click');
  }, [imageMaterial, onImageMaterialConsumed, handleFiles]);

  const deleteFile = useCallback((fileId: string) => {
    setUploadedFiles((prev) => {
      const target = prev.find((entry) => entry.id === fileId);
      releasePreview(target?.previewUrl);
      return prev.filter((entry) => entry.id !== fileId);
    });
  }, [releasePreview]);

  const handleFileInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      handleFiles(event.target.files, 'click');
      event.target.value = '';
    },
    [handleFiles],
  );

  const handleDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setIsDragOver(false);
      handleFiles(event.dataTransfer.files, 'drag');
    },
    [handleFiles],
  );

  const handlePaste = useCallback(
    (event: ClipboardEvent<HTMLDivElement>) => {
      const clipboardFiles = event.clipboardData?.files;
      if (!clipboardFiles?.length) {
        return;
      }
      event.preventDefault();
      handleFiles(clipboardFiles, 'paste');
    },
    [handleFiles],
  );

  const showUploadHint = shouldShowUploadHint(query, isInputFocused);

  return (
    <div
      className="ai-input-dock"
      data-mode={mode}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onPaste={handlePaste}
      style={{
        width: '100%',
        minWidth: 0,
        padding: mode === 'full' ? '1rem 1.125rem' : '0.85rem 1rem',
        borderRadius: mode === 'full' ? '1rem' : '1.25rem',
        border: `1px solid ${isDragOver ? 'var(--color-action-link)' : 'var(--color-border-paper)'}`,
        background: isDragOver ? 'color-mix(in srgb, var(--color-action-link) 6%, var(--color-bg-paper))' : 'var(--color-bg-paper)',
        boxShadow: mode === 'full' ? 'none' : '0 2px 8px var(--color-shadow-soft)',
        boxSizing: 'border-box',
        transition: 'border-color 0.18s ease, background 0.18s ease',
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.txt,.md,.csv,.json,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.7z,.tar,.gz,.mp3,.wav,.m4a,.ogg,.mp4,.webm,.mov,image/*"
        onChange={handleFileInputChange}
        disabled={disabled}
        style={{ display: 'none' }}
      />

      {(uploadError || uploadHookError) ? (
        <div
          role="alert"
          style={{
            overflowWrap: 'anywhere',
            marginBottom: '0.75rem',
            borderRadius: '0.65rem',
            padding: '0.6rem 0.8rem',
            background: 'color-mix(in srgb, var(--color-state-error) 8%, transparent)',
            color: 'var(--color-state-error)',
            fontSize: '0.82rem',
            border: '1px solid color-mix(in srgb, var(--color-state-error) 20%, transparent)',
          }}
        >
          {uploadError || uploadHookError}
        </div>
      ) : null}

      {uploadedFiles.length > 0 ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
          {uploadedFiles.map((file) => {
            const isImage = file.mimeType.startsWith('image/');
            const previewUrl = file.storageKey ? toFileProxyUrl(file.storageKey) : file.previewUrl;
            const displayExt = file.name.split('.').pop()?.toUpperCase() || 'FILE';
            return (
              <div
                key={file.id}
                style={{
                  position: 'relative',
                  overflow: 'hidden',
                  borderRadius: '0.65rem',
                  border: '1px solid var(--color-border-paper)',
                  background: 'var(--color-bg-app)',
                }}
              >
                {isImage && previewUrl ? (
                  <AuthenticatedImage src={previewUrl} alt={file.name} style={{ display: 'block', width: '5rem', height: '5rem', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '7rem', height: '5rem', padding: '0.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', background: 'var(--color-bg-app)' }}>
                    <IconFile style={{ width: '1.4rem', height: '1.4rem', color: 'var(--color-text-muted)', marginBottom: '0.2rem' }} />
                    <span style={{ width: '100%', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.68rem', color: 'var(--color-text-secondary)' }}>{file.name}</span>
                    <span style={{ fontSize: '0.6rem', color: 'var(--color-text-muted)' }}>{displayExt} · {formatFileSize(file.size)}</span>
                  </div>
                )}
                {file.isUploading ? (
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'color-mix(in srgb, var(--color-bg-paper) 90%, transparent)' }}>
                    <IconLoader style={{ width: '1rem', height: '1rem', color: 'var(--color-action-link)', marginBottom: '0.25rem' }} className="spin" />
                    <div style={{ width: '3rem', height: '0.25rem', borderRadius: '999px', overflow: 'hidden', background: 'var(--color-border-paper)' }}>
                      <div style={{ width: `${file.progress || 0}%`, height: '100%', background: 'var(--color-action-link)', transition: 'width 0.2s ease' }} />
                    </div>
                    <span style={{ marginTop: '0.2rem', fontSize: '0.6rem', color: 'var(--color-text-muted)' }}>{Math.round(file.progress || 0)}%</span>
                  </div>
                ) : null}
                <button
                  type="button"
                  className="ai-input-dock__remove-file"
                  onClick={() => deleteFile(file.id)}
                  disabled={file.isUploading || (retainUntilAccepted && disabled)}
                  aria-label={t('chat.inputDock.deleteFileAria', { name: file.name })}
                  style={{
                    position: 'absolute',
                    top: '0.35rem',
                    right: '0.35rem',
                    width: '1.5rem',
                    height: '1.5rem',
                    border: '1px solid var(--color-border-paper)',
                    borderRadius: '999px',
                    background: 'var(--color-bg-surface-solid)',
                    color: 'var(--color-state-danger)',
                    cursor: file.isUploading ? 'not-allowed' : 'pointer',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <IconX style={{ width: '0.85rem', height: '0.85rem' }} />
                </button>
              </div>
            );
          })}
        </div>
      ) : null}

      {(showUploadHint || mode === 'full') ? (
        <div className="ai-input-dock__hint-row" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '0.4rem', fontSize: '0.73rem', color: 'var(--color-text-muted)' }}>
          {showUploadHint ? <span id="chat-upload-hint">{t('chat.inputDock.uploadHint')}</span> : null}
          {mode === 'full' ? <span style={{ marginLeft: 'auto', letterSpacing: '0.01em' }}>{t('chat.inputDock.sendShortcut')}</span> : null}
        </div>
      ) : null}

      <MarkdownInputEditor
        id="chat-input"
        ariaLabel={t('chat.inputDock.inputAria')}
        ariaDescribedBy={showUploadHint ? 'chat-upload-hint' : undefined}
        ariaAutocomplete={matchingSkillCommands.length > 0 ? 'list' : undefined}
        ariaControls={matchingSkillCommands.length > 0 ? skillListboxId : undefined}
        ariaActiveDescendant={matchingSkillCommands.length > 0
          ? `${skillListboxId}-option-${activeSkillIndex}`
          : undefined}
        placeholder={placeholder}
        value={query}
        onChange={setQuery}
        onFocus={() => setIsInputFocused(true)}
        onBlur={() => setIsInputFocused(false)}
        disabled={disabled}
        onKeyDown={(event) => {
          if(skills.keyDown(event.key)){event.preventDefault();return;}
          if (!shouldSendWithKeyboard(event)) {
            return;
          }
          event.preventDefault();
          handleSend();
        }}
      />

      {matchingSkillCommands.length > 0 ? (
        <div
          aria-label={t('chat.inputDock.commandMenu')}
          id={skillListboxId}
          role="listbox"
          style={{
            display: 'grid',
            gap: '0.25rem',
            marginTop: '0.5rem',
            maxHeight: '15rem',
            overflowY: 'auto',
            padding: '0.35rem',
            border: '1px solid var(--color-border-paper)',
            borderRadius: '0.75rem',
            background: 'var(--color-bg-surface-solid)',
          }}
        >
          {matchingSkillCommands.map((command, index) => (
            <button
              aria-selected={index === activeSkillIndex}
              id={`${skillListboxId}-option-${index}`}
              key={`${command.sourceLabel}:${command.command}`}
              onClick={() => selectSkillCommand(command)}
              onMouseDown={(event) => event.preventDefault()}
              role="option"
              type="button"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
                width: '100%',
                padding: '0.55rem 0.65rem',
                border: 'none',
                borderRadius: '0.55rem',
                background: index === activeSkillIndex
                  ? 'var(--color-bg-hover)'
                  : 'transparent',
                color: 'var(--color-text-primary)',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              {command.command === '/compact' ? (
                <>
                  <span className="ai-input-dock__context-ring" aria-hidden="true"
                    style={contextPercent === undefined ? undefined : {
                      background: `conic-gradient(var(--color-text-primary) ${contextPercent}%, var(--color-border-paper) 0)`,
                    }} />
                  <span className="ai-input-dock__compact-description">
                    <strong>/compact</strong>
                    <small>{t('chat.inputDock.compactDescription')}（{contextPercent === undefined
                      ? t('chat.inputDock.contextUnavailable')
                      : t('chat.inputDock.contextUsed', { percent: contextPercent })}）</small>
                  </span>
                </>
              ) : <><strong>{command.command}</strong><small style={{ color: 'var(--color-text-muted)' }}>{command.sourceLabel}</small></>}
            </button>
          ))}
        </div>
      ) : null}

      {addMenuOpen ? (
        <div ref={addMenuRef} onKeyDown={dismissAttachmentOptions} id={addOptionsId} className="ai-input-dock__add-options" role="group" aria-label={t('chat.inputDock.addAttachmentAria')}>
          <button type="button" data-add-option disabled={disabled} onClick={() => {
            setAddMenuOpen(false);
            addButtonRef.current?.focus();
            openAttachmentDialog();
          }}>{t('chat.inputDock.sketch.uploadFile')}</button>
          <button type="button" data-add-option disabled={disabled} onClick={() => {
            setAddMenuOpen(false);
            addButtonRef.current?.focus();
            setSketchOpen(true);
          }}>{t('chat.inputDock.sketch.title')}</button>
        </div>
      ) : null}

      <div className="ai-input-dock__action-row">
        <div className="ai-input-dock__leading-actions">
          <div className="ai-input-dock__add-actions">
            <button
              ref={addButtonRef}
              onKeyDown={dismissAttachmentOptions}
              className="ai-input-dock__attachment-button"
              type="button"
              aria-label={t('chat.inputDock.addAttachmentAria')}
              aria-expanded={addMenuOpen}
              aria-controls={addMenuOpen ? addOptionsId : undefined}
              onClick={() => setAddMenuOpen(current => !current)}
              disabled={disabled}
              style={{
                border: '1px solid var(--color-border-paper)',
                borderRadius: '999px',
                padding: '0.42rem 0.85rem',
                background: mode === 'full' ? 'transparent' : 'var(--color-bg-app)',
                color: 'var(--color-text-secondary)',
                cursor: disabled ? 'not-allowed' : 'pointer',
                fontSize: '0.8rem',
                transition: 'background 0.15s ease, color 0.15s ease',
              }}
            >
              <span aria-hidden="true" style={{fontSize:'1.35rem',lineHeight:1}}>+</span>
            </button>
          </div>

          {contextControl}

          <ComposerToolsMenu tools={toolSelection.tools} onToolsChange={toolSelection.setTools} active={active} agentSelection={agentSelection} toolChoice={toolChoice} onToolChoice={setToolChoice} fullAccessEnabled={resolvedFullAccessEnabled} disabled={disabled} loading={loading}/>

        </div>

        <div className="ai-input-dock__trailing-actions">
        <ComposerModelSelector active={active} disabled={disabled} onConfigSaved={onModelConfigSaved} onSessionExpired={onModelSessionExpired} onBlockedChange={setModelBlocked}/>
        {showStopAction ? (
          <button
            className="ai-input-dock__send-button"
            type="button"
            onClick={() => { void onStop?.(); }}
            disabled={stopPending}
            title={stopPending ? t('chat.inputDock.stopping') : t('chat.inputDock.stopGenerating')}
            aria-label={stopPending ? t('chat.inputDock.stopping') : t('chat.inputDock.stopGenerating')}
            style={{
              display: 'grid',
              placeItems: 'center',
              width: '2.25rem',
              height: '2.25rem',
              borderRadius: '999px',
              border: 'none',
              background: stopPending ? 'var(--color-disabled-bg)' : 'var(--color-state-danger)',
              color: stopPending ? 'var(--color-text-muted)' : 'var(--color-text-on-action)',
              cursor: stopPending ? 'not-allowed' : 'pointer',
            }}
          >
            {stopPending ? (
              <IconLoader style={{ width: '0.95rem', height: '0.95rem' }} className="spin" />
            ) : (
              <IconStop style={{ width: '0.9rem', height: '0.9rem' }} />
            )}
          </button>
        ) : loading && !onStop ? (
          <button
            className="ai-input-dock__send-button"
            type="button"
            disabled
            title={loadingLabel ?? t('chat.inputDock.generating')}
            aria-label={loadingLabel ?? t('chat.inputDock.generating')}
            style={{
              display: 'grid',
              placeItems: 'center',
              width: '2.25rem',
              height: '2.25rem',
              borderRadius: '999px',
              border: 'none',
              background: 'var(--color-disabled-bg)',
              color: 'var(--color-text-muted)',
              cursor: 'not-allowed',
            }}
          >
            <IconLoader style={{ width: '0.95rem', height: '0.95rem' }} className="spin" />
          </button>
        ) : (
          <button
            className="ai-input-dock__send-button"
            type="button"
            onClick={() => { void handleSend(); }}
            disabled={!canSend}
            title={hasUploadingFiles ? t('chat.inputDock.waitingUpload') : t('chat.inputDock.send')}
            aria-label={t('chat.inputDock.sendAria')}
            style={{
              display: 'grid',
              placeItems: 'center',
              width: '2.25rem',
              height: '2.25rem',
              borderRadius: '999px',
              border: 'none',
              background: canSend ? 'var(--color-text-primary)' : 'var(--color-disabled-bg)',
              color: canSend ? 'var(--color-bg-paper)' : 'var(--color-text-muted)',
              cursor: canSend ? 'pointer' : 'not-allowed',
              transition: 'background 0.18s ease',
            }}
          >
            {hasUploadingFiles ? (
              <IconLoader style={{ width: '0.95rem', height: '0.95rem' }} className="spin" />
            ) : (
              <IconArrowUp style={{ width: '0.95rem', height: '0.95rem' }} />
            )}
          </button>
        )}
        </div>
      </div>
      <SketchInputDialog key={threadId} open={sketchOpen} disabled={disabled} maxFileBytes={MAX_UPLOAD_FILE_SIZE_BYTES} onClose={() => setSketchOpen(false)}
        onAdd={async file => (await handleFiles([file], 'click'))[0] ?? false} />
    </div>
  );
}
