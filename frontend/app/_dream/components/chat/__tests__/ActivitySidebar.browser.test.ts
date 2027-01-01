// [Sync] 2027-01-01: 覆盖卡片类型更新和 Agent 停用后首次发送的分流与草稿。
// [Sync] 2026-12-19: Exercise scroll and explicit keyboard paging separately after deletion and retry.
// [Sync] 2026-12-18: cover ordinary and Dream launch rejection, explicit retry and fallback navigation.
// [Sync] 2026-12-18: delay DELETE to cover selection changes, account changes and the live composer.
// [Sync] 2026-12-18: Mount Chat inside the production workspace to check the activity drawer against the bottom rail.
// [Sync] 2026-12-18: cover compact Chat columns, short-screen tab navigation, history focus and activity menu reach.
// [Input] Production ChatView/ActivitySidebar, public DTO fixtures, controllable clock and the installed local Chrome.
// [Output] Isolated interface evidence for display, paging/recovery, original navigation/delete, drawer focus and read-only automatic activity.
// [Pos] Technical UI validation only; shared Thread is navigation. Dream Project/Episode/canonical publication/Hook/DB remain outside scope.
// [Sync] 2026-10-07: isolate source recovery from raw-history pagination so real scrolling cannot invalidate the consumed-prefix fixture.
// [Sync] 2026-10-28: verify the display menu is open before testing layered Escape after scrolling.
import { expect, test, type Page, type TestInfo } from '@playwright/test';
// @ts-expect-error Node harness APIs are intentionally outside the application browser compilation.
import { fileURLToPath } from 'node:url';
// @ts-expect-error Node harness APIs are intentionally outside the application browser compilation.
import { createServer as createNetServer } from 'node:net';
// @ts-expect-error Node harness APIs are intentionally outside the application browser compilation.
import { rm, mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';
import {composerModels} from '../../../../../e2e/fixtures/chatComposerApi';
import type {Deck} from '../../../api/voiceApi';
import type { ChatHistoryThread } from '../../../api/chatHistoryApi';
import type { ScheduledTask, ScheduledTrigger } from '../../../api/scheduledTaskApi';
import type { StoryWorkspaceDreamReentryItem } from '../../../hooks/story-workspace/contracts';

test.use({ channel: 'chrome', timezoneId: 'Asia/Shanghai', viewport: { width: 1440, height: 900 } });
test.setTimeout(120000);
const NOW = Date.parse('2026-10-07T15:59:58Z');
const iso = (at: number) => new Date(at).toISOString();
const chatRow = (id: string, at = NOW - 60000): ChatHistoryThread => ({ id, title: `对话 ${id}`, created_at: iso(at), updated_at: iso(at) });
const taskRow = (id: string): ScheduledTask => ({ id, title: `任务 ${id}`, source_thread_id: 'existing', prompt: 'test fixture',
  rule: { kind: 'daily', local_time: '09:00', time_zone: 'Asia/Shanghai' }, next_run_at: null, status: 'active', revision: 2,
  created_at: iso(NOW - 100000), updated_at: iso(NOW - 80000) });
const triggerRow = (id: string, taskId: string, status: ScheduledTrigger['status']): ScheduledTrigger => ({
  id, task_id: taskId, title: `任务 ${taskId}`, source_thread_id: 'existing', kind: 'scheduled', scheduled_at: iso(NOW - 100000),
  definition_revision: 2, time_zone: 'Asia/Shanghai', status, task_session_id: null, target_thread_id: null, input_message_id: null,
  target_turn_id: null, final_message_id: null, error_code: null, skipped_from_at: null, skipped_through_at: null,
  created_at: iso(NOW - 100000), updated_at: iso(NOW - 80000),
});
const dreamRow = (id = 'run_11111111111111111111111111111111'): StoryWorkspaceDreamReentryItem => ({
  storyWorkspaceRunId: id, displayTitle: 'Dream 工作', goalPrefix: 'Fixture', deckId: 'fixture', deckDisplayName: 'Fixture',
  workflowDisplayName: 'Dream', deckPluginVersion: 'fixture', lifecycle: 'generating', outcome: 'initial', group: 'in_progress',
  stageRevisions: {}, confirmationAccepted: false, confirmationDispatched: false, lastActivityAt: iso(NOW - 70000), createdAt: iso(NOW - 90000),
  sortKey: 'original-server-order', href: `/story-workspace/dream?run=${id}`,
});
interface Fixture {
  withWorkspaceLayout?: boolean;
  landingDeck?: Deck;
  threads: ChatHistoryThread[];
  tasks: ScheduledTask[];
  triggers: ScheduledTrigger[];
  dreams: StoryWorkspaceDreamReentryItem[];
  failChatOffset?: number;
  failHistoryOffset?: number;
  failDelete?: boolean;
  delayDelete?: Promise<void>;
  failDream?: boolean;
  failTasks?: boolean;
  delayChat?: Promise<void>;
  delayHistory?: Promise<void>;
  delayTasks?: Promise<void>;
  dayTasks?: (day: string) => ScheduledTask[];
  showSubagent?: boolean;
  fixedMountTime?: boolean;
}

async function reservePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createNetServer(); probe.once('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const address = probe.address();
      if (!address || typeof address === 'string') { probe.close(); reject(new Error('Ephemeral port unavailable')); return; }
      probe.close((error?: Error) => error ? reject(error) : resolve(address.port));
    });
  });
}

