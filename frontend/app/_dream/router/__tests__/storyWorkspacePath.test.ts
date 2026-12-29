// [Sync] 2026-12-27: Resolve the Token distribution URL as Settings without legacy panels.
// [Input] Synthetic pathnames / search strings (Playwright node-side runner).
// [Output] Contract tests for the story-workspace state-router path seams
//          (Task 5 Step 0, C10): parameterized segment matching for
//          /story-workspace/runs/:storyWorkspaceRunId/execution and
//          /story-workspace/episodes/:storyWorkspaceEpisodeId/review, query
//          parsing/retention, and the unified ?run= deep-link param seam
//          (absorbing Task 4 R2's local URLSearchParams parsing).
// [Pos] story-workspace router path test node (Task 5 Step 0)
// [Sync] 2026-08-04: initial coverage — resolution seams only; history
//                    pushState/replaceState integration stays in the tsx
//                    adapter (window-dependent, not node-testable).
// [Sync] 2026-08-16: cover the Settings / Work route and its tab query.
// [Sync] 2026-08-31: cover the run-independent static creation-guide route.
// [Sync] 2026-08-31: root resolves to Chat and the removed /ink-and-memory prefix stays unmatched.
// [Sync] 2026-09-02: cover opaque Episode query selection and index return path.
// [Sync] 2026-10-14: cover allowlisted Reflections section navigation and one-shot query cleanup.

import { expect, test } from '@playwright/test';
// @ts-expect-error Playwright Node seam uses a built-in omitted from browser app types.
import { readFileSync } from 'node:fs';
import { storyWorkspaceExecutionDeepLink } from '../../components/story-workspace/surfaceLink';
import {
  matchStoryWorkspaceRoutePattern,
  parseStoryWorkspaceRunParam,
  readStoryWorkspaceEpisodeParam,
  readStoryWorkspaceAnalysisSectionParam,
  resolveStoryWorkspacePath,
  storyWorkspaceDreamStageForRoute,
  storyWorkspaceAllowsLegacyReviewPanel,
  STORY_WORKSPACE_PATHS,
  STORY_WORKSPACE_ROUTE_PATTERNS,
  storyWorkspaceEpisodeReviewPath,
  storyWorkspaceExecutionPath,
  storyWorkspaceExecutionEpisodePath,
  storyWorkspaceDreamLegacyRunRedirectPath,
  storyWorkspaceDreamPathWithoutRun,
  storyWorkspaceCommitNavigation,
  storyWorkspaceNavigationTarget,
  storyWorkspaceAnalysisSectionPath,
  storyWorkspaceAnalysisPathWithoutSection,
} from '../storyWorkspacePath';

test('Reflections section navigation is allowlisted and consumed without losing other query intent', () => {
  expect(storyWorkspaceAnalysisSectionPath('echoes')).toBe('/story-workspace/analysis?section=echoes');
  expect(readStoryWorkspaceAnalysisSectionParam(new URLSearchParams('section=traits'))).toBe('traits');
  expect(readStoryWorkspaceAnalysisSectionParam(new URLSearchParams('section=unknown'))).toBeNull();
  expect(readStoryWorkspaceAnalysisSectionParam(new URLSearchParams('section='))).toBeNull();
  expect(storyWorkspaceAnalysisPathWithoutSection('?section=patterns&from=chat')).toBe('/story-workspace/analysis?from=chat');
  expect(storyWorkspaceAnalysisPathWithoutSection('?section=patterns')).toBe('/story-workspace/analysis');
});

const ROUTER_SOURCE = readFileSync(new URL('../story-workspace.tsx', import.meta.url), 'utf8');

