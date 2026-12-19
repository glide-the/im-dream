// [Sync] 2026-12-19: Check every scaled label, hit target and neighboring column against the narrow rail bounds.
// [Sync] 2026-12-18: Exercise desktop collapse across the narrow breakpoint and a sidebar remount after Writing.
// [Sync] 2026-12-18: Check that the narrow More card and desktop sidebar retain the route and draft on device write failure.
// [Sync] 2026-11-13: verify five menu peers and Settings selection for the preserved resource deep link.
// [Sync] 2026-11-01: verify shared Web/native cards, guidance, responsive geometry and retained Modal behavior.
// [Sync] 2026-10-30: keep exact accessible navigation names while qualifying native icon guidance and local theme status.
// [Input] Production sidebar/layout/Modal and native More presentation with existing navigation callbacks.
// [Output] Narrow ordered-peer menu, desktop preservation, close/focus/draft and exact destination intents.
// [Pos] Provider-free presentation fixture; no real account, database, model or business mutation.
// Impact: route intent/theme presentation change; Project/Episode/Run/Hook/data and underlying draft remain unchanged.
import {expect,test,type Page} from '@playwright/test';
import {createServer,transformWithEsbuild} from 'vite';
import {fileURLToPath} from 'node:url';
const evidenceRoot=process.env.INK_MORE_EVIDENCE_DIR||'/tmp/ink-more-shared-20261101';
const entry=String.raw`
import React,{useState} from 'react';import {createRoot} from 'react-dom/client';
import {AuthProvider} from '/app/_dream/contexts/AuthContext.tsx';
import {StoryWorkspaceSidebar} from '/app/_dream/components/story-workspace/layout/StoryWorkspaceSidebar.tsx';
import {StoryWorkspaceLayout} from '/app/_dream/components/story-workspace/layout/StoryWorkspaceLayout.tsx';
import MoreNative from '/app/_dream/components/story-workspace/layout/MoreNavigationPage.native.tsx';
import i18n from '/app/_dream/i18n.ts';import {initTheme} from '/app/_dream/utils/theme.ts';
import '/app/_dream/styles/tokens.css';import '/app/_dream/index.css';
const query=new URLSearchParams(location.search);await i18n.changeLanguage(query.get('lang')||'zh');initTheme();
const f=window.__moreFixture={paths:[],themes:0,closes:0};
function Harness(){const [path,setPath]=useState(query.get('path')||'/story-workspace/chat'),[draft,setDraft]=useState('Keep the current unsent input'),[collapsed,setCollapsed]=useState(false);
 const [moreRequest,setMoreRequest]=useState(0);
 const writingReturn=query.has('writing-return'),settings=path==='/story-workspace/settings';
 const navigate=path=>{f.paths.push(path);setPath(path);};
 return query.has('native')?<div style={{height:'100dvh',display:'flex',flexDirection:'column'}}><MoreNative onNavigate={id=>f.paths.push(id)} onToggleTheme={()=>f.themes++} onClose={()=>f.closes++}/></div>
 :<AuthProvider><StoryWorkspaceLayout sidebarCollapsed={collapsed} showSidebar={!writingReturn||!settings}
 sidebar={<StoryWorkspaceSidebar collapsed={collapsed} mobileMoreNonce={moreRequest} currentPath={path} onNavigate={navigate} onToggleCollapse={()=>setCollapsed(v=>!v)}/> }>
 {writingReturn&&(settings?<button onClick={()=>navigate('/story-workspace/writing')}>Back to Writing</button>:<button onClick={()=>setMoreRequest(n=>n+1)}>Writing return</button>)}
 <textarea aria-label="Existing unsent input" value={draft} onChange={e=>setDraft(e.target.value)}/><output aria-label="Current route">{path}</output>
 </StoryWorkspaceLayout></AuthProvider>;}
createRoot(document.querySelector('#root')).render(<Harness/>);
`;
let server:Awaited<ReturnType<typeof createServer>>,base:string;
const errors=new WeakMap<Page,string[]>();
test.beforeAll(async()=>{
 const root=fileURLToPath(new URL('../',import.meta.url));
 server=await createServer({root,configFile:false,logLevel:'silent',cacheDir:evidenceRoot+'/vite',optimizeDeps:{noDiscovery:true,include:['react','react-dom','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime','react-native-web','react-native-svg','react-native-svg/lib/module/elements.web.js','i18next','react-i18next','react-icons/fa']},resolve:{alias:[{find:/^react-native$/,replacement:'react-native-web'},{find:/^react-native-svg$/,replacement:root+'e2e/native/svg-web-boundary.tsx'}]},server:{host:'127.0.0.1',port:0,strictPort:true},plugins:[{name:'more-navigation-fixture',enforce:'pre',resolveId(id){if(id==='/more-entry.tsx')return '\0more-entry';},async load(id){if(id==='\0more-entry')return transformWithEsbuild(entry,'more-entry.tsx',{loader:'tsx',jsx:'automatic',target:'esnext'});},configureServer(vite){vite.middlewares.use(async(req,res,next)=>{if(req.url?.split('?')[0]!=='/more-navigation')return next();res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml('/more-navigation','<html><head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"></head><body style="margin:0;height:100dvh"><div id="root" style="height:100%"></div><script type="module" src="/more-entry.tsx"></script></body></html>'));});}}]});await server.listen();const address=server.httpServer?.address();if(!address||typeof address==='string')throw Error('MORE_FIXTURE_LISTENER');base='http://127.0.0.1:'+address.port+'/more-navigation';
});
test.afterAll(async()=>{await server?.close();});
test.beforeEach(async({page})=>{const list:string[]=[];errors.set(page,list);page.on('pageerror',e=>list.push(e.message));page.on('console',m=>{if(m.type()==='error')list.push(m.text());});await page.route('**/auth/session',route=>route.fulfill({json:{user:{id:'1',email:'more@example.invalid',display_name:'Fixture reader',avatar_url:null,role:'user',created_at:null},csrf_token:'a'.repeat(43)}}));await page.route('**/*',route=>new URL(route.request().url()).origin===new URL(base).origin?route.fallback():route.abort());});
test.afterEach(async({page})=>{expect(errors.get(page)).toEqual([]);});
const nav=(page:Page)=>page.getByRole('navigation',{name:'Story Workspace 导航',exact:true});
const more=(page:Page)=>nav(page).getByRole('button',{name:'更多',exact:true});
async function open(page:Page,width=390,lang='zh'){await page.setViewportSize({width,height:844});await page.goto(base+'?lang='+lang);await expect(page.getByRole('textbox',{name:'Existing unsent input',exact:true})).toHaveValue('Keep the current unsent input');}
for (const lang of ['en','zh']) test('bottom labels stay within all four columns at 200% in '+lang, async({page},info)=>{
 await open(page,320,lang);
 await page.setViewportSize({width:320,height:460});
 await page.evaluate(async()=>{document.documentElement.style.fontSize='200%';await document.fonts.ready;});
 const labels=page.locator('.story-workspace-sidebar__nav > button:visible .story-workspace-sidebar__label');
 await expect(labels).toHaveCount(4);
 const bounds=await labels.evaluateAll(items=>items.map(item=>{
   const parent=item.closest('button')!.getBoundingClientRect(),label=item.getBoundingClientRect();
   return {x:label.x,right:label.right,top:label.y,bottom:label.bottom,overflow:item.scrollWidth-item.clientWidth,vertical:item.scrollHeight-item.clientHeight,box:parent.toJSON()};
 }));
 for (const [i,l] of bounds.entries()) {
   expect(l.box.width).toBeGreaterThanOrEqual(44);
   expect(l.box.height).toBeGreaterThanOrEqual(44);
   expect(l.x).toBeGreaterThanOrEqual(l.box.x);
   expect(l.right).toBeLessThanOrEqual(l.box.right);
   expect(l.top).toBeGreaterThanOrEqual(l.box.y);
   expect(l.bottom).toBeLessThanOrEqual(Math.min(460,l.box.bottom));
   expect(l.overflow).toBeLessThanOrEqual(1);
   expect(l.vertical).toBeLessThanOrEqual(1);
   if(i)expect(l.x).toBeGreaterThanOrEqual(bounds[i-1].right);
 }
 await page.screenshot({path:info.outputPath('bottom-navigation-'+lang+'.png')});
});
for (const width of [390,1280]) test('Web local theme failure stays at its trigger at '+width+'px',async({page})=>{
 await page.emulateMedia({colorScheme:'light'});
 await open(page,width);
 if(width<768)await more(page).click();
 const action=width<768?page.getByRole('dialog',{name:'更多'}).getByRole('button',{name:'主题',exact:true}):page.locator('.story-workspace-sidebar__theme-button');
 await page.evaluate(()=>{
   const write=Storage.prototype.setItem;
   Storage.prototype.setItem=function(key,value){
     if(key==='ink-theme'){Storage.prototype.setItem=write;throw new DOMException('Blocked','QuotaExceededError');}
     return write.call(this,key,value);
   };
 });
 await action.click();
 await expect(page.getByRole('alert')).toHaveText('显示偏好保存失败，请重试。');
 await expect(page.locator('html')).not.toHaveAttribute('data-theme','dark');
 await action.click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await expect(page.getByRole('alert')).toHaveCount(0);
 await expect(page.getByRole('textbox',{name:'Existing unsent input',includeHidden:true})).toHaveValue('Keep the current unsent input');
});

