// [Sync] 2026-12-20: Save edits to the prior diary before applying the first mood of a new day.
// [Sync] 2026-12-20: Mount writable diary cells and tools only after the initial note belongs to this editor.
// [Sync] 2026-12-20: Scope inline turns to the saved note and append completed replies to the live card.
// [Sync] 2026-12-20: Bind Web Writing chat to the opened note and reuse the saved snapshot check from the native document.
// [Sync] 2026-12-20: Identify each writing paragraph independently of its text or placeholder.
// [Sync] 2026-12-19: Scope Calendar and voice sources to the account. Catalog ownership is independent of preference response order.
// [Sync] 2026-12-18: Keep pending writing jumps and source reads with their visible page, account and unchanged editor.
// [Sync] 2026-12-18: Scope writing feedback and More visibility to the active account, route and entry.
// [Sync] 2026-12-18: Keep account prompts, settings return and writing comments scoped to the current screen.
// [Sync] 2026-11-25: insert a named text reference through the existing Session save.
// [Sync] 2026-11-25: insert explicitly confirmed Calendar references with their matching titles into the current journal.
// [Sync] 2026-11-24: show URL-derived Notion articles and resume the last prose cell from blank notebook paper.
// [Sync] 2026-11-12: expose frozen text-only note sharing from the original Writing toolbars.
// [Sync] 2026-11-03: scope retained Chat to the authenticated user and refresh its reads on route return.
// [Sync] 2026-11-02: adopt display-only Kastention naming; existing behavior and technical identities remain.
// [Sync] 2026-11-01: prepare Session-bound saved Writing snapshots for native Chat and expose existing linked actions on touch screens.
// [Sync] 2026-11-01: mobile Writing uses one-row prose, explicit keyboard focus, shared line geometry and the original chooser/persistence.
// [Sync] 2026-10-29: wait for the original Cookie/CSRF session before submitting the MCP OAuth callback.
// [Sync] 2026-10-29: expose the original Writing canvas as a local editor document; RN owns cross-page navigation and Web defaults retain the complete shell.
// [Sync] 2026-10-14: pass the account timezone to analysis report history and reading.
// [Sync] 2026-10-27: keep Device Flow outside the RN host while retaining normal Web authentication.
// [Sync] 2026-10-07: login/import cleanup uses the explicit key list and retains browser language/theme.
// [Sync] 2026-10-05: Calendar delegates Notion recovery to the canonical Settings Resources route without changing Chat handoff.
// [Sync] 2026-09-14: local import cleanup no longer preserves retired OAuth storage; BFF Cookie owns authentication.
// [Sync] 2026-09-28: open a scheduled task's persisted target Thread through the mounted ChatView navigation props.
// [Sync] 2026-09-29: expose the shared Calendar date workspace from the existing 44px mobile Writing toolbar.
// [Sync] 2026-09-29: hand Calendar task drafts to a fresh canonical Chat composer without auto-sending them.
// [Input] Consume React hooks, editor engine modules, app views/components, auth/session hooks, storage utilities, and API helpers.
// [Output] Render the authenticated Story Workspace shell, writing canvas, and canonical Chat surfaces.
// [Pos] frontend app-root node in frontend/app/_dream
// [Sync] 2026-09-06: own the canonical browser application beneath the private, non-route app/_dream tree.
// [Sync] 2026-05-25: remove ChatView settings-navigation prop after left chat nav Settings button deletion.
// [Sync] 2026-05-29: pass state as editorState prop to ChatView so agent receives current EditorState snapshot.
// [Sync] 2026-05-29: add handleEditorWriteConfirmed callback; reloads session from DB after agent MCP write tool approved.
// [Sync] 2026-05-29: keep ChatView mounted after first open so chat state survives app view switches.
// [Sync] 2026-05-29: listen for editor:jump-to-cell custom event; switch to writing view and scroll+focus target textarea.
// [Sync] 2026-06-14: replace 2s MCP write blind wait with Edit Session SSE event sync plus timeout fallback.
// [Sync] 2026-08-13: persist the current Editor Session before Chat sends its
//                    snapshot to an Agent that may invoke database-backed MCP writes.
// [Sync] 2026-08-14: route Deck selection to canonical Story Workspace Chat
//                    with stable Deck/Agent intent; mode is re-read from the server.
// [Sync] 2026-08-15: notify the mounted Story Workspace router after Deck-to-Chat
//                    pushState so the visible page and URL change in the same interaction.
// [Sync] 2026-05-30: fix handleAgentSelect to focus text cell after inserted widget; fixes "cannot insert cells after widget" bug.
// [Sync] 2026-05-30: restore inline Deck chat — handleAgentSelect inserts widget, stays in writing view; handleChatSend uses chatWithVoice with full context (allText, metaPrompt, statePrompt); "Chat →" button available when thread exists.
// [Sync] 2026-06-01: pass state as editorState to chatWithVoiceSSE in handleChatSend so inline widget agent receives editor_state.
// [Sync] 2026-06-01: pass current user_session.labels into StateChooser for writing-session metadata display.
// [Sync] 2026-05-29: fix bottom stats bar background from hardcoded #fafafa to var(--color-bg-paper) to match writing area.
// [Sync] 2026-06-23: route /oauth/device/verify to the Device Flow verification page before the main app shell.
// [Sync] 2026-07-04: add Resource Connector view entry and mobile/desktop navigation affordance.
// [Sync] 2026-07-05: make the connector viewport scrollable inside the fixed app shell so resource selection and source cards remain reachable.
// [Sync] 2026-07-07: route the connector entry into ChatView so the connector workbench lives under the chat shell instead of a standalone page.
// [Sync] 2026-07-07: mount ChatView in a fixed flex viewport so embedded connector panels cannot force page-level overflow.
// [Sync] 2026-07-08: route Connector navigation to Settings resource-link management and keep Chat on the lightweight landing panel only.
// [Sync] 2026-08-14: replace the authenticated root entry with canonical Story Workspace Chat
//                    while preserving explicit deep links and browser history semantics.
// [Sync] 2026-08-14: defer authenticated Deck voice loading until registration/login completes.
// [Sync] 2026-08-16: restore the pre-01a00576 Deck maintenance popup handoff to canonical Chat.
// [Sync] 2026-08-16: route Deck settings through Settings / Work and provide the Work-owned management instance.
// [Sync] 2026-08-16: make the Deck-home Settings action navigate directly to Settings / Work.
// [Sync] 2026-08-17: carry Deck preview example copy into the new Chat draft without URL persistence or auto-send.
// [Sync] 2026-08-20: route actor-owned Claude MCP cards into a refresh-stable capability detail workbench.
// [Sync] 2026-08-25: render the MCP OAuth callback entirely in the SPA so its
//                    one-time code/state never reaches Dream backend access logs.
// [Sync] 2026-08-25: submit the same-origin MCP OAuth callback automatically by non-secret operation ID; users never copy authorization URLs.
// [Sync] 2026-08-31: remove the standalone legacy app-view path; authenticated navigation stays in StoryWorkspaceSidebar, and Writing's existing ChatWidgetUI layout opens linked Threads in a resizable right-side ChatView.
// [Sync] 2026-08-31: pass enabled Voice configs to historical comment chat and stream Writing inspiration deltas in place.
// [Sync] 2026-08-31: reconcile connector detail state on every Story Workspace route change.
// [Sync] 2026-09-01: completed Editor jumps activate their exact persisted
//                    Editor Session before canonical Writing focuses the target cell.
// [Sync] 2026-09-01: replace debounced random-Voice inspiration with explicit,
//                    persistent WritingSuggestionCells on one Session-owned Thread.
// [Sync] 2026-09-01: expose regeneration only on the latest Writing suggestion Cell.
// [Sync] 2026-09-05: use a framework-neutral public asset URL for the Next/Vite compatibility shell.
import { BRAND_NAME, BRAND_BANNER_PATH } from './constants/brand';
import React, { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import NoteShareDialog, {type NoteShareActions} from './components/notes/NoteShareDialog';
import {projectNote, type NoteShareSource} from './components/notes/noteShare';
import {IconChevronLeft, IconShare} from './components/chat/Icons';
import type { Commentor, EditorState, TextCell, WritingSuggestionCell as WritingSuggestionCellData } from './engine/EditorEngine';
import { ChatWidget } from './engine/ChatWidget';
import type { ChatWidgetData } from './engine/ChatWidget';
import './App.css';
import {
  FaBrain, FaHeart, FaQuestion, FaCloud, FaTheaterMasks, FaEye,
  FaFistRaised, FaLightbulb, FaShieldAlt, FaWind, FaFire, FaCompass,
} from 'react-icons/fa';
import LeftToolbar from './components/LeftToolbar';
import DeckManager from './components/DeckManager';
import CalendarPopup from './components/CalendarPopup';
import { type CalendarEntry } from './utils/calendarStorage';
import CollectionsView from './components/CollectionsView';
import AnalysisView from './components/AnalysisView';
import AgentDropdown from './components/AgentDropdown';
import ChatWidgetUI from './components/ChatWidgetUI';
import StateChooser from './components/StateChooser';
import type { WritingChooserView, WritingContextRequest, WritingContextResult } from './components/Editor/WritingDocument.protocol';
import type { ImportSummary, VoiceConfig } from './api/voiceApi';
import { getBrowserCsrfToken } from './lib/browserSession';
import { getStateConfig } from './utils/voiceStorage';
import { getDefaultVoices, chatWithVoiceSSE, getPreferences, getSession, importLocalData, markFirstLoginCompleted, loadVoicesFromDecks, ensureVoiceThread } from './api/voiceApi';
import { useMobile } from './utils/mobileDetect';
import { CommentGroupCard, commentColors } from './components/CommentCard';
import { findNormalizedPhrase } from './utils/textNormalize';
import { useAuth } from './contexts/AuthContext';
import LoginForm from './components/Auth/LoginForm';
import RegisterForm from './components/Auth/RegisterForm';
import DeviceVerificationPage from './components/Auth/DeviceVerificationPage';
import { LOCAL_IMPORT_CLEANUP_KEYS, STORAGE_KEYS } from './constants/storageKeys';
import { getLocalDayKey, getTodayKeyInTimezone } from './utils/timezone';
import { getEditorStatePersistenceSignature, useSessionLifecycle } from './hooks/useSessionLifecycle';
import { useWritingSuggestions } from './hooks/useWritingSuggestions';
import {
  WritingSuggestionCell,
  WritingSuggestionTrigger,
} from './components/Editor/WritingSuggestionCell';
import { useComments } from './hooks/useComments';
import { useTextCells } from './hooks/useTextCells';
import { useVoiceInput } from './hooks/useVoiceInput';
import Toast from './components/chat/Toast';
import NotebookLines from './components/Editor/NotebookLines';
import NoteNotionTextCell, {type NoteWritingHandle} from './components/notes/NoteNotionTextCell';
import { useEditSessionEvents } from './hooks/useEditSessionEvents';
import ChatView from './components/chat/ChatView';
import { submitClaudeMcpRedirect } from './api/claudeMcpApi';
import {
  forgetClaudeMcpOAuthOperation,
  readClaudeMcpOAuthOperation,
} from './components/claude-mcp/oauthHandoff';
import {
  resolveStoryWorkspacePath,
  STORY_WORKSPACE_PATHS,
  StoryWorkspaceRouter,
  type StoryWorkspaceRoute,
} from './router/story-workspace';
import { StoryWorkspaceSettingsPage } from './views/story-workspace';
import { WritingWorkspaceSplitPane } from './components/story-workspace/layout';
import type { ActiveChatVoice } from './lib/chat-schema';
import {isReactNativeHost} from './platform/mobileHost';
import {
  EDITOR_WRITE_COMPLETED_TOOL_CACHE_MS,
  EDITOR_WRITE_EVENT_FALLBACK_TIMEOUT_MS,
} from './constants/sessionSync';
import {
  parseEditorJumpToCellDetail,
  type EditorJumpToCellDetail,
} from './components/chat/editorWriteTools';

// @@@ Icon map with React Icons
const iconMap = {
  brain: FaBrain,
  heart: FaHeart,
  question: FaQuestion,
  cloud: FaCloud,
  masks: FaTheaterMasks,
  eye: FaEye,
  fist: FaFistRaised,
  lightbulb: FaLightbulb,
  shield: FaShieldAlt,
  wind: FaWind,
  fire: FaFire,
  compass: FaCompass,
};

const LANGUAGE_CODES: Array<'en' | 'zh'> = ['en', 'zh'];
const MCP_OAUTH_CALLBACK_PATH = '/oauth/callback';
let mcpOAuthCallbackSubmission: Promise<void> | null = null;

function submitMcpOAuthCallbackOnce(operationId: string, callbackUrl: string): Promise<void> {
  if (!mcpOAuthCallbackSubmission) {
    mcpOAuthCallbackSubmission = submitClaudeMcpRedirect(operationId, callbackUrl)
      .then(() => {
        forgetClaudeMcpOAuthOperation(operationId);
      });
  }
  return mcpOAuthCallbackSubmission;
}

function McpOAuthCallbackPage() {
  const { isLoading, isAuthenticated } = useAuth();
  const callbackUrl = useRef(window.location.href);
  const [callbackState, setCallbackState] = useState<'submitting' | 'submitted' | 'invalid' | 'failed'>('submitting');
  const query = new URL(callbackUrl.current).searchParams;
  const callbackReady = Boolean(query.get('code') && query.get('state'));

  useEffect(() => {
    document.title = `MCP authorization callback · ${BRAND_NAME}`;
    if (isLoading) return;
    const operationId = readClaudeMcpOAuthOperation();
    if (!isAuthenticated || !callbackReady || !operationId) {
      setCallbackState('invalid');
      return;
    }
    void submitMcpOAuthCallbackOnce(operationId, callbackUrl.current)
      .then(() => {
        setCallbackState('submitted');
        window.setTimeout(() => window.close(), 600);
      })
      .catch(() => setCallbackState('failed'));
  }, [callbackReady, isLoading, isAuthenticated]);

  const title = callbackState === 'submitted'
    ? 'MCP 授权已自动提交'
    : callbackState === 'submitting'
      ? '正在完成 MCP 授权'
      : 'MCP 授权回调失败';

  return (
    <main style={{
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      padding: '24px',
      background: 'var(--color-bg-app)',
      color: 'var(--color-text-primary)',
    }}>
      <section aria-labelledby="mcp-oauth-callback-title" style={{
        width: 'min(100%, 520px)',
        padding: '28px',
        border: '1px solid var(--color-border-paper)',
        borderRadius: '20px',
        background: 'var(--color-bg-paper)',
        boxShadow: '0 18px 50px rgba(0, 0, 0, 0.12)',
      }}>
        <h1 id="mcp-oauth-callback-title" style={{ marginTop: 0 }}>
          {title}
        </h1>
        <p>
          {callbackState === 'submitted'
            ? '授权结果已安全交给 Dream，本页会自动关闭。'
            : callbackState === 'submitting'
              ? 'Dream 正在安全交换凭证；无需复制或粘贴任何地址。'
              : callbackState === 'invalid'
                ? '未找到匹配的 Dream OAuth operation，请关闭本页并重新开始认证。'
                : '授权结果自动提交失败，请关闭本页并在 Dream 重新开始认证。'}
        </p>
      </section>
    </main>
  );
}

function captureImportKeys() {
  return new Map(LOCAL_IMPORT_CLEANUP_KEYS.map(key => [key, localStorage.getItem(key)] as const));
}

function clearUnchangedImportKeys(snapshot: ReturnType<typeof captureImportKeys>) {
  snapshot.forEach((value, key) => {
    if (value !== null && localStorage.getItem(key) === value) localStorage.removeItem(key);
  });
}

type PendingImport = { summary: ImportSummary; snapshot: ReturnType<typeof captureImportKeys> };

// Both prompts require an explicit choice. Native dialog containment keeps focus off the editor.
function EntryPrompt({ title, children, onCancel }: {
  title: string;
  children: React.ReactNode;
  onCancel?: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = React.useId();
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.querySelector('h2')?.focus({preventScroll: true});
    return () => dialog.close();
  }, []);
  return (
    <dialog className="app-entry-prompt" ref={ref} aria-labelledby={titleId}
      onCancel={event => { event.preventDefault(); onCancel?.(); }}>
      <h2 id={titleId} tabIndex={-1}>{title}</h2>
      {children}
    </dialog>
  );
}