async function mountChat(page: Page, testInfo: TestInfo, fixture: Fixture, initialThread?: string) {
  const mutations: string[] = []; const reads: string[] = []; const pageErrors: string[] = [];
  const consoleErrors: string[] = []; const requestFailures: string[] = [];
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('requestfailed', (request) => requestFailures.push(`${request.method()} ${new URL(request.url()).pathname} ${request.failure()?.errorText ?? 'failed'}`));
  await page.clock.install({ time: new Date(NOW) });
  if (fixture.fixedMountTime) await page.clock.setFixedTime(new Date(NOW));
  await page.addInitScript(() => { localStorage.setItem('ink-language', 'zh'); });
  await page.route('**/api/**', async (route) => {
    const request = route.request(); const url = new URL(request.url()); const path = url.pathname;
    if (!path.startsWith('/api/')) { await route.continue(); return; }
    const reply = async (value: unknown, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(value) });
    if (request.method() !== 'GET') {
      mutations.push(`${request.method()} ${path}`);
      if (request.method() === 'DELETE' && /^\/api\/claude-agent\/threads\/[^/]+$/.test(path)) {
        if (fixture.delayDelete) await fixture.delayDelete;
        if (fixture.failDelete) {await reply({detail: 'Fixture delete unavailable'}, 503); return;}
        const id = decodeURIComponent(path.split('/').at(-1)!);
        fixture.threads = fixture.threads.filter((row) => row.id !== id);
        await reply({}); return;
      }
      await reply({ detail: 'Unrequested control write' }, 409); return;
    }
    reads.push(`${path}${url.search}`);
    if (path === '/api/claude-agent/threads') {
      const offset = Number(url.searchParams.get('offset') ?? 0); const limit = Number(url.searchParams.get('limit') ?? 100);
      const snapshot = fixture.threads.slice(offset, offset + limit);
      if (limit === 50 && fixture.delayChat) await fixture.delayChat;
      if (limit === 21 && fixture.delayHistory) await fixture.delayHistory;
      if ((limit === 50 && offset === fixture.failChatOffset) || (limit === 21 && offset === fixture.failHistoryOffset)) { await reply({ detail: 'Fixture source unavailable' }, 503); return; }
      const query = url.searchParams.get('query');
      await reply({ threads: query ? fixture.threads.filter((row) => row.title?.includes(query)) : snapshot }); return;
    }
    if (path === '/api/story-workspace/dream-runs') { await reply({ runs: fixture.dreams }, fixture.failDream ? 503 : 200); return; }
    if (path === '/api/claude-agent/scheduled-tasks/day') {
      const snapshot = { tasks: fixture.dayTasks?.(url.searchParams.get('local_date')!) ?? fixture.tasks, triggers: fixture.triggers };
      if (fixture.delayTasks) await fixture.delayTasks;
      await reply(snapshot, fixture.failTasks ? 503 : 200); return;
    }
    if (/\/scheduled-tasks\/[^/]+\/history$/.test(path)) { await reply({ triggers: fixture.triggers }); return; }
    if (/\/scheduled-tasks\/[^/]+$/.test(path)) { await reply({ task: fixture.tasks.find((row) => path.endsWith(`/${row.id}`)) ?? null }); return; }
    if (path === '/api/system-config') { await reply({ data: { workspace_enabled: true, full_access_enabled: false } }); return; }
    if (path === '/api/decks' || path === '/api/decks/catalog') {
      await reply({decks: fixture.landingDeck ? [fixture.landingDeck] : []}); return;
    }
    if (path === '/api/gateway/models') {
      await reply({data:composerModels, defaultModelAlias:composerModels[0].modelAlias}); return;
    }
    if (path === '/api/claude-agent/skill-commands') { await reply({ commands: [] }); return; }
    if (path === '/api/storage') { await reply({type:'unknown', supportsDirectUpload:false, isConfigured:true}); return; }
    if (/\/threads\/[^/]+\/messages$/.test(path)) {
      const id = path.split('/').at(-2)!;
      await reply({ thread: chatRow(id), messages: [{ id: 'saved-message', role: 'assistant', parts: [{ type: 'text', text: '已有正文保持不变。' }], created_at: iso(NOW) }], next_cursor: null, has_more: false, latest_message_id: 'saved-message', unchanged: false }); return;
    }
    if (path.endsWith('/status')) { await reply({ running: false, lifecycle: 'idle', turn_count: 1, pending_tool_call_ids: [], tool_confirmation_observation: 'known' }); return; }
    if (path.endsWith('/inputs')) { await reply({ entries: [], local_owner: false }); return; }
    if (path.endsWith('/task-links')) { await reply({ source: null, created: [] }); return; }
    if (path.endsWith('/plan')) { await reply({ exists: false }); return; }
    if (path.endsWith('/todos')) { await reply({ exists: false, todos: [] }); return; }
    if (path.endsWith('/subagents')) {
      const tasks = fixture.showSubagent ? [{ task_id: 'fixture-agent', agent_id: 'fixture-agent', agent_type: 'reviewer', description: '复核', summary: null, status: 'running', tool_call_id: null, spawn_depth: 1, started_at: null, finished_at: null, duration_ms: null, error: null, activity: [], messages: [], message_count: 0, messages_truncated: false, projection_version: 2 }] : [];
      await reply({ exists: tasks.length > 0, counts: { running: tasks.length, completed: 0, ended: 0, total: tasks.length }, tasks, updated_at: null }); return;
    }
    if (path.endsWith('/plugin-load-receipt')) { await reply({ thread_id: 'existing', receipt: null, launch_manifest: null }); return; }
    if (path === '/api/claude-plugins/installations') { await reply({ installations: [] }); return; }
    if (path === '/api/workspace/files') { await reply({ files: [], directories: [], root: '.' }); return; }
    await reply({});
  });
  const port = await reservePort(); const cacheDir = testInfo.outputPath('priority-activity-vite-cache');
  const server = await createServer({ root: fileURLToPath(new URL('../../../../../', import.meta.url)), configFile: false,
    cacheDir, logLevel: 'silent', server: { host: '127.0.0.1', port, strictPort: true }, plugins: [{
      name: 'priority-activity-production-chat-harness',
      configureServer(vite) {
        vite.middlewares.use(async (request, response, next) => {
          if (request.url !== '/priority-activity') return next();
          response.setHeader('Content-Type', 'text/html; charset=utf-8');
          response.end(await vite.transformIndexHtml('/priority-activity', '<!doctype html><html><head><link rel="icon" href="data:,"></head><body style="margin:0"><div id="root" style="height:100dvh"></div><script type="module" src="/priority-activity-harness.js"></script></body></html>'));
        });
      },
      resolveId(id) { return id === '/priority-activity-harness.js' ? '\0priority-activity-harness.js' : null; },
      load(id) { return id === '\0priority-activity-harness.js' ? `
        import React from 'react'; import { createRoot } from 'react-dom/client';
        import i18n from '/app/_dream/i18n.ts'; import ChatView from '/app/_dream/components/chat/ChatView.tsx';
        import '/app/_dream/styles/tokens.css'; import '/app/_dream/styles/markdown.css';
        import {loadBrowserSession} from '/app/_dream/lib/browserSession.ts';
        await loadBrowserSession(async () => Response.json({
          user: {id: '1', email: 'chat@example.invalid', display_name: null, avatar_url: null, role: 'user', created_at: null},
          csrf_token: 't'.repeat(43)
        }));
        void i18n.changeLanguage('zh');
        window.__priorityRoot = createRoot(document.querySelector('#root'));
        const chat = React.createElement(ChatView, ${JSON.stringify(initialThread ? {threadId: initialThread} : fixture.landingDeck ? {requestedDeckId: fixture.landingDeck.id, requestedDeckNonce: 1} : {})});
        if (${Boolean(fixture.withWorkspaceLayout)}) {
          const {StoryWorkspaceLayout} = await import('/app/_dream/components/story-workspace/layout/StoryWorkspaceLayout.tsx');
          window.__priorityRoot.render(React.createElement(StoryWorkspaceLayout, {
            sidebarCollapsed: true,
            sidebar: React.createElement('nav', null, React.createElement('button', null, '对话')),
          }, chat));
        } else {
          window.__priorityRoot.render(chat);
        }
      ` : null; },
    }] });
  await server.listen();
  try { await page.goto(`http://127.0.0.1:${port}/priority-activity`); await expect(page.getByRole('button', { name: '活动视图', exact: true })).toBeVisible(); }
  catch (reason) {
    const body = await page.locator('body').innerText().catch(() => '<fixture body unavailable>');
    console.error('Priority activity fixture mount diagnostics', JSON.stringify({ consoleErrors, pageErrors, requestFailures, reads, body }));
    await server.close(); await rm(cacheDir, { recursive: true, force: true }); throw reason;
  }
  return { mutations, reads, pageErrors, close: async () => {
    const diagnostics = testInfo.outputPath('priority-activity-safe-diagnostics.json');
    await writeFile(diagnostics, JSON.stringify({ consoleErrors, requestFailures, pageErrors, reads, mutations }, null, 2));
    await testInfo.attach('priority-activity-safe-diagnostics', { contentType: 'application/json', path: diagnostics });
    await page.close(); await server.close(); await rm(cacheDir, { recursive: true, force: true });
  } };
}

