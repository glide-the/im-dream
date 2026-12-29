// [Sync] 2026-12-27: Keep Token distribution inside the Settings shell and preserve its return target.
// [Sync] 2026-12-18: Preserve the current account's stable route when moving through Settings and returning to the app.
// [Sync] 2026-11-12: render external links inside the existing Settings shell.
// [Sync] 2026-11-03: retain the visited Chat subtree during authenticated route navigation.
// [Sync] 2026-11-01: forward the Writing page return to the existing narrow More menu without route or business changes.
// [Sync] 2026-10-15: render memory behavior through the existing Settings shell.
// [Sync] 2026-10-27: accept typed RN navigation and exclude mobile Dream workbench presentation through the existing router.
// [Input] Browser location/history, Story Workspace layout/sidebar, and route page skeletons.
// [Output] Resolve canonical Story Workspace paths and render every authenticated surface inside its shared layout.
// [Pos] Story Workspace state-router adapter for the existing App architecture.
// [Sync] 2026-09-05: resolve route-level browser UI from app/_dream/views while root app/** remains the sole Next router.
// [Sync] 2026-08-04: Task 5 Step 0 (C10) — path resolution moved to the pure
//                    storyWorkspacePath.ts seams: parameterized routes
//                    (/runs/:storyWorkspaceRunId/execution, /episodes/:id/review),
//                    URLSearchParams query parsing, and query-retaining
//                    pushState/replaceState. The Dream ?run= deep link now
//                    consumes the router-parsed query (Task 4 R2 absorbed);
//                    route switches clear the deep-link notice (Task 4 review
//                    leftover), and the surface link button routes in-app via
//                    handleNavigate (no full-page load).
// [Sync] 2026-08-04: Dream routes project every selected run to the fixed
//                    story_workspace_dream context state; raw WorkflowRun
//                    statuses never reach WorkflowContextBar.
// [Sync] 2026-08-16: route Settings / Work as the parent surface for Deck, resource, and plugin management.
// [Sync] 2026-08-13: explicit Dream/Execution Chat actions carry their bound
//                    thread through the router before opening canonical Chat.
// [Sync] 2026-08-31: render the creation guide on its own static route and use
//                    the recorded source history for its return navigation.
// [Sync] 2026-08-31: make Chat the unmatched-location fallback and rename retained App surfaces as workspace content, removing legacy app-view ownership.
// [Sync] 2026-09-02: pass the Execution query Episode UID without creating router-owned selection state.
/* eslint-disable react-refresh/only-export-components -- This explicit route module intentionally exports route helpers for App integration. */
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { StoryWorkspaceLayout } from '../components/story-workspace/layout/StoryWorkspaceLayout';
import {
  StoryWorkspaceReviewDetail,
  type StoryWorkspaceReviewSelection,
} from '../components/story-workspace/layout/StoryWorkspaceReviewDetail';
import {
  StoryWorkspaceSidebar,
} from '../components/story-workspace/layout/StoryWorkspaceSidebar';
import { StoryWorkspaceCreationGuide } from '../components/story-workspace/StoryWorkspaceCreationGuide';
import { useRunDeepLink } from '../hooks/story-workspace';
import type { WorkflowRun } from '../api/storyWorkspaceApi';
import {
  subscribeStoryWorkspaceOutput,
  type StoryWorkspaceOutputReceipt,
} from '../lib/story-workspace-events';
import {
  StoryWorkspaceCharactersPage,
  StoryWorkspaceDashboardPage,
  StoryWorkspaceDreamPage,
  StoryWorkspaceExecutionPage,
  StoryWorkspaceScenesPage,
  StoryWorkspaceSettingsPage,
  StoryWorkspaceStoriesPage,
  StoryWorkspaceSubscriptionPage,
  storyWorkspaceSettingsSectionForRoute,
} from '../views/story-workspace';
import {
  storyWorkspaceDreamReturnState,
  storyWorkspaceDreamShouldReturnToHistory,
} from '../views/story-workspace/storyWorkspaceDreamNavigation';
import {
  readStoryWorkspaceRunParam,
  readStoryWorkspaceEpisodeParam,
  readStoryWorkspaceDeckParam,
  resolveStoryWorkspacePath,
  storyWorkspaceCommitNavigation,
  storyWorkspaceDreamLegacyRunRedirectPath,
  storyWorkspaceDreamPathWithoutRun,
  storyWorkspaceDreamResolvedRunId,
  storyWorkspaceNavigationTarget,
  storyWorkspaceAllowsLegacyReviewPanel,
  storyWorkspaceDreamStageForRoute,
  STORY_WORKSPACE_PATHS,
  trimStoryWorkspaceTrailingSlash,
  type StoryWorkspaceRoute,
  type StoryWorkspaceRouteMatch,
} from './storyWorkspacePath';
import { storyWorkspaceDreamWorkflowContext } from './storyWorkspaceDreamContext';
import { storyWorkspaceDreamChatThread } from './storyWorkspaceChatBridge';
import {isReactNativeHost, mobileHostPath, reportMobileHostRoute} from '../platform/mobileHost';

