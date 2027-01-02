// [Sync] 2027-01-02: Distinguish a rejected workflow request from a saved Dream input.
// [Sync] 2027-01-02: Offer direct editing or resending for a confirmed unanswered input.
// [Sync] 2026-12-21: Distinguish Gateway failures and open subscription details without leaving the conversation.
// [Sync] 2026-12-20: Offer a history read for a saved first task question without an observed reply.
// [Sync] 2026-12-18: Use per-card clipboard results and fixed dark-surface foregrounds for tool output.
// [Sync] 2026-11-18: present existing Notion Read results outside loaded process disclosures with on-demand reading.
// [Sync] 2026-11-04: show user-facing continuation failures through the existing error card.
// [Sync] 2026-10-30: share original pure tool projections with Native; original DOM render tree and event handlers remain.
// [Sync] 2026-10-12: project SDK compaction through existing per-turn metadata; preserve original controls and history.
// [Sync] 2026-10-10: bind image operation/model ownership and preserve real call identity through original authorization, files and history.
// [Sync] 2026-10-10: show explicit stale/conflicting model selection recovery before Agent execution.
// [Sync] 2026-10-10: label the internal image tool by generate/edit intent, retaining ordinary tool states.
// [Input] UIMessage[] from useChat; ToolMessagePart, AssistMessagePart, UserMessagePart, FileMessagePart sub-components; toolInputSummary helpers.
// [Output] Scrollable chat message list with tool, text, reasoning, and file part rendering.
// [Sync] 2026-10-07: render successful scheduled-task markers even when the creating assistant envelope has no text part.
// [Sync] 2026-09-06: remove the decorative start-of-conversation label.
// [Pos] chat-message-list component node in frontend/app/_dream/components/chat
// [Sync] 2026-05-27: add threadId prop; propagate to ToolMessagePart; render AskUserQuestion tool parts directly (not collapsed) so the question form is immediately visible.
// [Sync] 2026-05-27: add toolChoice prop; render non-completed tool parts in manual mode directly with isManualToolInvocation=true so Approve/Cancel UI is shown.
// [Sync] 2026-05-29: import isEditorWriteTool; render editor write tool parts directly (not collapsed) with isManualToolInvocation=true so specialized approval UI shows immediately.
// [Sync] 2026-05-29: render completed editor write tool parts as EditorWriteCompletedCard instead of Terminal card.
// [Sync] 2026-08-13: preserve structured output-error details in the editor
//                    completion card so failures never regain success actions.
// [Sync] 2026-08-29: unwrap persisted stdio Editor result envelopes before
//                    rendering success/failure and retained-input guidance.
// [Sync] 2026-05-29: add onEditorWriteConfirmed prop; forward to ToolMessagePart for editor write tools.
// [Sync] 2026-05-29: let the message list fill the available chat page width.
// [Sync] 2026-05-29: fix history-replay regression — history-loaded DynamicToolUIPart may lack toolName field causing getToolName() to return 'invocation'; add resolveToolName() with direct field fallback and hoist editor write completed check above Terminal block, decoupled from outputText.
// [Sync] 2026-05-30: fix reasoning SSE display — auto-expand reasoning when state==='streaming'; show spin loader + blinking cursor during stream; border dims when done; hide manual expand toggle while streaming.
// [Sync] 2026-08-26: completed reasoning blocks default to collapsed; streaming reasoning
//                    remains visible, and users can expand or collapse completed content.
// [Sync] 2026-08-13: allow long uninterrupted Chat text to wrap inside narrow Dream dialogs
//                    without widening the shared message scroll region.
// [Sync] 2026-06-02: delegate user text bubbles to UserMessagePart so user prompts render through the shared GFM Markdown path.
// [Sync] 2026-06-06: render toolMetadata.approvalRequested tool parts directly with approval UI so auto-mode backend confirmations are visible.
// [Sync] 2026-06-13: render built-in Write tool input-streaming/input-complete states
//                    as a terminal-style file write preview.
// [Sync] 2026-06-14: collapse long built-in Write file previews by default while
//                    keeping full-content copy and an inline expand/collapse control.
// [Sync] 2026-06-14: forward editor write toolCallId for event-driven Writing view reload de-duplication.
// [Sync] 2026-07-19: show per-tool task summaries — the Terminal card header displays input.description and prefers input.command for the $ line; collapsed tool rows append the description/target so running tools are recognizable (shared helpers from toolInputSummary.ts).
// [Sync] 2026-07-20: pending tool confirmations no longer render inline Approve/Cancel or
//                    AskUserQuestion forms — those moved to ToolConfirmationDock above AIInputDock.
//                    Pending parts now render as collapsed rows with an amber 「待确认」 badge;
//                    shared classifiers moved to toolConfirmation.ts (design §8).
// [Sync] 2026-07-20: i18n — pending confirmation badge copy resolves through the
//                    chat.toolConfirmation namespace (en + zh) via useTranslation.
// [Sync] 2026-08-04: replace Agent/Task internal output envelopes with a task
//                    button that opens the matching subagent sidebar item.
// [Sync] 2026-09-27: render Agent task facts without a button when the current Chat shell owns the sole detail entry.
// [Sync] 2026-08-22: bind assistant/user Markdown workspace:// references to this
//                    list's already-owned Thread ID.
// [Sync] 2026-08-31: replace raw turn exceptions with accessible structured error cards and reload recovery.
// [Sync] 2026-09-01: identify validated Dream auto-repair user metadata and show a minimal source label.
// [Sync] 2026-09-01: render the allowlisted auto-repair exhausted reason from
//                    its typed SSE error while generic failures remain redacted.
// [Sync] 2026-09-02: group completed hydrated assistant turns behind one shared
//                    lazy process disclosure while keeping live/error turns unfolded.
// [Sync] 2026-09-02: fetch canonical process parts once per historical assistant
//                    only after expansion; abort stale Thread requests and keep final visible.
// [Sync] 2026-09-06: forward the existing one-message Chat ingress to controlled MCP Apps views.
// [Sync] 2026-09-06: route validated completed MCP App parts through ToolMessagePart
//                    before the generic Terminal renderer so the Host can mount.
// [Sync] 2026-09-06: collapse completed live/history process while promoting the MCP App panel outside the disclosure without duplication.
// [Sync] 2026-09-04: distinguish a typed Dream synchronization failure after
//                    a committed assistant reply from an unprocessed turn.
// [Sync] 2026-09-17: render the structured Gateway allowance rejection with safe actionable product copy.
// [Sync] 2026-09-27: attach created-Thread source navigation to the first user bubble; retain access while older history is unloaded.
// [Sync] 2026-09-27: place the settled created-task list inside the latest assistant reply, before its actions.
// [Sync] 2026-09-29: expose stable user-message anchors and a transient locate highlight for the turn rail.
// [Sync] 2026-10-07: render durable task markers when persisted Tool output and final prose occupy separate assistant messages.
// [Sync] 2026-10-14: replace exact Reflections Analyze user prompts with one section-navigation tag.
// [Sync] 2026-11-13: share message-stack geometry with read-only share surfaces.
import {CHAT_MESSAGE_LIST_STYLE, CHAT_MESSAGE_GROUP_STYLE} from './chatMessageLayout';
import { useState } from 'react';
import { useCopy } from '../../hooks/useCopy';
import CopyFeedback from './CopyFeedback';
import { IconCopy } from './Icons';
import { useTranslation } from 'react-i18next';
import { getToolName, isToolUIPart, type DynamicToolUIPart, type FileUIPart, type ToolUIPart, type UIMessage } from 'ai';
import type { UseChatHelpers } from '@ai-sdk/react';
import FileMessagePart from './FileMessagePart';
import AssistMessagePart from './AssistMessagePart';
import UserMessagePart from './UserMessagePart';
import ContextCompactionMarker from './ContextCompactionMarker';
import { isCompactionCompletionText, readContextCompactions } from '../../lib/context-compaction';
import './TaskSessionSidebar.css';
import { CreatedTaskSessionList, TaskSessionSourceMarker } from './TaskSessionNavigation';
import { firstTaskReplyNotice, type TaskSessionLink, type TaskSessionLinksSnapshot } from './taskSessionLinks';
import ToolMessagePart from './ToolMessagePart';
import NotionWorkspacePreview from './NotionWorkspacePreview';
import {resolveNotionWorkspacePreview} from './notionPreviewProjection';
import { EditorWriteCompletedCard } from './EditorWriteApprovalUI';
import { isEditorWriteTool } from './editorWriteTools';
import { resolvePendingToolConfirmation, resolveToolName } from './toolConfirmation';
import { resolveToolInputSummary, summarizeToolInvocation, imageToolAction } from './toolInputSummary';
import { useThreadSubagents } from '../../hooks/useThreadSubagents';
import { SubagentToolButton } from './SubagentPanel';
import { readClaudeAgentErrorCode, readClaudeAgentErrorText } from '../../lib/claude-agent-transport';
import type { ChatMetadata } from '../../lib/chat-schema';
import AssistantTurnGroup from './AssistantTurnGroup';
import { projectHistoricalAssistantTurn } from './assistantTurnHistory';
import {useHistoricalChatProcess} from './useHistoricalChatProcess';
import type { ChatUserMessage } from './chatUserMessageIngress';
import { parseSavedMcpAppToolCall } from './mcp-apps/result';
import { isNavigableUserMessage } from './chatTurnNavigationModel';
import ScheduledTaskMarkerList from './ScheduledTaskMarker';
import { decodeScheduledTaskMarker, type ScheduledTaskMarkerSnapshot } from './scheduledTaskMarkerModel';
import { parseReflectionAnalysisPreview } from './reflectionAnalysisPreview';
import { STORY_WORKSPACE_PATHS, type StoryWorkspaceAnalysisSection } from '../../router/storyWorkspacePath';

