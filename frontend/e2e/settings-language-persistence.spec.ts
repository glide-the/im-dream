// [Sync] 2026-12-27: Check direct issuance after AI models, search, exit and deep-link reload.
// [Sync] 2026-12-26: test token lifecycle in the mounted General settings and authenticated transport.
// [Sync] 2026-12-19: Verify the mounted Web host, root theme listener and full-height paper after system changes.
// [Sync] 2026-12-19: Match authenticated default Voice and bulk Deck catalog reads across login, reload and migration.
// [Sync] 2026-12-18: Exercise rejected device writes, ordered General PUTs, explicit retry and persistence on reload.
// [Input] Production Next shell, App, Settings, auth forms and intercepted public boot/import DTOs.
// [Output] Regression receipts for language/theme retention after login, repeated reloads and migration cleanup.
// [Pos] Provider-free browser contract; all auth/API requests are intercepted before the first navigation.
// [Sync] 2026-10-07: cover completed-account login, successful migration, skip and failed-marker recovery.
// Business impact: only browser language/theme and fixture-owned local data change. Project, Episode,
// canonical Artifacts, Run-private publication, after-turn Hook, shared Thread and PostgreSQL are out of scope.

import { expect, test, type Page } from '@playwright/test';
import { STORAGE_KEYS } from '../app/_dream/constants/storageKeys';

const WEB_BASE = process.env.E2E_WEB_BASE ?? 'http://localhost:5173';
const SETTINGS_URL = `${WEB_BASE}/story-workspace/settings`;
test.use({ channel: 'chrome', viewport: { width: 1440, height: 900 } });

