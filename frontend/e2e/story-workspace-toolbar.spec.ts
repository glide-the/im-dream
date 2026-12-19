// [Input] Production Next routes, an isolated Web session, and intercepted Story Workspace list responses.
// [Output] Toolbar geometry, query, filter, sort, pagination and selection-cancellation checks on all three lists.
// [Pos] Local Chrome regression for the shared workspace table controls. No real accounts or review writes.
// [Sync] 2026-12-20: Keep a selected row and the applied query through two removed pages and an explicit batch cancellation.
// [Sync] 2026-12-20: Cover search and filter misses, rapid clearing, empty lists, lost last pages and read failure recovery.
// [Sync] 2026-12-20: Check each control against its own toolbar, including after the filter count changes.
import { expect, test, type Locator } from '@playwright/test';
import { STORY_WORKSPACE_PATHS } from '../app/_dream/router/storyWorkspacePath';
import { WEB_BASE } from './fixtures/calendarHarness';
import { installReflectionFixtures } from './fixtures/reflectionsHarness';

const sizes = [
  [1366, 864, 'light'],
  [390, 844, 'dark'],
  [320, 568, 'system'],
] as const;

async function checkBounds(bar: Locator, selector: string, narrow: boolean) {
  await expect(bar).toBeVisible();
  const issues = await bar.evaluate((root, options) => {
    const bounds = root.getBoundingClientRect();
    const errors: string[] = [];
    const controls = Array.from(root.querySelectorAll<HTMLElement>(options.selector));
    for (const element of controls) {
      const rect = element.getBoundingClientRect();
      const id = element.getAttribute('aria-label') ?? element.textContent;
      if (!rect.width || rect.left < Math.max(0, bounds.left) - 1 || rect.right > Math.min(innerWidth, bounds.right) + 1) {
        errors.push(id + ' outside container: ' + [rect.left, rect.right].join('–'));
      }
      if (options.narrow && element.matches('summary, input, select, button') && rect.height < 44) {
        errors.push(id + ' height ' + rect.height);
      }
      if (element.matches('summary, button')) {
        const range = document.createRange();
        range.selectNodeContents(element);
        const lines = new Set(Array.from(range.getClientRects(), line => Math.round(line.top)));
        if (lines.size !== 1) errors.push(id + ' lines ' + lines.size);
      }
    }
    return errors;
  }, { selector, narrow });
  expect(issues).toEqual([]);
}

