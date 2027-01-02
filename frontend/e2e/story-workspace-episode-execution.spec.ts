// [Input] Deterministic actor-scoped Dream/Episode REST snapshots served at the browser boundary.
// [Output] Local Chrome evidence for index-first EP01/EP02 navigation, isolation, return focus, and responsive workbench behavior.
// [Pos] Story Workspace Episode Execution mocked-browser QA (U12); never claims external workflow success.
// [Sync] 2027-01-03: Exercise character and scene copies across detail navigation with the shot clipboard fixture.
// [Sync] 2027-01-02: Check per-shot Markdown, selection independence and clipboard retry on desktop and narrow screens.
// [Sync] 2027-01-02: Check failed model connections and explicit resubmission in the original Dream dialog.
// [Sync] 2027-01-01: Verify shared Thread Stop and draft retention in the Dream panel and dialog.
// [Sync] 2026-12-20: Resolve authenticated legacy, review and execution links and measure rendered Web controls in four viewport/theme pairs.
// [Sync] 2026-09-05: resolve the execution source contract from the non-framework app/_dream/views tree.
// [Sync] 2026-08-13: unbound EP01 remains read-only while the turn Hook publishes and binds.
// [Sync] 2026-08-13: Dream Agent dialog uses its full conversation row and contains long
//                    Chat content without page- or message-level horizontal overflow.
// [Sync] 2026-08-13: scrolling the Episode workbench must not move the open Dream Agent
//                    dialog outside the desktop viewport.
// [Sync] 2026-08-31: the canonical file reader opens in the matching draft EP,
//                    while sync read actions navigate back to that focus.
// [Sync] 2026-08-31: the draft EP list replaces raw storyboard summary payloads
//                    with projected shot count and duration.
// [Sync] 2026-08-31: Outline opens an illustrated three-stage creation guide
//                    through the same focus/back interaction as an Episode.
// [Sync] 2026-08-31: Dream's static guide route returns to the originating run workbench.
// [Sync] 2026-08-31: the bound Dream masthead opens the independent static guide
//                    below the “创作工作空间” title.
// [Sync] 2026-09-02: add Episode index-first, EP02 empty-state isolation, and return navigation coverage.
// [Sync] 2026-09-02: await the paginated Chat scroller before measuring the dialog layout.
// [Sync] 2026-09-04: prove a settled shared Chat turn invalidates dream-files
//                    and renders newly projected character/scene assets without reload.

import { mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, test, type Page, type Route, type TestInfo } from '@playwright/test';
import { storyWorkspaceParseEpisodeArtifactSurface } from '../app/_dream/hooks/story-workspace/contracts';
import { composerModels } from './fixtures/chatComposerApi';
import { expectWebSession, installWebSession } from './fixtures/webSession';

const WEB_BASE = process.env.INK_E2E_WEB_BASE ?? 'http://127.0.0.1:4177';
const RUN_ID = `run_${'1'.repeat(32)}`;
const EPISODE_ID = 'e'.repeat(32);
const EP02_ID = '8'.repeat(32);
const EPISODE_VIEW_ID = 'a'.repeat(32);
const ARC_ID = 'b'.repeat(32);
const BEAT_ID = 'c'.repeat(32);
const SCENE_ID = 'd'.repeat(32);
const SHOT_VIEW_ID = 'f'.repeat(32);
const PROMPT_ID = '1'.repeat(32);
const QUEUE_ID = '2'.repeat(32);
const RENDER_SECTION_ID = '3'.repeat(32);
const REVIEW_SECTION_ID = '4'.repeat(32);
const REVIEW_TARGET_ID = '5'.repeat(32);
const STORY_INDEX_ID = '123e4567-e89b-52d3-a456-426614174000';
const STORY_INDEX_ETAG = `sha256:${'9'.repeat(64)}`;
const EPISODE_INDEX_ETAG = `sha256:${'5'.repeat(64)}`;
const EP02_ETAG = `sha256:${'8'.repeat(64)}`;
const FROZEN_NOW = '2026-08-06T04:00:00.000Z';
const CONTENT_REVISION = `sha256:${'a'.repeat(64)}`;
const MANIFEST_REVISIONS = [
  `sha256:${'1'.repeat(64)}`,
  `sha256:${'2'.repeat(64)}`,
] as const;
const AGGREGATE_ETAGS = [
  `sha256:${'6'.repeat(64)}`,
  `sha256:${'7'.repeat(64)}`,
] as const;
const ALL_ARTIFACTS = [
  ['episode-outline.md', 'plan_episode', ['episode_overview', 'storyline_navigator', 'narrative_workbench']],
  ['script.md', 'write_script', ['narrative_workbench', 'shot_inspector']],
  ['storyboard.yaml', 'regenerate_storyboard', ['narrative_workbench', 'shot_inspector']],
  ['prompts/', 'generate_prompts', ['shot_inspector', 'prompt_view']],
  ['renders/', 'prepare_render_guide', ['shot_inspector', 'render_view']],
  ['review-report.md', 'review_full_chain', ['review_view', 'shot_inspector']],
] as const;
const EVIDENCE_DIR = resolve(
  process.cwd(),
  '../output/playwright/story-workspace-episode-execution-u12',
);

test.use({ channel: 'chrome', timezoneId: 'Asia/Shanghai', serviceWorkers: 'block' });

// Provider-free QA impact contract:
// Project title stays unchanged in the mocked Story Index; EP01 identity and
// canonical Artifact DTOs stay unchanged; Run-private publication, Hook writes,
// PostgreSQL materialization, and shared conversation mutations are out of
// scope. Only the final UI consumer ownership changes: the file reader mounts
// in the matching draft EP, sync read actions navigate to it, and the EP list
// projects shot count/duration instead of the raw stage summary. The added
// creation guide is static, read-only UI and performs no workflow mutation.
//
// Concept/fact impact brief for this provider-free browser lane:
// - Project identity/title: mocked Story Index is the authority; unchanged.
// - Episode identity/artifacts: mocked canonical DTO is the authority; unchanged.
// - Run-private publication and Hook/PostgreSQL materialization: not in scope.
// - Shared Thread/session: fixture identity remains unchanged; no new turn.
// - Final UI consumers: Outline keeps a local focus guide; Dream opens the static route.

function coverage(linked = 1, total = 1) {
  return { availability: 'available', linked, total, ratio: linked / total };
}

function dreamFiles(assetPublished = false, characterContent?: string) {
  return {
    storyWorkspaceRunId: RUN_ID,
    threadId: 'thread-u12-browser',
    source: {
      deckPluginBindingId: 'binding-u12-browser',
      bindingRevision: 1,
      deckPluginVersion: '1.0.0',
      deckRuntimeSnapshotId: 'snapshot-u12-browser',
      runtimePluginLockId: 'lock-u12-browser',
    },
    requiredStages: ['characters', 'scenes', 'storyboards'],
    runRevision: assetPublished ? 2 : 1,
    stages: {
      ...(assetPublished ? {
        characters: {
          stage: 'characters',
          revision: 1,
          sourceFiles: ['assets/characters/lead.md'],
          page: {
            title: '人物',
            entryRoute: `/story-workspace/characters?run=${RUN_ID}`,
          },
          items: [{
            entityId: 'lead',
            displayName: '林夏',
            summary: '在雨夜寻找失联的搭档。',
            content: characterContent,
            sourceFile: 'assets/characters/lead.md',
            relations: ['station-platform'],
          }],
        },
        scenes: {
          stage: 'scenes',
          revision: 1,
          sourceFiles: ['assets/scenes/station-platform.md'],
          page: {
            title: '场景',
            entryRoute: `/story-workspace/scenes?run=${RUN_ID}`,
          },
          items: [{
            entityId: 'station-platform',
            displayName: '深夜站台',
            summary: '雨幕覆盖的末班车站台。',
            sourceFile: 'assets/scenes/station-platform.md',
            relations: ['lead'],
          }],
        },
      } : {}),
      storyboards: {
        stage: 'storyboards',
        revision: 1,
        sourceFiles: ['stories/proj-u12/episodes/EP01/storyboard.yaml'],
        page: {
          title: '分镜',
          entryRoute: `/story-workspace/runs/${RUN_ID}/execution`,
        },
        items: [{
          entityId: 'ep01_storyboard',
          displayName: 'EP01: 雨夜重逢',
          summary: '1 镜、3 秒。episode: EP01 total_shots: 1 total_duration_sec: 3',
          sourceFile: 'stories/proj-u12/episodes/EP01/storyboard.yaml',
          relations: ['EP01'],
        }],
      },
    },
    confirmationAccepted: true,
    confirmationDispatched: true,
    canConfirm: false,
    confirmationLabel: '确认并继续',
  };
}

function workflowRun() {
  return {
    workflow_run_id: RUN_ID,
    deck_plugin_id: 'drama-forge',
    deck_plugin_display_name: 'drama-forge',
    deck_plugin_version: '1.0.0',
    workflow_definition_ref: 'drama-init',
    workflow_summary: '雨夜重逢',
    deck_runtime_snapshot_id: 'snapshot-u12-browser',
    runtime_plugin_lock_id: 'lock-u12-browser',
    runtime_load_receipt_id: 'receipt-u12-browser',
    workflow_preflight_id: 'preflight-u12-browser',
    status: 'confirmed',
    status_version: 2,
    failed_step: null,
    error_code: null,
    retry_of_run_id: null,
    created_at: '2026-08-06T01:00:00Z',
    started_at: '2026-08-06T01:00:01Z',
    completed_at: null,
  };
}

function storyIndexProjection() {
  return {
    runId: RUN_ID,
    projectId: 'rainy-night',
    projectTitle: '雨夜归途',
    storyId: STORY_INDEX_ID,
    status: 'indexed',
    observedManifestRevision: MANIFEST_REVISIONS[0],
    observedScriptRevision: CONTENT_REVISION,
    indexedManifestRevision: MANIFEST_REVISIONS[0],
    indexedScriptRevision: CONTENT_REVISION,
    episodeCount: 1,
    lastIndexedAt: FROZEN_NOW,
    errorCode: null,
    retryable: false,
    etag: STORY_INDEX_ETAG,
  };
}

