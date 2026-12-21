// [Sync] 2026-12-18: Exercise modal focus, return controls, and late related-page and deletion responses through Work.
// [Sync] 2026-12-18: cover form-to-Bearer handoff, Agent tools, keyboard history, runtime conflicts and pending refresh.
// [Sync] 2026-12-18: check preview-only Escape, focus return and locked confirmation during the original v1 commit.
// [Sync] 2026-12-18: Assert the Deck source return, keyboard-only Work activation and original Dream preview route.
// [Sync] 2026-11-25: verify direct Kastention entry and preview with a restored Web Bearer session.
// [Sync] 2026-11-03: assert Kastention / 卡片结构 display names; preserve fixture-owned names, IDs, routes and business payloads.
// [Sync] 2026-11-19: verify the catalog is visible while one shared background repair is pending.
// [Sync] 2026-10-28: require successful replacement reads for cancelled auth/session and connector lifecycle GETs.
// [Sync] 2026-10-28: serve complete Deck/Agent catalogs through the additive bulk read endpoint.
// [Sync] 2026-10-13: assert the current official Claude Code Plugins heading after changing language.
// [Input] Authenticated root App, Story Workspace navigation, Deck Manager, and
//         deterministic production-shaped Deck CRUD responses.
// [Output] Provider-free browser journey proving Chat-first entry, consumer Deck
//          responsive list management, pagination, resilient refresh, create-then-full-maintenance,
//          Workflow/market removal, Deck content vN iteration, and secondary runtime versions.
// [Pos] Chat-first and Deck-default business E2E in frontend/e2e
// [Sync] 2026-10-09: verify Chinese 思维模式 navigation, settings, maintenance and narrow layout; English retains Deck.
// [Sync] 2026-10-09: stage the current public Cookie/CSRF session and Admin form DTOs inside the provider-free auth fixture.
// [Sync] 2026-10-09: record explicit lifecycle GET cancellations separately from unexpected request failures.
// [Sync] 2026-08-17: require published-clean enabled Decks on the home, visible system
//                    markers, and full draft/unpublished inventory only in Settings / Work.
// [Sync] 2026-08-17: cover Work More → related Chat previews and production thread deletion.
// [Sync] 2026-08-17: verify Settings and Work render one locale at a time and switch live.
// [Sync] 2026-08-17: assert Available/System Deck typed launcher groups and static system defaults.
// [Sync] 2026-08-17: prove typed preview examples keep Chat as an editable draft and launch Dream into its workbench.
// [Sync] 2026-08-16: restore pre-01a00576 Agent/Prompt/plugin-ref maintenance and
//                    CozeLoop-inspired durable draft/explicit content commits inside the popup.

import { expect, test, type Request } from '@playwright/test';
import { installWebSession, expectWebSession } from './fixtures/webSession';
import { composerModels } from './fixtures/chatComposerApi';
import { STORAGE_KEYS } from '../app/_dream/constants/storageKeys';
import { DECK_RELATED_THREADS_PAGE_SIZE } from '../app/_dream/constants/deck';
import { installFixtures } from './fixtures/calendarHarness';

const WEB_BASE = process.env.E2E_WEB_BASE ?? 'http://127.0.0.1:5173';
const PREVIEW_DREAM_RUN_ID = 'run_eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee';
const PREVIEW_DREAM_THREAD_ID = 'thread-preview-dream-e2e';

test.use({ channel: 'chromium' });

/*
Business impact brief (provider-free technical lane, frozen before execution):

| Fact/surface | Expected impact |
| --- | --- |
| Login -> Chat -> Decks | visible route/navigation only |
| Consumer mode | enabled Deck/Agent selection and fresh-Chat handoff |
| Typed preview Demo | Chat example remains an unsent draft; Dream example exercises production-shaped start, retry/idempotency, and dedicated workbench navigation |
| Deck launch | stable-order enabled projection, fourteen-item cap, trailing Settings action |
| Settings / Work | one Settings category; Deck/resource/plugin tabs; search/filter/refresh/pagination and enable controls |
| Default user Deck + five screenplay roles | missing ref repaired to drama-forge 1.0.1 |
| Preview -> editor -> Work | dialog focus stays local and returns to preview, row, menu or create control |
| Work related conversations | delayed pages and failed deletions cannot overwrite the next dialog or unlock deletion |
| Newly created Deck | original default Deck is written first, then its edit popup opens |
| Historical Chat | covered by chat-dream-agent-refactor; top context only, no locked selector |
| Deck revision/snapshot/workspace upgrade | capability missing; no vN or success UI may appear |
| Project/Episode/canonical/.dream/real model/ledger | out of scope; no request or mutation |

The browser exercises normal visible controls and production DTO shapes with
strict unexpected-request diagnostics. backend/tests/test_deck_defaults.py is
an isolated technical contract suite; neither lane is real-account, real-model,
or production PostgreSQL business acceptance.
*/

interface DeckFixture {
  id: string;
  name: string;
  name_zh?: string;
  name_en?: string;
  description: string;
  icon: string;
  color: string;
  is_system: boolean;
  enabled: boolean;
  agent_type: 'chat' | 'dream';
  agent_type_revision: number;
  deck_plugin_id?: string;
  deck_plugin_version?: string;
  deck_version_capability?: boolean;
  deck_version?: number | null;
  draft_revision?: number;
  deck_version_dirty?: boolean;
  deck_version_status?: 'unpublished' | 'draft' | 'published';
  next_deck_version?: number;
  voice_count: number;
  voices: Array<{
    id: string;
    deck_id: string;
    name: string;
    system_prompt: string;
    icon: string;
    color: string;
    is_system: boolean;
    enabled: boolean;
  }>;
  updated_at?: string;
}

const screenplayDeck: DeckFixture = {
  id: 'screenplay-default-user-deck',
  name: '剧本创作团队',
  name_zh: '剧本创作团队',
  name_en: 'Screenplay Creation Team',
  description: '覆盖剧情、结构、人物、对白和连续性的剧本创作角色',
  icon: 'masks',
  color: 'purple',
  is_system: false,
  enabled: true,
  voice_count: 5,
  agent_type: 'dream',
  agent_type_revision: 1,
  deck_plugin_id: 'ink.deck.drama-forge',
  deck_plugin_version: '1.0.1',
  deck_version_capability: true,
  deck_version: 2,
  draft_revision: 5,
  deck_version_dirty: false,
  deck_version_status: 'published',
  next_deck_version: 3,
  voices: ['编剧', '戏剧结构师', '人物塑造师', '对白编辑', '连续性审校'].map((name, index) => ({
    id: `screenplay-role-${index}`,
    deck_id: 'screenplay-default-user-deck',
    name,
    system_prompt: `${name}负责剧本创作。`,
    icon: 'masks',
    color: 'purple',
    is_system: false,
    enabled: true,
  })),
};

const createdDeck: DeckFixture = {
  id: 'created-screenplay-deck',
  name: '',
  description: '',
  icon: '',
  color: '',
  is_system: false,
  enabled: true,
  voice_count: 0,
  agent_type: 'chat',
  agent_type_revision: 0,
  deck_version_capability: true,
  deck_version: null,
  draft_revision: 1,
  deck_version_dirty: true,
  deck_version_status: 'unpublished',
  next_deck_version: 1,
  voices: [],
};

const fillerDecks: DeckFixture[] = Array.from({ length: 16 }, (_, index) => {
  const voices = index === 0 ? [{
    id: 'system-chat-agent-e2e',
    deck_id: 'managed-deck-1',
    name: '系统 Chat Agent',
    system_prompt: '系统 Chat Agent 示例。',
    icon: 'brain',
    color: 'blue',
    is_system: true,
    enabled: true,
  }] : [];
  return {
    ...createdDeck,
    id: `managed-deck-${index + 1}`,
    name: `管理 Deck ${index + 1}`,
    is_system: index === 0,
    enabled: index !== 15,
    description: `分页验证 ${index + 1}`,
    icon: 'brain',
    color: 'blue',
    deck_version: index < 13 || index === 15 ? 1 : index === 14 ? 2 : null,
    deck_version_dirty: index === 13 || index === 14,
    deck_version_status: index < 13 || index === 15 ? 'published' : index === 14 ? 'draft' : 'unpublished',
    next_deck_version: index < 13 || index === 15 ? 2 : index === 14 ? 3 : 1,
    voice_count: voices.length,
    voices,
    updated_at: `2026-08-${String(index + 1).padStart(2, '0')}T00:00:00Z`,
  };
});

const createdVoice = {
  id: 'created-screenplay-agent',
  deck_id: createdDeck.id,
  name: 'New Voice',
  system_prompt: 'You are a helpful assistant.',
  icon: 'brain',
  color: 'blue',
  is_system: false,
  enabled: true,
};

const dramaInstallation = {
  id: 'installation-drama-forge',
  requested_package_spec: 'drama-forge@drama-studio',
  package_name: 'drama-forge',
  marketplace: 'drama-studio',
  requested_version: null,
  resolved_version: '1.0.1',
  source_type: 'marketplace',
  artifact_digest: 'sha256:drama-forge',
  artifact_path: '/server-managed/redacted',
  claude_cli_version: '2.1.108',
  cli_git_commit_sha: null,
  manifest_json: null,
  component_inventory_json: '{}',
  compatibility_json: '{}',
  status: 'ready',
  operation_id: 'operation-drama-forge',
  error_code: null,
  error_summary: null,
  file_count: 12,
  created_at: '2026-08-14T00:00:00Z',
  updated_at: '2026-08-14T00:00:00Z',
  installed_at: '2026-08-14T00:00:00Z',
};

const secondaryInstallation = {
  ...dramaInstallation,
  id: 'installation-secondary',
  requested_package_spec: 'story-notes@ink-marketplace',
  package_name: 'story-notes',
  marketplace: 'ink-marketplace',
  resolved_version: '2.0.0',
  artifact_digest: 'sha256:story-notes',
  operation_id: 'operation-secondary',
};

test('a restored Web Bearer session can open the Kastention catalog directly and preview a deck', async ({ page }) => {
  await installFixtures(page);
  await page.addInitScript(key => {
    sessionStorage.setItem(key, JSON.stringify({ refresh_token: 'catalog-fixture-refresh' }));
  }, STORAGE_KEYS.WEB_OAUTH);
  await page.route('**/auth/refresh', route => route.fulfill({ json: {
    access_token: 'catalog-fixture-access', refresh_token: 'catalog-fixture-refresh', expires_at: Date.now() + 300_000,
  } }));
  await page.route('**/auth/session', route => route.fulfill({ json: { user: {
    id: '42', email: 'catalog@example.test', display_name: null, avatar_url: null, role: 'user', created_at: null,
  } } }));
  await page.route('**/api/decks/catalog', async route => {
    const headers = await route.request().allHeaders();
    expect(headers.authorization).toBe('Bearer catalog-fixture-access');
    expect(headers['x-ink-csrf']).toBeUndefined();
    expect(headers.cookie).toBeUndefined();
    await route.fulfill({ json: { decks: [screenplayDeck] } });
  });
  await page.route('**/api/decks/defaults/reconcile', route => route.fulfill({ json: {
    deck_id: screenplayDeck.id, reconciled: false, reason: 'refs_preserved',
  } }));

  await page.goto(WEB_BASE + '/story-workspace/decks');
  const shortcut = page.getByRole('listitem').getByRole('button', { name: new RegExp(screenplayDeck.name) }).first();
  await expect(shortcut).toBeVisible();
  await shortcut.click();
  await expect(page.getByRole('heading', { name: screenplayDeck.name, exact: true })).toBeVisible();
  await expect(page.getByText('Not authenticated', { exact: true })).toHaveCount(0);
});

