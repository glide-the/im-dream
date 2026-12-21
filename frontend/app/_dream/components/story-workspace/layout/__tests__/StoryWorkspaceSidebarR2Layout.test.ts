// [Sync] 2026-12-19: Assert account-scoped Deck projection and the shared Settings return callback on both routes.
// [Sync] 2026-12-18: Bind jumps to a ready editor, original owner, note content and latest visible request.
// [Sync] 2026-11-01: include shared More theme mode and follow existing subscription copy/navigation owners.
// [Input] Story Workspace sidebar, router, App Decks projection and subscription page sources.
// [Output] Node seam for the three-entry primary navigation, accessible More
//          disclosure, restored routes, and Product BFF subscription boundary.
// [Pos] Story Workspace sidebar R2 Red/Green regression test.
// [Sync] 2026-09-05: read Story Workspace route views from the relocated app/_dream/views tree.
// [Sync] 2026-08-14: assert Writing, Timeline, and Analysis are hidden from the
//                    sidebar while their route implementations remain intact.
// [Sync] 2026-08-14: assert the visible primary order is Chat, Dream, Decks.
// [Sync] 2026-08-15: assert Writing, Timeline, and Analysis are restored in their
//                    original positions and continue using the existing routes.
// [Sync] 2026-08-15: assert those restored entries live under the More disclosure.
// [Sync] 2026-08-16: allow the restored Deck maintenance popup to hand its selected Agent to Chat.
// [Sync] 2026-09-01: require completed Editor writes to activate the exact note
//                    before entering the sidebar-owned Writing target cell.
// [Sync] 2026-08-31: follow the Settings return control's localized accessible label.
// [Sync] 2026-08-31: lock the single Story Workspace shell, unchanged ChatWidgetUI layout, and resizable Writing Thread Chat handoff.
// [Sync] 2026-09-16: include retained-session logout error state in the sidebar auth owner seam.

import { expect, test } from '@playwright/test';
// @ts-expect-error Playwright Node seam reads source only; browser app omits Node types.
import { readFileSync } from 'node:fs';

const SIDEBAR = readFileSync(new URL('../StoryWorkspaceSidebar.tsx', import.meta.url), 'utf8');
const ROUTER = readFileSync(new URL('../../../../router/story-workspace.tsx', import.meta.url), 'utf8');
const APP = readFileSync(new URL('../../../../App.tsx', import.meta.url), 'utf8');
const EDITOR_WRITE = readFileSync(new URL('../../../chat/EditorWriteApprovalUI.tsx', import.meta.url), 'utf8');
const SESSION_LIFECYCLE = readFileSync(new URL('../../../../hooks/useSessionLifecycle.ts', import.meta.url), 'utf8');
const PATHS = readFileSync(new URL('../../../../router/storyWorkspacePath.ts', import.meta.url), 'utf8');
const SUBSCRIPTION = readFileSync(new URL('../../../../views/story-workspace/StoryWorkspaceSubscriptionPage.tsx', import.meta.url), 'utf8');
const SUBSCRIPTION_PRESENTATION = readFileSync(new URL('../../../../views/story-workspace/subscriptionPresentation.ts', import.meta.url), 'utf8');
const SETTINGS = readFileSync(new URL('../../../../views/story-workspace/StoryWorkspaceSettingsPage.tsx', import.meta.url), 'utf8');
const DREAM_LAUNCH = readFileSync(new URL('../../../../views/story-workspace/StoryWorkspaceDreamLaunch.tsx', import.meta.url), 'utf8');
const WRITING_SPLIT = readFileSync(new URL('../WritingWorkspaceSplitPane.tsx', import.meta.url), 'utf8');
const CHAT_WIDGET = readFileSync(new URL('../../../ChatWidgetUI.tsx', import.meta.url), 'utf8');
const RESIZE_HOOK = readFileSync(new URL('../../../../hooks/useResizableRightPanel.ts', import.meta.url), 'utf8');

