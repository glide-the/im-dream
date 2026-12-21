// [Sync] 2026-12-19: Observe duplicate prevention inside the submitting document before navigation commits.
// [Sync] 2026-12-18: Exercise production account layout, contrast and form keyboard access.
// [Input] Original AuthProvider/AuthEntry and isolated public session/options DTOs.
// [Sync] 2026-11-24: verify pressed and pending buttons, single submission and retained-form recovery in the iOS sheet.
// [Output] Wide/narrow recovery, current-session restoration and original top-level form POST receipts.
// [Pos] Provider-free browser regression; no real credentials, accounts, database or model requests.
// [Sync] 2026-10-25: retry reloads the original page; credential errors retain the normal form interaction.
// [Sync] 2026-11-02: qualify original login/register switching and host error delivery without creating accounts.
import { expect, test, type Page } from '@playwright/test';
import { createServer as createNetServer } from 'node:net';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

test.use({ channel: 'chrome' });
let server: Awaited<ReturnType<typeof createServer>>;
let base: string;
const admin = 'https://admin.example.test';
const actions = { password_action: `${admin}/auth/dream/password`, google_action: `${admin}/auth/dream/google` };
const session = { user: { id: '1', email: 'recovery@example.test', display_name: 'Recovery QA', avatar_url: null,
  role: 'user', created_at: null }, csrf_token: 'r'.repeat(43) };
// Scope: AuthProvider public state and AuthEntry navigation change; Project,
// Episode, canonical/private artifacts, Hooks, database and models are out of scope.
const diagnostics = new WeakMap<Page, string[]>();
const entry = `
  import React,{useState} from 'react';
  import { createRoot } from 'react-dom/client';
  import { AuthProvider, useAuth } from '/app/_dream/contexts/AuthContext.tsx';
  import LoginForm from '/app/_dream/components/Auth/LoginForm.tsx';
  import RegisterForm from '/app/_dream/components/Auth/RegisterForm.tsx';
  import '/app/_dream/index.css';
  import '/app/_dream/App.css';
  import {initTheme} from '/app/_dream/utils/theme.ts';
  initTheme();
  function Surface() {
    const auth = useAuth();
    const [mode,setMode]=useState('login');
    if (auth.isLoading) return React.createElement('p', null, 'Loading session');
    if (auth.isAuthenticated) return React.createElement('h1', null, 'Session restored');
    return mode==='login'?React.createElement(LoginForm,{onSuccess:()=>{},onSwitchToRegister:()=>setMode('register')}):React.createElement(RegisterForm,{onSuccess:()=>{},onSwitchToLogin:()=>setMode('login')});
  }
  createRoot(document.querySelector('#root')).render(React.createElement(AuthProvider, null, React.createElement(Surface)));
`;

test.beforeAll(async () => {
  const port = await new Promise<number>((resolve, reject) => {
    const probe = createNetServer();
    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const address = probe.address();
      if (!address || typeof address === 'string') { probe.close(); reject(new Error('Fixture address unavailable')); return; }
      probe.close(error => error ? reject(error) : resolve(address.port));
    });
  });
  server = await createServer({ root: fileURLToPath(new URL('../', import.meta.url)), configFile: false,
    logLevel: 'silent', server: {host:'127.0.0.1', port, strictPort:true}, plugins: [{
      name:'auth-entry-recovery-fixture', enforce:'pre',
      configureServer(vite) { vite.middlewares.use(async (request, response, next) => {
        if (request.url?.split('?')[0] !== '/auth-entry-recovery') return next();
        response.setHeader('Content-Type', 'text/html');
        response.end(await vite.transformIndexHtml('/auth-entry-recovery', `<html><head><link rel="icon" href="data:,"></head><body>
          <div id="root" class="app-account-entry"></div><script type="module" src="/auth-entry-recovery.js"></script></body></html>`));
      }); },
      resolveId(id) { return id === '/auth-entry-recovery.js' ? '\0auth-entry-recovery.js' : null; },
      load(id) { return id === '\0auth-entry-recovery.js' ? entry : null; },
    }] });
  await server.listen();
  base = `http://127.0.0.1:${port}/auth-entry-recovery`;
});
test.afterAll(async () => { await server?.close(); });
test.beforeEach(async ({page}) => {
  const errors: string[] = [];
  diagnostics.set(page, errors);
  const publicRead = (value: string) => {
    try { return ['/auth/session', '/auth/options'].includes(new URL(value).pathname); }
    catch { return false; }
  };
  page.on('pageerror', error => errors.push(`pageerror: ${error.message}`));
  page.on('console', message => {
    if (message.type() !== 'error') return;
    if (publicRead(message.location().url) && /status of (401|503)/.test(message.text())) return;
    errors.push(`console: ${message.text()}`);
  });
  page.on('requestfailed', request => {
    const failure = request.failure()?.errorText ?? '';
    if (publicRead(request.url()) && failure.includes('ERR_ABORTED')) return;
    errors.push(`requestfailed: ${failure}`);
  });
  page.on('response', response => {
    const url = new URL(response.url());
    if (url.pathname.startsWith('/auth/') && !['/auth/session', '/auth/options', '/auth/dream/password'].includes(url.pathname)) errors.push(`unexpected auth response: ${url.pathname}`);
  });
  await page.route('**/*', route => {
    if (new URL(route.request().url()).origin === new URL(base).origin) return route.continue();
    errors.push('Unexpected external request');
    return route.abort();
  });
});
test.afterEach(async ({page}, info) => {
  const errors = diagnostics.get(page) ?? [];
  await info.attach('auth-recovery-diagnostics', {body:JSON.stringify(errors), contentType:'application/json'});
  if (info.status !== info.expectedStatus) await info.attach('auth-recovery-failure', {body:await page.screenshot(), contentType:'image/png'});
  expect(errors).toEqual([]);
});