import {getToolStatus,getToolOutputText,getEditorWriteOutput,parseTerminalOutput,isBuiltInWriteTool,readToolInput,resolveWriteInput,WRITE_PREVIEW_COLLAPSE_CHAR_LIMIT,WRITE_PREVIEW_COLLAPSE_LINE_LIMIT} from './toolPartPresentation';

function gatewayTurnError(code: string | null, failedInputConfirmed: boolean) {
  if (failedInputConfirmed && (code === null || code === 'GATEWAY_PROVIDER_UNREACHABLE')) {
    return {
      kind: code ? 'gateway-provider-unreachable' : 'unanswered',
      title: code ? 'chat.turnError.providerUnreachableTitle' : 'chat.turnError.unansweredTitle',
      description: 'chat.turnError.unansweredDescription',
      canResend: true,
    };
  }
  switch (code) {
    case 'GATEWAY_STREAM_REPLAY_BLOCKED':
      return {
        kind: 'gateway-stream-replay-blocked',
        title: 'chat.turnError.replyUnavailableTitle',
        description: 'chat.turnError.replyUnavailableDescription',
      };
    case 'GATEWAY_PROVIDER_UNREACHABLE':
      return {
        kind: 'gateway-provider-unreachable',
        title: 'chat.turnError.providerUnreachableTitle',
        description: 'chat.turnError.providerUnreachableDescription',
      };
    case 'GATEWAY_TOKEN_ALLOWANCE_EXHAUSTED':
      return {
        kind: 'gateway-token-allowance-exhausted',
        title: 'chat.turnError.allowanceExhaustedTitle',
        description: 'chat.turnError.allowanceExhaustedDescription',
      };
    default:
      return null;
  }
}

interface ChatMessageListProps {
  messages: UIMessage[];
  threadId: string;
  onAddImageMaterial?: (file: File) => void;
  isLoading: boolean;
  error?: Error | null;
  failedInputConfirmed?: boolean;
  onReloadAfterError?: () => void | Promise<void>;
  isReloadingAfterError?: boolean;
  addToolResult: (args: { tool: string; toolCallId: string; output: unknown }) => void;
  shouldShowLoadingIndicator?: boolean;
  readonly?: boolean;
  toolChoice?: string;
  setMessages?: UseChatHelpers<UIMessage>['setMessages'];
  sendUserMessage?: (message: ChatUserMessage) => Promise<void>;
  /** Forwarded to ToolMessagePart for editor write tools — triggers Writing view reload. */
  onEditorWriteConfirmed?: (toolCallId: string) => void;
  onOpenSubagentTask?: (toolCallId: string) => void;
  settledToolCallIds?: ReadonlySet<string>;
  onToolConfirmationSettled?: (toolCallId: string) => void;
  /** Opens the right-side task panel for an Agent/Task tool invocation. */
  /** Message IDs loaded from persisted history rather than the current live turn. */
  historicalMessageIds?: ReadonlySet<string>;
  historyHasMore?: boolean;
  historyLoading?: boolean;
  historyError?: Error | null;
  historyEmpty?: boolean;
  onLoadOlder?: () => void | Promise<void>;
  sourceThread?: TaskSessionLinksSnapshot['source'];
  onNavigateThread?: (threadId: string) => void;
  onOpenReflectionSection?: (section: StoryWorkspaceAnalysisSection) => void;
  createdTaskLinks?: TaskSessionLink[];
  locatedMessageId?: string | null;
  onOpenScheduledTask?: (task: ScheduledTaskMarkerSnapshot) => void;
}


