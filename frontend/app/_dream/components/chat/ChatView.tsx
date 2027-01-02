// [Sync] 2027-01-02: Exclude the open Writing note from Dream conversations opened through Chat history.
// [Sync] 2027-01-01: 首发前复核卡片和 Agent，按当前类型进入剧本工作台，保留失效选择的草稿。
// [Sync] 2026-12-20: Only the requested Writing thread receives the note preparation callback.
// [Sync] 2026-12-19: Keep loaded history pages across deletion and discard pre-delete refreshes.
// [Sync] 2026-12-18: scope delayed history deletions and keep landing drafts until queue handoff or Dream acceptance.
// [Sync] 2026-12-18: align the landing composer and tab panels, keep short columns scrollable and restore keyboard history actions.
// [Sync] 2026-12-18: restore explicit sidebar close focus and bound history search to the visible viewport.
// [Sync] 2026-11-13: bind draft tool selection to the newly created Thread before its first queued send.
// [Sync] 2026-11-13: pass isVisible to landing and existing-Thread composers for menu dismissal and model rereads.
// [Sync] 2026-11-13: supply original current/legacy Agent projection and selection to the combined Agent/tools composer trigger.
// [Sync] 2026-11-12: expose explicit AI conversation link publication beside the original image option.
// [Sync] 2026-11-09: mount the existing composer during history reconciliation and preserve its draft through loading and retry.
// [Sync] 2026-11-03: retain saved-prose previews across Thread selection and keep runtime controls behind fresh reconciliation.
// [Sync] 2026-11-02: adopt display-only Kastention naming; existing behavior and technical identities remain.
// [Sync] 2026-10-28: hydrate the Agent selector with one shared Deck/Agent catalog request.
// [Sync] 2026-11-19: enable Thread activity and plugin metadata after history and runtime restoration.
// [Sync] 2026-10-07: share scheduled-task detail navigation with activity and refresh relations after a settled turn.
// [Sync] 2026-10-27: extract the unchanged landing action translation model for native reuse; DOM layout and handlers stay intact.
// [Sync] 2026-10-28: share original history date grouping/labels with native; retain the inline Web list and callbacks.
// [Sync] 2026-10-27: RN host hides Dream-only entry points while preserving Chat transport, history and tools.
// [Sync] 2026-10-14: navigate Reflections Analyze preview tags through the existing Analysis route.
// [Sync] 2026-10-07: remove the redundant history title/subtitle block below the existing tab/search toolbar.
// [Sync] 2026-09-27: navigate between source and created task-session Threads from Chat content.
// [Sync] 2026-09-27: open selected queue messages in an independent right-side task Thread.
// [Sync] 2026-09-27: group task sessions, subagents, plans and todos in the existing Plan/Todo activity popover.
// [Sync] 2026-09-28: keep PluginReceiptBadge Environment info unchanged and show activity only when content exists.
// [Input] Consume WorkspaceContext, AIInputDock, ChatPanel, Deck capability type,
//         actor-scoped Dream re-entry/launch hooks, auth token, and AI SDK messages.
//         /api/claude-agent/threads/{id}/status, reconnectStreamNonce to ChatPanel.
// [Output] Render the chat workspace with lazy Chat/Dream dispatch and WorkspaceTabBar (聊天历史/进行中的 Dream)
//          under the composer, history/file sidebars, a single pill quick-action strip, ChatPanel, and the
//          actor-scoped active Dream list in the former visible Resource Connector position.
//          When /status reports running, bump reconnectStreamNonce so ChatPanel attaches SSE stream.
// [Pos] chat-workspace view node in frontend/app/_dream/components/chat
// [Sync] 2026-09-05: consume Dream re-entry view-model policy from the non-framework app/_dream/views tree.
// [Sync] 2026-05-25: stop passing a Settings navigation callback to VerticalNav after removing the left-nav Settings button.
// [Sync] 2026-05-25: remove customer-context props from ChatView and ChatPanel composition.
// [Sync] 2026-05-26: mark conversations started when loaded history contains messages.
// [Sync] 2026-05-29: accept editorState prop and forward to ChatPanel for editor_state request injection.
// [Sync] 2026-08-14: route Dream Deck sends through the existing launch hook, then open the
//                    server-created canonical Dream workbench and show active outcomes.
// [Sync] 2026-05-29: add onEditorWriteConfirmed prop; forward to ChatPanel so Writing view reloads after agent writes.
// [Sync] 2026-05-29: keep the original full-height workspace shell so VerticalNav stays flush-left.
// [Sync] 2026-05-29: make status bar and collapsible sidebar-panel chrome theme-adaptive.
// [Sync] 2026-05-29: move thread list into VerticalNav expanded sidebar; remove separate thread sidebar and flyout; remove header bar; float share+more buttons.
// [Sync] 2026-05-30: accept activeVoice prop to display deck/voice badge in top-right and forward system prompt to ChatPanel.
// [Sync] 2026-06-01: stop creating a thread on first Chat view mount; create lazily on first send or quick action.
// [Sync] 2026-06-01: add delete button to thread list items; hover shows × button; calls DELETE /api/claude-agent/threads/{id}; clears workspace when active thread is deleted.
// [Sync] 2026-06-09: SSE reconnect — fetch /status on thread switch; trigger stream reconnect via reconnectStreamNonce.
// [Sync] 2026-06-09: stable onReconnectComplete callback so editorState re-renders do not abort SSE stream.
// [Sync] 2026-06-12: use centralized API_BASE for cross-origin thread APIs.
// [Sync] 2026-06-14: forward editor write toolCallId for event-driven Writing view reload de-duplication.
// [Sync] 2026-08-13: forward the Editor Session persistence barrier so Chat
//                    cannot expose an unpersisted snapshot to the Agent.
// [Sync] 2026-06-22: hide the workspace file sidebar entry when Settings
//                    Workspace Mode is disabled.
// [Sync] 2026-09-04: gate fresh-chat common/Deck slash suggestions with Workspace Mode.
// [Sync] 2026-06-27: add Chat history search over thread titles and persisted
//                    conversation text via backend retriever params.
// [Sync] 2026-06-28: move history search from sidebar input to centered search
//                    dialog opened by the history header search button.
// [Sync] 2026-06-28: reload default history whenever the history sidebar opens
//                    so initial panel render is never empty because search is
//                    now decoupled into a dialog.
// [Sync] 2026-06-28: remove the New Chat row from the history search dialog;
//                    top-level Chat chrome already owns new thread creation.
// [Sync] 2026-07-07: add the history/connector landing tabs under the AI composer and temporarily embed the connector workbench below the chat entry point.
// [Sync] 2026-07-07: keep the landing connector workbench inside the viewport by tightening the Chat shell flex/min-height chain.
// [Sync] 2026-07-07: remove the duplicate landing tab pill row once the app navigation owns history/connector switching.
// [Sync] 2026-07-08: replace the Chat-embedded connector workbench with a lightweight landing panel; Settings now owns full connector management.
// [Sync] 2026-07-08: replace text-only "加载历史中..." states with skeleton-screen placeholders,
//                    aligning with 《链接器概念的交互设计稿》 Chat 入口页骨架屏。
// [Sync] 2026-07-08: add a fully visible `聊天历史`/`资源连接器` pill switcher (WorkspaceTabBar) below
//                    the composer.
// [Sync] 2026-07-08: route connector-card / CTA selection to Settings resource-link management instead
//                    of opening an in-Chat config page, matching the latest connector interaction draft.
// [Sync] 2026-07-08: align the landing tab content width with the Chat composer/tab bar and remove
//                    redundant history-panel outer chrome.
// [Sync] 2026-07-09: lift history search and connector filter/sort controls into the same control
//                    row as WorkspaceTabBar instead of rendering them inside tab content panels.
// [Sync] 2026-07-09: refresh the default history list every time the user switches back to
//                    `聊天历史` or lands on the Chat history panel, so empty-state rendering never
//                    relies on stale thread data.
// [Sync] 2026-07-09: make the top-level 新建 action return to the default landing state without
//                    pre-creating an empty backend thread.
// [Sync] 2026-07-09: soften WorkspaceTabBar tab outlines so active state uses quiet surface
//                    contrast instead of a heavy focus-colored border.
// [Sync] 2026-07-09: page default history lists via scroll-triggered limit/offset
//                    fetches instead of loading every thread up front.
// [Sync] 2026-07-20: mount the claude-plan PlanPanel beside the top-right floating
//                    control bar and hydrate the plan store alongside the thread
//                    status check so refresh/reconnect restores the panel (§5.6).
// [Sync] 2026-07-20: 交互方案变更 — 移除独立挂载的常驻计划面板，改为在浮动控制栏内
//                    「新建对话」按钮旁渲染 PlanButton（有计划时才出现，点击弹层展示）。
// [Sync] 2026-07-20: claude-todo §5.6 — 与 hydrateThreadPlan 并行水合 useThreadTodos
//                    store，刷新/重连后恢复 PlanButton 弹层「待办」分区。
// [Sync] 2026-07-20: i18n — route all chat UI copy (quick actions, history sidebar,
//                    search dialog, WorkspaceTabBar, aria labels) through the chat
//                    namespace in i18n.ts (en + zh); date group/label helpers now take
//                    t() and format via getDateLocale(i18n.language).
// [Sync] 2026-08-03: share button now opens ChatShareDialog (复制链接 placeholder +
//                    导出图片 long-image export via chat-export-registry + exportThreadImage).
// [Sync] 2026-08-23: pass the localized unavailable-Workspace-image fallback into the authenticated export renderer.
// [Sync] 2026-08-04: add thread subagent summary/right sidebar; Agent/Task chat buttons focus the matching task row.
// [Sync] 2026-08-11: keep a lazy-created thread's first ChatPanel mounted while
//                    it streams, and make ChatView own queued-turn consumption
//                    so remounts cannot duplicate the /api/claude-agent request.
// [Sync] 2026-08-14: dispatch server-resolved Dream Decks through the existing launch hook,
//                    replace only the connector peer-tab/panel with actor-scoped active Dreams,
//                    and restore stable deckId route intent after refresh.
// [Sync] 2026-08-14: make each Active Dream card a canonical whole-card run.href link.
// [Sync] 2026-08-14: show Dream's initial/in-progress rows in an adaptive horizontal scroller.
// [Sync] 2026-08-15: historical threads hide the immutable composer selector;
//                    Deck/Agent context remains visible in the top bar.
// [Sync] 2026-08-17: share typed Chat history create/list/delete transport with
//                    Deck related-conversation management.
// [Sync] 2026-08-17: apply Deck preview example handoffs to the fresh Chat composer as unsent drafts.
// [Sync] 2026-08-17: allow an active Thread to select the next-turn Agent within its bound Deck.
// [Sync] 2026-09-02: hydrate only the newest message page and reserve full-history
//                    transport for an explicit whole-thread export.
// [Sync] 2026-09-29: own scheduled-task marker details as a mutually exclusive right sidebar and accept Calendar task drafts.
// [Sync] 2026-10-07: reuse the history sidebar for the priority activity bell, independent read recovery and original navigation/delete behavior.
import { BRAND_NAME } from '../../constants/brand';
import { Component, useMemo, useState, useEffect, useId, useLayoutEffect, useCallback, useRef, type ReactNode, type UIEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {buildDefaultLandingQuickActions} from './chatLandingActions';
import {formatThreadDateLabel, groupChatThreadsByDate} from './chatHistoryPresentation';
import '../../styles/markdown.css';
import './ChatView.css';
import { WorkspaceProvider, useWorkspaceSession } from '../../contexts/WorkspaceContext';
import FileSidebar from '../dashboard/FileSidebar';
import AIInputDock from './AIInputDock';
import {rememberThreadTools} from '../../hooks/useChatToolSelection';
import ChatPanel, { type ChatPanelHistoryPage, type ChatPanelRecoverySnapshot } from './ChatPanel';
import ChatMessageList from './ChatMessageList';
import {createThreadHistoryPreview,threadHistoryPreviewMessages} from './threadHistoryPreview';
import {getBrowserCsrfToken} from '../../lib/browserSession';
import {
  type Attachment,
  type UploadedFile,
  toAttachment,
} from './AIInputDock.helpers';
import type { UIMessage } from 'ai';
import ChatShellError, { type ChatLandingTab } from './ChatShellError';
import PlanButton from './PlanPanel';
import { SubagentSidebar } from './SubagentPanel';
import TaskSessionSidebar from './TaskSessionSidebar';
import ScheduledTaskDetailSidebar from './ScheduledTaskDetailSidebar';
import ActivitySidebar from './ActivitySidebar';
import { useActivitySidebarData } from './useActivitySidebarData';
import {isReactNativeHost} from '../../platform/mobileHost';
import { buildActivityRows, DEFAULT_ACTIVITY_FILTERS, type ActivityFilters, type ActivityRow } from './activitySidebarModel';
import { useMobile } from '../../utils/mobileDetect';
import { moveTabFocus } from '../../utils/tabKeyboard';
import type { ScheduledTaskMarkerSnapshot } from './scheduledTaskMarkerModel';
import { hydrateThreadPlan } from '../../hooks/useThreadPlan';
import { hydrateThreadTodos } from '../../hooks/useThreadTodos';
import QuickActionStrip, { type QuickActionStripItem } from './QuickActionStrip';
import ChatShareDialog from './ChatShareDialog';
import ShareLinkOption from '../sharing/ShareLinkOption';
import {publishChatShare} from '../../api/externalShareApi';
import { renderThreadImage, downloadThreadImage, releaseThreadImage, toExportChatMessage, buildExportPendingConfirmation, type ExportChatMessage, type RenderedThreadImage } from './exportThreadImage';
import { getChatExportSnapshot } from '../../lib/chat-export-registry';
import { IconBell, IconClock, IconFolder, IconMessageCircle, IconMoreHorizontal, IconPlus, IconSearch, IconShare, IconSparkles, IconX } from './Icons';
import { SkeletonList } from './Skeleton';
import type { ActiveChatVoice, ChatToolDescriptor, ToolChoice } from '../../lib/chat-schema';
import { COLORS, iconMap } from '../deckVisuals';
import { listDecksWithVoices, type Deck } from '../../api/voiceApi';

import PluginReceiptBadge from './PluginReceiptBadge';
import {
  claudeThreadHydrationRetryDelayMs,
  fetchFullClaudeThreadMessages,
  hydrateClaudeThreadSession,
  type ClaudeThreadRecord,
} from './threadSessionHydration';
import { chatReconnectNonceForHydratedThread } from './chatRuntimeState';
import { mergeCompleteHistoryWithLive } from './chatHistoryWindow';
import {
  storyWorkspaceDreamRunPath,
  useStoryWorkspaceDreamLaunch,
} from '../../hooks/story-workspace/useStoryWorkspaceDreamLaunch';
import { useStoryWorkspaceDreamRuns } from '../../hooks/story-workspace/useStoryWorkspaceDreamRuns';
import {
  storyWorkspaceDreamReentryLifecycleCopy,
  storyWorkspaceDreamReentryOutcomeCopy,
} from '../../views/story-workspace/dreamReentryViewModel';
import {
  readStoryWorkspaceAgentParam,
  readStoryWorkspaceDeckParam,
  storyWorkspaceAnalysisSectionPath,
} from '../../router/storyWorkspacePath';
import {
  createChatThread,
  deleteChatThread,
  listChatThreads,
  type ChatHistoryThread,
} from '../../api/chatHistoryApi';

interface ChatThread extends ClaudeThreadRecord, ChatHistoryThread {}

interface ChatViewProps {
  isVisible?: boolean;
  threadId?: string;
  /** When set, the view switches to this thread (used for external navigation from Deck / editor widgets). */
  requestedThreadId?: string;
  /** Bump-only companion so reopening the same external thread refreshes status and reconnects SSE. */
  requestedThreadNonce?: number;
  /** When set (with requestedDeckNonce), preselect this Deck in the input dock and land on a fresh conversation (Deck editor "Chat →"). */
  requestedDeckId?: string;
  /** Agent selected under requestedDeckId. */
  requestedAgentId?: string;
  /** Optional user-visible example copied into the new Chat composer without sending. */
  requestedDeckInput?: string;
  /** Bump-only companion of requestedDeckId so repeated requests for the same Deck still re-apply. */
  requestedDeckNonce?: number;
  /** Generic unsent draft requested by another first-party surface, such as Calendar task creation. */
  requestedInput?: string;
  /** Bump-only companion so the same draft can be requested again. */
  requestedInputNonce?: number;
  onNewChat?: () => void;
  quickActions?: QuickActionStripItem[];
  /** Current EditorState snapshot passed down to ChatPanel for agent editor_state injection. */
  editorState?: Record<string, unknown> | null;
  ensureEditorSessionPersisted?: () => Promise<void>;
  prepareWritingContext?: () => Promise<Record<string, unknown>>;
  /** Called when an editor write tool is confirmed so the Writing view can reload. */
  onEditorWriteConfirmed?: (toolCallId: string) => void;
  /** Active deck / voice info — displayed in the top-right badge and forwarded to the backend as voice context. */
  activeVoice?: ActiveChatVoice;
  /** Mobile layout hint for shell fallback/layout. */
  isMobile?: boolean;
  /** Controls the default landing tab when no thread is open. */
  landingTab?: ChatLandingTab;
}

type ChatViewContentProps = Omit<ChatViewProps, 'landingTab' | 'isMobile'> & {
  landingTab: ChatLandingTab;
  onLandingTabChange: (tab: ChatLandingTab) => void;
};

interface ChatShellBoundaryProps {
  children: ReactNode;
  fallback: (error: Error) => ReactNode;
}

interface ChatShellBoundaryState {
  error: Error | null;
}

class ChatShellBoundary extends Component<ChatShellBoundaryProps, ChatShellBoundaryState> {
  constructor(props: ChatShellBoundaryProps) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): ChatShellBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error('Chat shell render error:', error);
  }

  render() {
    const { children, fallback } = this.props;
    const { error } = this.state;

    if (error) {
      return fallback(error);
    }

    return children;
  }
}

