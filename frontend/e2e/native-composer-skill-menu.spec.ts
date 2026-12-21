// [Input] Production native composer, command menu, editor and document with synthetic catalog and Thread receipts.
// [Output] RNW keyboard and selection journeys at narrow widths with request counts and stale-response isolation.
// [Pos] Local browser fixture for the native input surface. Device keyboard, files, backend and models stay outside it.
// [Sync] 2026-12-19: Cover on-demand discovery, built-in compact, draft-only selection and retired Thread reads.

import {expect, test, type Page} from '@playwright/test';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {createServer, transformWithEsbuild, type ViteDevServer} from 'vite';
import {installComposerApi} from './fixtures/chatComposerApi';

const root = fileURLToPath(new URL('../', import.meta.url));
let server: ViteDevServer;
let origin: string;

const entry = `
import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import i18n from '/app/_dream/i18n.ts';
import Dock from '/app/_dream/components/chat/AIInputDock.native.tsx';
await i18n.changeLanguage('en');
function Harness() {
  const [thread, setThread] = useState('first');
  const [sends, setSends] = useState(0);
  return <main style={{display:'flex', flexDirection:'column', padding:8}}>
    <button onMouseDown={event => event.preventDefault()} onClick={() => setThread('second')}>Switch Thread</button>
    <output data-testid="submissions">{sends}</output>
    <Dock origin={location.origin} threadId={thread} deckId={'deck-' + thread}
      workspaceEnabled fullAccessEnabled={false} onOpenSketch={() => {throw Error('Unexpected sketch');}}
      onSendMessage={() => setSends(count => count + 1)} />
  </main>;
}
createRoot(document.getElementById('root')).render(<Harness/>);`;

// The native editor owns the message protocol. Forward only the original document's messages.
const documentEntry = `
import {createRoot} from 'react-dom/client';
import Document from '/app/_dream/components/chat/MarkdownInputDocument.tsx';
window.ReactNativeWebView = {postMessage: raw => parent.postMessage({composer: raw}, location.origin)};
createRoot(document.getElementById('root')).render(<Document/>);`;
const webView = `
import {forwardRef, useEffect, useImperativeHandle, useRef} from 'react';
export const WebView = forwardRef(function WebView(props, ref) {
  const frame = useRef(null), current = useRef(props);
  current.current = props;
  useEffect(() => {
    current.current.onLoadStart?.();
    const receive = event => {
      if (event.source !== frame.current?.contentWindow || event.origin !== location.origin ||
          typeof event.data?.composer !== 'string') return;
      current.current.onMessage({nativeEvent:{url:frame.current.contentWindow.location.href, data:event.data.composer}});
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [props.source.uri]);
  useImperativeHandle(ref, () => ({
    injectJavaScript: script => frame.current.contentWindow.eval(script),
    reload: () => frame.current.contentWindow.location.reload(),
  }), []);
  return <iframe ref={frame} title="Composer" src={props.source.uri} style={{width:'100%',height:'100%',border:0}}/>;
});`;
const files = `
export const createNativeFileUploadAdapter = () => ({request: fetch, dispose() {}});
export const pickNativeFiles = () => {throw Error('Unexpected picker');};
export const releaseNativeFiles = ids => {if (ids.length) throw Error('Unexpected file release');};`;

test.beforeAll(async ({}, info) => {
  const modules = new Map([
    ['/skills-root.tsx', entry], ['/skills-document.tsx', documentEntry],
    ['react-native-webview', webView], ['skills-files', files],
  ]);
  server = await createServer({
    root, configFile: false, logLevel: 'silent', define: {__DEV__: 'false'},
    cacheDir: join(info.project.outputDir, 'native-skills-vite-' + info.workerIndex),
    server: {host: '127.0.0.1', port: 0, hmr: false},
    resolve: {alias: [
      {find: /^react-native$/, replacement: root + 'e2e/native/reflections-platform-web-boundary.ts'},
      {find: /^react-native-svg$/, replacement: root + 'e2e/native/svg-web-boundary.tsx'},
    ]},
    optimizeDeps: {include: ['react', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime',
      'react-native-web', 'react-native-svg/lib/module/elements.web.js', 'i18next', 'react-i18next',
      '@tiptap/react', '@tiptap/markdown', '@tiptap/extension-placeholder', '@tiptap/starter-kit',
      '@tiptap/pm/history', '@tiptap/pm/model']},
    plugins: [{
      name: 'native-composer-skills', enforce: 'pre',
      resolveId(id, importer) {
        if (modules.has(id)) return '\0' + id;
        if (id.endsWith('/platform/fileUpload.native')) return '\0skills-files';
        if (id === './MarkdownInputEditor' && importer?.endsWith('/AIInputDock.native.tsx')) {
          return root + 'app/_dream/components/chat/MarkdownInputEditor.native.tsx';
        }
      },
      async load(id) {
        const source = id.startsWith('\0') && modules.get(id.slice(1));
        if (source) return (await transformWithEsbuild(source, 'native-skills.tsx', {loader: 'tsx', jsx: 'automatic'})).code;
      },
      configureServer(vite) {
        vite.middlewares.use(async (req, res, next) => {
          const path = req.url?.split('?')[0];
          if (path !== '/skills' && path !== '/native/composer') return next();
          const src = path === '/skills' ? '/skills-root.tsx' : '/skills-document.tsx';
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(await vite.transformIndexHtml(path,
            '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,">' +
            '<div id="root"></div><script type="module" src="' + src + '"></script>'));
        });
      },
    }],
  });
  await server.listen();
  const address = server.httpServer?.address();
  if (!address || typeof address === 'string') throw Error('Native composer fixture needs a loopback port');
  origin = 'http://127.0.0.1:' + address.port;
});