test('a collapsed rail becomes four full-width narrow targets and keeps its desktop preference', async ({page}) => {
 await open(page,1280);
 const rail=page.locator('.story-workspace-layout__sidebar');
 await page.getByRole('button',{name:'折叠侧边栏',exact:true}).click();
 await expect(rail).toHaveCSS('width','72px');
 await page.setViewportSize({width:320,height:460});
 await expect(rail).toHaveCSS('width','320px');
 const buttons=nav(page).getByRole('button');
 await expect(buttons).toHaveCount(4);
 for (const button of await buttons.all()) {
   await expect(button).toBeInViewport({ratio:1});
   await expect(button.locator('.story-workspace-sidebar__label')).toBeVisible();
   const box=(await button.boundingBox())!;
   expect(box.width).toBeGreaterThanOrEqual(44);
   expect(box.height).toBeGreaterThanOrEqual(44);
 }
 await more(page).click();
 await expect(page.getByRole('dialog',{name:'更多'})).toBeVisible();
 await page.setViewportSize({width:1280,height:844});
 await expect(page.getByRole('dialog')).toHaveCount(0);
 await expect(rail).toHaveCSS('width','72px');
 await expect(page.getByRole('button',{name:'展开侧边栏',exact:true})).toBeVisible();
});

test('returning from Settings consumes no stale Writing request after the sidebar remounts', async ({page}) => {
 await page.setViewportSize({width:320,height:460});
 await page.goto(base+'?writing-return&path=/story-workspace/writing');
 const request=page.getByRole('button',{name:'Writing return',exact:true});
 const dialog=page.getByRole('dialog',{name:'更多',exact:true});
 await request.click();
 await dialog.getByRole('button',{name:'设置',exact:true}).click();
 await expect(nav(page)).toHaveCount(0);
 await page.getByRole('button',{name:'Back to Writing',exact:true}).click();
 await expect(more(page)).toHaveAttribute('aria-expanded','false');
 await expect(dialog).toHaveCount(0);
 await request.click();
 await expect(dialog).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(request).toBeFocused();
 await expect(page.getByRole('textbox',{name:'Existing unsent input'})).toHaveValue('Keep the current unsent input');
});