test('static routes resolve inside the Story Workspace shell', () => {
  expect(resolveStoryWorkspacePath('/')).toMatchObject({
    canonicalPath: STORY_WORKSPACE_PATHS.chat,
    route: 'chat',
    params: {},
  });
  expect(resolveStoryWorkspacePath('/ink-and-memory/')).toBeNull();
  expect(resolveStoryWorkspacePath('/story-workspace')).toMatchObject({
    canonicalPath: STORY_WORKSPACE_PATHS.dream,
    route: 'dream',
    params: {},
  });
  expect(resolveStoryWorkspacePath('/story-workspace/dashboard')).toMatchObject({
    canonicalPath: STORY_WORKSPACE_PATHS.dream,
    route: 'dream',
  });
  expect(resolveStoryWorkspacePath('/story-workspace/dream')).toMatchObject({
    route: 'dream',
  });
  expect(resolveStoryWorkspacePath('/story-workspace/dream/')).toMatchObject({
    canonicalPath: STORY_WORKSPACE_PATHS.dream,
    route: 'dream',
  });
  expect(resolveStoryWorkspacePath('/story-workspace/stories')).toMatchObject({ route: 'stories' });
  expect(resolveStoryWorkspacePath('/story-workspace/characters')).toMatchObject({ route: 'characters' });
  expect(resolveStoryWorkspacePath('/story-workspace/scenes')).toMatchObject({ route: 'scenes' });
  expect(resolveStoryWorkspacePath('/story-workspace/decks')).toMatchObject({
    canonicalPath: STORY_WORKSPACE_PATHS.decks,
    route: 'decks',
  });
  expect(resolveStoryWorkspacePath('/story-workspace/creation-guide')).toMatchObject({
    canonicalPath: STORY_WORKSPACE_PATHS['creation-guide'],
    route: 'creation-guide',
  });
  expect(resolveStoryWorkspacePath('/story-workspace/settings')).toMatchObject({
    canonicalPath: STORY_WORKSPACE_PATHS.settings,
    route: 'settings',
  });
  expect(resolveStoryWorkspacePath('/story-workspace/settings/work', '?tab=resources')).toMatchObject({
    canonicalPath: STORY_WORKSPACE_PATHS['settings-work'],
    route: 'settings-work',
  });
  expect(resolveStoryWorkspacePath('/story-workspace/settings/work', '?tab=resources')?.query.get('tab')).toBe('resources');
  expect(resolveStoryWorkspacePath('/story-workspace/writing')).toMatchObject({
    canonicalPath: STORY_WORKSPACE_PATHS.writing,
    route: 'writing',
  });
  expect(resolveStoryWorkspacePath('/story-workspace/chat')).toMatchObject({
    canonicalPath: STORY_WORKSPACE_PATHS.chat,
    route: 'chat',
  });
  expect(resolveStoryWorkspacePath('/story-workspace/settings/model')).toMatchObject({
    canonicalPath: STORY_WORKSPACE_PATHS['settings-model'],
    route: 'settings-model',
  });
  const tokens = resolveStoryWorkspacePath('/story-workspace/settings/tokens');
  expect(tokens).toMatchObject({
    canonicalPath: STORY_WORKSPACE_PATHS['settings-tokens'],
    route: 'settings-tokens',
  });
  expect(tokens && storyWorkspaceAllowsLegacyReviewPanel(tokens)).toBe(false);
});

test('run-bound character and scene routes target their Dream file stages', () => {
  const characters = resolveStoryWorkspacePath(
    '/story-workspace/characters',
    '?run=run_characters',
  );
  const scenes = resolveStoryWorkspacePath('/story-workspace/scenes', '?run=run_scenes');
  const characterList = resolveStoryWorkspacePath('/story-workspace/characters');

  expect(characters && storyWorkspaceDreamStageForRoute(characters)).toBe('characters');
  expect(scenes && storyWorkspaceDreamStageForRoute(scenes)).toBe('scenes');
  expect(characterList && storyWorkspaceDreamStageForRoute(characterList)).toBeNull();
});