test.afterAll(async () => { await server?.close(); });

async function openDock(page: Page, holdFirst?: Promise<void>) {
  const receipts: string[] = [], references: string[] = [], errors: string[] = [];
  let catalogs = 0;
  page.on('pageerror', error => errors.push(error.message));
  await installComposerApi(page);
  await page.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url()), path = url.pathname;
    if (url.origin !== origin || request.method() !== 'GET' || path.startsWith('/auth/')) {
      errors.push(request.method() + ' ' + path);
      return route.abort();
    }
    if (!path.startsWith('/api/')) return route.continue();
    if (path === '/api/claude-agent/skill-commands') {
      catalogs++;
      const name = holdFirst && catalogs === 1 ? 'scene-retired' : 'scene-beat';
      return route.fulfill({json: {commands: [{name, command: '/' + name}]}});
    }
    const receipt = path.match(/^\/api\/claude-agent\/threads\/(first|second)\/plugin-load-receipt$/);
    if (receipt) {
      const thread = receipt[1];
      receipts.push(thread);
      if (thread === 'first') await holdFirst;
      return route.fulfill({json: {thread_id: thread, deck_id: 'deck-' + thread, workspace_found: false,
        receipt: null, launch_manifest: null}});
    }
    const plugins = path.match(/^\/api\/decks\/(deck-first|deck-second)\/claude-plugins$/);
    if (plugins) {
      references.push(plugins[1]);
      return route.fulfill({json: {deck_id: plugins[1], refs: []}});
    }
    if (path === '/api/claude-plugins/installations') return route.fulfill({json: {installations: []}});
    return route.fallback();
  });
  await page.goto(origin + '/skills');
  const editor = page.frameLocator('iframe[title="Composer"]').getByRole('textbox', {name: 'Chat input'});
  const menu = page.getByRole('menu', {name: 'Chat commands'});
  await expect(editor).toBeVisible();
  await expect(page.getByTestId('model-selector-button')).toContainText('IM Model Alpha');
  return {editor, menu, receipts, references, errors, catalogs: () => catalogs};
}

test('native slash selection keeps the original draft editable and only an explicit send submits it', async ({page}, info) => {
  await page.setViewportSize({width: 320, height: 720});
  const {editor, menu, receipts, references, errors, catalogs} = await openDock(page);
  await editor.fill('Notes with /scene');
  const send = page.getByRole('button', {name: 'Send message', exact: true});
  await expect(send).toBeEnabled();
  await expect(menu).toHaveCount(0);
  expect(receipts).toEqual([]);
  expect(catalogs()).toBe(0);
  await editor.fill('/');
  const compact = menu.getByRole('menuitem', {name: /^\/compact .*Usage unavailable/});
  const scene = menu.getByRole('menuitem', {name: '/scene-beat Kastention', exact: true});
  await expect(compact).toBeVisible();
  await expect(scene).toBeVisible();
  for (const option of [scene, compact]) {
    await expect(option).toBeInViewport({ratio: 1});
    expect((await option.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await option.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
  }
  await page.screenshot({path: info.outputPath('native-commands-320.png')});
  await editor.fill('/sc');
  await expect(compact).toHaveCount(0);
  await expect(scene).toBeVisible();
  await editor.press('Escape');
  await expect(menu).toHaveCount(0);
  await expect(editor).toHaveText('/sc');
  expect(catalogs()).toBe(1);
  await editor.fill('/sce');
  await expect(scene).toBeVisible();
  await editor.press('Enter');
  await expect(editor).toHaveText('/scene-beat');
  await expect(menu).toHaveCount(0);
  await expect(page.getByTestId('submissions')).toHaveText('0');
  expect(receipts).toEqual(['first', 'first']);
  expect(references).toEqual(['deck-first', 'deck-first']);
  await send.click();
  await expect(page.getByTestId('submissions')).toHaveText('1');
  await expect(editor).toHaveText('');
  expect(errors).toEqual([]);
});

test('native compact remains available during discovery and a late Thread cannot replace current commands', async ({page}) => {
  await page.setViewportSize({width: 390, height: 740});
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  const {editor, menu, receipts, references, errors, catalogs} = await openDock(page, pending);
  try {
    await editor.fill('/');
    await expect(menu.getByRole('menuitem', {name: /^\/compact /})).toBeVisible();
    await expect.poll(() => receipts).toEqual(['first']);
    await expect.poll(catalogs).toBe(1);
    await editor.fill('/s');
    await editor.fill('/sc');
    await page.getByRole('button', {name: 'Switch Thread'}).click();
    const current = menu.getByRole('menuitem', {name: '/scene-beat Kastention', exact: true});
    await expect(current).toBeVisible();
    expect(receipts).toEqual(['first', 'second']);
    expect(catalogs()).toBe(2);
    const retired = page.waitForResponse('**/api/claude-agent/threads/first/plugin-load-receipt');
    release();
    await (await retired).finished();
    await editor.press('Tab');
    await expect(editor).toHaveText('/scene-beat');
    await expect(menu).toHaveCount(0);
    await expect(page.getByTestId('submissions')).toHaveText('0');
    expect(references).toEqual(['deck-second']);
    expect(errors).toEqual([]);
  } finally {
    release();
  }
});