test('narrow Web More is one full-page menu with five ordered peers',async({page})=>{
 await open(page);await more(page).click();const dialog=page.getByRole('dialog',{name:'更多',exact:true});await expect(dialog).toBeVisible();const list=dialog.getByRole('navigation',{name:'更多',exact:true});expect(await list.getByRole('button').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('aria-label')))).toEqual(['写作','时间线','回顾','主题','设置']);await expect(list.getByText('记下想法与日常点滴',{exact:true})).toBeVisible();await expect(list.getByRole('heading',{name:'记录与回顾',exact:true})).toBeVisible();await expect(list.getByRole('heading',{name:'应用偏好',exact:true})).toBeVisible();await expect(list.getByRole('button',{name:'主题',exact:true})).toContainText('当前：跟随系统');
 const box=await dialog.boundingBox();expect(box).not.toBeNull();expect(box!.x).toBe(0);expect(box!.y).toBe(0);expect(box!.width).toBe(390);expect(box!.height).toBe(844);await page.screenshot({path:evidenceRoot+'/web-more-zh-light.png'});
 await expect(nav(page).getByRole('group',{name:'更多',exact:true})).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await dialog.getByRole('button',{name:'关闭',exact:true}).click();await expect(dialog).toHaveCount(0);await expect(more(page)).toBeFocused();await expect(page.getByRole('textbox',{name:'Existing unsent input',exact:true})).toHaveValue('Keep the current unsent input');
});
test('narrow destinations use original routes; theme retains the original action on the same menu',async({page})=>{
 await open(page);
 for(const [name,path] of [['写作','/story-workspace/writing'],['时间线','/story-workspace/timeline'],['回顾','/story-workspace/analysis'],['设置','/story-workspace/settings']]){
  await more(page).click();await page.getByRole('dialog',{name:'更多',exact:true}).getByRole('button',{name,exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0);await expect(page.getByRole('status',{name:'Current route',exact:true})).toHaveText(path);
 }
 await more(page).click();const theme=page.getByRole('dialog',{name:'更多',exact:true}).getByRole('button',{name:'主题',exact:true});await theme.click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await expect(page.getByRole('dialog')).toBeVisible();await expect(theme).toContainText('当前：深色');await page.screenshot({path:evidenceRoot+'/web-more-zh-dark.png'});await theme.click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');await expect(theme).toContainText('当前：浅色');
 expect(await page.evaluate(()=>(window as any).__moreFixture.paths)).toEqual(['/story-workspace/writing','/story-workspace/timeline','/story-workspace/analysis','/story-workspace/settings']);
});
test('desktop More keeps its existing disclosure, theme and Settings while resize closes only narrow menu',async({page})=>{
 await open(page,1280,'en');const button=nav(page).getByRole('button',{name:'More',exact:true});await button.click();await expect(page.getByRole('dialog')).toHaveCount(0);await expect(nav(page).getByRole('group',{name:'More',exact:true}).getByRole('button')).toHaveText(['Writing','Timeline','Reflections']);await expect(page.getByRole('button',{name:'设置',exact:true})).toBeVisible();await expect.poll(()=>nav(page).getByRole('group',{name:'More',exact:true}).evaluate(el=>getComputedStyle(el).opacity)).toBe('1');await page.screenshot({path:evidenceRoot+'/web-more-desktop-en.png'});
 await page.setViewportSize({width:390,height:844});await nav(page).getByRole('button',{name:'More',exact:true}).click();await expect(page.getByRole('dialog',{name:'More',exact:true})).toBeVisible();await page.screenshot({path:evidenceRoot+'/web-more-en-light.png'});await page.setViewportSize({width:1280,height:844});await expect(page.getByRole('dialog')).toHaveCount(0);await expect(nav(page).getByRole('group',{name:'More',exact:true})).toBeVisible();await expect(page.getByRole('textbox',{name:'Existing unsent input'})).toHaveValue('Keep the current unsent input');
});
test('desktop Settings owns the preserved resources deep link without an independent sidebar entry',async({page})=>{
 await page.setViewportSize({width:1280,height:844});await page.goto(base+'?lang=zh&path='+encodeURIComponent('/story-workspace/settings/resources'));
 await expect(page.getByRole('button',{name:'远程资源链接',exact:true})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'设置',exact:true})).toHaveAttribute('aria-current','page');
 await expect(page.getByRole('status',{name:'Current route',exact:true})).toHaveText('/story-workspace/settings/resources');
 await expect(page.getByRole('textbox',{name:'Existing unsent input'})).toHaveValue('Keep the current unsent input');
});
test('narrow keyboard close contains focus and restores the original input without navigation',async({page})=>{
 await open(page);await page.getByRole('textbox',{name:'Existing unsent input'}).fill('An unfinished message');await more(page).click();await expect(page.getByRole('button',{name:'关闭',exact:true})).toBeFocused();await page.keyboard.press('Shift+Tab');await expect(page.getByRole('dialog').getByRole('button',{name:'退出登录',exact:true})).toBeFocused();await page.keyboard.press('Tab');await expect(page.getByRole('button',{name:'关闭',exact:true})).toBeFocused();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);expect(await page.evaluate(()=>(window as any).__moreFixture.paths)).toEqual([]);await expect(page.getByRole('textbox',{name:'Existing unsent input'})).toHaveValue('An unfinished message');
 await page.evaluate(()=>history.pushState({},'',location.pathname+'?lang=zh&navigation=1'));await more(page).click();await expect(page.getByRole('dialog')).toBeVisible();await page.goBack();await expect(page.getByRole('dialog')).toHaveCount(0);await expect(page.getByRole('textbox',{name:'Existing unsent input'})).toHaveValue('An unfinished message');
});
test('native More renderer uses the same ordered peers and distinct navigation/theme callbacks',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto(base+'?native=1&lang=zh');expect(await page.getByRole('button').filter({hasNotText:'关闭'}).evaluateAll(nodes=>nodes.map(node=>node.getAttribute('aria-label')))).toEqual(['写作','时间线','回顾','主题','设置']);await expect(page.getByText('记下想法与日常点滴',{exact:true})).toBeVisible();
 for(const name of ['写作','时间线','回顾','主题','设置'])await page.getByRole('button',{name,exact:true}).click();await page.getByRole('button',{name:'关闭',exact:true}).click();expect(await page.evaluate(()=>(window as any).__moreFixture)).toEqual({paths:['writing','timeline','analysis','settings'],themes:1,closes:1});
});

