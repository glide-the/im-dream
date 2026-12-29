// [Sync] 2026-12-27: Exercise the dedicated Token distribution category on narrow displays.
// [Input] Isolated Next Web shell, production Settings routes and intercepted session, catalog and plugin HTTP responses.
// [Output] Active category and Work tab bounds, keyboard activation, search results and vertical reading position.
// [Pos] Provider-free Settings regression. No Project, Episode, Artifact, Run, Hook, model or database writes.
// [Sync] 2026-12-20: Cover narrow deep links, filtered Work selection, focus and resize with the production navigation.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { STORY_WORKSPACE_PATHS } from '../app/_dream/router/storyWorkspacePath';
import { installReflectionFixtures } from './fixtures/reflectionsHarness';

test.use({ channel: 'chrome', serviceWorkers: 'block' });

async function openSettings(page: Page, path: string, width: 320 | 390) {
  const base = process.env.E2E_WEB_BASE;
  if (!base || !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(base)) {
    throw new Error('Set E2E_WEB_BASE to the isolated loopback Next origin.');
  }
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width, height: width === 320 ? 568 : 844 });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.addInitScript(theme => {
    localStorage.setItem('ink-theme', theme);
    localStorage.setItem('ink-language', 'en');
  }, width === 320 ? 'system' : 'dark');
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== base || /^\/(auth|api)\//.test(url.pathname)) return route.abort();
    return route.continue();
  });
  await page.routeWebSocket(url => url.host !== new URL(base).host, socket => socket.close());
  await installReflectionFixtures(page);
  await page.route(base + '/api/settings/tokens', route =>
    route.request().method() === 'GET' ? route.fulfill({json:{items:[]}}) : route.abort());
  const pluginData = {
    installations: { installations: [], permissions: { can_manage_shared_plugins: true } },
    operations: { operations: [] },
    marketplace: { scope: 'platform-global', entries: [], permissions: { can_install_shared_plugins: true } },
  };
  for (const [name, json] of Object.entries(pluginData)) {
    await page.route(base + '/api/claude-plugins/' + name + '*', route =>
      route.request().method() === 'GET' ? route.fulfill({ json }) : route.abort());
  }
  const response = await page.goto(base + path, { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBe(200);
  const nav = page.getByRole('navigation', { name: 'Settings categories navigation' });
  const tabs = page.getByRole('tablist', { name: 'Work management categories' });
  const main = page.locator('main[data-story-workspace-region="main"]');
  await expect(nav).toBeVisible();
  await page.evaluate(async () => { await document.fonts.ready; });
  return { nav, tabs, main, base, errors };
}

// A page with no document overflow can still clip the active button in its own scrollport.
async function expectCurrent(rail: Locator, label: string) {
  const current = rail.locator(':scope > [aria-current="page"], :scope > [aria-selected="true"]');
  await expect(current).toHaveCount(1);
  await expect(current).toHaveAccessibleName(label);
  await expect.poll(() => current.evaluate(button => {
    const port = button.parentElement!.getBoundingClientRect();
    const item = button.getBoundingClientRect();
    const scale = window.devicePixelRatio;
    return item.width > 0 && Math.round(item.left * scale) >= Math.round(port.left * scale)
      && Math.round(item.right * scale) <= Math.round(port.right * scale)
      && button.scrollWidth <= button.clientWidth;
  })).toBe(true);
  return current;
}

const links = [
  ['settings-about', 'About'],
  ['settings-model', 'AI models'],
  ['settings-tokens', 'Token distribution'],
  ['settings-behavior', 'Memory responses'],
  ['settings-external-links', 'External links'],
  ['settings-plugins', 'Work'],
] as const;

for (const [route, category] of links) for (const width of [320, 390] as const) {
  test(`${route} shows the complete active selection at ${width}px`, async ({ page }, info) => {
    const path = STORY_WORKSPACE_PATHS[route];
    const { nav, tabs, main, base, errors } = await openSettings(page, path, width);
    await expect(page).toHaveURL(base + path);
    await expect(await expectCurrent(nav, category)).toBeInViewport();
    if (route === 'settings-plugins') await expect(await expectCurrent(tabs, 'Plugins')).toBeInViewport();
    await expect(main).toHaveJSProperty('scrollTop', 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: info.outputPath(`${route}-${width}.png`), animations: 'disabled' });
    expect(errors).toEqual([]);
  });
}

test('Work tabs preserve keyboard focus, unique search selection and vertical position on resize', async ({ page }) => {
  const path = STORY_WORKSPACE_PATHS['settings-work'];
  const { nav, tabs, main, base, errors } = await openSettings(page, path + '?tab=plugins', 390);
  const resources = tabs.getByRole('tab', { name: 'Resource links' });
  const plugins = tabs.getByRole('tab', { name: 'Plugins' });
  await expectCurrent(tabs, 'Plugins');
  await resources.click();
  await expect(page).toHaveURL(base + path + '?tab=resources');
  await expectCurrent(tabs, 'Resource links');
  await expect(resources).toBeFocused();
  await page.keyboard.press('End');
  await expect(plugins).toBeFocused();
  await expectCurrent(tabs, 'Resource links');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(base + path + '?tab=plugins');
  await expectCurrent(tabs, 'Plugins');
  await expect(plugins).toBeFocused();

  const search = page.getByRole('searchbox', { name: 'Search settings' });
  await search.fill('settings');
  await expectCurrent(nav, 'Plugins');
  await expect(search).toBeFocused();
  await search.fill('about');
  await expect(nav.getByRole('button', { name: 'About' })).toBeVisible();
  await expect(nav.locator('[aria-current]')).toHaveCount(0);
  await expect(search).toBeFocused();
  await search.clear();
  await expectCurrent(nav, 'Work');
  await expect(search).toBeFocused();
  await page.mouse.move(190, 500);
  await page.mouse.wheel(0, 210);
  await expect(main).toHaveJSProperty('scrollTop', 210);
  await page.setViewportSize({ width: 320, height: 568 });
  await expectCurrent(nav, 'Work');
  await expectCurrent(tabs, 'Plugins');
  await expect(search).toBeFocused();
  await expect(main).toHaveJSProperty('scrollTop', 210);
  await expect(page).toHaveURL(base + path + '?tab=plugins');
  expect(errors).toEqual([]);
});
