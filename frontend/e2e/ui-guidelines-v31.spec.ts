// [Sync] 2026-12-19: Exercise the isolated legacy dashboard sidebar's theme controls and overlay dismissal.
// [Sync] 2026-12-19: Mount the native screen frame, Agent icons and idle overlay with the production focus guard and dismissal path.
// [Sync] 2026-12-19: Check the actual rotation pivot of all three v4.2 hands.
// [Input] Production Writing comments and EditorEngine, Dream re-entry, theme tokens and native StartupArtwork.
// [Output] Keyboard feedback, composition-safe Voice replies, retry/search/navigation and theme/clock evidence.
// [Pos] Isolated Playwright component journeys with production hooks and HTTP DTOs. No account, DB or model access.
// [Sync] 2026-12-18: Distinguish manual dark from system dark with live changes and a persisted re-entry.
// [Sync] 2026-12-18: Exercise v3.1 focus, foregrounds and v4.2 hands on the established RN Web boundary.
// Impact: one historical Writing group and its Voice Thread, read-only Dream history and startup/idle artwork.
// Full App save/reopen, native controls, Core Animation, screen readers and real-account acceptance remain separate.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { createServer, transformWithEsbuild } from 'vite';
import { inkColors, type InkThemeMode } from '../src/components/inkColors';
import { IDLE_SCREEN_SAVER_DELAY_MS } from '../src/runtime/idleScreenSaver';
import { composerModels } from './fixtures/chatComposerApi';