test('Web and native cards share geometry and guidance at 320/390px in both languages and system appearances',async({page})=>{
 for(const colorScheme of ['light','dark'] as const)for(const lang of ['zh','en'] as const)for(const width of [320,390]){
  await page.emulateMedia({colorScheme});await page.setViewportSize({width,height:844});
  const labels=lang==='zh'?['写作','时间线','回顾','主题','设置']:['Writing','Timeline','Reflections','Theme','Settings'];
  const widths:number[][]=[];
  for(const native of [false,true]){
   await page.goto(base+'?lang='+lang+(native?'&native=1':''));if(!native)await nav(page).getByRole('button',{name:lang==='zh'?'更多':'More',exact:true}).click();
   // Each renderer uses the real production content. Native is rendered through RNW in this technical lane.
   const scope=native?page:page.getByRole('dialog');
   const boxes=[];
   for(const name of labels){const button=scope.getByRole('button',{name,exact:true});await expect(button).toBeVisible();await expect(button.locator('svg').first()).toBeVisible();const box=(await button.boundingBox())!;expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(width);expect(box.height).toBeGreaterThanOrEqual(44);boxes.push(box);}
   expect(boxes[0].width).toBeCloseTo(boxes[3].width,0);expect(boxes[3].width).toBeCloseTo(boxes[4].width,0);
   expect(boxes[1].y).toBeCloseTo(boxes[2].y,0);expect(boxes[1].width).toBeCloseTo(boxes[2].width,0);expect(boxes[1].width+12+boxes[2].width).toBeCloseTo(boxes[0].width,0);
   await expect(scope.getByText(lang==='zh'?'记下想法与日常点滴':'Capture thoughts and everyday moments',{exact:true})).toBeVisible();
   await expect(scope.getByRole('button',{name:labels[3],exact:true})).toContainText(lang==='zh'?'跟随系统':'System');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);widths.push(boxes.map(box=>box.width));
   await page.screenshot({path:evidenceRoot+'/'+(native?'native':'web')+'-more-'+lang+'-'+width+'-'+colorScheme+'.png'});
  }
  widths[0].forEach((width,index)=>expect(Math.abs(width-widths[1][index])).toBeLessThanOrEqual(1));
 }
});