for (const width of [1440, 390]) {
  test.describe(`${width}px original auth recovery`, () => {
    test.use({ viewport: {width, height:900} });
    test('options failure reloads original reads and restores the normal forms', async ({page}) => {
      let optionsReads = 0, sessionReads = 0, posts = 0;
      page.on('request', request => { if (request.method() === 'POST') posts++; });
      await page.route('**/auth/session', route => { sessionReads++; return route.fulfill({status:401, json:{}}); });
      await page.route('**/auth/options', route => route.fulfill(++optionsReads === 1
        ? {status:503, json:{detail:'BFF_ADMIN_UNAVAILABLE'}} : {json:actions}));
      await page.goto(base);
      await expect(page.getByRole('alert')).toContainText('Login is temporarily unavailable.');
      await expect(page.getByRole('button', {name:'Login', exact:true})).toBeDisabled();
      await expect(page.getByRole('button', {name:'Continue with Google', exact:true})).toBeDisabled();
      const retry = page.getByRole('button', {name:'Try again', exact:true});
      await expect(retry).toBeInViewport();
      await page.screenshot({path:`output/playwright/ios-auth-recovery-${width}.png`});
      await retry.focus();
      await retry.press('Enter');
      await expect(page.getByRole('button', {name:'Login', exact:true})).toBeEnabled();
      await expect(page.getByRole('button', {name:'Continue with Google', exact:true})).toBeEnabled();
      await expect(page.getByRole('alert')).toHaveCount(0);
      expect(optionsReads).toBe(2); expect(sessionReads).toBe(2); expect(posts).toBe(0);
      await expect(page.locator('form').filter({has:page.locator('input[name=password]')})).toHaveAttribute('action', actions.password_action);
      await expect(page.locator('form').filter({has:page.locator('input[name=password]')})).toHaveAttribute('method', 'post');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });

    test('session failure reloads and restores only the validated original session', async ({page}) => {
      let sessionReads = 0, posts = 0;
      page.on('request', request => { if (request.method() === 'POST') posts++; });
      await page.route('**/auth/session', route => route.fulfill(++sessionReads === 1
        ? {status:503, json:{detail:'BFF_ADMIN_UNAVAILABLE'}} : {json:session}));
      await page.route('**/auth/options', route => route.fulfill({json:actions}));
      await page.goto(base);
      await expect(page.getByRole('alert')).toContainText('Unable to check your session.');
      await page.getByRole('button', {name:'Try again', exact:true}).click();
      await expect(page.getByRole('heading', {name:'Session restored', exact:true})).toBeVisible();
      expect(sessionReads).toBe(2); expect(posts).toBe(0);
      await expect(page.locator('form')).toHaveCount(0);
    });

    test('credential feedback preserves original top-level password and Google forms', async ({page}) => {
      await page.route('**/auth/session', route => route.fulfill({status:401, json:{}}));
      await page.route('**/auth/options', route => route.fulfill({json:actions}));
      const submissions: URLSearchParams[] = [];
      await page.route(`${admin}/auth/dream/password`, route => {
        expect(route.request().isNavigationRequest()).toBe(true);
        expect(route.request().method()).toBe('POST');
        submissions.push(new URLSearchParams(route.request().postData() ?? ''));
        return route.fulfill({contentType:'text/html', body:'<html><head><link rel="icon" href="data:,"></head><body><h1>Original form submitted</h1></body></html>'});
      });
      await page.goto(`${base}?auth_error=credentials`);
      await expect(page.getByRole('alert')).toHaveText('Login failed. Check your email and password.');
      await expect(page.getByRole('button', {name:'Try again', exact:true})).toHaveCount(0);
      await expect(page.locator('form').filter({has:page.getByRole('button', {name:'Continue with Google', exact:true})})).toHaveAttribute('action', actions.google_action);
      await page.getByLabel('Email', {exact:true}).fill('recovery@example.test');
      await page.getByLabel('Password', {exact:true}).fill('fixture-password-only');
      await expect(page.getByLabel('Password', {exact:true})).toHaveAttribute('type', 'password');
      await page.getByRole('button', {name:'Login', exact:true}).click();
      await expect(page.getByRole('heading', {name:'Original form submitted', exact:true})).toBeVisible();
      expect(submissions).toHaveLength(1);
      expect(Object.fromEntries(submissions[0])).toEqual({mode:'login', return_to:'/auth-entry-recovery', email:'recovery@example.test', password:'fixture-password-only'});
    });

    test('registration keeps the original form target and returns its failure to host diagnostics',async({page})=>{
      await page.addInitScript(()=>{
        const host=window as any;host.__accountErrors=[];host.__INK_NATIVE_HOST__={framework:'react-native'};
        host.webkit={messageHandlers:{inkHostState:{postMessage:(value:unknown)=>host.__accountErrors.push(value)}}};
      });
      await page.route('**/auth/session',route=>route.fulfill({status:401,json:{}}));
      await page.route('**/auth/options',route=>route.fulfill({json:actions}));
      let mode:string|null=null;
      await page.route(`${admin}/auth/dream/password`,route=>{
        expect(route.request().isNavigationRequest()).toBe(true);
        mode=new URLSearchParams(route.request().postData()??'').get('mode');
        return route.fulfill({status:303,headers:{location:base+'?auth_error=registration'}});
      });
      await page.goto(base);
      await page.getByRole('button',{name:'Register',exact:true}).click();
      await expect(page.getByRole('heading',{name:'Create Account'})).toBeVisible();
      await expect(page.getByLabel('Display Name (Optional)')).toBeVisible();
      await page.getByLabel('Email',{exact:true}).fill('recovery@example.test');
      await page.locator('input[name="password"]').fill('fixture-password-only');
      await expect(page.getByRole('button',{name:'Register',exact:true})).toBeEnabled();
      await page.getByRole('button',{name:'Register',exact:true}).click();
      await expect(page.getByRole('alert')).toContainText('Account creation was not completed.');
      expect(mode).toBe('register');
      await expect.poll(()=>page.evaluate(()=>(window as any).__accountErrors.some((value:any)=>value.authError?.source==='registration'&&value.authError.error.includes('auth_error=registration')))).toBe(true);
      expect(await page.evaluate(()=>JSON.stringify((window as any).__accountErrors))).not.toContain('fixture-password-only');
    });
  });
}