export {
  resolveStoryWorkspacePath,
  STORY_WORKSPACE_PATHS,
  storyWorkspaceEpisodeReviewPath,
  storyWorkspaceExecutionEpisodePath,
  storyWorkspaceExecutionPath,
  STORY_WORKSPACE_ROUTE_PATTERNS,
} from './storyWorkspacePath';
export type { StoryWorkspaceRoute, StoryWorkspaceRouteMatch } from './storyWorkspacePath';

const STORY_WORKSPACE_SIDEBAR_COLLAPSED_KEY = 'ink-dream:story-workspace:sidebar-collapsed';

const DEFAULT_MATCH: StoryWorkspaceRouteMatch = {
  canonicalPath: STORY_WORKSPACE_PATHS.chat,
  route: 'chat',
  params: {},
  query: new URLSearchParams(),
};

function readStoryWorkspaceSidebarCollapsed() {
  try {
    return window.localStorage.getItem(STORY_WORKSPACE_SIDEBAR_COLLAPSED_KEY) === '1';
  } catch {
    return false;
  }
}

function storyWorkspaceHistoryState(sourceHref: string | null = null) {
  const currentState = window.history.state;
  return {
    ...storyWorkspaceDreamReturnState(currentState, sourceHref),
    inkDreamView: 'story-workspace',
  };
}

function replaceWithCanonicalPath(canonicalPath: string) {
  // The URL object keeps search/hash untouched (C10-④): canonicalization only
  // rewrites the pathname, so deep links (?run=) survive it.
  const canonicalUrl = new URL(window.location.href);
  canonicalUrl.pathname = canonicalPath;
  window.history.replaceState(storyWorkspaceHistoryState(), '', canonicalUrl);
}

/** Split an in-app href into pathname + search (query preserved, C10-⑤). */
function splitStoryWorkspaceHref(href: string): { pathname: string; search: string } {
  const queryIndex = href.indexOf('?');
  return queryIndex >= 0
    ? { pathname: href.slice(0, queryIndex), search: href.slice(queryIndex) }
    : { pathname: href, search: '' };
}

// Keep the return inside the router, with only durable, route-owned selections.
// Chat draft/agent launches and requested Reflections sections are single-use intents.
function settingsOrigin(match: StoryWorkspaceRouteMatch): string {
  const query = new URLSearchParams();
  if (match.route === 'dream' || match.route === 'episode-review' || storyWorkspaceDreamStageForRoute(match)) {
    const run = readStoryWorkspaceRunParam(match.query);
    if (run) query.set('run', run);
    else if (match.route === 'dream') {
      const deck = readStoryWorkspaceDeckParam(match.query);
      if (deck) query.set('deck', deck);
    }
  } else if (match.route === 'run-execution') {
    const episode = readStoryWorkspaceEpisodeParam(match.query);
    if (episode) query.set('episode', episode);
  }
  const suffix = query.toString();
  return suffix ? `${match.canonicalPath}?${suffix}` : match.canonicalPath;
}