test.use({ channel: 'chrome' });
const root = fileURLToPath(new URL('../', import.meta.url));
const entry = String.raw`
import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { CommentGroupCard } from '/app/_dream/components/CommentCard.tsx';
import { EditorEngine } from '/app/_dream/engine/EditorEngine.ts';
import { useComments } from '/app/_dream/hooks/useComments.ts';
import { getStateConfig } from '/app/_dream/utils/voiceStorage.ts';
import { loadBrowserSession } from '/app/_dream/lib/browserSession.ts';
import { initTheme, setThemeMode } from '/app/_dream/utils/theme.ts';
import i18n from '/app/_dream/i18n.ts';
import '/app/_dream/index.css';
import '/app/_dream/App.css';

const params = new URLSearchParams(location.search);
initTheme();
await i18n.changeLanguage('en');
const root = createRoot(document.querySelector('#root'));
const voices = {
  Echo: {name:'Echo', thread_id:'voice-echo', enabled:true, systemPrompt:'', icon:'heart', color:'pink'},
  Sage: {name:'Sage', thread_id:'voice-sage', enabled:true, systemPrompt:'', icon:'brain', color:'blue'}
};

function historicalSession() {
  const engine = new EditorEngine('writing-fixture');
  const state = engine.getState();
  const phrase = 'The last train';
  const shared = {phrase, appliedAt:2, computedAt:1, textSnapshot:phrase};
  engine.loadState({...state, cells:[{...state.cells[0], content:phrase}], commentors:[
    {...shared, id:'first', voice:'Echo', icon:'heart', color:'pink', comment:'Keep the quiet ending.'},
    {...shared, id:'last', voice:'Sage', icon:'brain', color:'blue', comment:'The platform falls silent. '.repeat(90)}
  ]});
  return engine;
}

function WritingGroup() {
  const [engine] = useState(historicalSession);
  const engineRef = useRef(engine);
  const [state, setState] = useState(() => engine.getState());
  const textareaRefs = useRef(new Map());
  const [refsReady, setReady] = useState(0);
  const cell = state.cells[0];
  useEffect(() => {
    engine.subscribe(next => setState({...next}));
    window.readComment = id => engine.getComment(id);
    setReady(1);
  }, [engine]);
  const comments = useComments({state, engineRef, textareaRefs, refsReady, selectedState:null,
    stateConfig:getStateConfig(), isMobile:false, voiceConfigs:voices});
  return <main style={{position:'relative', height:'100dvh', background:'var(--color-bg-paper)'}}>
    <textarea readOnly aria-label="Original text" tabIndex={-1} value={cell.content}
      ref={el=>{if (el) textareaRefs.current.set(cell.id, el);}}/>
    {[...comments.commentGroups].map(([key, group]) => {
      const index = comments.groupPages.get(key) ?? 0;
      const id = group.comments[index].id;
      const expanded = comments.expandedCommentId === id;
      return <CommentGroupCard key={key} comments={group.comments} currentIndex={index}
        onNavigate={next => comments.handleGroupNavigate(key, next)}
        position={{top:110,left:0}} isExpanded={expanded}
        onToggleExpand={() => comments.setExpandedCommentId(expanded ? null : id)}
        onStar={() => comments.handleCommentStar(id)} onKill={() => comments.handleCommentKill(id)}
        onSendChatMessage={message => comments.handleCommentChatSend(id, message)}
        isChatProcessing={comments.commentChatProcessing.has(id)} voiceConfigs={voices}/>;
    })}
  </main>;
}

if (params.has('idle')) {
  const { initTheme: initNativeTheme } = await import('/app/_dream/utils/theme.native.ts');
  const { default: ScreenFrame } = await import('/src/components/ScreenFrame.native.tsx');
  const { default: IdleScreenSaver } = await import('/src/components/IdleScreenSaver.native.tsx');
  const { default: useIdleScreenSaver } = await import('/src/components/useIdleScreenSaver.native.ts');
  const { default: useInkColors } = await import('/src/components/useInkColors.native.ts');
  const { default: DeckAgentIcon, deckAgentColor } = await import('/app/_dream/components/deck/DeckAgentIcon.native.tsx');
  const { TextInput } = await import('react-native');
  // RN Web exposes the focused input node under the older method name.
  TextInput.State.currentlyFocusedInput ??= () => TextInput.State.currentlyFocusedField();
  initNativeTheme();
  function RetainedPage() {
    const [visible, setVisible] = useState(false);
    const [presses, setPresses] = useState(0);
    const idle = useIdleScreenSaver(false, false, setVisible);
    const colors = useInkColors();
    return <ScreenFrame>
      <TextInput accessibilityLabel="Unsent draft" onChangeText={idle.activity}/>
      <div data-testid="agent-icons">
        <DeckAgentIcon name="heart" color={deckAgentColor('blue', colors)}/>
        <DeckAgentIcon name="missing" color={deckAgentColor('missing', colors)}/>
      </div>
      <button style={{flex:1}} onClick={() => setPresses(count => count + 1)}>Underlying action {presses}</button>
      {visible && !idle.blocked && <IdleScreenSaver onClose={idle.dismiss}/>}
    </ScreenFrame>;
  }
  root.render(<div style={{height:'100dvh', display:'flex', flexDirection:'column'}}><RetainedPage/></div>);
} else if (params.has('clock')) {
  const { initTheme: initNativeTheme } = await import('/app/_dream/utils/theme.native.ts');
  const { default: StartupArtwork } = await import('/src/components/StartupArtwork.native.tsx');
  initNativeTheme();
  root.render(<StartupArtwork visible mode="clock"/>);
} else {
  await loadBrowserSession(async () => Response.json({user:{id:'1', email:'fixture@example.invalid',
    display_name:null, avatar_url:null, role:'user', created_at:null}, csrf_token:'v'.repeat(43)}));
  if (params.has('workspace')) {
    await import('/app/_dream/views/story-workspace/StoryWorkspaceDreamPage.css');
    const { StoryWorkspaceDreamLaunch } = await import('/app/_dream/views/story-workspace/StoryWorkspaceDreamLaunch.tsx');
    window.paths = [];
    window.selectTheme = setThemeMode;
    root.render(<StoryWorkspaceDreamLaunch onNavigate={href => window.paths.push(href)}/>);
  } else if (params.has('legacy-sidebar')) {
    const { default: Sidebar } = await import('/app/_dream/components/dashboard/Sidebar.tsx');
    // Exercise the component contract directly. The current app has no route to this layout.
    function LegacySidebar() {
      const [open, setOpen] = useState(true);
      return <Sidebar open={open} onClose={() => setOpen(false)}/>;
    }
    root.render(<LegacySidebar/>);
  } else {
    root.render(<WritingGroup/>);
  }
}
`;