function episodeSurface(revisionIndex: 0 | 1) {
  const revision = MANIFEST_REVISIONS[revisionIndex];
  return {
    runId: RUN_ID,
    opaqueEpisodeId: EPISODE_ID,
    episodeCode: 'EP01',
    manifestRevision: revision,
    etag: AGGREGATE_ETAGS[revisionIndex],
    bindingAvailability: 'bound',
    artifacts: ALL_ARTIFACTS.map(([relativeKey, producerAction, consumers]) => ({
      relativeKey,
      availability: 'available',
      contentRevision: CONTENT_REVISION,
      mtime: '2026-08-06T01:02:03Z',
      size: 128,
      producerAction,
      consumers: [...consumers],
    })),
    narrative: {
      episodeId: EPISODE_VIEW_ID,
      storyArcId: ARC_ID,
      overview: {
        title: '雨夜重逢',
        series: '雨夜故事',
        storyGoals: ['重新建立信任'],
        coreConflict: '信任与隐瞒发生冲突。',
        hook: '电话再次响起。',
        sourceArtifact: 'episode-outline.md',
        sourceRevision: CONTENT_REVISION,
        generatedFrom: null,
        characterBeats: [],
      },
      narrativeBeats: [{
        id: BEAT_ID,
        sourceKey: 'SC-01',
        title: '失去控制',
        assetSceneRef: null,
        narrativeFunction: '建立冲突',
        emotionTone: '克制',
        summary: '车站相遇。',
        sceneGoals: ['重逢'],
        keyDialogueBeats: ['你来了。'],
        sourceArtifact: 'episode-outline.md',
        sourceRevision: CONTENT_REVISION,
        generatedFrom: null,
      }],
      scenes: [{
        id: SCENE_ID,
        sourceKey: 'S01',
        title: '车站外',
        heading: '外景·车站·夜',
        assetSceneRef: null,
        narrativeBeatId: BEAT_ID,
        declaredNarrativeBeatRef: 'SC-01',
        associationStatus: 'linked',
        actions: ['她停下脚步。'],
        dialogue: [{ speaker: '林默', qualifier: null, text: '你来了。' }],
        cameraCues: ['镜头保持稳定'],
        sourceArtifact: 'script.md',
        sourceRevision: CONTENT_REVISION,
        generatedFrom: null,
      }],
      shots: [{
        id: SHOT_VIEW_ID,
        shotId: 'S01-E01-C01-SH001',
        assetSceneRef: null,
        declaredScriptSceneRef: 'S01',
        declaredNarrativeBeatRef: 'SC-01',
        scriptSceneId: SCENE_ID,
        narrativeBeatId: BEAT_ID,
        associationStatus: 'linked',
        shotType: 'medium',
        characters: [{
          ref: 'mc-01',
          displayName: '林默',
          depthPlane: 'front',
          action: '停步',
          emotion: '克制',
        }],
        camera: { angle: 'eye', height: 'eye-level', movement: 'static', lens: '50mm' },
        visual: revisionIndex === 0 ? '雨夜车站。' : '雨夜车站，车灯从背景掠过。',
        dialogue: [{ speaker: '林默', line: '你来了。', type: 'spoken' }],
        timing: { durationSec: 3, transitionIn: 'fade', transitionOut: 'cut' },
        sourceArtifact: 'storyboard.yaml',
        sourceRevision: CONTENT_REVISION,
        generatedFrom: 'script@v1',
      }],
      associations: {
        beatSceneCoverage: coverage(),
        sceneShotCoverage: coverage(),
        missingLinks: [],
        orphanArtifacts: [],
      },
    },
    auxiliary: {
      manifestRevision: revision,
      prompts: {
        items: [{
          id: PROMPT_ID,
          shotId: 'S01-E01-C01-SH001',
          kind: 'video',
          shotViewId: SHOT_VIEW_ID,
          associationStatus: 'linked',
          positive: '雨夜车站，中景。',
          negative: '避免过曝',
          parameters: {
            model: null,
            mode: null,
            durationSec: 3,
            motionStrength: null,
            cameraMotion: 'static',
            aspectRatio: '16:9',
          },
          generability: {
            characterAnchor: null,
            motionFeasibility: null,
            durationBudget: null,
            notes: null,
          },
          sourceArtifact: 'prompts/ep001-prompts.yml',
          sourceRevision: CONTENT_REVISION,
        }],
        total: 1,
        nextCursor: null,
      },
      renderGuide: {
        sections: [{
          id: RENDER_SECTION_ID,
          level: 2,
          title: '制作指导',
          text: '按镜头队列生成。',
          sourceArtifact: 'renders/render-guide.md',
          sourceRevision: CONTENT_REVISION,
        }],
        queue: {
          items: [{
            id: QUEUE_ID,
            shotId: 'S01-E01-C01-SH001',
            shotViewId: SHOT_VIEW_ID,
            associationStatus: 'linked',
            durationSec: 3,
            risk: null,
            priority: 'P1',
            renderer: null,
            status: 'pending',
            sourceArtifact: 'renders/render-guide.md',
            sourceRevision: CONTENT_REVISION,
          }],
          total: 1,
          nextCursor: null,
        },
        sourceArtifact: 'renders/render-guide.md',
        sourceRevision: CONTENT_REVISION,
      },
      review: {
        scope: 'full-chain',
        overallVerdict: 'APPROVED',
        reviewedArtifacts: [
          'episode-outline.md',
          'script.md',
          'storyboard.yaml',
          'prompts/ep001-prompts.yml',
        ],
        sourceRevisions: [{ sourceArtifact: 'script.md', sourceRevision: CONTENT_REVISION }],
        sections: [{
          id: REVIEW_SECTION_ID,
          level: 2,
          title: '结论',
          text: '通过。',
          sourceArtifact: 'review-report.md',
          sourceRevision: CONTENT_REVISION,
        }],
        targets: [{
          id: REVIEW_TARGET_ID,
          kind: 'shot',
          sourceKey: 'S01-E01-C01-SH001',
          targetViewId: SHOT_VIEW_ID,
          associationStatus: 'linked',
          sectionId: REVIEW_SECTION_ID,
          sourceArtifact: 'review-report.md',
          sourceRevision: CONTENT_REVISION,
        }],
        sourceArtifact: 'review-report.md',
        sourceRevision: CONTENT_REVISION,
      },
      associations: {
        shotPromptCoverage: coverage(),
        shotRenderQueueCoverage: coverage(),
        totalPrompts: 1,
        totalQueueEntries: 1,
        orphanPrompts: [],
        orphanQueueEntries: [],
        duplicateQueueShotIds: [],
      },
    },
  };
}

function unboundEpisodeSurface() {
  return {
    runId: RUN_ID,
    opaqueEpisodeId: null,
    episodeCode: null,
    manifestRevision: null,
    etag: null,
    bindingAvailability: 'unbound',
    artifacts: [],
    documents: [],
    narrative: null,
    auxiliary: null,
  };
}

function emptyEp02Surface() {
  return {
    runId: RUN_ID,
    opaqueEpisodeId: EP02_ID,
    episodeCode: 'EP02',
    manifestRevision: EP02_ETAG,
    etag: EP02_ETAG,
    bindingAvailability: 'bound',
    artifacts: ALL_ARTIFACTS.map(([relativeKey, producerAction, consumers]) => ({
      relativeKey,
      availability: 'not_generated',
      contentRevision: null,
      mtime: null,
      size: null,
      producerAction,
      consumers,
    })),
    documents: [],
    narrative: null,
    auxiliary: null,
  };
}

function episodeIndexSurface(unbound = false) {
  return {
    runId: RUN_ID,
    registryRevision: unbound ? 0 : 3,
    activeEpisodeId: unbound ? null : EPISODE_ID,
    etag: EPISODE_INDEX_ETAG,
    episodes: unbound ? [] : [
      {
        opaqueEpisodeId: EPISODE_ID,
        episodeCode: 'EP01',
        active: true,
        availableArtifactCount: 6,
        hasArtifactIssues: false,
        updatedAt: '2026-08-06T01:02:03Z',
      },
      {
        opaqueEpisodeId: EP02_ID,
        episodeCode: 'EP02',
        active: false,
        availableArtifactCount: 0,
        hasArtifactIssues: false,
        updatedAt: null,
      },
    ],
  };
}

function json(route: Route, body: unknown, status = 200, headers?: Record<string, string>) {
  return route.fulfill({
    status,
    contentType: 'application/json',
    headers,
    body: JSON.stringify(body),
  });
}

type BrowserFixtureState = {
  revisionIndex: 0 | 1;
  artifactReads: number;
  episode?: ReturnType<typeof episodeSurface>;
  bindingAvailability?: 'bound' | 'unbound';
  assetPublished?: boolean;
  characterContent?: string;
  dreamFileReads?: number;
  chatPostCount?: number;
  failedInput?: { id: string; text: string };
  retryId?: string;
};