test.describe('iOS login sheet feedback', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, '__INK_NATIVE_HOST__', { value: { framework: 'react-native' } });
    });
    await page.route('**/auth/session', route => route.fulfill({ status: 401, json: {} }));
    await page.route('**/auth/options', route => route.fulfill({ json: actions }));
    await page.goto(base);
  });

  for (const mode of ['login', 'register'] as const) {
    test(`${mode} shows progress only after validation and submits once`, async ({ page }) => {
      if (mode === 'register') await page.getByRole('button', { name: 'Register', exact: true }).click();
      const submit = page.getByRole('button', { name: mode === 'login' ? 'Login' : 'Register', exact: true });
      await submit.click();
      await expect(submit).toBeEnabled();
      await expect(page.getByRole('status')).toBeEmpty();
      await page.getByLabel('Email', { exact: true }).fill('recovery@example.test');
      await page.locator('input[name=password]').fill('fixture-password-only');

      let release!: () => void;
      const hold = new Promise<void>(resolve => { release = resolve; });
      const posts: URLSearchParams[] = [];
      await page.route(actions.password_action, async route => {
        posts.push(new URLSearchParams(route.request().postData() ?? ''));
        await hold;
        await route.fulfill({ status: 303, headers: { location: base + '?auth_error=' + (mode === 'login' ? 'credentials' : 'registration') } });
      });
      try {
        const box = (await submit.boundingBox())!;
        // Observe the original document from its submit event. A new evaluate call
        // can wait for the same navigation whose response this fixture is holding.
        let feedback: unknown;
        await page.exposeFunction('recordPendingFeedback', (sample: unknown) => { feedback = sample; });
        await submit.evaluate(node => {
          const button = node as HTMLButtonElement;
          const form = button.form!;
          form.addEventListener('submit', () => {
            requestAnimationFrame(() => {
              const { x, y, width, height } = button.getBoundingClientRect();
              let duplicatePrevented = false;
              document.addEventListener('submit', event => {
                duplicatePrevented = event.target === form && event.defaultPrevented;
              }, { once: true });
              form.requestSubmit();
              void (window as unknown as Window & {recordPendingFeedback: (value: unknown) => Promise<void>}).recordPendingFeedback({
                label: button.textContent,
                announcement: document.querySelector('[role="status"]')?.textContent,
                allDisabled: Array.from(document.querySelectorAll('button')).every(control => control.disabled),
                box: { x, y, width, height },
                duplicatePrevented,
              });
            });
          }, { once: true });
        });
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
        await expect(submit).toHaveCSS('opacity', '0.72');
        await page.mouse.up();
        const label = mode === 'login' ? 'Signing in…' : 'Creating account…';
        await expect.poll(() => feedback).toEqual({ label, announcement: label, allDisabled: true, box, duplicatePrevented: true });
        await expect.poll(() => posts.length).toBe(1);
      } finally { release(); }
      await expect(page.getByRole('alert')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Login', exact: true })).toBeEnabled();
      expect(posts.map(post => post.get('mode'))).toEqual([mode]);
    });
  }

  test('Google cancellation restores the draft and navigation failure allows another submission', async ({ page }) => {
    const google = page.getByRole('button', { name: 'Continue with Google' });
    const email = page.getByLabel('Email', { exact: true });
    const password = page.locator('input[name=password]');
    await email.fill('recovery@example.test');
    await password.fill('fixture-password-only');
    // The native navigation delegate consumes the POST while keeping this document alive.
    await page.evaluate(() => document.addEventListener('submit', event => event.preventDefault()));
    await google.click();
    await expect(page.getByRole('status')).toHaveText('Connecting to Google…');
    await expect(page.getByRole('button', { name: 'Register', exact: true })).toBeDisabled();
    await page.evaluate(() => window.dispatchEvent(new CustomEvent('ink:account-form-restored')));
    await expect(google).toBeEnabled();
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(email).toHaveValue('recovery@example.test');
    await expect(password).toHaveValue('fixture-password-only');
    await password.press('Enter');
    await expect(page.getByRole('status')).toHaveText('Signing in…');
    await page.evaluate(() => window.dispatchEvent(new CustomEvent('ink:account-form-restored', { detail: { navigationFailed: true } })));
    await expect(page.getByRole('alert')).toHaveText('Could not connect. Please try again.');
    await expect(page.getByRole('button', { name: 'Login', exact: true })).toBeEnabled();
    await google.click();
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
    await expect(google).toBeEnabled();
  });
});

