// [Sync] 2026-11-26: display saved waiting checkpoints only until canonical terminal history is available.
// [Sync] 2026-11-03: publish fresh reading previews before runtime reconciliation and revalidate remembered pages by latest message ID.
// [Sync] 2026-10-28: explicit full-history sharing accepts the native HTTP owner; Web keeps its original default.
// [Sync] 2026-10-28: message-process reads accept the same optional native HTTP adapter as history; Web default remains fetch.
// [Sync] 2026-09-14: same-origin Cookie session with in-memory CSRF; no Browser OAuth Bearer/storage.
import { browserRequestHeaders } from '../../lib/browserSession';
// [Input] Owned Claude thread id, canonical thread history/status REST endpoints.
// [Output] One shared history -> status hydration snapshot for Chat and Dream shells.
// [Sync] 2026-10-12: retain assistant compaction-only history without inventing a text part.
// [Pos] Shared session hydration primitive; renderers reuse the canonical SSE projection.
// [Sync] 2026-10-27: allow the RN HTTP adapter to reuse canonical history/status hydration.
// [Sync] 2026-10-28: forward an optional transport through the complete history/status/stabilization sequence; Web defaults remain fetch.
// [Sync] 2026-09-02: hydrate the newest stable keyset page, expose older-page state,
//                    and replace idle's second full read with a latest-ID probe.
// [Sync] 2026-09-02: map final-only assistant rows and fetch canonical process
//                    detail by owned thread/message identity on explicit expansion.
// [Sync] 2026-09-06: bypass browser caches for exact process reads because fresh
//                    MCP descriptor bindings can add a safe App projection.
// [Sync] 2026-09-27: omit server task-result continuation inputs from visible Chat history.

import { isToolUIPart, type DynamicToolUIPart, type UIMessage } from 'ai';

import { API_BASE } from '../../lib/apiBase';
import { readContextCompactions } from '../../lib/context-compaction';
import { filterStoryWorkspaceControlMessages } from '../../lib/story-workspace-guidance';
import {
  deriveSettledToolCallIdsFromHistory,
  loadChatHistoryThenRuntimeStatus,
  parseChatThreadStatus,
  runtimePendingToolCallIdsFromStatus,
  type ChatThreadStatusResult,
} from './toolConfirmation';

export interface ClaudeThreadRecord {
  id: string;
  title: string | null;
  deck_id?: string | null;
  voice_id?: string | null;
  created_at: string;
  updated_at: string;
}

interface RawClaudeThreadMessage {
  id: string;
  role: string;
  parts: UIMessage['parts'];
  metadata?: Record<string, unknown>;
  projection_version?: unknown;
  process_available?: unknown;
  created_at: string;
}

export type ClaudeThreadDispatchStatus = 'dispatching' | 'dispatched' | 'failed';

export interface ClaudeThreadHistorySnapshot {
  thread?: ClaudeThreadRecord;
  messages: UIMessage[];
  dispatchStatusByMessageId: Readonly<Record<string, ClaudeThreadDispatchStatus>>;
  nextCursor: string | null;
  hasMore: boolean;
  latestMessageId: string | null;
  unchanged: boolean;
}

export interface ClaudeThreadHydrationSnapshot extends ClaudeThreadHistorySnapshot {
  status: ChatThreadStatusResult | null;
  settledToolCallIds: ReadonlySet<string>;
  runtimePendingToolCallIds: ReadonlySet<string>;
  running: boolean;
}

export type ClaudeThreadHydrationUnknownStage = 'messages' | 'message-process' | 'status';
export const CHAT_MESSAGE_PAGE_SIZE = 20;

export interface FetchClaudeThreadMessagesOptions {
  cursor?: string;
  knownLatestMessageId?: string;
  full?: boolean;
  signal?: AbortSignal;
}

/** A failed/non-authoritative REST sample is not an empty thread or an idle
 * runtime. Callers must retain their last-good state and retry. */
export class ClaudeThreadHydrationUnknownError extends Error {
  readonly stage: ClaudeThreadHydrationUnknownStage;
  readonly httpStatus: number | null;