test('short narrow Web scrolls the card content while keeping close accessible and makes no business writes',async({page})=>{
 const writes:string[]=[];page.on('request',request=>{if(!['GET','HEAD','OPTIONS'].includes(request.method()))writes.push(request.method()+' '+new URL(request.url()).pathname);});
 await open(page,320);await page.setViewportSize({width:320,height:460});await more(page).click();
 const dialog=page.getByRole('dialog',{name:'更多',exact:true}),close=dialog.getByRole('button',{name:'关闭',exact:true}),scroll=dialog.locator('.modal-content');
 const before=await close.boundingBox();await scroll.hover();await page.mouse.wheel(0,700);await expect.poll(()=>scroll.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
 await expect(dialog.getByRole('button',{name:'设置',exact:true})).toBeInViewport();expect(await close.boundingBox()).toEqual(before);await close.click();await expect(dialog).toHaveCount(0);expect(writes).toEqual([]);
 await expect(page.getByRole('textbox',{name:'Existing unsent input'})).toHaveValue('Keep the current unsent input');
});

test('narrow theme persistence failure keeps the current appearance and allows retry on the same menu',async({page})=>{
 await open(page);await more(page).click();
 const dialog=page.getByRole('dialog',{name:'更多',exact:true}),theme=dialog.getByRole('button',{name:'主题',exact:true});
 const appearance=await theme.textContent();
 await page.evaluate(()=>{const original=Storage.prototype.setItem;(window as any).__restoreMoreStorage=()=>{Storage.prototype.setItem=original;};Storage.prototype.setItem=function(key,value){if(key==='ink-theme')throw new Error('MORE_FIXTURE_STORAGE_UNAVAILABLE');original.call(this,key,value);};});
 await theme.click();await expect(dialog.getByRole('alert')).toBeVisible();await expect(theme).toHaveText(appearance!);await expect(dialog).toBeVisible();
 await page.evaluate(()=>(window as any).__restoreMoreStorage());await theme.click();await expect(dialog.getByRole('alert')).toHaveCount(0);await expect(theme).toContainText('当前：深色');
 expect(await page.evaluate(()=>(window as any).__moreFixture.paths)).toEqual([]);
});

test('the More account follows the cards and OS changes keep the unsent input', async ({page}, info) => {
  await page.emulateMedia({colorScheme:'light'});
  await open(page, 320);
  await page.setViewportSize({width:320, height:420});
  await more(page).click();
  const dialog = page.getByRole('dialog', {name:'更多', exact:true});
  const content = dialog.locator('.modal-content');
  const account = dialog.getByRole('button', {name:'退出登录', exact:true});
  const header = dialog.locator('.modal-header');
  const position = await header.boundingBox();
  await page.emulateMedia({colorScheme:'dark'});
  await expect(page.locator('html')).toHaveCSS('color-scheme','dark');
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', /.+/);
  await expect(dialog.getByRole('button', {name:'主题'})).toContainText('深色');
  await account.focus();
  await expect(account).toBeInViewport();
  expect(await header.boundingBox()).toEqual(position);
  expect(await content.evaluate(e => e.scrollHeight > e.clientHeight && e.scrollWidth <= e.clientWidth)).toBe(true);
  await info.attach('more-compact-account', {body:await page.screenshot(), contentType:'image/png'});
  await page.keyboard.press('Escape');
  await expect(more(page)).toBeFocused();
  await expect(page.getByLabel('Existing unsent input')).toHaveValue('Keep the current unsent input');
});
