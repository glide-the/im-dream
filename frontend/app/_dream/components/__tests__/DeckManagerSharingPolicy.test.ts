// [Sync] 2026-12-18: Bind both management layers to browser modals and Deck-scoped related conversation results.
// [Sync] 2026-12-18: follow shared catalog, presentation, draft and localized version owners through both Web entry points.
// [Sync] 2026-11-03: Kastention设计目录及文件名迁移；同步文档引用，业务定义与执行行为保持。
// [Input] Enabled-only Deck home, Settings / Work management, original create flow, maintenance popup, constants, and APIs.
// [Output] Lock home projection, Work ownership, related Chat cleanup, and Deck versions.
// [Pos] Source-contract regression for Deck management scope.
// [Sync] 2026-09-05: read the Settings view from the relocated non-framework app/_dream/views tree.
// [Sync] 2026-08-16: require enabled-only Deck launch plus Settings / Work tabs and Work-owned switches.
// [Sync] 2026-08-17: require More → related Chat previews and locale-owned Work labels.
// [Sync] 2026-08-17: require Available/System Deck launcher groups with static system-default behavior.
// [Sync] 2026-08-17: require user/system Deck clicks to open the read-only preview page first.
// [Sync] 2026-08-17: require preview Demo dispatch to preserve Chat drafts and open DreamAgent runs in Dream.

// @ts-expect-error source-contract tests run in Node outside the frontend tsconfig.
import { readFileSync } from 'node:fs';
// @ts-expect-error source-contract tests run in Node outside the frontend tsconfig.
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

declare const process: { cwd(): string };

const read = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');
const COMPONENT = read('app/_dream/components/DeckManager.tsx');
const PANELS = read('app/_dream/components/deck/DeckManagerPanels.tsx');
const PRESENTATION = read('app/_dream/components/deck/deckPresentation.ts');
const CATALOG = read('app/_dream/api/deckReadApi.ts');
const DETAILS = read('app/_dream/components/DeckEditorModal.tsx');
const MANAGER_DIALOG = read('app/_dream/components/deck/DeckManagerDialog.tsx');
const DETAILS_STYLES = read('app/_dream/components/DeckEditorModal.css');
const VERSION_PANEL = read('app/_dream/components/deck/DeckVersionPanel.tsx');
const VERSION_DIALOG = read('app/_dream/components/deck/DeckVersionSubmitDialog.tsx');
const RUNTIME_PICKER = read('app/_dream/components/deck/DeckPluginVersionPicker.tsx');
const RUNTIME_BINDING = read('app/_dream/hooks/useDeckPluginBinding.ts');
const VERSION_API = read('app/_dream/api/deckVersionApi.ts');
const VERSION_HOOK = read('app/_dream/hooks/useDeckContentVersions.ts');
const PLUGIN_API = read('app/_dream/api/deckPluginApi.ts');
const API = read('app/_dream/api/voiceApi.ts');
const CHAT_API = read('app/_dream/api/chatHistoryApi.ts');
const CHAT_VIEW = read('app/_dream/components/chat/ChatView.tsx');
const CHAT_INPUT = read('app/_dream/components/chat/AIInputDock.tsx');
const CHAT_DRAFT = read('app/_dream/components/chat/useComposerDraft.ts');
const I18N = read('app/_dream/i18n.ts');
const STYLES = read('app/_dream/components/deck/DeckManagerPanels.css');
const CONSTANTS = read('app/_dream/constants/deck.ts');
const APP = read('app/_dream/App.tsx');
const SETTINGS = read('app/_dream/views/story-workspace/StoryWorkspaceSettingsPage.tsx');
const PATHS = read('app/_dream/router/storyWorkspacePath.ts');
const PDF_TRACE = read('../docs/design/kastention/kastention-pdf-requirement-trace.md');
const EVALUATOR_DESIGN = read('../docs/design/kastention/kastention-evaluator-interaction-draft.md');