test('bell and four choices expose complete recent pages, distinct priorities, history/search and original navigation', async ({ page }, testInfo) => {
  const fixture: Fixture = { threads: [...Array.from({ length: 64 }, (_, i) => chatRow(`recent-${i}`, NOW - 60000 - i)), ...Array.from({ length: 25 }, (_, i) => chatRow(`old-${i}`, NOW - 86400000 - i))],
    tasks: [taskRow('today')], triggers: [triggerRow('running', 'today', 'running'), triggerRow('done', 'today', 'succeeded'), triggerRow('orphan', 'orphan', 'failed')], dreams: [dreamRow()] };
  const harness = await mountChat(page, testInfo, fixture);
  try {
    const bell = page.getByRole('button', { name: '活动视图', exact: true }); await bell.click();
    const sidebar = page.locator('#chat-activity-sidebar');
    await expect(sidebar.locator('[data-activity-key^="chat:"]')).toHaveCount(64);
    await expect(sidebar.locator('[data-activity-key^="scheduled:"]')).toHaveCount(2);
    await expect(sidebar.locator('[data-activity-key]').first()).toHaveAttribute('data-activity-key', 'scheduled:today');
    await expect(sidebar.locator('[data-activity-key]').nth(1)).toHaveAttribute('data-activity-key', `dream:${fixture.dreams[0].storyWorkspaceRunId}`);
    expect(harness.reads.some((url) => url.includes('limit=50&offset=50'))).toBe(true);
    await expect(sidebar).not.toHaveAttribute('aria-modal', 'true');
    await mkdir('output/playwright', { recursive: true }); await page.screenshot({ path: 'output/playwright/priority-activity-desktop.png', fullPage: true });
    await sidebar.getByRole('button', { name: '显示活动' }).click();
    const menu = sidebar.getByRole('menu'); await expect(menu.getByRole('menuitemcheckbox')).toHaveCount(4);
    await page.screenshot({ path: 'output/playwright/priority-activity-menu.png', fullPage: true });
    await menu.getByRole('menuitemcheckbox', { name: 'Chat', exact: true }).click();
    await expect(sidebar.locator('[data-activity-key^="chat:"]')).toHaveCount(0);
    await expect(sidebar.locator('[data-activity-key^="history:"]')).toHaveCount(20);
    await menu.getByRole('menuitemcheckbox', { name: '优先级部分' }).click();
    await expect(sidebar.locator('[data-activity-key^="dream:"]')).toHaveCount(0);
    await menu.getByRole('menuitemcheckbox', { name: '优先级部分' }).click();
    await menu.getByRole('menuitemcheckbox', { name: 'Chat', exact: true }).click();
    await page.keyboard.press('Escape'); await expect(sidebar.getByRole('button', { name: '显示活动' })).toBeFocused();
    await sidebar.getByRole('button', { name: '搜索历史对话' }).click();
    const search = page.getByRole('dialog', { name: '搜索历史对话' }); await expect(search).toBeVisible();
    await search.getByRole('textbox').fill('recent-63'); await page.clock.runFor(400);
    await expect(search.getByRole('button', { name: '对话 recent-63' })).toBeVisible();
    await page.keyboard.press('Escape'); await expect(sidebar.getByRole('button', { name: '搜索历史对话' })).toBeFocused();
    const href = sidebar.getByRole('link', { name: /Dream 工作/ }); await expect(href).toHaveAttribute('href', fixture.dreams[0].href);
    await href.evaluate((node) => { document.addEventListener('click', (event) => { (window as unknown as { __nativeLinkPreserved: boolean }).__nativeLinkPreserved = !event.defaultPrevented; event.preventDefault(); }, { once: true }); node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true })); });
    expect(await page.evaluate(() => (window as unknown as { __nativeLinkPreserved: boolean }).__nativeLinkPreserved)).toBe(true);
    await sidebar.locator('[data-activity-key="scheduled:orphan"] button').click();
    await expect(sidebar).toHaveCount(0); await expect(page.locator('.scheduled-task-detail')).toBeVisible();
    await bell.click(); await expect(page.locator('.scheduled-task-detail')).toHaveCount(0);
    await sidebar.locator('[data-activity-key="chat:recent-1"] .activity-sidebar__row-main').click();
    await expect(sidebar).toHaveCount(0); await expect(page.getByText('已有正文保持不变。')).toBeVisible();
    await bell.click(); await expect(sidebar).toBeVisible(); await sidebar.getByRole('button', { name: '关闭活动' }).click(); await expect(bell).toBeFocused();
    await page.getByRole('button', { name: '更多', exact: true }).click(); await page.getByRole('button', { name: '历史对话', exact: true }).click(); await expect(sidebar).toBeVisible();
    await page.getByRole('button', { name: '更多', exact: true }).click(); await page.getByRole('button', { name: '工作空间', exact: true }).click(); await expect(sidebar).toHaveCount(0);
    await bell.click(); await expect(sidebar).toBeVisible();
    expect(harness.mutations).toEqual([]); expect(harness.pageErrors).toEqual([]);
  } finally { await harness.close(); }
});