async function installApiFixture(page: Page, state: BrowserFixtureState) {
  const base = new URL(WEB_BASE);
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname)) {
    throw new Error('Episode fixtures require a loopback Web server');
  }
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== base.origin) return route.abort('blockedbyclient');
    if (/^\/(?:auth|api)\//.test(url.pathname)) {
      throw new Error(`Unallowlisted fixture request: ${url.pathname}`);
    }
    return route.continue();
  });
  await installWebSession(page, WEB_BASE, {
    id: '12', email: 'u12@example.test', display_name: 'U12 QA',
    avatar_url: null, role: 'user', created_at: null,
  });
  await page.addInitScript(() => {
    localStorage.setItem('migration_completed', 'true');
    localStorage.setItem('ink-language', 'zh');
  });
  await page.route(`${WEB_BASE}/api/**`, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    const method = request.method();
    const matches = (
      expectedMethod: 'GET' | 'POST',
      expectedPath: string,
      expectedSearch = '',
    ) => (
      method === expectedMethod && path === expectedPath && url.search === expectedSearch
    );
    if (/\/dream-agent\//.test(path)) {
      throw new Error(`Legacy Dream Agent API request is forbidden: ${method} ${path}`);
    }
    if (matches('GET', '/api/me')) {
      await json(route, { id: 12, email: 'u12@example.test', display_name: 'U12 QA' });
      return;
    }
    if (matches('GET', '/api/default-voices')) {
      await json(route, {});
      return;
    }
    if (matches('GET', '/api/storage')) {
      await json(route, {});
      return;
    }
    if (matches('GET', '/api/decks') || matches('GET', '/api/decks/catalog')) {
      await json(route, { decks: [] });
      return;
    }
    if (matches('POST', '/api/decks/defaults/reconcile')) {
      return json(route, { deck_id: null, reconciled: false, reason: 'default_not_found' });
    }
    if (matches('GET', '/api/gateway/models')) {
      await expectWebSession(request);
      return json(route, { data: composerModels, defaultModelAlias: composerModels[0].modelAlias });
    }
    if (matches('GET', '/api/connectors')) return json(route, []);
    if (matches('GET', '/api/claude-agent/skill-commands')) return json(route, { commands: [] });
    if (matches('GET', '/api/claude-agent/threads', '?limit=21')) {
      return json(route, { threads: [] });
    }
    const thread = '/api/claude-agent/threads/thread-u12-browser';
    if (method === 'GET' && path === `${thread}/inputs`) {
      await expectWebSession(request);
      expect([...url.searchParams.keys()]).toEqual(['chat_client_id']);
      expect(url.searchParams.get('chat_client_id')).toBeTruthy();
      // The fixture's Thread is idle. An active local owner would enqueue the
      // message for an existing turn instead of starting the expected turn.
      return json(route, { entries: [], local_owner: false, remote_running: false });
    }
    if (matches('GET', `${thread}/turn-navigation`)) return json(route, { items: [] });
    if (matches('GET', `${thread}/task-links`) || matches('GET', `${thread}/scheduled-tasks`)) {
      return json(route, { source: null, created: [] });
    }
    if (matches('GET', `${thread}/plan`)) {
      return json(route, { exists: false, plan_mode: 'none', content: null });
    }
    if (matches('GET', `${thread}/todos`)) {
      return json(route, { exists: false, source: null, todos: [], truncated: false });
    }
    if (matches('GET', `${thread}/subagents`)) return json(route, { tasks: [], updated_at: null });
    if (matches('GET', '/api/preferences')) {
      await json(route, {
        first_login_completed: true,
        timezone: 'UTC',
        updated_at: '2026-08-06T01:00:00Z',
      });
      return;
    }
    if (matches('POST', '/api/preferences')) {
      await route.fulfill({ status: 204 });
      return;
    }
    if (matches('GET', '/api/sessions', '?timezone=Asia%2FShanghai')) {
      await json(route, { sessions: [] });
      return;
    }
    if (matches('POST', '/api/sessions')) {
      await json(route, { ok: true });
      return;
    }
    if (
      matches(
        'GET',
        '/api/sessions/range',
        '?timezone=Asia%2FShanghai&start_date=2026-07-23&end_date=2026-08-06',
      )
      || matches(
        'GET',
        '/api/sessions/range',
        '?timezone=UTC&start_date=2026-07-23&end_date=2026-08-06',
      )
    ) {
      await json(route, { sessions: [] });
      return;
    }
    if (
      matches('GET', '/api/sessions/aggregate', '?timezone=Asia%2FShanghai')
      || matches('GET', '/api/sessions/aggregate', '?timezone=UTC')
    ) {
      await json(route, {
        stats: { total_days: 0, total_entries: 0, total_words: 0 },
        sessions: [],
        timezone: 'UTC',
      });
      return;
    }
    if (
      matches('GET', '/api/pictures', '?limit=30')
      || matches(
        'GET',
        '/api/pictures/range',
        '?limit=28&start_date=2026-07-23&end_date=2026-08-06',
      )
    ) {
      await json(route, { pictures: [] });
      return;
    }
    if (matches('GET', '/api/reflections/latest')) return json(route, { task: null, results: [] });
    if (method === 'GET' && path === '/api/reports/history') {
      return json(route, { reports: [], next_cursor: null });
    }
    if (matches('GET', '/api/reports')) {
      await json(route, { reports: [] });
      return;
    }
    if (matches('GET', '/api/sessions/events')) {
      await route.fulfill({ status: 200, contentType: 'text/event-stream', body: ': connected\n\n' });
      return;
    }
    if (matches('GET', '/api/story-workspace/dream-runs')) {
      await json(route, { runs: [] });
      return;
    }
    if (matches('GET', `/api/story-workspace/workflow-runs/${RUN_ID}`)) {
      await expectWebSession(request);
      await json(route, workflowRun());
      return;
    }
    if (matches('GET', `/api/story-workspace/workflow-runs/${RUN_ID}/story-index`)) {
      await json(route, storyIndexProjection(), 200, { ETag: `"${STORY_INDEX_ETAG}"` });
      return;
    }
    if (matches('GET', `/api/story-workspace/workflow-runs/${RUN_ID}/events`)) {
      await route.fulfill({ status: 200, contentType: 'text/event-stream', body: ': ready\n\n' });
      return;
    }
    if (matches('GET', `/api/story-workspace/workflow-runs/${RUN_ID}/dream-files`)) {
      await expectWebSession(request);
      state.dreamFileReads = (state.dreamFileReads ?? 0) + 1;
      await json(route, dreamFiles(state.assetPublished === true, state.characterContent));
      return;
    }
    if (matches('GET', `/api/story-workspace/workflow-runs/${RUN_ID}/episodes`)) {
      if (request.headers()['if-none-match'] === `"${EPISODE_INDEX_ETAG}"`) {
        await route.fulfill({
          status: 304,
          headers: { ETag: `"${EPISODE_INDEX_ETAG}"` },
        });
      } else {
        await json(
          route,
          episodeIndexSurface(state.bindingAvailability === 'unbound'),
          200,
          { ETag: `"${EPISODE_INDEX_ETAG}"` },
        );
      }
      return;
    }
    if (matches('GET', '/api/system-config')) {
      await json(route, { data: { im_full_access_enabled: false } });
      return;
    }
    if (matches('GET', '/api/claude-agent/threads/thread-u12-browser/plugin-load-receipt')) {
      await json(route, {
        thread_id: 'thread-u12-browser',
        deck_id: null,
        workspace_found: false,
        receipt: null,
        launch_manifest: null,
      });
      return;
    }
    if (method === 'GET' && path === '/api/claude-agent/threads/thread-u12-browser/messages') {
      const knownLatestMessageId = url.searchParams.get('known_latest_message_id');
      const latestMessageId = state.assetPublished
        ? 'message-u12-assets-assistant'
        : state.failedInput?.id ?? 'message-u12-browser';
      if (
        url.searchParams.get('limit') !== '20'
        || url.searchParams.has('cursor')
        || (
          knownLatestMessageId !== null
          && knownLatestMessageId !== 'message-u12-browser'
          && knownLatestMessageId !== state.failedInput?.id
          && knownLatestMessageId !== 'message-u12-assets-assistant'
        )
      ) throw new Error(`Unexpected Dream history query: ${url.search}`);
      const publishedMessages = state.assetPublished ? [{
        id: state.retryId ?? 'message-u12-assets-user',
        role: 'user',
        parts: [{ type: 'text', text: '请同步刚写入的人物与场景。' }],
        metadata: {},
        created_at: '2026-08-06T01:05:00Z',
      }, {
        id: 'message-u12-assets-assistant',
        role: 'assistant',
        parts: [{ type: 'text', text: '人物与场景已经写入 canonical workspace。' }],
        metadata: {
          turnId: 'turn-u12-assets',
          turnStatus: 'completed',
          finalPartIndex: 0,
        },
        created_at: '2026-08-06T01:05:01Z',
      }] : [];
      await json(route, {
        thread: {
          id: 'thread-u12-browser',
          title: 'Episode Dream thread',
          created_at: '2026-08-06T01:00:00Z',
          updated_at: '2026-08-06T01:04:01Z',
        },
        messages: knownLatestMessageId === latestMessageId ? [] : [{
          id: 'message-u12-browser',
          role: 'assistant',
          parts: [{
            type: 'text',
            text: `第一集产物已同步到工作台。\n\n${'storyboard_payload_'.repeat(80)}`,
          }],
          metadata: {},
          created_at: '2026-08-06T01:04:00Z',
        }, ...state.failedInput ? [{
          id: state.failedInput.id, role: 'user', parts: [{type: 'text', text: state.failedInput.text}],
          metadata: {}, created_at: '2026-08-06T01:04:59Z',
        }] : [], ...publishedMessages],
        next_cursor: null,
        has_more: false,
        latest_message_id: latestMessageId,
        unchanged: knownLatestMessageId === latestMessageId,
      });
      return;
    }
    if (matches('GET', '/api/claude-agent/threads/thread-u12-browser/status')) {
      await json(route, {
        running: false,
        lifecycle: 'idle',
        turn_count: 1,
        pending_tool_call_ids: [],
        tool_confirmation_observation: 'known',
      });
      return;
    }
    if (matches('GET', '/api/claude-agent/threads/thread-u12-browser/stream')) {
      await route.fulfill({
        status: 200,
        contentType: 'text/event-stream; charset=utf-8',
        body: 'data: {"type":"finish","finishReason":"stop"}\n\n',
      });
      return;
    }
    if (matches('POST', '/api/claude-agent/tool-confirm')) {
      await json(route, { ok: true, approved: true });
      return;
    }
    if (matches('POST', '/api/claude-agent')) {
      state.chatPostCount = (state.chatPostCount ?? 0) + 1;
      state.assetPublished = true;
      await route.fulfill({
        status: 200,
        contentType: 'text/event-stream; charset=utf-8',
        body: [
          'data: {"type":"message-metadata","sessionId":"session-u12-assets","turnId":"turn-u12-assets"}',
          'data: {"type":"text-start","id":"answer-u12-assets"}',
          'data: {"type":"text-delta","id":"answer-u12-assets","delta":"人物与场景已经写入 canonical workspace。"}',
          'data: {"type":"text-end","id":"answer-u12-assets"}',
          'data: {"type":"finish","finishReason":"stop"}',
          '',
        ].join('\n\n'),
      });
      return;
    }
    if (
      method === 'GET'
      && path === `/api/story-workspace/workflow-runs/${RUN_ID}/episode-artifacts`
    ) {
      state.artifactReads += 1;
      if (state.bindingAvailability === 'unbound') {
        await json(route, unboundEpisodeSurface());
        return;
      }
      if (url.searchParams.get('episode') === EP02_ID) {
        if (request.headers()['if-none-match'] === `"${EP02_ETAG}"`) {
          await route.fulfill({ status: 304, headers: { ETag: `"${EP02_ETAG}"` } });
        } else {
          await json(route, emptyEp02Surface(), 200, { ETag: `"${EP02_ETAG}"` });
        }
        return;
      }
      if (url.searchParams.get('episode') !== EPISODE_ID) {
        throw new Error(`Unknown Episode artifact identity: ${url.search}`);
      }
      const etag = AGGREGATE_ETAGS[state.revisionIndex];
      if (request.headers()['if-none-match'] === `"${etag}"`) {
        await route.fulfill({ status: 304, headers: { ETag: `"${etag}"` } });
      } else {
        await json(route, state.episode ?? episodeSurface(state.revisionIndex), 200, { ETag: `"${etag}"` });
      }
      return;
    }
    throw new Error(`Unallowlisted API request: ${method} ${path}${url.search}`);
  });
}

async function expectNoHorizontalOverflow(page: Page) {
  expect(await page.evaluate(() => ({
    document: document.documentElement.scrollWidth <= window.innerWidth + 1,
    body: document.body.scrollWidth <= window.innerWidth + 1,
    workbench: (() => {
      const element = document.querySelector<HTMLElement>('[aria-label="Episode 叙事工作台"]');
      return element === null || element.scrollWidth <= element.clientWidth + 1;
    })(),
  }))).toEqual({ document: true, body: true, workbench: true });
}

// Record Web target geometry separately from icon size. A sub-24px rectangle
// needs a spacing/exception review, not an automatic failure or an iOS verdict.
async function measureRouteControls(page: Page) {
  const main = page.locator('[data-story-workspace-region="main"]');
  return main.locator('button:visible, a[href]:visible, [role="button"]:visible, [role="textbox"]:visible')
    .evaluateAll((nodes) => {
      const scroll = new Map<Element, [number, number]>();
      const rect = (element: Element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return { x, y, width, height };
      };
      const controls = nodes.map((node) => {
        for (let parent = node.parentElement; parent; parent = parent.parentElement) {
          if (parent.scrollHeight > parent.clientHeight || parent.scrollWidth > parent.clientWidth) {
            scroll.set(parent, [parent.scrollLeft, parent.scrollTop]);
          }
        }
        return {
          element: node.tagName, className: node.className,
          ariaLabel: node.getAttribute('aria-label'), title: node.getAttribute('title'),
          text: node instanceof HTMLElement ? node.innerText.trim().slice(0, 120) : '',
          disabled: node.matches(':disabled,[aria-disabled="true"]'), initial: rect(node),
        };
      });
      try {
        return controls.map((control, index) => {
          const node = nodes[index];
          node.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'nearest' });
          const box = rect(node);
          const x = box.x + box.width / 2;
          const y = box.y + box.height / 2;
          const hit = (dx: number, dy: number) => node.contains(document.elementFromPoint(x + dx, y + dy));
          // WCAG 2.5.8 spacing check for a 24 CSS px circle at the control centre.
          const overlaps: number[] = [];
          if (box.width < 24 || box.height < 24) {
            nodes.forEach((other, otherIndex) => {
              if (index === otherIndex || controls[otherIndex].disabled) return;
              const r = other.getBoundingClientRect();
              const nearest = Math.hypot(Math.max(r.left - x, x - r.right, 0), Math.max(r.top - y, y - r.bottom, 0));
              const centers = Math.hypot(r.x + r.width / 2 - x, r.y + r.height / 2 - y);
              if (nearest < 12 || ((r.width < 24 || r.height < 24) && centers < 24)) overlaps.push(otherIndex);
            });
          }
          return {
            ...control, box, overlaps, center: hit(0, 0),
            at11px: { left: hit(-11, 0), right: hit(11, 0), up: hit(0, -11), down: hit(0, 11) },
          };
        });
      } finally {
        scroll.forEach(([left, top], node) => node.scrollTo({ left, top, behavior: 'instant' }));
      }
    });
}