test('sidebar restores legacy routes under an accessible More disclosure', () => {
  expect(SIDEBAR).toContain("dream: '/story-workspace/dream'");
  expect(SIDEBAR).toContain("decks: '/story-workspace/decks'");
  expect(SIDEBAR).toContain("chat: '/story-workspace/chat'");
  expect(SIDEBAR).toContain("writing: '/story-workspace/writing'");
  expect(SIDEBAR).toContain("timeline: '/story-workspace/timeline'");
  expect(SIDEBAR).toContain("analysis: '/story-workspace/analysis'");
  const primaryNavigation = SIDEBAR.slice(
    SIDEBAR.indexOf('<nav aria-label="Story Workspace 导航"'),
    SIDEBAR.indexOf('</nav>'),
  );
  const primaryOrder = ['chat', 'dream', 'decks'];
  primaryOrder.slice(0, -1).forEach((view, index) => {
    expect(primaryNavigation.indexOf(`view: '${view}'`)).toBeLessThan(
      primaryNavigation.indexOf(`view: '${primaryOrder[index + 1]}'`),
    );
  });
  const legacyNavigation = primaryNavigation.slice(
    primaryNavigation.indexOf('id="story-workspace-more-navigation"'),
  );
  const legacyOrder = ['writing', 'timeline', 'analysis'];
  legacyOrder.slice(0, -1).forEach((view, index) => {
    expect(legacyNavigation.indexOf(`view: '${view}'`)).toBeLessThan(
      legacyNavigation.indexOf(`view: '${legacyOrder[index + 1]}'`),
    );
  });
  expect(SIDEBAR).toContain('aria-controls="story-workspace-more-navigation"');
  expect(SIDEBAR).toContain('aria-expanded={showMoreNavigation}');
  expect(SIDEBAR).toContain("t('nav.more')");
  expect(SIDEBAR).toContain('currentPath === storyWorkspaceMainNavPaths.writing');
  expect(SIDEBAR).toContain('const Icon = item.icon as IconType;');
  expect(SIDEBAR).toContain('story-workspace-sidebar__icon');
  expect(SIDEBAR).toContain('aria-label={collapsed ? item.label : undefined}');
  expect(SIDEBAR).not.toContain("label: '订阅'");
  expect(SIDEBAR).not.toContain('故事管理');
  expect(SIDEBAR).not.toContain('角色管理');
  expect(SIDEBAR).not.toContain('场景管理');
  expect(SIDEBAR).not.toContain('创作者工作台');
  expect(DREAM_LAUNCH).toContain('id="dream-home-title">Dream');
});

test('Decks stays inside the workspace and projects the existing DeckManager into its main region', () => {
  expect(PATHS).toContain("decks: '/story-workspace/decks'");
  expect(ROUTER).toContain("case 'decks':");
  expect(ROUTER).toContain('decksContent: ReactNode;');
  expect(ROUTER).toContain('{decksContent}</div>');
  expect(ROUTER).toContain('story-workspace-decks-surface');
  expect(APP).toMatch(/<StoryWorkspaceRouter\s+key=\{user\?\.id\}\s+mobileMoreNonce=\{mobileMoreNonce\}\s+onMobileMoreOpenChange=\{setMobileMoreOpen\}\s+decksContent=\{storyWorkspaceDeckManager\}/);
  expect(APP).toContain('<DeckManager\n      onUpdate={handleDeckManagerUpdate}\n      onChatWithDeck={handleChatWithDeck}');
  expect(APP).toContain('onChatWithDeck={handleChatWithDeck}');
  expect(APP).not.toContain('onOpenDreamWithDeck');
  expect(APP).not.toContain('handleStoryWorkspaceOpenDecks');
  expect(SIDEBAR).toContain("decks: '/story-workspace/decks'");
  expect(SIDEBAR).not.toContain("action: 'open-decks'");
  expect(SIDEBAR).not.toContain('onOpenDecks');
  expect(SIDEBAR).toContain('aria-current={isCurrent ?');
  expect(SIDEBAR).not.toContain('DeckManager');
});

test('sidebar theme switch is a footer utility that follows the shared theme owner', () => {
  expect(SIDEBAR).toContain("import { getTheme, getThemeMode, onThemeChange, toggleTheme } from '../../../utils/theme'");
  expect(SIDEBAR).toContain("useState(() => getTheme() === 'dark')");
  expect(SIDEBAR).toContain('return onThemeChange((resolved, mode) =>');
  expect(SIDEBAR).toContain('toggleTheme();');
  expect(SIDEBAR).toContain("aria-label={isDark ? '切换到浅色' : '切换到深色'}");
  expect(SIDEBAR).toContain("title={isDark ? '切换到浅色' : '切换到深色'}");
  const footerMarkup = SIDEBAR.slice(
    SIDEBAR.indexOf('<footer className="story-workspace-sidebar__footer">'),
    SIDEBAR.indexOf('</footer>'),
  );
  expect(footerMarkup.indexOf('story-workspace-sidebar__theme-button')).toBeLessThan(
    footerMarkup.indexOf('story-workspace-sidebar__settings-button'),
  );
  expect(SIDEBAR).not.toContain('localStorage');
});

