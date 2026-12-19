// [Input] Canonical root Next Web Shell with deterministic browser-only auth and boot API fixtures.
// [Output] Focused URL, login, direct-load, and refresh regression for the client-only compatibility shell.
// [Pos] task_411-01 provider-free browser gate; it mutates no backend, database, model, or business artifact.
// [Sync] 2026-12-20: Verify password form handoff and restored Web sessions across reload and direct Dream entry.
// [Sync] 2026-09-05: cover the Vite-to-root-Next default-entry migration with system Chrome.

import { expect, test } from '@playwright/test';
import { composerModels } from './fixtures/chatComposerApi';
import { expectWebSession, installWebSession } from './fixtures/webSession';

const WEB_BASE = process.env.E2E_WEB_BASE ?? 'http://127.0.0.1:5173';

test.use({ channel: 'chrome', serviceWorkers: 'block' });

test('root Next shell preserves login, canonical URL, direct load, and refresh', async ({ page }) => {
  const diagnostics: string[] = [];
  const unexpectedApiRequests: string[] = [];
  const email = 'root-next-shell@example.test';
  const password = 'root-next-shell-password';
  let passwordSubmissions = 0;
  const base = new URL(WEB_BASE);
  expect(['127.0.0.1', 'localhost', '[::1]']).toContain(base.hostname);
  const successfulRefresh = () => page.waitForResponse(response =>
    response.url() === base.origin + '/auth/refresh' && response.ok());
  const knownExternal = (url: string) => (
    url.includes('react-grab.com')
    || url.includes('fonts.googleapis.com')
    || url.includes('fonts.gstatic.com')
  );

  page.on('console', (message) => {
    if (message.type() === 'error' && !knownExternal(message.text())) {
      diagnostics.push(`console: ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => diagnostics.push(`pageerror: ${error.message}`));
  page.on('requestfailed', (request) => {
    const requestPath = new URL(request.url()).pathname;
    const expectedNavigationAbort = (
      request.failure()?.errorText === 'net::ERR_ABORTED'
      && ['/api/sessions/events', '/api/story-workspace/dream-runs'].includes(requestPath)
    );
    if (!knownExternal(request.url()) && !expectedNavigationAbort) {
      diagnostics.push(`${request.failure()?.errorText ?? 'request failed'} ${request.url()}`);
    }
  });

  await page.route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== base.origin) return route.abort('blockedbyclient');
    if (/^\/(auth|api)(\/|$)/.test(url.pathname)) {
      unexpectedApiRequests.push(`${request.method()} ${url.pathname}`);
      return route.fulfill({status: 501, json: {detail: 'Unexpected fixture request'}});
    }
    return route.continue();
  });
  await installWebSession(page, WEB_BASE, {
    id: '41101', email, display_name: 'Root Next Shell', avatar_url: null, role: 'user', created_at: null,
  }, {
    loginPath: '/',
    onLogin(request) {
      const form = new URLSearchParams(request.postData() ?? '');
      expect(form.get('email')).toBe(email);
      expect(form.get('password')).toBe(password);
      expect(form.get('mode')).toBe('login');
      passwordSubmissions++;
    },
  });
  await page.route(`${WEB_BASE}/api/**`, async (route) => {
    const request = route.request();
    const requestPath = new URL(request.url()).pathname;
    if (requestPath === '/api/gateway/models' && request.method() === 'GET') {
      await expectWebSession(request);
      return route.fulfill({ json: { data: composerModels, defaultModelAlias: composerModels[0].modelAlias } });
    }
    if (requestPath === '/api/connectors' && request.method() === 'GET') {
      return route.fulfill({json: []});
    }
    if (requestPath === '/api/claude-agent/skill-commands' && request.method() === 'GET') {
      return route.fulfill({json: {commands: []}});
    }
    if (requestPath === '/api/reports/history' && request.method() === 'GET') {
      return route.fulfill({json: {reports: [], next_cursor: null}});
    }
    if (requestPath === '/api/preferences') {
      await route.fulfill({ json: { first_login_completed: true, timezone: 'UTC' } });
      return;
    }
    if (requestPath === '/api/default-voices') {
      await route.fulfill({ json: {} });
      return;
    }
    if (requestPath === '/api/storage') {
      await route.fulfill({ json: { type: 'unknown', supportsDirectUpload: false, isConfigured: true } });
      return;
    }
    if (requestPath === '/api/system-config') {
      await route.fulfill({ json: { data: { im_full_access_enabled: false, workspace_enabled: false } } });
      return;
    }
    if (requestPath === '/api/sessions') {
      await route.fulfill({ json: request.method() === 'GET' ? { sessions: [] } : { ok: true } });
      return;
    }
    if (requestPath === '/api/sessions/range') {
      await route.fulfill({ json: { sessions: [] } });
      return;
    }
    if (requestPath === '/api/sessions/events') {
      await route.fulfill({ contentType: 'text/event-stream', body: ': connected\n\n' });
      return;
    }
    if (requestPath === '/api/pictures/range') {
      await route.fulfill({ json: { pictures: [] } });
      return;
    }
    if (requestPath === '/api/decks' || requestPath === '/api/decks/catalog') {
      await route.fulfill({ json: { decks: [] } });
      return;
    }
    if (requestPath === '/api/decks/defaults/reconcile' && request.method() === 'POST') {
      await route.fulfill({ json: { deck_id: null, reconciled: false, reason: 'default_not_found' } });
      return;
    }
    if (requestPath === '/api/claude-agent/threads') {
      await route.fulfill({ json: { threads: [] } });
      return;
    }
    if (requestPath === '/api/story-workspace/dream-runs') {
      await route.fulfill({ json: { runs: [] } });
      return;
    }
    if (requestPath === '/api/reports') {
      await route.fulfill({ json: { reports: [] } });
      return;
    }
    if (requestPath === '/api/reflections/latest') {
      await route.fulfill({ json: { task: null, results: [] } });
      return;
    }
    unexpectedApiRequests.push(`${request.method()} ${requestPath}`);
    await route.fulfill({ json: {} });
  });

  await page.goto(WEB_BASE);
  await expect(page.getByRole('heading', { name: 'Welcome Back' })).toBeVisible();
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await Promise.all([successfulRefresh(), page.getByRole('button', { name: 'Login', exact: true }).click()]);

  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/chat`);
  await expect(page.getByRole('textbox', { name: 'Chat input' })).toBeVisible();

  await Promise.all([successfulRefresh(), page.reload()]);
  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/chat`);
  await expect(page.getByRole('textbox', { name: 'Chat input' })).toBeVisible();

  await Promise.all([successfulRefresh(), page.goto(`${WEB_BASE}/story-workspace/dream`)]);
  await expect(page).toHaveURL(`${WEB_BASE}/story-workspace/dream`);
  await expect(page.getByRole('navigation', { name: 'Story Workspace 导航' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Story Workspace 导航' })
    .getByRole('button', { name: 'Dream', exact: true })).toHaveAttribute('aria-current', 'page');
  expect(passwordSubmissions).toBe(1);

  expect(unexpectedApiRequests).toEqual([]);
  expect(diagnostics).toEqual([]);
});