test('login diagnostics include the HTTP failure message even when WebKit stack excludes it',async({page})=>{
  await page.addInitScript(()=>{
    const host=window as any;host.__accountErrors=[];host.__INK_NATIVE_HOST__={framework:'react-native'};
    host.webkit={messageHandlers:{inkHostState:{postMessage:(value:unknown)=>host.__accountErrors.push(value)}}};
    const OriginalError=Error;
    const frame=(error:Error)=>{error.stack='@http://localhost/original-webkit-frame.js:1:1';return error;};
    host.Error=new Proxy(OriginalError,{
      construct:(target,args,newTarget)=>frame(Reflect.construct(target,args,newTarget)),
      apply:(target,receiver,args)=>frame(Reflect.apply(target,receiver,args)),
    });
  });
  await page.route('**/auth/session',route=>route.fulfill({status:401,json:{}}));
  await page.route('**/auth/options',route=>route.fulfill({status:503,json:{detail:'BFF_ADMIN_UNAVAILABLE'}}));
  await page.goto(base);
  await expect(page.getByRole('alert')).toContainText('Login is temporarily unavailable.');
  await expect.poll(()=>page.evaluate(()=>(window as any).__accountErrors.some((value:any)=>value.authError?.source==='login'&&value.authError.error.includes('AUTH_OPTIONS_UNAVAILABLE (HTTP 503)')))).toBe(true);
});