const TOOL_COMPLETED_STATES = new Set(['output-available', 'output-error']);
const REASONING_PREVIEW_LENGTH = 80;
const WRITE_PREVIEW_COLLAPSED_MAX_HEIGHT = `${WRITE_PREVIEW_COLLAPSE_LINE_LIMIT * 1.65}em`;
const WRITE_PREVIEW_DEFAULT_MAX_HEIGHT = '24rem';
const WRITE_PREVIEW_EXPANDED_MAX_HEIGHT = '36rem';
const EMPTY_ID_SET: ReadonlySet<string> = new Set<string>();


function TerminalCopyButton({ text }: { text: string }) {
  const { t } = useTranslation();
  const { copied, failed, copy } = useCopy(1800);
  return (
    <>
      <button
        type="button"
        onClick={() => void copy(text)}
        title={t('chat.copyAction')}
        aria-label={t('chat.copyAction')}
        style={{
          flexShrink: 0, minWidth: 44, minHeight: 44, border: 'none', background: 'transparent', cursor: 'pointer',
          color: copied ? 'var(--color-code-success)' : 'var(--color-code-text)',
        }}
      >
        {copied ? t('chat.copyComplete') : <IconCopy style={{ width: '1rem', height: '1rem' }} />}
      </button>
      <CopyFeedback copied={copied} failed={failed} terminal />
    </>
  );
}

function WriteToolTerminalCard({
  part,
  isLoading,
  isLastMessage,
  isContentExpanded,
  onToggleContent,
}: {
  part: ToolUIPart | DynamicToolUIPart;
  isLoading: boolean;
  isLastMessage: boolean;
  isContentExpanded: boolean;
  onToggleContent: () => void;
}) {
  const input = readToolInput(part);
  const outputText = getToolOutputText(part);
  const { filePath, content, partialJson } = resolveWriteInput(input);
  const status = getToolStatus(part, isLoading);
  const isStreamingInput = part.state === 'input-streaming';
  const isExecuting = status === 'executing' || (isLastMessage && isLoading && !TOOL_COMPLETED_STATES.has(part.state ?? ''));
  const isError = status === 'error';
  const isWritten = part.state === 'output-available';
  const displayContent = content || (partialJson ? 'Receiving file content…' : '');
  const contentLineCount = displayContent ? displayContent.split('\n').length : 0;
  const shouldCollapseContent =
    Boolean(displayContent) &&
    (displayContent.length > WRITE_PREVIEW_COLLAPSE_CHAR_LIMIT ||
      contentLineCount > WRITE_PREVIEW_COLLAPSE_LINE_LIMIT);
  const contentMaxHeight =
    shouldCollapseContent
      ? isContentExpanded
        ? WRITE_PREVIEW_EXPANDED_MAX_HEIGHT
        : WRITE_PREVIEW_COLLAPSED_MAX_HEIGHT
      : WRITE_PREVIEW_DEFAULT_MAX_HEIGHT;
  const contentOverflow = shouldCollapseContent && !isContentExpanded ? 'hidden' : 'auto';
  const contentSummary = contentLineCount > 1 ? `${contentLineCount} lines` : `${displayContent.length} chars`;
  const copyText = [filePath ? `$ write ${filePath}` : '$ write', displayContent, outputText || ''].filter(Boolean).join('\n\n');
  const statusLabel = isError ? 'Write failed' : isWritten ? 'Written' : isStreamingInput ? 'Receiving input' : isExecuting ? 'Writing' : 'Ready';

  return (
    <div style={{ overflow: 'hidden', borderRadius: '12px', overflowWrap: 'anywhere', background: 'var(--color-code-bg)', color: 'var(--color-code-text)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', padding: '0.65rem 1rem', fontSize: '0.75rem', color: 'var(--color-code-text)' }}>
        <span>‹ Write</span>
        <span style={{ marginLeft: 'auto', color: isError ? 'var(--color-code-error)' : isWritten ? 'var(--color-code-success)' : 'var(--color-code-accent)' }}>{statusLabel}</span>
        <TerminalCopyButton text={copyText} />
      </div>
      <div style={{ padding: '0 1rem 0.9rem', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '0.8rem', lineHeight: 1.65 }}>
        <p style={{ margin: '0 0 0.45rem' }}><span style={{ color: 'var(--color-code-accent)' }}>$</span> <span>write {filePath || 'pending-path'}</span></p>
        <div style={{ position: 'relative' }}>
          <pre style={{ margin: 0, whiteSpace: 'pre-wrap', maxHeight: contentMaxHeight, overflow: contentOverflow, color: 'var(--color-code-text)' }}>{displayContent}{isExecuting ? <span style={{ opacity: 0.5 }}>▌</span> : null}</pre>
          {shouldCollapseContent && !isContentExpanded ? (
            <div aria-hidden="true" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '2.5rem', pointerEvents: 'none', background: 'linear-gradient(to bottom, transparent, var(--color-code-bg))' }} />
          ) : null}
        </div>
        {shouldCollapseContent ? (
          <button
            type="button"
            onClick={onToggleContent}
            style={{
              marginTop: '0.65rem',
              border: '1px solid rgba(255,255,255,0.14)',
              borderRadius: '8px',
              background: 'rgba(255,255,255,0.04)',
              color: 'var(--color-code-text)',
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontSize: '0.75rem',
              padding: '0.35rem 0.55rem',
            }}
          >
            {isContentExpanded ? 'Collapse file preview' : `Show full file (${contentSummary})`}
          </button>
        ) : null}
      </div>
      {outputText ? (
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', padding: '0.55rem 1rem', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '0.75rem', color: isError ? 'var(--color-code-error)' : 'var(--color-code-success)', whiteSpace: 'pre-wrap' }}>{outputText}</div>
      ) : null}
    </div>
  );
}