test('Dream keeps its durable My Dream list while subscription uses the real monthly Token boundary', () => {
  expect(PATHS).toContain("subscription: '/story-workspace/subscription'");
  expect(ROUTER).toContain("case 'subscription'");
  expect(DREAM_LAUNCH).toContain('我的 Dream');
  expect(SUBSCRIPTION).toContain('useStoryWorkspaceSubscription');
  expect(SUBSCRIPTION).toContain('Dream · Subscription');
  expect(SUBSCRIPTION).toContain("from './subscriptionPresentation'");
  expect(SUBSCRIPTION_PRESENTATION).toContain("{ id: 'info', label: '订阅信息' }");
  expect(SUBSCRIPTION_PRESENTATION).toContain("{ id: 'allowance', label: '我的额度' }");
  expect(SUBSCRIPTION_PRESENTATION).toContain("{ id: 'plans', label: '可选套餐' }");
  expect(SUBSCRIPTION).toContain('aria-labelledby');
  expect(SUBSCRIPTION).not.toContain('STORY_WORKSPACE_DREAM_PLANS');
  expect(SUBSCRIPTION).not.toContain('订阅功能即将开放');
  expect(SUBSCRIPTION).not.toContain('fetch(');
  expect(SUBSCRIPTION).not.toContain('apiUrl');
  expect(SUBSCRIPTION).not.toContain('localStorage');
});

test('subscription moves into the focused Settings layout', () => {
  const footerMarkup = SIDEBAR.slice(
    SIDEBAR.indexOf('<footer className="story-workspace-sidebar__footer">'),
    SIDEBAR.indexOf('</footer>'),
  );
  expect(footerMarkup).not.toContain('subscriptionItem');
  expect(footerMarkup).not.toContain("onNavigate('/story-workspace/subscription')");
  expect(SIDEBAR).toContain("handleNavigate('/story-workspace/settings')");
  expect(SETTINGS).toContain("id: 'settings-subscription'");
  expect(SETTINGS).toContain("path: '/story-workspace/subscription'");
  expect(SETTINGS).toContain('StoryWorkspaceSubscriptionPage');
  expect(ROUTER).toContain("case 'settings':");
  expect(ROUTER).toContain("case 'subscription':");
  const render = 'renderSettings(storyWorkspaceSettingsSectionForRoute(match.route), onNavigate, onBackToApp)';
  expect(ROUTER.slice(ROUTER.indexOf("case 'subscription':"), ROUTER.indexOf("case 'settings':"))).toContain(render);
  expect(ROUTER.slice(ROUTER.indexOf("case 'settings':"))).toContain(render);
  expect(SETTINGS).toContain("onClick={onBackToApp ?? (() => onNavigate('/story-workspace/dream'))}");
  expect(APP).not.toContain("setCurrentView('settings')");
  expect(SETTINGS).toContain('<section aria-labelledby=');
  expect(SETTINGS).toContain('className="story-workspace-settings__section"');
  expect(SETTINGS).toContain('role="region"');
  expect(SETTINGS).toContain("aria-label={t('settings.workspace.backToApp')}");
  expect(SETTINGS).toContain("onNavigate('/story-workspace/dream')");
  expect(ROUTER).toContain('showSidebar={!isSettingsRoute && !isReactNativeHost()}');
  expect(ROUTER).toContain("|| activeRoute === 'subscription'");
  expect(ROUTER).toContain('workflowContext={isDreamRoute || isSettingsRoute');
});