  constructor(
    stage: ClaudeThreadHydrationUnknownStage,
    message: string,
    options: { readonly httpStatus?: number | null; readonly cause?: unknown } = {},
  ) {
    super(message, options.cause === undefined ? undefined : { cause: options.cause });
    this.name = 'ClaudeThreadHydrationUnknownError';
    this.stage = stage;
    this.httpStatus = options.httpStatus ?? null;
  }
}

/** Retry forever while a surface is mounted, but cap the delay so an outage
 * cannot create a hot loop or an ever-growing timeout. */
export function claudeThreadHydrationRetryDelayMs(attempt: number): number {
  return Math.min(4_000, 250 * (2 ** Math.min(Math.max(0, attempt), 4)));
}

/** ChatMessageList-visible parts. Unknown/data/control parts do not earn a row. */
export function claudeThreadPartIsVisible(part: unknown): boolean {
  if (!part || typeof part !== 'object' || Array.isArray(part)) return false;
  const value = part as Record<string, unknown>;
  if (value.type === 'text' || value.type === 'reasoning') {
    return typeof value.text === 'string' && value.text.trim().length > 0;
  }
  if (value.type === 'file') return true;
  try {
    return isToolUIPart(part as UIMessage['parts'][number]);
  } catch {
    return false;
  }
}

/** Preserve ordinary user input while hiding the exact server continuation protocol row. */
export function filterClaudeThreadVisibleMessages<T extends UIMessage>(
  messages: readonly T[],
): T[] {
  return filterStoryWorkspaceControlMessages(messages).filter(
    (message) => !(message.role === 'user'
      && message.metadata
      && typeof message.metadata === 'object'
      && !Array.isArray(message.metadata)
      && (message.metadata as Record<string, unknown>).kind === 'task-session-result')
      && ((message.parts ?? []).some(claudeThreadPartIsVisible)
        || (message.role === 'assistant' && readContextCompactions(message.metadata).length > 0)),
  );
}

function rawClaudeThreadMessageToUIMessage(
  message: RawClaudeThreadMessage,
): UIMessage {
  const metadata = message.metadata && typeof message.metadata === 'object'
    ? { ...message.metadata }
    : {};
  if (message.projection_version === 1
    && typeof message.process_available === 'boolean') {
    metadata.historyProjectionVersion = 1;
    metadata.historyProcessAvailable = message.process_available;
  }
  return {
    id: message.id,
    role: message.role as UIMessage['role'],
    parts: Array.isArray(message.parts) ? message.parts.flatMap((part): UIMessage['parts'] => {
      if (metadata.turnStatus !== 'waiting' || (part as {type:string}).type !== 'tool-invocation') return [part];
      const saved=part as unknown as {toolCallId?:string;toolName?:string;input?:unknown;toolMetadata?:DynamicToolUIPart['toolMetadata']};
      if(!saved.toolCallId||!saved.toolName)return [];
      return [{type:'dynamic-tool',toolName:saved.toolName,toolCallId:saved.toolCallId,
        state:'input-available',input:saved.input,...(saved.toolMetadata?{toolMetadata:saved.toolMetadata}:{})}];
    }) : [],
    metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
  };
}

export async function fetchClaudeThreadStatus(
  threadId: string,
  transport: typeof fetch = fetch,
): Promise<ChatThreadStatusResult> {
  try {
    const response = await transport(
      `${API_BASE}/api/claude-agent/threads/${encodeURIComponent(threadId)}/status`,
      { headers: { ...browserRequestHeaders() } },
    );
    if (!response.ok) {
      throw new ClaudeThreadHydrationUnknownError(
        'status',
        `Claude thread status is not authoritative (${response.status}).`,
        { httpStatus: response.status },
      );
    }
    const status = parseChatThreadStatus(await response.json());
    if (status === null) {
      throw new ClaudeThreadHydrationUnknownError(
        'status',
        'Claude thread status payload is malformed.',
      );
    }
    return status;
  } catch (reason) {
    if (reason instanceof ClaudeThreadHydrationUnknownError) throw reason;
    throw new ClaudeThreadHydrationUnknownError(
      'status',
      'Claude thread status could not be read.',
      { cause: reason },
    );
  }
}