const THREAD_SEARCH_DEBOUNCE_MS = 180;
const THREAD_HISTORY_PAGE_SIZE = 20;
const THREAD_HISTORY_FETCH_LIMIT = THREAD_HISTORY_PAGE_SIZE + 1;

async function fetchThreads(params: Parameters<typeof listChatThreads>[0] = {}, options: { signal?: AbortSignal } = {}): Promise<ChatThread[]> {
  return listChatThreads(params, options);
}

async function deleteThread(threadId: string): Promise<boolean> {
  try {
    await deleteChatThread(threadId);
    return true;
  } catch {
    return false;
  }
}

function ChatViewContent({
  threadId: initialThreadId,
  requestedThreadId,
  requestedThreadNonce,
  requestedDeckId,
  requestedAgentId,
  requestedDeckInput,
  requestedDeckNonce,
  requestedInput,
  requestedInputNonce,
  onNewChat,
  quickActions,
  editorState,
  ensureEditorSessionPersisted,
  prepareWritingContext,
  onEditorWriteConfirmed,
  activeVoice,
  landingTab,
  onLandingTabChange,
  isVisible = true,
}: ChatViewContentProps) {
  const { t, i18n } = useTranslation();
  const isMobile = useMobile();
  const workspaceRef = useRef<HTMLDivElement>(null);
  const tabsId = useId();
  const [compactWorkspace, setCompactWorkspace] = useState(false);
  useLayoutEffect(() => {
    const workspace = workspaceRef.current;
    if (!workspace) return;
    // A 20rem activity column can coexist with a 24rem Chat column.
    const measure = () => {
      const width = workspace.clientWidth;
      if (width) setCompactWorkspace(width < 44 * parseFloat(getComputedStyle(document.documentElement).fontSize));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(workspace);
    return () => observer.disconnect();
  }, []);
  const { workspaceConfigLoaded, workspaceEnabled } = useWorkspaceSession();
  const [fileSidebarOpen, setFileSidebarOpen] = useState(false);
  const [subagentSidebarOpen, setSubagentSidebarOpen] = useState(false);
  const [sideTaskThreadId, setSideTaskThreadId] = useState<string | null>(null);
  const [scheduledTaskDetail, setScheduledTaskDetail] = useState<{
    taskId: string; snapshot: ScheduledTaskMarkerSnapshot | null;
  } | null>(null);
  const [scheduledActivityRevision, setScheduledActivityRevision] = useState(0);
  const refreshScheduledActivity = useCallback(() => setScheduledActivityRevision((value) => value + 1), []);
  useEffect(() => {
    const selected = new URLSearchParams(window.location.search).get('task_thread');
    if (selected) setSideTaskThreadId(selected);
  }, []);
  const closeSideTask = useCallback(() => {
    setSideTaskThreadId(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('task_thread');
    window.history.replaceState(window.history.state, '', url);
  }, []);
  const [queuedPrompt, setQueuedPrompt] = useState('');
  const [queuedAttachments, setQueuedAttachments] = useState<Attachment[]>([]);
  const [queuedToolChoice, setQueuedToolChoice] = useState<ToolChoice>('auto');
  const [queuedTools,setQueuedTools]=useState<readonly ChatToolDescriptor[]>([]);
  const [queuedPromptNonce, setQueuedPromptNonce] = useState(0);
  // ChatView owns the queued-send claim across keyed Thread panel lifecycles.
  // A child-local ref resets on remount and cannot provide request-level de-duplication.
  const lastClaimedQueuedPromptNonceRef = useRef(0);
  const [hasConversationStarted, setHasConversationStarted] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(initialThreadId ?? null);
  const [threadReloadNonce, setThreadReloadNonce] = useState(0);
  // A thread created by this view is known to have no history yet. Skipping its
  // first hydration keeps the ChatPanel (and its live fetch reader) mounted.
  const freshQueuedThreadIdRef = useRef<string | null>(null);
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [threadSidebarOpen, setThreadSidebarOpen] = useState(false);
  const activity = useActivitySidebarData(threadSidebarOpen);
  const { removeChat: removeActivityChat } = activity;
  const [activityFilters, setActivityFilters] = useState<ActivityFilters>(() => ({ ...DEFAULT_ACTIVITY_FILTERS }));
  const moreTriggerRef = useRef<HTMLButtonElement>(null);
  const taskOriginRef = useRef<HTMLElement | null>(null);
  const activityBellRef = useRef<HTMLButtonElement>(null);
  const [threadHistoryError, setThreadHistoryError] = useState(false);
  const [threadHistoryMoreError, setThreadHistoryMoreError] = useState(false);
  const threadHistoryOffsetRef = useRef(0);
  const threadHistoryConsumedIdsRef = useRef(new Set<string>());
  const deletedThreadIdsRef = useRef(new Set<string>());
  const threadHistoryControllerRef = useRef<AbortController | null>(null);
  const threadHistoryActivityOwnedRef = useRef(false);
  const activityOpenRef = useRef(threadSidebarOpen);
  activityOpenRef.current = threadSidebarOpen;
  const [isLoadingThreads, setIsLoadingThreads] = useState(false);
  const [isLoadingMoreThreads, setIsLoadingMoreThreads] = useState(false);
  const [hasMoreThreads, setHasMoreThreads] = useState(false);
  const [isCreatingThread, setIsCreatingThread] = useState(false);
  const [threadMessages, setThreadMessages] = useState<UIMessage[] | null>(null);
  const [initialSettledToolCallIds, setInitialSettledToolCallIds] = useState<ReadonlySet<string>>(
    () => new Set<string>(),
  );
  const [initialRuntimePendingToolCallIds, setInitialRuntimePendingToolCallIds] = useState<ReadonlySet<string>>(
    () => new Set<string>(),
  );
  const [initialRuntimeRunning, setInitialRuntimeRunning] = useState(false);
  const [initialToolConfirmationKnown, setInitialToolConfirmationKnown] = useState(false);
  const [initialHistoryPage, setInitialHistoryPage] = useState<ChatPanelHistoryPage>({
    nextCursor: null,
    hasMore: false,
    latestMessageId: null,
  });
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [messageHydrationError, setMessageHydrationError] = useState(false);
  const [historyPreview] = useState(createThreadHistoryPreview);
  const [previewMessages, setPreviewMessages] = useState<UIMessage[]>([]);
  const [catalogRefresh, setCatalogRefresh] = useState(0);
  const wasVisible = useRef(isVisible);
  const launchingRef = useRef(false);
  const [acceptedDreamFallback, setAcceptedDreamFallback] = useState<{threadId: string; href: string} | null>(null);
  const [draftInputError, setDraftInputError] = useState<string | null>(null);
  const [availableDecks, setAvailableDecks] = useState<Deck[]>([]);
  const [selectedDeckId, setSelectedDeckId] = useState<string | undefined>();
  const [selectedAgentId, setSelectedAgentId] = useState<string | undefined>();
  const [isLoadingDecks, setIsLoadingDecks] = useState(true);
  const [deckLoadError, setDeckLoadError] = useState<string | null>(null);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [shareLinkBusy, setShareLinkBusy] = useState(false);
  const [shareExporting, setShareExporting] = useState(false);
  const [shareExportFailed, setShareExportFailed] = useState(false);
  const [sharePreview, setSharePreview] = useState<RenderedThreadImage | null>(null);
  const [shareProgress, setShareProgress] = useState<{ done: number; total: number } | null>(null);
  const [shareDownloading, setShareDownloading] = useState(false);
  const [threadSearchOpen, setThreadSearchOpen] = useState(false);
  const [threadSearchQuery, setThreadSearchQuery] = useState('');
  const [threadSearchResults, setThreadSearchResults] = useState<ChatThread[]>([]);
  const threadFetchRequestSeqRef = useRef(0);
  const threadLoadMoreInFlightRef = useRef(false);
  const threadSearchRequestSeqRef = useRef(0);
  const threadSearchInputRef = useRef<HTMLInputElement | null>(null);
  const threadSearchDialogRef = useRef<HTMLElement | null>(null);
  const [threadSearchError, setThreadSearchError] = useState(false);
  const [isSearchingThreads, setIsSearchingThreads] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [deleteFailedId, setDeleteFailedId] = useState<string | null>(null);
  const pendingDeletionRef = useRef<{scope: string | null} | null>(null);
  const [deletingThreadId, setDeletingThreadId] = useState<string | null>(null);
  // Bump to signal ChatPanel to attach GET /threads/{id}/stream when backend is still running.
  const [reconnectStreamNonce, setReconnectStreamNonce] = useState(0);
  const dreamLaunch = useStoryWorkspaceDreamLaunch();

  useEffect(() => {
    setInitialToolConfirmationKnown(false);
    setAcceptedDreamFallback(current => current?.threadId === activeThreadId ? current : null);
  }, [activeThreadId]);
  const dreamRuns = useStoryWorkspaceDreamRuns(!isReactNativeHost());
  const dreamReentryRuns = useMemo(
    () => dreamRuns.data?.runs ?? [],
    [dreamRuns.data?.runs],
  );
  const openDreamRun = useCallback((href: string) => {
    setThreadSidebarOpen(false);
    window.history.pushState({ inkDreamView: 'story-workspace' }, '', href);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, []);
  const closeActivity = useCallback(() => {
    setThreadSidebarOpen(false);
    window.requestAnimationFrame(() => activityBellRef.current?.focus());
  }, []);
  const toggleActivity = useCallback(() => {
    if (threadSidebarOpen) { closeActivity(); return; }
    setFileSidebarOpen(false);
    setSubagentSidebarOpen(false);
    setScheduledTaskDetail(null);
    closeSideTask();
    setMoreMenuOpen(false);
    setThreadSidebarOpen(true);
  }, [closeActivity, closeSideTask, threadSidebarOpen]);
  const closeTaskDetail = useCallback(() => {
    setScheduledTaskDetail(null);
    const target = taskOriginRef.current;
    taskOriginRef.current = null;
    window.requestAnimationFrame(() => {
      if (target?.isConnected && target.getClientRects().length && !target.closest('[inert]')) target.focus({preventScroll: true});
      else activityBellRef.current?.focus({preventScroll: true});
    });
  }, []);
  const openActivityTask = useCallback((row: ActivityRow) => {
    taskOriginRef.current = activityBellRef.current;
    setThreadSidebarOpen(false);
    setFileSidebarOpen(false);
    setSubagentSidebarOpen(false);
    closeSideTask();
    setScheduledTaskDetail({ taskId: row.id, snapshot: row.snapshot ?? null });
  }, [closeSideTask]);
  const openScheduledTask = useCallback((task: ScheduledTaskMarkerSnapshot) => {
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const panel = trigger?.closest('[role="dialog"][id]');
    // The marker in the activity popover becomes hidden when its detail opens.
    taskOriginRef.current = panel
      ? panel.parentElement?.querySelector<HTMLButtonElement>('button[aria-controls="' + CSS.escape(panel.id) + '"]') ?? null
      : trigger?.closest<HTMLButtonElement>('.scheduled-task-marker') ?? null;
    setThreadSidebarOpen(false);
    closeSideTask();
    setFileSidebarOpen(false);
    setSubagentSidebarOpen(false);
    setScheduledTaskDetail({ taskId: task.id, snapshot: task });
  }, [closeSideTask]);
  const selectedDeck = useMemo(
    () => availableDecks.find((deck) => deck.id === selectedDeckId),
    [availableDecks, selectedDeckId],
  );

  useEffect(() => {
    let cancelled = false;
    setIsLoadingDecks(true);
    setDeckLoadError(null);
    void listDecksWithVoices()
      .then((decks) => {
        if (cancelled) return;
        const enabledDecks = decks.filter((deck) => deck.enabled && (!isReactNativeHost() || deck.agent_type !== 'dream'));
        setAvailableDecks(enabledDecks);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setAvailableDecks([]);
        setDeckLoadError(error instanceof Error ? error.message : t('chat.deck.loadFailed'));
      })
      .finally(() => {
        if (!cancelled) setIsLoadingDecks(false);
      });
    return () => {
      cancelled = true;
    };
  }, [t, catalogRefresh]);

  // Apply each handoff once. A catalog refresh must not replace a manual
  // selection, or silently turn an unavailable selection into ordinary Chat.
  const appliedDeckIntent = useRef<string | null>(null);
  useEffect(() => {
    if (!isVisible || isLoadingDecks) return;
    const query = new URLSearchParams(window.location.search);
    const routeDeckId = readStoryWorkspaceDeckParam(query);
    const deckId = routeDeckId ?? (requestedDeckNonce !== undefined ? requestedDeckId : undefined);
    if (!deckId) {
      appliedDeckIntent.current = null;
      return;
    }
    const agentId = routeDeckId ? readStoryWorkspaceAgentParam(query) : requestedAgentId;
    const intent = JSON.stringify([deckId, agentId, requestedDeckNonce]);
    if (appliedDeckIntent.current === intent) return;
    appliedDeckIntent.current = intent;
    const deck = availableDecks.find(candidate => candidate.id === deckId);
    setSelectedDeckId(deckId);
    setSelectedAgentId(agentId ?? deck?.voices?.find(voice => voice.enabled)?.id);
    setDraftInputError(!deck || (agentId && !deck.voices?.some(voice => voice.enabled && voice.id === agentId))
      ? t('chat.deck.routeUnavailable') : null);
  }, [availableDecks, isLoadingDecks, isVisible, requestedAgentId, requestedDeckId, requestedDeckNonce, t]);

  // Load thread list
  const reloadThreads = useCallback(async () => {
    threadHistoryControllerRef.current?.abort();
    const controller = new AbortController();
    threadHistoryControllerRef.current = controller;
    threadHistoryActivityOwnedRef.current = activityOpenRef.current;
    const requestSeq = threadFetchRequestSeqRef.current + 1;
    threadFetchRequestSeqRef.current = requestSeq;
    threadLoadMoreInFlightRef.current = false;
    setIsLoadingThreads(true);
    setIsLoadingMoreThreads(false);
    setThreadHistoryError(false);
    setThreadHistoryMoreError(false);
    try {
      const list = await fetchThreads({ limit: THREAD_HISTORY_FETCH_LIMIT, offset: 0 }, { signal: controller.signal });
      if (requestSeq !== threadFetchRequestSeqRef.current) return;
      const consumed = list.slice(0, THREAD_HISTORY_PAGE_SIZE);
      const retained = consumed.filter((thread) => !deletedThreadIdsRef.current.has(thread.id));
      threadHistoryConsumedIdsRef.current = new Set(retained.map((thread) => thread.id));
      setThreads(retained);
      threadHistoryOffsetRef.current = retained.length;
      setHasMoreThreads(list.length > THREAD_HISTORY_PAGE_SIZE);
    } catch {
      if (requestSeq === threadFetchRequestSeqRef.current) setThreadHistoryError(true);
    } finally {
      if (requestSeq === threadFetchRequestSeqRef.current) {
        setIsLoadingThreads(false);
      }
    }
  }, []);

  const loadMoreThreads = useCallback(async () => {
    if (isLoadingThreads || isLoadingMoreThreads || threadLoadMoreInFlightRef.current || !hasMoreThreads) return;

    const requestSeq = threadFetchRequestSeqRef.current;
    const offset = threadHistoryOffsetRef.current;
    const controller = new AbortController();
    threadHistoryControllerRef.current = controller;
    threadHistoryActivityOwnedRef.current = activityOpenRef.current;
    threadLoadMoreInFlightRef.current = true;
    setIsLoadingMoreThreads(true);
    setThreadHistoryMoreError(false);
    try {
      const list = await fetchThreads({ limit: THREAD_HISTORY_FETCH_LIMIT, offset }, { signal: controller.signal });
      if (requestSeq !== threadFetchRequestSeqRef.current) return;
      const consumed = list.slice(0, THREAD_HISTORY_PAGE_SIZE).filter((thread) => !deletedThreadIdsRef.current.has(thread.id));
      threadHistoryOffsetRef.current += consumed.length;
      for (const thread of consumed) threadHistoryConsumedIdsRef.current.add(thread.id);
      setThreads((prev) => {
        const latestExistingIds = new Set(prev.map((thread) => thread.id));
        const latestNextPage = list
          .slice(0, THREAD_HISTORY_PAGE_SIZE)
          .filter((thread) => !latestExistingIds.has(thread.id) && !deletedThreadIdsRef.current.has(thread.id));
        return latestNextPage.length > 0 ? [...prev, ...latestNextPage] : prev;
      });
      setHasMoreThreads(list.length > THREAD_HISTORY_PAGE_SIZE);
    } catch {
      if (requestSeq === threadFetchRequestSeqRef.current) setThreadHistoryMoreError(true);
    } finally {
      if (requestSeq === threadFetchRequestSeqRef.current) {
        threadLoadMoreInFlightRef.current = false;
        setIsLoadingMoreThreads(false);
      }
    }
  }, [hasMoreThreads, isLoadingMoreThreads, isLoadingThreads]);

  const handleThreadListScroll = useCallback((event: UIEvent<HTMLDivElement>) => {
    if (isLoadingThreads || isLoadingMoreThreads || !hasMoreThreads || threadHistoryMoreError) return;

    const target = event.currentTarget;
    const remaining = target.scrollHeight - target.scrollTop - target.clientHeight;
    if (remaining <= 48) {
      void loadMoreThreads();
    }
  }, [hasMoreThreads, isLoadingMoreThreads, isLoadingThreads, loadMoreThreads, threadHistoryMoreError]);

  const cancelHistoryRead = useCallback(() => {
    threadFetchRequestSeqRef.current += 1;
    threadHistoryControllerRef.current?.abort();
    threadLoadMoreInFlightRef.current = false;
    setIsLoadingThreads(false);
    setIsLoadingMoreThreads(false);
  }, []);

  useEffect(() => {
    if (!threadSidebarOpen || !activity.active) return;
    void reloadThreads();
    return () => {
      if (threadHistoryActivityOwnedRef.current) cancelHistoryRead();
    };
  }, [threadSidebarOpen, activity.active, reloadThreads, cancelHistoryRead]);

  useEffect(() => {
    if (activeThreadId || landingTab !== 'history') return;
    void reloadThreads();
  }, [activeThreadId, landingTab, reloadThreads]);

  useEffect(() => {
    if (!threadSearchOpen) {
      threadSearchRequestSeqRef.current += 1;
      setIsSearchingThreads(false);
      return;
    }
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusTimeout = window.setTimeout(() => {
      threadSearchInputRef.current?.focus();
    }, 0);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        setThreadSearchOpen(false);
      } else if (event.key === 'Tab' && threadSearchDialogRef.current) {
        const items = [...threadSearchDialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]),input,a[href],[tabindex]:not([tabindex="-1"])')].filter((node) => node.getClientRects().length > 0);
        const first = items[0]; const last = items.at(-1);
        if (event.shiftKey && (document.activeElement === first || !threadSearchDialogRef.current.contains(document.activeElement))) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && (document.activeElement === last || !threadSearchDialogRef.current.contains(document.activeElement))) { event.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimeout);
      window.removeEventListener('keydown', handleKeyDown);
      window.requestAnimationFrame(() => { if (previousFocus?.isConnected && !previousFocus.closest('[inert]')) previousFocus.focus(); });
    };
  }, [threadSearchOpen]);

  useEffect(() => {
    if (!threadSearchOpen) return;

    const trimmedQuery = threadSearchQuery.trim();
    if (!trimmedQuery) {
      threadSearchRequestSeqRef.current += 1;
      setThreadSearchResults([]);
      setIsSearchingThreads(false);
      return;
    }

    setIsSearchingThreads(true);
    setThreadSearchError(false);
    const requestSeq = threadSearchRequestSeqRef.current + 1;
    threadSearchRequestSeqRef.current = requestSeq;
    const timeout = window.setTimeout(() => {
      void (async () => {
        try {
          const list = await fetchThreads({ query: trimmedQuery, searchScope: 'all', retrievalMode: 'fuzzy' });
          if (requestSeq !== threadSearchRequestSeqRef.current) return;
          setThreadSearchResults(list.filter(thread => !deletedThreadIdsRef.current.has(thread.id)));
        } catch {
          if (requestSeq === threadSearchRequestSeqRef.current) setThreadSearchError(true);
        } finally {
          if (requestSeq === threadSearchRequestSeqRef.current) setIsSearchingThreads(false);
        }
      })();
    }, THREAD_SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timeout);
  }, [threadSearchOpen, threadSearchQuery]);

  useEffect(() => {
    if (!workspaceEnabled) {
      setFileSidebarOpen(false);
    }
  }, [workspaceEnabled]);

  useEffect(() => {
    setFileSidebarOpen(false);
    setSubagentSidebarOpen(false);
    setScheduledTaskDetail(null);
  }, [activeThreadId]);

  // @@@ External navigation: switch threads, or rehydrate/reconnect when the
  // same thread is explicitly reopened after another surface consumed it.
  useEffect(() => {
    if (!requestedThreadId) return;
    if (requestedThreadId === activeThreadId && requestedThreadNonce === undefined) return;
    setThreadSidebarOpen(false);
    setThreadMessages(null);
    setPreviewMessages(threadHistoryPreviewMessages(historyPreview.read(requestedThreadId)));
    setInitialSettledToolCallIds(new Set<string>());
    setInitialRuntimePendingToolCallIds(new Set<string>());
    setInitialRuntimeRunning(false);
    setInitialHistoryPage({ nextCursor: null, hasMore: false, latestMessageId: null });
    setIsLoadingMessages(true);
    setMessageHydrationError(false);
    if (requestedThreadId === activeThreadId) {
      setThreadReloadNonce((value) => value + 1);
    } else {
      setActiveThreadId(requestedThreadId);
    }
    setHasConversationStarted(true);
    onLandingTabChange('history');
    setQueuedPrompt('');
    setQueuedAttachments([]);
    setQueuedToolChoice('auto');
    setQueuedTools([]);
    void reloadThreads();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestedThreadId, requestedThreadNonce]);

  // @@@ External navigation (Deck editor "Chat →"): preselect the Agent under
  // its Deck and land on a fresh conversation.
  useEffect(() => {
    if (requestedDeckNonce === undefined || !requestedDeckId) return;
    const routeDeckId = readStoryWorkspaceDeckParam(new URLSearchParams(window.location.search));
    if (routeDeckId && routeDeckId !== requestedDeckId) return;
    setActiveThreadId(null);
    setThreadMessages(null);
    setInitialSettledToolCallIds(new Set<string>());
    setInitialRuntimePendingToolCallIds(new Set<string>());
    setInitialRuntimeRunning(false);
    setInitialHistoryPage({ nextCursor: null, hasMore: false, latestMessageId: null });
    setHasConversationStarted(false);
    setQueuedPrompt('');
    setQueuedAttachments([]);
    setQueuedToolChoice('auto');
    setQueuedTools([]);
  }, [requestedDeckId, requestedDeckNonce]);

  useEffect(() => {
    if (requestedInputNonce === undefined || !requestedInput?.trim()) return;
    setActiveThreadId(null);
    setThreadMessages(null);
    setInitialSettledToolCallIds(new Set<string>());
    setInitialRuntimePendingToolCallIds(new Set<string>());
    setInitialRuntimeRunning(false);
    setInitialHistoryPage({ nextCursor: null, hasMore: false, latestMessageId: null });
    setHasConversationStarted(false);
    setQueuedPrompt('');
    setQueuedAttachments([]);
    setQueuedToolChoice('auto');
    setQueuedTools([]);
    setScheduledTaskDetail(null);
  }, [requestedInput, requestedInputNonce]);

  // Fetch messages for the active thread (following better-chatbot pattern:
  // parent fetches history and passes as initialMessages to the chat component).
  // Load history, then reconnect SSE when the backend turn is still running.
  const hydratedMessagesThreadRef = useRef<string | null>(null);
  useEffect(() => {
    if (!activeThreadId) return;
    if (freshQueuedThreadIdRef.current === activeThreadId) {
      freshQueuedThreadIdRef.current = null;
      return;
    }
    let cancelled = false;
    let retryTimer: number | null = null;
    let hydrationAttempt = 0;
    const threadChanged = hydratedMessagesThreadRef.current !== activeThreadId;
    hydratedMessagesThreadRef.current = activeThreadId;
    setIsLoadingMessages(true);
    setPreviewMessages(threadHistoryPreviewMessages(historyPreview.read(activeThreadId)));
    if (threadChanged) {
      setThreadMessages(null);
      setMessageHydrationError(false);
      setInitialSettledToolCallIds(new Set<string>());
      setInitialRuntimePendingToolCallIds(new Set<string>());
      setInitialRuntimeRunning(false);
      setInitialHistoryPage({ nextCursor: null, hasMore: false, latestMessageId: null });
    }

    const hydrate = async () => {
      let snapshot;
      try {
        const requestScope=getBrowserCsrfToken();
        snapshot = await hydrateClaudeThreadSession(activeThreadId, fetch, {
          previousHistory: historyPreview.read(activeThreadId),
          onHistory: history => { if (!cancelled && requestScope===getBrowserCsrfToken()) setPreviewMessages(threadHistoryPreviewMessages(history)); },
        });
        if (requestScope!==getBrowserCsrfToken()){if(!cancelled)setPreviewMessages([]);throw Error('CHAT_SESSION_CHANGED');}
        if (!cancelled)historyPreview.remember(activeThreadId,snapshot,requestScope);
      } catch (cause) {
        if (!cancelled) {
          historyPreview.forget(activeThreadId);
          if (cause && typeof cause==='object' && 'httpStatus' in cause && [401,403,404].includes(Number(cause.httpStatus)))setPreviewMessages([]);
          setMessageHydrationError(true);
          retryTimer = window.setTimeout(
            () => void hydrate(),
            claudeThreadHydrationRetryDelayMs(hydrationAttempt),
          );
          hydrationAttempt += 1;
        }
        return;
      }
      if (cancelled) return;
      setMessageHydrationError(false);
      const msgs = snapshot.messages;
      setInitialSettledToolCallIds(snapshot.settledToolCallIds);
      setInitialRuntimePendingToolCallIds(snapshot.runtimePendingToolCallIds);
      setInitialRuntimeRunning(snapshot.running);
      setInitialToolConfirmationKnown(
        snapshot.status?.tool_confirmation_observation === 'known',
      );
      setInitialHistoryPage({
        nextCursor: snapshot.nextCursor,
        hasMore: snapshot.hasMore,
        latestMessageId: snapshot.latestMessageId,
      });
      setThreadMessages(msgs);
      setSelectedDeckId(snapshot.thread?.deck_id ?? undefined);
      setSelectedAgentId(snapshot.thread?.voice_id ?? undefined);
      if (msgs.length > 0) setHasConversationStarted(true);
      setIsLoadingMessages(false);

      if (snapshot.running) {
        setReconnectStreamNonce((value) => value + 1);
      }

      // claude-plan §5.6: 初始加载/重连时经 REST 水合 plan store，恢复 PlanPanel。
      void hydrateThreadPlan(activeThreadId);
      // claude-todo §5.6: 并行水合 todos store，恢复弹层「待办」分区。
      void hydrateThreadTodos(activeThreadId);
    };
    void hydrate();

    return () => {
      cancelled = true;
      if (retryTimer !== null) window.clearTimeout(retryTimer);
    };
  }, [activeThreadId, threadReloadNonce, historyPreview]);

  useEffect(() => {
    const returning = isVisible && !wasVisible.current;
    wasVisible.current = isVisible;
    if (!isVisible) {
      setThreadSearchOpen(false); setThreadSidebarOpen(false); setFileSidebarOpen(false);
      setSubagentSidebarOpen(false); setScheduledTaskDetail(null); setShareDialogOpen(false); setMoreMenuOpen(false);
    }
    if (returning) { setCatalogRefresh(value => value + 1); void reloadThreads(); }
  }, [isVisible, reloadThreads]);

  const activeThreadIdRef = useRef(activeThreadId);
  activeThreadIdRef.current = activeThreadId;

  const handleReconnectComplete = useCallback(async (): Promise<ChatPanelRecoverySnapshot | undefined> => {
    if (!activeThreadId) return undefined;
    const requestedThreadId = activeThreadId;
    const requestScope=getBrowserCsrfToken();
    const snapshot = await hydrateClaudeThreadSession(requestedThreadId);
    if(requestScope!==getBrowserCsrfToken())return undefined;
    if (activeThreadIdRef.current !== requestedThreadId) return undefined;
    historyPreview.remember(requestedThreadId,snapshot,requestScope);
    setInitialSettledToolCallIds(snapshot.settledToolCallIds);
    setInitialRuntimePendingToolCallIds(snapshot.runtimePendingToolCallIds);
    setInitialRuntimeRunning(snapshot.running);
    const toolConfirmationKnown = snapshot.status?.tool_confirmation_observation === 'known';
    setInitialToolConfirmationKnown(toolConfirmationKnown);
    const historyPage = {
      nextCursor: snapshot.nextCursor,
      hasMore: snapshot.hasMore,
      latestMessageId: snapshot.latestMessageId,
    };
    setInitialHistoryPage(historyPage);
    setThreadMessages(snapshot.messages);
    setSelectedDeckId(snapshot.thread?.deck_id ?? undefined);
    setSelectedAgentId(snapshot.thread?.voice_id ?? undefined);
    return {
      messages: snapshot.messages,
      settledToolCallIds: snapshot.settledToolCallIds,
      runtimePendingToolCallIds: snapshot.runtimePendingToolCallIds,
      running: snapshot.running,
      historyPage,
      toolConfirmationKnown,
    };
  }, [activeThreadId, historyPreview]);

  const notifyReconnectComplete = useCallback(() => {
    return handleReconnectComplete();
  }, [handleReconnectComplete]);

  const queuePromptForThread = useCallback((
    threadId: string,
    prompt: string,
    attachments: Attachment[] = [],
    toolChoice: ToolChoice = 'auto',
    tools: readonly ChatToolDescriptor[] = [],
  ) => {
    rememberThreadTools(threadId,tools);
    freshQueuedThreadIdRef.current = threadId;
    setThreadMessages([]);
    setInitialSettledToolCallIds(new Set<string>());
    setInitialRuntimePendingToolCallIds(new Set<string>());
    setInitialRuntimeRunning(false);
    setInitialHistoryPage({ nextCursor: null, hasMore: false, latestMessageId: null });
    setIsLoadingMessages(false);
    setMessageHydrationError(false);
    setActiveThreadId(threadId);
    setHasConversationStarted(true);
    onLandingTabChange('history');
    setQueuedPrompt(prompt);
    setQueuedAttachments(attachments);
    setQueuedToolChoice(toolChoice);
    setQueuedTools(tools.map(tool=>({...tool})));
    setQueuedPromptNonce((value) => value + 1);
    void reloadThreads();
  }, [onLandingTabChange, reloadThreads]);

  const claimQueuedPrompt = useCallback((nonce: number): boolean => {
    if (nonce <= lastClaimedQueuedPromptNonceRef.current) {
      return false;
    }
    lastClaimedQueuedPromptNonceRef.current = nonce;

    // Clear the payload as soon as it has an owner. The nonce remains monotonic
    // so delayed child effects can still be rejected by the gate above.
    setQueuedPrompt('');
    setQueuedAttachments([]);
    setQueuedToolChoice('auto');
    setQueuedTools([]);
    return true;
  }, []);

  const startThreadWithQueuedSend = useCallback(async (
    message: string,
    uploadedFiles: UploadedFile[] = [],
    toolChoice: ToolChoice = 'auto',
    tools: readonly ChatToolDescriptor[] = [],
  ) => {
    const scope = getBrowserCsrfToken();
    setIsCreatingThread(true);
    try {
      const id = await createChatThread(selectedDeckId, selectedAgentId);
      if (scope !== getBrowserCsrfToken() || !id) throw new Error(t('chat.history.createFailed'));
      queuePromptForThread(id, message, uploadedFiles.map(toAttachment), toolChoice, tools);
    } finally {
      setIsCreatingThread(false);
    }
  }, [queuePromptForThread, selectedAgentId, selectedDeckId, t]);

  const startSelectedDeckInteraction = useCallback(async (
    message: string,
    uploadedFiles: UploadedFile[] = [],
    toolChoice: ToolChoice = 'auto',
    tools: readonly ChatToolDescriptor[] = [],
  ) => {
    if (launchingRef.current) throw new Error(t('chat.dream.launchFailed'));
    const scope = getBrowserCsrfToken();
    launchingRef.current = true;
    setDraftInputError(null);
    let accepted: Awaited<ReturnType<typeof dreamLaunch.start>>;
    try {
      if (isLoadingDecks) throw new Error(t('chat.deck.loadFailed'));
      let deck: Deck | undefined;
      if (selectedDeckId) {
        // Agent type can change in the editor while the Chat view stays mounted.
        const catalog = await listDecksWithVoices();
        if (scope !== getBrowserCsrfToken()) throw new Error(t('chat.deck.loadFailed'));
        deck = catalog.find(candidate => candidate.id === selectedDeckId);
        if (!deck?.enabled || (selectedAgentId && !deck.voices?.some(voice => voice.enabled && voice.id === selectedAgentId)) ||
            (deck.agent_type !== 'chat' && deck.agent_type !== 'dream') ||
            (selectedDeck?.agent_type === 'dream' && deck.agent_type !== 'dream')) {
          throw new Error(t('chat.deck.routeUnavailable'));
        }
      }
      if (!deck || deck.agent_type === 'chat') {
        await startThreadWithQueuedSend(message, uploadedFiles, toolChoice, tools);
        return;
      }
      if (isReactNativeHost()) throw new Error(t('chat.dream.launchFailed'));
      if (!selectedAgentId) throw new Error(t('chat.dream.selectAgent'));
      if (uploadedFiles.length > 0) throw new Error(t('chat.dream.attachmentsUnsupported'));
      accepted = await dreamLaunch.start(deck.id, selectedAgentId, message);
    } catch (error) {
      if (scope === getBrowserCsrfToken()) {
        setDraftInputError(error instanceof Error ? error.message : t('chat.dream.launchFailed'));
      }
      throw error;
    } finally {
      launchingRef.current = false;
    }

    // A run already exists. A navigation error must never put the goal back in the send path.
    if (scope !== getBrowserCsrfToken()) return;
    const href = storyWorkspaceDreamRunPath(accepted.workflowRunId);
    setThreadMessages(null);
    setInitialSettledToolCallIds(new Set<string>());
    setInitialRuntimePendingToolCallIds(new Set<string>());
    setInitialRuntimeRunning(true);
    setIsLoadingMessages(true);
    setActiveThreadId(accepted.threadId);
    setHasConversationStarted(true);
    try {
      onLandingTabChange('history');
      dreamRuns.refetch();
      void reloadThreads();
      openDreamRun(href);
    } catch {
      setAcceptedDreamFallback({threadId: accepted.threadId, href});
    }
  }, [dreamLaunch, dreamRuns, onLandingTabChange, openDreamRun, reloadThreads, isLoadingDecks, selectedAgentId, selectedDeckId, selectedDeck, startThreadWithQueuedSend, t]);

  const handleNewChat = useCallback(() => {
    if (isCreatingThread) return;

    setDraftInputError(null);
    setThreadMessages(null);
    setInitialSettledToolCallIds(new Set<string>());
    setInitialRuntimePendingToolCallIds(new Set<string>());
    setInitialRuntimeRunning(false);
    setInitialHistoryPage({ nextCursor: null, hasMore: false, latestMessageId: null });
    setIsLoadingMessages(false);
    setMessageHydrationError(false);
    setActiveThreadId(null);
    setHasConversationStarted(false);
    setQueuedPrompt('');
    setQueuedAttachments([]);
    setQueuedToolChoice('auto');
    setQueuedTools([]);
    setThreadSidebarOpen(false);
    setThreadSearchOpen(false);
    onLandingTabChange('history');
    void reloadThreads();
    onNewChat?.();
  }, [isCreatingThread, onLandingTabChange, onNewChat, reloadThreads]);

  const handleSelectThread = useCallback((threadId: string) => {
    if (threadId === activeThreadId) { setThreadSidebarOpen(false); setThreadSearchOpen(false); return; }
    setPreviewMessages(threadHistoryPreviewMessages(historyPreview.read(threadId)));
    // Reset messages synchronously so the incoming ChatPanel (remounted via
    // key={activeThreadId}) starts with initialMessages=undefined and doesn't
    // pick up the previous thread's messages before the fetch completes.
    setThreadMessages(null);
    setInitialSettledToolCallIds(new Set<string>());
    setInitialRuntimePendingToolCallIds(new Set<string>());
    setInitialRuntimeRunning(false);
    setInitialHistoryPage({ nextCursor: null, hasMore: false, latestMessageId: null });
    setIsLoadingMessages(true);
    setMessageHydrationError(false);
    setActiveThreadId(threadId);
    setHasConversationStarted(true);
    onLandingTabChange('history');
    setThreadSidebarOpen(false);
    setThreadSearchOpen(false);
    // Clear any pending queued prompt so the remounted ChatPanel doesn't
    // replay a previous quick-action when its lastQueuedNonceRef resets to
    // undefined on mount.
    setQueuedPrompt('');
    setQueuedAttachments([]);
    setQueuedToolChoice('auto');
    setQueuedTools([]);
  }, [activeThreadId, historyPreview, onLandingTabChange]);

  const handleSelectWorkspaceTab = useCallback((tab: ChatLandingTab) => {
    onLandingTabChange(tab);
    if (tab === 'history') {
      void reloadThreads();
    }
  }, [onLandingTabChange, reloadThreads]);

  const handleOpenShareDialog = useCallback(() => {
    // 导出进行中（后台运行）或已有完成预览时，直接打开弹窗呈现当前状态，不重置。
    if (shareExporting || (sharePreview && !sharePreview.partial)) {
      setShareDialogOpen(true);
      return;
    }
    setShareExportFailed(false);
    setShareProgress(null);
    setSharePreview((previous) => {
      releaseThreadImage(previous);
      return null;
    });
    setShareDialogOpen(true);
  }, [shareExporting, sharePreview]);

  const handleCloseShareDialog = useCallback(() => {
    setShareDialogOpen(false);
    // 导出/下载进行中关闭 = 任务转后台运行：保留进度与预览状态，不打断、不释放。
    if (shareExporting || shareDownloading) {
      return;
    }
    setShareExportFailed(false);
    setShareProgress(null);
    setSharePreview((previous) => {
      releaseThreadImage(previous);
      return null;
    });
  }, [shareExporting, shareDownloading]);

  const handleExportShareImage = useCallback(async () => {
    if (!activeThreadId || shareExporting) {
      return;
    }
    setShareExporting(true);
    setShareExportFailed(false);
    setShareProgress(null);
    try {
      const snapshot = getChatExportSnapshot(activeThreadId);
      const persisted = await fetchFullClaudeThreadMessages(activeThreadId);
      const completeMessages = mergeCompleteHistoryWithLive(
        persisted.messages,
        snapshot.messages,
      );
      const exportMessages = completeMessages
        .map((message) => toExportChatMessage(message, snapshot.toolChoice, t))
        .filter((message): message is ExportChatMessage => message !== null);
      if (exportMessages.length === 0) {
        throw new Error('nothing to export');
      }
      const threadTitle = threads.find((thread) => thread.id === activeThreadId)?.title
        ?? t('chat.history.fallbackTitle');
      const rendered = await renderThreadImage({
        threadId: activeThreadId,
        title: threadTitle,
        messages: exportMessages,
        labels: {
          you: t('chat.share.you'),
          assistant: t('chat.share.assistant'),
          footer: t('chat.share.footer'),
          thinking: t('chat.share.thinking'),
          truncated: t('chat.share.truncated'),
          workspaceImageUnavailable: t('chat.share.workspaceImageUnavailable'),
        },
        // 待确认窗口整图只有一个，渲染在长图最下方（镜像 ToolConfirmationDock）。
        pendingConfirmation: buildExportPendingConfirmation(snapshot.pendingConfirmation, t),
      }, {
        // 首片截好立即上屏一段预览头，剩余部分后台继续拼接。
        // 替换/完成时先回收旧预览的 blob URL，避免长图 Blob 常驻内存。
        onPartialPreview: (partial) => setSharePreview((previous) => {
          releaseThreadImage(previous);
          return partial;
        }),
        onProgress: setShareProgress,
      });
      setSharePreview((previous) => {
        releaseThreadImage(previous);
        return rendered;
      });
      // 后台运行完成的信号 — 若弹窗被用户关闭过，完成时自动弹回结果。
      setShareDialogOpen(true);
    } catch {
      setShareExportFailed(true);
      // 后台运行失败同样弹回，避免静默失败。
      setShareDialogOpen(true);
    } finally {
      setShareExporting(false);
    }
  }, [activeThreadId, shareExporting, threads, t]);

  const handleDownloadSharePreview = useCallback(async () => {
    if (!sharePreview || sharePreview.partial || shareDownloading) {
      return;
    }
    setShareDownloading(true);
    try {
      // 先完成下载（png-stitch 需要 fetch 这些 blob URL），再回收并关弹窗。
      await downloadThreadImage(sharePreview);
      setShareDialogOpen(false);
      setSharePreview((previous) => {
        releaseThreadImage(previous);
        return null;
      });
    } finally {
      setShareDownloading(false);
    }
  }, [sharePreview, shareDownloading]);

  const handleDiscardSharePreview = useCallback(() => {
    setSharePreview((previous) => {
      releaseThreadImage(previous);
      return null;
    });
  }, []);

  const handleDeleteThread = useCallback(async (e: React.MouseEvent, threadId: string) => {
    e.stopPropagation();
    const scope = getBrowserCsrfToken();
    if (pendingDeletionRef.current?.scope === scope) return;
    const pending = {scope};
    pendingDeletionRef.current = pending;
    const originThreadId = activeThreadIdRef.current;
    setDeleteFailedId(null);
    setDeletingThreadId(threadId);
    const origin = e.currentTarget as HTMLButtonElement;
    const row = origin.closest<HTMLElement>('.chat-history-row');
    const next = row?.nextElementSibling ?? row?.previousElementSibling;
    const fallback = next?.querySelector<HTMLButtonElement>('.chat-history-row__open')
      ?? row?.closest('.chat-home')?.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]');
    const ok = await deleteThread(threadId);
    if (pendingDeletionRef.current !== pending) return;
    pendingDeletionRef.current = null;
    setDeletingThreadId(null);
    if (scope !== getBrowserCsrfToken()) return;
    if (!ok) {
      setDeleteFailedId(threadId);
      return;
    }
    if (originThreadId === activeThreadIdRef.current && origin.isConnected && fallback?.isConnected
      && (document.activeElement === origin || document.activeElement === document.body)) {
      fallback.focus({preventScroll: true});
    }
    historyPreview.forget(threadId);
    deletedThreadIdsRef.current.add(threadId);
    // Keep a visible page and its cursor when a refresh started before DELETE.
    // The first read still has to populate an empty history and filters tombstones.
    if (threadHistoryConsumedIdsRef.current.size) cancelHistoryRead();
    if (threadHistoryConsumedIdsRef.current.delete(threadId)) {
      threadHistoryOffsetRef.current = Math.max(0, threadHistoryOffsetRef.current - 1);
    }
    // The user may have selected a different conversation while DELETE was pending.
    if (threadId === activeThreadIdRef.current) {
      setActiveThreadId(null);
      setPreviewMessages([]);
      setIsLoadingMessages(false);
      setMessageHydrationError(false);
      setThreadMessages(null);
      setInitialSettledToolCallIds(new Set<string>());
      setInitialRuntimePendingToolCallIds(new Set<string>());
      setInitialRuntimeRunning(false);
      setInitialHistoryPage({ nextCursor: null, hasMore: false, latestMessageId: null });
      setHasConversationStarted(false);
      setQueuedPrompt('');
      setQueuedAttachments([]);
      setQueuedToolChoice('auto');
      setQueuedTools([]);
    }
    setThreads((prev) => prev.filter((t) => t.id !== threadId));
    removeActivityChat(threadId);
    setThreadSearchResults((previous) => previous.filter((thread) => thread.id !== threadId));
  }, [cancelHistoryRead, historyPreview, removeActivityChat]);

  const defaultLandingQuickActions = useMemo(() => buildDefaultLandingQuickActions(t), [t]);
  const landingQuickActions = quickActions && quickActions.length > 0 ? quickActions : defaultLandingQuickActions;
  const visibleThreads = threads;
  const trimmedThreadSearchQuery = threadSearchQuery.trim();
  const showLandingQuickActions = landingQuickActions.length > 0 && !hasConversationStarted;
  const defaultThreadGroups = useMemo(() => groupChatThreadsByDate(threads, t, activity.day), [threads, t, activity.day]);

  const priorityRows = useMemo(() => buildActivityRows({
    now: activity.now, chats: activity.chat.data, dreams: isReactNativeHost() ? [] : activity.dream.data, scheduled: activity.scheduled.data,
    stale: { chat: Boolean(activity.chat.error), scheduled: Boolean(activity.scheduled.error), dream: Boolean(activity.dream.error) }, filters: activityFilters,
  }), [activity.now, activity.chat.data, activity.chat.error, activity.dream.data, activity.dream.error, activity.scheduled.data, activity.scheduled.error, activityFilters]);
  const activityHistoryGroups = useMemo(() => {
    const priorityIds = new Set(priorityRows.filter((row) => row.source === 'chat').map((row) => row.id));
    return defaultThreadGroups.map((group) => ({ ...group, threads: group.threads.filter((thread) => !priorityIds.has(thread.id)) })).filter((group) => group.threads.length > 0);
  }, [defaultThreadGroups, priorityRows]);

  const selectedVoiceEntry = availableDecks
    .flatMap((deck) => (deck.voices || []).map((voice) => ({ deck, voice })))
    .find(({ voice }) => voice.id === selectedAgentId);
  // Legacy voice threads predate persisted Agent IDs; keep their association as
  // a read-only fallback while all new conversations use selectedAgentId.
  const legacyThreadVoiceEntry = !selectedVoiceEntry && activeThreadId
    ? availableDecks.flatMap((deck) => (deck.voices || []).map((voice) => ({ deck, voice })))
        .find(({ voice }) => voice.thread_id === activeThreadId)
    : undefined;
  const threadVoiceEntry = selectedVoiceEntry ?? legacyThreadVoiceEntry;
  const isRequestedThreadActive = requestedThreadId !== undefined
    && requestedThreadId === activeThreadId;
  const badgeDeckId = selectedDeckId ?? threadVoiceEntry?.deck.id;
  const activeVoiceDeck = activeVoice
    ? availableDecks.find(
        (deck) => (deck.voices || []).some((voice) => voice.name === activeVoice.name),
      )
    : undefined;
  const showPropVoice = !threadVoiceEntry && activeVoice && (
    isRequestedThreadActive
    || (activeVoiceDeck !== undefined && badgeDeckId === activeVoiceDeck.id)
  );
  const displayVoice = threadVoiceEntry
    ? {
        name: threadVoiceEntry.voice.name,
        icon: threadVoiceEntry.voice.icon,
        color: threadVoiceEntry.voice.color,
      }
    : (showPropVoice ? activeVoice : undefined);
  // The chosen Agent is the only voice prompt for this thread; its Deck remains
  // the immutable plugin/runtime provenance.
  const voiceSystemPrompt = threadVoiceEntry
    ? threadVoiceEntry.voice.system_prompt
    : (isRequestedThreadActive ? activeVoice?.systemPrompt : undefined);

  return (
      <div ref={workspaceRef} className="chat-view" style={{ position: 'relative', display: 'flex', width: '100%', height: '100%', minHeight: 0, minWidth: 0, overflow: 'hidden', boxSizing: 'border-box', background: 'var(--color-bg-app)', color: 'var(--color-text-primary)', fontFamily: "'Excalifont', 'Xiaolai', Georgia, serif" }}>
        <main style={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
          {/* 浮动操作按钮区 – 右上角：卡组信息 / 新建 / 更多（含下拉菜单） */}
          <div style={{ position: 'absolute', top: '0.65rem', right: '0.75rem', maxWidth: 'calc(100% - 1.5rem)', zIndex: 20, display: 'flex', alignItems: 'center', gap: '0.15rem' }}>
            {/* 当前 Deck Voice 徽标（按当前线程推导，切换对话不残留旧值） */}
            {displayVoice && (() => {
              const artwork = COLORS[displayVoice.color as keyof typeof COLORS]?.hex
                ?? ({orange: 'var(--color-accent-ochre)', red: 'var(--color-state-danger)', teal: 'var(--color-accent-sage)'} as Record<string, string>)[displayVoice.color]
                ?? COLORS.blue.hex;
              const VoiceIcon = iconMap[displayVoice.icon as keyof typeof iconMap] || iconMap.brain;
              return (
                <div
                  title={displayVoice.name}
                  style={{
                    height: '2rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0 0.6rem',
                    borderRadius: '0.55rem',
                    border: `1px solid color-mix(in srgb, ${artwork} 33%, transparent)`,
                    background: `color-mix(in srgb, ${artwork} 9%, transparent)`,
                    color: 'var(--color-text-primary)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    maxWidth: '9rem',
                    overflow: 'hidden',
                  }}
                >
                  <VoiceIcon style={{ color: artwork, width: '0.85rem', height: '0.85rem', flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {displayVoice.name}
                  </span>
                </div>
              );
            })()}
            {/* 插件加载 receipt 徽标（点击查看 Deck 元信息 / 插件清单） */}
            <PluginReceiptBadge
              activeVoiceId={threadVoiceEntry?.voice.id}
              activeVoiceName={displayVoice?.name}
              deck={availableDecks.find((deck) => deck.id === badgeDeckId)}
              onSelectAgent={activeThreadId ? setSelectedAgentId : undefined}
              threadId={activeThreadId ?? null}
              active={isVisible && !isLoadingMessages && (activeThreadId === null || threadMessages !== null)}
              observePacking={initialRuntimeRunning}
            />
            {/* 新建对话 */}
            <button
              type="button"
              onClick={() => void handleNewChat()}
              disabled={isCreatingThread}
              style={{ height: '2rem', border: '1px solid transparent', borderRadius: '0.55rem', background: 'transparent', color: isCreatingThread ? 'var(--color-text-muted)' : 'var(--color-text-secondary)', cursor: isCreatingThread ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0 0.55rem', fontSize: '0.82rem', opacity: isCreatingThread ? 0.6 : 1, transition: 'background 0.14s ease, color 0.14s ease' }}
              title={t('chat.history.newChat')}
              onMouseEnter={(e) => { if (!isCreatingThread) { e.currentTarget.style.background = 'var(--color-bg-surface)'; e.currentTarget.style.color = 'var(--color-text-primary)'; } }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = isCreatingThread ? 'var(--color-text-muted)' : 'var(--color-text-secondary)'; }}
            >
              <IconPlus style={{ width: '0.95rem', height: '0.95rem' }} />
              <span>{isCreatingThread ? t('chat.history.creating') : t('chat.history.newShort')}</span>
            </button>
            <button ref={activityBellRef} type="button" onClick={toggleActivity}
              aria-label={t('chat.activity.entry')} title={t('chat.activity.entry')}
              aria-expanded={threadSidebarOpen} aria-controls="chat-activity-sidebar"
              style={{ width: '2rem', height: '2rem', border: '1px solid transparent', borderRadius: '0.55rem', background: threadSidebarOpen ? 'var(--color-bg-surface)' : 'transparent', color: threadSidebarOpen ? 'var(--color-text-primary)' : 'var(--color-text-secondary)', cursor: 'pointer', display: 'grid', placeItems: 'center' }}>
              <IconBell style={{ width: '1.1rem', height: '1.1rem' }} />
            </button>
            {isVisible && activeThreadId && !isLoadingMessages && threadMessages !== null ? (
              <PlanButton
                key={activeThreadId}
                threadId={activeThreadId}
                scheduledRefreshKey={scheduledActivityRevision}
                onOpenScheduledTask={openScheduledTask}
                subagentSidebarOpen={subagentSidebarOpen}
                onNavigateThread={(taskThreadId) => {
                  closeSideTask();
                  handleSelectThread(taskThreadId);
                }}
                onToggleSubagents={() => {
                  closeSideTask();
                  setScheduledTaskDetail(null);
                  setSubagentSidebarOpen((current) => {
                    const next = !current;
                    if (next) { setFileSidebarOpen(false); setThreadSidebarOpen(false); }
                    return next;
                  });
                }}
              />
            ) : null}
            {/* 更多 */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                ref={moreTriggerRef}
                aria-label={t('chat.history.more')}
                aria-expanded={moreMenuOpen}
                onClick={() => setMoreMenuOpen((v) => !v)}
                style={{ width: '2rem', height: '2rem', border: '1px solid transparent', borderRadius: '0.55rem', background: moreMenuOpen ? 'var(--color-bg-surface)' : 'transparent', color: moreMenuOpen ? 'var(--color-text-primary)' : 'var(--color-text-secondary)', cursor: 'pointer', display: 'grid', placeItems: 'center', transition: 'background 0.14s ease, color 0.14s ease' }}
                title={t('chat.history.more')}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-bg-surface)'; e.currentTarget.style.color = 'var(--color-text-primary)'; }}
                onMouseLeave={(e) => { if (!moreMenuOpen) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--color-text-secondary)'; } }}
              >
                <IconMoreHorizontal style={{ width: '1.1rem', height: '1.1rem' }} />
              </button>

              {moreMenuOpen ? (
                <>
                  {/* 点击蒙层关闭菜单 */}
                  <div style={{ position: 'fixed', inset: 0, zIndex: 19 }} onClick={() => setMoreMenuOpen(false)} aria-hidden="true" />
                  {/* 下拉菜单 */}
                  <div style={{ position: 'absolute', top: '2.4rem', right: 0, zIndex: 20, minWidth: '10rem', padding: '0.35rem', border: '1px solid var(--color-border-paper)', borderRadius: '0.85rem', background: 'var(--color-bg-surface-solid)', boxShadow: '0 8px 24px var(--color-shadow-medium)', display: 'flex', flexDirection: 'column', gap: '0.05rem' }}>
                    <button
                      type="button"
                      onClick={() => {
                        toggleActivity();
                        setMoreMenuOpen(false);
                      }}
                      style={{ width: '100%', height: '2.2rem', border: 'none', borderRadius: '0.55rem', background: threadSidebarOpen ? 'var(--color-bg-surface)' : 'transparent', color: 'var(--color-text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0 0.65rem', fontSize: '0.83rem', textAlign: 'left' }}
                    >
                      <IconClock style={{ width: '0.95rem', height: '0.95rem', flexShrink: 0, color: 'var(--color-text-secondary)' }} />
                      <span>{t('chat.history.title')}</span>
                    </button>
                    {workspaceEnabled ? (
                      <button
                        type="button"
                        onClick={() => {
                          setFileSidebarOpen((current) => {
                            const next = !current;
                            if (next) { setThreadSidebarOpen(false); setSubagentSidebarOpen(false); setScheduledTaskDetail(null); closeSideTask(); }
                            return next;
                          });
                          setMoreMenuOpen(false);
                        }}
                        style={{ width: '100%', height: '2.2rem', border: 'none', borderRadius: '0.55rem', background: fileSidebarOpen ? 'var(--color-bg-surface)' : 'transparent', color: 'var(--color-text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0 0.65rem', fontSize: '0.83rem', textAlign: 'left' }}
                      >
                        <IconFolder style={{ width: '0.95rem', height: '0.95rem', flexShrink: 0, color: 'var(--color-text-secondary)' }} />
                        <span>{t('chat.history.workspace')}</span>
                      </button>
                    ) : null}
                    <div style={{ height: '1px', background: 'var(--color-border-paper)', margin: '0.2rem 0.4rem' }} />
                    <button
                      type="button"
                      onClick={() => {
                        // 分享先展示链接与图片两个明确选项。
                        handleOpenShareDialog();

                        setMoreMenuOpen(false);
                      }}
                      style={{ width: '100%', height: '2.2rem', border: 'none', borderRadius: '0.55rem', background: 'transparent', color: 'var(--color-text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0 0.65rem', fontSize: '0.83rem', textAlign: 'left' }}
                    >
                      <IconShare style={{ width: '0.95rem', height: '0.95rem', flexShrink: 0, color: 'var(--color-text-secondary)' }} />
                      <span>{t('chat.history.share')}</span>
                    </button>
                  </div>
                </>
              ) : null}
            </div>
          </div>

          <div style={{ flex: 1, minHeight: 0, minWidth: 0, display: 'flex', flexDirection: 'column', padding: '3rem 0.75rem 0.75rem', gap: '0.75rem', overflow: 'hidden', boxSizing: 'border-box' }}>
            {acceptedDreamFallback && activeThreadId === acceptedDreamFallback.threadId && (
              <div role="status">
                <a href={acceptedDreamFallback.href} style={{color: 'var(--color-action-link)'}}>
                  {t('chat.dream.openAcceptedRun')}
                </a>
              </div>
            )}
            <section style={{ flex: 1, minHeight: 0, minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              {activeThreadId && landingTab === 'history' ? (
                <ChatPanel
                  active={isVisible}
                  key={activeThreadId}
                  threadId={activeThreadId}
                  historyLoadingContent={threadMessages === null ? (
                    <div style={{ width: '100%', maxWidth: '52rem', margin: '1rem auto', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
                      {messageHydrationError ? (
                        <div role="alert" style={{ padding: '1rem', color: 'var(--color-text-secondary)' }}>
                          <p>{t('chat.historyTurn.initialLoadFailed')}</p>
                          <button type="button" onClick={() => setThreadReloadNonce((value) => value + 1)}>
                            {t('chat.historyTurn.retry')}
                          </button>
                        </div>
                      ) : previewMessages.length === 0 ? <SkeletonList rows={3} /> : null}
                      {previewMessages.length > 0 ? (
                        <div aria-busy={isLoadingMessages} data-testid="chat-history-preview" style={{ overflowY: 'auto', flex: 1, minHeight: 0 }}>
                          <ChatMessageList
                            messages={previewMessages}
                            threadId={activeThreadId}
                            isLoading={false}
                            readonly
                            addToolResult={() => {}}
                            historicalMessageIds={new Set(previewMessages.map(message => message.id))}
                          />
                        </div>
                      ) : null}
                    </div>
                  ) : undefined}
                  initialMessages={threadMessages ?? undefined}
                  readRefreshNonce={catalogRefresh}
                  isLoading={isLoadingMessages}
                  reconnectStreamNonce={chatReconnectNonceForHydratedThread(
                    initialRuntimeRunning,
                    reconnectStreamNonce,
                  )}
                  initialSettledToolCallIds={initialSettledToolCallIds}
                  initialRuntimePendingToolCallIds={initialRuntimePendingToolCallIds}
                  initialRuntimeRunning={initialRuntimeRunning}
                  initialToolConfirmationKnown={initialToolConfirmationKnown}
                  initialHistoryPage={initialHistoryPage}
                  onReconnectComplete={notifyReconnectComplete}
                  queuedPrompt={queuedPrompt}
                  queuedAttachments={queuedAttachments}
                  queuedToolChoice={queuedToolChoice}
                  queuedTools={queuedTools}
                  queuedPromptNonce={queuedPromptNonce}
                  claimQueuedPrompt={claimQueuedPrompt}
                  inputPlaceholder={`Ask ${BRAND_NAME}…`}
                  editorState={selectedDeck?.agent_type === 'dream' ? undefined : editorState}
                  ensureEditorSessionPersisted={selectedDeck?.agent_type === 'dream' ? undefined : ensureEditorSessionPersisted}
                  prepareWritingContext={isRequestedThreadActive ? prepareWritingContext : undefined}
                  writingRequest={prepareWritingContext ? requestedThreadNonce : undefined}
                  onEditorWriteConfirmed={onEditorWriteConfirmed}
                  onOpenTaskThread={(taskThreadId) => {
                    setThreadSidebarOpen(false);
                    setSideTaskThreadId(taskThreadId);
                    setScheduledTaskDetail(null);
                    setFileSidebarOpen(false);
                    setSubagentSidebarOpen(false);
                    const url = new URL(window.location.href);
                    url.searchParams.set('task_thread', taskThreadId);
                    window.history.replaceState(window.history.state, '', url);
                  }}
                  onNavigateThread={(taskThreadId) => {
                    closeSideTask();
                    handleSelectThread(taskThreadId);
                  }}
                  onOpenReflectionSection={(section) => openDreamRun(storyWorkspaceAnalysisSectionPath(section))}
                  onOpenScheduledTask={openScheduledTask}
                  onConversationSettled={refreshScheduledActivity}
                  voiceSystemPrompt={voiceSystemPrompt}
                  deckId={selectedDeckId}
                  voiceId={selectedAgentId}
                  agentSelection={{decks:availableDecks.filter(deck=>deck.id===badgeDeckId),selectedAgentId:threadVoiceEntry?.voice.id??selectedAgentId,allowNone:false,onChange:selection=>{if(selection)setSelectedAgentId(selection.agentId);},loading:isLoadingDecks,error:deckLoadError}}
                  onConversationStart={() => {
                    historyPreview.forget(activeThreadId);
                    setHasConversationStarted(true);
                    void reloadThreads();
                  }}
                />
              ) : (
                <div className="chat-home">
                  <div className="chat-home__column">
                    {draftInputError ? (
                      <div role="alert" className="chat-home__error">{draftInputError}</div>
                    ) : null}
                    <div className="chat-home__composer">
                      <AIInputDock
                        active={isVisible}
                        deckId={selectedDeckId}
                        workspaceEnabled={workspaceConfigLoaded && workspaceEnabled}
                        prefill={requestedInput ?? requestedDeckInput}
                        prefillNonce={requestedInputNonce ?? requestedDeckNonce}
                        retainUntilAccepted
                        onSendMessage={startSelectedDeckInteraction}
                        placeholder={selectedDeck?.agent_type === 'dream' ? t('chat.dream.screenplayPlaceholder') : `Ask ${BRAND_NAME}…`}
                        disabled={isLoadingDecks || isCreatingThread || dreamLaunch.isLaunching}
                        loading={isCreatingThread || dreamLaunch.isLaunching}
                        agentSelection={{
                          decks: availableDecks, selectedAgentId, loading: isLoadingDecks, error: deckLoadError,
                          onChange: selection => {
                            setDraftInputError(null);
                            setSelectedDeckId(selection?.deckId);
                            setSelectedAgentId(selection?.agentId);
                          },
                        }}
                        mode="full"
                      />
                    </div>

                    {showLandingQuickActions ? (
                      <div className="chat-home__shortcuts">
                        <QuickActionStrip
                          items={landingQuickActions}
                          onSelect={(item) => {
                            void startSelectedDeckInteraction(item.prompt).catch(() => undefined);
                          }}
                        />
                      </div>
                    ) : null}

                    <div className="chat-home__nav">
                      <div role="tablist" aria-label={t('chat.tabs.switcherAria')} onKeyDown={moveTabFocus}>
                        <button
                          type="button" role="tab" id={tabsId + '-history'}
                          aria-controls={tabsId + '-panel'} aria-selected={landingTab === 'history'}
                          tabIndex={landingTab === 'history' ? 0 : -1}
                          onClick={() => handleSelectWorkspaceTab('history')}
                        >
                          <IconClock aria-hidden="true"/>
                          {t('chat.tabs.history')}
                        </button>
                        {!isReactNativeHost() && <button
                          type="button" role="tab" id={tabsId + '-dreams'}
                          aria-controls={tabsId + '-panel'} aria-selected={landingTab === 'dreams'}
                          tabIndex={landingTab === 'dreams' ? 0 : -1}
                          onClick={() => handleSelectWorkspaceTab('dreams')}
                        >
                          <IconSparkles aria-hidden="true"/>
                          {t('chat.tabs.activeDreams', { count: dreamReentryRuns.length })}
                        </button>}
                      </div>
                      {landingTab === 'history' ? (
                        <button type="button" className="chat-home__search" aria-label={t('chat.search.button')} title={t('chat.search.button')} onClick={() => {
                          setThreadSearchQuery('');
                          setThreadSearchResults([]);
                          setThreadSearchError(false);
                          setThreadSearchOpen(true);
                          void reloadThreads();
                        }}>
                          <IconSearch aria-hidden="true"/>
                          <span>{t('chat.search.button')}</span>
                        </button>
                      ) : (
                        <button type="button" onClick={dreamRuns.refetch}>{t('chat.dream.refresh')}</button>
                      )}
                    </div>

                    <section className="chat-home__panel" role="tabpanel"
                      id={tabsId + '-panel'} aria-labelledby={tabsId + '-' + landingTab}>
                      {landingTab === 'history' ? (
                          <div className="chat-history" onScroll={handleThreadListScroll}>
                            {isLoadingThreads && visibleThreads.length === 0 ? (
                              <div style={{ padding: '0.7rem 0.45rem' }}><SkeletonList rows={3} /></div>
                            ) : null}
                            {threadHistoryError ? <div role="status" style={{ padding: '0.7rem 0.45rem', color: 'var(--color-state-error)', fontSize: '0.8rem' }}>{t('chat.activity.historyFailed')} <button type="button" onClick={() => void reloadThreads()}>{t('chat.activity.retry')}</button></div> : null}
                            {!isLoadingThreads && !threadHistoryError && visibleThreads.length === 0 ? (
                              <div style={{ padding: '0.7rem 0.45rem', color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>{t('chat.history.empty')}</div>
                            ) : null}
                            {defaultThreadGroups.map(group => (
                              <div className="chat-history__group" key={group.label}>
                                <h3>{group.label}</h3>
                                {group.threads.map(thread => {
                                  const title = thread.title ?? t('chat.history.fallbackTitle');
                                  const excerpt = thread.match?.excerpt?.trim();
                                  const isDeleting = thread.id === deletingThreadId;
                                  return (
                                    <div className="chat-history-row" key={thread.id}>
                                      <button type="button" className="chat-history-row__open" title={title}
                                        aria-current={thread.id === activeThreadId ? 'page' : undefined}
                                        onClick={() => handleSelectThread(thread.id)}>
                                        <span>{title}</span>
                                        {excerpt ? <small>{excerpt}</small> : null}
                                      </button>
                                      <button type="button" className="chat-history-row__delete"
                                        aria-label={t('chat.history.deleteThread') + ' · ' + title}
                                        title={t('chat.history.deleteThread')} disabled={isDeleting}
                                        onClick={event => void handleDeleteThread(event, thread.id)}>
                                        <IconX aria-hidden="true"/>
                                      </button>
                                      {deleteFailedId === thread.id ? (
                                        <div role="alert" className="chat-home__error">{t('chat.history.deleteFailed')}</div>
                                      ) : null}
                                    </div>
                                  );
                                })}
                              </div>
                            ))}
                            {isLoadingMoreThreads ? (
                              <div style={{ padding: '0.7rem 0.45rem' }}><SkeletonList rows={2} /></div>
                            ) : null}
                            {threadHistoryMoreError ? <div role="status" style={{ padding: '0.7rem 0.45rem', color: 'var(--color-state-error)', fontSize: '0.8rem' }}>{t('chat.activity.historyFailed')} <button type="button" onClick={() => void loadMoreThreads()}>{t('chat.activity.retry')}</button></div> : null}
                            {!threadHistoryError && !threadHistoryMoreError && !isLoadingThreads && !hasMoreThreads && visibleThreads.length > 0 ? (
                              <div style={{ padding: '0.55rem 0.45rem 0.2rem', color: 'var(--color-text-muted)', fontSize: '0.72rem', textAlign: 'center' }}>{t('chat.history.allShown')}</div>
                            ) : null}
                            {hasMoreThreads && !isLoadingMoreThreads && !threadHistoryMoreError ? (
                              <button type="button" className="chat-history__more" onClick={() => void loadMoreThreads()}>{t('chat.activity.moreHistory')}</button>
                            ) : null}
                          </div>
                      ) : dreamRuns.isLoading ? (
                        <div style={{ padding: '0.7rem 0.45rem' }}><SkeletonList rows={3} /></div>
                      ) : dreamRuns.error ? (
                        <div role="alert" style={{ padding: '1rem', color: 'var(--color-state-error)', fontSize: '0.82rem' }}>
                          {t('chat.dream.listFailed')}
                        </div>
                      ) : dreamReentryRuns.length === 0 ? (
                        <div style={{ padding: '1rem', color: 'var(--color-text-muted)', fontSize: '0.82rem' }}>
                          {t('chat.dream.empty')}
                        </div>
                      ) : (
                        <div
                          aria-label={t('chat.dream.listAria')}
                          className="chat-dream-reentry-scroller"
                          role="list"
                        >
                          {dreamReentryRuns.map((run) => (
                            <article
                              className="chat-dream-reentry-card"
                              key={run.storyWorkspaceRunId}
                              role="listitem"
                            >
                              <a
                                aria-label={`${run.displayTitle} · ${t('chat.dream.open')}`}
                                className="chat-dream-reentry-card__link"
                                href={run.href}
                                onClick={(event) => {
                                  if (
                                    event.button !== 0
                                    || event.metaKey
                                    || event.ctrlKey
                                    || event.shiftKey
                                    || event.altKey
                                  ) return;
                                  event.preventDefault();
                                  openDreamRun(run.href);
                                }}
                              >
                                <span style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.8rem' }}>
                                  <span style={{ minWidth: 0 }}>
                                    <span style={{ display: 'block', color: 'var(--color-text-primary)', fontSize: '0.86rem', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{run.displayTitle}</span>
                                    <span style={{ display: 'block', marginTop: '0.2rem', color: 'var(--color-text-secondary)', fontSize: '0.72rem' }}>{run.deckDisplayName} · {storyWorkspaceDreamReentryLifecycleCopy(run.lifecycle)}</span>
                                  </span>
                                  <span className="chat-dream-reentry-card__status">
                                    {storyWorkspaceDreamReentryOutcomeCopy(run.outcome)}
                                  </span>
                                </span>
                                <span className="chat-dream-reentry-card__footer">
                                  <time dateTime={run.lastActivityAt}>
                                    {new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(run.lastActivityAt))}
                                  </time>
                                  <span aria-hidden="true">{t('chat.dream.open')} →</span>
                                </span>
                              </a>
                            </article>
                          ))}
                        </div>
                      )}
                    </section>
                  </div>
                </div>
              )}
            </section>
          </div>
        </main>

        {/* 同一右侧面板：优先级活动与日期历史 */}
        {threadSidebarOpen ? <ActivitySidebar
          isMobile={isMobile || compactWorkspace}
          deleteFailedId={deleteFailedId}
          searchOpen={threadSearchOpen}
          rows={priorityRows}
          filters={activityFilters}
          onFiltersChange={setActivityFilters}
          sources={{ chat: activity.chat, scheduled: activity.scheduled, dream: activity.dream }}
          groups={activityHistoryGroups}
          activeThreadId={activeThreadId}
          deletingThreadId={deletingThreadId}
          historyLoading={isLoadingThreads}
          historyLoadingMore={isLoadingMoreThreads}
          historyError={threadHistoryError}
          historyMoreError={threadHistoryMoreError}
          hasMoreHistory={hasMoreThreads}
          onHistoryRetry={() => void reloadThreads()}
          onHistoryMore={() => void loadMoreThreads()}
          onScroll={handleThreadListScroll}
          onRetry={activity.retry}
          onRefresh={() => { activity.refresh(); void reloadThreads(); }}
          onSearch={() => {
            setThreadSearchQuery(''); setThreadSearchResults([]); setThreadSearchError(false);
            setThreadSearchOpen(true); void reloadThreads();
          }}
          onClose={closeActivity}
          onSelectThread={handleSelectThread}
          onDeleteThread={(event, id) => void handleDeleteThread(event, id)}
          onDream={openDreamRun}
          onTask={openActivityTask}
        /> : null}

        {threadSearchOpen ? (
          <div
            role="presentation"
            data-chat-history-search
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                setThreadSearchOpen(false);
              }
            }}
            style={{ position: 'fixed', inset: 0, zIndex: 60, display: 'grid', placeItems: 'center', padding: 'clamp(1rem, 5vw, 4rem)', background: 'color-mix(in srgb, var(--color-bg-app) 64%, transparent)' }}
          >
            <section
              ref={threadSearchDialogRef}
              role="dialog"
              aria-modal="true"
              aria-label={t('chat.search.ariaLabel')}
              style={{ width: 'min(48rem, calc(100vw - 2rem))', height: 'min(36rem, 100%)', maxHeight: 'calc(100dvh - 2rem)', minHeight: 0, maxWidth: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid color-mix(in srgb, var(--color-border-paper) 84%, var(--color-text-muted))', borderRadius: '1rem', background: 'var(--color-bg-paper)', boxShadow: '0 30px 80px color-mix(in srgb, var(--color-shadow-medium) 72%, transparent)' }}
            >
              <div style={{ height: '4.15rem', flexShrink: 0, display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0 1.45rem', borderBottom: '1px solid var(--color-border-paper)' }}>
                <input
                  ref={threadSearchInputRef}
                  value={threadSearchQuery}
                  onChange={(event) => setThreadSearchQuery(event.target.value)}
                  placeholder={t('chat.search.placeholder')}
                  aria-label={t('chat.search.ariaLabel')}
                  autoComplete="off"
                  style={{ minWidth: 0, flex: 1, height: '100%', border: 'none', background: 'transparent', color: 'var(--color-text-primary)', outlineOffset: '-3px', fontSize: '1.18rem', fontWeight: 600, fontFamily: 'inherit' }}
                />
                <button
                  type="button"
                  title={t('chat.history.close')}
                  aria-label={t('chat.search.closeAria')}
                  onClick={() => setThreadSearchOpen(false)}
                  style={{ width: '2rem', height: '2rem', border: 'none', borderRadius: '0.5rem', background: 'transparent', color: 'var(--color-text-muted)', cursor: 'pointer', display: 'grid', placeItems: 'center', flexShrink: 0 }}
                >
                  <IconX style={{ width: '1.05rem', height: '1.05rem' }} />
                </button>
              </div>

              <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: trimmedThreadSearchQuery ? '1rem 0.75rem' : '0.75rem' }}>
                {trimmedThreadSearchQuery ? (
                  <>
                    {isSearchingThreads ? (
                      <div style={{ padding: '0.8rem 1rem', color: 'var(--color-text-muted)', fontSize: '0.86rem' }}>{t('chat.search.searching')}</div>
                    ) : null}
                    {threadSearchError ? <div role="status" style={{ padding: '0.8rem 1rem', color: 'var(--color-state-error)', fontSize: '0.86rem' }}>{t('chat.activity.historyFailed')}</div> : null}
                    {!isSearchingThreads && !threadSearchError && threadSearchResults.length === 0 ? (
                      <div style={{ padding: '0.8rem 1rem', color: 'var(--color-text-muted)', fontSize: '0.86rem' }}>{t('chat.search.noResults')}</div>
                    ) : null}
                    {threadSearchResults.map((thread) => {
                      const matchExcerpt = thread.match?.excerpt?.trim();
                      const isActive = thread.id === activeThreadId;
                      return (
                        <button
                          key={thread.id}
                          type="button"
                          onClick={() => handleSelectThread(thread.id)}
                          style={{ width: '100%', minHeight: matchExcerpt ? '4.35rem' : '3.3rem', border: 'none', borderRadius: '0.75rem', background: isActive ? 'var(--color-bg-hover)' : 'transparent', color: 'var(--color-text-primary)', cursor: 'pointer', display: 'grid', gridTemplateColumns: '1.8rem minmax(0, 1fr) auto', alignItems: 'center', gap: '0.75rem', padding: '0.68rem 0.9rem', textAlign: 'left', transition: 'background 0.12s ease' }}
                          title={thread.title ?? t('chat.history.fallbackTitle')}
                          onMouseEnter={(event) => { event.currentTarget.style.background = 'var(--color-bg-hover)'; }}
                          onMouseLeave={(event) => { event.currentTarget.style.background = isActive ? 'var(--color-bg-hover)' : 'transparent'; }}
                        >
                          <IconMessageCircle style={{ width: '1.28rem', height: '1.28rem', color: 'var(--color-text-primary)' }} />
                          <span style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '0.18rem' }}>
                            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '1rem', fontWeight: 600 }}>{thread.title ?? t('chat.history.fallbackTitle')}</span>
                            {matchExcerpt ? (
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--color-text-secondary)', fontSize: '0.86rem', lineHeight: 1.35 }}>{matchExcerpt}</span>
                            ) : null}
                          </span>
                          <span style={{ color: 'var(--color-text-muted)', fontSize: '0.82rem', whiteSpace: 'nowrap', alignSelf: matchExcerpt ? 'center' : 'center' }}>{formatThreadDateLabel(thread.updated_at, t, i18n.language)}</span>
                        </button>
                      );
                    })}
                  </>
                ) : (
                  <>
                    {defaultThreadGroups.length === 0 ? (
                      <div style={{ padding: '1rem 0.25rem', color: 'var(--color-text-muted)', fontSize: '0.86rem' }}>{t('chat.history.empty')}</div>
                    ) : null}

                    {defaultThreadGroups.map((group) => (
                      <div key={group.label} style={{ paddingTop: '1rem' }}>
                        <div style={{ padding: '0 1rem 0.45rem', color: 'var(--color-text-muted)', fontSize: '0.82rem', fontWeight: 600 }}>{group.label}</div>
                        {group.threads.map((thread) => {
                          const isActive = thread.id === activeThreadId;
                          return (
                            <button
                              key={thread.id}
                              type="button"
                              onClick={() => handleSelectThread(thread.id)}
                              style={{ width: '100%', height: '2.8rem', border: 'none', borderRadius: '0.75rem', background: isActive ? 'var(--color-bg-hover)' : 'transparent', color: 'var(--color-text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.78rem', padding: '0 1rem', textAlign: 'left', transition: 'background 0.12s ease' }}
                              title={thread.title ?? t('chat.history.fallbackTitle')}
                              onMouseEnter={(event) => { event.currentTarget.style.background = 'var(--color-bg-hover)'; }}
                              onMouseLeave={(event) => { event.currentTarget.style.background = isActive ? 'var(--color-bg-hover)' : 'transparent'; }}
                            >
                              <IconMessageCircle style={{ width: '1.18rem', height: '1.18rem', flexShrink: 0, color: 'var(--color-text-primary)' }} />
                              <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '0.96rem', fontWeight: 600 }}>{thread.title ?? t('chat.history.fallbackTitle')}</span>
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </>
                )}
              </div>
            </section>
          </div>
        ) : null}

        {workspaceEnabled ? (
          <FileSidebar sessionId={activeThreadId ?? ''} open={fileSidebarOpen} onClose={() => {
            setFileSidebarOpen(false);
            moreTriggerRef.current?.focus({preventScroll: true});
          }} />
        ) : null}

        {activeThreadId ? (
          <SubagentSidebar
            threadId={activeThreadId}
            open={subagentSidebarOpen && !sideTaskThreadId && !scheduledTaskDetail}
            onClose={() => setSubagentSidebarOpen(false)}
          />
        ) : null}

        {sideTaskThreadId ? <TaskSessionSidebar threadId={sideTaskThreadId} onClose={closeSideTask} onOpenTaskThread={(taskThreadId) => {
          setThreadSidebarOpen(false);
          setFileSidebarOpen(false);
          setSubagentSidebarOpen(false);
          setScheduledTaskDetail(null);
          setSideTaskThreadId(taskThreadId);
          const url = new URL(window.location.href);
          url.searchParams.set('task_thread', taskThreadId);
          window.history.replaceState(window.history.state, '', url);
        }} onNavigateThread={(taskThreadId) => {
          closeSideTask();
          handleSelectThread(taskThreadId);
        }} onOpenReflectionSection={(section) => openDreamRun(storyWorkspaceAnalysisSectionPath(section))} /> : null}

        {scheduledTaskDetail ? <ScheduledTaskDetailSidebar
          taskId={scheduledTaskDetail.taskId}
          snapshot={scheduledTaskDetail.snapshot}
          onClose={closeTaskDetail}
          onOpenThread={(threadId) => {
            taskOriginRef.current = null;
            setScheduledTaskDetail(null);
            handleSelectThread(threadId);
          }}
        /> : null}

        <ChatShareDialog
          manageFocus
          open={shareDialogOpen}
          linkOption={<ShareLinkOption key={activeThreadId ?? 'none'} sourceId={activeThreadId ?? ''} onBusyChange={setShareLinkBusy} disabled={!activeThreadId || shareExporting || shareDownloading} create={(key, signal) => publishChatShare(activeThreadId!, key, fetch, signal)}/>}
          threadTitle={threads.find((thread) => thread.id === activeThreadId)?.title ?? null}
          exporting={shareExporting}
          exportFailed={shareExportFailed}
          canExport={Boolean(activeThreadId) && !shareLinkBusy}
          preview={sharePreview}
          downloading={shareDownloading}
          progress={shareProgress}
          onClose={handleCloseShareDialog}
          onExportImage={() => void handleExportShareImage()}
          onDownloadPreview={() => void handleDownloadSharePreview()}
          onDiscardPreview={handleDiscardSharePreview}
        />
      </div>
  );
}

function ChatViewShell(props: ChatViewProps) {
  const [landingTab, setLandingTab] = useState<ChatLandingTab>(props.landingTab ?? 'history');
  const [shellRetryNonce, setShellRetryNonce] = useState(0);

  useEffect(() => {
    setLandingTab(props.landingTab ?? 'history');
  }, [props.landingTab]);

  const handleSelectLandingTab = useCallback((tab: ChatLandingTab) => {
    setLandingTab(tab);
  }, []);

  const handleRecoverLandingTab = useCallback((tab: ChatLandingTab) => {
    setLandingTab(tab);
    setShellRetryNonce((value) => value + 1);
  }, []);

  const handleRetryShell = useCallback(() => {
    setShellRetryNonce((value) => value + 1);
  }, []);

  const handleReloadShell = useCallback(() => {
    window.location.reload();
  }, []);

  return (
    <ChatShellBoundary
      key={shellRetryNonce}
      fallback={(error) => (
        <ChatShellError
          error={error}
          landingTab={landingTab}
          isMobile={props.isMobile}
          onSelectLandingTab={handleRecoverLandingTab}
          onRetry={handleRetryShell}
          onReload={handleReloadShell}
        />
      )}
    >
      <ChatViewContent
        {...props}
        landingTab={isReactNativeHost() ? 'history' : landingTab}
        onLandingTabChange={handleSelectLandingTab}
      />
    </ChatShellBoundary>
  );
}

export default function ChatView(props: ChatViewProps) {
  return (
    <WorkspaceProvider>
      <ChatViewShell {...props} />
    </WorkspaceProvider>
  );
}