async function fixture(page: Page, completed = true, markerFailsOnce = false) {
  let authenticated = false;
  let firstLoginCompleted = completed;
  let markerPendingFailure = markerFailsOnce;
  const diagnostics: string[] = [];
  const mutations: string[] = [];
  const external = (url: string) => /react-grab\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(url);
  page.on('console', (message) => {
    const expectedNoSession = new URL(message.location().url || WEB_BASE).pathname === '/auth/session'
      && message.text().includes('401 (Unauthorized)');
    const expectedMarkerFailure = markerFailsOnce
      && new URL(message.location().url || WEB_BASE).pathname === '/api/mark-first-login-completed'
      && message.text().includes('503 (Service Unavailable)');
    if (message.type() === 'error' && !external(message.text()) && !expectedNoSession && !expectedMarkerFailure) {
      diagnostics.push(`console: ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => diagnostics.push(`pageerror: ${error.message}`));
  page.on('requestfailed', (request) => {
    const path = new URL(request.url()).pathname;
    const navigationAbort = request.failure()?.errorText === 'net::ERR_ABORTED'
      && ['/auth/options', '/api/sessions/events', '/api/story-workspace/dream-runs'].includes(path);
    if (!external(request.url()) && !navigationAbort) diagnostics.push(`request: ${request.url()}`);
  });
  await page.route('**/react-grab/**', (route) => route.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.route('**/auth/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/auth/session') {
      await route.fulfill(authenticated ? { json: {
        user: { id: '20261007', email: 'language@example.test', display_name: 'Language QA',
          avatar_url: null, role: 'user', created_at: '2026-10-07T00:00:00Z' },
      } } : { status: 401, json: {} });
    } else if (path === '/auth/options') {
      await route.fulfill({ json: { password_action: `${WEB_BASE}/auth/language-fixture`,
        google_action: `${WEB_BASE}/auth/language-fixture` } });
    } else if (path === '/auth/language-fixture') {
      authenticated = true;
      // Admin's redirect supplies a one-time handoff. Dream owns refresh and durable storage.
      await route.fulfill({contentType: 'text/html', body: `<script>
        sessionStorage.setItem('ink-dream-web-oauth', JSON.stringify({refresh_token:'language-fixture'}));
        location.replace('/story-workspace/settings');
      </script>`});
    } else if (path === '/auth/refresh') {
      expect(route.request().postDataJSON()).toEqual({refresh_token:'language-fixture'});
      await route.fulfill(authenticated
        ? {json:{access_token:'language-access',refresh_token:'language-fixture',expires_at:Date.UTC(2035,0,1)}}
        : {status:401,json:{}});
    } else if (path === '/auth/logout') {
      authenticated = false;
      await route.fulfill({ json: { success: true } });
    } else {
      diagnostics.push(`unexpected auth ${path}`);
      await route.fulfill({ status: 501, json: {} });
    }
  });
  await page.route('**/api/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (request.method() !== 'GET') mutations.push(`${request.method()} ${path}`);
    if (path === '/api/preferences') {
      await route.fulfill({ json: { first_login_completed: firstLoginCompleted ? 1 : 0, timezone: 'UTC' } });
    } else if (path === '/api/mark-first-login-completed') {
      if (markerPendingFailure) {
        markerPendingFailure = false;
        await route.fulfill({ status: 503, json: { detail: 'Fixture marker unavailable' } });
      } else {
        firstLoginCompleted = true;
        await route.fulfill({ json: { success: true } });
      }
    } else if (path === '/api/import-local-data') {
      await route.fulfill({ json: { success: true, imported: { sessions: 0, pictures: 0, preferences: 1, reports: 0 } } });
    } else if (path === '/api/sessions/events') {
      await route.fulfill({ contentType: 'text/event-stream', body: ': connected\n\n' });
    } else if (path === '/api/sessions' || path === '/api/sessions/range') {
      await route.fulfill({ json: { sessions: [] } });
    } else if (path === '/api/system-config') {
      await route.fulfill({ json: { data: { workspace_enabled: false } } });
    } else if (path === '/api/storage') {
      await route.fulfill({ json: { type: 'unknown', supportsDirectUpload: false, isConfigured: true } });
    } else if (request.method() === 'GET' && (path === '/api/default-voices' || path === '/api/decks/catalog')) {
      expect(authenticated).toBe(true);
      const headers = await request.allHeaders();
      expect(headers.authorization).toBe('Bearer language-access');
      expect(headers['x-ink-csrf']).toBeUndefined();
      await route.fulfill({ json: path === '/api/decks/catalog' ? { decks: [] } : {} });
    } else if (request.method() === 'GET') {
      await route.fulfill({ json: path === '/api/decks' ? { decks: [] }
        : path === '/api/claude-agent/threads' ? { threads: [] }
          : path === '/api/story-workspace/dream-runs' ? { runs: [] } : {} });
    } else {
      diagnostics.push(`unexpected API ${request.method()} ${path}`);
      await route.fulfill({ status: 501, json: {} });
    }
  });
  return { diagnostics, mutations };
}

async function login(page: Page) {
  await expect(page.getByRole('heading', { name: 'Welcome Back' })).toBeVisible();
  await page.getByLabel('Email', { exact: true }).fill('language@example.test');
  await page.getByLabel('Password', { exact: true }).fill('fixture-password');
  await page.getByRole('button', { name: 'Login', exact: true }).click();
  await expect(page).toHaveURL(SETTINGS_URL);
  await expect(page.locator('#settings-general')).toBeVisible();
}

async function assertPreferences(page: Page, language: 'en' | 'zh') {
  await expect(page.locator('#story-workspace-language').getByRole('button', {
    name: language === 'zh' ? /^中文/ : /^English/, includeHidden: true,
  })).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => page.evaluate((keys) => ({
    language: localStorage.getItem(keys.LANGUAGE), theme: localStorage.getItem(keys.THEME),
  }), STORAGE_KEYS)).toEqual({ language, theme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
}

test('General keeps failed writes local, serializes account changes and retries the latest preference', async ({page}) => {
  const state = await fixture(page);
  await page.goto(SETTINGS_URL);
  await login(page);
  const values: string[] = [];
  let release: () => void = () => {};
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/system-config', async route => {
    if (route.request().method() !== 'PUT') return route.fallback();
    const body = route.request().postDataJSON();
    values.push(body.theme);
    expect(body).toEqual({theme: body.theme});
    const requestNumber = values.length;
    if (requestNumber === 1) await held;
    await route.fulfill({status: requestNumber === 2 ? 503 : 200, json: {}});
  });
  await page.evaluate(key => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key) {
        Storage.prototype.setItem = write;
        throw new DOMException('Fixture device write refused', 'QuotaExceededError');
      }
      return write.call(this, name, value);
    };
  }, STORAGE_KEYS.THEME);
  const field = page.locator('.story-workspace-settings__theme-field');
  const dark = field.getByRole('button', {name:'Dark', exact:true});
  const light = field.getByRole('button', {name:'Light', exact:true});
  const retry = field.getByRole('button', {name:'Retry', exact:true});
  await dark.click();
  await expect(field.getByRole('alert')).toHaveText('Display preference could not be saved. Please try again.');
  await expect(dark).toHaveAttribute('aria-pressed', 'false');
  expect(values).toEqual([]);
  await retry.click();
  await expect.poll(() => values).toEqual(['dark']);
  await light.click();
  await expect(light).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(values).toEqual(['dark']);
  release();
  await expect(field.getByRole('alert')).toHaveText('Appearance is applied on this device. The account save could not be confirmed.');
  expect(values).toEqual(['dark','light']);
  await expect(light).toHaveAttribute('aria-pressed','true');
  await retry.click();
  await expect.poll(()=>values).toEqual(['dark','light','light']);
  await expect(field.getByRole('alert')).toHaveCount(0);
  await page.reload();
  await expect(light).toHaveAttribute('aria-pressed','true');
  expect(values).toEqual(['dark','light','light']);
  expect(state.diagnostics).toEqual([expect.stringMatching(/^console: .*503 \(Service Unavailable\)/)]);
});

test('language and theme survive repeated loads and visible sign out / sign in', async ({ page }) => {
  const state = await fixture(page);
  await page.goto(SETTINGS_URL);
  await login(page);
  await page.locator('#story-workspace-language').getByRole('button', { name: /^中文/ }).click();
  await page.getByRole('button', { name: /^(Dark|深色)$/ }).click();
  await assertPreferences(page, 'zh');
  await page.evaluate((keys) => {
    localStorage.setItem(keys.META_PROMPT, 'Completed-account cache');
    localStorage.setItem(keys.SELECTED_FRIEND, 'Fixture friend cache');
  }, STORAGE_KEYS);
  for (let load = 0; load < 2; load++) {
    await page.reload();
    await assertPreferences(page, 'zh');
    await expect.poll(() => page.evaluate((keys) => [
      localStorage.getItem(keys.META_PROMPT), localStorage.getItem(keys.SELECTED_FRIEND),
    ], STORAGE_KEYS)).toEqual([null, null]);
  }
  // The Settings surface hides the global user menu; open Chat to sign out through it.
  await page.goto(`${WEB_BASE}/story-workspace/chat`);
  await page.getByRole('button', { name: '打开用户菜单' }).click();
  await page.getByRole('menuitem', { name: '退出登录', exact: true }).click();
  await login(page);
  await assertPreferences(page, 'zh');
  await page.locator('#story-workspace-language').getByRole('button', { name: /^English/ }).click();
  await page.reload();
  await assertPreferences(page, 'en');
  expect(state.diagnostics).toEqual([]);
});

for (const action of ['导入数据', '跳过'] as const) {
  test(`${action} retains language/theme and removes completed local data`, async ({ page }) => {
    const state = await fixture(page, false);
    await page.goto(SETTINGS_URL);
    // Seed once before the visible login; a reload must restore production storage itself.
    await page.evaluate((keys) => {
      localStorage.setItem(keys.LANGUAGE, 'zh'); localStorage.setItem(keys.THEME, 'dark');
      localStorage.setItem(keys.META_PROMPT, 'Fixture local preference');
    }, STORAGE_KEYS);
    await login(page);
    await expect(page.getByRole('heading', { name: '导入本机数据？' })).toBeVisible();
    page.on('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: action, exact: true }).click();
    await expect(page.getByRole('heading', { name: '导入本机数据？' })).toBeHidden();
    await assertPreferences(page, 'zh');
    expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEYS.META_PROMPT)).toBeNull();
    await page.reload();
    await assertPreferences(page, 'zh');
    expect(state.mutations.filter((path) => path.includes('import-local-data'))).toHaveLength(action === '导入数据' ? 1 : 0);
    expect(state.diagnostics).toEqual([]);
  });
}

test('failed migration marker retains data and preferences for retry', async ({ page }) => {
  const state = await fixture(page, false, true);
  await page.goto(SETTINGS_URL);
  await page.evaluate((keys) => {
    localStorage.setItem(keys.LANGUAGE, 'zh'); localStorage.setItem(keys.THEME, 'dark');
    localStorage.setItem(keys.META_PROMPT, 'Fixture local preference');
  }, STORAGE_KEYS);
  await login(page);
  await page.getByRole('button', { name: '跳过', exact: true }).click();
  await expect(page.getByRole('dialog').getByRole('alert')).toHaveText('跳过导入失败，请重试。');
  await expect(page.getByRole('heading', { name: '导入本机数据？' })).toBeVisible();
  await assertPreferences(page, 'zh');
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEYS.META_PROMPT)).toBe('Fixture local preference');
  await page.getByRole('button', { name: '跳过', exact: true }).click();
  await expect(page.getByRole('heading', { name: '导入本机数据？' })).toBeHidden();
  await assertPreferences(page, 'zh');
  expect(await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEYS.META_PROMPT)).toBeNull();
  expect(state.diagnostics).toEqual([]);
});

test('import receipt survives marker failure without replay or removing newer browser data', async ({page}) => {
  const state = await fixture(page, false, true);
  await page.goto(SETTINGS_URL);
  await page.evaluate(keys => {
    localStorage.setItem(keys.LANGUAGE, 'zh');
    localStorage.setItem(keys.THEME, 'dark');
    localStorage.setItem(keys.META_PROMPT, 'Before import');
    localStorage.setItem(keys.SELECTED_FRIEND, 'Old value');
  }, STORAGE_KEYS);
  await login(page);
  const prompt = page.getByRole('dialog', {name:'导入本机数据？'});
  await prompt.getByRole('button', {name:'导入数据'}).click();
  await expect(prompt.getByRole('alert')).toContainText('不会重复导入');
  await expect(prompt.getByRole('button', {name:'跳过'})).toBeDisabled();
  expect(await page.evaluate(key => localStorage.getItem(key), STORAGE_KEYS.META_PROMPT)).toBe('Before import');
  await page.evaluate(key => localStorage.setItem(key, 'Newer value'), STORAGE_KEYS.META_PROMPT);
  page.once('dialog', dialog => dialog.accept());
  await prompt.getByRole('button', {name:'重试保存状态'}).click();
  await expect(prompt).toHaveCount(0);
  expect(state.mutations.filter(url => /import-local-data|mark-first-login-completed/.test(url))).toEqual([
    'POST /api/import-local-data', 'POST /api/mark-first-login-completed', 'POST /api/mark-first-login-completed',
  ]);
  expect(await page.evaluate(keys => [localStorage.getItem(keys.META_PROMPT), localStorage.getItem(keys.SELECTED_FRIEND)],
    STORAGE_KEYS)).toEqual(['Newer value', null]);
  await assertPreferences(page, 'zh');
  expect(state.diagnostics).toEqual([]);
});


test('Web application frame follows system appearance through a reload without overriding the device', async ({page}) => {
  const state = await fixture(page);
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(SETTINGS_URL);
  await login(page);
  const frame = page.locator('[aria-label="Kastention application"]');
  const root = page.locator('html');
  async function appearance(scheme: 'dark' | 'light') {
    await expect(frame).toHaveCount(1);
    await expect(root).toHaveAttribute('data-theme-mode', 'system');
    await expect(root).toHaveCSS('color-scheme', scheme);
    await expect.poll(() => page.evaluate(() => window.__INK_FRONTEND_VERSION__)).toBe('next-phase1');
    await expect.poll(() => frame.evaluate(node => node.getBoundingClientRect().height >= innerHeight)).toBe(true);
    return frame.evaluate(node => getComputedStyle(node).backgroundColor);
  }
  const light = await appearance('light');
  expect(light).not.toBe('rgba(0, 0, 0, 0)');
  await page.setViewportSize({ width: 320, height: 568 });
  expect(await appearance('light')).toBe(light);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.emulateMedia({colorScheme:'dark'});
  const dark = await appearance('dark');
  expect(dark).not.toBe(light);
  expect(dark).not.toBe('rgba(0, 0, 0, 0)');
  await page.reload();
  expect(await appearance('dark')).toBe(dark);
  await page.emulateMedia({colorScheme:'light'});
  expect(await appearance('light')).toBe(light);
  expect(state.diagnostics).toEqual([]);
});

test('Personal tokens show the secret once, extend and revoke on narrow and wide screens', async ({page}) => {
  await fixture(page);
  await page.addInitScript(() => {
    let copied = '';
    Object.defineProperty(navigator, 'clipboard', {value: {
      writeText: async (value: string) => {copied = value;},
      readText: async () => copied,
    }});
  });
  const id = '68f906b0-9d09-4c4c-ad64-f7d93a49586e';
  const secret = 'dpt_' + 'a'.repeat(43);
  let item = {id, label: 'Quest', permission: 'agent', created_at: '2026-01-01T00:00:00Z',
    expires_at: '2030-01-01T00:00:00Z', revoked_at: null as string | null, last_used_at: null};
  let created = false;
  let failFirstRenewal = true;
  let reads = 0;
  await page.route('**/api/settings/tokens**', async route => {
    const req = route.request();
    expect((await req.allHeaders()).authorization).toBe('Bearer language-access');
    if (req.method() === 'GET') {
      reads++;
      return route.fulfill({json: {items: created ? [item] : []}});
    }
    if (req.url().endsWith('/renew')) {
      expect(req.postDataJSON()).toEqual({days: 7});
      if (failFirstRenewal) {
        failFirstRenewal = false;
        return route.fulfill({status: 503, json: {}});
      }
      item = {...item, expires_at: '2030-01-08T00:00:00Z'};
    } else if (req.url().endsWith('/revoke')) {
      item = {...item, revoked_at: '2026-01-02T00:00:00Z'};
    } else {
      expect(req.postDataJSON()).toEqual({label:'Quest',permission:'agent',days:7});
      created = true;
      return route.fulfill({json:{item, token: secret}});
    }
    return route.fulfill({json: {item}});
  });
  await page.goto(SETTINGS_URL);
  await login(page);
  const card = page.locator('.dream-tokens');
  const click = (name: string) => card.getByRole('button', {name,exact:true}).click();
  const nav = page.getByRole('navigation', {name:'Settings categories navigation'});
  const section = nav.getByRole('button', {name:'Token distribution',exact:true});
  const names = await nav.getByRole('button').allTextContents();
  expect(names.slice(-3)).toEqual(['AI models','Token distribution','About']);
  expect(reads).toBe(0);
  await expect(card).toHaveCount(0);
  const search = page.getByRole('searchbox', {name:'Search settings'});
  for (const alias of ['令牌', 'Quest', 'Token 分发']) {
    await search.fill(alias);
    await expect(nav.getByRole('button')).toHaveCount(1);
    await expect(section).toBeVisible();
  }
  await search.clear();
  await section.click();
  await expect(page).toHaveURL(SETTINGS_URL + '/tokens');
  await expect(section).toHaveAttribute('aria-current','page');
  await expect(page.getByRole('heading', {name:'Token distribution'})).toBeVisible();
  await expect(card.getByRole('combobox', {name:'Access',exact:true})).toHaveValue('read');
  await expect(card.getByRole('combobox', {name:'Create or extend by'})).toHaveValue('30');
  await expect(card.getByRole('button', {name:'Create token'})).toBeDisabled();
  await card.getByLabel('Name', {exact:true}).fill('Quest');
  await card.getByRole('combobox', {name:'Access',exact:true}).selectOption('agent');
  await card.getByRole('combobox', {name:'Create or extend by'}).selectOption('7');
  await click('Create token');
  await expect(card.getByLabel('New token')).toHaveValue(secret);
  await page.setViewportSize({width:375,height:812});
  expect(await card.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await click('Copy token');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(secret);
  await click('Done and hide');
  await expect(card.getByLabel('New token')).toHaveCount(0);
  expect(await page.evaluate(v=>JSON.stringify([localStorage,sessionStorage]).includes(v),secret)).toBe(false);
  await click('Extend by 7 days');
  await expect(card.getByRole('alert')).toContainText('Refresh');
  await expect(card.getByRole('button', {name:'Extend by 7 days'})).toHaveCount(0);
  await click('Refresh');
  await click('Extend by 7 days');
  await expect(card.getByText('Expiration extended.')).toBeVisible();
  await click('Revoke');
  await click('Cancel');
  await click('Revoke');
  await click('Confirm revocation');
  await expect(card.getByText('Run Agent · Revoked')).toBeVisible();
  await nav.getByRole('button', {name:'General', exact:true}).click();
  await expect(card).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(SETTINGS_URL + '/tokens');
  await page.reload();
  await expect(section).toHaveAttribute('aria-current','page');
  await expect(card.getByText('Run Agent · Revoked')).toBeVisible();
  await click('Refresh');
  await expect(card.getByLabel('New token')).toHaveCount(0);
  await expect(card.getByRole('button',{name:'Revoke',exact:true})).toHaveCount(0);
  expect(await card.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
});