export async function fetchClaudeThreadMessages(
  threadId: string,
  options: FetchClaudeThreadMessagesOptions = {},
  transport: typeof fetch = fetch,
): Promise<ClaudeThreadHistorySnapshot> {
  try {
    const params = new URLSearchParams();
    if (!options.full) params.set('limit', String(CHAT_MESSAGE_PAGE_SIZE));
    if (options.cursor) params.set('cursor', options.cursor);
    if (options.knownLatestMessageId) {
      params.set('known_latest_message_id', options.knownLatestMessageId);
    }
    const query = params.size > 0 ? `?${params.toString()}` : '';
    const response = await transport(
      `${API_BASE}/api/claude-agent/threads/${encodeURIComponent(threadId)}/messages${query}`,
      {
        headers: { ...browserRequestHeaders() },
        signal: options.signal,
      },
    );
    if (!response.ok) {
      throw new ClaudeThreadHydrationUnknownError(
        'messages',
        `Claude thread history is not authoritative (${response.status}).`,
        { httpStatus: response.status },
      );
    }
    const payload = await response.json() as {
      thread?: ClaudeThreadRecord;
      messages?: RawClaudeThreadMessage[];
      next_cursor?: unknown;
      has_more?: unknown;
      latest_message_id?: unknown;
      unchanged?: unknown;
    };
    if (!payload || typeof payload !== 'object' || !Array.isArray(payload.messages)) {
      throw new ClaudeThreadHydrationUnknownError(
        'messages',
        'Claude thread history payload is malformed.',
      );
    }
    const rawMessages = payload.messages;
    const dispatchStatusByMessageId: Record<string, ClaudeThreadDispatchStatus> = {};
    for (const message of rawMessages) {
      const dispatchStatus = message.metadata?.dispatch_status;
      if (dispatchStatus === 'dispatching'
        || dispatchStatus === 'dispatched'
        || dispatchStatus === 'failed') {
        dispatchStatusByMessageId[message.id] = dispatchStatus;
      }
    }
    const messages = rawMessages.map(rawClaudeThreadMessageToUIMessage);
    // Checkpoints remain readable when a turn never saved a terminal message.
    const terminalTurns = new Set(rawMessages.filter(message=>message.role==='assistant'
      && message.metadata?.turnStatus!=='waiting').map(message=>message.metadata?.turnId));
    const visibleMessages = messages.filter((message,index)=>rawMessages[index]?.metadata?.turnStatus!=='waiting'
      || !terminalTurns.has(rawMessages[index]?.metadata?.turnId));
    const paged = !options.full;
    const nextCursor = typeof payload.next_cursor === 'string'
      ? payload.next_cursor
      : null;
    const latestMessageId = typeof payload.latest_message_id === 'string'
      ? payload.latest_message_id
      : null;
    if (paged && (
      typeof payload.has_more !== 'boolean'
      || typeof payload.unchanged !== 'boolean'
      || (payload.has_more && !nextCursor)
    )) {
      throw new ClaudeThreadHydrationUnknownError(
        'messages',
        'Claude thread history page metadata is malformed.',
      );
    }
    return {
      thread: payload.thread,
      messages: filterClaudeThreadVisibleMessages(visibleMessages),
      dispatchStatusByMessageId,
      nextCursor,
      hasMore: paged ? payload.has_more === true : false,
      latestMessageId,
      unchanged: paged ? payload.unchanged === true : false,
    };
  } catch (reason) {
    if (reason instanceof ClaudeThreadHydrationUnknownError) throw reason;
    throw new ClaudeThreadHydrationUnknownError(
      'messages',
      'Claude thread history could not be read.',
      { cause: reason },
    );
  }
}