for (const list of ['stories', 'characters', 'scenes'] as const) {
  for (const [width, height, appearance] of sizes) {
    test(list + ' toolbar at ' + width + 'px keeps search, filters, sort and review selection reachable', async ({page}, info) => {
      const origin = new URL(WEB_BASE);
      if (!['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname)) throw Error('Expected a local isolated Web host');
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme: appearance === 'dark' ? 'dark' : 'light', reducedMotion: 'reduce' });
      await page.addInitScript(theme => localStorage.setItem('ink-theme', theme), appearance);
      await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.origin !== origin.origin || /^\/(auth|api)\//.test(url.pathname)) return route.abort();
        return route.continue();
      });
      await installReflectionFixtures(page);
      const reads: URLSearchParams[] = [];
      const writes: string[] = [];
      const errors: string[] = [];
      let recordCount = 21;
      page.on('pageerror', error => errors.push(error.message));
      await page.route(url => url.pathname.startsWith('/api/story-workspace/'), route => {
        const url = new URL(route.request().url());
        if (route.request().method() !== 'GET') {
          writes.push(url.pathname);
          return route.abort();
        }
        if (url.pathname !== '/api/story-workspace/' + list) return route.fallback();
        const params = url.searchParams;
        reads.push(params);
        const current = Number(params.get('page'));
        if (params.get('q') === '读取失败') return route.fulfill({ status: 503, json: {} });
        const noMatch = (params.has('q') && params.get('q') !== '晨光')
          || (params.has('review_status') && !params.get('review_status')?.split(',').includes('pending'))
          || (params.has('type') && !params.get('type')?.split(',').includes('short'));
        const total = noMatch ? 0 : recordCount;
        const length = Math.max(0, Math.min(20, total - (current - 1) * 20));
        const date = '2026-10-14T12:00:00Z';
        const data = Array.from({ length }, (_, index) => {
          const id = list + '-' + ((current - 1) * 20 + index + 1);
          const label = '晨光 ' + id;
          return { id, identifier: id, title: label, name: label, status: 'draft', review_status: 'pending',
            type: 'short', tags: [], created_at: date, updated_at: date, character_count: 0, scene_count: 0,
            story_count: 0, order_index: index, artifact_indexed_at: null, artifact_available: false };
        });
        return route.fulfill({ json: { data, pagination: { page: current, per_page: 20, total, total_pages: Math.ceil(total / 20) } } });
      });
      await page.goto(new URL(STORY_WORKSPACE_PATHS[list], origin).href, { waitUntil: 'domcontentloaded' });
      const bar = page.locator('.story-workspace-toolbar');
      const search = bar.getByRole('searchbox');
      const summary = bar.locator('summary');
      const sort = bar.getByRole('combobox', { name: '排序方式' });
      const pagination = page.getByRole('navigation', { name: 'Story Workspace 分页' });
      const controls = 'input[type=search], summary, select, .story-workspace-toolbar__hint';
      const narrow = width < 500;
      await expect(pagination).toContainText('1 / 2');
      await page.evaluate(() => document.fonts.ready.then(() => true));
      await expect(bar.getByText('默认每页 20 条')).toBeVisible();
      await page.screenshot({ path: info.outputPath('toolbar.png') });
      await checkBounds(bar, controls, narrow);
      await search.fill('晨光');
      await expect.poll(() => reads.at(-1)?.get('q')).toBe('晨光');
      await summary.click();
      await bar.getByRole('checkbox', { name: '待审阅' }).check();
      await expect.poll(() => reads.at(-1)?.get('review_status')).toBe('pending');
      if (list === 'stories') {
        await bar.getByRole('checkbox', { name: '短剧' }).check();
        await expect.poll(() => reads.at(-1)?.get('type')).toBe('short');
      }
      await expect(summary).toHaveText(list === 'stories' ? '筛选（2）' : '筛选（1）');
      await checkBounds(bar.locator('.story-workspace-toolbar__filter-panel'), 'label', narrow);
      await page.screenshot({ path: info.outputPath('filters.png') });
      await summary.click();
      await checkBounds(bar, controls, narrow);
      await sort.selectOption('created_at:asc');
      await expect.poll(() => reads.at(-1)?.get('order')).toBe('asc');
      await checkBounds(pagination, 'span, button', narrow);
      await pagination.getByRole('button', { name: '下一页' }).click();
      await expect(pagination).toContainText('2 / 2');
      await expect(page.getByText('晨光 ' + list + '-21', {exact:true})).toBeVisible();
      const query = { q: '晨光', review_status: 'pending', sort: 'created_at', order: 'asc', page: '2', per_page: '20' };
      expect(Object.fromEntries(reads.at(-1)!)).toEqual(list === 'stories' ? {...query, type: 'short'} : query);
      const row = page.getByRole('checkbox', { name: '选择待审阅项目', exact: true });
      await row.check();
      const batch = page.locator('.story-workspace-batch-toolbar');
      await expect(batch).toContainText('已选择 1 项');
      await batch.scrollIntoViewIfNeeded();
      await checkBounds(batch, 'span, button', narrow);
      await page.screenshot({ path: info.outputPath('batch.png') });
      await batch.getByRole('button', { name: '取消' }).click();
      await expect(row).not.toBeChecked();
      await expect(search).toHaveValue('晨光');
      await expect(sort).toHaveValue('created_at:asc');
      await expect(pagination).toContainText('2 / 2');
      await expect(batch).toHaveCount(0);

      const noun = { stories: '故事', characters: '角色', scenes: '场景' }[list];
      const feedback = page.locator('.story-workspace-table-message');
      const noMatch = '没有符合条件的' + noun + '。请修改搜索词或取消筛选。';
      const firstPage = { sort: 'created_at', order: 'asc', page: '1', per_page: '20' };
      const expectRestored = async () => {
        await expect(page.getByText('晨光 ' + list + '-1', { exact: true })).toBeVisible();
        await expect(pagination).toContainText('1 / 2');
        await expect(pagination).toContainText('共 21 条');
        await expect(feedback).toHaveCount(0);
        await expect(sort).toHaveValue('created_at:asc');
        await expect(summary).toHaveText('筛选');
        expect(Object.fromEntries(reads.at(-1)!)).toEqual(firstPage);
      };

      await summary.click();
      await bar.getByRole('checkbox', { name: '待审阅' }).uncheck();
      if (list === 'stories') await bar.getByRole('checkbox', { name: '短剧' }).uncheck();
      await summary.click();
      await search.fill('  暮色  ');
      await expect(pagination).toContainText('共 0 条');
      await expect(search).toHaveValue('  暮色  ');
      await expect(search).toBeFocused();
      expect(Object.fromEntries(reads.at(-1)!)).toEqual({ ...firstPage, q: '暮色' });
      await page.screenshot({ path: info.outputPath('no-search-results.png') });
      await expect(feedback).toHaveText(noMatch);
      await search.fill('暮色未尽');
      await search.clear();
      await expect(search).toHaveValue('');
      await expectRestored();

      const filters = [{ name: '已确认', param: 'review_status', value: 'confirmed' }];
      if (list === 'stories') filters.push({ name: '长篇', param: 'type', value: 'long' });
      for (const { name, param, value } of filters) {
        await summary.click();
        const option = bar.getByRole('checkbox', { name });
        await option.check();
        await expect(feedback).toHaveText(noMatch);
        await expect(pagination).toContainText('共 0 条');
        await expect(option).toBeChecked();
        await expect(summary).toHaveText('筛选（1）');
        await expect(search).toHaveValue('');
        expect(Object.fromEntries(reads.at(-1)!)).toEqual({ ...firstPage, [param]: value });
        await option.uncheck();
        await summary.click();
        await expectRestored();
      }

      await search.fill('读取失败');
      await expect(feedback).toHaveText('列表加载失败（503）');
      await expect(search).toHaveValue('读取失败');
      recordCount = 0;
      await search.fill('   ');
      await expect(feedback).toHaveText(list === 'stories'
        ? '故事列表暂时为空。若已生成文件，请在对应的 Dream 执行页检查同步状态。'
        : '还没有' + noun + '，等待 Agent 生成。');
      expect(Object.fromEntries(reads.at(-1)!)).toEqual(firstPage);
      await expect(pagination).toContainText('共 0 条');
      await page.screenshot({ path: info.outputPath('empty-list.png') });
      recordCount = 21;
      await search.fill('晨光');
      await expect(page.getByText('晨光 ' + list + '-1', { exact: true })).toBeVisible();
      await expect(pagination).toContainText('1 / 2');

      // The last record disappears between reading the first page and opening the second.
      recordCount = 20;
      const next = pagination.getByRole('button', { name: '下一页' });
      const previous = pagination.getByRole('button', { name: '上一页' });
      await next.click();
      await expect(feedback).toHaveText('本页暂无内容，请返回上一页。');
      await expect(pagination.locator('.story-workspace-pagination__summary')).toHaveText('共 20 条');
      await expect(pagination).toContainText('共 1 页');
      await expect(pagination).not.toContainText('2 / 1');
      await expect(previous).toBeEnabled();
      await expect(next).toBeDisabled();
      await expect(search).toHaveValue('晨光');
      expect(Object.fromEntries(reads.at(-1)!)).toEqual({ ...firstPage, q: '晨光', page: '2' });
      await checkBounds(pagination, 'span, button', narrow);
      await page.screenshot({ path: info.outputPath('missing-last-page.png') });
      await previous.click();
      await expect(page.getByText('晨光 ' + list + '-1', { exact: true })).toBeVisible();
      await expect(pagination).toContainText('显示 1–20，共 20 条');
      await expect(pagination).toContainText('1 / 1');
      await expect(previous).toBeDisabled();
      expect(Object.fromEntries(reads.at(-1)!)).toEqual({ ...firstPage, q: '晨光' });

      // The batch toolbar replaces search and filters, but pagination stays available.
      recordCount = 41;
      const pending = bar.getByRole('checkbox', { name: '待审阅' });
      await summary.click();
      await pending.check();
      await summary.click();
      await expect(pagination).toContainText('1 / 3');
      const selectedRow = page.getByRole('row').filter({ has: page.getByText('晨光 ' + list + '-1', { exact: true }) });
      const selectedBox = selectedRow.getByRole('checkbox', { name: '选择待审阅项目', exact: true });
      await selectedBox.check();
      await expect(batch).toContainText('已选择 1 项');
      await expect(bar).toHaveCount(0);
      const startOfPaging = reads.length;
      await next.click();
      await expect(pagination).toContainText('2 / 3');
      await expect(batch).toContainText('已选择 1 项');
      await expect(row.first()).not.toBeChecked();

      recordCount = 19;
      for (const missingPage of ['3', '2']) {
        await (missingPage === '3' ? next : previous).click();
        await expect.poll(() => reads.at(-1)?.get('page')).toBe(missingPage);
        await expect(feedback).toHaveText('本页暂无内容，请返回上一页。');
        await expect(pagination.locator('.story-workspace-pagination__summary')).toHaveText('共 19 条');
        await expect(pagination).toContainText('共 1 页');
        await expect(pagination).not.toContainText(missingPage + ' / 1');
        await expect(previous).toBeEnabled();
        await expect(next).toBeDisabled();
        await expect(batch).toContainText('已选择 1 项');
        await expect(bar).toHaveCount(0);
      }
      await page.screenshot({ path: info.outputPath('selection-across-missing-pages.png') });
      await previous.click();
      await expect(pagination).toContainText('显示 1–19，共 19 条');
      await expect(pagination).toContainText('1 / 1');
      await expect(feedback).toHaveCount(0);
      await expect(selectedBox).toBeChecked();
      await expect(batch).toContainText('已选择 1 项');
      expect(reads.slice(startOfPaging).map(params => Object.fromEntries(params))).toEqual(
        ['2', '3', '2', '1'].map(pageNumber => ({ ...query, page: pageNumber })),
      );
      await batch.getByRole('button', { name: '取消' }).click();
      await expect(selectedBox).not.toBeChecked();
      await expect(batch).toHaveCount(0);
      await expect(search).toHaveValue('晨光');
      await expect(sort).toHaveValue('created_at:asc');
      await expect(summary).toHaveText('筛选（1）');
      recordCount = 21;
      await summary.click();
      await expect(pending).toBeChecked();
      await pending.uncheck();
      await summary.click();
      await expect(pagination).toContainText('1 / 2');
      await search.clear();
      await expect.poll(() => reads.at(-1)?.has('q')).toBe(false);
      await expectRestored();
      expect(writes).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}