let server: Awaited<ReturnType<typeof createServer>>;
let base: string;
const errors = new WeakMap<Page, string[]>();
test.beforeAll(async ({}, info) => {
  server = await createServer({
    root, configFile: false, logLevel: 'silent', cacheDir: info.outputPath('vite-ui-v31'),
    define: { global: 'globalThis' },
    optimizeDeps: { noDiscovery: true, include: [
      'react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime',
      'react-native-web', 'react-native-svg', 'react-native-svg/lib/module/elements.web.js',
      'i18next', 'react-i18next', 'react-icons/fa', 'ai', 'zod',
    ] },
    resolve: { alias: [
      { find: /^react-native$/, replacement: root + 'e2e/native/session-platform-web-boundary.ts' },
      { find: /^react-native-svg$/, replacement: root + 'e2e/native/svg-web-boundary.tsx' },
    ] },
    server: { host: '127.0.0.1', port: 0, strictPort: true },
    plugins: [{
      name: 'ui-guidelines-v31', enforce: 'pre',
      resolveId(id, importer) {
        if (id === '/ui-v31-entry.tsx') return '\0ui-v31-entry';
        if (id.endsWith('/interfaceSettings') && importer?.endsWith('/theme.native.ts')) {
          return root + 'src/platform/interfaceSettings.ios.ts';
        }
      },
      async load(id) {
        if (id === '\0ui-v31-entry') {
          return (await transformWithEsbuild(entry, 'ui-v31-entry.tsx',
            { loader: 'tsx', jsx: 'automatic', target: 'esnext' })).code;
        }
      },
      configureServer(vite) {
        vite.middlewares.use(async (req, res, next) => {
          if (req.url?.split('?')[0] !== '/ui-v31') return next();
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(await vite.transformIndexHtml('/ui-v31', '<!doctype html><html><head>' +
            '<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,">' +
            '</head><body><div id="root"></div><script type="module" src="/ui-v31-entry.tsx"></script></body></html>'));
        });
      },
    }],
  });
  await server.listen();
  const address = server.httpServer?.address();
  if (!address || typeof address === 'string') throw Error('UI fixture listener unavailable');
  base = 'http://127.0.0.1:' + address.port + '/ui-v31';
});
test.afterAll(async () => { await server?.close(); });
test.beforeEach(async ({ page }) => {
  const diagnostics: string[] = [];
  errors.set(page, diagnostics);
  page.on('pageerror', error => diagnostics.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') diagnostics.push(message.text());
  });
  await page.route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === new URL(base).origin && request.method() === 'GET' &&
        !/^\/(api|auth)\//.test(url.pathname)) return route.continue();
    diagnostics.push('Unexpected request: ' + request.method() + ' ' + url.pathname);
    return route.abort();
  });
});
test.afterEach(async ({ page }) => { expect(errors.get(page)).toEqual([]); });

async function keyboardFocus(control: Locator) {
  await expect(control).toBeFocused();
  await expect(control).toHaveCSS('outline-style', 'solid');
  await expect(control).toHaveCSS('outline-width', '2px');
}
async function evidence(page: Page, name: string) {
  await test.info().attach(name, { body: await page.screenshot({ animations: 'disabled' }), contentType: 'image/png' });
}

function rgb(hex: string) {
  if (!/^#[a-f\d]{6}$/i.test(hex)) throw Error('Expected opaque palette value, received ' + hex);
  return [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16));
}
function contrast(foreground: number[], background: number[]) {
  const luminance = (values: number[]) => {
    const [r, g, b] = values.map(value => value / 255)
      .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [low, high] = [luminance(foreground), luminance(background)].sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
}

async function openGroup(page: Page) {
  await page.goto(base);
  const trigger = page.getByRole('button', { name: /Sage:/ });
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  const copy = trigger.locator('strong').locator('..');
  await expect(copy).toHaveCSS('-webkit-line-clamp', '3');
  await page.keyboard.press('Tab');
  await keyboardFocus(trigger);
  await page.keyboard.press('Enter');
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(copy).toHaveCSS('overflow-y', 'auto');
  expect(await copy.evaluate(el => {
    el.scrollTop = el.scrollHeight;
    return el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
  })).toBe(true);
  return trigger;
}

test('Writing keeps feedback on the selected comment and returns keyboard focus on collapse', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openGroup(page);
  const choose = page.getByRole('button', { name: 'View comment 1 of 2' });
  const current = page.getByRole('button', { name: 'View comment 2 of 2' });
  const star = page.getByRole('button', { name: 'Star comment' });
  const negative = page.getByRole('button', { name: 'Mark as unhelpful and collapse' });
  const collapse = page.getByRole('button', { name: 'Collapse comment' });
  await expect(current).toHaveAttribute('aria-pressed', 'true');
  for (const control of [collapse, negative, star, current, choose]) {
    await page.keyboard.press('Shift+Tab');
    await keyboardFocus(control);
    const box = await control.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(24);
    expect(box?.height).toBeGreaterThanOrEqual(24);
  }
  await page.keyboard.press('Enter');
  await expect(choose).toHaveAttribute('aria-pressed', 'true');
  await expect(current).toHaveAttribute('aria-pressed', 'false');
  const echo = page.getByRole('button', { name: /Echo: Keep the quiet ending/ });
  await expect(echo).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await keyboardFocus(star);
  await page.keyboard.press('Space');
  await expect(star).toHaveAttribute('aria-pressed', 'true');
  await evidence(page, 'writing-keyboard-star');
  await collapse.press('Enter');
  await expect(echo).toBeFocused();
  await expect(echo).toHaveAttribute('aria-expanded', 'false');
  await echo.press('Enter');
  await expect(star).toHaveAttribute('aria-pressed', 'true');
  await star.press('Space');
  await expect(star).toHaveAttribute('aria-pressed', 'false');
  await negative.press('Enter');
  await expect(echo).toBeFocused();
  await expect(echo).toHaveAttribute('aria-expanded', 'false');
  expect(await page.evaluate(() => {
    const read = (window as any).readComment;
    return [read('first').feedback, read('last').feedback ?? null];
  })).toEqual(['kill', null]);
  await expect(page.getByRole('textbox', { name: 'Original text' })).toHaveValue('The last train');
});