function renderStoryWorkspaceRoute(
  match: StoryWorkspaceRouteMatch,
  onReview: (selection: StoryWorkspaceReviewSelection) => void,
  refreshNonce: number,
  onNavigate: (path: string, notice?: string) => void,
  onOpenChatThread: (threadId: string) => void,
  resolvedDreamRun: WorkflowRun | null,
  decksContent: ReactNode,
  workspaceContent: Partial<Record<'writing' | 'timeline' | 'analysis' | 'chat', ReactNode>>,
  renderSettings: StoryWorkspaceRouterProps['renderSettings'],
  onBackToApp: () => void,
) {
  const runId = storyWorkspaceDreamResolvedRunId(resolvedDreamRun);
  const initialDeckId = readStoryWorkspaceDeckParam(match.query);
  const dreamStage = storyWorkspaceDreamStageForRoute(match);
  switch (match.route) {
    case 'writing':
      return workspaceContent.writing ?? null;
    case 'timeline':
      return workspaceContent.timeline ?? <StoryWorkspaceDashboardPage title="时间线" description="在右侧工作区查看时间线。" />;
    case 'analysis':
      return workspaceContent.analysis ?? <StoryWorkspaceDashboardPage title="分析" description="在右侧工作区查看分析结果。" />;
    case 'chat':
      return workspaceContent.chat ?? <StoryWorkspaceDashboardPage title="对话" description="在右侧工作区打开对话。" />;
    case 'stories':
      return <StoryWorkspaceStoriesPage onReview={(story) => onReview({ resourceType: 'story', resourceId: story.id })} refreshNonce={refreshNonce} />;
    case 'characters':
      if (dreamStage) {
        return (
          <StoryWorkspaceDreamPage
            initialStage={dreamStage}
            initialDeckId={initialDeckId}
            onNavigate={onNavigate}
            onOpenChatThread={onOpenChatThread}
            resolvedRun={resolvedDreamRun}
            runId={runId}
          />
        );
      }
      return <StoryWorkspaceCharactersPage onReview={(character) => onReview({ resourceType: 'character', resourceId: character.id })} refreshNonce={refreshNonce} />;
    case 'scenes':
      if (dreamStage) {
        return (
          <StoryWorkspaceDreamPage
            initialStage={dreamStage}
            initialDeckId={initialDeckId}
            onNavigate={onNavigate}
            onOpenChatThread={onOpenChatThread}
            resolvedRun={resolvedDreamRun}
            runId={runId}
          />
        );
      }
      return <StoryWorkspaceScenesPage onReview={(scene) => onReview({ resourceType: 'scene', resourceId: scene.id })} refreshNonce={refreshNonce} />;
    case 'subscription':
      return renderSettings
        ? renderSettings(storyWorkspaceSettingsSectionForRoute(match.route), onNavigate, onBackToApp)
        : <StoryWorkspaceSubscriptionPage />;
    case 'settings':
    case 'settings-work':
    case 'settings-resources':
    case 'settings-plugins':
    case 'settings-external-links':
    case 'settings-behavior':
    case 'settings-model':
    case 'settings-tokens':
    case 'settings-about':
      return renderSettings
        ? renderSettings(storyWorkspaceSettingsSectionForRoute(match.route), onNavigate, onBackToApp)
        : <StoryWorkspaceSettingsPage
            activeSection={storyWorkspaceSettingsSectionForRoute(match.route)}
            currentLanguage="en"
            languageCodes={['en', 'zh']}
            onEnergyBarChange={() => undefined}
            onLanguageChange={() => undefined}
            onNavigate={onNavigate}
            onBackToApp={onBackToApp}
            showEnergyBar
          />;
    case 'decks':
      return <div className="story-workspace-decks-surface">{decksContent}</div>;
    case 'creation-guide':
      return (
        <StoryWorkspaceCreationGuide
          backLabel="返回上一页"
          onBack={() => {
            if (
              window.history.length > 1
              && storyWorkspaceDreamShouldReturnToHistory(window.history.state)
            ) {
              window.history.back();
              return;
            }
            onNavigate(STORY_WORKSPACE_PATHS.dream);
          }}
        />
      );
    case 'run-execution':
      return (
        <StoryWorkspaceExecutionPage
          key={match.params.storyWorkspaceRunId}
          onNavigate={onNavigate}
          onOpenChatThread={onOpenChatThread}
          runId={match.params.storyWorkspaceRunId}
          episodeId={readStoryWorkspaceEpisodeParam(match.query)}
        />
      );
    case 'episode-review':
    case 'dream':
    default:
      return (
        <StoryWorkspaceDreamPage
          initialDeckId={initialDeckId}
          onNavigate={onNavigate}
          onOpenChatThread={onOpenChatThread}
          resolvedRun={resolvedDreamRun}
          runId={runId}
        />
      );
  }
}