// A syntactically valid Story UUID is still invalid as a legacy workflow Run ID.
// Episode review is a Dream alias. Only execution selects the Episode workbench.
const routeAppearances = [
  { width: 1366, height: 864, mode: 'light', system: 'dark' },
  { width: 390, height: 844, mode: 'dark', system: 'light' },
  { width: 320, height: 568, mode: 'system', system: 'light' },
  { width: 390, height: 844, mode: 'system', system: 'dark' },
] as const;

for (const { width, height, mode, system } of routeAppearances) {
  const appearance = `${width}-${mode}-${system}`;
  test.describe(`Episode deep links ${appearance}`, () => {
    test.use({ viewport: { width, height }, colorScheme: system, contextOptions: { reducedMotion: 'reduce' } });

    async function openRoute(page: Page, path: string) {
      const state: BrowserFixtureState = { revisionIndex: 0, artifactReads: 0, assetPublished: true };
      await page.clock.setFixedTime(FROZEN_NOW);
      await installApiFixture(page, state);
      await page.addInitScript((theme) => localStorage.setItem('ink-theme', theme), mode);
      await page.goto(WEB_BASE + path);
      return state;
    }

    async function capture(page: Page, info: TestInfo, route: string) {
      const root = page.locator('html');
      await expect(root).toHaveAttribute('data-theme-mode', mode);
      await expect(root).toHaveCSS('color-scheme', mode === 'system' ? system : mode);
      await page.evaluate(async () => { await document.fonts.ready; });
      await expectNoHorizontalOverflow(page);
      await info.attach(`route-${route}-${appearance}.png`, {
        body: await page.screenshot({ animations: 'disabled', caret: 'hide', scale: 'css' }),
        contentType: 'image/png',
      });
      const controls = await measureRouteControls(page);
      await info.attach(`controls-${route}-${appearance}.json`, {
        body: JSON.stringify({ url: page.url(), width, height, mode, system, controls }),
        contentType: 'application/json',
      });
      expect(controls.length).toBeGreaterThan(0);
    }

    const run = `/story-workspace/runs/${RUN_ID}`;
    const review = `/story-workspace/episodes/${EPISODE_ID}/review?run=${RUN_ID}`;
    for (const link of [
      {
        route: 'dream-legacy',
        from: `${run}?episode=${EPISODE_ID}`,
        to: `/story-workspace/dream?episode=${EPISODE_ID}&run=${RUN_ID}`,
      },
      { route: 'episode-review', from: review, to: review },
    ]) {
      test(`${link.route} loads the requested manuscript and its storyboard`, async ({ page }, info) => {
        const state = await openRoute(page, link.from);
        await expect(page).toHaveURL(WEB_BASE + link.to);
        await expect(page.getByRole('heading', { name: '创作工作空间' })).toBeVisible();
        await expect(page.getByRole('button', { name: '查看短剧创作阶段指引' })).toBeEnabled();
        await expect(page.getByRole('button').filter({ hasText: '林夏' })).toBeVisible();
        const modules = page.getByRole('navigation', { name: 'Dream 文件模块' });
        const storyboards = modules.getByRole('button', { name: /分镜/ });
        const agent = page.getByRole('button', { name: '打开 Dream Agent 消息', exact: true });
        const conversation = page.getByRole('region', { name: 'Dream Agent 完整消息' });
        const latest = conversation.getByText('人物与场景已经写入 canonical workspace。', { exact: true });
        const close = conversation.getByRole('button', { name: '← 返回 Dream 内容' });
        const episode = page.getByRole('button').filter({ hasText: 'EP01: 雨夜重逢' });
        await expect(agent).toHaveAttribute('aria-expanded', 'true');
        await expect(agent.locator('.story-workspace-dream__activity-mark')).toBeVisible();
        await expect(latest).toBeVisible();
        await expect(storyboards).toBeEnabled();
        expect(state.dreamFileReads).toBeGreaterThan(0);
        await capture(page, info, link.route);
        const label = (await agent.innerText()).trim().replace(/\s+/g, ' ');
        if (width < 768) {
          expect.soft(label).toBe('Dream Agent');
          const heading = page.getByRole('heading', { name: '创作工作空间', exact: true });
          const triggerBox = await agent.boundingBox();
          const headingBox = await heading.boundingBox();
          expect(triggerBox!.y).toBeLessThan(headingBox!.y);
          expect(triggerBox!.x + triggerBox!.width).toBeLessThanOrEqual(width);
        } else expect.soft(label).toContain('打开同一 Agent 会话');
        await modules.evaluate((nav) => nav.scrollIntoView({ behavior: 'instant', block: 'center' }));
        await expect(modules.getByRole('button')).toHaveCount(3);
        const boxes = await modules.getByRole('button').evaluateAll((buttons) => buttons.map((button) => {
          const { left, right, top, bottom } = button.getBoundingClientRect();
          const y = (top + bottom) / 2;
          return {
            left, right, overflow: button.scrollWidth - button.clientWidth,
            edgesHit: [left + 1, right - 1].every((x) => button.contains(document.elementFromPoint(x, y))),
          };
        }));
        for (const [index, box] of boxes.entries()) {
          expect.soft(box.left).toBeGreaterThanOrEqual(boxes[index - 1]?.right ?? 0);
          expect.soft(box.right).toBeLessThanOrEqual(width);
          expect.soft(box.overflow).toBeLessThanOrEqual(1);
          expect.soft(box.edgesHit).toBe(true);
        }
        await storyboards.click();
        await expect(storyboards).toHaveAttribute('aria-current', 'page');
        await expect(episode).toBeVisible();
        await expect(agent).toHaveAttribute('aria-expanded', 'false');
        await agent.click();
        await expect(agent).toHaveAttribute('aria-expanded', 'true');
        await expect(close).toBeFocused();
        await expect(latest).toBeVisible();
        await close.press('Enter');
        await expect(conversation).toBeHidden();
        await expect(agent).toHaveAttribute('aria-expanded', 'false');
        await expect(agent).toBeFocused();
        await expect(storyboards).toHaveAttribute('aria-current', 'page');
        await expect(episode).toHaveAttribute('aria-current', 'true');
        await expect(page).toHaveURL(WEB_BASE + link.to);
        await expectNoHorizontalOverflow(page);
        expect(state.chatPostCount ?? 0).toBe(0);
      });
    }

    test('run-execution opens EP01 and returns from EP02 without retaining EP01 contents', async ({ page }, info) => {
      const execution = `${run}/execution`;
      const first = `${execution}?episode=${EPISODE_ID}`;
      const state = await openRoute(page, first);
      await expect(page).toHaveURL(WEB_BASE + first);
      await expect(page.getByRole('heading', { name: '雨夜归途', exact: true })).toBeVisible();
      const workbench = page.getByRole('region', { name: 'Episode 产物工作台' });
      await expect(workbench.getByRole('heading', { name: 'EP01', exact: true }).first()).toBeVisible();
      await expect(workbench.getByRole('heading', { name: '雨夜重逢' }).first()).toBeVisible();
      const back = workbench.getByRole('button', { name: '← 返回 Episode 索引' });
      await expect(back).toBeEnabled();
      const firstEntry = workbench.getByRole('button', { name: /^EP01，/ });
      const secondEntry = workbench.getByRole('button', { name: /^EP02，/ });
      await capture(page, info, 'run-execution');
      await back.click();
      await expect(page).toHaveURL(WEB_BASE + execution);
      await expect(firstEntry).toBeFocused();
      await expect(firstEntry).toContainText('6 项产物可查看');
      await expect(secondEntry).toContainText('尚无可查看产物');
      await secondEntry.click();
      await expect(page).toHaveURL(`${WEB_BASE}${execution}?episode=${EP02_ID}`);
      await expect(workbench.getByRole('heading', { name: 'EP02', exact: true })).toBeVisible();
      await expect(workbench.getByRole('status').filter({ hasText: '故事线尚未生成' })).toBeVisible();
      await expect(workbench.getByText('雨夜重逢', { exact: true })).toHaveCount(0);
      await expectNoHorizontalOverflow(page);
      await back.click();
      await expect(page).toHaveURL(WEB_BASE + execution);
      await expect(secondEntry).toBeFocused();
      expect(state.artifactReads).toBeGreaterThanOrEqual(2);
      expect(state.chatPostCount ?? 0).toBe(0);
    });

    test('invalid legacy UUID falls back to Chat without opening a workflow', async ({ page }, info) => {
      const state = await openRoute(page, `/story-workspace/runs/${STORY_INDEX_ID}`);
      await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/chat`);
      const chat = page.getByTestId('retained-chat-route');
      await expect(chat.getByRole('textbox', { name: '聊天输入' })).toBeVisible();
      await expect(page.getByRole('heading', { name: '创作工作空间' })).toHaveCount(0);
      await capture(page, info, 'invalid-legacy');
      expect(state.dreamFileReads ?? 0).toBe(0);
      expect(state.artifactReads).toBe(0);
      expect(state.chatPostCount ?? 0).toBe(0);
    });
  });
}

async function expectDreamAgentConversationLayout(page: Page) {
  const dialog = page.getByRole('dialog', { name: 'Dream Agent' });
  await dialog.locator('[data-chat-scroll-region="messages"]')
    .waitFor({ state: 'visible' });
  const metrics = await dialog.evaluate((dialog) => {
    const header = dialog.querySelector<HTMLElement>('.story-workspace-dream-agent-dialog__header');
    const thread = dialog.querySelector<HTMLElement>('.story-workspace-dream-agent-dialog__thread-chat');
    const messageScroller = dialog.querySelector<HTMLElement>('[data-chat-scroll-region="messages"]');
    if (header === null || thread === null) throw new Error('Dream Agent dialog regions are missing.');
    const dialogRect = dialog.getBoundingClientRect();
    const headerRect = header.getBoundingClientRect();
    const threadRect = thread.getBoundingClientRect();
    return {
      gridRowCount: getComputedStyle(dialog).gridTemplateRows.split(/\s+/).filter(Boolean).length,
      threadTopGap: Math.abs(threadRect.top - headerRect.bottom),
      threadBottomGap: Math.abs(dialogRect.bottom - threadRect.bottom),
      dialogHorizontalOverflow: dialog.scrollWidth - dialog.clientWidth,
      messageHorizontalOverflow: messageScroller === null
        ? null
        : messageScroller.scrollWidth - messageScroller.clientWidth,
      messageOverscrollY: messageScroller === null
        ? null
        : getComputedStyle(messageScroller).overscrollBehaviorY,
      viewportBounds: {
        top: dialogRect.top,
        right: window.innerWidth - dialogRect.right,
        bottom: window.innerHeight - dialogRect.bottom,
        left: dialogRect.left,
      },
    };
  });
  expect(metrics.gridRowCount).toBe(2);
  expect(metrics.threadTopGap).toBeLessThanOrEqual(1);
  expect(metrics.threadBottomGap).toBeLessThanOrEqual(2);
  expect(metrics.dialogHorizontalOverflow).toBeLessThanOrEqual(1);
  expect(metrics.messageHorizontalOverflow).not.toBeNull();
  expect(metrics.messageHorizontalOverflow!).toBeLessThanOrEqual(1);
  expect(metrics.messageOverscrollY).toBe('contain');
  expect(metrics.viewportBounds.top).toBeGreaterThanOrEqual(0);
  expect(metrics.viewportBounds.right).toBeGreaterThanOrEqual(0);
  expect(metrics.viewportBounds.bottom).toBeGreaterThanOrEqual(0);
  expect(metrics.viewportBounds.left).toBeGreaterThanOrEqual(0);
}

async function selectShotWithKeyboard(page: Page) {
  const expectFocusedText = (value: string) => expect.poll(
    () => page.evaluate(() => document.activeElement?.textContent ?? ''),
  ).toContain(value);
  const episode = page.getByRole('treeitem', { name: '雨夜重逢', exact: true });
  await episode.focus();
  await page.keyboard.press('ArrowRight');
  await expect(episode).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('ArrowRight');
  const beat = page.getByRole('treeitem', { name: 'SC-01 失去控制', exact: true });
  await expectFocusedText('SC-01 失去控制');
  await page.keyboard.press('ArrowRight');
  await expect(beat).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('ArrowRight');
  const scene = page.getByRole('treeitem', { name: 'S01 车站外', exact: true });
  await expectFocusedText('S01 车站外');
  await page.keyboard.press('ArrowRight');
  await expect(scene).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('ArrowRight');
  const shot = page.getByRole('treeitem', { name: 'S01-E01-C01-SH001', exact: true });
  await expectFocusedText('S01-E01-C01-SH001');
  await expect(page.getByRole('article', { name: 'Shot Detail' })).toBeVisible();
  return shot;
}

// The same Thread/session is reattached. Only its mocked runtime and composer change.
// Project, Episode and canonical files stay fixed. Run-private .dream publication,
// after-turn Hook and PostgreSQL writes are outside this browser test.
for (const scenario of ['panel', 'dialog', 'late launch', 'remote'] as const) {
  test(`Dream Agent controls respect the running Thread and input ownership in ${scenario}`, async ({ page }) => {
    const dialog = scenario === 'dialog';
    const remote = scenario === 'remote';
    const lateLaunch = scenario === 'late launch';
    const thread = '/api/claude-agent/threads/thread-u12-browser';
    const state: BrowserFixtureState = { revisionIndex: 0, artifactReads: 0, assetPublished: true };
    const errors: string[] = [];
    const writes: string[] = [];
    let running = !remote && !lateLaunch;
    let blocked = true;
    let streams = 0;
    let blockedReads = 0;
    let runningChecks = 0;
    const stopReceipt = Promise.withResolvers<void>();
    const streamEnd = Promise.withResolvers<void>();
    const idleInputs = Promise.withResolvers<void>();
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('requestfailed', request => {
      const url = new URL(request.url());
      if (url.origin !== WEB_BASE || (url.pathname === thread + '/stream'
        && request.failure()?.errorText === 'net::ERR_ABORTED')) return;
      errors.push(`${request.failure()?.errorText} ${url.pathname}`);
    });
    page.on('request', request => {
      const path = new URL(request.url()).pathname;
      if (path.startsWith('/api/claude-agent') && request.method() !== 'GET') writes.push(path);
    });
    await page.setViewportSize(dialog ? { width: 390, height: 844 } : { width: 1440, height: 900 });
    await page.clock.setFixedTime(FROZEN_NOW);
    await installApiFixture(page, state);
    await page.route('**://unpkg.com/react-grab/dist/index.global.js', route =>
      route.fulfill({ contentType: 'application/javascript', body: '' }));
    await page.addInitScript(theme => localStorage.setItem('ink-theme', theme), dialog ? 'dark' : 'light');
    await page.route(WEB_BASE + thread + '/**', async route => {
      const request = route.request();
      const url = new URL(request.url());
      await expectWebSession(request);
      if (url.pathname === thread + '/inputs' && request.method() === 'GET') {
        expect(url.searchParams.get('chat_client_id')).toBeTruthy();
        if (blocked) blockedReads++;
        if (blocked && lateLaunch) running = true;
        if (!blocked && !remote) await idleInputs.promise;
        return json(route, { local_owner: false, remote_running: blocked, entries: [] });
      }
      if (url.pathname === thread + '/status' && running) {
        runningChecks++;
        // A malformed first recheck cannot authorize Stop or release the draft.
        if (lateLaunch && runningChecks === 1) return json(route, {});
        return json(route, { running, lifecycle: 'running', turn_count: 1,
          pending_tool_call_ids: [], tool_confirmation_observation: 'known' });
      }
      if (url.pathname === thread + '/stream') {
        streams++;
        await streamEnd.promise;
        return route.fulfill({ contentType: 'text/event-stream', body: 'data: {"type":"finish","finishReason":"stop"}\n\n' });
      }
      if (url.pathname === thread + '/stop' && request.method() === 'POST') {
        await stopReceipt.promise;
        running = blocked = false;
        return json(route, { ok: true, thread_id: 'thread-u12-browser', stop_requested: true,
          running: false, lifecycle: 'idle' });
      }
      return route.fallback();
    });
    try {
      const path = dialog ? `/story-workspace/runs/${RUN_ID}/execution` : `/story-workspace/dream?run=${RUN_ID}`;
      await page.goto(WEB_BASE + path);
      await expect(page).toHaveURL(WEB_BASE + path);
      if (dialog) await page.getByRole('button', { name: '打开 Dream Agent 消息预览' }).click();
      const host = page.locator(dialog ? '#story-workspace-dream-agent-dialog' : '#story-workspace-dream-agent-panel');
      const editor = host.getByRole('textbox', { name: '聊天输入' });
      const busy = host.getByText('此对话正在其他端处理，输入已保留，请稍后继续。');
      const stop = host.getByRole('button', { name: '停止生成' });
      const send = host.getByRole('button', { name: '发送消息' });
      const draft = '保留这段草稿，稍后再发。';
      await expect(editor).toBeEditable();
      // The next poll proves the first blocked snapshot reached the reader.
      await expect.poll(() => blockedReads).toBeGreaterThan(1);
      if (remote) {
        await expect(busy).toBeVisible();
        await expect(stop).toHaveCount(0);
        await editor.fill(draft);
        await expect(send).toBeDisabled();
        blocked = false;
      } else {
        await expect(busy).toHaveCount(0);
        await expect(stop).toBeEnabled();
        await expect(stop).toBeInViewport();
        await editor.fill(draft);
        await editor.press('Enter');
        await expect(editor).toHaveText(draft);
        await expect(send).toHaveCount(0);
        if (lateLaunch) {
          running = blocked = false;
          streamEnd.resolve();
        } else {
          await stop.click();
          await expect(host.getByRole('button', { name: '正在停止' })).toBeDisabled();
          stopReceipt.resolve();
        }
        // A delayed queue read after idle must not relabel the ended turn.
        await expect(send).toBeDisabled();
        await expect(busy).toHaveCount(0);
        idleInputs.resolve();
      }
      await expect(send).toBeEnabled();
      await expect(editor).toHaveText(draft);
      await expect(busy).toHaveCount(0);
      await expect(stop).toHaveCount(0);
      expect(writes).toEqual(remote || lateLaunch ? [] : [thread + '/stop']);
      expect(streams).toBe(remote ? 0 : 1);
      if (lateLaunch) expect(runningChecks).toBe(2);
      await expectNoHorizontalOverflow(page);
      expect(errors).toEqual([]);
    } finally {
      stopReceipt.resolve();
      streamEnd.resolve();
      idleInputs.resolve();
    }
  });
}

test('Dream dialog recovers a failed model connection without replaying the message', async ({ page }) => {
  const state: BrowserFixtureState = { revisionIndex: 0, artifactReads: 0 };
  const thread = 'thread-u12-browser';
  const message = '请同步刚写入的人物与场景。';
  const ids: string[] = [];
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', event => { if (event.type() === 'error') errors.push(event.text()); });
  page.on('requestfailed', request => {
    if (request.url().startsWith(WEB_BASE) && request.failure()?.errorText !== 'net::ERR_ABORTED') {
      errors.push(new URL(request.url()).pathname);
    }
  });
  await installApiFixture(page, state);
  await page.route('**://unpkg.com/react-grab/dist/index.global.js', route =>
    route.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.route(url => url.pathname === '/api/claude-agent/threads/' + thread + '/inputs', route => json(route, {
    local_owner: false, remote_running: false,
    entries: ids.length ? [{
      message_id: ids[0], thread_id: thread, status: 'failed', queue_sequence: '1', revision: 4,
      dispatch_turn_id: 'failed-turn', created_at: '2026-08-06T01:04:59Z', text: message,
    }] : [],
  }));
  await page.route(WEB_BASE + '/api/claude-agent', async route => {
    const input = route.request().postDataJSON();
    expect(input.id).toBe(thread);
    expect(input.resume).toBe(true);
    ids.push(input.message.id);
    if (ids.length > 1) {
      state.retryId = input.message.id;
      return route.fallback();
    }
    state.failedInput = {id: input.message.id, text: message};
    await route.fulfill({
      status: 200, contentType: 'text/event-stream; charset=utf-8',
      body: [
        'data: {"type":"data-continuation","state":"preparing"}',
        'data: {"type":"data-continuation","state":"ready"}',
        'data: {"type":"message-metadata","sessionId":"session-u12-assets","turnId":"failed-turn"}',
        'data: {"type":"error","errorCode":"GATEWAY_PROVIDER_UNREACHABLE","errorText":"The model service could not be reached.","retryable":false}',
        'data: {"type":"finish","finishReason":"error"}',
        '',
      ].join('\n\n'),
    });
  });
  await page.goto(WEB_BASE + '/story-workspace/runs/' + RUN_ID + '/execution');
  await page.getByRole('button', { name: '打开 Dream Agent 消息预览' }).click();
  const dialog = page.getByRole('dialog', { name: 'Dream Agent' });
  const editor = dialog.getByRole('textbox', { name: '聊天输入' });
  const send = dialog.getByRole('button', { name: '发送消息' });
  await editor.fill(message);
  await send.click();
  const error = dialog.locator('[data-chat-turn-error]');
  await expect(error).toContainText('暂时无法连接模型服务');
  await expect(error).toContainText('可以修改后重新发送');
  await expect(error.getByRole('button')).toHaveCount(0);
  await expect(editor).toHaveText(message);
  await expect(send).toBeEnabled();
  expect(ids).toHaveLength(1);
  await send.click();
  await expect(dialog.getByText('人物与场景已经写入 canonical workspace。', { exact: true })).toBeVisible();
  await expect(error).toHaveCount(0);
  expect(ids).toHaveLength(2);
  expect(ids[1]).not.toBe(ids[0]);
  expect(errors).toEqual([]);
});

test('settled Dream Chat turn refreshes newly projected character and scene assets', async ({
  page,
}) => {
  const diagnostics: string[] = [];
  const state: BrowserFixtureState = {
    revisionIndex: 0,
    artifactReads: 0,
    assetPublished: false,
    dreamFileReads: 0,
    chatPostCount: 0,
  };
  page.on('console', (message) => {
    if (message.type() === 'error') diagnostics.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => diagnostics.push(`pageerror: ${error.message}`));
  page.on('requestfailed', (request) => {
    const url = request.url();
    if (request.failure()?.errorText === 'net::ERR_ABORTED') return;
    if (!url.includes('fonts.googleapis.com') && !url.includes('fonts.gstatic.com')
      && !url.includes('react-grab.com')) {
      diagnostics.push(`requestfailed: ${request.failure()?.errorText ?? 'failed'} ${url}`);
    }
  });

  await page.clock.setFixedTime(FROZEN_NOW);
  await installApiFixture(page, state);

  await page.goto(`${WEB_BASE}/story-workspace/runs/${RUN_ID}/execution`);
  const draft = page.getByRole('region', { name: 'Dream 初稿工作台' });
  await draft.getByRole('tab', { name: 'Assets 人物与场景' }).click();
  await expect(draft.getByRole('heading', { name: '故事资产' })).toBeVisible();
  await expect(draft.getByText('林夏', { exact: true })).toHaveCount(0);
  await expect(draft.getByText('深夜站台', { exact: true })).toHaveCount(0);
  const readsBeforeTurn = state.dreamFileReads ?? 0;

  await page.getByRole('button', { name: '打开 Dream Agent 消息预览' }).click();
  const dialog = page.getByRole('dialog', { name: 'Dream Agent' });
  await dialog.getByRole('textbox', { name: '聊天输入' })
    .fill('请同步刚写入的人物与场景。');
  await dialog.getByRole('button', { name: '发送消息' }).click();
  await expect.poll(() => state.chatPostCount).toBe(1);
  await expect.poll(() => state.dreamFileReads ?? 0).toBeGreaterThan(readsBeforeTurn);
  await expect(dialog.getByText('人物与场景已经写入 canonical workspace。', { exact: true }))
    .toBeVisible();
  await dialog.getByRole('button', { name: '收起 Dream Agent' }).click();

  await expect(draft.getByText('林夏', { exact: true })).toBeVisible();
  await expect(draft.getByText('深夜站台', { exact: true })).toBeVisible();
  await expect(draft.getByText('人物 · r1', { exact: true })).toBeVisible();
  await expect(draft.getByText('场景 · r1', { exact: true })).toBeVisible();
  expect(state.chatPostCount).toBe(1);
  expect(diagnostics).toEqual([]);
});

test('keeps an empty Episode index read-only while automatic publication and binding finish', async ({
  page,
}) => {
  const diagnostics: string[] = [];
  const recoveryRequests: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') diagnostics.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => diagnostics.push(`pageerror: ${error.message}`));
  page.on('requestfailed', (request) => {
    const url = request.url();
    if (request.failure()?.errorText === 'net::ERR_ABORTED') return;
    if (!url.includes('fonts.googleapis.com') && !url.includes('fonts.gstatic.com')
      && !url.includes('react-grab.com')) {
      diagnostics.push(`requestfailed: ${request.failure()?.errorText ?? 'failed'} ${url}`);
    }
  });
  page.on('request', (request) => {
    if (
      request.method() === 'POST'
      && new URL(request.url()).pathname.endsWith('/episode-binding/recover')
    ) recoveryRequests.push(request.url());
  });

  const state: BrowserFixtureState = {
    revisionIndex: 0,
    artifactReads: 0,
    bindingAvailability: 'unbound',
  };
  await page.clock.setFixedTime(FROZEN_NOW);
  await installApiFixture(page, state);

  await page.goto(`${WEB_BASE}/story-workspace/runs/${RUN_ID}/execution`);
  await expect(page.getByRole('region', { name: 'Dream 初稿工作台' })).toBeVisible();
  await page.getByRole('button', { name: '打开 Dream Agent 消息预览' }).click();
  let agentDialog = page.getByRole('dialog', { name: 'Dream Agent' });
  await agentDialog.getByRole('button', { name: '同步', exact: true }).click();
  await agentDialog.getByRole('button', { name: '收起 Dream Agent' }).click();
  await expect(page.getByRole('heading', { name: 'Episodes' })).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: '尚无 Episode' })).toBeVisible();
  await expect(page.getByRole('button', { name: '构建第一集产物关联' })).toHaveCount(0);
  expect(state.artifactReads).toBe(0);

  await page.getByRole('button', { name: '打开 Dream Agent 消息预览' }).click();
  agentDialog = page.getByRole('dialog', { name: 'Dream Agent' });
  await expect(agentDialog).toBeVisible();
  await expect(agentDialog.getByRole('group', { name: 'Episode 工作流操作' })).toHaveCount(0);
  await expect(agentDialog.getByText('构建第一集产物关联', { exact: true })).toHaveCount(0);
  expect(recoveryRequests).toEqual([]);
  expect(diagnostics).toEqual([]);
});

test('Dream run title opens the static creation guide without adding an index item', async ({ page }) => {
  const diagnostics: string[] = [];
  const state: BrowserFixtureState = {
    revisionIndex: 0,
    artifactReads: 0,
  };
  page.on('console', (message) => {
    if (message.type() === 'error') diagnostics.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => diagnostics.push(`pageerror: ${error.message}`));
  page.on('requestfailed', (request) => {
    const url = request.url();
    if (request.failure()?.errorText === 'net::ERR_ABORTED') return;
    if (!url.includes('fonts.googleapis.com') && !url.includes('fonts.gstatic.com')
      && !url.includes('react-grab.com')) {
      diagnostics.push(`requestfailed: ${request.failure()?.errorText ?? 'failed'} ${url}`);
    }
  });

  await page.clock.setFixedTime(FROZEN_NOW);
  await installApiFixture(page, state);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${WEB_BASE}/story-workspace/dream?run=${RUN_ID}`);

  const title = page.getByRole('heading', { name: '创作工作空间' });
  const guideTrigger = page.getByRole('button', { name: '查看短剧创作阶段指引' });
  await expect(title).toBeVisible();
  await expect(guideTrigger).toBeVisible();
  const titleBox = await title.boundingBox();
  const triggerBox = await guideTrigger.boundingBox();
  expect(titleBox).not.toBeNull();
  expect(triggerBox).not.toBeNull();
  expect(triggerBox!.y).toBeGreaterThanOrEqual(titleBox!.y + titleBox!.height);

  mkdirSync(EVIDENCE_DIR, { recursive: true });
  await page.screenshot({
    path: resolve(EVIDENCE_DIR, 'dream-creation-guide-entry-desktop-1440x1000.png'),
  });

  await guideTrigger.click();
  await expect(page).toHaveURL(
    new RegExp('/story-workspace/creation-guide$'),
  );
  await expect(page.getByRole('article', { name: '短剧创作流程' })).toBeVisible();
  await expect(page.getByRole('button').filter({ hasText: 'EP01: 雨夜重逢' })).toHaveCount(0);
  await page.getByRole('button', { name: '← 返回上一页' }).click();
  await expect(page).toHaveURL(
    new RegExp(`/story-workspace/dream\\?run=${RUN_ID}$`),
  );
  await expect(page.getByRole('heading', { name: '创作工作空间' })).toBeVisible();
  await expect(page.getByRole('button', { name: '查看短剧创作阶段指引' })).toBeVisible();
  expect(diagnostics).toEqual([]);
});

// Only the active reader and a page-local clipboard change. Project, Episode, assets
// and Thread stay read-only. No Run publication, Hook or database writes.
async function openCopyFixture(page: Page, state: BrowserFixtureState) {
  const diagnostics: string[] = [];
  page.on('pageerror', (error) => diagnostics.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') diagnostics.push(message.text());
  });
  page.on('requestfailed', (request) => {
    if (request.failure()?.errorText !== 'net::ERR_ABORTED') diagnostics.push(request.url());
  });
  await installApiFixture(page, state);
  await page.route('**://unpkg.com/react-grab/dist/index.global.js', route =>
    route.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.addInitScript(() => {
    let text = '';
    let rejectNext = true;
    Object.defineProperty(navigator, 'clipboard', { value: {
      async writeText(value: string) {
        if (rejectNext) {
          rejectNext = false;
          throw new DOMException('Denied', 'NotAllowedError');
        }
        text = value;
      },
      async readText() { return text; },
    } });
  });
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  const url = `${WEB_BASE}/story-workspace/runs/${RUN_ID}/execution`;
  await page.goto(url);
  await expect(page).toHaveURL(url);
  return { clipboard, diagnostics };
}

test('copies only the open story asset as Markdown when moving between characters and scenes', async ({ page }, info) => {
  const state = {
    revisionIndex: 0, artifactReads: 0, assetPublished: true, chatPostCount: 0,
    characterContent: [
      '---', '外形:', '  衣着: 灰色风衣', '随身物品: [钥匙, 钢笔]', '---',
      '# 林夏', '', '## 人物动机', '', '寻找**失联的搭档**。', '', '- 留在候车室',
    ].join('\n'),
  } satisfies BrowserFixtureState;
  const { clipboard, diagnostics } = await openCopyFixture(page, state);
  const draft = page.getByRole('region', { name: 'Dream 初稿工作台' });
  await draft.getByRole('tab', { name: 'Assets 人物与场景' }).click();
  await draft.getByRole('button').filter({ hasText: '林夏' }).click();
  const character = draft.getByRole('button', { name: '复制人物 林夏 为 Markdown' });
  await expect(draft.getByLabel('资产元数据')).toContainText('灰色风衣');
  await expect(character).toBeInViewport();
  await page.screenshot({ path: info.outputPath('asset-desktop.png') });
  await character.click();
  await expect(draft.getByRole('alert')).toHaveText('复制失败，请重试。');
  expect(await clipboard()).toBe('');
  await character.press('Enter');
  await expect(draft.getByRole('status')).toHaveText('已复制');
  await expect(draft.getByRole('alert')).toHaveCount(0);
  const markdown = await clipboard();
  expect(markdown).toBe([
    '# 林夏', '人物 · r1', '关联：station-platform', '## 完整资产资料',
    '- 外形 / 衣着：灰色风衣\n- 随身物品：钥匙、钢笔',
    '## 人物动机', '寻找**失联的搭档**。', '- 留在候车室',
  ].join('\n\n'));
  await draft.getByRole('button', { name: '下一条' }).click();
  await expect(draft.getByRole('status')).toHaveCount(0);
  await expect(character).toHaveCount(0);
  await page.setViewportSize({ width: 320, height: 800 });
  const scene = draft.getByRole('button', { name: '复制场景 深夜站台 为 Markdown' });
  await expect(scene.locator('svg')).toBeInViewport({ ratio: 1 });
  await expectNoHorizontalOverflow(page);
  await page.screenshot({ path: info.outputPath('asset-narrow.png') });
  await scene.click();
  expect(await clipboard()).toBe('# 深夜站台\n\n场景 · r1\n\n关联：lead\n\n## 主要信息\n\n雨幕覆盖的末班车站台。');
  await draft.getByRole('button', { name: '上一条' }).click();
  await character.click();
  expect(await clipboard()).toBe(markdown);
  expect(state.chatPostCount).toBe(0);
  expect(diagnostics).toEqual([]);
});

test('copies each storyboard shot as Markdown without switching the selected shot', async ({ page }, info) => {
  const episode = episodeSurface(0);
  const first = episode.narrative.shots[0];
  const second = {
    ...first, id: '7'.repeat(32), shotId: 'shot-002',
    visual: '列车驶入 *二号* 站台。\n1. 车灯亮起。', characters: [], dialogue: [],
  };
  episode.narrative.shots.push(second);
  episode.narrative.associations.sceneShotCoverage = coverage(2, 2);
  const { clipboard, diagnostics } = await openCopyFixture(page, { revisionIndex: 0, artifactReads: 0, episode });
  await page.getByRole('button').filter({ hasText: 'EP01: 雨夜重逢' }).click();
  const nav = page.getByRole('navigation', { name: '分镜镜头导航' });
  const details = page.getByRole('article', { name: '分镜 YAML 属性' });
  const select = (id: string) => nav.getByRole('button', { name: id, exact: true });
  const copy = (id: string) => nav.getByRole('button', { name: `复制分镜 ${id} 为 Markdown` });
  await expect(nav.getByRole('listitem')).toHaveCount(2);
  await expect(select(first.shotId)).toHaveAttribute('aria-current', 'true');
  await copy(first.shotId).click();
  await expect(nav.getByRole('alert')).toHaveText('复制失败，请重试。');
  expect(await clipboard()).toBe('');
  await copy(first.shotId).press('Enter');
  await expect(nav.getByRole('alert')).toHaveCount(0);
  await expect(nav.getByRole('status')).toHaveText('已复制');
  const markdown = await clipboard();
  for (const value of [
    `# 详细分镜 · ${first.shotId}`, '## 镜头意图\n\n雨夜车站。', '## 镜头参数',
    '景别：medium', '角度：eye', '高度：eye-level', '运动：static', '镜头：50mm',
    '时长：3 秒', '入场转场：fade', '出场转场：cut', '## 角色\n\n- **林默** · 停步 · 克制',
    '## 对白\n\n1. **林默**：你来了。 · spoken', `来源：storyboard.yaml · Revision：${CONTENT_REVISION}`,
    'script_scene_ref → S01', 'narrative_beat_ref → SC-01',
  ]) expect(markdown).toContain(value);
  for (const hidden of [second.shotId, SHOT_VIEW_ID, SCENE_ID, BEAT_ID, 'script@v1', 'mc-01']) {
    expect(markdown).not.toContain(hidden);
  }
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(nav.getByRole('status')).toHaveCount(0);
    await copy(second.shotId).evaluate(button =>
      button.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }));
    await expect(copy(second.shotId).locator('svg')).toBeInViewport({ ratio: 1 });
    const row = nav.getByRole('listitem').last();
    const [selector, icon] = await row.getByRole('button').evaluateAll(buttons =>
      buttons.map(button => button.getBoundingClientRect().toJSON()));
    expect(selector.right).toBeLessThanOrEqual(icon.left);
    expect(selector.top).toBe(icon.top);
    await page.screenshot({ path: info.outputPath(`storyboard-${width}.png`) });
    await copy(second.shotId).click();
    const copied = await clipboard();
    expect(copied).toContain('# 详细分镜 · shot-002');
    expect(copied).toContain('列车驶入 \\*二号\\* 站台。  \n1\\. 车灯亮起。');
    expect(copied).toContain('## 角色\n\n尚未生成\n\n## 对白\n\n尚未生成');
    expect(copied).not.toContain(first.shotId);
    await expect(select(first.shotId)).toHaveAttribute('aria-current', 'true');
    await expect(details).toContainText(first.visual);
    await expectNoHorizontalOverflow(page);
  }
  await select(second.shotId).click();
  await expect(details).toContainText(second.shotId);
  await copy(first.shotId).click();
  expect(await clipboard()).toBe(markdown);
  await expect(select(second.shotId)).toHaveAttribute('aria-current', 'true');
  expect(diagnostics).toEqual([]);
});