for (const scheme of ['light', 'dark'] as const) {
  test('Writing preserves IME input, posts once and restores the Voice reply in ' + scheme, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.emulateMedia({ colorScheme: scheme });
    const posts: Array<{ id: string; message: { parts: Array<{ text: string }> } }> = [];
    let release!: () => void;
    const held = new Promise<void>(resolve => { release = resolve; });
    await page.route(new URL('/api/claude-agent', base).href, async route => {
      const request = route.request();
      if (request.method() !== 'POST') return route.fallback();
      posts.push(request.postDataJSON());
      await held;
      const frames = [
        { type: 'text-start', id: 'answer' },
        { type: 'text-delta', id: 'answer', delta: 'Look for the final bell.' },
        { type: 'text-end', id: 'answer' },
        { type: 'finish', finishReason: 'stop' },
      ];
      await route.fulfill({ contentType: 'text/event-stream', body: frames.map(frame =>
        'data: ' + JSON.stringify(frame) + '\n\n').join('') });
    });
    const trigger = await openGroup(page);
    const input = page.getByRole('textbox', { name: 'Reply to Sage' });
    const send = page.getByRole('button', { name: 'Send', exact: true });
    await input.fill('   ');
    await input.press('Enter');
    await expect(send).toBeDisabled();
    const draft = '哪一班车？';
    await input.fill(draft);
    await input.dispatchEvent('keydown', { key: 'Enter', code: 'Enter', isComposing: true });
    await input.dispatchEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 229 });
    await input.press('Shift+Enter');
    await expect(input).toHaveValue(draft);
    await expect(send).toBeEnabled();
    expect(posts).toHaveLength(0);
    const colors = await send.evaluate(el => {
      const css = getComputedStyle(el);
      return [css.color, css.backgroundColor].map(value => {
        if (!/^rgb\([\d, ]+\)$/.test(value) || css.opacity !== '1') throw Error('Expected opaque Send colors');
        return value.match(/\d+/g)!.map(Number);
      });
    });
    expect(contrast(colors[0], colors[1])).toBeGreaterThanOrEqual(4.5);
    await expect(send).toBeInViewport({ ratio: 1 });
    await evidence(page, 'writing-draft-' + scheme);
    try {
      if (scheme === 'light') await input.press('Enter');
      else await send.click();
      await expect(page.getByRole('status')).toHaveText('Thinking…');
      await expect(input).toBeDisabled();
      await expect(input).toHaveValue('');
      await expect(send).toBeDisabled();
      await expect.poll(() => posts.length).toBe(1);
      expect(posts[0].id).toBe('voice-sage');
      expect(posts[0].message.parts[0].text).toContain(draft);
    } finally {
      release();
    }
    const answer = page.getByText('Look for the final bell.', { exact: true });
    await expect(answer).toBeVisible();
    await expect(input).toBeEnabled();
    await expect(send).toBeDisabled();
    await expect(page.getByRole('status')).toHaveCount(0);
    await trigger.press('Enter');
    await expect(answer).toHaveCount(0);
    await trigger.press('Enter');
    await expect(page.getByText(draft, { exact: true })).toHaveCount(1);
    await expect(answer).toBeVisible();
    expect(posts).toHaveLength(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

for (const width of [360, 1280]) {
  test('Workbench retries a rejected collection, searches and reopens the exact Dream at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme: width === 360 ? 'dark' : 'light' });
    const id = 'run_' + 'a'.repeat(32);
    const href = '/story-workspace/dream?run=' + id;
    const run = {
      storyWorkspaceRunId: id, displayTitle: '雨夜站台', goalPrefix: '雨夜车站的故事',
      deckId: 'deck-a', deckDisplayName: '车站', workflowDisplayName: 'Dream', deckPluginVersion: '1.4.0',
      lifecycle: 'waiting_confirmation', outcome: 'initial', group: 'in_progress',
      stageRevisions: { characters: 1, scenes: 1, storyboards: 1 },
      confirmationAccepted: false, confirmationDispatched: false,
      lastActivityAt: '2026-08-05T10:00:00Z', createdAt: '2026-08-05T09:00:00Z',
      sortKey: '01:2026-08-05T10:00:00Z:2026-08-05T09:00:00Z:run_a', href,
    };
    let reads = 0;
    await page.route(new URL('/api/story-workspace/dream-runs', base).href, route => {
      if (route.request().method() !== 'GET') return route.fallback();
      return route.fulfill({ json: { runs: ++reads === 1 ? null : [run] } });
    });
    await page.goto(base + '?workspace');
    const history = page.getByRole('region', { name: '我的 Dream', exact: true });
    const alert = history.getByRole('alert');
    await expect(alert).toContainText('我的 Dream 暂时无法加载');
    await alert.getByRole('button', { name: '重试' }).press('Enter');
    const search = history.getByRole('searchbox', { name: '搜索我的 Dream' });
    await expect(search).toBeVisible();
    await expect(alert).toHaveCount(0);
    await page.keyboard.press('Tab');
    await keyboardFocus(search);
    await expect(search).toHaveCSS('outline-offset', '1px');
    await search.fill('不存在的标题');
    await expect(history.getByRole('status')).toHaveText('没有匹配的 Dream。');
    await expect(history.getByRole('link')).toHaveCount(0);
    await search.fill('雨夜');
    const link = history.getByRole('link', { name: /雨夜站台/ });
    await expect(link).toHaveAttribute('href', href);
    await expect(history.getByRole('search')).toContainText('1 个结果');
    await page.keyboard.press('Tab');
    await keyboardFocus(link);
    await evidence(page, 'dream-reentry-' + width);
    await page.keyboard.press('Enter');
    expect(await page.evaluate(() => (window as any).paths)).toEqual([href]);
    expect(reads).toBe(2);
  });
}