export async function fetchClaudeThreadMessageProcess(
  threadId: string,
  messageId: string,
  signal?: AbortSignal,
  transport: typeof fetch = fetch,
): Promise<UIMessage> {
  try {
    const response = await transport(
      `${API_BASE}/api/claude-agent/threads/${encodeURIComponent(threadId)}`
      + `/messages/${encodeURIComponent(messageId)}/process`,
      {
        cache: 'no-store',
        headers: { ...browserRequestHeaders() },
        signal,
      },
    );
    if (!response.ok) {
      throw new ClaudeThreadHydrationUnknownError(
        'message-process',
        `Claude message process is not authoritative (${response.status}).`,
        { httpStatus: response.status },
      );
    }
    const payload = await response.json() as RawClaudeThreadMessage;
    if (!payload
      || typeof payload !== 'object'
      || payload.id !== messageId
      || payload.role !== 'assistant'
      || !Array.isArray(payload.parts)) {
      throw new ClaudeThreadHydrationUnknownError(
        'message-process',
        'Claude message process payload is malformed.',
      );
    }
    return rawClaudeThreadMessageToUIMessage(payload);
  } catch (reason) {
    if (reason instanceof ClaudeThreadHydrationUnknownError) throw reason;
    throw new ClaudeThreadHydrationUnknownError(
      'message-process',
      'Claude message process could not be read.',
      { cause: reason },
    );
  }
}

/** Whole-thread export is explicitly user-triggered and keeps the legacy full contract. */
export function fetchFullClaudeThreadMessages(
  threadId: string,
  signal?: AbortSignal,
  transport: typeof fetch = fetch,
): Promise<ClaudeThreadHistorySnapshot> {
  return fetchClaudeThreadMessages(threadId, { full: true, signal }, transport);
}

/** A specific persisted internal command can prove settlement even when its
 * Agent turn completed before this surface mounted. Arbitrary idle cannot. */
export function claudeThreadExpectedDispatchIsTerminal(
  snapshot: ClaudeThreadHydrationSnapshot,
  expectedMessageId: string | null | undefined,
): boolean {
  if (!expectedMessageId || snapshot.status === null || snapshot.status.running) {
    return false;
  }
  const dispatchStatus = snapshot.dispatchStatusByMessageId[expectedMessageId];
  return dispatchStatus === 'dispatched' || dispatchStatus === 'failed';
}

/**
 * Load persistence before sampling the in-memory runtime. If idle is observed,
 * loadChatHistoryThenRuntimeStatus performs a stabilizing latest-ID probe.
 */
export async function hydrateClaudeThreadSession(
  threadId: string,
  transport: typeof fetch = fetch,
  options: {previousHistory?:ClaudeThreadHistorySnapshot;onHistory?:(history:ClaudeThreadHistorySnapshot)=>void} = {},
): Promise<ClaudeThreadHydrationSnapshot> {
  const { history, status } = await loadChatHistoryThenRuntimeStatus(
    async () => {
      const previous=options.previousHistory;
      const next=await fetchClaudeThreadMessages(threadId, {
        ...(previous?.latestMessageId?{knownLatestMessageId:previous.latestMessageId}:{}),
      }, transport);
      if(next.thread && next.thread.id!==threadId)throw new ClaudeThreadHydrationUnknownError('messages','Thread history identity mismatch.');
      if(next.unchanged && (!previous || next.latestMessageId!==previous.latestMessageId))throw new ClaudeThreadHydrationUnknownError('messages','Thread history revision mismatch.');
      const history=next.unchanged && previous?{...previous,thread:next.thread??previous.thread}:next;
      options.onHistory?.(history);
      return history;
    },
    () => fetchClaudeThreadStatus(threadId, transport),
    async (current) => {
      if (!current.latestMessageId) return fetchClaudeThreadMessages(threadId, {}, transport);
      const stabilized = await fetchClaudeThreadMessages(threadId, {
        knownLatestMessageId: current.latestMessageId,
      }, transport);
      return stabilized.unchanged ? current : stabilized;
    },
  );
  if(history.thread && history.thread.id!==threadId)throw new ClaudeThreadHydrationUnknownError('messages','Thread history identity mismatch.');
  return {
    ...history,
    status,
    settledToolCallIds: deriveSettledToolCallIdsFromHistory(history.messages, status),
    runtimePendingToolCallIds: runtimePendingToolCallIdsFromStatus(status),
    running: status?.running === true,
  };
}