export default function ChatMessageList({ messages, threadId, onAddImageMaterial, isLoading, error, failedInputConfirmed = false, onReloadAfterError, isReloadingAfterError = false, addToolResult, shouldShowLoadingIndicator = false, readonly = false, toolChoice, setMessages, sendUserMessage, onEditorWriteConfirmed, onOpenSubagentTask, settledToolCallIds, onToolConfirmationSettled, historicalMessageIds = EMPTY_ID_SET, historyHasMore = false, historyLoading = false, historyError, historyEmpty = false, onLoadOlder, sourceThread, onNavigateThread, onOpenReflectionSection, createdTaskLinks, locatedMessageId, onOpenScheduledTask }: ChatMessageListProps) {
  const { t } = useTranslation();
  const subagents = useThreadSubagents(threadId);
  const [expandedParts, setExpandedParts] = useState<Record<string, boolean>>({});
  const [expandedTurns, setExpandedTurns] = useState<Record<string, boolean>>({});
  const {details:historicalProcessDetails,load:loadHistoricalProcess}=useHistoricalChatProcess(threadId,messages,historicalMessageIds);
  const errorCode = readClaudeAgentErrorCode(error);
  const isContinuationFailure = Boolean(errorCode?.startsWith('CLAUDE_RESUME_') || errorCode?.startsWith('CHAT_CONTINUATION_'));
  const workflowRejected = errorCode === 'DELEGATION_WORKFLOW_CONTEXT_DENIED';
  const isDreamBindingConflict = workflowRejected || errorCode === 'DREAM_THREAD_BINDING_CONFLICT';
  const isDreamAutoRepairFailure = errorCode === 'DREAM_WORKBENCH_AUTO_REPAIR_FAILED';
  const isDreamArtifactSyncFailure = (
    errorCode === 'DREAM_ARTIFACT_SYNC_FAILED_AFTER_COMMIT'
  );
  const gatewayFailure = gatewayTurnError(errorCode, failedInputConfirmed);
  const isGatewayModelSelectionFailure = (
    errorCode === 'GATEWAY_MODEL_SELECTION_STALE'
    || errorCode === 'GATEWAY_MODEL_SELECTION_CONFLICT'
  );
  const dreamAutoRepairFailureText = isDreamAutoRepairFailure
    ? readClaudeAgentErrorText(error)
    : null;
  const sourceMessageIndex = sourceThread && !historyHasMore
    ? messages.findIndex((message) => message.role === 'user'
      && message.parts?.some((part) => part.type === 'text' && Boolean(part.text)))
    : -1;
  const replyNotice = !isLoading && !shouldShowLoadingIndicator && !isReloadingAfterError && !error
    && !historyError && !historyLoading && !historyHasMore && sourceMessageIndex === 0
    ? firstTaskReplyNotice(threadId, sourceThread, messages, historicalMessageIds) : null;
  const createdTaskMessageIndex = createdTaskLinks?.length
    ? messages.reduce((last, message, index) => message.role === 'assistant'
      && message.parts?.some((part) => part.type === 'text' && Boolean(part.text)) ? index : last, -1)
    : -1;
  const latestMessage = messages.at(-1);
  const hasCurrentCompaction = latestMessage?.role === 'assistant' && isLoading
    && readContextCompactions(latestMessage.metadata)
      .some((row) => row.state === 'running' || row.state === 'unconfirmed');

  return (
    <div style={CHAT_MESSAGE_LIST_STYLE}>
      <div style={{ alignSelf: 'center', color: 'var(--color-text-muted)', fontSize: '0.78rem' }}>
        {historyError ? (
          <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <span>{t('chat.historyTurn.loadFailed')}</span>
            {onLoadOlder ? (
              <button type="button" onClick={() => void onLoadOlder()}>{t('chat.historyTurn.retry')}</button>
            ) : null}
          </div>
        ) : historyLoading ? (
          <span role="status">{t('chat.historyTurn.loadingEarlier')}</span>
        ) : historyHasMore && onLoadOlder ? (
          <button type="button" onClick={() => void onLoadOlder()}>{t('chat.historyTurn.loadEarlier')}</button>
        ) : historyEmpty ? (
          <span role="status">{t('chat.historyTurn.empty')}</span>

        ) : null}
      </div>
      {sourceMessageIndex < 0 ? (
        <TaskSessionSourceMarker source={sourceThread ?? null} onNavigateThread={onNavigateThread} />
      ) : null}
      {messages.map((persistedMessage, index) => {
        const processDetailKey = `${threadId}:${persistedMessage.id}`;
        const processDetail = historicalProcessDetails[processDetailKey];
        const message = processDetail?.status === 'loaded'
          ? processDetail.message
          : persistedMessage;
        const isLastMessage = index === messages.length - 1;
        const messageMetadata = message.metadata as ChatMetadata | undefined;
        const compactionRows = message.role === 'assistant' ? readContextCompactions(messageMetadata) : [];
        const isDreamAutoRepair = (
          message.role === 'user'
          && messageMetadata?.kind === 'story-workspace-dream-auto-repair'
          && messageMetadata.schemaVersion === 'story-workspace-dream-auto-repair/v1'
          && messageMetadata.repairAttempt === 1
        );
        const autoRepairSourceLabel = isDreamAutoRepair
          ? t(messageMetadata?.dispatch_status === 'failed'
            ? 'chat.autoRepair.failed'
            : 'chat.autoRepair.source')
          : undefined;
        const lastTextPartIndex = message.parts.reduce((last, part, partIndex) =>
          part.type === 'text' && part.text ? partIndex : last, -1);
        const summaryProjection = historicalMessageIds.has(persistedMessage.id)
          ? projectHistoricalAssistantTurn(persistedMessage)
          : null;
        const historicalProjection = historicalMessageIds.has(message.id)
          ? projectHistoricalAssistantTurn(message)
          : null;
        const projection = historicalProjection?.processAvailable
          ? historicalProjection
          : null;
        const scheduledTaskMarkers = message.parts.reduce<ScheduledTaskMarkerSnapshot[]>((tasks, candidate) => {
          if (!isToolUIPart(candidate)) return tasks;
          const toolPart = candidate as ToolUIPart | DynamicToolUIPart;
          if (getToolStatus(toolPart, isLoading) === 'executing') return tasks;
          const marker = decodeScheduledTaskMarker(
            resolveToolName(toolPart),
            'output' in toolPart ? toolPart.output : undefined,
          );
          if (marker && !tasks.some((task) => task.id === marker.id && task.revision === marker.revision)) tasks.push(marker);
          return tasks;
        }, []);
        const notionPreviews = new Map(message.role === 'assistant' ? message.parts.flatMap((part, partIndex) => {
          if (!isToolUIPart(part)) return [];
          const preview = resolveNotionWorkspacePreview(part);
          return preview ? [[partIndex, preview] as const] : [];
        }) : []);
        const renderPart = (partIndex: number, partKind: 'normal' | 'process' | 'outside-app' | 'final') => {
              const part = message.parts?.[partIndex];
              if (!part) return null;
              const partKey = `${message.id}-${partIndex}`;
              const isExpanded = expandedParts[partKey] ?? false;
              const isExpandedInHistoricalProcess = partKind === 'process';
              const effectiveExpanded = isExpandedInHistoricalProcess || isExpanded;
              const toggleExpanded = () => setExpandedParts((current) => ({ ...current, [partKey]: !isExpanded }));

              if (part.type === 'reasoning') {
                const reasoningPart = part as { text?: string; state?: 'streaming' | 'done' };
                const reasoningText = reasoningPart.text ?? '';
                const isStreaming = reasoningPart.state === 'streaming';
                // Keep live reasoning visible, then collapse it once streaming completes.
                const isExpandedActual = isExpandedInHistoricalProcess || (expandedParts[partKey] ?? false);
                const showContent = isExpandedActual || isStreaming;
                const toggleReasoningExpanded = () =>
                  setExpandedParts((current) => ({ ...current, [partKey]: !isExpandedActual }));
                return (
                  <div key={partKey} style={{ paddingLeft: '0.85rem', borderLeft: `2px solid ${isStreaming ? 'var(--color-action-link)' : 'var(--color-border-paper)'}`, transition: 'border-color 0.3s' }}>
                    <button
                      type="button"
                      onClick={isStreaming || isExpandedInHistoricalProcess ? undefined : toggleReasoningExpanded}
                      aria-expanded={showContent}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        border: 'none',
                        background: 'transparent',
                        padding: 0,
                        color: 'var(--color-text-muted)',
                        fontSize: '0.85rem',
                        fontStyle: 'italic',
                        cursor: isStreaming || isExpandedInHistoricalProcess ? 'default' : 'pointer',
                      }}
                    >
                      {isStreaming ? (
                        <span style={{
                          width: '0.65rem', height: '0.65rem', borderRadius: '999px',
                          border: '2px solid var(--color-action-link)', borderTopColor: 'transparent',
                          display: 'inline-block', flexShrink: 0,
                          animation: 'spin 0.8s linear infinite',
                        }} />
                      ) : null}
                      <span style={{ flex: 1, textAlign: 'left', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {reasoningText.slice(0, REASONING_PREVIEW_LENGTH) || 'Thinking…'}
                      </span>
                      {!isStreaming && !isExpandedInHistoricalProcess ? <span>{isExpandedActual ? '‹' : '›'}</span> : null}
                    </button>
                    {showContent ? (
                      <div style={{ marginTop: '0.5rem', whiteSpace: 'pre-wrap', fontSize: '0.85rem', lineHeight: 1.7, color: 'var(--color-text-secondary)' }}>
                        {reasoningText}
                        {isStreaming ? (
                          <span style={{
                            display: 'inline-block', width: '2px', height: '0.85em',
                            background: 'var(--color-text-muted)', marginLeft: '1px',
                            verticalAlign: 'text-bottom', animation: 'pulse 1s ease-in-out infinite',
                          }} />
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                );
              }

              if (part.type === 'step-start') return null;

              if (part.type === 'text' && part.text) {
                if (message.role === 'assistant' && isCompactionCompletionText(part.text, messageMetadata)) return null;
                const isUser = message.role === 'user';
                if (isUser) {
                  const isFirstSourceText = index === sourceMessageIndex
                    && partIndex === message.parts.findIndex((candidate) => candidate.type === 'text' && Boolean(candidate.text));
                  const leadingAction = isFirstSourceText
                    ? <TaskSessionSourceMarker source={sourceThread ?? null} onNavigateThread={onNavigateThread} />
                    : undefined;
                  const openReflectionSection = onOpenReflectionSection;
                  const reflectionSection = openReflectionSection
                    ? parseReflectionAnalysisPreview(part.text)
                    : null;
                  if (reflectionSection && openReflectionSection) {
                    const mode = t(`chat.reflectionAnalysisPreview.modes.${reflectionSection}`);
                    return (
                      <div key={partKey} className="reflection-analysis-preview" data-reflection-analysis-preview={reflectionSection}>
                        {leadingAction}
                        <button
                          type="button"
                          className="reflection-analysis-preview__tag"
                          aria-label={t('chat.reflectionAnalysisPreview.openAria', { mode })}
                          onClick={() => openReflectionSection(reflectionSection)}
                        >
                          {t('chat.reflectionAnalysisPreview.label', { mode })}
                        </button>
                      </div>
                    );
                  }
                  return (
                    <UserMessagePart
                      key={partKey}
                      text={part.text}
                      workspaceSessionId={threadId}
                      sourceLabel={autoRepairSourceLabel}
                      onAddImageMaterial={readonly ? undefined : onAddImageMaterial}
                      leadingAction={leadingAction}
                    />
                  );
                }

                const isLastPart = partKind === 'final' || partIndex === (message.parts?.length ?? 0) - 1;
                const previousCandidate = index > 0 ? messages[index - 1] : undefined;
                const previousMessage = previousCandidate?.role === 'user' ? previousCandidate : undefined;
                return (
                  <div key={partKey} style={{ width: '100%' }}>
                    <AssistMessagePart
                      part={part}
                      isLast={isLastMessage && isLastPart}
                      isLoading={isLoading}
                      message={message}
                      prevMessage={previousMessage}
                      showActions={partKind !== 'process' && (isLastMessage ? isLastPart && !isLoading : isLastPart)}
                      readonly={readonly}
                      setMessages={setMessages}
                      sendMessage={sendUserMessage}
                      workspaceSessionId={threadId}
                      onAddImageMaterial={readonly ? undefined : onAddImageMaterial}
                      afterContent={partKind !== 'process' && partIndex === lastTextPartIndex
                        ? <>
                          {index === createdTaskMessageIndex
                            ? <CreatedTaskSessionList links={createdTaskLinks ?? []} onNavigateThread={onNavigateThread} />
                            : null}
                          <ScheduledTaskMarkerList tasks={scheduledTaskMarkers} onOpen={onOpenScheduledTask} />
                        </>
                        : undefined}
                    />
                  </div>
                );
              }

              if (isToolUIPart(part)) {
                const toolPart = part as ToolUIPart | DynamicToolUIPart;
                const notionPreview = notionPreviews.get(partIndex);
                if (notionPreview) return partKind === 'process' ? null : <NotionWorkspacePreview key={`${threadId}:${partKey}`} data={notionPreview} threadId={threadId}/>;
                const toolStatus = getToolStatus(toolPart, isLoading);
                const isCompleted = toolStatus !== 'executing';
                const isError = toolStatus === 'error';
                const outputText = getToolOutputText(toolPart);
                const title = 'title' in toolPart ? (toolPart as { title?: string }).title : undefined;
                const toolName = resolveToolName(toolPart);
                const scheduledTaskMarker = isCompleted ? decodeScheduledTaskMarker(
                  toolName,
                  'output' in toolPart ? toolPart.output : undefined,
                ) : null;
                if (scheduledTaskMarker) return null;
                const imageAction = imageToolAction(toolName, readToolInput(toolPart));
                const displayTitle = imageAction ? t(`chat.imageTool.${imageAction}`) : title || toolName || getToolName(toolPart);
                const isBuiltInWrite = isBuiltInWriteTool(toolName);
                const normalizedToolName = toolName.toLowerCase();
                const isSubagentTool = normalizedToolName === 'agent' || normalizedToolName === 'task';
                const mcpMetadata = toolPart as unknown as {
                  mcpAppResult?: unknown;
                  toolMetadata?: { mcpAppResult?: unknown };
                };
                const savedMcpAppCall = parseSavedMcpAppToolCall({
                  mcpAppResult: mcpMetadata.mcpAppResult
                    ?? mcpMetadata.toolMetadata?.mcpAppResult,
                  output: 'output' in toolPart ? toolPart.output : undefined,
                  toolName,
                  toolCallId: toolPart.toolCallId,
                  input: readToolInput(toolPart),
                });

                if (isCompleted && savedMcpAppCall) {
                  const presentation = partKind === 'process'
                    ? 'tool-only'
                    : partKind === 'outside-app'
                      ? 'app-only'
                      : 'complete';
                  return (
                    <div key={partKey}>
                      <ToolMessagePart
                        part={toolPart}
                        threadId={threadId}
                        isLast={isLastMessage}
                        isLoading={isLoading}
                        addToolResult={addToolResult}
                        sendUserMessage={sendUserMessage}
                        settledToolCallIds={settledToolCallIds}
                        onConfirmationSettled={onToolConfirmationSettled}
                        presentation={presentation}
                      />
                    </div>
                  );
                }

                // Editor write tools always render as EditorWriteCompletedCard when
                // completed — this check is independent of outputText so that history-
                // replay parts (which may lack output after DB serialization) still get
                // the correct UI instead of falling through to the Terminal block.
                if (isCompleted && isEditorWriteTool(toolName)) {
                  const rawInput = 'input' in toolPart ? (toolPart as { input?: unknown }).input : undefined;
                  return (
                    <div key={partKey}>
                      <EditorWriteCompletedCard
                        toolName={toolName}
                        input={(rawInput ?? {}) as Record<string, unknown>}
                        output={getEditorWriteOutput(toolPart, isError)}
                      />
                    </div>
                  );
                }

                if (isCompleted && isBuiltInWrite) {
                  return (
                    <div key={partKey}>
                      <WriteToolTerminalCard
                        part={toolPart}
                        isLoading={isLoading}
                        isLastMessage={isLastMessage}
                        isContentExpanded={effectiveExpanded}
                        onToggleContent={toggleExpanded}
                      />
                    </div>
                  );
                }

                // Agent output is an internal launch/result envelope. Replace it
                // with a task summary instead of exposing the raw
                // "Async agent launched successfully" metadata in the chat.
                if (isSubagentTool) {
                  const rawInput = readToolInput(toolPart);
                  const input = rawInput && typeof rawInput === 'object' && !Array.isArray(rawInput)
                    ? rawInput as Record<string, unknown>
                    : {};
                  const description = typeof input.description === 'string' && input.description.trim()
                    ? input.description.trim()
                    : t('chat.subagents.taskFallback');
                  const task = subagents.tasks.find((candidate) => candidate.toolCallId === toolPart.toolCallId);
                  return (
                    <div key={partKey}>
                      <SubagentToolButton
                        task={task}
                        description={task?.description || description}
                        onClick={onOpenSubagentTask ? () => onOpenSubagentTask(toolPart.toolCallId) : undefined}
                      />
                    </div>
                  );
                }

                if (isCompleted && outputText && !imageAction) {
                  const { command, output, exitCode } = parseTerminalOutput(outputText);
                  const exitCodeNumber = exitCode != null ? Number(exitCode) : null;
                  const terminalToolInput = readToolInput(toolPart);
                  const terminalSummary = summarizeToolInvocation(toolName, terminalToolInput);
                  // Prefer the command from the tool input itself — the output text
                  // only carries a `$ command` echo for some backends, so relying on
                  // parseTerminalOutput alone leaves the card showing only results.
                  const displayCommand = resolveToolInputSummary(terminalToolInput).command || command;
                  return (
                    <div key={partKey} style={{ overflow: 'hidden', borderRadius: '12px', overflowWrap: 'anywhere', background: 'var(--color-code-bg)', color: 'var(--color-code-text)' }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', padding: '0.65rem 1rem', fontSize: '0.75rem', color: 'var(--color-code-text)' }}>
                        <span style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'baseline', gap: '0.55rem' }}>
                          <span style={{ flexShrink: 0 }}>‹ Terminal</span>
                          {terminalSummary ? <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--color-code-text)' }}>{terminalSummary}</span> : null}
                        </span>
                        <TerminalCopyButton text={outputText} />
                      </div>
                      <div style={{ padding: '0 1rem 0.9rem', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '0.8rem', lineHeight: 1.65 }}>
                        {displayCommand ? <p style={{ margin: '0 0 0.45rem' }}><span style={{ color: 'var(--color-code-accent)' }}>$</span> <span>{displayCommand}</span></p> : null}
                        <pre style={{ margin: 0, whiteSpace: 'pre-wrap', maxHeight: '20rem', overflow: 'auto', color: 'var(--color-code-text)' }}>{output || outputText}</pre>
                      </div>
                      {exitCodeNumber != null ? <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', padding: '0.55rem 1rem', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '0.75rem', color: exitCodeNumber === 0 ? 'var(--color-code-success)' : 'var(--color-code-error)' }}>Exit code: {exitCode}</div> : null}
                      {isError && exitCodeNumber == null ? <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', padding: '0.55rem 1rem', fontSize: '0.75rem', color: 'var(--color-code-error)' }}>Error</div> : null}
                    </div>
                  );
                }

                // Pending confirmations (AskUserQuestion forms, manual-mode and
                // backend-requested approvals) are NOT rendered inline anymore —
                // they surface in the ToolConfirmationDock floating above the input
                // area. Here they fall through to the collapsed row with a 「待确认」
                // badge (see pendingConfirmationKind below).

                // Editor write tools (write_segment, delete_segment, insert_widget,
                // reply_to_comment) are always-confirm tools — render directly so
                // the specialized approval UI shows immediately.
                const needsEditorWriteApproval = isEditorWriteTool(toolName) && !isCompleted;
                if (needsEditorWriteApproval) {
                  return (
                    <div key={partKey}>
                      <ToolMessagePart part={toolPart} threadId={threadId} isLast={isLastMessage} isLoading={isLoading} addToolResult={addToolResult} sendUserMessage={sendUserMessage} onEditorWriteConfirmed={onEditorWriteConfirmed} settledToolCallIds={settledToolCallIds} onConfirmationSettled={onToolConfirmationSettled} />
                    </div>
                  );
                }

                if (isBuiltInWrite && !isCompleted) {
                  return (
                    <div key={partKey}>
                      <WriteToolTerminalCard
                        part={toolPart}
                        isLoading={isLoading}
                        isLastMessage={isLastMessage}
                        isContentExpanded={effectiveExpanded}
                        onToggleContent={toggleExpanded}
                      />
                    </div>
                  );
                }

                const toolRowSummary = summarizeToolInvocation(toolName, readToolInput(toolPart));
                const pendingConfirmationKind = resolvePendingToolConfirmation(
                  toolPart,
                  toolChoice,
                  settledToolCallIds,
                );
                return (
                  <div key={partKey} style={{ paddingLeft: '0.85rem', borderLeft: `2px solid ${pendingConfirmationKind ? '#f59e0b' : 'var(--color-action-link)'}` }}>
                    <button type="button" onClick={toggleExpanded} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.55rem', border: 'none', background: 'transparent', padding: 0, color: 'var(--color-text-secondary)', fontSize: '0.88rem', cursor: 'pointer' }}>
                      {pendingConfirmationKind ? (
                        <span style={{ width: '0.55rem', height: '0.55rem', borderRadius: '999px', background: '#f59e0b', display: 'inline-block', flexShrink: 0 }} />
                      ) : toolStatus === 'executing' ? <span style={{ width: '0.7rem', height: '0.7rem', borderRadius: '999px', border: '2px solid var(--color-action-link)', borderTopColor: 'transparent', display: 'inline-block' }} /> : null}
                      <span style={{ flex: 1, textAlign: 'left', fontStyle: 'italic', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{displayTitle}{toolRowSummary ? ` — ${toolRowSummary}` : ''}</span>
                      {pendingConfirmationKind ? (
                        <span style={{ flexShrink: 0, borderRadius: '999px', padding: '0.1rem 0.5rem', fontSize: '0.72rem', fontWeight: 600, fontStyle: 'normal', color: '#b45309', background: 'color-mix(in srgb, #f59e0b 16%, transparent)' }}>
                          {pendingConfirmationKind === 'askuser' ? t('chat.toolConfirmation.pendingAnswer') : t('chat.toolConfirmation.pendingConfirm')}
                        </span>
                      ) : null}
                      <span style={{ color: 'var(--color-text-muted)' }}>{effectiveExpanded ? '‹' : '›'}</span>
                    </button>
                    {effectiveExpanded ? <div style={{ marginTop: '0.6rem' }}><ToolMessagePart part={toolPart} threadId={threadId} isLast={isLastMessage} isLoading={isLoading} addToolResult={addToolResult} sendUserMessage={sendUserMessage} settledToolCallIds={settledToolCallIds} onConfirmationSettled={onToolConfirmationSettled} /></div> : null}
                  </div>
                );
              }

              if (part.type === 'file') {
                const isUser = message.role === 'user';
                return <div key={partKey} style={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start' }}><div style={{ maxWidth: '80%' }}><FileMessagePart part={part as FileUIPart} isUserMessage={isUser} /></div></div>;
              }

              return null;
        };
        const outsideMcpAppPartIndexes = projection
          ? projection.processPartIndexes.filter((partIndex) => {
              if (notionPreviews.has(partIndex)) return true;
              const part = message.parts?.[partIndex];
              if (!part || !isToolUIPart(part)) return false;
              const toolPart = part as ToolUIPart | DynamicToolUIPart;
              if (getToolStatus(toolPart, isLoading) === 'executing') return false;
              const toolName = resolveToolName(toolPart);
              const metadata = toolPart as unknown as {
                mcpAppResult?: unknown;
                toolMetadata?: { mcpAppResult?: unknown };
              };
              return parseSavedMcpAppToolCall({
                mcpAppResult: metadata.mcpAppResult
                  ?? metadata.toolMetadata?.mcpAppResult,
                output: 'output' in toolPart ? toolPart.output : undefined,
                toolName,
                toolCallId: toolPart.toolCallId,
                input: readToolInput(toolPart),
              }) !== null;
            })
          : [];
        return (
          <div
            key={message.id}
            data-chat-message-id={message.id}
            data-chat-user-message-id={isNavigableUserMessage(message) ? message.id : undefined}
            className={locatedMessageId === message.id ? 'chat-turn-message--located' : undefined}
            style={CHAT_MESSAGE_GROUP_STYLE}
          >
            {projection ? (
              <AssistantTurnGroup
                projection={projection}
                expanded={expandedTurns[projection.turnKey] ?? false}
                onExpandedChange={(turnKey, expanded) => {
                  setExpandedTurns((current) => ({ ...current, [turnKey]: expanded }));
                  if (expanded && summaryProjection?.deferredProcess) {
                    void loadHistoricalProcess(persistedMessage);
                  }
                }}
                renderPart={(partIndex, kind) => renderPart(partIndex, kind)}
                renderOutsideProcess={outsideMcpAppPartIndexes.length > 0
                  ? () => outsideMcpAppPartIndexes.map((partIndex) => (
                      renderPart(partIndex, 'outside-app')
                    ))
                  : undefined}
                renderDeferredProcess={() => (
                  processDetail?.status === 'error' ? (
                    <div className="chat-assistant-turn__process-state" role="alert">
                      <span>{t('chat.historyTurn.processLoadFailed')}</span>
                      <button
                        type="button"
                        onClick={() => void loadHistoricalProcess(persistedMessage)}
                      >
                        {t('chat.historyTurn.retry')}
                      </button>
                    </div>
                  ) : (
                    <div className="chat-assistant-turn__process-state" role="status">
                      {t('chat.historyTurn.loadingProcess')}
                    </div>
                  )
                )}
              />
            ) : message.parts?.map((_part, partIndex) => renderPart(partIndex, 'normal'))}
            {message.role === 'assistant' && lastTextPartIndex < 0 && scheduledTaskMarkers.length > 0
              ? <ScheduledTaskMarkerList tasks={scheduledTaskMarkers} onOpen={onOpenScheduledTask} />
              : null}
            {compactionRows.map((row) => <ContextCompactionMarker
              key={row.id}
              row={row}
              isActive={isLastMessage && isLoading && !historicalMessageIds.has(message.id)}
            />)}
          </div>
        );
      })}

      {replyNotice && onReloadAfterError && (
        <div role="status" style={{display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, color: 'var(--color-text-body)'}}>
          <span>{t(replyNotice)}</span>
          <button type="button" className="task-session-sidebar__retry"
            onClick={() => void onReloadAfterError()} style={{textDecoration: 'underline'}}>
            {t('chat.taskSessionNavigation.retry')}
          </button>
        </div>
      )}
      {createdTaskMessageIndex < 0 && createdTaskLinks?.length ? (
        <CreatedTaskSessionList links={createdTaskLinks} onNavigateThread={onNavigateThread} />
      ) : null}

      {shouldShowLoadingIndicator && !hasCurrentCompaction ? <div style={{ alignSelf: 'flex-start', borderRadius: '12px', border: '1px solid var(--color-border-paper)', background: 'var(--color-bg-paper)', padding: '0.8rem 0.95rem', color: 'var(--color-text-secondary)', fontSize: '0.85rem' }}>Thinking…</div> : null}
      {error ? (
        <div
          role="alert"
          data-chat-turn-error={
            isDreamBindingConflict
              ? 'dream-thread-binding-conflict'
              : isDreamAutoRepairFailure
                ? 'dream-auto-repair-failed'
                : isDreamArtifactSyncFailure
                  ? 'dream-artifact-sync-failed'
                  : gatewayFailure
                    ? gatewayFailure.kind
                    : isGatewayModelSelectionFailure
                      ? 'gateway-model-selection-failed'
                      : 'generic'
          }
          style={{
            alignSelf: 'flex-start',
            width: 'min(100%, 42rem)',
            maxWidth: '100%',
            boxSizing: 'border-box',
            borderRadius: '18px',
            border: '1px solid color-mix(in srgb, var(--color-state-error) 24%, transparent)',
            padding: '0.9rem 1rem',
            background: 'color-mix(in srgb, var(--color-state-error) 8%, var(--color-bg-paper))',
            color: 'var(--color-text-primary)',
            fontSize: '0.85rem',
          }}
        >
          <div style={{ fontWeight: 700 }}>
            {t(
              isContinuationFailure ? 'chat.continuation.title' : isDreamBindingConflict
                ? 'chat.turnError.bindingConflictTitle'
                : isDreamAutoRepairFailure
                  ? 'chat.turnError.autoRepairFailedTitle'
                  : isDreamArtifactSyncFailure
                    ? 'chat.turnError.artifactSyncFailedTitle'
                    : gatewayFailure
                      ? gatewayFailure.title
                      : isGatewayModelSelectionFailure
                        ? 'chat.turnError.modelSelectionFailedTitle'
                        : 'chat.turnError.genericTitle',
            )}
          </div>
          <p style={{ margin: '0.4rem 0 0', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
            {dreamAutoRepairFailureText ?? t(
              isContinuationFailure ? (errorCode?.includes('HISTORY_UNSUPPORTED') ? 'chat.continuation.unsupported' : errorCode === 'CHAT_CONTINUATION_BUSY' ? 'chat.continuation.busy' : errorCode?.includes('ALREADY_CLAIMED') || errorCode?.includes('RESULT_UNKNOWN') ? 'chat.inputQueue.stateUnknown' : 'chat.continuation.failed') : isDreamBindingConflict
                ? (workflowRejected ? 'chat.turnError.workflowRejectedDescription' : 'chat.turnError.bindingConflictDescription')
                : isDreamAutoRepairFailure
                  ? 'chat.turnError.autoRepairFailedDescription'
                  : isDreamArtifactSyncFailure
                    ? 'chat.turnError.artifactSyncFailedDescription'
                    : gatewayFailure
                      ? gatewayFailure.description
                      : isGatewayModelSelectionFailure
                        ? 'chat.turnError.modelSelectionFailedDescription'
                        : 'chat.turnError.genericDescription',
            )}
          </p>
          {onReloadAfterError && !gatewayFailure?.canResend ? (
            <button
              type="button"
              onClick={() => void onReloadAfterError()}
              disabled={isReloadingAfterError}
              style={{
                marginTop: '0.75rem',
                minHeight: '2.25rem',
                border: '1px solid var(--color-border-paper)',
                borderRadius: '999px',
                padding: '0.35rem 0.85rem',
                background: 'var(--color-bg-surface-solid)',
                color: 'var(--color-text-primary)',
                cursor: isReloadingAfterError ? 'wait' : 'pointer',
                fontWeight: 600,
              }}
            >
              {t(isReloadingAfterError ? 'chat.turnError.reloading' : 'chat.turnError.reload')}
            </button>
          ) : null}
          {gatewayFailure && !gatewayFailure.canResend ? (
            <a
              href={STORY_WORKSPACE_PATHS.subscription}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-block',
                margin: '0.75rem 0.75rem 0',
                color: 'var(--color-action-link)',
                textDecoration: 'underline',
                textUnderlineOffset: '0.2em',
              }}
            >
              {t('chat.turnError.viewSubscription')}
            </a>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
