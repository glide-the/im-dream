// [Input] Real Settings, Writing and review routes with local account, journal and model fixtures.
// [Output] Keyboard names, empty-field ink and stable meaning during edits with no policy writes.
// [Pos] Browser regression for UI v3.1 input hints and accessible names.
import { expect, test, type Locator } from '@playwright/test';
import { STORY_WORKSPACE_PATHS } from '../app/_dream/router/storyWorkspacePath';
import { WEB_BASE } from './fixtures/calendarHarness';
import { installReflectionFixtures } from './fixtures/reflectionsHarness';

test.use({ channel: 'chrome', serviceWorkers: 'block' });

async function checkHint(input: Locator) {
  await expect(input).toBeVisible();
  await expect(input).toHaveValue('');
  await expect.poll(() => input.evaluate(node => {
    const hint = getComputedStyle(node, '::placeholder');
    const sample = document.createElement('span');
    sample.style.color = 'var(--color-text-muted)';
    node.parentElement!.appendChild(sample);
    const muted = getComputedStyle(sample).color;
    sample.remove();
    return hint.color === muted && hint.opacity === '1' && node.matches(':placeholder-shown');
  })).toBe(true);
}

for (const [width, height, mode, system] of [
  [1366, 864, 'light', 'dark'], [390, 844, 'dark', 'light'],
  [320, 568, 'system', 'light'], [390, 844, 'system', 'dark'],
] as const) {
  test.describe(`input fields at ${width} in ${mode} with system ${system}`, () => {
    test.beforeEach(async ({ page }) => {
      expect(['127.0.0.1', 'localhost', '[::1]']).toContain(new URL(WEB_BASE).hostname);
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme: system, reducedMotion: 'reduce' });
      await page.addInitScript(pref => {
        localStorage.setItem('ink-theme', pref);
        localStorage.setItem('ink-language', 'en');
      }, mode);
      await page.route('**/*', route => {
        const url = new URL(route.request().url());
        return url.origin === new URL(WEB_BASE).origin && !/^\/(api|auth)\//.test(url.pathname)
          ? route.continue() : route.abort();
      });
      await installReflectionFixtures(page);
    });

    test('review and settings search keep identifiable hints after clearing', async ({ page }) => {
      for (const id of ['stories', 'scenes', 'characters', 'settings'] as const) {
        await page.goto(WEB_BASE + STORY_WORKSPACE_PATHS[id]);
        await expect(page.locator('html')).toHaveCSS('color-scheme', mode === 'system' ? system : mode);
        const input = page.locator(id === 'settings' ? '#story-workspace-settings-search' : '.story-workspace-toolbar__search');
        await checkHint(input);
        await input.fill('unmatched');
        await expect(input).toHaveAccessibleName(/\S/);
        await input.clear();
        await expect(input).toBeFocused();
        await checkHint(input);
      }
    });

    test('writing paragraph retains its name after typing', async ({ page }) => {
      await page.clock.setFixedTime(new Date('2026-10-14T12:00:00Z'));
      const greeting = 'How are you feeling today?';
      let mood: string | null = null;
      await page.route('**/api/preferences', route => {
        if (route.request().method() === 'GET') return route.fulfill({ json: {
          first_login_completed: true, timezone: 'UTC', selected_state: mood, updated_at: '2026-09-28T12:00:00Z',
          state_config: { greeting, states: { happy: { name: 'Happy', prompt: 'happy' },
            ok: { name: 'OK', prompt: 'ok' }, unhappy: { name: 'Unhappy', prompt: 'unhappy' } } },
        } });
        mood = route.request().postDataJSON().selected_state ?? mood;
        return route.fulfill({ json: { success: true } });
      });
      await page.goto(WEB_BASE + STORY_WORKSPACE_PATHS.writing);
      await page.getByRole('dialog', { name: greeting }).getByRole('button', { name: 'OK', exact: true }).click();
      const paragraph = page.locator('.writing-prose').first();
      await checkHint(paragraph);
      await paragraph.fill('A short note');
      await expect(paragraph).toHaveAccessibleName('Writing 1');
      await paragraph.clear();
      await checkHint(paragraph);
    });

    test('model fields use stable names without changing workspace permissions', async ({ page }) => {
      const writes: string[] = [];
      await page.route('**/api/system-config', route => {
        if (route.request().method() !== 'GET') {
          writes.push(route.request().method());
          return route.abort();
        }
        return route.fulfill({ json: { workspace_enabled: true, sandbox_network_mode: 'allowlist', env_vars: {} } });
      });
      await page.goto(WEB_BASE + STORY_WORKSPACE_PATHS['settings-model']);
      const prompt = page.getByRole('textbox', { name: '系统提示词 / System Prompt', exact: true });
      await expect(prompt).toBeVisible();
      await prompt.focus();
      await expect(prompt).toBeFocused();
      await expect(page.getByRole('button', { name: '工作区模式 / Workspace Mode', exact: true })).toHaveAttribute('aria-pressed', 'true');
      await expect(page.getByRole('combobox', { name: '域允许列表' })).toHaveValue('allowlist');
      for (const [action, label] of [['添加域', '允许的域名'], ['添加可写路径', '允许写入的绝对路径']]) {
        await page.getByRole('button', { name: action, exact: true }).click();
        const field = page.getByRole('textbox', { name: label, exact: true });
        await checkHint(field);
        await field.fill('fixture');
        await expect(field).toHaveAccessibleName(label);
        await page.getByRole('button', { name: '取消', exact: true }).click();
        await expect(field).toBeHidden();
      }
      await page.getByRole('button', { name: '添加变量' }).click();
      const key = page.getByLabel('环境变量名 1', { exact: true });
      const value = page.getByLabel('环境变量值 1', { exact: true });
      await checkHint(key);
      await checkHint(value);
      await expect(value).toHaveAttribute('type', 'password');
      const remove = page.getByRole('button', { name: '移除环境变量 1' });
      const row = key.locator('..');
      await expect(remove).toBeVisible();
      await row.scrollIntoViewIfNeeded();
      await expect.poll(() => row.evaluate(parent => {
        const bounds = parent.getBoundingClientRect();
        return Array.from(parent.children).every(child => {
          const rect = child.getBoundingClientRect();
          return rect.left >= Math.max(0, bounds.left) - 0.5 && rect.right <= Math.min(innerWidth, bounds.right) + 0.5;
        });
      })).toBe(true);
      await key.fill('SAMPLE');
      await value.fill('fixture');
      await expect(value).toHaveAccessibleName('环境变量值 1');
      await page.getByRole('button', { name: '添加变量' }).click();
      await page.getByLabel('环境变量名 2', { exact: true }).fill('SECOND');
      await page.getByLabel('环境变量值 2', { exact: true }).fill('other');
      await remove.click();
      await expect(key).toHaveValue('SECOND');
      await expect(value).toHaveValue('other');
      await expect(page.getByRole('button', { name: '移除环境变量 2' })).toHaveCount(0);
      await page.reload();
      await expect(prompt).toBeVisible();
      await expect(value).toHaveCount(0);
      expect(writes).toEqual([]);
    });
  });
}