export interface StoryWorkspaceRouterProps {
  mobileMoreNonce?:number;
  onMobileMoreOpenChange?:(open:boolean)=>void;
  decksContent: ReactNode;
  workspaceContent?: Partial<Record<'writing' | 'timeline' | 'analysis' | 'chat', ReactNode>>;
  /** Reopen the actor-scoped Dream source thread before rendering canonical Chat. */
  onChatThreadRequest?: (threadId: string) => void;
  onRouteChange?: (route: StoryWorkspaceRoute) => void;
  renderSettings?: (
    section: ReturnType<typeof storyWorkspaceSettingsSectionForRoute>,
    onNavigate: (path: string, notice?: string) => void,
    onBackToApp: () => void,
  ) => ReactNode;
}

export function StoryWorkspaceRouter({
  mobileMoreNonce, onMobileMoreOpenChange,
  decksContent,
  workspaceContent = {},
  onChatThreadRequest,
  onRouteChange,
  renderSettings,
}: StoryWorkspaceRouterProps) {
  const [activeMatch, setActiveMatch] = useState<StoryWorkspaceRouteMatch>(
    () => {
      const target = new URL(mobileHostPath(window.location.pathname + window.location.search), window.location.origin);
      return resolveStoryWorkspacePath(target.pathname, target.search) ?? DEFAULT_MATCH;
    },
  );
  const [reviewSelection, setReviewSelection] = useState<StoryWorkspaceReviewSelection | null>(null);
  const [reviewSource, setReviewSource] = useState<StoryWorkspaceOutputReceipt | null>(null);
  const [reviewPanelOpen, setReviewPanelOpen] = useState(false);
  const [resourceRefreshNonce, setResourceRefreshNonce] = useState(0);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(readStoryWorkspaceSidebarCollapsed);
  // One-shot notice carried by a navigation (e.g. the execution page Gate
  // redirect, §5.5); cleared by the next location sync.
  const [routeNotice, setRouteNotice] = useState<string | null>(null);

  const activeRoute: StoryWorkspaceRoute = activeMatch.route;
  const [chatVisited,setChatVisited] = useState(activeMatch.route==='chat');
  useEffect(()=>{if(activeRoute==='chat')setChatVisited(true);},[activeRoute]);
  const isDreamRoute = activeRoute === 'dream'
    || activeRoute === 'episode-review'
    || storyWorkspaceDreamStageForRoute(activeMatch) !== null;

  // Dream page ?run= deep link (design_004 §4.3): the router parses the query
  // (C10-③), the hook resolves it actor-scoped; initial positioning only —
  // the selected run is surfaced through the WorkflowContextBar mount and
  // never frozen. Leaving the Dream routes clears run + notice (Task 5).
  const runDeepLink = useRunDeepLink(
    isDreamRoute,
    isDreamRoute ? readStoryWorkspaceRunParam(activeMatch.query) : null,
  );
  const handleToggleSidebarCollapse = useCallback(() => {
    setSidebarCollapsed((collapsed) => {
      const next = !collapsed;
      try {
        window.localStorage.setItem(STORY_WORKSPACE_SIDEBAR_COLLAPSED_KEY, next ? '1' : '0');
      } catch {
        // localStorage unavailable; collapse state simply stays session-local.
      }
      return next;
    });
  }, []);

  useEffect(() => subscribeStoryWorkspaceOutput((receipt) => {
    setResourceRefreshNonce((value) => value + 1);
    if (!storyWorkspaceAllowsLegacyReviewPanel(activeMatch)) return;
    setReviewSource(receipt);
    setReviewSelection({ resourceType: 'story', resourceId: receipt.story_id });
    setReviewPanelOpen(true);
  }), [activeMatch]);

  const handleOpenReview = useCallback((selection: StoryWorkspaceReviewSelection) => {
    setReviewSource(null);
    setReviewSelection(selection);
    setReviewPanelOpen(true);
  }, []);

  const syncFromLocation = useCallback(() => {
    const permitted = mobileHostPath(window.location.pathname + window.location.search);
    if (permitted !== window.location.pathname + window.location.search) {
      window.history.replaceState(storyWorkspaceHistoryState(), '', permitted);
    }
    const match = resolveStoryWorkspacePath(window.location.pathname, window.location.search);
    if (!match) return;

    if (match.route === 'dream-legacy') {
      const redirect = storyWorkspaceDreamLegacyRunRedirectPath(
        match.params.storyWorkspaceRunId,
        window.location.search,
      );
      const { pathname, search } = splitStoryWorkspaceHref(redirect);
      window.history.replaceState(storyWorkspaceHistoryState(), '', `${pathname}${search}`);
      const redirectedMatch = resolveStoryWorkspacePath(pathname, search);
      if (redirectedMatch) setActiveMatch(redirectedMatch);
      return;
    }

    if (trimStoryWorkspaceTrailingSlash(window.location.pathname) !== match.canonicalPath) {
      replaceWithCanonicalPath(match.canonicalPath);
    }
    setActiveMatch(match);
    onRouteChange?.(match.route);
    setRouteNotice(null);
  }, [onRouteChange]);

  useEffect(() => {
    const requestedRunId = isDreamRoute
      ? readStoryWorkspaceRunParam(activeMatch.query)
      : null;
    if (!requestedRunId || runDeepLink.missingRunId !== requestedRunId) return;
    const search = storyWorkspaceDreamPathWithoutRun(window.location.search);
    window.history.replaceState(
      storyWorkspaceHistoryState(),
      '',
      `${STORY_WORKSPACE_PATHS.dream}${search}`,
    );
    const fallback = resolveStoryWorkspacePath(STORY_WORKSPACE_PATHS.dream, search);
    if (fallback) setActiveMatch(fallback);
  }, [activeMatch.query, isDreamRoute, runDeepLink.missingRunId]);

  useEffect(() => {
    syncFromLocation();
    window.addEventListener('popstate', syncFromLocation);
    return () => window.removeEventListener('popstate', syncFromLocation);
  }, [syncFromLocation]);

  const handleNavigate = useCallback((
    path: string,
    notice?: string,
    requestedChatThreadId?: string,
  ) => {
    const { pathname, search } = splitStoryWorkspaceHref(mobileHostPath(path));
    const navigation = storyWorkspaceNavigationTarget(pathname, search);
    if (!navigation) return;

    const chatThreadId = requestedChatThreadId?.trim() || storyWorkspaceDreamChatThread(
      activeMatch,
      navigation.match.route,
      runDeepLink.run,
    );
    if (chatThreadId) onChatThreadRequest?.(chatThreadId);

    const target = navigation.href;
    if (window.location.pathname + window.location.search !== target) {
      // Legacy canonicalization replaces; ordinary in-app navigation adds a history entry.
      const sourceHref = window.location.pathname + window.location.search;
      storyWorkspaceCommitNavigation(
        window.history,
        storyWorkspaceHistoryState(navigation.replace ? null : sourceHref),
        target,
        navigation.replace,
      );
    }
    setActiveMatch(navigation.match);
    onRouteChange?.(navigation.match.route);
    setRouteNotice(notice ?? null);
  }, [activeMatch, onChatThreadRequest, onRouteChange, runDeepLink.run]);

  useEffect(() => {
    if (!isReactNativeHost()) return;
    reportMobileHostRoute(true);
    const navigate = (event: Event) => {
      const path = (event as CustomEvent<{path?: unknown}>).detail?.path;
      if (typeof path === 'string' && path.startsWith('/story-workspace/')) handleNavigate(path);
    };
    window.addEventListener('ink:host-navigate', navigate);
    return () => window.removeEventListener('ink:host-navigate', navigate);
  }, [activeMatch, handleNavigate]);

  const handleOpenChatThread = useCallback((threadId: string) => {
    handleNavigate(STORY_WORKSPACE_PATHS.chat, undefined, threadId);
  }, [handleNavigate]);

  // DEC-030: execution and the static creation guide keep Dream selected in
  // the app chrome; neither surface becomes another sidebar entry.
  const currentPath = activeRoute === 'creation-guide' || !(activeRoute in STORY_WORKSPACE_PATHS)
    ? STORY_WORKSPACE_PATHS.dream
    : STORY_WORKSPACE_PATHS[activeRoute as keyof typeof STORY_WORKSPACE_PATHS];
  const isSettingsRoute = activeRoute === 'settings'
    || activeRoute === 'settings-work'
    || activeRoute === 'settings-resources'
    || activeRoute === 'settings-plugins'
    || activeRoute === 'settings-external-links'
    || activeRoute === 'settings-behavior'
    || activeRoute === 'settings-model'
    || activeRoute === 'settings-tokens'
    || activeRoute === 'settings-about'
    || activeRoute === 'subscription';
  const { user } = useAuth();
  const owner = user?.id;
  const returnTo = useRef<{ owner: string; path: string } | null>(null);
  useLayoutEffect(() => {
    if (returnTo.current?.owner !== owner) returnTo.current = null;
    if (owner && !isSettingsRoute) returnTo.current = { owner, path: settingsOrigin(activeMatch) };
  }, [activeMatch, isSettingsRoute, owner]);

  function backToApp() {
    const origin = returnTo.current;
    handleNavigate(origin && origin.owner === owner ? origin.path : STORY_WORKSPACE_PATHS.dream);
  }

  return (
    <StoryWorkspaceLayout
      reviewPanel={storyWorkspaceAllowsLegacyReviewPanel(activeMatch) && reviewSelection ? (
        <StoryWorkspaceReviewDetail
          key={`${reviewSelection.resourceType}:${reviewSelection.resourceId}`}
          onChanged={() => setResourceRefreshNonce((value) => value + 1)}
          onSelectResource={(selection) => {
            setReviewSelection(selection);
            setReviewPanelOpen(true);
          }}
          onSurfaceLinkNavigate={handleNavigate}
          selection={reviewSelection}
          sourceReceipt={reviewSource}
        />
      ) : null}
      reviewPanelOpen={reviewPanelOpen}
      onReviewPanelOpenChange={setReviewPanelOpen}
      reviewPanelTitle="Agent 产出审阅"
      showSidebar={!isSettingsRoute && !isReactNativeHost()}
      sidebar={(
        <StoryWorkspaceSidebar
          mobileMoreNonce={mobileMoreNonce}
          onMobileMoreOpenChange={onMobileMoreOpenChange}
          collapsed={sidebarCollapsed}
          currentPath={currentPath}
          onNavigate={handleNavigate}
          onToggleCollapse={handleToggleSidebarCollapse}
        />
      )}
      sidebarCollapsed={sidebarCollapsed}
      workflowContext={isDreamRoute || isSettingsRoute
        ? null
        : storyWorkspaceDreamWorkflowContext(runDeepLink.run)}
    >
      {runDeepLink.notice && (
        <div className="story-workspace-deep-link-notice" role="status">
          <span>{runDeepLink.notice}</span>
          <button className="workflow-button" onClick={runDeepLink.dismissNotice} type="button">知道了</button>
        </div>
      )}
      {routeNotice && (
        <div className="story-workspace-deep-link-notice" role="status">
          <span>{routeNotice}</span>
          <button className="workflow-button" onClick={() => setRouteNotice(null)} type="button">知道了</button>
        </div>
      )}
      {(chatVisited || activeRoute==='chat') && <div data-testid="retained-chat-route" hidden={activeRoute!=='chat'} inert={activeRoute!=='chat'} style={{display:activeRoute==='chat'?'flex':'none',width:'100%',height:'100%',flex:1,minHeight:0,minWidth:0,overflow:'hidden'}}>
        {workspaceContent.chat ?? <StoryWorkspaceDashboardPage title="对话" description="在右侧工作区打开对话。" />}
      </div>}
      {activeRoute!=='chat' && <Fragment key={isSettingsRoute ? owner : undefined}>{renderStoryWorkspaceRoute(
        activeMatch,
        handleOpenReview,
        resourceRefreshNonce,
        handleNavigate,
        handleOpenChatThread,
        runDeepLink.run,
        decksContent,
        workspaceContent,
        renderSettings,
        backToApp,
      )}</Fragment>}
    </StoryWorkspaceLayout>
  );
}