test('partial recent failures retain rows and each source retries independently with its previous execution status', async ({ page }, testInfo) => {
  const fixture: Fixture = { threads: [...Array.from({ length: 55 }, (_, i) => chatRow(`recent-${i}`, NOW - 30000 - i)), ...Array.from({ length: 30 }, (_, i) => chatRow(`old-${i}`, NOW - 86400000 - i))], tasks: [taskRow('running')], triggers: [triggerRow('running', 'running', 'running')], dreams: [dreamRow()], failChatOffset: 50 };
  const harness = await mountChat(page, testInfo, fixture);
  try {
    await page.getByRole('button', { name: '活动视图', exact: true }).click(); const sidebar = page.locator('#chat-activity-sidebar');
    await expect(sidebar.locator('[data-activity-key^="chat:"]')).toHaveCount(50);
    const chatError = sidebar.locator('.activity-sidebar__feedback--error').filter({ hasText: 'Chat暂时无法加载' }); await expect(chatError).toBeVisible();
    expect(harness.reads.filter((read) => read.startsWith('/api/claude-agent/scheduled-tasks/day'))).toHaveLength(1);
    fixture.failChatOffset = undefined; await chatError.getByRole('button', { name: '重新加载' }).click(); await expect(sidebar.locator('[data-activity-key^="chat:"]')).toHaveCount(55);
    fixture.failDream = true; fixture.failTasks = true; await sidebar.getByRole('button', { name: '刷新活动' }).click();
    await expect(sidebar.locator('[data-activity-key^="dream:"]')).toContainText('上次状态');
    await expect(sidebar.locator('[data-activity-key="scheduled:running"]')).toHaveAttribute('data-priority', '2');
    await expect(sidebar.locator('[data-activity-key^="dream:"]')).toHaveAttribute('data-priority', '2');
    fixture.failDream = false; fixture.failTasks = false;
    await sidebar.locator('.activity-sidebar__feedback--error').filter({ hasText: 'Dream更新失败' }).getByRole('button').click(); await expect(sidebar.locator('[data-activity-key^="dream:"]')).toHaveAttribute('data-priority', '1');
    await sidebar.locator('.activity-sidebar__feedback--error').filter({ hasText: '定时任务更新失败' }).getByRole('button').click(); await expect(sidebar.locator('[data-activity-key="scheduled:running"]')).toHaveAttribute('data-priority', '0');
    expect(harness.mutations).toEqual([]); expect(harness.pageErrors).toEqual([]);
  } finally { await harness.close(); }
});

test('history paging retries preserve the next raw page after deletion and reject a delayed pre-delete reload', async ({ page }, testInfo) => {
  const fixture: Fixture = { threads: [...Array.from({ length: 55 }, (_, i) => chatRow(`recent-${i}`, NOW - 30000 - i)), ...Array.from({ length: 30 }, (_, i) => chatRow(`old-${i}`, NOW - 86400000 - i))], tasks: [], triggers: [], dreams: [] };
  const harness = await mountChat(page, testInfo, fixture, 'existing');
  try {
    await page.getByRole('button', { name: '活动视图', exact: true }).click(); const sidebar = page.locator('#chat-activity-sidebar');
    await expect(sidebar.locator('[data-activity-key^="chat:"]')).toHaveCount(55);
    await sidebar.getByRole('button', { name: '显示活动' }).click(); await sidebar.getByRole('menuitemcheckbox', { name: 'Chat', exact: true }).click(); await page.keyboard.press('Escape');
    const body = sidebar.locator('.activity-sidebar__body');
    await body.evaluate((node) => { node.scrollTop = 0; });
    await expect(sidebar.locator('[data-activity-key^="history:"]')).toHaveCount(20);
    expect(harness.reads.filter((read) => read.includes('limit=21')).map((read) => {
      const params = new URL(read, page.url()).searchParams;
      return { limit: Number(params.get('limit')), offset: Number(params.get('offset') ?? '0') };
    })).toEqual([{ limit: 21, offset: 0 }]);
    // Delete an item already consumed by history; the next request must start at 19, preserving the original lookahead item.
    await sidebar.locator('[data-activity-key="history:recent-0"]').hover(); await sidebar.locator('[data-activity-key="history:recent-0"]').getByRole('button', { name: '删除对话' }).click();
    await expect(sidebar.locator('[data-activity-key="history:recent-0"]')).toHaveCount(0);
    await expect(sidebar.locator('[data-activity-key="chat:recent-0"]')).toHaveCount(0);
    const loadMore = sidebar.getByRole('button', { name: '加载更多历史' });
    await expect(loadMore).toBeEnabled();
    fixture.failHistoryOffset = 19;
    // Scrolling to the button already requests a page and unmounts the button while pending.
    await body.evaluate((node) => { node.scrollTop = node.scrollHeight; });
    const historyError = sidebar.locator('.activity-sidebar__feedback--error').filter({ hasText: '历史暂时无法加载' }); await expect(historyError).toBeVisible();
    expect(harness.reads.filter((read) => read.includes('limit=21&offset=19'))).toHaveLength(1);
    await expect(sidebar.getByText('已显示全部会话')).toHaveCount(0);
    fixture.failHistoryOffset = undefined; await historyError.getByRole('button').click();
    await expect(sidebar.locator('[data-activity-key="history:recent-20"]')).toHaveCount(1);
    await expect(sidebar.locator('[data-activity-key="history:recent-0"]')).toHaveCount(0);
    expect(harness.reads.filter((read) => read.includes('limit=21&offset=19'))).toHaveLength(2);
    // A pre-delete reload response must not resurrect the row or overwrite its corrected consumed offset.
    await body.evaluate((node) => { node.scrollTop = 0; });
    let releaseHistory!: () => void; fixture.delayHistory = new Promise<void>((resolve) => { releaseHistory = resolve; });
    await sidebar.getByRole('button', { name: '刷新活动' }).click(); await expect(sidebar.getByText('正在加载历史…')).toBeVisible();
    await sidebar.locator('[data-activity-key="history:recent-1"]').hover(); await sidebar.locator('[data-activity-key="history:recent-1"]').getByRole('button', { name: '删除对话' }).click();
    await expect(sidebar.locator('[data-activity-key="history:recent-1"]')).toHaveCount(0);
    fixture.delayHistory = undefined; releaseHistory(); await expect(sidebar.getByText('正在加载历史…')).toHaveCount(0);
    await expect(sidebar.locator('[data-activity-key="history:recent-39"]')).toHaveCount(1);
    await loadMore.evaluate((node) => node.focus({ preventScroll: true }));
    await expect(loadMore).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(sidebar.locator('[data-activity-key="history:recent-40"]')).toHaveCount(1);
    expect(harness.reads.filter((read) => read.includes('limit=21&offset=38'))).toHaveLength(1);
    await expect(sidebar.locator('[data-activity-key="history:recent-21"]')).toHaveCount(1);
    await expect(sidebar.locator('[data-activity-key="history:recent-1"]')).toHaveCount(0);
    expect(harness.mutations).toEqual(['DELETE /api/claude-agent/threads/recent-0', 'DELETE /api/claude-agent/threads/recent-1']); expect(harness.pageErrors).toEqual([]);
  } finally { await harness.close(); }
});

