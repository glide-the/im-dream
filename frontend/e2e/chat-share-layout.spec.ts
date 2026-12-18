// [Sync] 2026-12-18: Cover missing and rejected writes, obsolete responses, file bounds and rendered terminal contrast.
// [Input] Production Chat/public/image components with identical synthetic message content and installed Chrome.
// [Output] Desktop/narrow and light/dark style parity, bounded content and settled diagram capture evidence.
// [Pos] Technical isolation: only fixture DOM and owned Vite/PNG files change; no model/account/database/Run/Hook.
import {test,expect,type Locator,type Page} from '@playwright/test';
import {createServer} from 'vite';
import {fileURLToPath} from 'node:url';
import {writeFile} from 'node:fs/promises';
let server: Awaited<ReturnType<typeof createServer>>, base: string;
const errors = new WeakMap<Page,string[]>();
test.beforeAll(async()=>{
  server=await createServer({root:fileURLToPath(new URL('../',import.meta.url)),configFile:false,cacheDir:fileURLToPath(new URL('../test-results/chat-share-layout/cache',import.meta.url)),logLevel:'silent',server:{host:'127.0.0.1',port:0},optimizeDeps:{entries:['e2e/fixtures/chat-share-layout-harness.tsx'],include:['react','react-dom','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime','react-markdown','remark-gfm','ai','zod','i18next','react-i18next','html-to-image','ajv','ajv-formats','mermaid']},plugins:[{name:'chat-share-layout',configureServer(vite){vite.middlewares.use(async(req,res,next)=>{
    if(req.url!='/chat-share-layout')return next();res.setHeader('content-type','text/html; charset=utf-8');res.end(await vite.transformIndexHtml('/chat-share-layout','<html><head><meta charset="UTF-8"><link rel="icon" href="data:,"></head><body><div id="root"></div><script type="module" src="/e2e/fixtures/chat-share-layout-harness.tsx"></script></body></html>'));
  });}}]});await server.listen();base=server.resolvedUrls!.local[0];
});
test.afterAll(async()=>{await server?.close();});
test.beforeEach(async({page})=>{
  const collected:string[]=[];errors.set(page,collected);page.on('pageerror',error=>collected.push(error.message));page.on('console',message=>{if(message.type()==='error')collected.push(message.text());});
  page.on('requestfailed',request=>{if(request.failure()?.errorText!=='net::ERR_ABORTED')collected.push(request.url());});
  await page.goto(base+'chat-share-layout');await expect(page.getByTestId('reference').locator('.prose')).toHaveCount(2);
});
test.afterEach(async({page})=>{expect(errors.get(page)).toEqual([]);});
async function appearance(page:Page,scope:string,index:number){return page.getByTestId(scope).locator('.prose').nth(index).evaluate(node=>{
  const prose=getComputedStyle(node),frame=getComputedStyle(node.parentElement!),outer=getComputedStyle(node.parentElement!.parentElement!);
  return {font:prose.fontFamily,fontSize:prose.fontSize,lineHeight:prose.lineHeight,color:prose.color,background:frame.backgroundColor,padding:frame.padding,borderRadius:frame.borderRadius,maxWidth:frame.maxWidth,align:outer.alignItems};
});}
for(const width of [1200,390])for(const theme of ['Light','Dark'])test(`Chat message parity at ${width}px ${theme}`,async({page},testInfo)=>{
  await page.setViewportSize({width,height:900});await page.getByRole('button',{name:theme,exact:true}).click();
  for(const scope of ['reference','public','image'])await expect(page.getByTestId(scope).locator('.katex')).toHaveCount(1);
  for(const index of [0,1])for(const scope of ['public','image'])expect(await appearance(page,scope,index)).toEqual(await appearance(page,'reference',index));
  await expect(page.getByTestId('public').getByRole('button',{name:'Delete',exact:true})).toHaveCount(0);
  await expect(page.getByTestId('public').getByRole('button',{name:'Regenerate',exact:true})).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  expect(await page.getByTestId('image').locator('.prose pre').evaluate(node=>node.scrollWidth<=node.clientWidth&&node.scrollHeight<=node.clientHeight&&getComputedStyle(node).overflow==='hidden')).toBe(true);
  await page.screenshot({path:testInfo.outputPath('chat-share-layout.png'),fullPage:true});
});
for(const invalid of [false,true])test(`PNG capture waits for Mermaid ${invalid?'source fallback':'render'}`,async({page},testInfo)=>{
  await page.getByRole('button',{name:invalid?'Capture invalid diagram':'Capture PNG',exact:true}).click();
  const preview=page.getByTestId('png').getByRole('img');await expect(preview).toBeVisible({timeout:60_000});
  const size=await preview.evaluate(async node=>{const image=node as HTMLImageElement;await image.decode();return {width:image.naturalWidth,height:image.naturalHeight};});expect(size.width).toBe(2160);expect(size.height).toBeGreaterThan(100);
  await expect(page.getByTestId('capture-state')).toHaveText(invalid?'failed:false':'ready:true');
  expect(await page.locator('.chat-share-image [data-render-state="pending"]').count()).toBe(0);
  const bytes=await preview.evaluate(async node=>Array.from(new Uint8Array(await(await fetch((node as HTMLImageElement).src)).arrayBuffer())));
  await writeFile(testInfo.outputPath('chat-share.png'),Buffer.from(bytes));
});