test('Dream and creation-guide surfaces never mount the legacy review panel', () => {
  const cases = [
    resolveStoryWorkspacePath('/story-workspace/dream'),
    resolveStoryWorkspacePath('/story-workspace/dream', '?run=run_1'),
    resolveStoryWorkspacePath('/story-workspace/characters', '?run=run_1'),
    resolveStoryWorkspacePath('/story-workspace/scenes', '?run=run_1'),
    resolveStoryWorkspacePath('/story-workspace/runs/run_1/execution'),
    resolveStoryWorkspacePath('/story-workspace/creation-guide'),
  ];
  expect(cases.every((match) => match && !storyWorkspaceAllowsLegacyReviewPanel(match))).toBe(true);
  expect(storyWorkspaceAllowsLegacyReviewPanel(
    resolveStoryWorkspacePath('/story-workspace/characters')!,
  )).toBe(true);
  expect(storyWorkspaceAllowsLegacyReviewPanel(
    resolveStoryWorkspacePath('/story-workspace/stories')!,
  )).toBe(true);
  expect(storyWorkspaceAllowsLegacyReviewPanel(
    resolveStoryWorkspacePath('/story-workspace/decks')!,
  )).toBe(false);
});

test('execution route resolves with the run id param (C10-②)', () => {
  const match = resolveStoryWorkspacePath('/story-workspace/runs/run_abc123/execution');
  expect(match).not.toBeNull();
  expect(match?.route).toBe('run-execution');
  expect(match?.params).toEqual({ storyWorkspaceRunId: 'run_abc123' });
  expect(match?.canonicalPath).toBe('/story-workspace/runs/run_abc123/execution');
});

test('execution route decodes URI-encoded params', () => {
  const match = resolveStoryWorkspacePath('/story-workspace/runs/run%20x%2Fy/execution');
  expect(match?.params).toEqual({ storyWorkspaceRunId: 'run x/y' });
});

test('episode review route resolves with the episode id param (C10-②)', () => {
  const match = resolveStoryWorkspacePath('/story-workspace/episodes/ep1/review');
  expect(match).not.toBeNull();
  expect(match?.route).toBe('episode-review');
  expect(match?.params).toEqual({ storyWorkspaceEpisodeId: 'ep1' });
  expect(match?.canonicalPath).toBe('/story-workspace/episodes/ep1/review');
});

test('query string is parsed and carried on the match (C10-③)', () => {
  const withRun = resolveStoryWorkspacePath('/story-workspace/dream', '?run=r1&foo=bar');
  expect(withRun?.query.get('run')).toBe('r1');
  expect(withRun?.query.get('foo')).toBe('bar');

  const execution = resolveStoryWorkspacePath('/story-workspace/runs/r1/execution', '?tab=assets');
  expect(execution?.query.get('tab')).toBe('assets');

  const noSearch = resolveStoryWorkspacePath('/story-workspace/dream');
  expect(noSearch?.query.toString()).toBe('');
});

test('parameterized patterns reject partial / extra segments', () => {
  expect(resolveStoryWorkspacePath('/story-workspace/runs/run_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa')).toMatchObject({
    route: 'dream-legacy',
    params: { storyWorkspaceRunId: 'run_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' },
  });
  expect(resolveStoryWorkspacePath('/story-workspace/runs/run_abc/execution/extra')).toBeNull();
  expect(resolveStoryWorkspacePath('/story-workspace/runs//execution')).toBeNull();
  expect(resolveStoryWorkspacePath('/story-workspace/episodes/ep1')).toBeNull();
  expect(resolveStoryWorkspacePath('/story-workspace/episodes/ep1/review/2')).toBeNull();
  expect(resolveStoryWorkspacePath('/story-workspace/unknown')).toBeNull();
  expect(resolveStoryWorkspacePath('/other/route')).toBeNull();
});