// @@@ Main App Component
export interface WritingDocumentHost {
  noteShareActions?: NoteShareActions;
  active:boolean;showEnergyBar:boolean;openChooserNonce?:number;onChooserView?:(view:WritingChooserView)=>void;
  contextRequest?:WritingContextRequest;onContextResult?:(result:WritingContextResult)=>void;
  onOpenThread:(threadId:string,editorSessionId?:string)=>void;onPrepareChat:(input:string)=>void;onOpenResources:()=>void;
}
export default function App({writingDocument}:{writingDocument?:WritingDocumentHost}={}) {
  const isMobile = useMobile();
  const mobileWriting = Boolean(writingDocument) || isMobile;
  const [chooserNavigation, setChooserNavigation] = useState<HTMLDivElement | null>(null);
  const [chooserSurface, setChooserSurface] = useState<HTMLDivElement | null>(null);
  const [chooserExpanded, setChooserExpanded] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [mobileMoreNonce, setMobileMoreNonce] = useState(0);
  const writingHost = useRef(writingDocument);
  writingHost.current = writingDocument;
  const handleChooserView = useCallback((view:WritingChooserView) => {
    setChooserExpanded(view.expanded);
    writingHost.current?.onChooserView?.(view);
  }, []);
  const { isAuthenticated, isLoading, user } = useAuth();
  const isDeviceVerificationRoute = !isReactNativeHost() && window.location.pathname === '/oauth/device/verify';
  const isMcpOAuthCallbackRoute = window.location.pathname === MCP_OAUTH_CALLBACK_PATH;
  const { i18n } = useTranslation();
  const writingBottomPadding = isMobile
    ? 'calc(env(safe-area-inset-bottom, 0px) + 12px)'
    : '41px';

  // @@@ Auth screen state
  const [authScreen, setAuthScreen] = useState<'login' | 'register'>('login');
  const [showMigrationDialog, setShowMigrationDialog] = useState(false);
  const [migrationAction, setMigrationAction] = useState<'import' | 'skip' | null>(null);
  const [migrationError, setMigrationError] = useState('');
  const migrationBusy = useRef(false);
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(null);
  const sessionScope = getBrowserCsrfToken();
  const account = useMemo(() => ({ id: user?.id, sessionScope, isAuthenticated }), [user?.id, sessionScope, isAuthenticated]);
  const activeAccount = useRef<typeof account | null>(account);
  const stillCurrent = useCallback(() =>
    activeAccount.current === account && account.sessionScope === getBrowserCsrfToken(), [account]);
  useLayoutEffect(() => {
    activeAccount.current = account;
    setWritingChatSource(null);
    setMobileMoreOpen(false);
    setShowCalendarPopup(false);
    migrationBusy.current = false;
    setShowMigrationDialog(false);
    setPendingImport(null);
    setMigrationAction(null);
    setMigrationError('');
    return () => { activeAccount.current = null; };
  }, [account]);
  const currentLanguage = (i18n.language || 'en').split('-')[0];
  const [showEnergyBar, setShowEnergyBar] = useState(() => {
    const stored = localStorage.getItem('show-energy-bar');
    return stored ? stored === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem('show-energy-bar', String(showEnergyBar));
  }, [showEnergyBar]);
  const handleUILanguageChange = useCallback((code: string) => {
    if (code !== currentLanguage) {
      i18n.changeLanguage(code);
    }
  }, [currentLanguage, i18n]);

  const [chatRouteActive,setChatRouteActive] = useState(()=> (resolveStoryWorkspacePath(window.location.pathname,window.location.search)?.route??'chat')==='chat');
  const [writingRouteActive, setWritingRouteActive] = useState(() => (
    Boolean(writingDocument) || resolveStoryWorkspacePath(window.location.pathname, window.location.search)?.route === 'writing'
  ));
  const [connectorSettingsFocusNonce, setConnectorSettingsFocusNonce] = useState(0);
  const [chatLandingTab] = useState<'history' | 'dreams'>('history');
  const lastWritingCell = useRef<NoteWritingHandle>(null);
  const [showCalendarPopup, setShowCalendarPopup] = useState(false);
  useEffect(()=>{if(writingDocument)setShowEnergyBar(writingDocument.showEnergyBar);},[writingDocument?.showEnergyBar]);

  const [catalogVoices, setCatalogVoices] = useState<Record<string, VoiceConfig> | null>(null);
  const [preferredVoices, setPreferredVoices] = useState<Record<string, VoiceConfig>>({});
  const [defaultVoices, setDefaultVoices] = useState<Record<string, VoiceConfig>>({});
  // A confirmed empty catalog after maintenance is authoritative. Only an
  // initially empty catalog falls back to this account's preferences or defaults.
  const voiceConfigs = catalogVoices ?? (Object.keys(preferredVoices).length ? preferredVoices : defaultVoices);
  // [Sync] 2026-07-08: track whether the dedicated Notion "具体配置页面" is open; navigating into it
  //                    replaces the whole Settings viewport instead of expanding inline within the
  //                    resource-link card, matching the connector interaction design's page navigation.
  const [showNotionConnectorDetail, setShowNotionConnectorDetail] = useState(false);
  const [claudeMcpDetailServerName, setClaudeMcpDetailServerName] = useState<string | null>(() => {
    const query = new URLSearchParams(window.location.search);
    return query.get('tab') === 'resources' ? query.get('mcp-server') : null;
  });

  useLayoutEffect(() => {
    if (writingDocument || !isAuthenticated || isDeviceVerificationRoute || isMcpOAuthCallbackRoute) return;
    const currentMatch = resolveStoryWorkspacePath(window.location.pathname, window.location.search);
    if (window.location.pathname !== '/' && currentMatch) return;
    window.history.replaceState(
      { inkDreamView: 'story-workspace' },
      '',
      STORY_WORKSPACE_PATHS.chat,
    );
    setWritingRouteActive(false);
  }, [isAuthenticated, isDeviceVerificationRoute, isMcpOAuthCallbackRoute, writingDocument]);

  const openNotionConnectorDetail = useCallback(() => {
    setClaudeMcpDetailServerName(null);
    setShowNotionConnectorDetail(true);
  }, []);

  const closeNotionConnectorDetail = useCallback(() => {
    setShowNotionConnectorDetail(false);
    setConnectorSettingsFocusNonce((value) => value + 1);
  }, []);

  const openClaudeMcpDetail = useCallback((serverName: string) => {
    const search = new URLSearchParams({ tab: 'resources', 'mcp-server': serverName });
    window.history.pushState(
      { inkDreamView: 'story-workspace', claudeMcpServerName: serverName },
      '',
      `${STORY_WORKSPACE_PATHS['settings-work']}?${search.toString()}`,
    );
    setShowNotionConnectorDetail(false);
    setClaudeMcpDetailServerName(serverName);
  }, []);

  const closeClaudeMcpDetail = useCallback(() => {
    window.history.pushState(
      { inkDreamView: 'story-workspace' },
      '',
      `${STORY_WORKSPACE_PATHS['settings-work']}?tab=resources`,
    );
    setClaudeMcpDetailServerName(null);
    setConnectorSettingsFocusNonce((value) => value + 1);
  }, []);

  useEffect(() => {
    const syncClaudeMcpDetailFromLocation = () => {
      const query = new URLSearchParams(window.location.search);
      const serverName = query.get('tab') === 'resources' ? query.get('mcp-server') : null;
      setClaudeMcpDetailServerName(serverName);
      if (serverName) setShowNotionConnectorDetail(false);
    };
    window.addEventListener('popstate', syncClaudeMcpDetailFromLocation);
    return () => window.removeEventListener('popstate', syncClaudeMcpDetailFromLocation);
  }, []);

  const handleStoryWorkspaceRouteChange = useCallback((route: StoryWorkspaceRoute) => {
    setWritingRouteActive(route === 'writing');
    setChatRouteActive(route === 'chat');
    if (route !== 'writing') setWritingChatSource(null);
    setShowNotionConnectorDetail(false);
    const query = new URLSearchParams(window.location.search);
    const serverName = route === 'settings-work' && query.get('tab') === 'resources'
      ? query.get('mcp-server')
      : null;
    setClaudeMcpDetailServerName(serverName);
  }, []);

  const browserTimezone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch {
      return 'UTC';
    }
  }, []);
  const [stateConfig, setStateConfig] = useState(() => getStateConfig());
  const [noteShare, setNoteShare] = useState<NoteShareSource | null>(null);

  const composingTextCells = useRef<ReadonlySet<string>>(new Set());
  const hasPendingInput = useCallback((draft: EditorState) =>
    draft.cells.some(cell => composingTextCells.current.has(cell.id)), []);
  const {
    engineRef,
    diaryReady,
    isPendingBlank,
    state,
    setState,
    currentSessionLabels,
    setCurrentSessionLabels,
    selectedState,
    setSelectedState,
    selectedStateLoading,
    userTimezone,
    handleSaveToday: saveToday,
    saveSessionToDatabase,
    ensureSessionPersistedForAgent,
    loadPersistedEditorSession,
    startDetachedBlankSession,
    handleNewSession,
    confirmStartFresh
  } = useSessionLifecycle({
    hasPendingInput,
    account,
    browserTimezone,
    setVoiceConfigs: setPreferredVoices,
    setStateConfig
  });

  const savedWritingSnapshot = useCallback(async (sessionId: string) => {
    const engine = engineRef.current;
    const current = engine?.getState();
    if (!stillCurrent() || !isAuthenticated || !sessionId || !current || current.id !== sessionId || hasPendingInput(current)) {
      throw new Error('Writing Session unavailable');
    }
    const snapshot = JSON.parse(JSON.stringify(current)) as EditorState;
    await ensureSessionPersistedForAgent(sessionId);
    const live = engineRef.current?.getState();
    if (!stillCurrent() || engine !== engineRef.current || !live || live.id !== sessionId || hasPendingInput(live)
      || getEditorStatePersistenceSignature(live) !== getEditorStatePersistenceSignature(snapshot)) {
      throw new Error('Writing Session changed during preparation');
    }
    return snapshot as unknown as Record<string, unknown>;
  }, [engineRef, ensureSessionPersistedForAgent, hasPendingInput, isAuthenticated, stillCurrent]);

  useEffect(() => {
    const request = writingHost.current?.contextRequest;
    if (!request) return;
    let cancelled = false;
    void (async () => {
      try {
        const editorState = await savedWritingSnapshot(request.sessionId);
        if (!cancelled) writingHost.current?.onContextResult?.({...request,type:'chat-context',editorState});
      } catch {
        if (!cancelled) writingHost.current?.onContextResult?.({...request,type:'chat-context-error',code:engineRef.current?.getState().id===request.sessionId?'save-failed':'session-changed'});
      }
    })();
    return () => { cancelled = true; };
  }, [writingDocument?.contextRequest?.requestId, engineRef, savedWritingSnapshot]);

  // @@@ Chat widget state
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ x: 0, y: 0 });
  const [dropdownTriggerCellId, setDropdownTriggerCellId] = useState<string | null>(null);
  /** Per-widget streaming state: text response + reasoning/thinking deltas. */
  const [chatStreaming, setChatStreaming] = useState<Map<string, { text: string; reasoning: string; reasoningDone: boolean }>>(new Map());
  /** @@@ Thread to open in ChatView (set when navigating from Deck or editor widget). */
  const [requestedChatThreadId, setRequestedChatThreadId] = useState<string | undefined>(undefined);
  /** Bump for repeated requests to reopen/reconnect the same Chat thread. */
  const [requestedChatThreadNonce, setRequestedChatThreadNonce] = useState(0);
  const [requestedChatDeck, setRequestedChatDeck] = useState<{
    deckId: string;
    agentId?: string;
    input?: string;
    nonce: number;
  } | undefined>(undefined);
  const [requestedChatInput, setRequestedChatInput] = useState<{ input: string; nonce: number } | undefined>(undefined);
  /** @@@ Active deck voice shown in ChatView top-right badge; carries system prompt forwarded to the agent. */
  const [activeChatVoice, setActiveChatVoice] = useState<ActiveChatVoice | undefined>(undefined);
  const [writingChatSource, setWritingChatSource] = useState<{threadId: string; sessionId?: string; trigger?: HTMLButtonElement} | null>(null);
  const prepareWritingContext = useCallback(async () => {
    if (!writingChatSource?.sessionId || writingChatSource.sessionId !== state?.id
      || writingChatSource.threadId !== requestedChatThreadId) {
      throw new Error('Writing chat source changed');
    }
    return savedWritingSnapshot(writingChatSource.sessionId);
  }, [writingChatSource, state?.id, requestedChatThreadId, savedWritingSnapshot]);

  // @@@ Warning dialog state
  const [showWarning, setShowWarning] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);  // @@@ Track scroll container for position preservation
  const savedScrollTop = useRef<number>(0);  // @@@ Save scroll position across re-renders

  // @@@ Comment alignment state
  const [commentsAligned, setCommentsAligned] = useState(false);

  const { generateSuggestion, retrySuggestion } = useWritingSuggestions({
    engineRef,
    sessionId: state?.id ?? null,
    selectedState: state?.selectedState ?? selectedState,
    persistSession: saveSessionToDatabase,
  });
  const latestWritingSuggestionCellId = state?.cells.reduce<string | null>(
    (latestId, cell) => (cell.type === 'writing-suggestion' ? cell.id : latestId),
    null,
  ) ?? null;

  // @@@ Text cell management (IME, refs, dropdown helpers)
  const {
    localTexts,
    composingCells,
    textareaRefs,
    refsReady,
    setRefsReady,
    handleTextChange,
    handleCompositionStart,
    handleCompositionEnd,
    handlePaste,
    handleKeyDown: handleTextCellKeyDown,
    createTextareaRef,
  } = useTextCells({
    engineRef,
    state,
    dropdownVisible,
    dropdownTriggerCellId,
    trackLayout: mobileWriting,
    scrollContainerRef,
    onDropdownClose: () => {
      setDropdownVisible(false);
      setDropdownTriggerCellId(null);
    }
  });

  useLayoutEffect(() => {
    composingTextCells.current = composingCells;
  }, [composingCells]);

  const [writingNotice, setWritingNotice] = useState<{
    key: 'saved' | 'changed' | 'openFailed' | 'openChanged' | 'saveFailed' | 'signInToSave' | 'signInToSpeak';
    sequence: number;
  } | null>(null);
  const saveSequence = useRef(0);
  const creatingNote = useRef<number | null>(null);
  const dismissWritingNotice = useCallback(() => setWritingNotice(null), []);
  useLayoutEffect(() => {
    saveSequence.current += 1;
    creatingNote.current = null;
    setWritingNotice(null);
  }, [account, writingRouteActive, writingDocument?.active, state?.id]);
  useLayoutEffect(() => {
    if (!writingRouteActive || !mobileWriting) setMobileMoreOpen(false);
  }, [writingRouteActive, mobileWriting]);
  const promptVoiceLogin = useCallback(() => {
    setWritingNotice({key: 'signInToSpeak', sequence: ++saveSequence.current});
  }, []);
  const { userTalking, handleToggleTalking } = useVoiceInput({
    engineRef,
    textareaRefs,
    isAuthenticated,
    onSignInRequired: promptVoiceLogin,
  });

  // @@@ Comment management (grouping, navigation, chat)
  const {
    commentGroups,
    groupPages,
    handleGroupNavigate,
    expandedCommentId,
    setExpandedCommentId,
    mobileActiveComment,
    handleCursorChange,
    handleCommentStar,
    handleCommentKill,
    handleCommentChatSend,
    commentChatProcessing,
  } = useComments({
    state,
    textareaRefs,
    refsReady,
    selectedState,
    stateConfig,
    isMobile,
    engineRef,
    voiceConfigs,
  });

  const pendingEditorWriteFallbacksRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const completedEditorWriteToolIdsRef = useRef<Set<string>>(new Set());
  const completedEditorWriteCleanupRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const rememberCompletedEditorWriteTool = useCallback((toolCallId: string) => {
    completedEditorWriteToolIdsRef.current.add(toolCallId);

    const existingTimer = completedEditorWriteCleanupRef.current.get(toolCallId);
    if (existingTimer) clearTimeout(existingTimer);

    const cleanupTimer = setTimeout(() => {
      completedEditorWriteToolIdsRef.current.delete(toolCallId);
      completedEditorWriteCleanupRef.current.delete(toolCallId);
    }, EDITOR_WRITE_COMPLETED_TOOL_CACHE_MS);
    completedEditorWriteCleanupRef.current.set(toolCallId, cleanupTimer);
  }, []);

  const editorReadSequence = useRef(0);
  const reloadEditorSessionFromDatabase = useCallback(async (sessionId: string) => {
    const engine = engineRef.current;
    if (!isAuthenticated || !stillCurrent() || !engine || engine.getState().id !== sessionId) return;
    const sequence = ++editorReadSequence.current;
    const signature = getEditorStatePersistenceSignature(engine.getState());
    const current = () => sequence === editorReadSequence.current && stillCurrent()
      && engineRef.current === engine && engine.getState().id === sessionId;
    try {
      const sessionData = await getSession(sessionId);
      if (!current() || sessionData.id !== sessionId || !sessionData.editor_state) return;
      if (hasPendingInput(engine.getState()) || getEditorStatePersistenceSignature(engine.getState()) !== signature) return;
      const refreshed: EditorState = {...sessionData.editor_state, id: sessionId};
      engine.loadState(refreshed, { source: 'remote' });
      setState({ ...engine.getState() });
      setCurrentSessionLabels(sessionData.labels);
      setRefsReady(prev => prev + 1);
    } catch (error) {
      if (current()) console.error('Failed to reload editor state after agent write:', error);
    }
  }, [engineRef, hasPendingInput, isAuthenticated, setCurrentSessionLabels, setRefsReady, setState, stillCurrent]);

  useEditSessionEvents(isAuthenticated, {
    onEvent: (event) => {
      if (event.type !== 'session_updated' || event.source !== 'agent' || !event.sessionId) {
        return;
      }

      if (event.toolCallId) {
        const pendingTimeout = pendingEditorWriteFallbacksRef.current.get(event.toolCallId);
        if (pendingTimeout) {
          clearTimeout(pendingTimeout);
          pendingEditorWriteFallbacksRef.current.delete(event.toolCallId);
        }
        rememberCompletedEditorWriteTool(event.toolCallId);
      }

      void reloadEditorSessionFromDatabase(event.sessionId);
    },
  });

  useEffect(() => {
    const pendingFallbacks = pendingEditorWriteFallbacksRef.current;
    const completedCleanup = completedEditorWriteCleanupRef.current;
    const completedToolIds = completedEditorWriteToolIdsRef.current;

    return () => {
      pendingFallbacks.forEach((timer) => clearTimeout(timer));
      pendingFallbacks.clear();
      completedCleanup.forEach((timer) => clearTimeout(timer));
      completedCleanup.clear();
      completedToolIds.clear();
    };
  }, [account]);

  const energyThreshold = 50;
  const appliedComments = state?.commentors.filter(c => c.appliedAt) ?? [];
  const lastEntry = state?.weightPath[state.weightPath.length - 1];
  const currentEnergy = lastEntry?.energy || 0;
  const usedEnergy = appliedComments.length * energyThreshold;
  const unusedEnergy = currentEnergy - usedEnergy;
  const safeUnusedEnergy = Math.max(unusedEnergy, 0);
  const energyLevel = Math.floor(safeUnusedEnergy / energyThreshold);
  const energyRemainder = safeUnusedEnergy % energyThreshold;
  const [energyPulseKey, setEnergyPulseKey] = useState(0);
  const energyLevelRef = useRef(0);
  const [showFullEnergy, setShowFullEnergy] = useState(false);
  const fullEnergyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const energyProgress = showFullEnergy ? 1 : energyRemainder / energyThreshold;

  useEffect(() => {
    const prevLevel = energyLevelRef.current;
    if (energyLevel > prevLevel) {
      setEnergyPulseKey((key) => key + 1);
      setShowFullEnergy(true);
      if (fullEnergyTimeoutRef.current) {
        clearTimeout(fullEnergyTimeoutRef.current);
      }
      fullEnergyTimeoutRef.current = setTimeout(() => {
        setShowFullEnergy(false);
      }, 200);
    }
    energyLevelRef.current = energyLevel;
  }, [energyLevel]);

  useEffect(() => {
    return () => {
      if (fullEnergyTimeoutRef.current) {
        clearTimeout(fullEnergyTimeoutRef.current);
      }
    };
  }, []);

  // @@@ CRITICAL: Resize textareas then restore scroll position
  // Order matters: resize first (changes content height), then restore scroll
  // Triggers: on mount (refsReady) and when cells added/deleted (cells.length)
  useLayoutEffect(() => {
    // 1. Resize textareas first (if refs are ready)
    if (refsReady > 0) {
      textareaRefs.current.forEach((textarea) => {
        textarea.style.height = 'auto';
        textarea.style.height = textarea.scrollHeight + 'px';
      });
    }

    // 2. Then restore scroll position (after heights are correct)
    if (scrollContainerRef.current && savedScrollTop.current > 0) {
      scrollContainerRef.current.scrollTop = savedScrollTop.current;
    }
  }, [refsReady, state?.cells.length]);

  // @@@ Trigger re-render when returning to the Story Workspace writing route.
  useEffect(() => {
    if (writingRouteActive) {
      // Force re-render to recalculate comment positions
      setRefsReady(prev => prev + 1);
    }
  }, [writingRouteActive]);

  // @@@ Force recalculation when selectedState changes (StateChooser height changes)
  useEffect(() => {
    if (selectedState) {
      // Small delay to ensure StateChooser has collapsed and DOM has settled
      const timer = setTimeout(() => {
        setRefsReady(prev => prev + 1);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [selectedState]);


  // Clear the previous owner's editor projection without changing any stored configuration.
  const voiceRead = useRef(0);
  useLayoutEffect(() => {
    voiceRead.current++;
    setCatalogVoices(null);
    setPreferredVoices({});
    setDefaultVoices({});
    engineRef.current?.setVoiceConfigs({});
  }, [account, engineRef]);

  // @@@ Fetch default voices from backend and load from deck system
  useEffect(() => {
    if (isLoading || !isAuthenticated || !stillCurrent()) return;
    const read = ++voiceRead.current;
    const current = () => read === voiceRead.current && stillCurrent();
    getDefaultVoices().then(async backendVoices => {
      if (!current()) return;
      const converted: Record<string, VoiceConfig> = {};
      for (const [name, data] of Object.entries(backendVoices)) {
        const v = data as Omit<VoiceConfig, 'name' | 'enabled'>;
        converted[name] = {
          name,
          systemPrompt: v.systemPrompt,  // @@@ Fixed: was v.tagline (wrong field name)
          enabled: true,
          icon: v.icon,
          color: v.color
        };
      }

      // Unscoped local voices belong to the explicit import flow. Preserve
      // current account preferences if they arrived before the empty catalog.
      const deckVoices = await loadVoicesFromDecks();
      if (!current()) return;
      if (Object.keys(deckVoices).length) setCatalogVoices(deckVoices);
      else setDefaultVoices(converted);
    }).catch(() => {
      if (current()) console.error('Could not read the current voice configuration.');
    });
    return () => {
      if (voiceRead.current === read) voiceRead.current++;
    };
  }, [engineRef, isAuthenticated, isLoading, stillCurrent]);

  // @@@ Update engine when voice configs change
  useEffect(() => {
    if (engineRef.current && Object.keys(voiceConfigs).length > 0) {
      engineRef.current.setVoiceConfigs(voiceConfigs);
    }
  }, [voiceConfigs]);

  // @@@ Reload state config when returning to the Story Workspace writing route.
  useEffect(() => {
    if (writingRouteActive) {
      setStateConfig(getStateConfig());
    }
  }, [writingRouteActive]);

  // Scope each response to the login that started it. A late read cannot erase a newer draft.
  useEffect(() => {
    if (!isAuthenticated || isLoading || !stillCurrent()) return;
    let cancelled = false;
    async function checkMigration() {
      try {
        const snapshot = captureImportKeys();
        const preferences = await getPreferences();
        if (cancelled || !stillCurrent()) return;
        if (preferences.first_login_completed) {
          clearUnchangedImportKeys(snapshot);
          return;
        }
        const hasLocalData = [
          STORAGE_KEYS.EDITOR_STATE, STORAGE_KEYS.CALENDAR_ENTRIES, STORAGE_KEYS.DAILY_PICTURES,
          STORAGE_KEYS.VOICE_CONFIGS, STORAGE_KEYS.META_PROMPT, STORAGE_KEYS.STATE_CONFIG,
          STORAGE_KEYS.SELECTED_STATE, STORAGE_KEYS.ANALYSIS_REPORTS,
        ].some(key => localStorage.getItem(key));
        if (hasLocalData) setShowMigrationDialog(true);
        else await markFirstLoginCompleted();
      } catch (error) {
        if (!cancelled && stillCurrent()) console.error('Failed to check migration status:', error);
      }
    }
    void checkMigration();
    return () => { cancelled = true; };
  }, [isAuthenticated, isLoading, stillCurrent]);

  // Desktop retains blank-cell autofocus; mobile focuses only after an explicit editor action.
  useEffect(() => {
    if (mobileWriting || !diaryReady || !state) return;

    const textCells = state.cells.filter(c => c.type === 'text') as TextCell[];
    if (textCells.length !== 1) return;

    const firstCell = textCells[0];
    if (firstCell.content.trim().length > 0) return;

    const focusEditor = () => {
      const textarea = textareaRefs.current.get(firstCell.id);
      if (textarea && document.activeElement !== textarea) {
        textarea.focus();
        textarea.selectionStart = 0;
        textarea.selectionEnd = 0;
      }
    };

    const textarea = textareaRefs.current.get(firstCell.id);
    if (textarea) {
      focusEditor();
      return;
    }

    const timer = window.setTimeout(focusEditor, 0);
    return () => window.clearTimeout(timer);
  }, [state, refsReady, mobileWriting, diaryReady]);

  const handleConfirmStartFresh = useCallback(() => {
    setShowWarning(false);
    confirmStartFresh();
  }, [confirmStartFresh]);

  const handleNewSessionClick = useCallback(async () => {
    if (creatingNote.current !== null || !stillCurrent()) return;
    const sequence = ++saveSequence.current;
    const id = engineRef.current?.getState().id;
    const current = () => stillCurrent() && creatingNote.current === sequence
      && saveSequence.current === sequence && engineRef.current?.getState().id === id;
    creatingNote.current = sequence;
    setWritingNotice(null);
    try {
      const result = await handleNewSession(current);
      if (current() && result === 'changed') setWritingNotice({key: 'changed', sequence});
    } catch {
      if (current()) setWritingNotice({key: 'saveFailed', sequence});
    } finally {
      if (creatingNote.current === sequence) creatingNote.current = null;
    }
  }, [engineRef, handleNewSession, stillCurrent]);

  const handleSaveToday = useCallback(async () => {
    const draft = engineRef.current?.getState();
    if (!draft || !stillCurrent()) return;
    const sequence = ++saveSequence.current;
    if (!isAuthenticated) {
      setWritingNotice({key: 'signInToSave', sequence});
      return;
    }
    setWritingNotice(null);
    const id = draft.id;
    const signature = getEditorStatePersistenceSignature(draft);
    const current = () => stillCurrent() && saveSequence.current === sequence && engineRef.current?.getState().id === id;
    try {
      const savedId = await saveToday();
      const live = engineRef.current?.getState();
      if (current() && live && savedId === id && getEditorStatePersistenceSignature(live) === signature) {
        setWritingNotice({key: 'saved', sequence});
      }
    } catch {
      if (current()) setWritingNotice({key: 'saveFailed', sequence});
    }
  }, [engineRef, isAuthenticated, saveToday, stillCurrent]);

  const handleLoadEntry = useCallback((entry: CalendarEntry) => {
    const loaded = loadPersistedEditorSession({
      sessionId: entry.id,
      editorState: {
        ...entry.state,
        createdAt: entry.state.createdAt ?? new Date().toISOString(),
      },
      labels: entry.labels,
    });
    if (!loaded) return;
    setRefsReady(prev => prev + 1);
    setShowCalendarPopup(false);
  }, [loadPersistedEditorSession, setRefsReady]);

  const handleCalendarEntryDeleted = useCallback((entryId: string) => {
    if (!stillCurrent() || !entryId || !engineRef.current) return;
    const currentId = engineRef.current.getState().id;
    if (currentId === entryId) {
      startDetachedBlankSession();
    }
  }, [startDetachedBlankSession, stillCurrent]);

  const choiceSequence = useRef(0);
  const [choiceSaveError, setChoiceSaveError] = useState<{sessionId:string;stateId:string;sequence:number} | null>(null);
  const [choiceRetryPending, setChoiceRetryPending] = useState(false);
  useLayoutEffect(() => {
    choiceSequence.current += 1;
    setChoiceSaveError(null);
    setChoiceRetryPending(false);
  }, [account]);
  const saveChosenPreference = useCallback(async (stateId:string, sessionId:string, sequence:number) => {
    const engine = engineRef.current;
    const current = () => stillCurrent() && choiceSequence.current === sequence
      && engineRef.current === engine && engine?.getState().id === sessionId && engine.getState().selectedState === stateId;
    try {
      const { savePreferences } = await import('./api/voiceApi');
      if (!current()) return;
      await savePreferences({ selected_state: stateId });
      if (current()) setChoiceSaveError(null);
    } catch (error) {
      if (!current()) return;
      console.error('Failed to save state to database:', error);
      setChoiceSaveError({sessionId,stateId,sequence});
    }
  }, [engineRef, stillCurrent]);

  const handleStateChoose = useCallback(async (stateId: string) => {
    const engine = engineRef.current;
    if (!engine || !stillCurrent()) return;
    const sequence = ++choiceSequence.current;
    setChoiceSaveError(null);
    const todayKey = getTodayKeyInTimezone(userTimezone);
    const {createdAt, id} = engine.getState();
    if (createdAt && getLocalDayKey(createdAt, userTimezone) !== todayKey) {
      const signature = getEditorStatePersistenceSignature(engine.getState());
      const original = () => stillCurrent() && engineRef.current === engine
        && choiceSequence.current === sequence && engine.getState().id === id;
      const unchanged = () => !hasPendingInput(engine.getState())
        && getEditorStatePersistenceSignature(engine.getState()) === signature;
      setWritingNotice(null);
      try {
        if (isAuthenticated && unchanged()) await ensureSessionPersistedForAgent(id);
      } catch {
        if (original()) setWritingNotice({key: unchanged() ? 'saveFailed' : 'openChanged', sequence: ++saveSequence.current});
        return;
      }
      if (!original()) return;
      if (!unchanged()) {
        setWritingNotice({key: 'openChanged', sequence: ++saveSequence.current});
        return;
      }
      const freshId = await startDetachedBlankSession(true);
      if (!freshId || !stillCurrent() || engineRef.current !== engine || engine.getState().id !== freshId
        || choiceSequence.current !== sequence) return;
    }
    const draft = engine.getState();
    draft.selectedState = stateId;
    draft.createdAt ??= new Date().toISOString();
    setState({...draft});
    setSelectedState(stateId);
    if (isAuthenticated) {
      await saveChosenPreference(stateId, draft.id, sequence);
    } else {
      localStorage.setItem(STORAGE_KEYS.SELECTED_STATE, stateId);
      localStorage.setItem('selected-state-date', todayKey);
    }
  }, [engineRef, ensureSessionPersistedForAgent, hasPendingInput, isAuthenticated, saveChosenPreference, setSelectedState, setState, startDetachedBlankSession, stillCurrent, userTimezone]);

  // @@@ Insert @ character at the end of last text cell
  const handleInsertAgent = useCallback(() => {
    if (!state || !engineRef.current) return;

    // Find last text cell
    const lastTextCell = [...state.cells].reverse().find(c => c.type === 'text');
    if (!lastTextCell) return;

    const textarea = textareaRefs.current.get(lastTextCell.id);
    if (!textarea) return;

    // Insert @ character at the end
    const currentContent = (lastTextCell as TextCell).content;
    const newContent = currentContent + '@';

    // Update the text
    engineRef.current.updateTextCell(lastTextCell.id, newContent);

    // Focus the textarea and position cursor after @
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = newContent.length;
      textarea.selectionEnd = newContent.length;

      // Show dropdown
      const rect = textarea.getBoundingClientRect();
      const computedStyle = window.getComputedStyle(textarea);
      const lineHeight = parseFloat(computedStyle.lineHeight) || 32;
      const linesBefore = newContent.substring(0, newContent.length).split('\n').length - 1;

      setDropdownPosition({
        x: rect.left + 10,
        y: rect.top + (linesBefore * lineHeight) + lineHeight + 5
      });
      setDropdownTriggerCellId(lastTextCell.id);
      setDropdownVisible(true);
    }, 0);
  }, [ensureSessionPersistedForAgent, state]);

  // @@@ Toggle comment alignment
  const handleToggleAlign = useCallback(() => {
    setCommentsAligned(prev => !prev);
  }, []);

  // @@@ Reload editor state after Agent MCP write completion.
  // The primary path is /api/sessions/events (source=agent, keyed by toolCallId).
  // If the stream is unavailable, a bounded fallback pulls the current session.
  const handleEditorWriteConfirmed = useCallback((toolCallId?: string) => {
    if (!isAuthenticated || !state?.id || !engineRef.current) return;
    const sessionId = engineRef.current.getState().id || state.id;
    const fallbackKey = toolCallId || `session:${sessionId}`;

    if (toolCallId && completedEditorWriteToolIdsRef.current.has(toolCallId)) {
      return;
    }
    if (pendingEditorWriteFallbacksRef.current.has(fallbackKey)) {
      return;
    }

    const timeout = setTimeout(() => {
      pendingEditorWriteFallbacksRef.current.delete(fallbackKey);
      void reloadEditorSessionFromDatabase(sessionId);
    }, EDITOR_WRITE_EVENT_FALLBACK_TIMEOUT_MS);
    pendingEditorWriteFallbacksRef.current.set(fallbackKey, timeout);
  }, [engineRef, isAuthenticated, reloadEditorSessionFromDatabase, state?.id]);

  // A cold native document can receive its one-shot jump before today's note has loaded.
  const jumpToCellSequenceRef = useRef(0);
  const [pendingJump, setPendingJump] = useState<{
    target: EditorJumpToCellDetail;
    sequence: number;
    owner: typeof account;
  } | null>(null);
  const writingVisible = writingDocument?.active ?? writingRouteActive;
  useLayoutEffect(() => {
    if (!writingVisible || (pendingJump && pendingJump.owner !== account)) {
      jumpToCellSequenceRef.current += 1;
      setPendingJump(null);
    }
  }, [account, pendingJump, writingVisible]);

  useEffect(() => {
    const handler = (e: Event) => {
      const target = parseEditorJumpToCellDetail((e as CustomEvent<unknown>).detail);
      if (!target || !stillCurrent() || writingHost.current?.active === false) return;
      const sequence = ++jumpToCellSequenceRef.current;
      if (!writingHost.current) {
        if (window.location.pathname + window.location.search !== STORY_WORKSPACE_PATHS.writing) {
          window.history.pushState({ inkDreamView: 'story-workspace' }, '', STORY_WORKSPACE_PATHS.writing);
        }
        window.dispatchEvent(new PopStateEvent('popstate'));
      }
      setWritingRouteActive(true);
      setPendingJump({target, sequence, owner: account});
    };
    window.addEventListener('editor:jump-to-cell', handler);
    return () => window.removeEventListener('editor:jump-to-cell', handler);
  }, [account, stillCurrent]);

  useEffect(() => {
    if (!pendingJump || !writingVisible || selectedStateLoading || pendingJump.owner !== account) return;
    const {target, sequence} = pendingJump;
    const engine = engineRef.current;
    if (!engine) return;
    let cancelled = false;
    let timer: number | undefined;
    const current = () => !cancelled && jumpToCellSequenceRef.current === sequence && stillCurrent()
      && engineRef.current === engine && (writingHost.current?.active ?? (window.location.pathname === STORY_WORKSPACE_PATHS.writing));
    const originalId = engine.getState().id;
    const signature = getEditorStatePersistenceSignature(engine.getState());
    const unchanged = () => engine.getState().id === originalId && !hasPendingInput(engine.getState())
      && getEditorStatePersistenceSignature(engine.getState()) === signature;
    const finish = () => setPendingJump(value => value === pendingJump ? null : value);
    const failed = () => {
      if (!current()) return;
      if (engine.getState().id === originalId) {
        setWritingNotice({key: unchanged() ? 'openFailed' : 'openChanged', sequence: ++saveSequence.current});
      }
      finish();
    };
    const activateEditorJumpTarget = async () => {
      if (!current()) return;
      if (hasPendingInput(engine.getState())) return failed();
      if (target.editorSessionId && target.editorSessionId !== originalId) {
        if (!isAuthenticated) return failed();
        try {
          // The new day's empty record is already being created. Only edits need a second save before a jump.
          if (!isPendingBlank(engine, originalId, signature)) await ensureSessionPersistedForAgent(originalId);
          if (!current() || !unchanged()) return failed();
          const session = await getSession(target.editorSessionId);
          if (!current() || !unchanged() || session.id !== target.editorSessionId || !session.editor_state) return failed();
          if (!loadPersistedEditorSession({
            sessionId: target.editorSessionId, editorState: session.editor_state, labels: session.labels,
          })) return failed();
        } catch {
          return failed();
        }
      }
      const destination = engine.getState().id;
      const content = getEditorStatePersistenceSignature(engine.getState());
      const attemptScroll = (attempts = 0) => {
        if (!current()) return;
        if (engine.getState().id !== destination || getEditorStatePersistenceSignature(engine.getState()) !== content
          || hasPendingInput(engine.getState())) return finish();
        const textarea = textareaRefs.current.get(target.cellId);
        if (textarea?.isConnected) {
          textarea.scrollIntoView({ behavior: 'smooth', block: 'center' });
          textarea.focus({preventScroll: true});
          finish();
        } else if (attempts < 10) {
          timer = window.setTimeout(() => attemptScroll(attempts + 1), 80);
        } else finish();
      };
      timer = window.setTimeout(() => attemptScroll(), 100);
    };
    void activateEditorJumpTarget();
    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [account, engineRef, ensureSessionPersistedForAgent, hasPendingInput, isAuthenticated, isPendingBlank, loadPersistedEditorSession,
    pendingJump, selectedStateLoading, stillCurrent, textareaRefs, writingVisible]);

  const handleMigrateData = useCallback(async () => {
    if (migrationBusy.current || !isAuthenticated || !stillCurrent()) return;
    migrationBusy.current = true;
    setMigrationAction('import');
    setMigrationError('');
    let receipt = pendingImport;
    try {
      if (!receipt) {
        const snapshot = captureImportKeys();
        const result = await importLocalData({
          currentSession: snapshot.get(STORAGE_KEYS.EDITOR_STATE) ?? undefined,
          calendarEntries: snapshot.get(STORAGE_KEYS.CALENDAR_ENTRIES) ?? undefined,
          dailyPictures: snapshot.get(STORAGE_KEYS.DAILY_PICTURES) ?? undefined,
          voiceCustomizations: snapshot.get(STORAGE_KEYS.VOICE_CONFIGS) ?? undefined,
          metaPrompt: snapshot.get(STORAGE_KEYS.META_PROMPT) ?? undefined,
          stateConfig: snapshot.get(STORAGE_KEYS.STATE_CONFIG) ?? undefined,
          selectedState: snapshot.get(STORAGE_KEYS.SELECTED_STATE) ?? undefined,
          analysisReports: snapshot.get(STORAGE_KEYS.ANALYSIS_REPORTS) ?? undefined,
          oldDocument: localStorage.getItem('document') ?? undefined,
        });
        if (!stillCurrent()) return;
        if (!result.success || !result.imported) throw Error('IMPORT_FAILED');
        receipt = { summary: result.imported, snapshot };
        setPendingImport(receipt);
      }
      await markFirstLoginCompleted();
      if (!stillCurrent()) return;
      clearUnchangedImportKeys(receipt.snapshot);
      setPendingImport(null);
      setShowMigrationDialog(false);
      alert(i18n.t('entryPrompt.imported', { ...receipt.summary }));
    } catch (error: unknown) {
      if (!stillCurrent()) return;
      const message = error instanceof Error ? error.message : String(error);
      setMigrationError(i18n.t(receipt ? 'entryPrompt.finishFailed'
        : message.includes('413') || message.includes('too large') ? 'entryPrompt.tooLarge' : 'entryPrompt.importError'));
    } finally {
      if (stillCurrent()) {
        migrationBusy.current = false;
        setMigrationAction(null);
      }
    }
  }, [i18n, isAuthenticated, pendingImport, stillCurrent]);

  const handleSkipMigration = useCallback(async () => {
    if (migrationBusy.current || pendingImport || !isAuthenticated || !stillCurrent()) return;
    migrationBusy.current = true;
    setMigrationAction('skip');
    setMigrationError('');
    try {
      const snapshot = captureImportKeys();
      await markFirstLoginCompleted();
      if (!stillCurrent()) return;
      clearUnchangedImportKeys(snapshot);
      setShowMigrationDialog(false);
    } catch {
      if (stillCurrent()) setMigrationError(i18n.t('entryPrompt.skipError'));
    } finally {
      if (stillCurrent()) {
        migrationBusy.current = false;
        setMigrationAction(null);
      }
    }
  }, [i18n, isAuthenticated, pendingImport, stillCurrent]);

  const handleAuthSuccess = useCallback(() => {
    // After successful login/register, check for migration
    // This is handled by the useEffect hook above
  }, []);

  // @@@ Handle @ key press for agent dropdown
  const handleKeyDown = useCallback((cellId: string, e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    handleTextCellKeyDown(cellId, e);

    if (e.key === '@' && !composingCells.has(cellId)) {
      const textarea = e.currentTarget;
      setTimeout(() => {
        if (textarea) {
          const cursorPos = textarea.selectionStart;
          const textBeforeCursor = textarea.value.substring(0, cursorPos);
          const lines = textBeforeCursor.split('\n');
          const linesBefore = lines.length - 1;
          const currentLineText = lines[lines.length - 1];

          const computedStyle = window.getComputedStyle(textarea);
          const lineHeight = parseFloat(computedStyle.lineHeight) || 32;
          const fontSize = parseFloat(computedStyle.fontSize) || 18;
          const rect = textarea.getBoundingClientRect();
          const padding = parseFloat(computedStyle.paddingLeft) || 0;

          const charWidth = fontSize * 0.6;
          const horizontalOffset = padding + (currentLineText.length * charWidth);

          setDropdownPosition({
            x: rect.left + horizontalOffset,
            y: rect.top + (linesBefore * lineHeight) + lineHeight + 5
          });
          setDropdownTriggerCellId(cellId);
          setDropdownVisible(true);
        }
      }, 0);
    }
  }, [composingCells, handleTextCellKeyDown]);

  useEffect(()=>{
    if(writingDocument && !writingDocument.active){setShowCalendarPopup(false);setDropdownVisible(false);setExpandedCommentId(null);if(document.activeElement instanceof HTMLElement)document.activeElement.blur();}
  },[writingDocument?.active]);

  const openNoteShare = () => {
    const current = engineRef.current?.getState();
    if (current) setNoteShare(projectNote(current));
  };
  useEffect(() => {setNoteShare(null);}, [state?.id, user?.id, writingRouteActive, writingDocument?.active]);

  // Writing keeps its canvas visible while the canonical Thread Chat expands on the right.
  const handleOpenWritingChatThread = useCallback((threadId: string, voiceInfo?: ActiveChatVoice, trigger?: HTMLButtonElement) => {
    if(writingDocument){writingDocument.onOpenThread(threadId,engineRef.current?.getState().id);return;}
    setRequestedChatThreadId(threadId);
    setRequestedChatThreadNonce((value) => value + 1);
    setRequestedChatDeck(undefined);
    setActiveChatVoice(voiceInfo);
    setWritingChatSource({threadId, sessionId: engineRef.current?.getState().id, trigger});
  }, [writingDocument, engineRef]);

  // Dream owns its presentation protocol, but its source thread remains a
  // normal Chat thread. Selecting Chat reopens that thread so Chat can attach
  // its own SSE adapter and continue with the ordinary POST interaction.
  const handleStoryWorkspaceChatThreadRequest = useCallback((threadId: string) => {
    setRequestedChatThreadId(threadId);
    setRequestedChatThreadNonce((value) => value + 1);
    setRequestedChatDeck(undefined);
    setRequestedChatInput(undefined);
    setActiveChatVoice(undefined);
    setWritingChatSource(null);
  }, []);

  const handleCalendarTaskThreadRequest = useCallback((threadId: string) => {
    if(writingDocument){setShowCalendarPopup(false);writingDocument.onOpenThread(threadId);return;}
    handleStoryWorkspaceChatThreadRequest(threadId);
    setShowCalendarPopup(false);
    window.history.pushState({ inkDreamView: 'story-workspace' }, '', STORY_WORKSPACE_PATHS.chat);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, [handleStoryWorkspaceChatThreadRequest, writingDocument]);

  // Every Deck maintenance handoff starts in canonical Story Workspace Chat.
  // The URL carries only stable selection intent; Chat reloads server-derived facts.
  const handleChatWithDeck = useCallback((deckId: string, voiceInfo?: ActiveChatVoice, input?: string) => {
    setRequestedChatThreadId(undefined);
    setRequestedChatDeck({ deckId, agentId: voiceInfo?.id, input, nonce: Date.now() });
    setRequestedChatInput(undefined);
    setActiveChatVoice(voiceInfo);
    const query = new URLSearchParams({ deck: deckId });
    if (voiceInfo?.id) query.set('agent', voiceInfo.id);
    window.history.pushState(
      { inkDreamView: 'story-workspace' },
      '',
      `${STORY_WORKSPACE_PATHS.chat}?${query.toString()}`,
    );
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, []);

  const handleCalendarArrangeTask = useCallback((input: string) => {
    if(writingDocument){setShowCalendarPopup(false);writingDocument.onPrepareChat(input);return;}
    setRequestedChatThreadId(undefined);
    setRequestedChatDeck(undefined);
    setRequestedChatInput({ input, nonce: Date.now() });
    setActiveChatVoice(undefined);
    setWritingChatSource(null);
    setShowCalendarPopup(false);
    window.history.pushState({ inkDreamView: 'story-workspace' }, '', STORY_WORKSPACE_PATHS.chat);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, [writingDocument]);

  const handleOpenSettingsFromDeck = useCallback(() => {
    window.history.pushState(
      { inkDreamView: 'story-workspace' },
      '',
      STORY_WORKSPACE_PATHS['settings-work'],
    );
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, []);

  const handleDeckManagerUpdate = async () => {
    if (!isAuthenticated || !stillCurrent()) return;
    const read = ++voiceRead.current;
    try {
      const updatedVoices = await loadVoicesFromDecks();
      if (read !== voiceRead.current || !stillCurrent()) return;
      setCatalogVoices(updatedVoices);
      engineRef.current?.setVoiceConfigs(updatedVoices);
    } catch {
      if (read === voiceRead.current && stillCurrent()) console.error('Could not refresh the current voice configuration.');
    }
  };

  const storyWorkspaceDeckManager = (
    <DeckManager
      onUpdate={handleDeckManagerUpdate}
      onChatWithDeck={handleChatWithDeck}
      onOpenSettings={handleOpenSettingsFromDeck}
      surface="launcher"
    />
  );

  const storyWorkspaceDeckSettingsManager = (
    <DeckManager
      onUpdate={handleDeckManagerUpdate}
      onChatWithDeck={handleChatWithDeck}
      surface="settings"
    />
  );

  const [cardLinks, setCardLinks] = useState(new Map<string, 'creating' | 'failed'>());

  // @@@ Handle agent selection from dropdown — creates a Claude-agent thread and inserts an Agent Link widget.
  const handleAgentSelect = useCallback((voiceName: string, voiceConfig: VoiceConfig) => {
    setDropdownVisible(false);

    if (!engineRef.current || !dropdownTriggerCellId) return;

    const textarea = textareaRefs.current.get(dropdownTriggerCellId);
    if (!textarea) {
      setDropdownTriggerCellId(null);
      return;
    }

    const cursorPos = textarea.selectionStart;
    const sourceSessionId = engineRef.current.getState().id;

    // Snapshot widget IDs before insertion to identify the newly added widget
    const beforeWidgetIds = new Set(
      engineRef.current.getState().cells
        .filter(c => c.type === 'widget')
        .map(c => c.id)
    );

    // Insert widget immediately (without thread_id yet – shows "Creating thread…")
    const chatWidget = new ChatWidget(voiceName, voiceConfig);
    engineRef.current.insertWidgetAtCursor(dropdownTriggerCellId, cursorPos, 'chat', chatWidget.getData());
    setDropdownTriggerCellId(null);

    // Identify the newly inserted widget
    const updatedCells = engineRef.current.getState().cells;
    const newWidget = updatedCells.find(c => c.type === 'widget' && !beforeWidgetIds.has(c.id));

    if (!newWidget) return;
    const owner = engineRef.current;
    const originalId = chatWidget.getData().id;
    const readCard = () => {
      if (!stillCurrent() || engineRef.current !== owner) return;
      const live = owner.getState();
      if (live.id !== sourceSessionId) return;
      const linked = live.cells.find(item => item.id === newWidget.id);
      if (linked?.type !== 'widget' || linked.widgetType !== 'chat') return;
      const data = linked.data as ChatWidgetData;
      if (data.id === originalId && !data.threadId) return data;
    };
    setCardLinks(previous => new Map(previous).set(originalId, 'creating'));
    void (async () => {
      let threadId: string;
      try {
        threadId = await ensureVoiceThread(voiceName, voiceConfig.thread_id);
      } catch {
        if (readCard()) setCardLinks(previous => new Map(previous).set(originalId, 'failed'));
        return;
      }
      const card = readCard();
      if (!card) return;
      // Keep the mounted draft and any folding changes made during creation.
      owner.updateWidgetData(newWidget.id, {...card, threadId});
      setCardLinks(previous => {
        const next = new Map(previous);
        next.delete(originalId);
        return next;
      });
      handleOpenWritingChatThread(threadId, {
        name: voiceConfig.name,
        systemPrompt: voiceConfig.systemPrompt,
        icon: voiceConfig.icon,
        color: voiceConfig.color,
      });
    })();

    // Focus the text cell immediately after the newly inserted widget
    if (newWidget) {
      const widgetIdx = updatedCells.findIndex(c => c.id === newWidget.id);
      const nextCell = widgetIdx >= 0 && widgetIdx + 1 < updatedCells.length
        ? updatedCells[widgetIdx + 1]
        : null;
      if (nextCell && nextCell.type === 'text') {
        const nextCellId = nextCell.id;
        setTimeout(() => {
          const nextTextarea = textareaRefs.current.get(nextCellId);
          if (nextTextarea) {
            nextTextarea.focus();
            nextTextarea.selectionStart = 0;
            nextTextarea.selectionEnd = 0;
          }
        }, 0);
      }
    }
  }, [dropdownTriggerCellId, engineRef, handleOpenWritingChatThread, stillCurrent]);

  // @@@ Handle deleting chat widget
  const handleChatDelete = useCallback((widgetId: string) => {
    if (!engineRef.current) return;
    engineRef.current.deleteCell(widgetId);
  }, []);

  const handleChatToggleCollapse = useCallback((widgetId: string, collapsed: boolean) => {
    if (!engineRef.current || !state) return;
    const widgetCell = state.cells.find(c => c.type === 'widget' && c.id === widgetId);
    if (!widgetCell || widgetCell.type !== 'widget') return;
    const updated = { ...(widgetCell.data as ChatWidgetData), collapsed };
    engineRef.current.updateWidgetData(widgetId, updated);
  }, [state]);

  // Keep transient state with the originating note, even when two notes reuse a cell ID.
  const inlineTurns = useRef(new Map<string, symbol>());
  useLayoutEffect(() => {
    inlineTurns.current.clear();
    setCardLinks(previous => previous.size ? new Map() : previous);
    setChatStreaming(previous => previous.size ? new Map() : previous);
  }, [account, state?.id]);

  const handleChatSend = useCallback(async (widgetId: string, message: string): Promise<'done' | 'unsent' | 'unknown'> => {
    const engine = engineRef.current;
    const sessionId = state?.id;
    const cell = state?.cells.find(item => item.id === widgetId);
    if (!engine || !sessionId || cell?.type !== 'widget' || cell.widgetType !== 'chat'
        || inlineTurns.current.has(widgetId)) return 'unsent';
    const original = cell.data as ChatWidgetData;
    const token = Symbol();
    let threadId = original.threadId;
    inlineTurns.current.set(widgetId, token);
    const currentCard = () => {
      if (!stillCurrent() || engineRef.current !== engine || inlineTurns.current.get(widgetId) !== token) return;
      const live = engine.getState();
      if (live.id !== sessionId) return;
      const current = live.cells.find(item => item.id === widgetId);
      if (current?.type !== 'widget' || current.widgetType !== 'chat') return;
      const data = current.data as ChatWidgetData;
      if (data.id === original.id && data.threadId === threadId) return data;
    };
    const stream = {text: '', reasoning: '', reasoningDone: false};
    const renderStream = () => {
      if (!currentCard()) return;
      const value = {...stream};
      setChatStreaming(previous => new Map(previous).set(widgetId, value));
    };
    let dispatched = false;
    let completed = false;
    try {
      if (!currentCard()) return 'unsent';
      renderStream();
      if (!threadId) {
        const created = await ensureVoiceThread(original.voiceName, undefined);
        const card = currentCard();
        if (!card || !created) return 'unsent';
        threadId = created;
        engine.updateWidgetData(widgetId, {...card, threadId});
      }
      const editorState = await savedWritingSnapshot(sessionId);
      const card = currentCard();
      if (!card) return 'unsent';
      dispatched = true;
      await chatWithVoiceSSE({
        threadId, message, editorState, systemPrompt: card.voiceConfig?.tagline ?? '',
        onDelta: delta => { stream.text += delta; renderStream(); },
        onReasoningDelta: delta => { stream.reasoning += delta; renderStream(); },
        onReasoningEnd: () => { stream.reasoningDone = true; renderStream(); },
        onComplete: (text, reasoning) => {
          const live = currentCard();
          if (!live || !text) return;
          // Append to a copy of the live card. Never mutate the saved request snapshot.
          const widget = ChatWidget.fromData({...live, messages: [...(live.messages ?? [])]});
          widget.addUserMessage(message);
          widget.addAssistantMessage(text, reasoning);
          engine.updateWidgetData(widgetId, widget.getData());
          completed = true;
        },
        // The transport resolves after both error and finish. Only finish confirms a reply.
        onError: () => { completed = false; },
      });
      return completed ? 'done' : 'unknown';
    } catch {
      return dispatched ? 'unknown' : 'unsent';
    } finally {
      if (inlineTurns.current.get(widgetId) === token) {
        inlineTurns.current.delete(widgetId);
        setChatStreaming(previous => {
          const next = new Map(previous);
          next.delete(widgetId);
          return next;
        });
      }
    }
  }, [engineRef, savedWritingSnapshot, state, stillCurrent]);

  // @@@ Helper to get watercolor background
  const getWatercolorBg = (color: string) => {
    const brushes: Record<string, string> = {
      yellow: 'url(https://s2.svgbox.net/pen-brushes.svg?ic=brush-9&color=ffff43)',
      blue: 'url(https://s2.svgbox.net/pen-brushes.svg?ic=brush-7&color=a3d5ff)',
      pink: 'url(https://s2.svgbox.net/pen-brushes.svg?ic=brush-8&color=ffb3d9)',
      green: 'url(https://s2.svgbox.net/pen-brushes.svg?ic=brush-6&color=b3ffb3)',
      purple: 'url(https://s2.svgbox.net/pen-brushes.svg?ic=brush-5&color=ddb3ff)'
    };
    return brushes[color] || 'none';
  };

  // @@@ Render highlighted text for a specific text content
  const renderHighlightedText = (text: string) => {
    if (!state) return null;

    const appliedComments = state.commentors.filter(c => c.appliedAt);

    if (appliedComments.length === 0) {
      return <div style={{ whiteSpace: 'pre-wrap' }}>{text}</div>;
    }

    // Find highlights in this specific text
    const highlights: Array<{ start: number; end: number; comment: Commentor }> = [];
    appliedComments.forEach(comment => {
      const index = findNormalizedPhrase(text, comment.phrase);
      if (index !== -1) {
        highlights.push({
          start: index,
          end: index + comment.phrase.length,
          comment
        });
      }
    });

    highlights.sort((a, b) => a.start - b.start);

    const elements: React.ReactNode[] = [];
    let lastEnd = 0;

    highlights.forEach((highlight, idx) => {
      if (highlight.start > lastEnd) {
        elements.push(
          <span key={`text-${idx}`}>
            {text.substring(lastEnd, highlight.start)}
          </span>
        );
      }

      elements.push(
        <span
          key={`highlight-${idx}`}
          className="voice-highlight"
          data-comment-id={highlight.comment.id}
          style={{
            margin: '-2px -6px',
            padding: '2px 6px',
            background: getWatercolorBg(highlight.comment.color),
            transition: 'all 0.2s ease'
          }}
        >
          {text.substring(highlight.start, highlight.end)}
        </span>
      );

      lastEnd = highlight.end;
    });

    if (lastEnd < text.length) {
      elements.push(
        <span key="text-final">
          {text.substring(lastEnd)}
        </span>
      );
    }

    return <div style={{ whiteSpace: 'pre-wrap' }}>{elements}</div>;
  };

  if (isMcpOAuthCallbackRoute) {
    return <McpOAuthCallbackPage />;
  }

  if (isLoading) {
    return <div role="status" className="app-account-entry">{i18n.t('entryPrompt.loading')}</div>;
  }

  // @@@ Show auth screen if not authenticated
  const loginBannerUrl = BRAND_BANNER_PATH;

  if (isDeviceVerificationRoute) {
    return <DeviceVerificationPage />;
  }

  if (!isAuthenticated) {
    return (
      <div className="app-account-entry" style={{backgroundImage:
        `linear-gradient(135deg, color-mix(in srgb, var(--color-bg-app) 85%, transparent), color-mix(in srgb, var(--color-bg-paper) 93%, transparent)), url(${loginBannerUrl})`}}>
        {authScreen === 'login' ? (
          <LoginForm
            onSuccess={handleAuthSuccess}
            onSwitchToRegister={() => setAuthScreen('register')}
          />
        ) : (
          <RegisterForm
            onSuccess={handleAuthSuccess}
            onSwitchToLogin={() => setAuthScreen('login')}
          />
        )}
      </div>
    );
  }

  if (!state || !engineRef.current) {
    return <div role="status" className="app-account-entry">{i18n.t('entryPrompt.loading')}</div>;
  }


  return (
    <>
      {showMigrationDialog && (
        <EntryPrompt title={i18n.t('entryPrompt.migrateTitle')}>
          <p>{i18n.t('entryPrompt.migrateDescription')}</p>
          {!pendingImport && <p>{i18n.t('entryPrompt.skipHint')}</p>}
          {migrationError && <p role="alert">{migrationError}</p>}
          <div className="app-entry-prompt__actions">
            <button type="button" className="app-entry-prompt__primary" onClick={handleMigrateData}
              disabled={!!migrationAction} aria-busy={migrationAction === 'import'}>
              {i18n.t(migrationAction === 'import' ? 'entryPrompt.working' : pendingImport ? 'entryPrompt.finish' : 'entryPrompt.migrate')}
            </button>
            <button type="button" onClick={handleSkipMigration}
              disabled={!!migrationAction || !!pendingImport} aria-busy={migrationAction === 'skip'}>
              {i18n.t(migrationAction === 'skip' ? 'entryPrompt.skipping' : 'entryPrompt.skip')}
            </button>
          </div>
        </EntryPrompt>
      )}

      {!writingDocument && <div style={{
        position: 'fixed',
        inset: 0,
        minWidth: 0,
        minHeight: 0,
        overflow: 'hidden',
      }}>
        <StoryWorkspaceRouter
            key={user?.id}
            mobileMoreNonce={mobileMoreNonce}
            onMobileMoreOpenChange={setMobileMoreOpen}
            decksContent={storyWorkspaceDeckManager}
            onChatThreadRequest={handleStoryWorkspaceChatThreadRequest}
            onRouteChange={handleStoryWorkspaceRouteChange}
            workspaceContent={{
              timeline: (
                <div style={{ width: '100%', height: '100%', minHeight: 0, display: 'flex', overflow: 'hidden' }}>
                  <CollectionsView isVisible voiceConfigs={voiceConfigs} timezone={userTimezone} />
                </div>
              ),
              analysis: (
                <div style={{ width: '100%', height: '100%', minHeight: 0, display: 'flex', overflow: 'auto' }}>
                  <AnalysisView timezone={userTimezone} />
                </div>
              ),
              chat: (
                <div style={{ width: '100%', height: '100%', minHeight: 0, display: 'flex', overflow: 'hidden' }}>
                  <ChatView
                    isVisible={chatRouteActive}
                    editorState={state ? (state as unknown as Record<string, unknown>) : null}
                    ensureEditorSessionPersisted={ensureSessionPersistedForAgent}
                    onEditorWriteConfirmed={handleEditorWriteConfirmed}
                    requestedThreadId={requestedChatThreadId}
                    requestedThreadNonce={requestedChatThreadNonce}
                    requestedDeckId={requestedChatDeck?.deckId}
                    requestedAgentId={requestedChatDeck?.agentId}
                    requestedDeckInput={requestedChatDeck?.input}
                    requestedDeckNonce={requestedChatDeck?.nonce}
                    requestedInput={requestedChatInput?.input}
                    requestedInputNonce={requestedChatInput?.nonce}
                    activeVoice={activeChatVoice}
                    isMobile={isMobile}
                    landingTab={chatLandingTab}
                  />
                </div>
              ),
            }}
            renderSettings={(section, onNavigate, onBackToApp) => (
              <StoryWorkspaceSettingsPage
                activeSection={section}
                onBackToApp={onBackToApp}
                onOpenShareSource={async (share, inList) => {
                  if (!stillCurrent() || !inList()) return;
                  if (share.kind === 'chat') {
                    handleStoryWorkspaceChatThreadRequest(share.source_id);
                    onNavigate('/story-workspace/chat');
                    return;
                  }
                  const origin = window.location.href;
                  const engine = engineRef.current;
                  const draft = engine?.getState();
                  if (!draft || selectedStateLoading || hasPendingInput(draft)) throw Error('SHARE_SOURCE_UNAVAILABLE');
                  if (draft.id === share.source_id) {
                    onNavigate('/story-workspace/writing');
                    return;
                  }
                  const signature = getEditorStatePersistenceSignature(draft);
                  const canOpen = () => {
                    const live = engineRef.current?.getState();
                    return stillCurrent() && inList() && engineRef.current === engine && window.location.href === origin && !!live
                      && !hasPendingInput(live) && getEditorStatePersistenceSignature(live) === signature;
                  };
                  await ensureSessionPersistedForAgent(draft.id);
                  if (!canOpen()) throw Error('SHARE_SOURCE_UNAVAILABLE');
                  const session = await getSession(share.source_id);
                  if (!canOpen() || session.id !== share.source_id) throw Error('SHARE_SOURCE_UNAVAILABLE');
                  if (!session.editor_state || !loadPersistedEditorSession({sessionId: session.id, editorState: session.editor_state, labels: session.labels})) throw Error('SHARE_SOURCE_UNAVAILABLE');
                  onNavigate('/story-workspace/writing');
                }}
                claudeMcpDetailServerName={claudeMcpDetailServerName}
                connectorSettingsFocusNonce={connectorSettingsFocusNonce}
                currentLanguage={currentLanguage}
                isMobile={isMobile}
                languageCodes={LANGUAGE_CODES}
                onCloseNotionDetail={closeNotionConnectorDetail}
                onCloseClaudeMcpDetail={closeClaudeMcpDetail}
                onEnergyBarChange={() => setShowEnergyBar((value) => !value)}
                onLanguageChange={handleUILanguageChange}
                onNavigate={onNavigate}
                onOpenNotionDetail={openNotionConnectorDetail}
                onOpenClaudeMcpDetail={openClaudeMcpDetail}
                showEnergyBar={showEnergyBar}
                showNotionConnectorDetail={showNotionConnectorDetail}
                workDeckContent={storyWorkspaceDeckSettingsManager}
              />
            )}
        />
      </div>}

      {(writingDocument || writingRouteActive) && (
        <WritingWorkspaceSplitPane
          chat={(
            <ChatView
              activeVoice={activeChatVoice}
              prepareWritingContext={prepareWritingContext}
              isMobile={mobileWriting}
              landingTab="history"
              onEditorWriteConfirmed={handleEditorWriteConfirmed}
              requestedThreadId={requestedChatThreadId}
              requestedThreadNonce={requestedChatThreadNonce}
            />
          )}
          chatOpen={!writingDocument && Boolean(writingChatSource && requestedChatThreadId)}
          isMobile={mobileWriting}
          onCloseChat={() => {
            const source = writingChatSource;
            setWritingChatSource(null);
            if (source?.trigger) requestAnimationFrame(() => {
              if (stillCurrent() && source.sessionId === engineRef.current?.getState().id && source.trigger?.isConnected) {
                source.trigger.focus({preventScroll: true});
              }
            });
          }}
        >
        <div className="writing-page" data-mobile-layout={mobileWriting ? 'true' : undefined} style={{
          display: 'flex',
          flexDirection: mobileWriting ? 'column' : undefined,
          width: '100%',
          height: '100%',
          minWidth: 0,
          minHeight: 0,
          paddingBottom: mobileWriting ? 0 : writingBottomPadding,
          fontFamily: 'var(--font-family-ui)',
          boxSizing: 'border-box'
        }}>
          {writingNotice && (
            <Toast key={writingNotice.sequence} message={i18n.t(`writingFeedback.${writingNotice.key}`)}
              role={writingNotice.key === 'saved' ? 'status' : 'alert'} onClose={dismissWritingNotice} />
          )}
          {mobileWriting && !writingDocument ? <header className="writing-page-header">
            <button type="button" className="writing-page-header__back" aria-label={`← ${i18n.t('nav.more')}`}
              onClick={() => {setMobileMoreOpen(true);setMobileMoreNonce(value => value + 1);}}>
              <IconChevronLeft />{i18n.t('nav.more')}
            </button>
            <h1>{i18n.t('nav.writing')}</h1>
            <div ref={setChooserNavigation} className="writing-page-header__chooser" />
          </header> : null}
          {/* New Session "+" button - top left (desktop only) */}
          {diaryReady && !mobileWriting && (
            <button
              onClick={handleNewSessionClick}
              title="New Session"
              style={{
                position: 'fixed',
                left: 'calc(var(--story-workspace-sidebar-width, 240px) + 20px)',
                top: '24px',
                zIndex: 101,
                width: '32px',
                height: '32px',
                border: 'none',
                borderRadius: '50%',
                backgroundColor: 'var(--color-bg-surface-solid)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 6px var(--color-shadow-medium)',
                fontSize: '20px',
                fontWeight: '300',
                color: 'var(--color-text-secondary)',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
                e.currentTarget.style.transform = 'scale(1.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--color-bg-surface-solid)';
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              +
            </button>
          )}

          {/* Left toolbar - floating on top (desktop only) */}
          {diaryReady && !mobileWriting && (
            <div style={{
              position: 'fixed',
              left: 'calc(var(--story-workspace-sidebar-width, 240px) + 12px)',
              top: '52px',
              zIndex: 100
            }}>
              <LeftToolbar
                onInsertAgent={handleInsertAgent}
                onToggleAlign={handleToggleAlign}
                onShowCalendar={() => setShowCalendarPopup(true)}
                onSaveToday={handleSaveToday}
                onShareNote={openNoteShare}
                shareLabel={i18n.t('noteShare.title')}
                onToggleTalking={handleToggleTalking}
                isAligned={commentsAligned}
                isTalking={userTalking}
              />
            </div>
          )}

          {/* @@@ Mobile floating toolbar - top right corner */}
          {diaryReady && mobileWriting && (
            <div className="writing-mobile-tools" inert={chooserExpanded ? true : undefined} style={{
              position: 'fixed',
              top: 'calc(10px + env(safe-area-inset-top, 0px))',
              right: '10px',
              display: 'flex',
              gap: '8px',
              zIndex: 1000
            }}>
              <button type="button" onClick={openNoteShare} aria-label={i18n.t('noteShare.title')} title={i18n.t('noteShare.title')} style={{width:44,height:44,border:'none',borderRadius:'50%',background:'var(--color-bg-surface-solid)',color:'var(--color-text-secondary)',display:'grid',placeItems:'center',boxShadow:'0 2px 6px var(--color-shadow-medium)'}}>
                <IconShare style={{width:20,height:20}}/>
              </button>
              <button
                type="button"
                onClick={() => setShowCalendarPopup(true)}
                aria-label="Calendar"
                title="Calendar"
                style={{
                  width: '44px',
                  height: '44px',
                  border: 'none',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-bg-surface-solid)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 6px var(--color-shadow-medium)',
                  color: 'var(--color-text-secondary)'
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  aria-hidden="true">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </button>
              <button
                type="button"
                onClick={handleNewSessionClick}
                title="New Session"
                style={{
                  width: '44px',
                  height: '44px',
                  border: 'none',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-bg-surface-solid)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 6px var(--color-shadow-medium)',
                  fontSize: '24px',
                  fontWeight: '300',
                  color: 'var(--color-text-secondary)',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--color-bg-hover)';
                  e.currentTarget.style.transform = 'scale(1.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--color-bg-surface-solid)';
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                +
              </button>
              <button
                type="button"
                onClick={handleInsertAgent}
                title="Insert Agent Chat"
                style={{
                  width: '44px',
                  height: '44px',
                  border: 'none',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-bg-surface-solid)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px var(--color-shadow-medium)',
                  transition: 'all 0.2s ease',
                  fontSize: '24px',
                  fontWeight: 600,
                  color: 'var(--color-text-body)',
                  fontFamily: 'monospace'
                }}
              >
                @
              </button>
            </div>
          )}

          <div
            className="writing-editor-viewport"
            aria-busy={!diaryReady}
            style={{
              flex: 1,
              minHeight: 0,
              position: 'relative',
              overflow: 'hidden',
              // @@@ Disable horizontal scrolling on mobile
              ...(mobileWriting ? { overflowX: 'hidden', touchAction: 'pan-y' } : {})
            }}
          >
            <div style={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              width: '100%',
              margin: '0 auto'
            }}>
              <div ref={setChooserSurface} className="writing-scroll-region" style={mobileWriting ? {flex:1,minHeight:0,position:'relative',display:'flex'} : {display:'contents'}}>
              <NotebookLines mobile={mobileWriting} inert={mobileWriting && chooserExpanded} scrollRef={scrollContainerRef}
                onBlankPaper={y => lastWritingCell.current?.continueAtEnd(y)}
                onScrollTop={top => {savedScrollTop.current = top;}}>
                <div style={{
                  position: 'relative',
                  maxWidth: '600px'
                }}>
                  {/* State chooser widget - always shown, collapses when state selected */}
                  <div style={{
                    height: mobileWriting ? 'auto' : '32px',  // Desktop retains the original metadata slot.
                    marginBottom: mobileWriting ? 0 : '10.8px'  // Desktop notebook alignment.
                  }}>
                    <StateChooser
                      mobile={mobileWriting}
                      active={writingDocument ? writingDocument.active : writingRouteActive && !mobileMoreOpen}
                      navigationTarget={chooserNavigation}
                      overlayTarget={chooserSurface}
                      openNonce={writingDocument?.openChooserNonce}
                      onViewChange={handleChooserView}
                      stateConfig={stateConfig}
                      selectedState={diaryReady ? state?.selectedState ?? selectedState : null}
                      selectedStateLoading={selectedStateLoading}
                      createdAt={diaryReady ? state?.createdAt : undefined}
                      sessionLabels={diaryReady ? currentSessionLabels : []}
                      onChoose={handleStateChoose}
                    />
                  </div>

                  {/* Render cells sequentially with per-cell highlights */}
                  {diaryReady && state.cells.map((cell, idx) => {
                    if (cell.type === 'text') {
                      const textCell = cell as TextCell;
                      // Use local text if available, otherwise use engine state
                      const content = localTexts.get(cell.id) ?? textCell.content;
                      const hasSuggestion = state.cells.some(
                        (candidate) => candidate.type === 'writing-suggestion'
                          && candidate.anchor.textCellId === cell.id,
                      );
                      const hasStreamingSuggestion = state.cells.some(
                        (candidate) => candidate.type === 'writing-suggestion'
                          && candidate.status === 'streaming',
                      );
                      const canGenerateSuggestion = content.trim().length > 0
                        && !hasSuggestion
                        && !hasStreamingSuggestion;

                      return (
                        <div key={cell.id} data-writing-text-cell style={{
                          position: 'relative',
                          marginTop: 0
                        }}>
                          <NoteNotionTextCell key={JSON.stringify([user?.id, state.id])} content={content}
                            ref={idx === state.cells.length - 1 ? lastWritingCell : undefined}
                            onTextChange={text => handleTextChange(cell.id, text)}
                            onCompositionStart={() => handleCompositionStart(cell.id)}
                            onCompositionCommit={text => handleCompositionEnd(cell.id, text)}
                            documentActive={writingDocument?.active ?? writingRouteActive}>
                            {/* Highlight layer for this cell */}
                            <div className="writing-text-highlight" style={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              pointerEvents: 'none',
                              fontSize: mobileWriting ? 'var(--writing-font-size)' : '18px',
                              lineHeight: mobileWriting ? 'var(--writing-line-height)' : '1.8',
                              color: 'transparent',
                              fontFamily: "'Excalifont', 'Xiaolai', 'Georgia', serif",
                              zIndex: 0
                            }}>
                              {renderHighlightedText(content)}
                            </div>

                            {/* Textarea for this cell */}
                            <textarea
                              className="writing-prose"
                              aria-label={`${i18n.t('nav.writing')} ${idx + 1}`}
                              rows={mobileWriting ? 1 : undefined}
                              ref={createTextareaRef(cell.id)}
                              value={content}
                              onChange={(e) => handleTextChange(cell.id, e.target.value)}
                              onCompositionStart={() => handleCompositionStart(cell.id)}
                              onCompositionEnd={(e) => handleCompositionEnd(cell.id, e.currentTarget.value)}
                              onPaste={(e) => handlePaste(cell.id, e)}
                              onSelect={(e) => handleCursorChange(cell.id, e)}
                              onClick={(e) => handleCursorChange(cell.id, e)}
                              onKeyUp={(e) => handleCursorChange(cell.id, e)}
                              onKeyDown={(e) => handleKeyDown(cell.id, e)}
                              placeholder={idx === 0 ? "Start writing..." : "Continue writing..."}
                              style={{
                                width: '100%',
                                border: 'none',
                                outline: 'none',
                                resize: 'none',
                                fontSize: mobileWriting ? 'var(--writing-font-size)' : '18px',
                                lineHeight: mobileWriting ? 'var(--writing-line-height)' : '1.8',
                                fontFamily: "'Excalifont', 'Xiaolai', 'Georgia', serif",
                                background: 'transparent',
                                color: 'var(--color-text-body)',
                                caretColor: 'var(--color-text-body)',
                                position: 'relative',
                                zIndex: 1,
                                marginBottom: '0px',
                                overflow: 'hidden',
                                overflowWrap: 'break-word',
                                wordWrap: 'break-word',
                                whiteSpace: 'pre-wrap',
                                minHeight: mobileWriting ? 'var(--writing-line-height)' : '32px',
                                height: 'auto'
                              }}
                            />
                          </NoteNotionTextCell>

                          {canGenerateSuggestion ? (
                            <WritingSuggestionTrigger
                              onGenerate={() => { generateSuggestion(cell.id); }}
                            />
                          ) : null}

                        </div>
                      );
                    } else if (cell.type === 'writing-suggestion') {
                      return (
                        <WritingSuggestionCell
                          key={cell.id}
                          cell={cell as WritingSuggestionCellData}
                          isLatestSuggestion={cell.id === latestWritingSuggestionCellId}
                          onRetry={() => { retrySuggestion(cell.id); }}
                        />
                      );
                    } else if (cell.type === 'widget' && cell.widgetType === 'chat') {
                      return (
                        <ChatWidgetUI
                          key={JSON.stringify([account.id, state.id, cell.id, (cell.data as ChatWidgetData).id])}
                          isMobile={mobileWriting}
                          data={cell.data as ChatWidgetData}
                          onSendMessage={(msg) => handleChatSend(cell.id, msg)}
                          onOpenChat={(cell.data as ChatWidgetData).threadId ? (threadId, trigger) => {
                            const d = cell.data as ChatWidgetData;
                            handleOpenWritingChatThread(threadId, {
                              name: d.voiceConfig.name,
                              systemPrompt: d.voiceConfig.tagline,
                              icon: d.voiceConfig.icon,
                              color: d.voiceConfig.color,
                            }, trigger);
                          } : undefined}
                          onDelete={() => handleChatDelete(cell.id)}
                          onToggleCollapse={(collapsed) => handleChatToggleCollapse(cell.id, collapsed)}
                          linkState={(cell.data as ChatWidgetData).threadId ? undefined : cardLinks.get((cell.data as ChatWidgetData).id)}
                          isProcessing={chatStreaming.has(cell.id)}
                          streamingText={chatStreaming.get(cell.id)?.text}
                          streamingReasoning={chatStreaming.get(cell.id)?.reasoning}
                          isReasoningDone={chatStreaming.get(cell.id)?.reasoningDone}
                        />
                      );
                    }
                    return null;
                  })}

                </div>

                {/* Comments layer (absolute positioned) - hide on mobile */}
                {diaryReady && !mobileWriting && (() => {
                  // @@@ Calculate global max line width across all groups for alignment
                  const globalMaxLineWidth = Math.max(
                    0,
                    ...Array.from(commentGroups.values()).map(g => g.maxLineWidth)
                  );

                  return Array.from(commentGroups.entries()).map(([groupKey, group]) => {
                    const currentIndex = groupPages.get(groupKey) || 0;

                    // @@@ Get the specific textarea for this group's cell
                    const cellTextarea = textareaRefs.current.get(group.cellId);
                    if (!cellTextarea) return null;

                    const cellWrapper = cellTextarea.closest<HTMLElement>('[data-writing-text-cell]');
                    if (!cellWrapper) return null;

                    const cellOffsetTop = cellWrapper.offsetTop;

                    // @@@ Calculate line height from textarea styles
                    const computedStyle = window.getComputedStyle(cellTextarea);
                    const fontSize = parseFloat(computedStyle.fontSize) || 18;
                    const lineHeightRatio = parseFloat(computedStyle.lineHeight) / fontSize || 1.8;
                    const lineHeight = fontSize * lineHeightRatio;

                    const containerPadding = parseFloat(window.getComputedStyle(cellWrapper.parentElement || cellWrapper).paddingLeft) || 20;
                    const gap = Math.max(30, window.innerWidth * 0.02);
                    // @@@ Use global max width when aligned, otherwise use group's max width
                    const lineWidthToUse = commentsAligned ? globalMaxLineWidth : group.maxLineWidth;
                    const leftPosition = containerPadding + lineWidthToUse + gap + (lineHeight * 2);  // @@@ Move right 2 line heights

                    // @@@ Position using offsetTop (scroll-independent)
                    // centerY is already relative to cell's top, so just add:
                    // - cellOffsetTop: position relative to content container
                    // - 20px: scroll container top padding
                    // - 32px: StateChooser fixed height
                    // - 10.8px: StateChooser marginBottom
                    // - subtract lineHeight * 2: move up to top of 2-line block
                    // - subtract lineHeight / 3: additional upward adjustment
                    const topPosition = cellOffsetTop + group.centerY + 20 + 32 + 10.8 - lineHeight * 2 - (lineHeight / 3);

                    // @@@ If expanded, use the expanded comment ID (stable), otherwise use current index
                    const isExpanded = group.comments.some(c => c.id === expandedCommentId);
                    const displayedComment = isExpanded
                      ? group.comments.find(c => c.id === expandedCommentId)!
                      : group.comments[currentIndex];
                    const displayedIndex = isExpanded
                      ? group.comments.findIndex(c => c.id === expandedCommentId)
                      : currentIndex;

                    if (!displayedComment) return null;

                    return (
                      <CommentGroupCard
                        key={groupKey}
                        comments={group.comments}
                        currentIndex={displayedIndex}
                        onNavigate={(idx) => handleGroupNavigate(groupKey, idx)}
                        position={{
                          top: topPosition,
                          left: leftPosition
                        }}
                        isExpanded={isExpanded}
                        onToggleExpand={() => {
                          setExpandedCommentId(prev => {
                            const anyExpanded = group.comments.some(c => c.id === prev);
                            if (anyExpanded) return null;
                            return displayedComment.id;
                          });
                        }}
                        onStar={() => handleCommentStar(displayedComment.id)}
                        onKill={() => handleCommentKill(displayedComment.id)}
                        onSendChatMessage={(msg) => handleCommentChatSend(displayedComment.id, msg)}
                        isChatProcessing={commentChatProcessing.has(displayedComment.id)}
                        voiceConfigs={voiceConfigs}
                      />
                    );
                  });
                })()}

                {/* @@@ Mobile comment popup - show when cursor is in highlighted area */}
                {diaryReady && mobileWriting && mobileActiveComment && (
                  <div style={{
                    position: 'fixed',
                    bottom: 'calc(20px + env(safe-area-inset-bottom, 0px))',
                    maxHeight: 'min(40dvh, 20rem)',
                    boxSizing: 'border-box',
                    overflowY: 'auto',
                    overflowWrap: 'anywhere',
                    left: '10px',
                    right: '10px',
                    background: 'var(--color-bg-surface-solid)',
                    border: '2px solid var(--color-border-neutral)',
                    borderRadius: '12px',
                    padding: '16px',
                    boxShadow: '0 8px 24px var(--color-shadow-medium)',
                    zIndex: 100,
                    fontFamily: "'Excalifont', 'Xiaolai', 'Georgia', serif",
                    animation: 'slideInFromBottom 0.3s ease-out'
                  }}>
                    <div style={{
                      display: 'flex',
                      gap: '12px',
                      alignItems: 'flex-start'
                    }}>
                      {(() => {
                        const Icon = iconMap[mobileActiveComment.icon as keyof typeof iconMap] || FaBrain;
                        const colors = commentColors(mobileActiveComment.color);
                        return (
                          <>
                            <Icon size={20} color={colors.text} style={{ marginTop: '2px', flexShrink: 0 }} />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontWeight: 600, fontSize: '16px', color: colors.text, marginBottom: '8px' }}>
                                {mobileActiveComment.voice}
                              </div>
                              <div style={{ fontSize: '15px', lineHeight: '1.5', color: 'var(--color-text-body)' }}>
                                {mobileActiveComment.comment}
                              </div>
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </NotebookLines>

              </div>
              {/* Debug stats bar at bottom */}
              <div className="writing-feedback" style={{
                position: 'fixed',
                bottom: 0,
                left: 'var(--story-workspace-sidebar-width, 240px)',
                right: 'var(--story-workspace-writing-chat-width, 0px)',
                padding: mobileWriting ? '8px 12px' : '10px 20px',
                borderTop: '1px solid var(--color-border-neutral)',
                fontSize: mobileWriting ? '11px' : '12px',
                color: 'var(--color-text-secondary)',
                display: 'flex',
                gap: mobileWriting ? '12px' : '20px',
                flexWrap: mobileWriting ? 'wrap' : 'nowrap',
                backgroundColor: 'var(--color-bg-paper)',
                zIndex: 50
              }}>
                {mobileWriting && choiceSaveError && choiceSaveError.sessionId === state.id && choiceSaveError.stateId === (state.selectedState ?? selectedState) ? <span role="alert" className="writing-choice-error">
                  {currentLanguage === 'zh' ? '心情保存失败，请重试。' : 'Emotion could not be saved. Please retry.'}
                  <button type="button" disabled={choiceRetryPending} onClick={async () => {
                    setChoiceRetryPending(true);
                    try {await saveChosenPreference(choiceSaveError.stateId, choiceSaveError.sessionId, choiceSaveError.sequence);} finally {setChoiceRetryPending(false);}
                  }}>{i18n.t('chat.activity.retry')}</button>
                </span> : null}
                <span>Weight: {lastEntry?.weight || 0}</span>
                <span>Applied: {appliedComments.length}</span>
                <span>Groups: {commentGroups.size}</span>
                {showEnergyBar && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>Energy:</span>
                    <span
                      key={energyPulseKey}
                      style={{
                        display: 'inline-flex',
                        padding: '2px',
                        borderRadius: '999px',
                        animation: energyPulseKey > 0 ? 'energyPulse 0.6s ease-out' : 'none'
                      }}
                    >
                      <span style={{
                        width: mobileWriting ? '84px' : '120px',
                        height: '8px',
                        borderRadius: '999px',
                        background: 'rgba(102, 102, 102, 0.2)',
                        overflow: 'hidden',
                        display: 'block'
                      }}>
                        <span
                          style={{
                            display: 'block',
                            height: '100%',
                            width: `${Math.round(energyProgress * 100)}%`,
                            background: 'var(--color-text-secondary)',
                            borderRadius: '999px',
                            transition: 'width 0.25s ease',
                          }}
                        />
                      </span>
                    </span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Agent dropdown */}
          {dropdownVisible && (
            <AgentDropdown
              voices={voiceConfigs}
              position={dropdownPosition}
              onSelect={handleAgentSelect}
              onClose={() => setDropdownVisible(false)}
            />
          )}
        </div>
        </WritingWorkspaceSplitPane>
      )}
      {showWarning && (
        <EntryPrompt title={i18n.t('entryPrompt.fresh')} onCancel={() => setShowWarning(false)}>
          <p>{i18n.t('entryPrompt.freshDescription')}</p>
          <div className="app-entry-prompt__actions">
            <button type="button" className="app-entry-prompt__danger" onClick={handleConfirmStartFresh}>
              {i18n.t('entryPrompt.deleteAll')}
            </button>
            <button type="button" onClick={() => setShowWarning(false)}>{i18n.t('entryPrompt.cancel')}</button>
          </div>
        </EntryPrompt>
      )}

      {/* Calendar Popup */}
      {noteShare && state?.id === noteShare.sessionId && <NoteShareDialog key={noteShare.sessionId} source={noteShare} save={() => ensureSessionPersistedForAgent(noteShare.sessionId)} onClose={() => setNoteShare(null)} actions={writingDocument?.noteShareActions}/>}

      {showCalendarPopup && (
        <CalendarPopup
          key={user?.id}
          onInsertArticle={async (href, title) => {
            const engine = engineRef.current;
            const note = engine?.getState();
            if (!engine || !note || !isAuthenticated || selectedStateLoading || note.id !== state?.id) throw Error('NOTE_UNAVAILABLE');
            const status = engine.insertNotionArticle(href, title);
            await ensureSessionPersistedForAgent(note.id);
            return status;
          }}
          onLoadEntry={handleLoadEntry}
          currentEntryId={state?.id}
          onEntryDeleted={handleCalendarEntryDeleted}
          onClose={() => setShowCalendarPopup(false)}
          onOpenTaskThread={handleCalendarTaskThreadRequest}
          onArrangeTask={handleCalendarArrangeTask}
          onOpenSettings={() => {
            if(writingDocument){setShowCalendarPopup(false);writingDocument.onOpenResources();return;}
            window.history.pushState({ inkDreamView: 'story-workspace' }, '', STORY_WORKSPACE_PATHS['settings-resources']);
            window.dispatchEvent(new PopStateEvent('popstate'));
          }}
          timezone={userTimezone}
          initialDateKey={getLocalDayKey(state?.createdAt, userTimezone) ?? getTodayKeyInTimezone(userTimezone)}
        />
      )}
    </>
  );
}