async function clipboard(page: Page, result: 'unavailable' | 'denied' | 'pending' | 'success') {
  await page.evaluate(mode => {
    const fixture = window as Window & {writes?: string[]; rejectPending?: () => void};
    fixture.writes ??= [];
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: mode === 'unavailable' ? undefined : {
        async writeText(value: string) {
          if (mode === 'denied') throw new DOMException('Denied', 'NotAllowedError');
          if (mode === 'pending') {
            return new Promise<void>((_, reject) => { fixture.rejectPending = () => reject(new Error('late')); });
          }
          fixture.writes!.push(value);
        },
      },
    });
  }, result);
}

for (const scope of ['reference', 'public']) {
  test(scope + ' retains user and assistant copy, retry and read-only controls', async ({page}) => {
    const surface = page.getByTestId(scope);
    const copies = surface.getByRole('button', {name: 'Copy', exact: true});
    await expect(copies).toHaveCount(2);
    await clipboard(page, 'unavailable');
    await copies.first().click();
    await expect(surface.getByRole('alert')).toHaveText('Could not copy. Please try again.');
    await clipboard(page, 'success');
    await copies.first().click();
    await expect(surface.getByRole('alert')).toHaveCount(0);
    await expect(surface.getByRole('status')).toHaveText('Copied!');
    await clipboard(page, 'denied');
    await copies.last().press('Enter');
    await expect(surface.getByRole('alert')).toHaveText('Could not copy. Please try again.');
    await clipboard(page, 'pending');
    await copies.last().click();
    await clipboard(page, 'success');
    await copies.last().click();
    await page.evaluate(() => (window as Window & {rejectPending(): void}).rejectPending());
    await expect(surface.getByRole('alert')).toHaveCount(0);
    await expect(surface.getByRole('status').last()).toHaveText('Copied!');
    const writes = await page.evaluate(() => (window as Window & {writes: string[]}).writes);
    expect(writes).toHaveLength(2);
    expect(writes[0]).toContain('**先做一件事**');
    expect(writes[1]).toContain('先写下一个小目标');
    await expect(surface.getByRole('button', {name:/^(Delete|Regenerate)$/})).toHaveCount(0);
    await expect(page.getByTestId('image').getByRole('alert')).toHaveCount(0);
  });
}