test('legacy Dream run URLs replace into canonical query deep links without dropping other safe query intent', () => {
  expect(storyWorkspaceDreamLegacyRunRedirectPath('run_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', '?deck=deck-a')).toBe(
    '/story-workspace/dream?deck=deck-a&run=run_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  );
  expect(storyWorkspaceDreamPathWithoutRun('?run=run_abc&deck=deck-a')).toBe('?deck=deck-a');
});

test('legacy Dream navigation uses window history replaceState rather than pushState', () => {
  const target = storyWorkspaceNavigationTarget(
    '/story-workspace/runs/run_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
    '?deck=deck-a',
  )!;
  expect(target.replace).toBe(true);
  const calls: string[] = [];
  const history = {
    pushState: () => calls.push('push'),
    replaceState: () => calls.push('replace'),
  };
  storyWorkspaceCommitNavigation(history, { inkDreamView: 'story-workspace' }, target.href, target.replace);
  expect(calls).toEqual(['replace']);
});

test('router writes a dedicated return marker only for ordinary Story Workspace pushes', () => {
  expect(ROUTER_SOURCE).toContain('const sourceHref = window.location.pathname + window.location.search');
  expect(ROUTER_SOURCE).toContain('navigation.replace ? null : sourceHref');
  expect(ROUTER_SOURCE).toContain('storyWorkspaceDreamReturnState(currentState, sourceHref)');
  expect(ROUTER_SOURCE).toContain('window.history.replaceState(storyWorkspaceHistoryState(),');
  expect(ROUTER_SOURCE).not.toContain('window.history.replaceState(storyWorkspaceHistoryState(sourceHref),');
});

test('pattern matcher compares segments literally outside :param slots', () => {
  expect(
    matchStoryWorkspaceRoutePattern(
      STORY_WORKSPACE_ROUTE_PATTERNS['run-execution'],
      '/story-workspace/runs/r1/execution',
    ),
  ).toEqual({ storyWorkspaceRunId: 'r1' });
  expect(
    matchStoryWorkspaceRoutePattern(
      STORY_WORKSPACE_ROUTE_PATTERNS['run-execution'],
      '/story-workspace/runs/r1/review',
    ),
  ).toBeNull();
  expect(
    matchStoryWorkspaceRoutePattern(
      STORY_WORKSPACE_ROUTE_PATTERNS['episode-review'],
      '/story-workspace/episodes/ep1/review',
    ),
  ).toEqual({ storyWorkspaceEpisodeId: 'ep1' });
});

test('canonical path builders stay identical to the surface-link deep links', () => {
  expect(storyWorkspaceExecutionPath('r1')).toBe('/story-workspace/runs/r1/execution');
  expect(storyWorkspaceExecutionPath('r 1')).toBe('/story-workspace/runs/r%201/execution');
  // Router matching and Task 4 deep-link generation must never diverge (Task 4
  // record handoff note).
  expect(storyWorkspaceExecutionPath('r1')).toBe(storyWorkspaceExecutionDeepLink('r1'));
  expect(storyWorkspaceEpisodeReviewPath('ep1')).toBe('/story-workspace/episodes/ep1/review');
  expect(storyWorkspaceEpisodeReviewPath('ep 1')).toBe('/story-workspace/episodes/ep%201/review');
  expect(storyWorkspaceExecutionEpisodePath('r1', 'a'.repeat(32))).toBe(
    `/story-workspace/runs/r1/execution?episode=${'a'.repeat(32)}`,
  );
  expect(storyWorkspaceExecutionEpisodePath('r1')).toBe(storyWorkspaceExecutionPath('r1'));
  const selected = resolveStoryWorkspacePath(
    '/story-workspace/runs/r1/execution',
    `?episode=${'b'.repeat(32)}`,
  );
  expect(readStoryWorkspaceEpisodeParam(selected?.query ?? new URLSearchParams())).toBe(
    'b'.repeat(32),
  );
});

test('parseStoryWorkspaceRunParam is the unified ?run= seam (absorbs Task 4 R2)', () => {
  expect(parseStoryWorkspaceRunParam('?run=r1')).toBe('r1');
  expect(parseStoryWorkspaceRunParam('?foo=1&run=r2&bar=2')).toBe('r2');
  expect(parseStoryWorkspaceRunParam('?run=%2Frun%20x')).toBe('/run x');
  expect(parseStoryWorkspaceRunParam('')).toBeNull();
  expect(parseStoryWorkspaceRunParam('?foo=1')).toBeNull();
  expect(parseStoryWorkspaceRunParam('?run=')).toBeNull();
  expect(parseStoryWorkspaceRunParam('?run=%20')).toBeNull();
});
