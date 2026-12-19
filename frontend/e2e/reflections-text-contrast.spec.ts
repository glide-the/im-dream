// [Input] Reflections history fixture, real UI text ranges and paired Chrome screenshots.
// [Output] Per-state ink, composited background, exclusions and contrast at painted glyphs.
// [Pos] Isolated rendered-text regression over the production Reflections route.
// [Sync] 2026-12-20: Cover gradients, reading, detail, keyboard return and system dark appearance.
import { test, expect, type Locator, type TestInfo } from '@playwright/test';
import { WEB_BASE } from './fixtures/calendarHarness';
import { installReflectionFixtures } from './fixtures/reflectionsHarness';

test.use({ channel: 'chrome', deviceScaleFactor: 1, serviceWorkers: 'block' });

async function measure(region: Locator, name: string, info: TestInfo) {
  const page = region.page();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.allSettled(document.getAnimations()
      .filter(a => a.playState === 'running' && Number.isFinite(a.effect?.getComputedTiming().endTime))
      .map(a => a.finished));
  });
  const geometry = () => region.evaluate(root => {
    const rect = root.getBoundingClientRect();
    return [innerWidth, innerHeight, scrollX, scrollY, root.scrollTop, rect.x, rect.y, rect.width, rect.height];
  });
  const before = await geometry();
  // 'transition: all' can animate the removal of a transparent text fill on buttons.
  // Freeze transitions across both frames and the restoration of the original styles.
  const freeze = await page.addStyleTag({content:'* { transition: none !important; }'});
  let painted: Buffer, paper: Buffer;
  try {
    painted = await page.screenshot({ scale: 'css', animations: 'disabled' });
    // The screenshot stylesheet is scoped to this capture. Keep color (including currentColor)
    // and layout intact. Remove glyph fill and shadow only, leaving the paper and textures.
    paper = await page.screenshot({
      scale: 'css', animations: 'disabled',
      style: '* { -webkit-text-fill-color: transparent !important; text-shadow: none !important; }',
    });
    expect(await geometry()).toEqual(before);
  } finally {
    await freeze.evaluate(style => style.parentNode?.removeChild(style));
  }
  expect(await geometry()).toEqual(before);
  const result = await region.evaluate(async (root, images) => {
    async function pixels(encoded: string) {
      const img = new Image();
      img.src = 'data:image/png;base64,' + encoded;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      return ctx.getImageData(0, 0, img.width, img.height);
    }
    const [ink, bg] = await Promise.all(images.map(pixels));
    const ctx = document.createElement('canvas').getContext('2d')!;
    const luminance = (rgb: number[]) => {
      const c = rgb.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
      return c[0] * .2126 + c[1] * .7152 + c[2] * .0722;
    };
    const samples = [];
    const excluded = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const el = node.parentElement!;
      const text = node.textContent?.trim();
      if (!text || !(el instanceof HTMLElement)) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const boxes = [...range.getClientRects()].filter(r =>
        r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth);
      if (!boxes.length) continue;
      const style = getComputedStyle(el);
      if (style.visibility !== 'visible' || el.closest(':disabled,[aria-disabled=true]')) {
        excluded.push({ text, reason: 'disabled or hidden' });
        continue;
      }
      // Group opacity affects the paper too. Exclude uncertain groups instead of
      // multiplying ink opacity twice or attributing an overlay to the text below.
      let group = false;
      for (let p: Element | null = el; p; p = p.parentElement) {
        const css = getComputedStyle(p);
        if (css.opacity !== '1' || css.mixBlendMode !== 'normal' || css.filter !== 'none') group = true;
      }
      if (group) {
        excluded.push({ text, reason: 'group compositing' });
        continue;
      }
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = style.webkitTextFillColor || style.color;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      const size = parseFloat(style.fontSize);
      const threshold = size >= 24 || (size >= 56 / 3 && Number(style.fontWeight) >= 700) ? 3 : 4.5;
      let worst = Infinity;
      let background: number[] = [];
      let count = 0;
      for (const rect of boxes) {
        for (let y = Math.max(0, Math.floor(rect.top)); y < Math.min(bg.height, rect.bottom); y++) {
          for (let x = Math.max(0, Math.floor(rect.left)); x < Math.min(bg.width, rect.right); x++) {
            const i = 4 * (y * bg.width + x);
            if (ink.data[i] === bg.data[i] && ink.data[i+1] === bg.data[i+1] && ink.data[i+2] === bg.data[i+2]) continue;
            if (document.elementFromPoint(x + .5, y + .5) !== el) continue;
            const rgb = Array.from(bg.data.subarray(i, i + 3));
            // Anti-aliasing establishes coverage only. Evaluate the authored ink at full coverage.
            const fg = [r, g, b].map((v, k) => (v * a + rgb[k] * (255 - a)) / 255);
            const l1 = luminance(fg), l2 = luminance(rgb);
            const ratio = (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05);
            if (ratio < worst) { worst = ratio; background = rgb; }
            count++;
          }
        }
      }
      if (!count) excluded.push({text, reason: 'clipped, covered or no glyph pixels'});
      else samples.push({ text, size, threshold, rgba: [r,g,b,a], background, ratio: worst, pixels: count });
    }
    return { samples, excluded, overflow: document.documentElement.scrollWidth - innerWidth };
  }, [painted.toString('base64'), paper.toString('base64')]);
  await info.attach(name + '-paper.png', {body: paper, contentType:'image/png'});
  await info.attach(name + '.png', {body: painted, contentType:'image/png'});
  await info.attach(name + '.json', {body: JSON.stringify(result, null, 2), contentType:'application/json'});
  expect(result.overflow).toBe(0);
  expect(result.samples.length, name + ' has no measured text').toBeGreaterThan(0);
  expect.soft(result.samples.filter(s => s.ratio < s.threshold), name).toEqual([]);
  return result.samples.map(s => s.text);
}