test('390px drawer manages layered focus, one list scroll, cross-day ranges and stale responses while preserving existing Chat', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const fixture: Fixture = { threads: [chatRow('existing'), ...Array.from({ length: 50 }, (_, i) => chatRow(`old-${i}`, NOW - 86400000 - i))], tasks: [], triggers: [], dreams: [dreamRow()], showSubagent: true, fixedMountTime: true,
    dayTasks: (day) => [taskRow(day === '2026-10-07' ? 'yesterday' : 'today')] };
  const harness = await mountChat(page, testInfo, fixture, 'existing');
  try {
    await expect(page.getByText('已有正文保持不变。')).toBeVisible();
    const input = page.getByRole('textbox', { name: '聊天输入' }); await input.fill('保留草稿');
    const bell = page.getByRole('button', { name: '活动视图', exact: true }); await bell.click();
    const drawer = page.getByRole('dialog', { name: '活动', exact: true }); await expect(drawer).toHaveAttribute('aria-modal', 'true');
    await expect(drawer.locator('[data-activity-key="scheduled:yesterday"]')).toBeVisible();
    expect(harness.reads.some((read) => read.includes('local_date=2026-10-07'))).toBe(true);
    await expect(drawer.getByRole('heading', { name: '活动', exact: true })).toBeFocused();
    expect(await page.locator('main').evaluate((node: HTMLElement) => node.inert)).toBe(true);
    const box = await drawer.boundingBox(); expect(box!.x).toBe(0); expect(box!.width).toBe(390);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const body = drawer.locator('.activity-sidebar__body'); await body.evaluate((node) => { node.scrollTop = 180; });
    const top = await body.evaluate((node) => node.scrollTop);
    await drawer.getByRole('button', { name: '刷新活动' }).click(); await expect.poll(() => body.evaluate((node) => node.scrollTop)).toBe(top);
    await drawer.getByRole('button', { name: '显示活动' }).click();
    await expect(drawer.getByRole('menu', { name: '显示活动' })).toBeVisible();
    await expect(drawer.getByRole('menuitemcheckbox').first()).toBeFocused();
    await body.hover(); await page.mouse.wheel(0, 180);
    await expect(drawer.getByRole('menu', { name: '显示活动' })).toHaveCount(0);
    await expect(drawer).toBeVisible();
    await drawer.getByRole('button', { name: '显示活动' }).click();
    await expect(drawer.getByRole('menuitemcheckbox').first()).toBeFocused();
    await page.keyboard.press('Escape'); await expect(drawer.getByRole('button', { name: '显示活动' })).toBeFocused();
    await drawer.getByRole('button', { name: '搜索历史对话' }).click(); const search = page.getByRole('dialog', { name: '搜索历史对话' }); await expect(search.getByRole('textbox')).toBeFocused();
    await page.keyboard.press('Escape'); await expect(drawer.getByRole('button', { name: '搜索历史对话' })).toBeFocused();
    await drawer.getByRole('button', { name: '关闭活动' }).focus(); await page.keyboard.press('Shift+Tab'); expect(await input.evaluate((node) => node === document.activeElement)).toBe(false);
    await page.clock.setSystemTime(new Date(NOW)); await page.clock.runFor(3000); await expect(drawer.locator('[data-activity-key="scheduled:today"]')).toBeVisible();
    await expect(drawer.locator('[data-activity-key="scheduled:yesterday"]')).toHaveCount(0); await expect(drawer.locator('[data-activity-key="chat:existing"]')).toHaveCount(1);
    expect(harness.reads.some((read) => read.includes('local_date=2026-10-08'))).toBe(true);
    await mkdir('output/playwright', { recursive: true }); await page.screenshot({ path: 'output/playwright/priority-activity-mobile.png', fullPage: true });
    await page.keyboard.press('Escape'); await expect(bell).toBeFocused(); await expect(input).toHaveText('保留草稿'); await expect(page.getByText('已有正文保持不变。')).toBeVisible();
    expect(await page.locator('main').evaluate((node: HTMLElement) => node.inert)).toBe(false);
    // Reopening across a stopped clock/date cannot relabel yesterday's task cache as today's range.
    await page.clock.setSystemTime(new Date(NOW + 86400000)); await bell.click(); await expect(drawer.locator('[data-activity-key="scheduled:today"]')).toBeVisible();
    await expect(drawer.locator('[data-activity-key="chat:existing"]')).toHaveCount(0);
    expect(harness.mutations).toEqual([]); expect(harness.pageErrors).toEqual([]);
  } finally { await harness.close(); }
});

test('closed/hidden sessions reject delayed old pages, stop new activity scheduling and recover current sources', async ({ page }, testInfo) => {
  let releaseChat!: () => void; let releaseTasks!: () => void;
  const fixture: Fixture = { threads: [chatRow('old-response')], tasks: [taskRow('old-response')], triggers: [], dreams: [],
    delayChat: new Promise<void>((resolve) => { releaseChat = resolve; }), delayTasks: new Promise<void>((resolve) => { releaseTasks = resolve; }) };
  const harness = await mountChat(page, testInfo, fixture);
  try {
    const bell = page.getByRole('button', { name: '活动视图', exact: true }); await bell.click(); const sidebar = page.locator('#chat-activity-sidebar');
    await expect(sidebar.getByText('正在加载Chat…')).toBeVisible();
    await sidebar.getByRole('button', { name: '关闭活动' }).click(); const readsOnClose = harness.reads.filter((read) => read.includes('limit=50') || read.includes('scheduled-tasks/day')).length;
    await page.clock.runFor(90000); expect(harness.reads.filter((read) => read.includes('limit=50') || read.includes('scheduled-tasks/day')).length).toBe(readsOnClose);
    fixture.threads = [chatRow('new-response', NOW + 90000)]; fixture.tasks = [taskRow('new-response')]; fixture.delayChat = undefined; fixture.delayTasks = undefined;
    await bell.click(); await expect(sidebar.locator('[data-activity-key="chat:new-response"]')).toHaveCount(1);
    releaseChat(); releaseTasks(); await expect(sidebar.locator('[data-activity-key="chat:old-response"]')).toHaveCount(0); await expect(sidebar.locator('[data-activity-key="scheduled:old-response"]')).toHaveCount(0);
    await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); });
    const hiddenCount = harness.reads.filter((read) => read.includes('limit=50') || read.includes('scheduled-tasks/day')).length;
    await page.clock.runFor(90000); expect(harness.reads.filter((read) => read.includes('limit=50') || read.includes('scheduled-tasks/day')).length).toBe(hiddenCount);
    await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' }); document.dispatchEvent(new Event('visibilitychange')); });
    await expect.poll(() => harness.reads.filter((read) => read.includes('limit=50')).length).toBeGreaterThan(2);
    expect(harness.mutations).toEqual([]); expect(harness.pageErrors).toEqual([]);
  } finally { releaseChat(); releaseTasks(); await harness.close(); }
});