test('restored page links stay in the Story Workspace shell', () => {
  expect(PATHS).toContain("writing: '/story-workspace/writing'");
  expect(PATHS).toContain("timeline: '/story-workspace/timeline'");
  expect(PATHS).toContain("analysis: '/story-workspace/analysis'");
  expect(PATHS).toContain("chat: '/story-workspace/chat'");
  expect(ROUTER).toContain('workspaceContent');
  expect(ROUTER).toContain("case 'writing':");
  expect(ROUTER).toContain("case 'timeline':");
  expect(ROUTER).toContain("case 'analysis':");
  expect(ROUTER).toContain("case 'chat':");
  expect(APP).toContain('workspaceContent={{');
  expect(APP).toContain('writingRouteActive');
  expect(APP).toContain('onRouteChange={handleStoryWorkspaceRouteChange}');
  expect(APP).toContain('Start writing...');
  expect(APP).not.toContain('handleAppViewChange');
  expect(APP).not.toContain('TopNavBar');
  expect(APP).not.toContain("currentView === 'writing'");
});

test('writing keeps the existing ChatWidgetUI layout and opens canonical Chat in one resizable right panel', () => {
  expect(APP).toContain('<WritingWorkspaceSplitPane');
  expect(APP).toContain('requestedThreadId={requestedChatThreadId}');
  expect(APP).toContain('handleOpenWritingChatThread(threadId');
  expect(CHAT_WIDGET).toContain('Chat →');
  expect(CHAT_WIDGET).toContain('onSendMessage');
  expect(CHAT_WIDGET).toContain('onToggleCollapse');
  expect(CHAT_WIDGET).toContain('streamingText');
  expect(APP).toContain('onOpenChat={(cell.data as ChatWidgetData).threadId');
  expect(WRITING_SPLIT).toContain('role="separator"');
  expect(WRITING_SPLIT).toContain('resize.handleResizePointerDown');
  expect(WRITING_SPLIT).toContain('resize.handleResizeKeyDown');
  expect(RESIZE_HOOK).toContain('export function useResizableRightPanel');
  expect(RESIZE_HOOK).toContain('window.localStorage.setItem(storageKey');
});

test('completed Editor writes open their exact note through canonical Writing', () => {
  expect(EDITOR_WRITE).toContain("window.dispatchEvent(new CustomEvent('editor:jump-to-cell'");
  expect(EDITOR_WRITE).toContain('{ detail: jumpTarget }');
  expect(APP).toContain("window.addEventListener('editor:jump-to-cell', handler)");
  expect(APP).toContain('STORY_WORKSPACE_PATHS.writing');
  expect(APP).toContain('await ensureSessionPersistedForAgent(originalId)');
  expect(APP).toContain('setPendingJump({target, sequence, owner: account})');
  expect(APP).toContain('!pendingJump || !writingVisible || selectedStateLoading || pendingJump.owner !== account');
  expect(APP).toContain('jumpToCellSequenceRef.current === sequence && stillCurrent()');
  expect(APP).toContain('await getSession(target.editorSessionId)');
  expect(APP).toContain('sessionId: target.editorSessionId');
  expect(APP).toContain('void activateEditorJumpTarget()');
  expect(APP).toContain('!current() || !unchanged() || session.id !== target.editorSessionId');
  expect(SESSION_LIFECYCLE).toContain('sessionToLoad && loadedSessionId && untouched()');
  expect(SESSION_LIFECYCLE).toContain("loadState(normalizedState, { source: 'remote' })");
  expect(SESSION_LIFECYCLE).toContain('ensuredSessionForDayRef.current = getTodayKeyInTimezone(');
  expect(APP).toContain('textareaRefs.current.get(target.cellId)');
  expect(APP).toContain('textarea?.isConnected');
  expect(APP).toContain('setWritingRouteActive(true)');
  expect(APP).toContain('window.clearTimeout(timer)');
  expect(APP).toContain('engine.getState().id !== destination || getEditorStatePersistenceSignature(engine.getState()) !== content');
  expect(APP).not.toContain('storyWorkspaceLegacyView');
  expect(APP).not.toContain('setCurrentView');
  expect(APP).not.toContain("import TopNavBar from './components/TopNavBar'");
  expect(APP).not.toContain('<TopNavBar');
});

test('workspace user area owns the floating logout menu', () => {
  expect(SIDEBAR).toContain('const { user, logout, authError } = useAuth();');
  expect(SIDEBAR).toContain('story-workspace-sidebar__user-menu');
  expect(SIDEBAR).toContain('story-workspace-sidebar__logout');
  expect(SIDEBAR).toContain('logout();');
});