test('login → Deck list → create → Agent/Prompt/plugin maintenance → Chat → reopen', async ({ page }, testInfo) => {
  let releaseInitialReconciliation!: () => void;
  const initialReconciliation = new Promise<void>(resolve => { releaseInitialReconciliation = resolve; });
  const diagnostics: string[] = [];
  const unexpectedApiRequests: string[] = [];
  const expectedLifecycleAborts: string[] = [];
  const replacementReadPaths = new Set(['/auth/session', '/api/connectors']);
  const cancelledReads: {path: string; order: number}[] = [];
  const successfulReads: {path: string; order: number}[] = [];
  const requestOrder = new WeakMap<Request, number>();
  let nextRequestOrder = 0;
  page.on('request', request => requestOrder.set(request, ++nextRequestOrder));
  page.on('response', response => {
    const request = response.request(), path = new URL(response.url()).pathname;
    if (request.method() === 'GET' && response.ok() && replacementReadPaths.has(path)) {
      successfulReads.push({path, order: requestOrder.get(request) ?? 0});
    }
  });
  const expectedHttpFailureDiagnostics: string[] = [];
  const expectedHttpFailures = new Map<number, number>();
  const isKnownExternal = (url: string) => (
    url.includes('react-grab.com')
    || url.includes('fonts.googleapis.com')
    || url.includes('fonts.gstatic.com')
  );
  page.on('console', (message) => {
    const isExpectedNoSession = new URL(message.location().url || WEB_BASE).pathname === '/auth/session'
      && message.text().includes('401 (Unauthorized)');
    if (message.type() === 'error' && !isKnownExternal(message.text()) && !isExpectedNoSession) {
      const status = Number(message.text().match(/status of (\d+)/)?.[1]);
      const remaining = expectedHttpFailures.get(status) ?? 0;
      if (remaining > 0) {
        expectedHttpFailures.set(status, remaining - 1);
        expectedHttpFailureDiagnostics.push(message.text());
        return;
      }
      diagnostics.push(`console: ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => diagnostics.push(`pageerror: ${error.message}`));
  page.on('requestfailed', (request) => {
    const { pathname, search } = new URL(request.url());
    // useEditSessionEvents and usePluginInstallations cancel on unmount;
    // ChatView cancels an older history read before reload and on unmount.
    // Keep this limited to current lifecycle-owned GETs; unknown requests,
    // other failure reasons and all HTTP errors retain strict diagnostics.
    const isExpectedLifecycleAbort = (
      request.failure()?.errorText === 'net::ERR_ABORTED'
      && request.method() === 'GET'
      && (
        ['/auth/options', '/api/story-workspace/dream-runs', '/api/sessions/events',
          '/api/deck-plugins/installations'].includes(pathname)
        || replacementReadPaths.has(pathname)
        || (pathname === '/api/claude-agent/threads' && search === '?limit=21')
      )
    );
    if (isExpectedLifecycleAbort) {
      expectedLifecycleAborts.push(`${request.method()} ${pathname}${search}`);
      if (replacementReadPaths.has(pathname)) cancelledReads.push({path: pathname, order: requestOrder.get(request) ?? 0});
    } else if (!isKnownExternal(request.url())) {
      diagnostics.push(`${request.failure()?.errorText ?? 'request failed'} ${request.url()}`);
    }
  });

  const email = 'chat-first-deck-defaults@example.test';
  let passwordSubmissions = 0;
  let deckCreated = false;
  let createdDeckState: DeckFixture = { ...createdDeck, voices: [] };
  let createdAgentTypeRevision = 0;
  let screenplaySelectedInstallationIds: string[] = [];
  let selectedInstallationIds = [dramaInstallation.id];
  const pluginWrites: string[][] = [];
  let defaultReconcileCalls = 0;
  let chatThreadCreates = 0;
  const previewDreamLaunchBodies: Array<Record<string, unknown>> = [];
  let failNextPreviewDreamLaunch = true;
  const deckWrites: Array<Record<string, unknown>> = [];
  const createWrites: Array<Record<string, unknown>> = [];
  const voiceWrites: Array<Record<string, unknown>> = [];
  const voiceDeletes: string[] = [];
  const agentTypeWrites: Array<Record<string, unknown>> = [];
  const versionWrites: Array<Record<string, unknown>> = [];
  const screenplayConflicts: Array<Record<string, unknown>> = [];
  let holdRuntimeHistory: Promise<void> | undefined;
  const contentPreviewWrites: Array<Record<string, unknown>> = [];
  const contentCommitWrites: Array<Record<string, unknown>> = [];
  let holdCommit: Promise<void> | undefined;
  let holdPreview: Promise<void> | undefined;
  const screenplayContentVersions = [
    { version: 2, base_version: 1, source_draft_revision: 5, description: '调整 Agents', content_hash: `sha256:${'b'.repeat(64)}`, created_by: 207, created_at: '2026-08-15T10:00:00Z', runtime_plugin_version: '1.0.1' },
    { version: 1, base_version: null, source_draft_revision: 2, description: '首次提交', content_hash: `sha256:${'a'.repeat(64)}`, created_by: 207, created_at: '2026-08-14T10:00:00Z', runtime_plugin_version: '1.0.1' },
  ];
  const createdContentVersions: typeof screenplayContentVersions = [];
  const createdVersionHistory: Array<{
    deck_plugin_binding_id: string;
    deck_plugin_id: string;
    deck_plugin_version: string;
    binding_revision: number;
    status: 'active' | 'stale';
    applied_to: 'next_run';
    created_at: string;
    updated_at: string;
  }> = [];
  let deckListReads = 0;
  let failNextDeckRead = false;
  let failNextDeckUpdate = false;
  let failNextRelatedThreadRead = false;
  let holdRelatedPage: Promise<void> | undefined;
  let mismatchNextRelatedPage = false;
  let holdRejectedDelete: Promise<void> | undefined;
  const rejectedThreadDeletes: string[] = [];
  let relatedThreads = [
    {
      id: 'thread-screenplay-one',
      title: '雨夜开场讨论',
      deck_id: screenplayDeck.id,
      voice_id: screenplayDeck.voices[0].id,
      created_at: '2026-08-15T08:00:00Z',
      updated_at: '2026-08-17T08:00:00Z',
    },
    {
      id: 'thread-screenplay-two',
      title: '第二幕人物关系',
      deck_id: screenplayDeck.id,
      voice_id: screenplayDeck.voices[2].id,
      created_at: '2026-08-14T08:00:00Z',
      updated_at: '2026-08-16T08:00:00Z',
    },
  ];
  const relatedThreadDeletes: string[] = [];

  const advanceCreatedDraft = () => {
    createdDeckState = {
      ...createdDeckState,
      draft_revision: (createdDeckState.draft_revision ?? 1) + 1,
      deck_version_dirty: true,
      deck_version_status: createdDeckState.deck_version ? 'draft' : 'unpublished',
      next_deck_version: (createdDeckState.deck_version ?? 0) + 1,
    };
  };

  const contentState = (deck: DeckFixture) => ({
    deck_id: deck.id,
    draft_revision: deck.draft_revision ?? 1,
    latest_version: deck.deck_version ?? null,
    published_draft_revision: deck.deck_version_dirty ? Math.max(0, (deck.draft_revision ?? 1) - 1) : (deck.draft_revision ?? 1),
    dirty: deck.deck_version_dirty ?? true,
    status: deck.deck_version_status ?? 'unpublished',
    next_version: deck.next_deck_version ?? ((deck.deck_version ?? 0) + 1),
  });

  await page.route('**/react-grab/**', (route) => route.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.route(`${WEB_BASE}/auth/**`, async (route) => {
    const request = route.request();
    const { pathname } = new URL(request.url());
    unexpectedApiRequests.push(`${request.method()} ${pathname}`);
    await route.fulfill({ status: 501, json: { detail: 'Unexpected mocked auth request' } });
  });
  await installWebSession(page, WEB_BASE, {
    id: '207', email, display_name: '剧本创作者', avatar_url: null,
    role: 'user', created_at: '2026-08-14T00:00:00Z',
  }, {
    loginPath: '/story-workspace/chat',
    onLogin(request) {
      expect(request.isNavigationRequest()).toBe(true);
      const input = new URLSearchParams(request.postData() ?? '');
      expect(input.get('email')).toBe(email);
      expect(input.get('password')).toBe('chat-first-deck-defaults');
      expect(input.get('mode')).toBe('login');
      passwordSubmissions++;
    },
  });
  await page.route(`${WEB_BASE}/api/**`, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const { pathname } = url;

    if (pathname === '/api/preferences') {
      await route.fulfill({ json: { first_login_completed: true, timezone: 'Asia/Shanghai' } });
      return;
    }
    if (pathname === '/api/sessions') {
      await route.fulfill({ json: request.method() === 'GET' ? { sessions: [] } : { ok: true } });
      return;
    }
    if (pathname === '/api/sessions/range') {
      await route.fulfill({ json: { sessions: [] } });
      return;
    }
    if (pathname === '/api/sessions/events') {
      await route.fulfill({ contentType: 'text/event-stream', body: ': connected\n\n' });
      return;
    }
    if (pathname === '/api/pictures/range') {
      await route.fulfill({ json: { pictures: [] } });
      return;
    }
    if (pathname === '/api/default-voices') {
      await route.fulfill({ json: {} });
      return;
    }
    if (pathname === '/api/storage') {
      await route.fulfill({ json: {
        type: 'unknown', supportsDirectUpload: false, isConfigured: true,
      } });
      return;
    }
    if (pathname === '/api/gateway/models' && request.method() === 'GET') {
      await expectWebSession(request);
      return route.fulfill({ json: { data: composerModels, defaultModelAlias: composerModels[0].modelAlias } });
    }
    if (pathname === '/api/claude-agent/skill-commands' && request.method() === 'GET') {
      return route.fulfill({ json: { commands: [], skills: [] } });
    }
    if (pathname === '/api/system-config') {
      await route.fulfill({ json: {
        data: { im_full_access_enabled: false, workspace_enabled: false },
      } });
      return;
    }
    if (pathname === '/api/claude-agent/threads' && request.method() === 'GET') {
      if (mismatchNextRelatedPage && url.searchParams.get('deck_id') === 'managed-deck-2') {
        mismatchNextRelatedPage = false;
        await route.fulfill({ json: { threads: relatedThreads } });
        return;
      }
      if (url.searchParams.get('deck_id') === screenplayDeck.id && holdRelatedPage) {
        const offset = Number(url.searchParams.get('offset'));
        if (offset === 0) {
          const threads = Array.from({length: DECK_RELATED_THREADS_PAGE_SIZE}, (_, index) => ({
            ...relatedThreads[0], id: `older-screenplay-${index}`, title: `Earlier discussion ${index}`,
          }));
          await route.fulfill({ json: { threads } });
          return;
        }
        const pending = holdRelatedPage;
        holdRelatedPage = undefined;
        await pending;
        await route.fulfill({ json: { threads: relatedThreads } });
        return;
      }
      if (url.searchParams.has('deck_id') && failNextRelatedThreadRead) {
        failNextRelatedThreadRead = false;
        expectedHttpFailures.set(503, (expectedHttpFailures.get(503) ?? 0) + 1);
        await route.fulfill({ status: 503, json: { detail: 'Related conversations temporarily unavailable' } });
        return;
      }
      await route.fulfill({ json: {
        threads: url.searchParams.get('deck_id') === screenplayDeck.id ? relatedThreads : [],
      } });
      return;
    }
    if (pathname === '/api/claude-agent/threads' && request.method() === 'POST') {
      chatThreadCreates += 1;
      await route.fulfill({ json: { thread_id: 'thread-created-by-chat' } });
      return;
    }
    if (pathname.startsWith('/api/claude-agent/threads/') && request.method() === 'DELETE') {
      const threadId = decodeURIComponent(pathname.split('/').at(-1) ?? '');
      if (holdRejectedDelete) {
        const pending = holdRejectedDelete;
        holdRejectedDelete = undefined;
        rejectedThreadDeletes.push(threadId);
        await pending;
        expectedHttpFailures.set(503, (expectedHttpFailures.get(503) ?? 0) + 1);
        await route.fulfill({ status: 503, json: { detail: 'Previous deletion failed' } });
        return;
      }
      relatedThreadDeletes.push(threadId);
      relatedThreads = relatedThreads.filter((thread) => thread.id !== threadId);
      await route.fulfill({ json: { ok: true } });
      return;
    }
    if (pathname === '/api/story-workspace/dream-runs/start' && request.method() === 'POST') {
      previewDreamLaunchBodies.push(request.postDataJSON() as Record<string, unknown>);
      if (failNextPreviewDreamLaunch) {
        failNextPreviewDreamLaunch = false;
        expectedHttpFailures.set(503, (expectedHttpFailures.get(503) ?? 0) + 1);
        await route.fulfill({ status: 503, json: { detail: 'Dream preview temporarily unavailable' } });
        return;
      }
      await route.fulfill({
        status: 201,
        json: { workflowRunId: PREVIEW_DREAM_RUN_ID, threadId: PREVIEW_DREAM_THREAD_ID },
      });
      return;
    }
    if (pathname === `/api/story-workspace/workflow-runs/${PREVIEW_DREAM_RUN_ID}`) {
      await route.fulfill({ json: {
        workflow_run_id: PREVIEW_DREAM_RUN_ID,
        deck_plugin_id: screenplayDeck.id,
        deck_plugin_display_name: screenplayDeck.name,
        deck_plugin_version: screenplayDeck.deck_plugin_version,
        workflow_definition_ref: 'dream',
        workflow_summary: '编剧负责剧本创作。',
        deck_runtime_snapshot_id: 'snapshot-preview-dream-e2e',
        runtime_plugin_lock_id: 'lock-preview-dream-e2e',
        runtime_load_receipt_id: null,
        workflow_preflight_id: 'preflight-preview-dream-e2e',
        status: 'running',
        status_version: 1,
        failed_step: null,
        error_code: null,
        retry_of_run_id: null,
        source_voice_thread_id: PREVIEW_DREAM_THREAD_ID,
        created_at: '2026-08-17T08:00:00Z',
        started_at: '2026-08-17T08:00:01Z',
        completed_at: null,
      } });
      return;
    }
    if (pathname === `/api/story-workspace/workflow-runs/${PREVIEW_DREAM_RUN_ID}/dream-files`) {
      await route.fulfill({ json: {
        storyWorkspaceRunId: PREVIEW_DREAM_RUN_ID,
        threadId: PREVIEW_DREAM_THREAD_ID,
        source: {
          deckPluginBindingId: 'binding-preview-dream-e2e',
          bindingRevision: 1,
          deckPluginVersion: screenplayDeck.deck_plugin_version,
          deckRuntimeSnapshotId: 'snapshot-preview-dream-e2e',
          runtimePluginLockId: 'lock-preview-dream-e2e',
        },
        requiredStages: ['characters', 'scenes', 'storyboards'],
        runRevision: 0,
        stages: {},
        confirmationAccepted: false,
        confirmationDispatched: false,
        canConfirm: false,
        confirmationLabel: '确认并继续',
        agentActivity: null,
      } });
      return;
    }
    if (pathname === `/api/claude-agent/threads/${PREVIEW_DREAM_THREAD_ID}/messages`) {
      await route.fulfill({ json: { messages: [] } });
      return;
    }
    if (pathname === `/api/claude-agent/threads/${PREVIEW_DREAM_THREAD_ID}/plugin-load-receipt`) {
      await route.fulfill({ json: {
        thread_id: PREVIEW_DREAM_THREAD_ID,
        deck_id: screenplayDeck.id,
        workspace_found: false,
        receipt: null,
        launch_manifest: null,
      } });
      return;
    }
    if (pathname === `/api/claude-agent/threads/${PREVIEW_DREAM_THREAD_ID}/status`) {
      await route.fulfill({ json: {
        running: false,
        lifecycle: 'idle',
        turn_count: 0,
        pending_tool_call_ids: [],
        tool_confirmation_observation: 'known',
      } });
      return;
    }
    if (pathname === '/api/story-workspace/dream-runs') {
      await route.fulfill({ json: { runs: [] } });
      return;
    }
    if ((pathname === '/api/decks' || pathname === '/api/decks/catalog') && request.method() === 'GET') {
      deckListReads += 1;
      if (failNextDeckRead) {
        failNextDeckRead = false;
        expectedHttpFailures.set(503, (expectedHttpFailures.get(503) ?? 0) + 1);
        await route.fulfill({ status: 503, json: { detail: 'Deck refresh temporarily unavailable' } });
        return;
      }
      await route.fulfill({ json: { decks: url.searchParams.get('published') === 'true'
        ? []
        : [screenplayDeck, ...fillerDecks, ...(deckCreated ? [createdDeckState] : [])] } });
      return;
    }
    if (pathname === '/api/decks/defaults/reconcile' && request.method() === 'POST') {
      defaultReconcileCalls += 1;
      await initialReconciliation;
      const reconciled = screenplaySelectedInstallationIds.length === 0;
      if (reconciled) screenplaySelectedInstallationIds = [dramaInstallation.id];
      await route.fulfill({ json: {
        deck_id: screenplayDeck.id,
        reconciled,
        reason: reconciled ? 'missing_ref' : 'refs_preserved',
      } });
      return;
    }
    if (pathname === '/api/decks' && request.method() === 'POST') {
      const body = request.postDataJSON() as Record<string, unknown>;
      createWrites.push(body);
      deckCreated = true;
      createdDeckState = { ...createdDeckState, ...body } as DeckFixture;
      await route.fulfill({ json: { deck_id: createdDeck.id } });
      return;
    }
    if (pathname === `/api/decks/${screenplayDeck.id}`) {
      await route.fulfill({ json: screenplayDeck });
      return;
    }
    const fillerDeck = fillerDecks.find((deck) => pathname === `/api/decks/${deck.id}`);
    if (fillerDeck && request.method() === 'GET') {
      await route.fulfill({ json: fillerDeck });
      return;
    }
    const fillerPluginDeck = fillerDecks.find(
      (deck) => pathname === `/api/decks/${deck.id}/claude-plugins`,
    );
    if (fillerPluginDeck && request.method() === 'GET') {
      await route.fulfill({ json: { deck_id: fillerPluginDeck.id, refs: [] } });
      return;
    }
    if (
      pathname === `/api/decks/${screenplayDeck.id}/claude-plugins`
      && request.method() === 'GET'
    ) {
      await route.fulfill({ json: {
        deck_id: screenplayDeck.id,
        refs: screenplaySelectedInstallationIds.map((installationId, orderIndex) => ({
          deck_id: screenplayDeck.id,
          plugin_installation_id: installationId,
          package_spec: 'drama-forge@drama-studio',
          resolved_version: dramaInstallation.resolved_version,
          artifact_digest: dramaInstallation.artifact_digest,
          enabled: 1,
          order_index: orderIndex,
        })),
      } });
      return;
    }
    if (pathname === `/api/decks/${createdDeck.id}` && request.method() === 'GET') {
      await route.fulfill({ json: createdDeckState });
      return;
    }
    const versionDeck = pathname.includes(screenplayDeck.id) ? screenplayDeck : createdDeckState;
    if (pathname === `/api/decks/${versionDeck.id}/version-state` && request.method() === 'GET') {
      await route.fulfill({ json: contentState(versionDeck) });
      return;
    }
    if (pathname === `/api/decks/${versionDeck.id}/versions` && request.method() === 'GET') {
      await route.fulfill({ json: {
        deck_id: versionDeck.id,
        current: contentState(versionDeck),
        versions: versionDeck.id === screenplayDeck.id ? screenplayContentVersions : createdContentVersions,
      } });
      return;
    }
    if (pathname === `/api/decks/${createdDeck.id}/versions/preview` && request.method() === 'POST') {
      if (holdPreview) await holdPreview;
      const body = request.postDataJSON() as Record<string, unknown>;
      contentPreviewWrites.push(body);
      await route.fulfill({ json: {
        ...contentState(createdDeckState),
        target_version: (createdDeckState.deck_version ?? 0) + 1,
        changes: [{ scope: 'deck', change_type: createdDeckState.deck_version ? 'modified' : 'added', label: 'Deck 基础信息', fields: ['name', 'description'] }],
        impact: ['历史 Thread 不会自动升级。'],
      } });
      return;
    }
    if (pathname === `/api/decks/${createdDeck.id}/versions` && request.method() === 'POST') {
      const body = request.postDataJSON() as Record<string, unknown>;
      contentCommitWrites.push(body);
      if (holdCommit) await holdCommit;
      const target = (createdDeckState.deck_version ?? 0) + 1;
      const summary = {
        version: target,
        base_version: createdDeckState.deck_version ?? null,
        source_draft_revision: createdDeckState.draft_revision ?? 1,
        description: (body.description as string | null) ?? null,
        content_hash: `sha256:${String(target).repeat(64).slice(0, 64)}`,
        created_by: 207,
        created_at: `2026-08-16T10:${String(target).padStart(2, '0')}:00Z`,
        runtime_plugin_version: createdDeckState.deck_plugin_version ?? null,
      };
      createdContentVersions.unshift(summary);
      createdDeckState = {
        ...createdDeckState,
        deck_version: target,
        deck_version_dirty: false,
        deck_version_status: 'published',
        next_deck_version: target + 1,
      };
      await route.fulfill({ json: { deck_id: createdDeck.id, version: summary, state: contentState(createdDeckState) } });
      return;
    }
    if (pathname === `/api/decks/${createdDeck.id}` && request.method() === 'PUT') {
      const body = request.postDataJSON() as Record<string, unknown>;
      if (failNextDeckUpdate) {
        failNextDeckUpdate = false;
        expectedHttpFailures.set(409, (expectedHttpFailures.get(409) ?? 0) + 1);
        await route.fulfill({ status: 409, json: { detail: 'Deck changed concurrently' } });
        return;
      }
      deckWrites.push(body);
      createdDeckState = { ...createdDeckState, ...body } as DeckFixture;
      advanceCreatedDraft();
      await route.fulfill({ json: { success: true } });
      return;
    }
    if (pathname === `/api/voice-decks/${createdDeck.id}/agent-type` && request.method() === 'PUT') {
      const body = request.postDataJSON() as Record<string, unknown>;
      agentTypeWrites.push(body);
      createdAgentTypeRevision += 1;
      createdDeckState = {
        ...createdDeckState,
        agent_type: body.agent_type as 'chat' | 'dream',
        agent_type_revision: createdAgentTypeRevision,
        deck_plugin_id: 'ink.deck.drama-forge',
        deck_plugin_version: '1.0.1',
      };
      advanceCreatedDraft();
      createdVersionHistory.unshift({
        deck_plugin_binding_id: 'dpb_11111111111111111111111111111111',
        deck_plugin_id: 'ink.deck.drama-forge',
        deck_plugin_version: '1.0.1',
        binding_revision: createdAgentTypeRevision,
        status: 'active',
        applied_to: 'next_run',
        created_at: '2026-08-16T10:00:00Z',
        updated_at: '2026-08-16T10:00:00Z',
      });
      await route.fulfill({ json: {
        deck_id: createdDeck.id,
        agent_type: createdDeckState.agent_type,
        binding_revision: createdAgentTypeRevision,
      } });
      return;
    }
    const runtimeDeck = pathname.includes(screenplayDeck.id) ? screenplayDeck : createdDeckState;
    const runtimeDeckId = runtimeDeck.id;
    const runtimeRevision = runtimeDeck.agent_type_revision
      + (runtimeDeckId === screenplayDeck.id ? screenplayConflicts.length : 0);
    if (pathname === `/api/voice-decks/${screenplayDeck.id}/plugin-binding` && request.method() === 'PUT') {
      await expectWebSession(request);
      screenplayConflicts.push(request.postDataJSON() as Record<string, unknown>);
      expectedHttpFailures.set(409, (expectedHttpFailures.get(409) ?? 0) + 1);
      return route.fulfill({ status: 409, json: {
        error_code: 'BINDING_REVISION_CONFLICT', current_revision: runtimeRevision + 1,
      } });
    }
    if (
      pathname === `/api/voice-decks/${runtimeDeckId}/plugin-options`
      && request.method() === 'GET'
    ) {
      await route.fulfill({ json: {
        deck_id: runtimeDeckId,
        applied_to: 'next_run',
        options: ['1.0.1', '1.1.0'].map((version) => ({
          display_name: 'Drama Forge',
          deck_plugin_id: 'ink.deck.drama-forge',
          deck_plugin_version: version,
          release_status: 'published',
          installation_status: 'ready',
          compatibility: 'compatible',
          runtime_readiness: 'ready',
          selectable: runtimeDeckId !== screenplayDeck.id || screenplayConflicts.length < 2 || version !== '1.1.0',
          reason_code: runtimeDeckId === screenplayDeck.id && screenplayConflicts.length >= 2 && version === '1.1.0'
            ? 'VERSION_UNAVAILABLE' : null,
          recovery: null,
          capability_summary: ['story.result.produce', 'workspace.files.read'],
        })),
      } });
      return;
    }
    if (
      pathname === `/api/voice-decks/${runtimeDeckId}/plugin-binding/history`
      && request.method() === 'GET'
    ) {
      if (runtimeDeckId === createdDeck.id && holdRuntimeHistory) await holdRuntimeHistory;
      const entries = runtimeDeckId === createdDeck.id ? createdVersionHistory : [{
        deck_plugin_binding_id: 'dpb_22222222222222222222222222222222',
        deck_plugin_id: 'ink.deck.drama-forge',
        deck_plugin_version: '1.0.1',
        binding_revision: 1,
        status: 'active',
        applied_to: 'next_run',
        created_at: '2026-08-15T10:00:00Z',
        updated_at: '2026-08-15T10:00:00Z',
      }];
      await route.fulfill({ json: {
        deck_id: runtimeDeckId,
        current_binding_revision: runtimeRevision,
        entries,
      } });
      return;
    }
    if (
      pathname === `/api/voice-decks/${runtimeDeckId}/plugin-binding`
      && request.method() === 'GET'
    ) {
      const version = runtimeDeck.deck_plugin_version;
      await route.fulfill({ json: {
        deck_id: runtimeDeckId,
        binding_revision: runtimeRevision,
        applied_to: 'next_run',
        binding: version ? {
          deck_plugin_binding_id: runtimeDeckId === createdDeck.id
            ? `dpb_${String(runtimeDeck.agent_type_revision).padStart(32, '1')}`
            : 'dpb_22222222222222222222222222222222',
          deck_id: runtimeDeckId,
          deck_plugin_id: 'ink.deck.drama-forge',
          deck_plugin_version: version,
          binding_revision: runtimeRevision,
          status: 'active',
          applied_to: 'next_run',
          selection_validation_summary: {
            release_status: 'published', installation_status: 'ready',
            compatibility: 'compatible', runtime_readiness: 'ready', selectable: true,
            reason_code: null, recovery: null,
            capability_summary: ['story.result.produce', 'workspace.files.read'],
          },
        } : null,
      } });
      return;
    }
    if (
      pathname === `/api/voice-decks/${createdDeck.id}/plugin-binding`
      && request.method() === 'PUT'
    ) {
      await expectWebSession(request);
      const body = request.postDataJSON() as Record<string, unknown>;
      versionWrites.push(body);
      createdVersionHistory.forEach((entry) => { entry.status = 'stale'; });
      createdAgentTypeRevision += 1;
      createdDeckState = {
        ...createdDeckState,
        deck_plugin_id: body.deck_plugin_id as string,
        deck_plugin_version: body.deck_plugin_version as string,
        agent_type_revision: createdAgentTypeRevision,
      };
      advanceCreatedDraft();
      const nextEntry = {
        deck_plugin_binding_id: 'dpb_33333333333333333333333333333333',
        deck_plugin_id: body.deck_plugin_id as string,
        deck_plugin_version: body.deck_plugin_version as string,
        binding_revision: createdAgentTypeRevision,
        status: 'active' as const,
        applied_to: 'next_run' as const,
        created_at: '2026-08-16T10:10:00Z',
        updated_at: '2026-08-16T10:10:00Z',
      };
      createdVersionHistory.unshift(nextEntry);
      await route.fulfill({ json: {
        ...nextEntry,
        deck_id: createdDeck.id,
        selection_validation_summary: {
          release_status: 'published', installation_status: 'ready',
          compatibility: 'compatible', runtime_readiness: 'ready', selectable: true,
          reason_code: null, recovery: null,
          capability_summary: ['story.result.produce', 'workspace.files.read'],
        },
      } });
      return;
    }
    if (pathname === '/api/voices' && request.method() === 'POST') {
      createdDeckState = {
        ...createdDeckState,
        voice_count: 1,
        voices: [{ ...createdVoice }],
      };
      advanceCreatedDraft();
      await route.fulfill({ json: { voice_id: createdVoice.id } });
      return;
    }
    if (pathname === `/api/voices/${createdVoice.id}` && request.method() === 'PUT') {
      const body = request.postDataJSON() as Record<string, unknown>;
      voiceWrites.push(body);
      createdDeckState = {
        ...createdDeckState,
        voices: createdDeckState.voices.map((voice) => (
          voice.id === createdVoice.id ? { ...voice, ...body } : voice
        )),
      };
      advanceCreatedDraft();
      await route.fulfill({ json: { success: true } });
      return;
    }
    if (pathname === `/api/voices/${createdVoice.id}` && request.method() === 'DELETE') {
      voiceDeletes.push(createdVoice.id);
      createdDeckState = {
        ...createdDeckState,
        voice_count: 0,
        voices: [],
      };
      advanceCreatedDraft();
      await route.fulfill({ json: { success: true } });
      return;
    }
    if (pathname === '/api/claude-plugins/installations') {
      await route.fulfill({ json: { installations: [dramaInstallation, secondaryInstallation] } });
      return;
    }
    if (pathname === `/api/decks/${createdDeck.id}/claude-plugins` && request.method() === 'GET') {
      await route.fulfill({ json: {
        deck_id: createdDeck.id,
        refs: selectedInstallationIds.map((installationId, orderIndex) => {
          const installation = installationId === dramaInstallation.id
            ? dramaInstallation
            : secondaryInstallation;
          return {
            deck_id: createdDeck.id,
            plugin_installation_id: installation.id,
            package_spec: `${installation.package_name}@${installation.marketplace}`,
            resolved_version: installation.resolved_version,
            artifact_digest: installation.artifact_digest,
            enabled: 1,
            order_index: orderIndex,
          };
        }),
      } });
      return;
    }
    if (pathname === `/api/decks/${createdDeck.id}/claude-plugins` && request.method() === 'PUT') {
      const body = request.postDataJSON() as {
        refs: Array<{ plugin_installation_id: string }>;
      };
      selectedInstallationIds = body.refs.map((ref) => ref.plugin_installation_id);
      pluginWrites.push([...selectedInstallationIds]);
      advanceCreatedDraft();
      await route.fulfill({ json: { deck_id: createdDeck.id, refs: body.refs } });
      return;
    }

    if (pathname === '/api/connectors' && request.method() === 'GET') {
      await route.fulfill({ json: [] });
      return;
    }

    if (pathname === '/api/claude-mcp/capability' && request.method() === 'GET') {
      await route.fulfill({ json: {
        enabled: true, reason_code: null, cli_version: null, minimum_cli_version: null,
        headless_minimum_cli_version: null, credential_identity: null,
        management_mode: 'managed_db', schema_capability: 'dream.managed-mcp-resources.v1',
        schema_version: 1, transports: ['streamable_http', 'sse', 'stdio'],
      } });
      return;
    }

    if (pathname === '/api/claude-mcp/servers' && request.method() === 'GET') {
      await route.fulfill({ json: { servers: [] } });
      return;
    }

    if (pathname === '/api/deck-plugins/installations' && request.method() === 'GET') {
      await route.fulfill({ json: {
        installations: [],
        runtime_plugins: [],
        permissions: { can_manage: false, can_install_local: false, can_force_purge: false },
      } });
      return;
    }

    if (pathname === '/api/claude-plugins/installations' && request.method() === 'GET') {
      await route.fulfill({ json: { installations: [] } });
      return;
    }

    if (pathname === '/api/claude-plugins/operations' && request.method() === 'GET') {
      await route.fulfill({ json: { operations: [] } });
      return;
    }

    unexpectedApiRequests.push(`${request.method()} ${pathname}`);
    await route.fulfill({ status: 404, json: { detail: 'Unexpected mocked request' } });
  });

  await page.goto(WEB_BASE);
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill('chat-first-deck-defaults');
  await page.getByRole('button', { name: 'Login', exact: true }).click();

  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/chat`);
  expect(passwordSubmissions).toBe(1);
  const navigation = page.getByRole('navigation', { name: 'Story Workspace 导航' });
  await expect(navigation.getByRole('button')).toHaveCount(4);
  await expect(navigation.getByRole('button', { name: 'Chat' })).toHaveAttribute('aria-current', 'page');
  await expect(navigation.getByRole('button', { name: /More|更多/ })).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('textbox', { name: 'Chat input' })).toBeVisible();
  const chatAgentSelector = page.getByRole('button', {
    name: /^(Agent与工具：|Agent and tools: )/,
  });
  await chatAgentSelector.click();
  await page.getByRole('button', { name: /^(选择Agent|Select Agent)$/ }).click();
  await page.getByRole('option', { name: '对白编辑', exact: true }).click();
  await expect(chatAgentSelector).toHaveAttribute('aria-expanded', 'false');
  await expect(chatAgentSelector).toContainText('对白编辑');

  await navigation.getByRole('button', { name: "Kastention" }).click();
  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/decks`);
  await page.goBack();
  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/chat`);
  await expect(navigation.getByRole('button', { name: 'Chat' })).toHaveAttribute('aria-current', 'page');
  await page.goForward();
  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/decks`);
  await expect(page.getByRole('tab', { name: /Use Decks|Create Decks|使用 Deck|创作 Deck/ })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: /Voice Decks|声线卡组|My Decks|我的卡组/ })).toHaveCount(0);
  const deckLauncher = page.locator('[data-deck-manager-launcher]');
  await expect(deckLauncher.getByRole('heading', { name: /^Kastention$|^卡片结构$/ })).toBeVisible();
  await expect.poll(() => defaultReconcileCalls).toBe(1);
  releaseInitialReconciliation();
  await expect(deckLauncher.getByText(/Open an available Kastention|打开可用的卡片结构/)).toBeVisible();
  await expect(deckLauncher.locator('.deck-manager-enabled__strip')).toBeVisible();
  const enabledShortcutList = deckLauncher.locator('.deck-manager-enabled__strip');
  await expect(enabledShortcutList.getByRole('listitem')).toHaveCount(14);
  await expect(enabledShortcutList.locator('.deck-manager-enabled__item')).toHaveCount(14);
  await expect(enabledShortcutList.locator('.deck-manager-enabled__item--system')).toHaveCount(1);
  await expect(enabledShortcutList.locator('.deck-manager-enabled__system-marker')).toHaveCount(1);
  const wideShortcutRects = await enabledShortcutList.locator('.deck-manager-enabled__item').evaluateAll(
    (items) => items.map((item) => {
      const rect = item.getBoundingClientRect();
      return { height: rect.height, top: rect.top, width: rect.width };
    }),
  );
  expect(wideShortcutRects.every(({ height, width }) => Math.abs(height - width) <= 1 && width === 44)).toBe(true);
  expect(new Set(wideShortcutRects.map(({ top }) => Math.round(top))).size).toBe(1);
  await expect(enabledShortcutList.getByRole('button', { name: /Open Kastention settings|打开卡片结构设置/ })).toHaveCount(0);
  await expect(deckLauncher.locator('.deck-manager-section-heading').getByRole('button', { name: /Open Kastention settings|打开卡片结构设置/ })).toBeVisible();
  await expect(deckLauncher.getByText(/14\s*\/\s*14/)).toHaveCount(0);
  await expect(deckLauncher.getByRole('switch')).toHaveCount(0);
  await expect(deckLauncher.getByRole('searchbox', { name: /Search available Kastention|搜索正式可用的卡片结构/ })).toBeVisible();
  await expect(deckLauncher.getByRole('heading', { name: /Available Kastention|可用卡片结构/ })).toBeVisible();
  await expect(deckLauncher.getByRole('heading', { name: /System Kastention|系统卡片结构/ })).toBeVisible();
  await expect(deckLauncher.getByRole('list', { name: /User-created available Kastention|用户创建的可用卡片结构/ })).toBeVisible();
  await expect(deckLauncher.getByRole('list', { name: /System built-in Kastention|系统内建卡片结构/ })).toBeVisible();
  await expect(deckLauncher.locator('.deck-manager-launch-card')).toHaveCount(14);
  await expect(deckLauncher.locator('.deck-manager-launch-card--system .deck-manager-chip')).toHaveText(/System|系统/);
  const systemLaunchCard = deckLauncher.locator('.deck-manager-launch-card--system').first();
  await expect(systemLaunchCard).toBeEnabled();
  await systemLaunchCard.click();
  const preview = page.locator('[data-deck-preview-id]');
  await expect(preview).toBeVisible();
  await expect(preview.getByRole('button', { name: /Try now|立即试用/ })).toBeVisible();
  await expect(preview.getByRole('heading', { name: /Information|信息/ })).toBeVisible();
  await expect(preview.getByText(/System built-in|系统内建/)).toBeVisible();
  await expect(preview.getByRole('button', { name: /Edit Kastention|编辑 Deck/ })).toHaveCount(0);
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/deck-preview-system-wide.png',
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 780 });
  expect(await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
  )).toBe(true);
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/deck-preview-system-narrow.png',
    fullPage: true,
  });
  await page.setViewportSize({ width: 1200, height: 760 });
  const systemExample = preview.locator('button.deck-manager-preview__example').first();
  await expect(systemExample).toContainText('系统 Chat Agent 示例。');
  await systemExample.click();
  await expect(page).toHaveURL(/\/story-workspace\/chat\?deck=managed-deck-1&agent=system-chat-agent-e2e/);
  await expect(page.getByRole('textbox', { name: /Chat input|聊天输入/ })).toHaveText('系统 Chat Agent 示例。');
  expect(chatThreadCreates, 'Chat preview examples must remain unsent drafts').toBe(0);
  await navigation.getByRole('button', { name: "Kastention" }).click();
  await expect(deckLauncher).toBeVisible();
  await expect(deckLauncher).toBeVisible();
  const screenplayLaunchCard = deckLauncher.locator(
    `.deck-manager-launch-card[data-deck-home-id="${screenplayDeck.id}"]`,
  );
  await expect(screenplayLaunchCard).toHaveAccessibleName(`Open ${screenplayDeck.name}`);
  await screenplayLaunchCard.click();
  const screenplayPreview = page.locator(`[data-deck-preview-id="${screenplayDeck.id}"]`);
  const previewEdit = screenplayPreview.locator('.deck-manager-preview__actions .deck-manager-icon-action');
  await previewEdit.click();
  const previewEditor = page.locator('dialog.deck-editor:modal');
  await expect(previewEditor.locator('#deck-editor-title')).toBeFocused();
  await expect(previewEditor.getByText(/内容版本 v2/)).toBeVisible();
  await page.keyboard.press('Shift+Tab');
  expect(await previewEditor.evaluate(node => node.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Tab');
  await expect(previewEditor.getByRole('button', { name: '版本记录', exact: true })).toBeFocused();
  await previewEdit.evaluate(button => button.focus());
  expect(await previewEditor.evaluate(node => node.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(previewEditor).toHaveCount(0);
  await expect(previewEdit).toBeFocused();
  const screenplayExample = screenplayPreview.locator('.deck-manager-preview__example').first();
  await expect(screenplayExample).toContainText('编剧负责剧本创作。');
  await screenplayExample.click();
  await expect(screenplayPreview.getByRole('alert')).toContainText(/Story Workspace.*503|Dream preview temporarily unavailable/);
  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/decks`);
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/deck-preview-dream-error-wide.png',
    fullPage: true,
  });
  await screenplayExample.click();
  await expect.poll(() => previewDreamLaunchBodies).toHaveLength(2);
  expect(previewDreamLaunchBodies[1]).toMatchObject({
    deckId: screenplayDeck.id,
    agentId: 'screenplay-role-0',
    goal: '编剧负责剧本创作。',
  });
  expect(String(previewDreamLaunchBodies[1]?.idempotencyKey)).toMatch(/^dream_/);
  expect(previewDreamLaunchBodies[1]?.idempotencyKey).toBe(previewDreamLaunchBodies[0]?.idempotencyKey);
  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/dream?run=${PREVIEW_DREAM_RUN_ID}`);
  await expect(page.getByRole('complementary', { name: 'Dream 内容编辑器' })).toBeVisible();
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/deck-preview-dream-workbench-wide.png',
    fullPage: true,
  });
  expect(chatThreadCreates, 'Dream preview examples must not create an ordinary Chat thread').toBe(0);
  await navigation.getByRole('button', { name: "Kastention" }).click();
  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/decks`);
  await expect(deckLauncher).toBeVisible();
  await expect(deckLauncher.getByText(/草稿\s*r/)).toHaveCount(0);
  await expect(deckLauncher.locator('.deck-manager-list')).toHaveCount(0);
  await expect(deckLauncher.locator('table')).toHaveCount(0);
  await expect(deckLauncher.getByRole('button', { name: /Open 管理 Deck 16|打开 管理 Deck 16/ })).toHaveCount(0);
  await expect(deckLauncher.getByRole('button', { name: /Edit 管理 Deck 16|编辑 管理 Deck 16/ })).toHaveCount(0);
  await expect(deckLauncher.getByRole('button', { name: /Open 管理 Deck 14|打开 管理 Deck 14/ })).toHaveCount(0);
  await expect(deckLauncher.getByRole('button', { name: /Edit 管理 Deck 14|编辑 管理 Deck 14/ })).toHaveCount(0);
  await expect(deckLauncher.getByRole('button', { name: /Open 管理 Deck 15|打开 管理 Deck 15/ })).toHaveCount(0);
  await expect(deckLauncher.getByRole('button', { name: /Edit 管理 Deck 15|编辑 管理 Deck 15/ })).toHaveCount(0);
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/deck-enabled-launcher-wide.png',
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 780 });
  const narrowShortcutRects = await enabledShortcutList.locator('.deck-manager-enabled__item').evaluateAll(
    (items) => items.map((item) => {
      const rect = item.getBoundingClientRect();
      return { height: rect.height, width: rect.width };
    }),
  );
  expect(narrowShortcutRects.every(({ height, width }) => Math.abs(height - width) <= 1 && width === 44)).toBe(true);
  expect(await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
  )).toBe(true);
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/deck-enabled-launcher-narrow.png',
    fullPage: true,
  });
  await page.setViewportSize({ width: 1200, height: 760 });

  await page.evaluate(() => {
    history.replaceState(history.state, '', location.pathname + '?draft=fixture&token=fixture&agent=fixture');
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
  await deckLauncher.getByRole('button', { name: /Open Kastention settings|打开卡片结构设置/ }).click();
  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/settings/work`);
  let settingsNavigation = page.getByRole('navigation', { name: 'Settings categories navigation' });
  await expect(settingsNavigation.getByRole('button', { name: 'Work', exact: true })).toBeVisible();
  await expect(settingsNavigation.getByRole('button', { name: 'Resource connection', exact: true })).toHaveCount(0);
  await expect(settingsNavigation.getByRole('button', { name: 'Plugins', exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Work', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: '工作台', exact: true })).toHaveCount(0);
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/settings-work-en-wide.png',
    fullPage: true,
  });
  await settingsNavigation.getByRole('button', { name: 'General', exact: true }).click();
  await page.getByRole('button', { name: '中文 (Chinese)', exact: true }).click();
  await page.getByRole('button', { name: '返回应用', exact: true }).click();
  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/decks`);
  await expect(deckLauncher).toBeVisible();
  await expect(navigation.getByRole('button', { name: "卡片结构", exact: true })).toBeVisible();
  await navigation.getByRole('button', { name: "卡片结构", exact: true }).click();
  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/decks`);
  await expect(deckLauncher.getByRole('heading', { name: "卡片结构", exact: true })).toBeVisible();
  await deckLauncher.getByRole('button', { name: "打开卡片结构设置", exact: true }).click();
  settingsNavigation = page.getByRole('navigation', { name: '设置分类导航' });
  await settingsNavigation.getByRole('button', { name: '工作台', exact: true }).click();
  await expect(page.getByRole('heading', { name: '工作台', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Work', exact: true })).toHaveCount(0);
  await expect(page.getByRole('tab', { name: "卡片结构", exact: true })).toHaveAttribute('aria-selected', 'true');
  const chineseDeckList = page.getByRole('list', { name: "卡片结构设置列表", exact: true });
  await expect(chineseDeckList).toBeVisible();
  await chineseDeckList.locator('[data-deck-card-id="screenplay-default-user-deck"] .deck-manager-list__identity').click();
  const chineseEditor = page.locator('.deck-editor');
  await expect(chineseEditor.getByRole('heading', { name: "卡片结构信息", exact: true })).toBeVisible();
  await expect(chineseEditor.getByLabel("卡片结构名称", { exact: true })).toHaveValue('剧本创作团队');
  await expect(chineseEditor.getByLabel('说明', { exact: true })).toHaveValue(screenplayDeck.description);
  await page.setViewportSize({ width: 320, height: 640 });
  const editorTitle = chineseEditor.locator('#deck-editor-title');
  const historyAction = chineseEditor.getByRole('button', { name: '版本记录', exact: true });
  const submitAction = chineseEditor.getByRole('button', { name: /^提交 v\d+$/ });
  const closeAction = chineseEditor.getByRole('button', { name: '关闭', exact: true });
  await expect(editorTitle).toHaveText('剧本创作团队');
  await expect(editorTitle).toBeFocused();
  for (const item of [editorTitle, historyAction, submitAction, closeAction]) {
    await expect(item).toBeInViewport({ ratio: 1 });
    expect(await item.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
  }
  expect(await chineseEditor.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
  const overviewTab = chineseEditor.locator('#deck-editor-tab-overview');
  const agentsTab = chineseEditor.locator('#deck-editor-tab-agents');
  await overviewTab.press('ArrowRight');
  await expect(agentsTab).toBeFocused();
  await expect(overviewTab).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Enter');
  await expect(agentsTab).toHaveAttribute('aria-selected', 'true');
  await agentsTab.press('ArrowLeft');
  await expect(overviewTab).toBeFocused();
  await expect(agentsTab).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Space');
  await expect(chineseEditor.getByLabel('卡片结构名称', { exact: true })).toHaveValue('剧本创作团队');
  await historyAction.click();
  await expect(chineseEditor.getByText("当前卡片结构内容", { exact: true })).toBeVisible();
  await expect(chineseEditor.getByLabel("卡片结构内容版本历史", { exact: true })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 780 });
  expect(await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
  )).toBe(true);
  await closeAction.click();
  await expect(chineseDeckList.locator('[data-deck-card-id="screenplay-default-user-deck"] .deck-manager-list__identity')).toBeFocused();
  await expect(page.getByRole('tab', { name: "卡片结构", exact: true })).toBeVisible();
  expect(await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
  )).toBe(true);
  await page.setViewportSize({ width: 1200, height: 760 });
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/settings-work-zh-wide.png',
    fullPage: true,
  });
  await settingsNavigation.getByRole('button', { name: '常规', exact: true }).click();
  await page.getByRole('button', { name: 'English (英语)', exact: true }).click();
  settingsNavigation = page.getByRole('navigation', { name: 'Settings categories navigation' });
  await settingsNavigation.getByRole('button', { name: 'Work', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Work', exact: true })).toBeVisible();
  await expect(page.getByRole('tab', { name: "Kastention", exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tab', { name: 'Resource links' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Plugins' })).toBeVisible();
  const kastentionTab = page.getByRole('tab', { name: 'Kastention', exact: true });
  const resourcesTab = page.getByRole('tab', { name: 'Resource links', exact: true });
  const pluginsTab = page.getByRole('tab', { name: 'Plugins', exact: true });
  await kastentionTab.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(pluginsTab).toBeFocused();
  await page.keyboard.press('Home');
  await expect(kastentionTab).toBeFocused();
  await page.keyboard.press('End');
  await expect(pluginsTab).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(kastentionTab).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(resourcesTab).toBeFocused();
  await expect(kastentionTab).toHaveAttribute('aria-selected', 'true');
  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/settings/work`);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/settings/work?tab=resources`);
  await expect(page.getByRole('tabpanel', { name: 'Resource links' })).toBeVisible();
  await expect(page.getByLabel('资源链接设置')).toBeVisible();
  await resourcesTab.press('ArrowRight');
  await expect(pluginsTab).toBeFocused();
  await expect(page.getByRole('tabpanel', { name: 'Resource links' })).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/settings/work?tab=plugins`);
  await expect(page.getByRole('tabpanel', { name: 'Plugins' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Claude Code Plugins', exact: true })).toBeVisible();
  await page.getByRole('tab', { name: "Kastention", exact: true }).click();
  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/settings/work?tab=deck`);
  const deckSettingsManager = page.locator('.deck-manager-shell--settings');
  const deckSettingsList = page.getByRole('list', { name: /Kastention settings|卡片结构设置列表/ });
  await expect(deckSettingsList).toBeVisible();
  await expect(deckSettingsList.locator(':scope > li')).toHaveCount(10);
  await expect(page.getByRole('navigation', { name: /Kastention list pages|卡片结构列表分页/ })).toBeVisible();
  await expect(page.locator('.deck-manager-home--settings thead, .deck-manager-home--settings [role="columnheader"]')).toHaveCount(0);
  await expect(deckSettingsList.getByRole('switch')).toHaveCount(9);
  await expect(deckSettingsList.locator('.deck-manager-chip').filter({ hasText: /System|系统/ })).toHaveCount(1);
  await expect(screenplayDeck.deck_plugin_version).toBe('1.0.1');
  await expect(page.getByText(/内容 v2/).first()).toBeVisible();
  await expect(page.getByText(/运行插件 v1.0.1/).first()).toBeVisible();
  await expect(page.getByText(/Publish to Community|发布到社区|My Published Decks|我发布的卡组/)).toHaveCount(0);
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/settings-work-deck-wide.png',
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 780 });
  expect(await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
  )).toBe(true);
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/settings-work-deck-narrow.png',
    fullPage: true,
  });
  await page.setViewportSize({ width: 1200, height: 760 });

  await page.getByRole('navigation', { name: /Kastention list pages|卡片结构列表分页/ })
    .getByRole('button', { name: /^(Next|下一页)$/ }).click();
  await expect(page.getByText('管理 Deck 11', { exact: true })).toBeVisible();
  await expect(page.getByText('剧本创作团队', { exact: true })).toHaveCount(0);
  await page.getByRole('navigation', { name: /Kastention list pages|卡片结构列表分页/ })
    .getByRole('button', { name: /^(Previous|上一页)$/ }).click();
  await expect(page.getByText('剧本创作团队', { exact: true })).toBeVisible();

  const readsBeforeRefresh = deckListReads;
  await page.getByRole('button', { name: /Refresh|刷新/ }).click();
  await expect.poll(() => deckListReads).toBeGreaterThan(readsBeforeRefresh);
  failNextDeckRead = true;
  await page.getByRole('button', { name: /Refresh|刷新/ }).click();
  await expect(deckSettingsManager.getByRole('alert')).toContainText('Deck refresh temporarily unavailable');
  await expect(page.getByText('剧本创作团队', { exact: true })).toBeVisible();

  const creatorSearch = page.getByRole('searchbox', { name: /Search managed Kastention|搜索可管理的卡片结构/ });
  await creatorSearch.fill('不存在的 Deck');
  await expect(page.getByText(/No Kastention matches these filters|没有符合当前条件的卡片结构/)).toBeVisible();
  await page.getByRole('button', { name: /Clear filters|清除筛选/ }).click();
  await expect(creatorSearch).toHaveValue('');
  await creatorSearch.fill('管理 Deck 14');
  await expect(page.getByText('管理 Deck 14', { exact: true })).toBeVisible();
  await creatorSearch.fill('');
  await page.getByRole('tab', { name: /Dream\s*1/ }).click();
  await expect(page.getByText('剧本创作团队', { exact: true })).toBeVisible();
  await page.getByRole('tab', { name: /All\s*17|全部\s*17/ }).click();
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/deck-pdf-refresh-error-wide.png',
    fullPage: true,
  });
  await page.setViewportSize({ width: 640, height: 780 });
  expect(await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
  )).toBe(true);
  const screenplayCreatorRow = page.locator(
    `[data-deck-card-kind="owned"][data-deck-card-id="${screenplayDeck.id}"]`,
  );
  await expect(screenplayCreatorRow.locator('.deck-manager-list__description')).toContainText('覆盖剧情');
  expect((await screenplayCreatorRow.getByRole('switch').boundingBox())?.height ?? 0)
    .toBeGreaterThanOrEqual(44);
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/deck-pdf-refresh-error-narrow.png',
    fullPage: true,
  });
  await page.setViewportSize({ width: 1200, height: 760 });

  const screenplayActions = screenplayCreatorRow.getByRole('button', {
    name: /More actions for 剧本创作团队|剧本创作团队 的更多操作/,
  });
  const otherActions = page.locator('[data-deck-card-id="managed-deck-2"] button[aria-haspopup="menu"]');
  const relatedMenuItem = page.getByRole('menuitem', { name: /Related conversations|相关对话/ });
  const relatedDialog = page.getByRole('dialog', { name: /Related conversations|相关对话/ });
  await screenplayActions.click();
  await page.keyboard.press('Escape');
  await expect(screenplayActions).toBeFocused();
  await expect(page.getByRole('menu')).toHaveCount(0);

  let releaseRelatedPage!: () => void;
  holdRelatedPage = new Promise<void>(resolve => { releaseRelatedPage = resolve; });
  const latePage = page.waitForResponse(response => {
    const url = new URL(response.url());
    return url.pathname === '/api/claude-agent/threads' && url.searchParams.get('deck_id') === screenplayDeck.id
      && url.searchParams.get('offset') === String(DECK_RELATED_THREADS_PAGE_SIZE);
  });
  try {
    await screenplayActions.click();
    await relatedMenuItem.click();
    await expect(relatedDialog.locator('#deck-related-conversations-title')).toBeFocused();
    await expect(relatedDialog.locator('.deck-manager-related-list__item')).toHaveCount(DECK_RELATED_THREADS_PAGE_SIZE);
    await relatedDialog.getByRole('button', {name: /Load more|加载更多/}).click();
    await expect.poll(() => Boolean(holdRelatedPage)).toBe(false);
    await expect(relatedDialog.locator('.deck-manager-related-dialog__delete-deck')).toBeDisabled();
    await page.keyboard.press('Escape');
    await expect(screenplayActions).toBeFocused();
    await otherActions.click();
    await relatedMenuItem.click();
    await expect(relatedDialog.getByText(/No related conversations|没有相关对话/)).toBeVisible();
  } finally {
    releaseRelatedPage();
  }
  await (await latePage).finished();
  const flushPaint = () => page.evaluate(() => new Promise<void>(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  await flushPaint();
  await expect(relatedDialog.getByText('管理 Deck 2', {exact:true})).toBeVisible();
  await expect(relatedDialog.locator('.deck-manager-related-list__item')).toHaveCount(0);
  await expect(relatedDialog.locator('.deck-manager-related-dialog__delete-deck')).toBeEnabled();
  await page.keyboard.press('Escape');
  await expect(otherActions).toBeFocused();

  mismatchNextRelatedPage = true;
  await otherActions.click();
  await relatedMenuItem.click();
  await expect(relatedDialog.getByRole('alert')).toContainText('Related conversations could not be loaded.');
  await expect(relatedDialog.locator('.deck-manager-related-list__item')).toHaveCount(0);
  await expect(relatedDialog.locator('.deck-manager-related-dialog__delete-deck')).toBeDisabled();
  await relatedDialog.getByRole('button', {name:'Retry', exact:true}).click();
  await expect(relatedDialog.getByText('No related conversations', {exact:true})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(otherActions).toBeFocused();

  await screenplayActions.click();
  await relatedMenuItem.click();
  await expect(relatedDialog.locator('#deck-related-conversations-title')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(relatedDialog.locator('.deck-manager-related-dialog__footer .deck-manager-secondary-action')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(relatedDialog.locator('.deck-manager-details-dialog__close')).toBeFocused();
  await expect(relatedDialog).toBeVisible();
  await expect(relatedDialog.locator('.deck-manager-related-list__item')).toHaveCount(2);
  await expect(relatedDialog.getByText('雨夜开场讨论', { exact: true })).toBeVisible();
  await expect(relatedDialog.getByText('第二幕人物关系', { exact: true })).toBeVisible();
  await expect(relatedDialog.getByRole('button', { name: /Delete Kastention|删除卡片结构/ })).toBeDisabled();
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/deck-related-conversations-wide.png',
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 780 });
  expect(await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
  )).toBe(true);
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/deck-related-conversations-narrow.png',
    fullPage: true,
  });
  await page.setViewportSize({ width: 320, height: 320 });
  const shortClose = relatedDialog.locator('.deck-manager-related-dialog__footer .deck-manager-secondary-action');
  await shortClose.focus();
  await expect(shortClose).toBeInViewport();
  expect(await relatedDialog.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
  await page.setViewportSize({ width: 1200, height: 760 });

  const firstRelatedDelete = relatedDialog.getByRole('button', {
    name: /Delete conversation 雨夜开场讨论|删除对话 雨夜开场讨论/,
  });
  page.once('dialog', (dialog) => dialog.dismiss());
  await firstRelatedDelete.click();
  await expect(relatedDialog.locator('.deck-manager-related-list__item')).toHaveCount(2);
  expect(relatedThreadDeletes).toEqual([]);
  let releaseRejectedDelete!: () => void;
  holdRejectedDelete = new Promise<void>(resolve => { releaseRejectedDelete = resolve; });
  const lateDelete = page.waitForResponse(response => response.request().method() === 'DELETE'
    && new URL(response.url()).pathname === '/api/claude-agent/threads/thread-screenplay-one');
  try {
    page.once('dialog', (dialog) => dialog.accept());
    await firstRelatedDelete.click();
    await expect.poll(() => rejectedThreadDeletes).toEqual(['thread-screenplay-one']);
    await expect(firstRelatedDelete).toBeDisabled();
    await page.keyboard.press('Escape');
    await expect(screenplayActions).toBeFocused();
    await screenplayActions.click();
    await relatedMenuItem.click();
    await expect(firstRelatedDelete).toBeEnabled();
  } finally {
    releaseRejectedDelete();
  }
  const rejectedResponse = await lateDelete;
  expect(rejectedResponse.status()).toBe(503);
  await rejectedResponse.finished();
  await flushPaint();
  await expect(relatedDialog.getByRole('alert')).toHaveCount(0);
  await expect(relatedDialog.locator('.deck-manager-related-list__item')).toHaveCount(2);
  await expect(relatedDialog.locator('.deck-manager-related-dialog__delete-deck')).toBeDisabled();
  page.once('dialog', (dialog) => dialog.accept());
  await firstRelatedDelete.click();
  await expect(relatedDialog.locator('.deck-manager-related-list__item')).toHaveCount(1);
  page.once('dialog', (dialog) => dialog.accept());
  await relatedDialog.getByRole('button', { name: /Delete conversation 第二幕人物关系|删除对话 第二幕人物关系/ }).click();
  await expect(relatedDialog.locator('.deck-manager-related-list__item')).toHaveCount(0);
  await expect(relatedDialog.getByText(/No related conversations|没有相关对话/)).toBeVisible();
  await expect(relatedDialog.getByRole('button', { name: /Delete Kastention|删除卡片结构/ })).toBeEnabled();
  expect(relatedThreadDeletes).toEqual(['thread-screenplay-one', 'thread-screenplay-two']);
  await relatedDialog.getByRole('button', { name: /Close|关闭/ }).last().click();
  await expect(relatedDialog).toHaveCount(0);
  failNextRelatedThreadRead = true;
  await screenplayCreatorRow.getByRole('button', {
    name: /More actions for 剧本创作团队|剧本创作团队 的更多操作/,
  }).click();
  await page.getByRole('menuitem', { name: /Related conversations|相关对话/ }).click();
  const failedRelatedDialog = page.getByRole('dialog', { name: /Related conversations|相关对话/ });
  await expect(failedRelatedDialog.getByRole('alert')).toContainText('Related conversations temporarily unavailable');
  await expect(failedRelatedDialog.getByRole('button', { name: /Delete Kastention|删除卡片结构/ })).toBeDisabled();
  await failedRelatedDialog.getByRole('button', { name: /Retry|重试/ }).click();
  await expect(failedRelatedDialog.getByText(/No related conversations|没有相关对话/)).toBeVisible();
  await expect(failedRelatedDialog.getByRole('button', { name: /Delete Kastention|删除卡片结构/ })).toBeEnabled();
  await failedRelatedDialog.getByRole('button', { name: /Close|关闭/ }).last().click();

  await screenplayCreatorRow.locator('.deck-manager-list__identity').click();
  const detailsDialog = page.locator('.deck-editor');
  await expect(detailsDialog).toBeVisible();
  await expect(detailsDialog.getByLabel("Kastention name")).toHaveValue('剧本创作团队');
  await expect(detailsDialog.locator('.deck-version-panel')).toHaveCount(0);
  await expect(detailsDialog.getByRole('button', { name: '版本记录' })).toHaveAttribute('aria-expanded', 'false');
  await detailsDialog.getByRole('button', { name: '版本记录' }).click();
  await expect(detailsDialog.locator('.deck-version-panel')).toBeVisible();
  await expect(detailsDialog.getByText("Current Kastention content", { exact: true })).toBeVisible();
  await expect(detailsDialog.getByText('v2', { exact: true })).toBeVisible();
  await expect(detailsDialog.getByText('v2 · 当前', { exact: true })).toBeVisible();
  await expect(detailsDialog.getByText('v1.0.1', { exact: true })).toBeVisible();
  const editorForm = detailsDialog.locator('.deck-editor__main');
  await expect(editorForm).toHaveJSProperty('inert', false);
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/deck-version-history-wide.png',
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 780 });
  await expect(detailsDialog.getByRole('button', { name: '收起版本记录' })).toBeVisible();
  await expect(detailsDialog.getByRole('button', { name: '收起版本记录' })).toBeFocused();
  await expect(editorForm).toHaveJSProperty('inert', true);
  expect(await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
  )).toBe(true);
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/deck-version-history-narrow.png',
    fullPage: true,
  });
  const runtimeTrigger = detailsDialog.getByRole('button', { name: '选择运行版本', exact: true });
  const runtimeDialog = page.getByRole('dialog', { name: '选择运行版本', exact: true });
  const closePicker = runtimeDialog.getByRole('button', { name: '关闭版本选择' });
  await page.setViewportSize({ width: 320, height: 640 });
  await runtimeTrigger.click();
  await expect(closePicker).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(runtimeDialog.getByRole('button', { name: '取消' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(closePicker).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(runtimeDialog).toHaveCount(0);
  await expect(runtimeTrigger).toBeFocused();
  await expect(detailsDialog.locator('.deck-version-panel')).toBeVisible();
  expect(screenplayConflicts).toHaveLength(0);

  await runtimeTrigger.click();
  const currentVersion = runtimeDialog.getByRole('radio', { name: /Drama Forge v1\.0\.1/ });
  const alternativeVersion = runtimeDialog.getByRole('radio', { name: /Drama Forge v1\.1\.0/ });
  const confirmSwitch = runtimeDialog.getByRole('button', { name: '确认切换' });
  await currentVersion.press('ArrowDown');
  await expect(alternativeVersion).toBeChecked();
  await expect(runtimeDialog).toContainText('只影响下一次运行');
  await confirmSwitch.click();
  await expect(runtimeDialog.getByRole('alert')).toContainText('版本已被其他会话修改');
  await expect(alternativeVersion).toBeChecked();
  await expect(confirmSwitch).toBeEnabled();
  await confirmSwitch.click();
  await expect(runtimeDialog.getByRole('alert')).toContainText('原选择已不可用');
  await expect(runtimeDialog.getByRole('radio', { checked: true })).toHaveCount(0);
  await expect(confirmSwitch).toBeDisabled();
  await runtimeDialog.getByRole('button', { name: /查看不可用版本/ }).click();
  await expect(alternativeVersion).toBeDisabled();
  expect(screenplayConflicts).toEqual([1, 2].map(revision => ({
    deck_plugin_id: 'ink.deck.drama-forge', deck_plugin_version: '1.1.0',
    expected_binding_revision: revision, apply_to: 'next_run',
  })));
  await runtimeDialog.getByRole('button', { name: '取消' }).click();
  await expect(runtimeTrigger).toBeFocused();
  await expect(detailsDialog.getByText('v1.0.1', { exact: true })).toBeVisible();
  await page.setViewportSize({ width: 1200, height: 760 });
  await expect(editorForm).toHaveJSProperty('inert', false);
  await detailsDialog.getByRole('button', { name: '收起版本记录' }).click();
  await expect(detailsDialog.getByRole('button', { name: '版本记录', exact: true })).toBeFocused();
  await detailsDialog.getByRole('tab', { name: /Agents/ }).click();
  await expect(detailsDialog.getByText('Agent Prompt')).toBeVisible();
  await detailsDialog.getByRole('tab', { name: 'Claude 插件' }).click();
  await expect(detailsDialog.getByLabel("Kastention Claude plugins")).toBeVisible();
  await expect(detailsDialog.getByText(/Workflow|工作流/)).toHaveCount(0);
  expect(defaultReconcileCalls).toBeGreaterThanOrEqual(1);
  expect(screenplaySelectedInstallationIds).toEqual([dramaInstallation.id]);
  await detailsDialog.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(screenplayCreatorRow.locator('.deck-manager-list__identity')).toBeFocused();
  await screenplayActions.click();
  await page.getByRole('menuitem', {name: 'Edit', exact: true}).click();
  await expect(detailsDialog.locator('#deck-editor-title')).toBeFocused();
  await expect(detailsDialog.getByText(/内容版本 v2/)).toBeVisible();
  await page.mouse.click(4, 4);
  await expect(detailsDialog).toHaveCount(0);
  await expect(screenplayActions).toBeFocused();

  const workCreateTrigger = page.getByRole('button', { name: /^Create$|^创建$/ });
  await workCreateTrigger.click();
  const createMenu = page.getByRole('menu');
  await expect(createMenu).toBeVisible();
  await expect(createMenu.getByText(/Deck Market|Deck 市场/)).toHaveCount(0);
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/deck-pdf-create-menu-wide.png',
    fullPage: true,
  });
  await createMenu.getByRole('menuitem', { name: /Create Kastention|创建卡片结构/ }).click();
  const createDialog = page.locator('.deck-editor');
  await expect(createDialog).toBeVisible();
  await expect(createDialog.locator('#deck-editor-title')).toBeFocused();
  await expect.poll(() => createWrites.length).toBe(1);
  await expect(createDialog.getByLabel("Kastention name")).toHaveValue(/New Kastention|新建卡片结构/);
  await expect(createDialog.getByRole('button', { name: '版本记录' })).toBeVisible();
  await expect(createDialog.getByText(/内容版本未提交/)).toBeVisible();
  const initialCreatedName = await createDialog.getByLabel('Kastention name').inputValue();
  await page.keyboard.press('Escape');
  await expect(workCreateTrigger).toBeFocused();
  await creatorSearch.fill(initialCreatedName);
  await page.locator(`[data-deck-card-id="${createdDeck.id}"] .deck-manager-list__identity`).click();
  await expect(createDialog.getByLabel('Kastention name')).toHaveValue(initialCreatedName);
  expect(createWrites).toHaveLength(1);
  await createDialog.getByLabel("Kastention name").fill('雨夜剧作团队');
  await createDialog.getByLabel("Kastention name").press('Tab');
  await expect.poll(() => deckWrites.some(
    (write) => write.name === '雨夜剧作团队',
  )).toBe(true);
  await createDialog.getByLabel('Description', { exact: true }).fill('用于雨夜剧本创作的完整维护 Deck');
  await createDialog.getByLabel('Description', { exact: true }).press('Tab');
  await expect.poll(() => deckWrites.some(
    (write) => write.description === '用于雨夜剧本创作的完整维护 Deck',
  )).toBe(true);

  await createDialog.getByLabel('Dream Agent').check();
  await expect.poll(() => agentTypeWrites).toEqual([{
    agent_type: 'dream',
    expected_binding_revision: 0,
  }]);

  await createDialog.getByRole('button', { name: '版本记录' }).click();
  await expect(createDialog.getByText('尚未提交', { exact: true })).toBeVisible();
  await createDialog.getByRole('button', { name: '选择运行版本' }).click();
  const versionPicker = page.getByRole('dialog', { name: '选择运行版本' });
  await versionPicker.getByRole('radio', { name: /Drama Forge v1\.1\.0/ }).click();
  let releaseRuntimeHistory!: () => void;
  holdRuntimeHistory = new Promise<void>(resolve => { releaseRuntimeHistory = resolve; });
  const historyRefresh = page.waitForRequest(request => request.method() === 'GET'
    && new URL(request.url()).pathname === `/api/voice-decks/${createdDeck.id}/plugin-binding/history`);
  try {
    await versionPicker.getByRole('button', { name: '确认切换' }).click();
    await historyRefresh;
    await expect(versionPicker).toHaveAttribute('aria-busy', 'true');
    await expect(versionPicker.getByRole('button', { name: '保存中…' })).toBeDisabled();
    await expect(versionPicker.getByRole('button', { name: '关闭版本选择' })).toBeDisabled();
    await expect(versionPicker.getByRole('button', { name: '取消' })).toBeDisabled();
    await expect(versionPicker.getByRole('radio', { name: /Drama Forge v1\.0\.1/ })).toBeDisabled();
    await page.keyboard.press('Escape');
    await page.keyboard.press('Tab');
    await expect(versionPicker.getByRole('heading', { name: '选择运行版本' })).toBeFocused();
    expect(versionWrites).toHaveLength(1);
  } finally {
    releaseRuntimeHistory();
    holdRuntimeHistory = undefined;
  }
  await expect(versionPicker).toHaveCount(0);
  await expect(createDialog.getByRole('button', { name: '选择运行版本' })).toBeFocused();
  await expect(createDialog.getByText('已切换到 v1.1.0，下一次运行生效。')).toBeVisible();
  await expect.poll(() => versionWrites).toEqual([{
    deck_plugin_id: 'ink.deck.drama-forge',
    deck_plugin_version: '1.1.0',
    expected_binding_revision: 1,
    apply_to: 'next_run',
  }]);
  await expect(createDialog.getByText('v1.1.0', { exact: true })).toBeVisible();
  await createDialog.getByRole('button', { name: '收起版本记录' }).click();

  await createDialog.getByRole('tab', { name: 'Claude 插件' }).click();
  await expect(createDialog.getByRole('checkbox', { name: /drama-forge/ })).toBeChecked();
  await createDialog.getByRole('checkbox', { name: /story-notes/ }).check();
  await createDialog.getByRole('button', { name: '保存插件选择' }).click();
  await expect.poll(() => pluginWrites).toEqual([[dramaInstallation.id, secondaryInstallation.id]]);

  await createDialog.getByRole('tab', { name: /Agents/ }).click();
  await createDialog.getByRole('button', { name: '+ Add', exact: true }).click();
  await expect.poll(() => createdDeckState.voices).toHaveLength(1);
  const agentName = createDialog.getByLabel('Agent Name');
  await expect(agentName).toHaveValue('New Voice');
  await agentName.fill('雨夜连续性 Agent');
  await agentName.press('Tab');
  await expect.poll(() => voiceWrites.some(
    (write) => write.name === '雨夜连续性 Agent',
  )).toBe(true);
  const agentPrompt = createDialog.getByLabel('Agent Prompt');
  await agentPrompt.fill('检查人物动机、场景时间和对白连续性。');
  await agentPrompt.press('Tab');
  await expect.poll(() => voiceWrites.some(
    (write) => write.system_prompt === '检查人物动机、场景时间和对白连续性。',
  )).toBe(true);
  await createDialog.getByLabel('Agent Color').selectOption('green');
  await expect.poll(() => voiceWrites.some((write) => write.color === 'green')).toBe(true);

  await createDialog.getByRole('button', { name: /提交 v1/ }).click();
  const firstCommitDialog = page.getByRole('dialog', { name: /提交 .* 为 v1/ });
  await expect(firstCommitDialog).toContainText('Existing conversations will not upgrade automatically.');
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/deck-submit-v1-preview-wide.png',
    fullPage: true,
  });
  await firstCommitDialog.getByRole('button', { name: '取消' }).click();
  expect(contentCommitWrites).toHaveLength(0);
  const submitV1 = createDialog.getByRole('button', { name: /提交 v1/ });
  await expect(firstCommitDialog).toHaveCount(0);
  await expect(submitV1).toBeFocused();

  const historyTrigger = createDialog.getByRole('button', { name: '版本记录', exact: true });
  await historyTrigger.click();
  await expect(createDialog.getByRole('button', { name: '选择运行版本' })).toBeVisible();
  let releasePreview!: () => void;
  holdPreview = new Promise<void>(resolve => { releasePreview = resolve; });
  try {
    await submitV1.click();
    await expect(historyTrigger).toBeDisabled();
    await expect(createDialog.locator('.deck-editor__workspace')).toHaveJSProperty('inert', true);
    expect(await createDialog.locator('.deck-version-runtime button').evaluate(button => {
      button.focus();
      return document.activeElement === button;
    })).toBe(false);
    await page.keyboard.press('Escape');
    await expect(historyTrigger).toHaveAttribute('aria-expanded', 'true');
    await expect(firstCommitDialog).toHaveCount(0);
    expect(versionWrites).toHaveLength(1);
  } finally {
    releasePreview();
    holdPreview = undefined;
  }
  const previewClose = firstCommitDialog.getByRole('button', { name: '关闭提交版本弹窗' });
  await expect(previewClose).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(firstCommitDialog.getByRole('button', { name: '确认提交 v1' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(previewClose).toBeFocused();
  await firstCommitDialog.getByPlaceholder('说明这次修改的目的').fill('本次仅预览');
  await page.keyboard.press('Escape');
  await expect(firstCommitDialog).toHaveCount(0);
  await expect(submitV1).toBeFocused();
  await expect(historyTrigger).toHaveAttribute('aria-expanded', 'true');
  await expect(createDialog.locator('.deck-editor__workspace')).toHaveJSProperty('inert', false);
  await expect(createDialog.getByRole('button', { name: '选择运行版本' })).toBeEnabled();
  await expect(createDialog.getByLabel('Agent Name')).toHaveValue('雨夜连续性 Agent');
  expect(contentCommitWrites).toHaveLength(0);
  await page.keyboard.press('Escape');
  await expect(historyTrigger).toHaveAttribute('aria-expanded', 'false');
  await expect(historyTrigger).toBeFocused();
  await submitV1.click();
  const confirmedFirstCommit = page.getByRole('dialog', { name: /提交 .* 为 v1/ });
  await confirmedFirstCommit.getByPlaceholder('说明这次修改的目的').fill('首次完整配置');
  let releaseCommit!: () => void;
  holdCommit = new Promise<void>(resolve => { releaseCommit = resolve; });
  try {
    await confirmedFirstCommit.getByRole('button', { name: '确认提交 v1' }).click();
    await expect.poll(() => contentCommitWrites).toHaveLength(1);
    await page.keyboard.press('Escape');
    await expect(confirmedFirstCommit).toBeVisible();
    await expect(confirmedFirstCommit.getByRole('button', { name: '取消' })).toBeDisabled();
    await expect(confirmedFirstCommit.getByPlaceholder('说明这次修改的目的')).toBeFocused();
  } finally {
    releaseCommit();
    holdCommit = undefined;
  }
  await expect(confirmedFirstCommit).toHaveCount(0);
  await expect.poll(() => contentCommitWrites).toHaveLength(1);
  await expect(createDialog.getByText(/内容版本 v1/)).toBeVisible();
  await expect(historyTrigger).toBeFocused();

  await createDialog.getByRole('button', { name: '在 Chat 中使用 →' }).click();
  await expect(page).toHaveURL(new RegExp('/story-workspace/chat\\?deck=created-screenplay-deck&agent=created-screenplay-agent'));
  await expect(navigation.getByRole('button', { name: 'Chat' })).toHaveAttribute('aria-current', 'page');
  await navigation.getByRole('button', { name: "Kastention" }).click();
  await expect(page.locator('[data-deck-manager-launcher]')).toBeVisible();
  await expect(page.getByRole('list', { name: /Kastention settings|卡片结构设置列表/ })).toHaveCount(0);
  await page.getByRole('button', { name: /Open Kastention settings|打开卡片结构设置/ }).click();
  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/settings/work`);
  await creatorSearch.fill('雨夜剧作团队');
  const createdCreatorCard = page.locator(
    `[data-deck-card-kind="owned"][data-deck-card-id="${createdDeck.id}"]`,
  );
  await expect(createdCreatorCard).toContainText('雨夜剧作团队');

  await createdCreatorCard.locator('.deck-manager-list__identity').click();
  const editDialog = page.locator('.deck-editor');
  await editDialog.getByRole('tab', { name: /Agents/ }).click();
  await expect(editDialog.getByLabel('Agent Name')).toHaveValue('雨夜连续性 Agent');
  await expect(editDialog.getByLabel('Agent Prompt')).toHaveValue('检查人物动机、场景时间和对白连续性。');
  await editDialog.getByRole('tab', { name: '概览' }).click();
  await editDialog.getByLabel('Description', { exact: true }).fill('用于雨夜剧本创作的完整维护');
  await editDialog.getByLabel('Description', { exact: true }).press('Tab');
  await expect.poll(() => deckWrites.some(
    (write) => write.description === '用于雨夜剧本创作的完整维护',
  )).toBe(true);
  await editDialog.getByRole('button', { name: /提交 v2/ }).click();
  const secondCommitDialog = page.getByRole('dialog', { name: /提交 .* 为 v2/ });
  await secondCommitDialog.getByPlaceholder('说明这次修改的目的').fill('调整说明');
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/deck-submit-v2-preview-wide.png',
    fullPage: true,
  });
  await secondCommitDialog.getByRole('button', { name: '确认提交 v2' }).click();
  await expect.poll(() => contentCommitWrites).toHaveLength(2);
  await expect(editDialog.getByText(/内容版本 v2/)).toBeVisible();
  await editDialog.getByRole('button', { name: 'Close', exact: true }).click();

  await createdCreatorCard.getByRole('switch').click();
  await expect.poll(() => createdDeckState.enabled).toBe(false);
  await expect(createdCreatorCard.getByRole('switch')).toHaveAttribute('aria-checked', 'false');
  await createdCreatorCard.getByRole('switch').click();
  await expect.poll(() => createdDeckState.enabled).toBe(true);
  await expect(createdCreatorCard.getByRole('switch')).toHaveAttribute('aria-checked', 'true');

  failNextDeckUpdate = true;
  await createdCreatorCard.getByRole('switch').click();
  await expect(deckSettingsManager.getByRole('alert')).toContainText('Deck changed concurrently');
  await expect(createdCreatorCard.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText(/Publish to Community|发布到社区|Install|安装/)).toHaveCount(0);

  await page.reload();
  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/settings/work`);
  await expect(page.getByRole('list', { name: /Kastention settings|卡片结构设置列表/ })).toBeVisible();
  await expect(page.getByRole('tab', { name: /Use Decks|Create Decks|使用 Deck|创作 Deck/ })).toHaveCount(0);
  const refreshedSearch = page.getByRole('searchbox', { name: /Search managed Kastention|搜索可管理的卡片结构/ });
  await refreshedSearch.fill('雨夜剧作团队');
  await page.locator(
    `[data-deck-card-kind="owned"][data-deck-card-id="${createdDeck.id}"]`,
  ).locator('.deck-manager-list__identity').click();
  const refreshedDetailsDialog = page.locator('.deck-editor');
  await expect(refreshedDetailsDialog.getByLabel("Kastention name")).toHaveValue('雨夜剧作团队');
  await expect(refreshedDetailsDialog.getByLabel('Description', { exact: true })).toHaveValue('用于雨夜剧本创作的完整维护');
  await refreshedDetailsDialog.getByRole('tab', { name: /Agents/ }).click();
  await expect(refreshedDetailsDialog.getByLabel('Agent Name')).toHaveValue('雨夜连续性 Agent');
  await expect(refreshedDetailsDialog.getByText(/Workflow|工作流/)).toHaveCount(0);
  await expect.poll(async () => page.locator('body').evaluate((body) => getComputedStyle(body).fontFamily))
    .toContain('Microsoft YaHei');

  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/deck-popup-details-wide.png',
    fullPage: true,
  });
  await refreshedDetailsDialog.getByLabel('Agent Prompt').scrollIntoViewIfNeeded();
  await expect(refreshedDetailsDialog.getByLabel('Agent Prompt')).toBeVisible();
  await page.screenshot({
    path: 'output/playwright/story-workspace-chat-first/deck-popup-agent-maintenance-wide.png',
    fullPage: true,
  });
  const agentEnabled = refreshedDetailsDialog.getByLabel('Enabled', { exact: true });
  await agentEnabled.click();
  await expect.poll(() => voiceWrites.some((write) => write.enabled === false)).toBe(true);
  await expect(agentEnabled).not.toBeChecked();
  await agentEnabled.click();
  await expect.poll(() => voiceWrites.some((write) => write.enabled === true)).toBe(true);
  await expect(agentEnabled).toBeChecked();
  page.once('dialog', async (dialog) => {
    expect(dialog.message()).toMatch(/Delete this Agent|确定删除这个 Agent/);
    await dialog.accept();
  });
  await refreshedDetailsDialog.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect.poll(() => voiceDeletes).toEqual([createdVoice.id]);
  await expect(refreshedDetailsDialog.getByText('Select an agent from the list to edit')).toBeVisible();
  expect(unexpectedApiRequests).toEqual([]);
  await testInfo.attach('expected-lifecycle-aborts', {
    body: JSON.stringify({expectedLifecycleAborts, cancelledReads, successfulReads}, null, 2), contentType: 'application/json',
  });
  for (const cancelled of cancelledReads) expect(
    successfulReads.some(read => read.path === cancelled.path && read.order > cancelled.order),
    `Replacement GET ${cancelled.path}`,
  ).toBe(true);
  await expect.poll(() => diagnostics).toEqual([]);
  // Six existing HTTP failures plus the one delayed rejection from the closed dialog.
  expect(rejectedThreadDeletes).toEqual(['thread-screenplay-one']);
  expect(expectedHttpFailureDiagnostics).toHaveLength(6 + rejectedThreadDeletes.length);
  expect(screenplayConflicts).toHaveLength(2);
  expect(expectedHttpFailures.get(503)).toBe(0);
  expect(expectedHttpFailures.get(409)).toBe(0);
  expect(createWrites).toEqual([expect.objectContaining({
    name: expect.stringMatching(/New Kastention|新建卡片结构/),
    description: expect.stringMatching(/Describe your Kastention here|请描述这个卡片结构的用途和解决问题的方式/),
    icon: 'brain',
    color: 'blue',
  })]);
  expect(deckWrites).toEqual(expect.arrayContaining([
    expect.objectContaining({ description: '用于雨夜剧本创作的完整维护' }),
    { enabled: false },
    { enabled: true },
  ]));
  expect(agentTypeWrites).toEqual([{
    agent_type: 'dream',
    expected_binding_revision: 0,
  }]);
  expect(versionWrites).toEqual([{
    deck_plugin_id: 'ink.deck.drama-forge',
    deck_plugin_version: '1.1.0',
    expected_binding_revision: 1,
    apply_to: 'next_run',
  }]);
  // Cancel, Escape and confirm review the same v1 draft, followed by one v2 review.
  expect(contentPreviewWrites).toHaveLength(4);
  expect(contentPreviewWrites[1]).toEqual(contentPreviewWrites[0]);
  expect(contentPreviewWrites[2]).toEqual(contentPreviewWrites[0]);
  expect(contentCommitWrites).toEqual([
    expect.objectContaining({ expected_base_version: null, description: '首次完整配置' }),
    expect.objectContaining({ expected_base_version: 1, description: '调整说明' }),
  ]);
  expect(voiceWrites).toEqual(expect.arrayContaining([
    { name: '雨夜连续性 Agent' },
    { system_prompt: '检查人物动机、场景时间和对白连续性。' },
    { color: 'green' },
    { enabled: false },
    { enabled: true },
  ]));
  expect(voiceDeletes).toEqual([createdVoice.id]);
  expect(pluginWrites).toEqual([[dramaInstallation.id, secondaryInstallation.id]]);
});