test('a delayed previous-day response cannot replace today while the recent window continues through midnight', async ({ page }, testInfo) => {
  let release!: () => void;
  const fixture: Fixture = { threads: [chatRow('before-midnight')], tasks: [], triggers: [], dreams: [dreamRow()], fixedMountTime: true,
    delayTasks: new Promise<void>((resolve) => { release = resolve; }),
    dayTasks: (day) => [taskRow(day === '2026-10-07' ? 'previous-day' : 'current-day')] };
  const harness = await mountChat(page, testInfo, fixture);
  try {
    await page.getByRole('button', { name: '活动视图', exact: true }).click(); const sidebar = page.locator('#chat-activity-sidebar');
    await expect.poll(() => harness.reads.some((read) => read.includes('scheduled-tasks/day') && read.includes('local_date=2026-10-07'))).toBe(true);
    fixture.delayTasks = undefined; await page.clock.setSystemTime(new Date(NOW)); await page.clock.runFor(3000);
    await expect(sidebar.locator('[data-activity-key="scheduled:current-day"]')).toHaveCount(1);
    expect(harness.reads.some((read) => read.includes('local_date=2026-10-08'))).toBe(true);
    release(); await expect(sidebar.locator('[data-activity-key="scheduled:previous-day"]')).toHaveCount(0);
    await expect(sidebar.locator('[data-activity-key="chat:before-midnight"]')).toHaveCount(1);
    await expect(sidebar.locator('[data-activity-key^="dream:"]')).toHaveCount(1);
    expect(harness.mutations).toEqual([]); expect(harness.pageErrors).toEqual([]);
  } finally { release(); await harness.close(); }
});


test('compact landing keeps the composer, explicit tab activation and paged history reachable', async ({page}, info) => {
  await page.setViewportSize({width: 320, height: 340});
  const fixture: Fixture = {
    threads: Array.from({length: 25}, (_, index) => chatRow('column-' + index, NOW - index * 1000)),
    tasks: [], triggers: [], dreams: [dreamRow()], failDelete: true,
  };
  const harness = await mountChat(page, info, fixture);
  try {
    const home = page.locator('.chat-home');
    const editor = home.getByRole('textbox', {name: '聊天输入'});
    await editor.fill('保留这段草稿');
    const historyTab = home.getByRole('tab', {name: '聊天历史'});
    const dreamTab = home.getByRole('tab', {name: /Dream/});
    await historyTab.focus();
    await page.keyboard.press('End');
    await expect(dreamTab).toBeFocused();
    await expect(historyTab).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Enter');
    await expect(home.getByRole('tabpanel', {name: /Dream/}).getByRole('link', {name: /Dream 工作/})).toBeVisible();
    await page.keyboard.press('ArrowLeft');
    await expect(historyTab).toBeFocused();
    await expect(dreamTab).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('Space');
    const panel = home.getByRole('tabpanel', {name: '聊天历史'});
    const list = panel.locator('.chat-history');
    await expect(list.locator('.chat-history-row')).toHaveCount(20);
    expect(await list.evaluate(node => node.clientHeight > 0 && node.scrollHeight > node.clientHeight)).toBe(true);
    expect(await home.evaluate(node => node.scrollHeight > node.clientHeight && node.scrollWidth <= node.clientWidth)).toBe(true);
    const dock = home.locator('.ai-input-dock[data-mode="full"]');
    const dockBox = await dock.boundingBox(), panelBox = await panel.boundingBox();
    expect(dockBox!.x).toBeCloseTo(panelBox!.x, 0);
    expect(dockBox!.width).toBeCloseTo(panelBox!.width, 0);
    await list.locator('.chat-history-row__open').first().focus();
    await page.keyboard.press('Tab');
    const remove = list.getByRole('button', {name: '删除对话 · 对话 column-0', exact: true});
    await expect(remove).toBeFocused();
    await expect(remove).toHaveCSS('opacity', '1');
    await page.keyboard.press('Enter');
    await expect(list.getByRole('alert')).toContainText('对话删除失败');
    await expect(remove).toBeEnabled();
    fixture.failDelete = false;
    await remove.click();
    await expect(remove).toHaveCount(0);
    await expect(list.locator('.chat-history-row__open').first()).toBeFocused();
    await list.evaluate(node => {node.scrollTop = node.scrollHeight;});
    await expect(list.locator('.chat-history-row')).toHaveCount(24);
    await expect(list.getByRole('button', {name: '对话 column-24', exact: true})).toBeVisible();
    await expect(editor).toHaveText('保留这段草稿');
    expect(harness.mutations).toEqual(['DELETE /api/claude-agent/threads/column-0', 'DELETE /api/claude-agent/threads/column-0']);
    expect(harness.pageErrors).toEqual([]);
  } finally {await harness.close();}
});

test('full-screen activity clears the workspace bottom bar through search, dismissal and thread selection', async ({page}, info) => {
  await page.setViewportSize({width:320, height:460});
  const harness = await mountChat(page, info, {
    withWorkspaceLayout: true,
    threads: Array.from({length: 16}, (_, index) => chatRow('compact-' + index, NOW - (index + 1) * 60000)),
    tasks: [], triggers: [], dreams: [],
  });
  try {
    const bar = page.locator('.story-workspace-layout__sidebar');
    const trigger = page.getByRole('button', {name:'活动视图', exact:true});
    const drawer = page.locator('#chat-activity-sidebar');
    await expect(bar).toBeVisible();
    await expect(bar).toHaveCSS('width','320px');
    await trigger.click();
    await expect(drawer).toHaveAttribute('aria-modal','true');
    await expect(bar).toHaveCSS('visibility','hidden');
    const search = drawer.getByRole('button', {name:'搜索历史对话'});
    await search.click();
    await expect(page.getByRole('dialog', {name:'搜索历史对话'})).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(search).toBeFocused();
    await expect(bar).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await expect(bar).toBeVisible();
    await trigger.click();
    await expect(bar).toHaveCSS('visibility','hidden');
    const last = drawer.locator('[data-activity-key="history:compact-15"] .activity-sidebar__row-main');
    await expect(last).toBeVisible();
    await drawer.locator('.activity-sidebar__body').evaluate(node => {node.scrollTop = node.scrollHeight;});
    await expect(last).toBeInViewport({ratio:1});
    await last.click();
    await expect(drawer).toHaveCount(0);
    await expect(page.getByText('已有正文保持不变。')).toBeVisible();
    await expect(bar).toBeVisible();
    expect(harness.mutations).toEqual([]);
    expect(harness.pageErrors).toEqual([]);
  } finally {await harness.close();}
});