for (const [width, height, mode, system] of [
  [1366, 864, 'light', 'dark'], [390, 844, 'dark', 'light'],
  [320, 568, 'system', 'light'], [390, 844, 'system', 'dark'],
] as const) {
  const id = [width, mode, system].join('-');
  test('Reflections painted text and keyboard reading ' + id, async ({page}, info) => {
    const origin = new URL(WEB_BASE);
    expect(['127.0.0.1', 'localhost', '[::1]']).toContain(origin.hostname);
    expect(origin.origin).toBe(WEB_BASE);
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme: system, reducedMotion: 'reduce' });
    await page.clock.setFixedTime(new Date('2026-10-14T12:00:00Z'));
    await page.addInitScript(pref => localStorage.setItem('ink-theme', pref), mode);
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin.origin || /^\/(auth|api)(?:\/|$)/.test(url.pathname)) return route.abort();
      return route.continue();
    });
    const fixture = await installReflectionFixtures(page, {seedReport: true});
    const url = WEB_BASE + '/story-workspace/analysis';
    await page.goto(url);
    await expect(page).toHaveURL(url);
    await expect(page.getByRole('heading', {name:'Reflections', exact:true})).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme-mode', mode);
    await expect(page.locator('html')).toHaveCSS('color-scheme', mode === 'system' ? system : mode);
    const report = page.locator('[data-analysis-report-id="9001"]');
    await expect(report).toBeVisible();
    const home = await measure(page.locator('main').first(), 'home-' + id, info);
    expect(home).toContain('Reflections');
    await report.focus();
    await expect(report).toBeInViewport();
    await measure(report, 'history-' + id, info);
    await report.press('Enter');
    const reader = page.locator('.reflection-reader');
    const back = reader.getByRole('button', {name:'Past Reflections', exact:true});
    await expect(back).toBeFocused();
    const cover = await measure(reader, 'cover-' + id, info);
    expect(cover).toEqual(expect.arrayContaining(['OCT','13','2026']));
    if (width < 768) {
      // Require both statistics separators independently of the date separator in the heading.
      const days = cover.indexOf('1 day');
      expect(days).toBeGreaterThanOrEqual(0);
      expect(cover.slice(days, days + 5)).toEqual(['1 day', '·', '1 entry', '·', '42 words']);
      expect(cover.filter(text => text === '·')).toHaveLength(3);
    }
    await reader.getByRole('button', {name:/Repeated concern/}).click();
    const detail = reader.locator('[data-reflection-detail]');
    await expect(detail.getByRole('heading', {name:'Repeated concern', exact:true})).toBeVisible();
    const lines = await measure(detail, 'detail-' + id, info);
    expect(lines.filter(text => text === '·')).toHaveLength(1);
    const end = detail.getByText('Related notes coming soon', {exact:true});
    await end.scrollIntoViewIfNeeded();
    await expect(end).toBeInViewport();
    const bottom = await measure(detail, 'end-' + id, info);
    expect(bottom).toContain('Related notes coming soon');
    await detail.getByRole('button', {name:'Close', exact:true}).click();
    await back.press('Enter');
    await expect(report).toBeFocused();
    await expect(report).toBeInViewport();
    expect(fixture.errors).toEqual([]);
    expect(fixture.base.getUnexpected()).toEqual([]);
    expect(fixture.unexpectedReflectionRequests).toEqual([]);
    expect(fixture.createRequests).toEqual([]);
    expect(fixture.startRequests).toEqual([]);
    expect(fixture.reportRequests).toEqual([]);
  });
}