test('mocked REST facts recover responsively and preserve the selected shot across revisions', async ({
  context,
  page,
}) => {
  test.setTimeout(60_000);
  mkdirSync(EVIDENCE_DIR, { recursive: true });
  await context.tracing.start({ screenshots: true, snapshots: true, sources: true });
  const diagnostics: string[] = [];
  const state: BrowserFixtureState = {
    revisionIndex: 0,
    artifactReads: 0,
  };
  page.on('console', (message) => {
    if (message.type() === 'error') diagnostics.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => diagnostics.push(`pageerror: ${error.message}`));
  page.on('requestfailed', (request) => {
    const url = request.url();
    if (request.failure()?.errorText === 'net::ERR_ABORTED') return;
    if (!url.includes('fonts.googleapis.com') && !url.includes('fonts.gstatic.com')
      && !url.includes('react-grab.com')) {
      diagnostics.push(`requestfailed: ${request.failure()?.errorText ?? 'failed'} ${url}`);
    }
  });

  try {
    expect(() => storyWorkspaceParseEpisodeArtifactSurface(episodeSurface(0))).not.toThrow();
    await page.clock.setFixedTime(FROZEN_NOW);
    await installApiFixture(page, state);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(`${WEB_BASE}/story-workspace/runs/${RUN_ID}/execution`);
    await expect(page).toHaveURL(new RegExp(`/story-workspace/runs/${RUN_ID}/execution$`));
    expect(await page.evaluate(() => ({
      now: new Date().toISOString(),
      timezoneId: Intl.DateTimeFormat().resolvedOptions().timeZone,
    }))).toEqual({ now: FROZEN_NOW, timezoneId: 'Asia/Shanghai' });
    await expect(page.getByRole('heading', { name: '雨夜归途' }).first()).toBeVisible();
    const executionRoot = page.locator('.story-workspace-collaboration');
    const dreamDraft = page.getByRole('region', { name: 'Dream 初稿工作台' });
    const artifactWorkbench = page.getByRole('region', { name: 'Episode 产物工作台' });
    const openAgent = page.getByRole('button', { name: '打开 Dream Agent 消息预览' });
    const artifactReader = page.getByRole('region', { name: 'EP01 文件阅读器' });
    const creationGuideEntry = dreamDraft.getByRole('button', {
      name: '查看短剧创作阶段指引',
    });
    const draftEpisodeEntry = dreamDraft.getByRole('button')
      .filter({ hasText: 'EP01: 雨夜重逢' });
    await expect(dreamDraft).toBeVisible();
    await expect(artifactWorkbench).toHaveCount(0);
    await expect(artifactReader).toHaveCount(0);
    await expect(creationGuideEntry).toBeVisible();
    expect(await creationGuideEntry.evaluate((guide, episode) => (
      guide.compareDocumentPosition(episode) & Node.DOCUMENT_POSITION_FOLLOWING
    ) !== 0, await draftEpisodeEntry.elementHandle())).toBe(true);
    await creationGuideEntry.click();
    const creationGuide = page.getByRole('article', { name: '短剧创作流程' });
    await expect(creationGuide).toBeVisible();
    await expect(creationGuide.locator(
      '.story-workspace-creation-guide__stages > .story-workspace-creation-guide__stage',
    )).toHaveCount(3);
    await expect(creationGuide.getByRole('heading', { name: '建立项目与共享资产' }))
      .toBeVisible();
    await expect(creationGuide.getByRole('heading', { name: '逐集创作与审查' })).toBeVisible();
    await expect(creationGuide.getByRole('heading', { name: '渲染、后期与宣发' })).toBeVisible();
    await expect(creationGuide.getByText('Creation guide · Three stages')).toHaveCount(0);
    await expect(creationGuide.getByText('从共享资产到逐集成片')).toHaveCount(0);
    await expect(creationGuide.getByText('跨集复用', { exact: true })).toBeVisible();
    await expect(creationGuide.getByText('每个 EP 重复', { exact: true })).toBeVisible();
    await expect(creationGuide.getByText('尚未实现', { exact: true })).toBeVisible();
    for (const command of [
      '/drama-init',
      '/drama-plan',
      '/drama-asset',
      '/drama-script (EP01)',
      '/drama-storyboard (EP01)',
      '/drama-prompt (EP01)',
      '/script-reviewer',
      '/drama-render + /drama-voice',
      '/drama-edit',
      '/drama-promote',
    ]) await expect(creationGuide.getByText(command, { exact: true })).toBeVisible();
    const guideIllustrations = creationGuide.getByRole('img', { name: /Mimo/ });
    await expect(guideIllustrations).toHaveCount(3);
    for (let index = 0; index < 3; index += 1) {
      const illustration = guideIllustrations.nth(index);
      await expect(illustration).toBeVisible();
      expect(await illustration.evaluate((image) => ({
        complete: (image as HTMLImageElement).complete,
        naturalWidth: (image as HTMLImageElement).naturalWidth,
      }))).toEqual({ complete: true, naturalWidth: 887 });
    }
    const guideViewport = await page.locator('[data-execution-depth="focus"]')
      .evaluate((focus) => ({
        clientHeight: focus.clientHeight,
        overflow: focus.scrollHeight - focus.clientHeight,
        scrollHeight: focus.scrollHeight,
      }));
    expect(guideViewport.overflow).toBeLessThanOrEqual(1);
    await expect(artifactReader).toHaveCount(0);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, 'creation-guide-desktop-1440x1000.png'),
      fullPage: true,
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await expectNoHorizontalOverflow(page);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, 'creation-guide-narrow-390x844.png'),
      fullPage: true,
    });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.getByRole('button', { name: '← 返回故事线' }).click();
    await expect(creationGuide).toHaveCount(0);
    await expect(draftEpisodeEntry.locator('p')).toHaveText('1 镜、3 秒。');
    await expect(draftEpisodeEntry.locator('p')).not.toContainText('episode:');
    await draftEpisodeEntry.click();
    await expect(artifactReader).toBeVisible();
    await expect(dreamDraft.getByText('分镜概览', { exact: true })).toHaveCount(0);
    await expect(artifactReader.getByRole('tab', { name: /分镜/ }))
      .toHaveAttribute('aria-selected', 'true');
    await page.getByRole('button', { name: '← 返回故事线' }).click();
    await expect(artifactReader).toHaveCount(0);
    await openAgent.click();
    let agentDialog = page.getByRole('dialog', { name: 'Dream Agent' });
    await expect(agentDialog.getByRole('button', { name: '初稿', exact: true }))
      .toHaveAttribute('aria-pressed', 'true');
    await agentDialog.getByRole('button', { name: '同步', exact: true }).click();
    await expect(agentDialog.getByRole('button', { name: '同步', exact: true }))
      .toHaveAttribute('aria-pressed', 'true');
    await agentDialog.getByRole('button', { name: '收起 Dream Agent' }).click();
    await expect(dreamDraft).toHaveCount(0);
    await expect(artifactWorkbench).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Episodes' })).toBeVisible();
    const ep01IndexEntry = page.getByRole('button', { name: /^EP01，/ });
    const ep02IndexEntry = page.getByRole('button', { name: /^EP02，/ });
    await expect(ep01IndexEntry).toBeVisible();
    await expect(ep02IndexEntry).toBeVisible();
    await expect(ep01IndexEntry).toContainText('6 项产物可查看');
    await expect(ep02IndexEntry).toContainText('尚无可查看产物');
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, 'episode-index-desktop-1440x1000.png'),
    });
    await ep02IndexEntry.click();
    await expect(page).toHaveURL(new RegExp(`execution\\?episode=${EP02_ID}$`));
    await expect(page.getByRole('heading', { name: 'EP02', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: '雨夜归途', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Dream', exact: true }).first()).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: '故事线尚未生成' })).toBeVisible();
    await expect(page.getByRole('tree', { name: 'Episode 故事线' })).toHaveCount(0);
    await expect(page.getByText('雨夜重逢', { exact: true })).toHaveCount(0);
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, 'episode-ep02-empty-desktop-1440x1000.png'),
    });
    await page.getByRole('button', { name: '← 返回 Episode 索引' }).click();
    await expect(page).toHaveURL(new RegExp(`/execution$`));
    await expect(page.getByRole('heading', { name: 'Episodes' })).toBeVisible();
    await expect(ep02IndexEntry).toBeFocused();
    await ep01IndexEntry.click();
    await expect(page).toHaveURL(new RegExp(`execution\\?episode=${EPISODE_ID}$`));
    await expect(page.getByRole('heading', { name: 'EP01', exact: true }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: '雨夜重逢' }).first()).toBeVisible();
    await expect(page.getByRole('tree', { name: 'Episode 故事线' })).toBeVisible();
    expect(await executionRoot.evaluate((root) => getComputedStyle(root).overflowY)).toBe('auto');
    const desktopScrollRange = await executionRoot.evaluate((root) => ({
      clientHeight: root.clientHeight,
      scrollHeight: root.scrollHeight,
    }));
    expect(desktopScrollRange.scrollHeight).toBeGreaterThanOrEqual(desktopScrollRange.clientHeight);
    const artifactProgress = page.getByRole('list', { name: 'EP01 产物进度' });
    await expect(artifactProgress.getByRole('button')).toHaveCount(4);
    await expect(artifactProgress.getByRole('button', { name: '阅读Prompts' })).toHaveCount(0);
    await expect(artifactProgress.getByRole('button', { name: '阅读渲染指引' })).toHaveCount(0);
    await expect(artifactProgress.getByText('Prompts', { exact: true })).toBeVisible();
    await expect(artifactProgress.getByText('渲染指引', { exact: true })).toBeVisible();
    await expect(artifactProgress.getByText('Renders', { exact: true })).toHaveCount(0);
    await expect(artifactProgress.locator('li').filter({ hasText: '渲染指引' }))
      .toContainText('已准备');
    await expect(artifactProgress.getByText('审阅报告', { exact: true })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    const columns = await page.locator('[aria-label="Episode 主工作面"] > *')
      .evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().x));
    expect(columns).toHaveLength(2);
    expect(columns[0]).toBeLessThan(columns[1]);
    await expect(page.locator('[aria-label="Episode 内容工作面"] [aria-label="Episode 辅助视图"]'))
      .toBeVisible();

    await openAgent.click();
    agentDialog = page.getByRole('dialog', { name: 'Dream Agent' });
    await expect(agentDialog).toBeVisible();
    await expect(agentDialog.getByText('Episode 下一步')).toHaveCount(0);
    await expect(agentDialog.getByText('更多工作流操作')).toHaveCount(0);
    await expectDreamAgentConversationLayout(page);
    const workbenchScrollLimit = await executionRoot.evaluate(
      (root) => Math.max(0, root.scrollHeight - root.clientHeight),
    );
    expect(workbenchScrollLimit).toBeGreaterThan(0);
    await executionRoot.evaluate((root) => root.scrollTo({ top: root.scrollHeight }));
    await expect.poll(() => executionRoot.evaluate((root) => root.scrollTop))
      .toBeGreaterThan(0);
    await expectDreamAgentConversationLayout(page);
    await executionRoot.evaluate((root) => root.scrollTo({
      top: Math.max(1, (root.scrollHeight - root.clientHeight) / 2),
    }));
    const scrollTopBeforeMessageOverscroll = await executionRoot.evaluate((root) => root.scrollTop);
    const messageScroller = agentDialog.locator('[data-chat-scroll-region="messages"]');
    await messageScroller.evaluate((element) => element.scrollTo({ top: element.scrollHeight }));
    await messageScroller.hover();
    await page.mouse.wheel(0, 1_200);
    expect(await executionRoot.evaluate((root) => root.scrollTop))
      .toBe(scrollTopBeforeMessageOverscroll);
    await expectDreamAgentConversationLayout(page);
    await page.screenshot({ path: resolve(EVIDENCE_DIR, 'dream-agent-desktop-1440x1000.png') });
    await page.getByRole('button', { name: '收起 Dream Agent' }).click();
    await expect(agentDialog).toBeHidden();
    await expect(openAgent).toBeFocused();

    let shot = await selectShotWithKeyboard(page);
    await expect(shot).toHaveAttribute('aria-current', 'true');
    await expect(page.getByText('雨夜车站。', { exact: true })).toBeVisible();
    await page.screenshot({ path: resolve(EVIDENCE_DIR, 'desktop-1440x1000.png'), fullPage: true });

    state.revisionIndex = 1;
    const readsBeforeRevision = state.artifactReads;
    await page.evaluate((runId) => {
      window.dispatchEvent(new CustomEvent('ink:story-workspace-output', {
        detail: { type: 'story-workspace-output', runId },
      }));
    }, RUN_ID);
    await expect.poll(() => state.artifactReads).toBeGreaterThan(readsBeforeRevision);
    shot = page.getByRole('treeitem', { name: 'S01-E01-C01-SH001', exact: true });
    await expect(shot).toHaveAttribute('aria-current', 'true');
    await expect(page.getByRole('article', { name: 'Shot Detail' })
      .getByText('雨夜车站，车灯从背景掠过。', { exact: true })).toBeVisible();

    await shot.press('Escape');
    await expect(page.getByRole('treeitem', { name: 'S01 车站外', exact: true }))
      .toHaveAttribute('aria-current', 'true');

    await page.getByRole('treeitem', { name: '雨夜重逢', exact: true }).click();
    await expect(artifactProgress).toBeVisible();
    const readOutline = artifactProgress.getByRole('button', { name: '阅读分集大纲' });
    await readOutline.focus();
    await readOutline.press('Enter');
    await expect(artifactWorkbench).toHaveCount(0);
    await expect(dreamDraft).toBeVisible();
    await expect(artifactReader).toBeVisible();
    await expect(artifactReader).toBeInViewport();
    await expect(artifactReader.getByRole('tab', { name: /分集大纲/ }))
      .toHaveAttribute('aria-selected', 'true');
    await expect(artifactReader.getByRole('tab', { name: /分集大纲/ })).toBeFocused();
    await page.screenshot({
      path: resolve(EVIDENCE_DIR, 'draft-episode-reader-desktop-1440x1000.png'),
      fullPage: true,
    });

    const readsBeforeReload = state.artifactReads;
    await page.reload();
    await expect(dreamDraft).toBeVisible();
    await expect(artifactReader).toHaveCount(0);
    await draftEpisodeEntry.click();
    await expect(artifactReader).toBeVisible();
    await expect.poll(() => state.artifactReads).toBeGreaterThan(readsBeforeReload);
    await page.getByRole('button', { name: '← 返回故事线' }).click();
    await openAgent.click();
    agentDialog = page.getByRole('dialog', { name: 'Dream Agent' });
    await agentDialog.getByRole('button', { name: '同步', exact: true }).click();
    await agentDialog.getByRole('button', { name: '收起 Dream Agent' }).click();
    await expect(agentDialog).toBeHidden();
    await expect(openAgent).toBeFocused();
    await expect(page.getByRole('heading', { name: 'Episodes' })).toBeVisible();
    await page.getByRole('button', { name: /^EP01，/ }).click();
    await expect(page.getByRole('tree', { name: 'Episode 故事线' })).toBeVisible();
    await expect(artifactReader).toHaveCount(0);
    await selectShotWithKeyboard(page);
    await expect(page.getByRole('article', { name: 'Shot Detail' })
      .getByText('雨夜车站，车灯从背景掠过。', { exact: true }))
      .toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    await expectNoHorizontalOverflow(page);
    expect(await executionRoot.evaluate((root) => getComputedStyle(root).overflowY)).toBe('auto');
    const narrowScrollRange = await executionRoot.evaluate((root) => ({
      clientHeight: root.clientHeight,
      scrollHeight: root.scrollHeight,
    }));
    expect(narrowScrollRange.scrollHeight).toBeGreaterThanOrEqual(narrowScrollRange.clientHeight);
    const storylineToggle = page.getByRole('button', { name: '打开故事线' });
    await expect(storylineToggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('tree', { name: 'Episode 故事线' })).toBeHidden();
    // The narrow shell reserves space for its fixed bottom navigation.
    // Check every action against the rendered main column and the actual hit target.
    const main = page.locator('[data-story-workspace-region="main"]');
    const bottomNav = page.locator('[data-story-workspace-region="sidebar"]');
    const column = await main.boundingBox();
    const bar = await bottomNav.boundingBox();
    expect(column).not.toBeNull();
    expect(bar).not.toBeNull();
    expect(column!.x).toBe(0);
    expect(column!.width).toBe(390);
    expect(bar!.x).toBe(0);
    expect(bar!.width).toBe(column!.width);
    expect(bar!.y + bar!.height).toBe(844);
    const scrollTop = await executionRoot.evaluate((node) => node.scrollTop);
    const visibleActions = executionRoot.locator('button:visible');
    expect(await visibleActions.count()).toBeGreaterThan(0);
    for (let index = 0; index < await visibleActions.count(); index += 1) {
      const box = await visibleActions.nth(index).evaluate((node) => {
        node.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'nearest' });
        const { width, height, left, right, top, bottom } = node.getBoundingClientRect();
        const hit = document.elementFromPoint(left + width / 2, top + height / 2);
        return {
          width, height, left, right, top, bottom, reachable: node.contains(hit),
          name: node.getAttribute('aria-label') || node.textContent || 'button',
        };
      });
      expect(box.width, box.name).toBeGreaterThanOrEqual(44);
      expect(box.height, box.name).toBeGreaterThanOrEqual(44);
      expect(box.left, box.name).toBeGreaterThanOrEqual(column!.x);
      expect(box.right, box.name).toBeLessThanOrEqual(column!.x + column!.width);
      expect(box.top, box.name).toBeGreaterThanOrEqual(column!.y);
      expect(box.bottom, box.name).toBeLessThanOrEqual(bar!.y);
      expect(box.reachable, box.name).toBe(true);
    }
    await executionRoot.evaluate((node, top) => { node.scrollTop = top; }, scrollTop);
    await page.screenshot({ path: resolve(EVIDENCE_DIR, 'narrow-390x844.png'), fullPage: true });

    await openAgent.click();
    await expect(agentDialog).toBeVisible();
    await expect(agentDialog).toBeInViewport();
    await expectDreamAgentConversationLayout(page);
    await page.screenshot({ path: resolve(EVIDENCE_DIR, 'dream-agent-narrow-390x844.png') });
    await agentDialog.getByRole('button', { name: '初稿', exact: true }).click();
    await expect(agentDialog).toBeHidden();
    await expect(openAgent).toBeFocused();
    await expect(dreamDraft).toBeVisible();
    await expect(artifactWorkbench).toHaveCount(0);
    await openAgent.click();
    await agentDialog.getByRole('button', { name: '同步', exact: true }).click();
    await expect(agentDialog).toBeHidden();
    await expect(artifactWorkbench).toBeVisible();

    await storylineToggle.click();
    const storylineSheet = page.getByRole('dialog', { name: '故事线' });
    await expect(storylineSheet).toBeVisible();
    const activeStorylineItem = storylineSheet.locator('[role="treeitem"][tabindex="0"]');
    await expect(activeStorylineItem).toBeFocused();
    await page.screenshot({ path: resolve(EVIDENCE_DIR, 'narrow-storyline-390x844.png') });
    await page.keyboard.press('Tab');
    await expect(storylineSheet.getByRole('button', { name: '关闭故事线' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(activeStorylineItem).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(storylineSheet).toBeHidden();
    await expect(storylineToggle).toBeFocused();

    const bodyText = await page.locator('body').innerText();
    for (const forbidden of [
      '/drama-forge:',
      'hidden reasoning',
      '隐藏推理',
      '原始工具参数',
      'ChatView',
    ]) expect(bodyText).not.toContain(forbidden);
    expect(readFileSync(resolve(
      process.cwd(),
      'app/_dream/views/story-workspace/StoryWorkspaceExecutionPage.tsx',
    ), 'utf8')).not.toContain('<ChatView');
    expect(diagnostics).toEqual([]);
  } finally {
    await context.tracing.stop({ path: resolve(EVIDENCE_DIR, 'trace.zip') });
  }
});