// These labels use opaque ink on opaque surfaces. Fail on translucent text or backgrounds.
async function opaqueContrast(label: Locator) {
  return label.evaluate(node => {
    const luminance = (color: string) => {
      const rgb = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(color);
      if (!rgb) throw new Error('Expected opaque sRGB, got ' + color);
      const linear = rgb.slice(1).map(value => Number(value) / 255)
        .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
      return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
    };
    let background: string | undefined;
    for (let parent: Element | null = node; parent; parent = parent.parentElement) {
      const style = getComputedStyle(parent);
      if (style.opacity !== '1') throw new Error('Unexpected nonopaque layer');
      if (style.backgroundColor !== 'rgba(0, 0, 0, 0)') {
        background = style.backgroundColor;
        break;
      }
    }
    const ink = luminance(getComputedStyle(node).color);
    const paper = luminance(background ?? '');
    return (Math.max(ink, paper) + 0.05) / (Math.min(ink, paper) + 0.05);
  });
}

for (const theme of ['Light', 'Dark']) {
  test(theme + ' narrow chat and image terminals retain legible statuses and file actions', async ({page}) => {
    await page.setViewportSize({width: 320, height: 600});
    await page.getByRole('button', {name:theme, exact:true}).click();
    await page.getByRole('button', {name:'Tool and file messages'}).click();
    const tools = page.getByTestId('tools');
    for (const surface of [tools, page.getByTestId('tool-image')]) {
      for (const text of ['‹ Terminal', 'Exit code: 0', 'Exit code: 1', '‹ Write', 'Written']) {
        const label = surface.getByText(text, {exact:true}).first();
        await expect(label).toBeVisible();
        expect(await opaqueContrast(label)).toBeGreaterThanOrEqual(4.5);
      }
    }
    const file = tools.getByRole('link', {name:/^Download Original-/});
    await expect(file).toHaveAttribute('href', 'data:text/plain,Original');
    await expect(file).toHaveAttribute('download', /^Original-story/);
    expect(await opaqueContrast(tools.getByText(/^Original-story/))).toBeGreaterThanOrEqual(4.5);
    expect(await tools.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
    const copies = tools.getByRole('button', {name:'Copy', exact:true});
    await expect(copies).toHaveCount(3);
    await clipboard(page, 'denied');
    await copies.first().click();
    await expect(tools.getByRole('alert')).toHaveText('Could not copy. Please try again.');
    expect(await opaqueContrast(tools.getByRole('alert'))).toBeGreaterThanOrEqual(4.5);
    await clipboard(page, 'success');
    await copies.first().click();
    await expect(tools.getByRole('alert')).toHaveCount(0);
    await copies.last().click();
    expect(await page.evaluate(() => (window as Window & {writes: string[]}).writes)).toEqual([
      '$ printf original\noriginal\nExit code: 0', '$ write notes/story.md\n\nOriginal notes\n\nSaved',
    ]);
  });
}

test('public reader hydrates English markup, restores Chinese actions and follows language changes', async ({page}) => {
  await clipboard(page, 'denied');
  await page.getByRole('button', {name:'Hydrate Chinese reader'}).click();
  const reader = page.getByTestId('hydrated-public');
  await expect(reader).toHaveAttribute('data-server-label', 'Copy');
  const copies = reader.getByRole('button', {name:'复制', exact:true});
  await expect(copies).toHaveCount(2);
  await expect(copies.first()).toHaveAttribute('title', '复制');
  await expect(reader.getByRole('button', {name:'复制 Markdown 源码', exact:true})).toBeVisible();
  await copies.first().click();
  await expect(reader.getByRole('alert')).toHaveText('复制失败，请重试。');
  await clipboard(page, 'success');
  await copies.first().click();
  await expect(reader.getByRole('status')).toHaveText('已复制');
  await expect(reader.getByRole('alert')).toHaveCount(0);
  await page.getByRole('button', {name:'English reader'}).click();
  const english = reader.getByRole('button', {name:'Copy', exact:true});
  await expect(english).toHaveCount(2);
  await expect(reader.getByRole('button', {name:'Copy Markdown source', exact:true})).toBeVisible();
  await english.last().click();
  await expect(reader.getByRole('status').last()).toHaveText('Copied!');
  expect(await page.evaluate(() => (window as any).writes)).toEqual([
    expect.stringContaining('**先做一件事**'), expect.stringContaining('先写下一个小目标'),
  ]);
});