test('Manual dark keeps its workbench colors across OS changes and reload until System is selected', async ({ page }) => {
  await page.route(new URL('/api/story-workspace/dream-runs', base).href, route =>
    route.request().method() === 'GET' ? route.fulfill({ json: { runs: [] } }) : route.fallback());
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(base + '?workspace');
  const home = page.locator('.story-workspace-dream-home');
  const heading = page.getByRole('heading', { level: 1, name: 'Dream', exact: true });
  async function appearance(mode: InkThemeMode, paper: string, ink: string) {
    await expect(page.locator('html')).toHaveAttribute('data-theme-mode', mode);
    await expect(home).toHaveCSS('background-color', 'rgb(' + rgb(paper).join(', ') + ')');
    await expect(heading).toHaveCSS('color', 'rgb(' + rgb(ink).join(', ') + ')');
  }
  await appearance('system', '#1f1b16', '#f3eee6');
  await page.evaluate(() => (window as any).selectTheme('dark'));
  await appearance('dark', '#1d1916', '#f3e8d8');
  await page.emulateMedia({ colorScheme: 'light' });
  await appearance('dark', '#1d1916', '#f3e8d8');
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.reload();
  await appearance('dark', '#1d1916', '#f3e8d8');
  await page.evaluate(() => (window as any).selectTheme('system'));
  await appearance('system', '#1f1b16', '#f3eee6');
  await page.emulateMedia({ colorScheme: 'light' });
  await appearance('system', '#f6efe5', '#3f3429');
  await page.reload();
  await appearance('system', '#f6efe5', '#3f3429');
});