for (const mode of ['light','dark','system'] as const) {
  test('short account form retains keyboard reach and actual text contrast in '+mode, async ({page}, info) => {
    await page.setViewportSize({width:320,height:360});
    await page.emulateMedia({colorScheme:mode === 'dark' ? 'light' : 'dark'});
    await page.addInitScript(value => localStorage.setItem('ink-theme', value), mode);
    await page.route('**/auth/session', route => route.fulfill({status:401, json:{}}));
    await page.route('**/auth/options', route => route.fulfill({json:actions}));
    await page.goto(base+'?auth_error=credentials');
    await expect(page.locator('html')).toHaveCSS('color-scheme',mode === 'light' ? 'light' : 'dark');
    const card = page.locator('.account-entry-card');
    const action = card.getByRole('button',{name:'Login',exact:true});
    await expect(action).toBeEnabled();
    await expect(card.getByRole('alert')).toBeVisible();
    const measures = await card.evaluate(element => {
      // Composite each solid foreground through its translucent ancestor surfaces.
      // This sheet is opaque, so the banner outside it never enters these samples.
      const ctx = document.createElement('canvas').getContext('2d')!;
      function rgb(css:string) {
        ctx.clearRect(0,0,1,1);
        ctx.fillStyle=css;
        ctx.fillRect(0,0,1,1);
        return Array.from(ctx.getImageData(0,0,1,1).data);
      }
      function over(fg:number[],bg:number[]) {
        return fg.slice(0,3).map((v,i) => (v*fg[3]+bg[i]*(255-fg[3]))/255);
      }
      function luminance(values:number[]) {
        return values.reduce((sum,v,i) => {
          const c = v/255;
          return sum + [0.2126,0.7152,0.0722][i]*(c<=0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4);
        },0);
      }
      const paper = rgb(getComputedStyle(element).backgroundColor);
      if(paper[3]!==255) throw Error('Account paper needs a backdrop sample');
      return ['h2','label','span','[role="alert"]','button[type="button"]','form button[type="submit"]'].flatMap(selector =>
        Array.from(element.querySelectorAll<HTMLElement>(selector)).filter(el => el.textContent?.trim()).map(el => {
          const layers:CSSStyleDeclaration[] = [];
          for(let node:HTMLElement|null=el;node && node!==element;node=node.parentElement) layers.unshift(getComputedStyle(node));
          const background=layers.reduce((bg,s) => over(rgb(s.backgroundColor),bg), paper.slice(0,3));
          const fg=rgb(getComputedStyle(el).color);
          fg[3]*=layers.reduce((opacity,s) => opacity*Number(s.opacity),1);
          const a=luminance(over(fg,background)), b=luminance(background);
          return {selector,foreground:fg,background,ratio:(Math.max(a,b)+0.05)/(Math.min(a,b)+0.05)};
        }));
    });
    await info.attach('account-contrast-'+mode,{body:JSON.stringify(measures),contentType:'application/json'});
    expect(measures.length).toBeGreaterThanOrEqual(7);
    for(const result of measures) expect(result.ratio,JSON.stringify(result)).toBeGreaterThanOrEqual(4.5);
    const register = card.getByRole('button',{name:'Register',exact:true});
    await action.focus();
    await page.keyboard.press('Tab');
    await expect(register).toBeFocused();
    await expect(register).toBeInViewport();
    await expect(register).toHaveCSS('outline-style','solid');
    await page.keyboard.press('Enter');
    await expect(card.getByRole('heading',{name:'Create Account'})).toBeVisible();
    const shell = page.locator('.app-account-entry');
    expect(await shell.evaluate(el => el.scrollWidth<=el.clientWidth && el.scrollHeight>el.clientHeight)).toBe(true);
    await card.getByLabel('Email').fill('layout@example.test');
    await page.setViewportSize({width:320,height:260});
    await card.getByLabel('Password',{exact:false}).focus();
    await page.keyboard.press('Tab');
    const submit = card.getByRole('button',{name:'Register',exact:true});
    await expect(submit).toBeFocused();
    await expect(submit).toBeInViewport();
    await expect(card.getByLabel('Email')).toHaveValue('layout@example.test');
    await info.attach('short-account-'+mode,{body:await page.screenshot(),contentType:'image/png'});
  });
}