test('activity follows workspace width and the last menu item remains reachable on short screens', async ({page}, info) => {
  await page.setViewportSize({width: 1120, height: 210});
  const harness = await mountChat(page, info, {
    threads: Array.from({length: 12}, (_, index) => chatRow('activity-' + index)),
    tasks: [taskRow('today')], triggers: [], dreams: [],
  });
  try {
    const workspace = page.locator('.chat-view');
    await workspace.evaluate(node => {node.style.width = '520px';});
    const trigger = page.getByRole('button', {name: '活动视图', exact: true});
    await trigger.click();
    const drawer = page.locator('#chat-activity-sidebar');
    await expect(drawer).toHaveAttribute('aria-modal', 'true');
    const body = drawer.locator('.activity-sidebar__body');
    await expect(drawer.locator('[data-activity-key="chat:activity-0"]')).toBeVisible();
    expect(await body.evaluate(node => node.clientHeight > 0 && node.scrollHeight > node.clientHeight)).toBe(true);
    const filters = drawer.getByRole('button', {name: '显示活动'});
    await filters.click();
    const choices = drawer.getByRole('menuitemcheckbox');
    await expect(choices.first()).toBeFocused();
    await page.keyboard.press('End');
    await expect(choices.last()).toBeFocused();
    await expect(choices.last()).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(filters).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await workspace.evaluate(node => {node.style.width = '100%';});
    await trigger.click();
    await expect(drawer).not.toHaveAttribute('aria-modal', 'true');
    await drawer.locator('[data-activity-key="scheduled:today"] button').click();
    await expect(page.locator('.scheduled-task-detail')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    expect(harness.mutations).toEqual([]);
    expect(harness.pageErrors).toEqual([]);
  } finally {await harness.close();}
});

for (const scenario of ['switch', 'select-deleted', 'change-account'] as const) {
  test('delayed deletion uses the current conversation and original account · ' + scenario, async ({page}, info) => {
    let release!: () => void;
    const fixture: Fixture = {
      fixedMountTime: true, threads: [chatRow('a'), chatRow('b')], tasks: [], triggers: [], dreams: [],
      delayDelete: new Promise<void>(resolve => {release = resolve;}),
    };
    const harness = await mountChat(page, info, fixture, scenario === 'select-deleted' ? 'b' : 'a');
    try {
      const bell = page.getByRole('button', {name:'活动视图', exact:true});
      const sidebar = page.locator('#chat-activity-sidebar');
      const rowA = sidebar.locator('[data-activity-key="chat:a"]');
      const rowB = sidebar.locator('[data-activity-key="chat:b"]');
      const remove = rowA.getByRole('button', {name:/删除对话/});
      const body = page.getByText('已有正文保持不变。');
      await expect(body).toBeVisible();
      await bell.click();
      await rowA.hover();
      await remove.click();
      const writes = ['DELETE /api/claude-agent/threads/a'];
      await expect.poll(() => harness.mutations).toEqual(writes);
      await expect(remove).toBeDisabled();
      if (scenario === 'change-account') {
        await page.evaluate(async () => {
          const modulePath = '/app/_dream/lib/browserSession.ts';
          const {loadBrowserSession} = await import(modulePath);
          await loadBrowserSession(async () => Response.json({
            user: {id:'2', email:'second@example.invalid', display_name:null, avatar_url:null, role:'user', created_at:null},
            csrf_token:'y'.repeat(43),
          }));
        });
        release();
        await expect(remove).toBeEnabled();
        await expect(rowA.locator('.activity-sidebar__row-main')).toHaveAttribute('aria-current', 'page');
        await expect(sidebar.getByRole('alert')).toHaveCount(0);
        await expect(body).toBeVisible();
      } else {
        const next = scenario === 'switch' ? 'b' : 'a';
        await (next === 'b' ? rowB : rowA).locator('.activity-sidebar__row-main').click();
        await expect(sidebar).toHaveCount(0);
        await expect.poll(() => harness.reads.some(path => path.startsWith('/api/claude-agent/threads/' + next + '/messages'))).toBe(true);
        await expect(body).toBeVisible();
        const draft = page.getByRole('textbox', {name:'聊天输入'});
        await draft.fill('当前对话的未发送内容');
        release();
        if (next === 'b') {
          await bell.click();
          await expect(rowA).toHaveCount(0);
          await expect(rowB.locator('.activity-sidebar__row-main')).toHaveAttribute('aria-current', 'page');
          await sidebar.getByRole('button', {name:'关闭活动'}).click();
          await expect(body).toBeVisible();
          await expect(draft).toHaveText('当前对话的未发送内容');
        } else {
          await expect(page.locator('.chat-home')).toBeVisible();
          await expect(page.getByRole('button', {name:'对话 a', exact:true})).toHaveCount(0);
          await expect(page.getByRole('button', {name:'对话 b', exact:true})).toBeVisible();
          await expect(body).toHaveCount(0);
        }
      }
      expect(harness.mutations).toEqual(writes);
      expect(harness.pageErrors).toEqual([]);
    } finally {release(); await harness.close();}
  });
}

function landingFixture(type: Deck['agent_type'], withAgent = true): Fixture {
  const id = 'launch-deck';
  return {
    threads: [], tasks: [], triggers: [], dreams: [], fixedMountTime: true,
    landingDeck: {
      id, name:'故事', enabled:true, is_system:false, agent_type:type, agent_type_revision:1,
      voices: withAgent ? [{
        id:'launch-writer', deck_id:id, name:'编剧', enabled:true, is_system:false,
        icon:'brain', color:'blue', system_prompt:'fixture',
      }] : [],
    },
  };
}

test('failed thread creation retains the upload and sends it only on explicit retry', async ({page}, info) => {
  const harness = await mountChat(page, info, landingFixture('chat'));
  try {
    const creations: unknown[] = [], turns: unknown[] = [];
    let uploads = 0;
    await page.route('**/api/storage/upload', route => {
      uploads++;
      return route.fulfill({json:{key:'fixture/scene.txt'}});
    });
    await page.route('**/api/claude-agent/threads', route => {
      if (route.request().method() !== 'POST') return route.fallback();
      creations.push(route.request().postDataJSON());
      return creations.length === 1
        ? route.fulfill({status:503, json:{detail:'Unavailable'}})
        : route.fulfill({status:201, json:{thread_id:'retry-thread'}});
    });
    await page.route('**/api/claude-agent', route => {
      turns.push(route.request().postDataJSON());
      return route.fulfill({contentType:'text/event-stream', body:'event: finish\ndata: {"finishReason":"stop"}\n\n'});
    });
    const home = page.locator('.chat-home');
    const draft = home.getByRole('textbox', {name:'聊天输入'});
    const submit = home.getByRole('button', {name:'发送消息'});
    await expect(home.locator('.composer-tools-trigger')).toContainText('编剧');
    await draft.fill('重试场景');
    await home.locator('.ai-input-dock > input[type=file]').evaluate(input => {
      const transfer = new DataTransfer();
      transfer.items.add(new File(['scene'], 'scene.txt', {type:'text/plain'}));
      (input as HTMLInputElement).files = transfer.files;
      input.dispatchEvent(new Event('change', {bubbles:true}));
    });
    const remove = home.getByRole('button', {name:'删除文件 scene.txt'});
    await expect(remove).toBeEnabled();
    await submit.click();
    await expect(home.locator('.chat-home__error')).toHaveText('创建对话失败，请稍后再试。');
    await expect(draft).toHaveText('重试场景');
    await expect(remove).toBeEnabled();
    const context = {deckId:'launch-deck', voiceId:'launch-writer'};
    expect(creations).toEqual([context]);
    expect(turns).toEqual([]);
    await submit.click();
    await expect(home).toHaveCount(0);
    await expect.poll(() => turns.length).toBe(1);
    expect(turns[0]).toMatchObject({
      ...context, id:'retry-thread',
      message:{role:'user', parts:[{type:'file',filename:'scene.txt'}, {type:'text', text:'重试场景'}]},
      attachments:[{filename:'scene.txt', storageKey:'fixture/scene.txt', mediaType:'text/plain'}],
    });
    expect(uploads).toBe(1);
    expect(creations).toEqual([context, context]);
    expect(harness.mutations).toEqual([]);
    expect(harness.pageErrors).toEqual([]);
  } finally {await harness.close();}
});

test('Chat checks the saved type before sending and opens the accepted Dream without an ordinary turn', async ({page}, info) => {
  const fixture = landingFixture('chat');
  const harness = await mountChat(page, info, fixture);
  try {
    const home = page.locator('.chat-home');
    await expect(home.locator('.composer-tools-trigger')).toContainText('编剧');
    fixture.landingDeck!.agent_type = 'dream';
    const runId = 'run_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
    const launches: unknown[] = [];
    await page.route('**/api/story-workspace/dream-runs/start', route => {
      launches.push(route.request().postDataJSON());
      return route.fulfill({status:201, json:{workflowRunId:runId, threadId:'accepted-thread'}});
    });
    await home.getByRole('textbox', {name:'聊天输入'}).fill('雨夜，两个陌生人在末班车上重逢。');
    await home.getByRole('button', {name:'发送消息'}).click();
    await expect(page).toHaveURL(new RegExp('/story-workspace/dream[?]run=' + runId + '$'));
    expect(launches).toEqual([{
      deckId:'launch-deck', agentId:'launch-writer', goal:'雨夜，两个陌生人在末班车上重逢。', idempotencyKey:expect.stringMatching(/^dream_/),
    }]);
    expect(harness.mutations).toEqual([]);
    expect(harness.pageErrors).toEqual([]);
  } finally {await harness.close();}
});

test('a disabled Dream selection keeps the draft and never falls back to ordinary Chat', async ({page}, info) => {
  const fixture = landingFixture('dream');
  const harness = await mountChat(page, info, fixture);
  try {
    const home = page.locator('.chat-home');
    await expect(home.locator('.composer-tools-trigger')).toContainText('编剧');
    fixture.landingDeck!.voices![0].enabled = false;
    const draft = home.getByRole('textbox', {name:'聊天输入'});
    await draft.fill('一场雨');
    await home.getByRole('button', {name:'发送消息'}).click();
    await expect(home.locator('.chat-home__error')).toBeVisible();
    await expect(draft).toHaveText('一场雨');
    expect(harness.mutations).toEqual([]);
  } finally {await harness.close();}
});

test('Dream rejection keeps the goal, retry reuses the key and blocked navigation exposes the accepted run', async ({page}, info) => {
  const harness = await mountChat(page, info, landingFixture('dream'));
  const runId = 'run_aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
  try {
    const attempts: Record<string, unknown>[] = [];
    await page.route('**/api/story-workspace/dream-runs/start', route => {
      attempts.push(route.request().postDataJSON());
      return attempts.length === 1
        ? route.fulfill({status:503, json:{error_code:'UNAVAILABLE'}})
        : route.fulfill({status:201, json:{workflowRunId:runId, threadId:'accepted-thread'}});
    });
    const home = page.locator('.chat-home');
    const goal = home.getByRole('textbox', {name:'聊天输入'});
    const submit = home.getByRole('button', {name:'发送消息'});
    await expect(home.locator('.composer-tools-trigger')).toContainText('编剧');
    await goal.fill('重试这个目标');
    await submit.click();
    await expect(home.locator('.chat-home__error')).toHaveText('Story Workspace 请求失败（503）');
    await expect(goal).toHaveText('重试这个目标');
    expect(attempts).toHaveLength(1);
    expect(attempts[0]).toEqual({
      deckId:'launch-deck', agentId:'launch-writer', goal:'重试这个目标', idempotencyKey:expect.stringMatching(/^dream_/),
    });
    const href = '/story-workspace/dream?run=' + runId;
    await page.evaluate(target => {
      const push = history.pushState.bind(history);
      history.pushState = (state, title, url) => {
        if (url === target) throw new DOMException('Blocked navigation', 'SecurityError');
        push(state, title, url);
      };
    }, href);
    await submit.click();
    await expect(page.getByRole('link', {name:'Dream 已启动，打开工作台'})).toHaveAttribute('href', href);
    await expect(home).toHaveCount(0);
    await expect(page.getByText('已有正文保持不变。')).toBeVisible();
    await expect(page.getByRole('textbox', {name:'聊天输入'})).not.toContainText('重试这个目标');
    expect(attempts).toEqual([attempts[0], attempts[0]]);
    expect(harness.mutations).toEqual([]);
    expect(harness.pageErrors).toEqual([]);
  } finally {await harness.close();}
});

test('a missing Dream Agent rejects both launch entry points without losing the draft', async ({page}, info) => {
  const harness = await mountChat(page, info, landingFixture('dream', false));
  try {
    const home = page.locator('.chat-home');
    const draft = home.getByRole('textbox', {name:'聊天输入'});
    await expect(home.locator('.composer-tools-trigger')).toBeEnabled();
    await draft.fill('保留我的创作目标');
    await home.getByRole('button', {name:'撰写或编辑', exact:true}).click();
    await expect(home.locator('.chat-home__error')).toHaveText('请先在 Dream 卡片结构中选择一个 Agent。');
    await home.getByRole('button', {name:'发送消息'}).click();
    await expect(home.locator('.chat-home__error')).toHaveText('请先在 Dream 卡片结构中选择一个 Agent。');
    await expect(draft).toHaveText('保留我的创作目标');
    expect(harness.mutations).toEqual([]);
    expect(harness.pageErrors).toEqual([]);
  } finally {await harness.close();}
});