type Scheme = 'light' | 'dark';
async function checkArtwork(page: Page, mode: InkThemeMode, system: Scheme) {
  const colors = inkColors(mode, system === 'dark');
  const paper = ['color-bg-app', 'color-bg-paper', 'color-bg-surface-solid'] as const;
  const text = ['color-text-primary', 'color-text-body', 'color-text-secondary', 'color-text-muted',
    'color-action-link'] as const;
  const actions = ['color-action-primary', 'color-action-link', 'color-state-danger'] as const;
  for (const foreground of text) {
    for (const background of paper) {
      expect(contrast(rgb(colors[foreground]), rgb(colors[background])),
        mode + '/' + system + ' ' + foreground + ' over ' + background).toBeGreaterThanOrEqual(4.5);
    }
  }
  for (const background of actions) {
    expect(contrast(rgb(colors['color-text-on-action']), rgb(colors[background])),
      mode + '/' + system + ' action text over ' + background).toBeGreaterThanOrEqual(4.5);
  }
  const dark = mode === 'dark' || (mode === 'system' && system === 'dark');
  const hands = [colors['color-text-primary'], dark ? '#c8bcae' : '#7a6a59', dark ? '#81b7d2' : '#4a90e2'];
  const lines = page.getByTestId('startup-artwork').locator('svg line');
  await expect(lines).toHaveCount(3);
  for (const [index, hex] of hands.entries()) {
    await expect(lines.nth(index)).toHaveCSS('stroke', 'rgb(' + rgb(hex).join(', ') + ')');
    await expect(lines.nth(index)).toHaveAttribute('transform', /^rotate\(\d+ 625 650\)$/);
  }
  const shared = [...paper, ...text, 'color-border-focus', 'color-action-primary', 'color-text-on-action'] as const;
  const web = await page.evaluate(keys => {
    const style = getComputedStyle(document.documentElement);
    return keys.map(key => style.getPropertyValue('--' + key).trim());
  }, ['color-clock-minute', 'color-voice-blue', ...shared]);
  expect(web).toEqual([hands[1], hands[2], ...shared.map(key => colors[key])]);
}

for (const mode of ['light', 'dark', 'system'] as const) {
  test('Native foregrounds and rendered v4.2 hands follow ' + mode + ' across appearance changes', async ({ page }) => {
    await page.addInitScript(preference => {
      localStorage.setItem('ink-theme', preference);
      localStorage.setItem('ink-appearance-fixture:ink-theme', JSON.stringify(preference));
    }, mode);
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(base + '?clock&system=light');
    await checkArtwork(page, mode, 'light');
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.evaluate(() => (window as any).__appearanceFixture.systemChange('dark'));
    await checkArtwork(page, mode, 'dark');
    expect(await page.evaluate(() => (window as any).__appearanceFixture.writes)).toEqual([]);
    await evidence(page, 'clock-' + mode);
  });
}