test('Deck home uses published-clean enabled shortcuts with system markers while full inventory stays in Work', () => {
  const launcher = PANELS.slice(
    PANELS.indexOf('export function DeckLaunchPanel'),
    PANELS.indexOf('export function DeckSettingsPanel'),
  );
  const settingsPanel = PANELS.slice(PANELS.indexOf('export function DeckSettingsPanel'));
  expect(COMPONENT).toContain('<DeckLaunchPanel');
  expect(COMPONENT).toContain('<DeckPreviewPanel');
  expect(COMPONENT).toContain('<DeckSettingsPanel');
  expect(COMPONENT).toContain("surface === 'launcher'");
  expect(COMPONENT).toContain('const [previewDeckId, setPreviewDeckId]');
  expect(COMPONENT).toContain('const previewDeck = decks.find((deck) => deck.id === previewDeckId)');
  expect(COMPONENT).toContain('onOpenDeck={openDeckPreview}');
  expect(COMPONENT).toContain('onBack={() => setPreviewDeckId(null)}');
  expect(PDF_TRACE).toContain('5d440adc56e73b4269fcf7886933df021355399ed69854783460cf3e2d1c3671');
  expect(launcher).toContain('deck-manager-home__header');
  expect(launcher.match(/<h1>/g)).toHaveLength(1);
  expect(launcher).toContain("<h1>{t('deck.home.title')}</h1>");
  expect(launcher).toContain("t('deck.home.launchDescription')");
  expect(launcher).toContain('deck-manager-search--launcher');
  expect(launcher).toContain('deck-manager-enabled__strip');
  expect(launcher).toContain('decks.filter(isDeckHomeVisible)');
  expect(PANELS).toContain("from './deckPresentation'");
  expect(PRESENTATION).toContain('export const isDeckHomeVisible');
  expect(PRESENTATION).toContain('isSystemDeckDisplay(deck) || (deck.enabled');
  expect(PRESENTATION).toContain('deck.deck_version_capability === true');
  expect(PRESENTATION).toContain("typeof deck.deck_version === 'number'");
  expect(launcher).toContain('visibleHomeDecks.slice(0, DECK_ENABLED_LAUNCH_LIMIT)');
  expect(PRESENTATION).toContain("deck.deck_version_status === 'published'");
  expect(PRESENTATION).toContain('deck.deck_version_dirty === false');
  expect(PRESENTATION).toContain('deck.deck_version > 0');
  expect(launcher).toContain('deck-manager-enabled__item--system');
  expect(launcher).toContain('deck-manager-enabled__system-marker');
  expect(launcher).toContain('deck-manager-launch-card--system');
  expect(launcher).toContain('userVisibleDecks');
  expect(launcher).toContain('systemVisibleDecks');
  expect(launcher).toContain('<DeckLaunchGroup');
  expect(PANELS).toContain('function DeckLaunchGroup');
  expect(PANELS).toContain('isSystemDeckDisplay');
  expect(PRESENTATION).toContain("deck.is_system || deck.publish_block_reason === 'default_initialized'");
  expect(launcher).toContain("visibleDecks.filter((deck) => !isSystemDeckDisplay(deck))");
  expect(launcher).toContain('visibleDecks.filter(isSystemDeckDisplay)');
  expect(launcher).toContain("t('deck.home.availableListTitle')");
  expect(launcher).toContain("t('deck.home.systemListTitle')");
  expect(launcher).toContain("t('deck.home.availableListLabel')");
  expect(launcher).toContain("t('deck.home.systemListLabel')");
  expect(launcher).toContain("t('deck.home.availableListEmpty')");
  expect(launcher).toContain("t('deck.home.systemListEmpty')");
  expect(launcher).not.toContain('disabled={isSystemDeckDisplay(deck)}');
  expect(launcher).toContain("t('deck.home.systemDeckLabel'");
  expect(launcher).toContain("t('deck.labels.system')");
  expect(launcher).toContain("t('deck.labels.systemBuiltIn')");
  expect(launcher).toContain("t('deck.labels.contentVersion'");
  expect(launcher).toContain('deck-manager-enabled__settings');
  expect(launcher).toContain('onClick={onOpenSettings}');
  expect(launcher).not.toContain('deck-manager-list');
  expect(launcher).not.toContain('deck-manager-enabled__item--settings');
  expect(launcher).not.toContain('{enabledDecks.length} / {DECK_ENABLED_LAUNCH_LIMIT}');
  expect(launcher).not.toContain('role="switch"');
  expect(settingsPanel).toContain('deck-manager-search');
  expect(settingsPanel).toContain('<ul aria-label={t(\'deck.creator.listLabel\')} className="deck-manager-list">');
  expect(settingsPanel).toContain('role="switch"');
  expect(PANELS).not.toContain('<table');
  expect(settingsPanel).toContain('type="search"');
  expect(settingsPanel).toContain('role="tablist"');
  expect(settingsPanel).toContain("t('deck.creator.statusFilter')");
  expect(PANELS).toContain('DECK_MANAGEMENT_PAGE_SIZE');
  expect(PANELS).toContain("t('deck.pagination.summary'");
  expect(CONSTANTS).toContain('DECK_MANAGEMENT_PAGE_SIZE = 10');
  expect(CONSTANTS).toContain('DECK_ENABLED_LAUNCH_LIMIT = 14');
  expect(STYLES).toContain('max-width: 57.5rem');
  expect(STYLES).toContain('max-width: 52.5rem');
  expect(STYLES).toContain('grid-template-columns: repeat(auto-fill, 44px)');
  expect(STYLES).toContain(".deck-manager-enabled__strip > [role='listitem']");
  expect(STYLES).toContain('aspect-ratio: 1');
  expect(STYLES).toContain('.deck-manager-enabled__settings');
  expect(STYLES).toContain('.deck-manager-launch-catalog__grid');
  expect(STYLES).toContain('.deck-manager-launch-catalog__groups');
  expect(STYLES).toContain('.deck-manager-launch-group h3');
  expect(STYLES).toContain('.deck-manager-launch-group__empty');
  expect(STYLES).toContain('.deck-manager-enabled__item--system');
  expect(STYLES).toContain('.deck-manager-launch-card--system');
  expect(PANELS).toContain('export function DeckPreviewPanel');
  const previewPanel = PANELS.slice(
    PANELS.indexOf('export function DeckPreviewPanel'),
    PANELS.indexOf('export function DeckSettingsPanel'),
  );
  expect(PANELS).toContain('data-deck-preview-id={deck.id}');
  expect(PANELS).toContain("t('deck.preview.tryNow')");
  expect(PANELS).toContain("t('deck.preview.infoTitle')");
  expect(previewPanel).toContain('deckPreviewVoices(deck)');
  expect(PRESENTATION).toMatch(/examples:\s*voices\.slice\(0,\s*3\)/);
  expect(PANELS).toContain('onTryDeck(deck.id, voice, prompt)');
  expect(COMPONENT).toContain('useStoryWorkspaceDreamLaunch');
  expect(COMPONENT).toContain("deck?.agent_type === 'dream' && goal");
  expect(COMPONENT).toContain('previewDreamLaunch.start(deckId, voice.id, goal)');
  expect(COMPONENT).toContain('storyWorkspaceDreamRunPath(accepted.workflowRunId)');
  expect(COMPONENT).toContain("t('deck.preview.launchDreamFailed')");
  expect(PANELS).toContain('disabled={!voice.enabled || launchingDream}');
  expect(COMPONENT).toContain('onChatWithDeck?.(deckId, {');
  expect(COMPONENT).toContain('}, input);');
  expect(APP).toContain('requestedDeckInput={requestedChatDeck?.input}');
  expect(CHAT_VIEW).toContain('prefill={requestedInput ?? requestedDeckInput}');
  expect(CHAT_VIEW).toContain('prefillNonce={requestedInputNonce ?? requestedDeckNonce}');
  expect(CHAT_INPUT).toContain("setQuery(prefill ?? '')");
  expect(CHAT_INPUT).toMatch(/initialDraft:\s*prefill\b/);
  expect(CHAT_DRAFT).toContain("useState(() => initialDraft ?? '')");
  expect(CHAT_INPUT).toContain('lastAppliedPrefillNonceRef.current === prefillNonce');
  expect(PANELS).toContain('!isSystem ? (');
  expect(STYLES).toContain('.deck-manager-preview');
  expect(STYLES).toContain('.deck-manager-preview__hero');
  expect(STYLES).toContain('.deck-manager-preview__example');
  expect(STYLES).toContain('background-size: 28px 28px');
  expect(STYLES).not.toContain('#d9c7ff');
  expect(STYLES).not.toMatch(/\.deck-manager-preview__hero[\s\S]*?var\(--deck-accent/);
  expect(previewPanel).not.toContain("'--deck-accent'");
  expect(STYLES).toContain('.deck-manager-list__row');
  expect(STYLES).toContain('@media (max-width: 640px)');
  expect(STYLES).not.toContain('.deck-manager-table');
  expect(SETTINGS).toContain("id: 'settings-work'");
  expect(SETTINGS).toContain("label: t('settings.workspace.navigation.work')");
  expect(SETTINGS).toContain("{t('settings.workspace.work.title')}");
  expect(SETTINGS).not.toContain('工作台 / Work');
  expect(SETTINGS).not.toContain("{ id: 'settings-resources', label: '资源连接'");
  expect(SETTINGS).not.toContain("{ id: 'settings-plugins', label: '插件'");
  expect(SETTINGS).toContain("label: t('settings.workspace.work.tabs.deck')");
  expect(SETTINGS).toContain("label: t('settings.workspace.work.tabs.resources')");
  expect(SETTINGS).toContain("label: t('settings.workspace.work.tabs.plugins')");
  expect(I18N).toContain("work: 'Work'");
  expect(I18N).toContain("work: '工作台'");
  expect(I18N).toContain("title: 'Work'");
  expect(I18N).toContain("title: '工作台'");
  expect(I18N).toContain("availableListTitle: 'Available Kastention'");
  expect(I18N).toContain("enabledTitle: 'Installed'");
  expect(I18N).toContain("systemListTitle: 'System Kastention'");
  expect(I18N).toContain("systemBuiltIn: 'System built-in'");
  expect(I18N).toContain("contentVersion: 'Content v{{version}}'");
  expect(I18N).toContain("systemListEmpty: 'No system Kastention is available.'");
  expect(I18N).toContain("tryNow: 'Try now'");
  expect(I18N).toContain("infoTitle: 'Information'");
  expect(I18N).toContain("availableListTitle: '可用卡片结构'");
  expect(I18N).toContain("enabledTitle: '已安装'");
  expect(I18N).toContain("systemListTitle: '系统卡片结构'");
  expect(I18N).toContain("systemBuiltIn: '系统内建'");
  expect(I18N).toContain("contentVersion: '内容 v{{version}}'");
  expect(I18N).toContain("systemListEmpty: '当前没有系统卡片结构。'");
  expect(I18N).toContain("tryNow: '立即试用'");
  expect(I18N).toContain("infoTitle: '信息'");
  expect(PATHS).toContain("'settings-work': '/story-workspace/settings/work'");
  expect(APP).toContain('onOpenSettings={handleOpenSettingsFromDeck}');
  expect(APP).toContain("STORY_WORKSPACE_PATHS['settings-work']");
  expect(APP).toContain('workDeckContent={storyWorkspaceDeckSettingsManager}');
});

test('PDF creation menu preserves the original create-then-popup business path', () => {
  expect(PANELS).toContain('aria-haspopup="menu"');
  expect(PANELS).toContain('aria-expanded={createMenuOpen}');
  expect(PANELS).toContain('deck-manager-menu--create');
  expect(PANELS).toContain('onClick={openCreateDialog}');
  expect(COMPONENT).toContain('const created = await createDeck({');
  expect(COMPONENT).toContain('setActiveDeckId(created.deck_id)');
  expect(COMPONENT).not.toContain('createDialogOpen');
  expect(CONSTANTS).toContain('DEFAULT_DECK_CREATE_VISUAL');
  expect(PANELS).not.toMatch(/Add Deck Market|添加 Deck 市场/);
});

test('refresh failure keeps the last list and mutations preserve server ownership', () => {
  expect(COMPONENT).toContain('setRefreshError(message)');
  expect(COMPONENT).toContain('await updateDeck(deckId, { enabled: !currentEnabled })');
  expect(COMPONENT).toContain('await loadDecks({ preserveScroll: true })');
  expect(PANELS).toContain('refreshError &&');
  expect(PANELS).toContain('operationError &&');
  expect(PANELS).toContain('role="switch"');
  expect(PANELS).toContain('const disabled = busyDeckId === deck.id;');
  expect(PANELS).toContain('disabled={disabled}');
});

test('Deck editor and related conversations use the same browser-owned modal and keep their own exit rules', () => {
  expect(MANAGER_DIALOG).toContain('dialog.showModal()');
  expect(MANAGER_DIALOG).toContain('dialog.close()');
  expect(DETAILS).toContain('<DeckManagerDialog');
  expect(DETAILS).toContain('onClose={submitLayerActive ? undefined : onClose}');
  expect(COMPONENT).toContain('isSystem={isSystemDeckDisplay(activeDeck)}');
  expect(PANELS).toContain('<DeckManagerDialog');
  expect(PANELS).toContain('relatedOwner.current === owner && owner.scope === getBrowserCsrfToken()');
  expect(PANELS).toContain('rows.some(thread => thread.deck_id !== deck.id)');
});

test('Work More exposes Deck-related Chat previews and deletes through shared Chat transport', () => {
  expect(PANELS).toContain("t('deck.actions.relatedConversations')");
  expect(PANELS).toContain('onLoadRelatedThreads(deck.id, offset)');
  expect(PANELS).toContain('onDeleteRelatedThread(thread.id)');
  expect(PANELS).toContain('deck-manager-related-list__item');
  expect(PANELS).toContain("t('deck.related.readyHint')");
  expect(PANELS).toContain('|| Boolean(relatedThreadsError)');
  expect(PANELS).toContain('|| relatedThreadsHasMore}');
  expect(CONSTANTS).toContain('DECK_RELATED_THREADS_PAGE_SIZE = 20');
  expect(COMPONENT).toContain('listChatThreads({ deckId, limit: DECK_RELATED_THREADS_PAGE_SIZE, offset })');
  expect(PANELS).toContain('setRelatedThreadsHasMore(rows.length === DECK_RELATED_THREADS_PAGE_SIZE)');
  expect(COMPONENT).toContain('await deleteChatThread(threadId)');
  expect(CHAT_API).toContain("search.set('deck_id', params.deckId)");
  expect(CHAT_API).toContain("method: 'DELETE'");
  expect(STYLES).toContain('.deck-manager-related-dialog');
  expect(STYLES).toContain('.deck-manager-related-list__item');
});

test('details popup restores the pre-01a00576 Deck maintenance scope without Workflow', () => {
  expect(API).toContain('export interface DeckDetailsInput');
  expect(COMPONENT).toMatch(/createVoice|updateVoice|deleteVoice|updateDeckAgentType/);
  expect(COMPONENT).toContain('const decksWithVoices = await listDecksWithVoices()');
  expect(CATALOG).toContain('export function listDecksWithVoices');
  expect(CATALOG).toContain('/api/decks/catalog');
  expect(CATALOG).toContain('headers: authHeaders(sessionScope)');
  expect(CATALOG).toContain('getBrowserCsrfToken() !== sessionScope');
  expect(CATALOG).toContain('return data.decks as Deck[]');
  expect(DETAILS).toContain('DeckClaudePluginSelector');
  expect(DETAILS).toContain('Agent Prompt');
  expect(DETAILS).toContain('onAddVoice(deck.id)');
  expect(DETAILS).toContain('onChatWithDeck(deck.id');
  expect(APP).toContain('onChatWithDeck={handleChatWithDeck}');
  expect(DETAILS).not.toMatch(/Workflow|工作流|memory_workspace_config/);
  expect(EVALUATOR_DESIGN).toContain('> 状态：有效并持续维护');
  expect(EVALUATOR_DESIGN).not.toMatch(/已废止|状态：废止/);
  expect(EVALUATOR_DESIGN).toContain('本稿不包含 Workflow');
  expect(EVALUATOR_DESIGN).toContain('a5f3bf3');
});

test('market distribution is absent from current Deck management UI and copy', () => {
  const currentSurface = [COMPONENT, PANELS, DETAILS, I18N].join('\n');
  expect(currentSurface).not.toMatch(/Publish to Community|发布到社区|publishedByMe|communityMeta|publishWarning/);
  expect(COMPONENT).not.toMatch(/publishDeck|handlePublish|publishWarning/);
  expect(PANELS).not.toMatch(/publishedDecks|install_count|is-published|onPublish|onUnpublish|community/);
  expect(COMPONENT).not.toContain('forkDeck');
  expect(PANELS).not.toContain('onForkDeck');
  expect(PANELS).not.toContain("t('deck.actions.fork')");
});

test('Deck content versions use draft preview and explicit immutable commits', () => {
  const currentSurface = [COMPONENT, PANELS, DETAILS, I18N].join('\n');
  expect(PANELS).toContain('deck.deck_plugin_version');
  expect(PANELS).toContain('deck.deck_version');
  expect(PANELS).toContain('deck.deck_version_dirty');
  expect(DETAILS).toContain('aria-expanded={historyOpen}');
  expect(DETAILS).toContain('contentVersions.prepare()');
  expect(DETAILS).toContain('<DeckVersionSubmitDialog');
  expect(DETAILS).toContain('<DeckVersionPanel');
  expect(DETAILS_STYLES).toContain('flex: 0 0 300px');
  expect(DETAILS_STYLES).toContain('@media (max-width: 720px)');
  expect(VERSION_PANEL).toContain("t('deck.versions.description')");
  expect(VERSION_PANEL).toContain("t('deck.versions.historyLabel')");
  expect(I18N).toContain("description: '卡片结构内容版本 · 默认折叠'");
  expect(I18N).toContain("historyLabel: '卡片结构内容版本历史'");
  expect(I18N).toContain("historyLabel: 'Kastention content version history'");
  expect(VERSION_PANEL).toContain('content.history.versions');
  expect(VERSION_DIALOG).toContain("t('deck.versions.submitImpact')");
  expect(I18N).toContain("submitImpact: '提交会将当前卡片结构的表单保存为一个内容版本；已有对话不会自动升级。'");
  expect(I18N).toContain("submitImpact: 'Submitting saves the current Kastention form as a content version. Existing conversations will not upgrade automatically.'");
  expect(VERSION_DIALOG).toContain('确认提交 v');
  expect(VERSION_API).toContain('/versions/preview');
  expect(VERSION_API).toContain('expected_draft_revision');
  expect(VERSION_HOOK).toContain('DECK_VERSION_CAPABILITY_MISSING');
  expect(PLUGIN_API).toContain('getDeckPluginBindingHistory');
  expect(DETAILS).toContain('className="deck-editor__workspace" inert={submitLayerActive}');
  expect(DETAILS).toContain('inert={historyOpen && historyOverlay}');
  expect(VERSION_PANEL).toContain('pickerOpen && !isSystem');
  expect(VERSION_PANEL).toContain('await binding.save(option, options.refresh)');
  expect(RUNTIME_PICKER).toContain('dialog.showModal()');
  expect(RUNTIME_PICKER).toContain('if (await onConfirm(selected)) onClose()');
  expect(RUNTIME_PICKER).toContain('if (conflict && !conflict.selectionStillAvailable) setSelectedKey(null)');
  expect(RUNTIME_BINDING).toContain("apply_to: 'next_run'");
  expect(RUNTIME_BINDING).toContain('expected_binding_revision: currentState?.binding_revision ?? 0');
  expect(currentSurface).not.toMatch(/upgradeDeck|升级版本/);
  expect(DETAILS).not.toMatch(/Workflow|工作流|memory_workspace_config/);
});