test('Native idle clock respects editing, consumes dismissal and preserves the themed frame and draft', async ({ page }) => {
  const viewport = { width: 390, height: 844 };
  await page.setViewportSize(viewport);
  await page.clock.install();
  await page.goto(base + '?idle&system=light');
  const frame = page.getByLabel('Kastention application', { exact: true });
  const draft = frame.getByRole('textbox', { name: 'Unsent draft' });
  const icons = frame.getByTestId('agent-icons').locator('svg');
  const overlay = frame.getByTestId('idle-screen-saver');
  const action = frame.getByRole('button', { name: 'Underlying action 0' });
  const color = (hex: string) => 'rgb(' + rgb(hex).join(', ') + ')';
  const expectFrame = async (dark: boolean) => {
    const palette = inkColors('system', dark);
    await expect(frame).toHaveCSS('background-color', color(palette['color-bg-app']));
    expect(await frame.boundingBox()).toEqual({ x: 0, y: 0, ...viewport });
    await expect(icons.first().locator('path')).toHaveCSS('fill', color(palette['color-voice-blue']));
    await expect(icons.last().locator('path')).toHaveCSS('fill', color(palette['color-action-link']));
  };
  await expect(icons).toHaveCount(2);
  await expect(icons.first()).toHaveAttribute('viewBox', '0 0 512 512');
  await expect(icons.last()).toHaveAttribute('viewBox', '0 0 576 512');
  await expectFrame(false);
  await draft.fill('Keep this unsent draft');
  await page.clock.fastForward(IDLE_SCREEN_SAVER_DELAY_MS + 100);
  await expect(draft).toBeFocused();
  await expect(overlay).toHaveCount(0);
  await draft.blur();
  await page.clock.fastForward(IDLE_SCREEN_SAVER_DELAY_MS + 100);
  const close = overlay.getByRole('button', { name: '关闭屏保', exact: true });
  await expect(close).toBeVisible();
  await expect(overlay.getByText('点击任意位置关闭', { exact: true })).toBeInViewport();
  await expect(overlay.getByTestId('startup-artwork').locator('svg line')).toHaveCount(3);
  await expect(overlay.getByTestId('idle-thread-presence')).toHaveCount(0);
  await page.evaluate(() => (window as any).__appearanceFixture.systemChange('dark'));
  await expectFrame(true);
  await expect(overlay.getByText('Kastention', { exact: true })).toHaveCSS('color', color(inkColors('system', true)['color-text-primary']));
  await evidence(page, 'native-idle-dark');
  await close.click();
  await expect(overlay).toHaveCount(0);
  await expect(action).toBeVisible();
  await expect(draft).toHaveValue('Keep this unsent draft');
  await action.click();
  await expect(frame.getByRole('button', { name: 'Underlying action 1' })).toBeVisible();
  expect(await page.evaluate(() => (window as any).__appearanceFixture.writes)).toEqual([]);
});

test('Legacy dashboard sidebar saves keyboard theme choices and closes only its overlay on desktop', async ({ page }) => {
  let theme: InkThemeMode = 'system';
  const updates: unknown[] = [];
  await page.route(new URL('/api/gateway/models', base).href, route =>
    route.request().method() === 'GET' ? route.fulfill({ json: { data: composerModels,
      defaultModelAlias: composerModels[0].modelAlias } }) : route.fallback());
  await page.route(new URL('/api/system-config', base).href, route => {
    const request = route.request();
    if (request.method() === 'PUT') {
      if (request.headers()['x-ink-csrf'] !== 'v'.repeat(43)) return route.fallback();
      const patch = request.postDataJSON();
      updates.push(patch);
      theme = patch.theme;
    } else if (request.method() !== 'GET') return route.fallback();
    return route.fulfill({ json: { data: { theme, workspace_enabled: false } } });
  });
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(base + '?legacy-sidebar');
  const sidebar = page.getByRole('complementary');
  const models = sidebar.getByRole('combobox', { name: '平台 Gateway 模型' });
  await expect(models).toHaveValue(composerModels[0].modelAlias);
  await expect(models.getByRole('option', { name: /IM Unavailable Model/ })).toBeDisabled();
  const expected: { theme: InkThemeMode }[] = [];
  for (const [label, mode] of [['Light', 'light'], ['System', 'system'], ['Dark', 'dark']] as const) {
    const choice = sidebar.getByRole('button', { name: label, exact: true });
    await page.keyboard.press('Tab');
    await keyboardFocus(choice);
    await page.keyboard.press('Enter');
    expected.push({ theme: mode });
    await expect.poll(() => updates).toEqual(expected);
    await expect(page.locator('html')).toHaveAttribute('data-theme-mode', mode);
    const colors = inkColors(mode, true);
    await expect(sidebar).toHaveCSS('background-color', 'rgb(' + rgb(colors['color-bg-app']).join(', ') + ')');
    await expect(choice).toHaveCSS('border-top-color', 'rgb(' + rgb(colors['color-border-focus']).join(', ') + ')');
  }
  await evidence(page, 'legacy-dashboard-dark');
  const overlay = page.locator('#root > div');
  await overlay.click({ position: { x: 900, y: 100 } });
  await expect(overlay).toHaveCount(0);
  await expect(sidebar).toBeVisible();
  await page.emulateMedia({ colorScheme: 'light' });
  await page.reload();
  await expect(models).toHaveValue(composerModels[0].modelAlias);
  await expect(page.locator('html')).toHaveAttribute('data-theme-mode', 'dark');
  await expect(sidebar).toHaveCSS('background-color', 'rgb(' + rgb(inkColors('dark', false)['color-bg-app']).join(', ') + ')');
  expect(updates).toEqual(expected);
});
