// [Sync] 2026-12-20: Deliver asynchronous editor measurements through the real SessionGate and retained Chat region hooks.
// [Sync] 2026-12-20: Cover About diagnostics visibility, retained inactive tabs and isolated native-window ownership.
// [Sync] 2026-12-20: cover constrained diagnostics scrolling, fixed return, unavailable CPU sampling and readable thread labels.
// [Sync] 2026-12-20: cover Android capability rejection, explicit diagnostic writes, legacy copy failure, foreground and system back at the RN component boundary.
// [Sync] 2026-12-18: cover short-screen session failure, retry and sign-in with enlarged text.
// [Sync] 2026-10-31: await document departure on logout/session loss while retaining original public authentication semantics.
// [Input] Production SessionGate, original public session DTO and explicit HTTP/native completion boundaries.
// [Sync] 2026-12-20: Check the brand, progress and diagnostics target across short startup windows.
// [Sync] 2026-11-03: qualify existing diagnostics CPU charts with opt-in synthetic counters, pause/resume/failure/release and unchanged business state.
// [Sync] 2026-11-02: prepare diagnostics visibility and same-manager leaf regressions; actual UIWindow/Modal/touch checks require Simulator.
// [Output] Home appears after login dismissal; foreground, cancellation and retry preserve the original session contract.
// [Pos] Provider-free technical fixture; actual UIKit sheet and normal-account login require target acceptance.
// Impact: login presentation changes; Thread, Project/Episode, artifacts, Run publication, Hook and real data remain unchanged.
// [Sync] 2026-11-01: qualify original startup errors, native details, unchanged copying and observer release.
// [Sync] 2026-11-02: reuse RN global and actual shared SVG paths for the themed preparation composition.
// [Sync] 2026-11-03: use controlled foreground time to qualify each one-second entry and retained business drafts.
// Technical impact: startup state/page changes; original authentication is preserved. Project/Episode,
// canonical artifacts, Run-private publication, after-turn Hook, PostgreSQL/API projection are out of scope.
import {expect,test,type Page} from '@playwright/test';
import {createServer,transformWithEsbuild} from 'vite';
import {fileURLToPath} from 'node:url';
import {mkdirSync} from 'node:fs';
const root=fileURLToPath(new URL('../',import.meta.url));
const entry=String.raw`
import React,{useState} from 'react';import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {BackHandler,NativeModules,Platform} from 'react-native';
import SessionGate from '/src/platform/SessionGate.native.tsx';
import AboutView from '/app/_dream/components/AboutView.native.tsx';
import {RuntimeDiagnosticsWindow} from '/src/components/RuntimeDiagnostics.native.tsx';
import {DiagnosticsEditorRegion,DiagnosticsEditorTarget,useDiagnosticsEditor} from '/src/components/useDiagnosticsEditor.native.ts';
import {useBlockDiagnosticsOverlay} from '/src/components/useBlockDiagnosticsOverlay.native.ts';
import {BackendRuntimeManager} from '/src/runtime/BackendRuntimeManager.ts';
import i18n from '/app/_dream/i18n.ts';await i18n.changeLanguage('zh');
if(new URLSearchParams(location.search).get('platform')==='android'){
  // Reuse the Settings fixture's hardware event source in this isolated page.
  const android=await import('/e2e/native/settings-platform-web-boundary.ts');
  Platform.OS=android.Platform.OS;
  BackHandler.addEventListener=android.BackHandler.addEventListener;
  const writer=NativeModules.InkRuntime.copyText;
  const attempts=window.__sessionPlatform.copyAttempts=[];
  if(new URLSearchParams(location.search).has('legacy-no-copy'))delete NativeModules.InkRuntime.copyText;
  else NativeModules.InkRuntime.copyText=value=>{attempts.push(value);return writer(value);};
}
window.__startupManager=BackendRuntimeManager;
if(new URLSearchParams(location.search).has('app-only-cpu')){
 const read=NativeModules.InkRuntime.readPerformanceSample;
 NativeModules.InkRuntime.readPerformanceSample=async()=>({...await read(),threads:[],threadsState:'unavailable',threadsTotal:0});
 window.__loseCPUSupport=()=>{delete NativeModules.InkRuntime.readPerformanceSample;};
}
window.__mountDiagnosticsLeaf=()=>{const host=document.createElement('div');host.style.cssText='position:fixed;inset:0;display:flex;flex-direction:column';document.body.append(host);const leaf=createRoot(host);window.__sessionPlatform.onDiagnosticsDismiss=()=>{leaf.unmount();host.remove();delete window.__sessionPlatform.onDiagnosticsDismiss;};leaf.render(<RuntimeDiagnosticsWindow/>);};
const documents=window.__releaseDocuments={calls:0,hold:false,pending:[]};async function releaseDocuments(){documents.calls++;if(documents.hold)await new Promise(resolve=>documents.pending.push(resolve));}
// Only the native view measurement boundary is deferred. The production hook
// owns all request ordering and SessionGate owns the emitted configuration.
const frames=new URLSearchParams(location.search).has('editor-frames')
 ? window.__sessionPlatform.frames={main:[],side:[]} : null;
if(frames)Platform.OS='ios';
function EditorView({source}){
 const target=React.useContext(DiagnosticsEditorTarget);
 React.useImperativeHandle(target?.ref??null,()=>({measureInWindow:reply=>frames[source].push(reply)}),[source]);
 return <button disabled={!target} onClick={target?.onLayout}>{source} layout</button>;
}
function EditorRegion({source,viewport,conversation}){
 const target=useDiagnosticsEditor(viewport,conversation);
 return <DiagnosticsEditorTarget.Provider value={target}><EditorView source={source}/></DiagnosticsEditorTarget.Provider>;
}
function EditorHosts(){
 const [scene,setScene]=useState({main:620,side:null,conversation:false,blocked:false});
 useBlockDiagnosticsOverlay(scene.blocked);
 if(!React.useContext(DiagnosticsEditorRegion))throw Error('Missing SessionGate editor provider');
 frames.update=patch=>flushSync(()=>setScene(current=>({...current,...patch})));
 frames.deliver=(source,index,box)=>flushSync(()=>frames[source].splice(index,1)[0](box.x,box.y,box.width,box.height));
 return <>{['main','side'].map(source=>scene[source]===null?null:
   <EditorRegion key={source} source={source} viewport={scene[source]} conversation={scene.conversation}/>)}</>;
}
function Home({logout,refresh,user}){
 const [about,setAbout]=useState(false),[draft,setDraft]=useState(''),[active,setActive]=useState(true);
 const retainTab=new URLSearchParams(location.search).has('diagnostics-navigation');
 const settings=<AboutView active={active} onBack={()=>setAbout(false)}/>;
 return <div style={{height:'100%',display:'flex',flexDirection:'column'}}>
  <div style={{display:about&&active?'none':'block'}}>
   <h1>Native home</h1><span>{user.display_name}</span>
   {frames?<EditorHosts/>:null}
   <input aria-label="Existing draft" value={draft} onChange={event=>setDraft(event.target.value)}/>
   <button onClick={()=>setAbout(true)}>关于</button>
   <button onClick={()=>void refresh()}>Refresh session</button>
   <button onClick={()=>void logout().catch(()=>{})}>Logout</button>
  </div>
  {about&&retainTab?<button onClick={()=>setActive(value=>!value)}>{active?'切换栏目':'返回原栏目'}</button>:null}
  {about&&retainTab?<div style={{display:active?'flex':'none',flexDirection:'column',flex:1,minHeight:0}}>{settings}</div>:about?settings:null}
 </div>;
}
if(new URLSearchParams(location.search).has('cpu-fixture')){const label=document.createElement('div');label.textContent='CPU合成样本 · 隔离技术验证';label.style.cssText='position:fixed;top:0;right:0;background:#fff;color:#111;z-index:10000;pointer-events:none;font:12px sans-serif';document.body.append(label);}
createRoot(document.querySelector('#root')).render(<div style={{height:'100dvh',display:'flex',flexDirection:'column'}}><SessionGate beforeRelease={releaseDocuments}>{(logout,refresh,user)=><Home {...{logout,refresh,user}}/>}</SessionGate></div>);
`;
let server:Awaited<ReturnType<typeof createServer>>,base:string;
type Facts={authenticated:boolean;reads:number;failed:boolean;logoutFails:boolean;logoutCalls:number;errors:string[];httpStatuses:{path:string;status:number}[];httpDiagnostics:{path:string;status:number}[]};
const facts=new WeakMap<Page,Facts>();
test.beforeAll(async()=>{
 server=await createServer({root,configFile:false,logLevel:'silent',define:{global:'globalThis'},cacheDir:'/tmp/ink-mobile-startup-implementation-20261101/vite-session',optimizeDeps:{force:true,noDiscovery:true,include:['react','react-dom','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime','react-native-web','react-native-svg','react-native-svg/lib/module/elements.web.js','i18next','react-i18next','zod']},resolve:{alias:[{find:/^react-native$/,replacement:root+'e2e/native/session-platform-web-boundary.ts'},{find:/^react-native-svg$/,replacement:root+'e2e/native/svg-web-boundary.tsx'}]},server:{host:'127.0.0.1',port:0,strictPort:true},plugins:[{name:'native-session-fixture',enforce:'pre',resolveId(id){if(id==='/session-entry.tsx')return '\0session-entry';},async load(id){return id==='\0session-entry'?(await transformWithEsbuild(entry,'session-entry.tsx',{loader:'tsx',jsx:'automatic',target:'esnext'})).code:null;},configureServer(vite){vite.middlewares.use(async(req,res,next)=>{if(req.url?.split('?')[0]!=='/native-session')return next();res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml('/native-session','<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"></head><body style="margin:0"><div id="root"></div><script type="module" src="/session-entry.tsx"></script></body></html>'));});}}]});
 await server.listen();const address=server.httpServer?.address();if(!address||typeof address==='string')throw Error('SESSION_FIXTURE_LISTENER');base='http://127.0.0.1:'+address.port+'/native-session';
});
test.afterAll(async()=>{await server?.close();});
test.beforeEach(async({page})=>{
 const f:Facts={authenticated:false,reads:0,failed:false,logoutFails:false,logoutCalls:0,errors:[],httpStatuses:[],httpDiagnostics:[]};facts.set(page,f);page.on('pageerror',error=>f.errors.push(error.message));page.on('console',message=>{if(message.type()!=='error')return;const match=message.text().match(/^Failed to load resource: the server responded with a status of (401|503) /);const path=new URL(message.location().url||'about:blank').pathname;if(match&&['/auth/session','/auth/logout'].includes(path))f.httpDiagnostics.push({path,status:Number(match[1])});else f.errors.push(message.text());});
 await page.route('**/auth/session',route=>{f.reads++;f.httpStatuses.push({path:'/auth/session',status:f.failed?503:f.authenticated?200:401});return f.failed?route.fulfill({status:503,json:{error:'Unavailable'}}):f.authenticated?route.fulfill({json:{user:{id:'7',email:'session@example.invalid',display_name:'Original account',avatar_url:null,role:'user',created_at:null},csrf_token:'s'.repeat(43)}}):route.fulfill({status:401,json:{error:'Unauthenticated'}});});
 await page.route('**/auth/logout',route=>{f.logoutCalls++;f.httpStatuses.push({path:'/auth/logout',status:f.logoutFails?503:200});if(!f.logoutFails)f.authenticated=false;return route.fulfill({status:f.logoutFails?503:200,json:f.logoutFails?{error:'Unavailable'}:{success:true}});});
});
test.afterEach(async({page})=>{const f=facts.get(page)!;expect(f.errors).toEqual([]);for(const item of f.httpDiagnostics)expect(f.httpStatuses).toContainEqual(item);});
async function open(page:Page){await page.goto(base);await expect(page.getByRole('button',{name:'登录',exact:true})).toBeVisible();}
async function freezeEntryClock(page:Page){
 await page.clock.install({time:new Date('2026-11-03T00:00:00Z')});
 await page.clock.pauseAt(new Date('2026-11-03T00:00:01Z'));
}
test('login confirmation opens native home after the sheet settles, with no foreground race',async({page})=>{
 await open(page);await page.getByRole('button',{name:'登录',exact:true}).click();expect(await page.evaluate(()=>(window as any).__sessionPlatform.presented)).toBe(1);facts.get(page)!.authenticated=true;
 await page.evaluate(()=>(window as any).__sessionPlatform.active());await expect(page.getByRole('heading',{name:'Native home'})).toHaveCount(0);expect(facts.get(page)!.reads).toBe(1);
 await page.evaluate(()=>(window as any).__sessionPlatform.finish());await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();await expect(page.getByText('Original account',{exact:true})).toBeVisible();expect(facts.get(page)!.reads).toBe(2);
});
test('closing the login sheet is silent cancellation and allows a new login',async({page})=>{
 await open(page);await page.getByRole('button',{name:'登录',exact:true}).click();await page.evaluate(()=>(window as any).__sessionPlatform.cancel());await expect(page.getByRole('button',{name:'登录',exact:true})).toBeVisible();await expect(page.getByRole('alert')).toHaveCount(0);expect(facts.get(page)!.reads).toBe(1);
 await page.getByRole('button',{name:'登录',exact:true}).click();expect(await page.evaluate(()=>(window as any).__sessionPlatform.presented)).toBe(2);facts.get(page)!.authenticated=true;await page.evaluate(()=>(window as any).__sessionPlatform.finish());await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();
});
test('a failed login presentation can be retried through the same public session path',async({page})=>{
 await open(page);await page.getByRole('button',{name:'登录',exact:true}).click();await page.evaluate(()=>(window as any).__sessionPlatform.cancel('LOGIN_UNAVAILABLE'));await expect(page.getByRole('alert')).toHaveText('登录未完成，可重新打开登录页面。');
 await page.getByRole('button',{name:'重新登录',exact:true}).click();facts.get(page)!.authenticated=true;await page.evaluate(()=>(window as any).__sessionPlatform.finish());await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();
});
test('short-screen recovery keeps all entry actions reachable through sign-in',async({page})=>{
 const f=facts.get(page)!;f.failed=true;
 await page.setViewportSize({width:320,height:200});
 await page.goto(base);
 await page.addStyleTag({content:'[data-testid="session-entry"] * {font-size: 28px !important;}'});
 const entry=page.getByTestId('session-entry');
 await expect(page.getByRole('alert')).toHaveText('工作区暂时无法打开，请重试。');
 await expect(entry.getByRole('heading')).toBeInViewport({ratio:1});
 expect(await entry.evaluate(el=>el.scrollHeight>el.clientHeight&&el.scrollWidth<=el.clientWidth)).toBe(true);
 const action=(name:string)=>entry.getByRole('button',{name,exact:true});
 for(const name of ['重试','重新登录','开发者控制页']){
   const button=action(name);
   await button.scrollIntoViewIfNeeded();
   await expect(button).toBeInViewport({ratio:1});
   const box=await button.boundingBox();
   expect(box!.width).toBeGreaterThanOrEqual(44);
   expect(box!.height).toBeGreaterThanOrEqual(44);
 }
 await action('开发者控制页').click();
 await page.getByRole('button',{name:'返回',exact:true}).click();
 await expect(page.getByRole('alert')).toHaveText('工作区暂时无法打开，请重试。');
 f.failed=false;
 await action('重试').click();
 await action('登录').click();
 await page.evaluate(()=>(window as any).__sessionPlatform.cancel('LOGIN_UNAVAILABLE'));
 await expect(page.getByRole('alert')).toHaveText('登录未完成，可重新打开登录页面。');
 await action('重新登录').click();
 f.authenticated=true;
 await page.evaluate(()=>(window as any).__sessionPlatform.finish());
 await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();
 await expect(page.getByText('Original account',{exact:true})).toBeVisible();
 await expect(entry).toHaveCount(0);
 expect(f.reads).toBe(3);
});
test('session-read recovery and failed logout retain the original account ownership',async({page})=>{
 const f=facts.get(page)!;f.failed=true;await page.goto(base);await expect(page.getByRole('alert')).toHaveText('工作区暂时无法打开，请重试。');f.failed=false;f.authenticated=true;await page.getByRole('button',{name:'重试',exact:true}).click();await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();
 f.logoutFails=true;await page.getByRole('button',{name:'Logout',exact:true}).click();await expect.poll(()=>f.logoutCalls).toBe(1);await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();f.logoutFails=false;await page.getByRole('button',{name:'Logout',exact:true}).click();await expect(page.getByRole('button',{name:'登录',exact:true})).toBeVisible();
});


test('logout waits for current document closure before the original revoke request',async({page})=>{
 const f=facts.get(page)!;f.authenticated=true;await page.goto(base);await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();
 await page.evaluate(()=>(window as any).__releaseDocuments.hold=true);await page.getByRole('button',{name:'Logout',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>(window as any).__releaseDocuments.calls)).toBe(1);expect(f.logoutCalls).toBe(0);await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();
 await page.evaluate(()=>{for(const release of (window as any).__releaseDocuments.pending.splice(0))release();});
 await expect(page.getByRole('button',{name:'登录',exact:true})).toBeVisible();expect(f.logoutCalls).toBe(1);
});
test('session loss closes existing documents before removing the current account view',async({page})=>{
 const f=facts.get(page)!;f.authenticated=true;await page.goto(base);await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();
 await page.evaluate(()=>(window as any).__releaseDocuments.hold=true);f.authenticated=false;await page.getByRole('button',{name:'Refresh session',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>(window as any).__releaseDocuments.calls)).toBe(1);await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();
 await page.evaluate(()=>{for(const release of (window as any).__releaseDocuments.pending.splice(0))release();});
 await expect(page.getByRole('button',{name:'登录',exact:true})).toBeVisible();expect(f.logoutCalls).toBe(0);
});

for (const platform of ['ios', 'android']) {
 test(`startup separates the brand from progress and keeps diagnostics reachable on short ${platform} windows`, async ({page}, info) => {
  const f = facts.get(page)!;
  f.authenticated = true;
  await page.setViewportSize({width:390, height:844});
  await page.goto(base + '?hold-runtime&platform=' + platform);
  const screen = page.getByTestId('startup-screen');
  const artwork = screen.getByTestId('startup-artwork');
  const mark = screen.getByText('Kastention', {exact:true});
  const progress = screen.getByText('正在准备', {exact:true});
  const openDiagnostics = screen.getByRole('button', {name:'开发者控制页', exact:true});
  await expect(progress).toBeVisible();
  for (const [width, height] of [[390,844], [568,216], [568,152]]) {
   await page.setViewportSize({width, height});
   await expect.poll(async () => (await screen.boundingBox())?.height).toBe(height);
   await expect.poll(async () => (await artwork.boundingBox())?.height).toBeLessThanOrEqual(Math.ceil(height * 0.26));
   const boxes = await Promise.all([artwork,mark,progress,openDiagnostics].map(async item => {
    await expect(item).toBeVisible();
    return (await item.boundingBox())!;
   }));
   await info.attach('startup-' + height, {body:await page.screenshot(), contentType:'image/png'});
   await info.attach('bounds-' + height, {body:JSON.stringify(boxes), contentType:'application/json'});
   for (const [i, box] of boxes.entries()) {
    expect(box.height).toBeGreaterThan(0);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width + 1);
    if (i) expect.soft(box.y, 'Vertical gap before item ' + i + ' at ' + height).toBeGreaterThan(boxes[i - 1].y + boxes[i - 1].height);
   }
   expect(boxes[3].height).toBeGreaterThanOrEqual(44);
   if (height > 152) {
    expect(boxes[0].y).toBeGreaterThanOrEqual(0);
    expect(boxes[3].y + boxes[3].height).toBeLessThanOrEqual(height);
   }
  }
  await openDiagnostics.scrollIntoViewIfNeeded();
  await expect(openDiagnostics).toBeInViewport({ratio:0.99});
  await openDiagnostics.click();
  await expect(page.getByRole('heading',{name:'开发者控制页'})).toBeVisible();
  await page.getByRole('button',{name:'返回', exact:true}).click();
  await expect(progress).toBeVisible();
  expect(f.reads).toBe(0);
  await page.evaluate(()=>(window as any).__sessionPlatform.settleRuntime());
  await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();
  expect(f.reads).toBe(1);
  expect(await page.evaluate(()=>(window as any).__sessionPlatform.starts)).toBe(1);
 });
}

test('pending startup leaves diagnostics interactive and shares one native initialization',async({page})=>{
 await page.setViewportSize({width:390,height:844});const f=facts.get(page)!;f.authenticated=true;
 await page.goto(base+'?hold-runtime');await expect(page.getByText('正在准备',{exact:true})).toBeVisible();expect(f.reads).toBe(0);
 await expect(page.getByTestId('startup-artwork')).toBeVisible();
 await expect(page.getByTestId('startup-artwork').locator('svg')).toHaveAttribute('viewBox','0 0 1254 1254');
 await expect(page.getByTestId('startup-artwork').locator('path')).toHaveCount(7);
 await expect(page.getByTestId('startup-artwork').locator('image,rect,img')).toHaveCount(0);
 expect(await page.evaluate(()=>{const manager=(window as any).__startupManager;return manager.ensureStarted()===manager.ensureStarted();})).toBe(true);
 await page.getByRole('button',{name:'开发者控制页',exact:true}).click();await expect(page.getByRole('heading',{name:'开发者控制页'})).toBeVisible();await expect(page.getByText('正在启动',{exact:true})).toBeVisible();
 const updated=await page.evaluate(()=>(window as any).__startupManager.getSnapshot().updatedAt);
 await page.getByRole('button',{name:'刷新',exact:true}).click();await expect(page.getByText('状态已刷新',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>(window as any).__startupManager.getSnapshot().updatedAt)).toBe(updated);expect(await page.evaluate(()=>(window as any).__sessionPlatform.starts)).toBe(1);expect(f.reads).toBe(0);
 await page.screenshot({path:'/tmp/ink-mobile-startup-implementation-20261101/startup-diagnostics-pending.png'});
 await page.evaluate(()=>(window as any).__sessionPlatform.settleRuntime());await expect(page.getByText('本地服务已就绪',{exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'开发者控制页'})).toBeVisible();await expect(page.getByRole('heading',{name:'Native home'})).toHaveCount(0);
 await page.getByRole('button',{name:'复制诊断摘要',exact:true}).click();await expect(page.getByText('诊断摘要已复制',{exact:true})).toBeVisible();
 const copied=await page.evaluate(()=>(window as any).__sessionPlatform.copies[0]);expect(copied).toContain('启动状态: ready');expect(copied).not.toContain('fixture-private');expect(copied).not.toContain('localhost');
 await page.getByRole('button',{name:'返回',exact:true}).click();await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();expect(f.reads).toBe(1);expect(await page.evaluate(()=>(window as any).__sessionPlatform.listeners.size)).toBe(1);
 await expect(page.getByTestId('startup-artwork')).toHaveCount(0);
});

test('fast startup keeps the transparent entry visible for one second before the existing home',async({page})=>{
 await freezeEntryClock(page);facts.get(page)!.authenticated=true;await page.goto(base);
 await expect(page.getByTestId('startup-screen')).toBeVisible();
 await expect.poll(()=>facts.get(page)!.reads).toBe(1);
 await expect(page.getByRole('heading',{name:'Native home'})).toHaveCount(0);
 const artwork=page.getByTestId('startup-artwork');
 await expect(artwork).toHaveCSS('background-color','rgba(0, 0, 0, 0)');await expect(artwork).toHaveCSS('border-top-width','0px');
 await expect(artwork.locator('svg')).toHaveCSS('background-color','rgba(0, 0, 0, 0)');await expect(artwork.locator('image,rect,img')).toHaveCount(0);
 await page.clock.runFor(999);await expect(page.getByTestId('startup-screen')).toBeVisible();
 await page.clock.runFor(1);await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();
 await expect(page.getByTestId('startup-screen')).toHaveCount(0);
 expect(await page.evaluate(()=>(window as any).__sessionPlatform.starts)).toBe(1);
});

test('each background return presents one second while retaining the existing home and draft',async({page})=>{
 await freezeEntryClock(page);facts.get(page)!.authenticated=true;await page.goto(base);await expect(page.getByTestId('startup-screen')).toBeVisible();
 await expect.poll(()=>facts.get(page)!.reads).toBe(1);await expect.poll(()=>page.evaluate(()=>(window as any).__startupManager.getSnapshot().sessionRead?.state)).toBe('available');await page.clock.runFor(1000);await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();
 await page.getByRole('textbox',{name:'Existing draft'}).fill('保留已有输入');
 for(let entry=0;entry<2;entry++){
  const readsBefore=facts.get(page)!.reads;
  await page.evaluate(()=>(window as any).__sessionPlatform.change('background'));await page.clock.runFor(5000);
  await page.evaluate(()=>(window as any).__sessionPlatform.active());await expect(page.getByTestId('startup-screen')).toBeVisible();
  await expect.poll(()=>facts.get(page)!.reads).toBe(readsBefore+1);await expect.poll(()=>page.evaluate(()=>(window as any).__startupManager.getSnapshot().sessionRead?.state)).toBe('available');
  await expect(page.getByRole('heading',{name:'Native home'})).toHaveCount(0);
  await page.clock.runFor(999);await expect(page.getByTestId('startup-screen')).toBeVisible();
  await page.clock.runFor(1);await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();
  await expect(page.getByRole('textbox',{name:'Existing draft'})).toHaveValue('保留已有输入');
 }
 await page.evaluate(()=>{(window as any).__sessionPlatform.change('inactive');(window as any).__sessionPlatform.active();});
 await expect(page.getByTestId('startup-screen')).toHaveCount(0);
 expect(await page.evaluate(()=>(window as any).__sessionPlatform.starts)).toBe(1);
});

test('initial native state becoming active before effects still completes the entry timer',async({page})=>{
 await freezeEntryClock(page);facts.get(page)!.authenticated=true;await page.goto(base+'?initial-state-unknown');
 await expect(page.getByTestId('startup-screen')).toBeVisible();await expect.poll(()=>facts.get(page)!.reads).toBe(1);
 await page.clock.runFor(999);await expect(page.getByTestId('startup-screen')).toBeVisible();
 await page.clock.runFor(1);await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();
});

test('opening diagnostics pauses the one-second presentation until its existing return action',async({page})=>{
 await freezeEntryClock(page);facts.get(page)!.authenticated=true;await page.goto(base);await expect(page.getByTestId('startup-screen')).toBeVisible();
 await expect.poll(()=>facts.get(page)!.reads).toBe(1);await page.clock.runFor(300);
 await page.getByRole('button',{name:'开发者控制页',exact:true}).click();await expect(page.getByRole('heading',{name:'开发者控制页'})).toBeVisible();
 await page.clock.runFor(5000);await page.getByRole('button',{name:'返回',exact:true}).click();
 await expect(page.getByTestId('startup-screen')).toBeVisible();await page.clock.runFor(699);await expect(page.getByTestId('startup-screen')).toBeVisible();
 await page.clock.runFor(1);await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();
});

test('failed startup exposes the original native cause without automatic restart or session traffic',async({page})=>{
 await page.goto(base+'?hold-runtime');await page.getByRole('button',{name:'开发者控制页',exact:true}).click();
 await page.evaluate(()=>(window as any).__sessionPlatform.settleRuntime({code:'RUNTIME_START_FAILED',message:'本机服务启动失败，请重试。',userInfo:{NSLocalizedDescription:'Error: listen EADDRINUSE: address already in use ::1:5173'},nativeStackIOS:['/private/container/native-startup-frame']}));
 await expect(page.getByText('启动失败',{exact:true})).toBeVisible();await expect(page.getByText('RUNTIME_START_FAILED',{exact:true})).toBeVisible();
 await expect(page.getByText(/Error: listen EADDRINUSE/)).toBeVisible();await expect(page.getByText(/\/private\/container\/native-startup-frame/)).toBeVisible();
 await page.getByRole('button',{name:'复制诊断摘要',exact:true}).click();const copied=await page.evaluate(()=>(window as any).__sessionPlatform.copies[0]);expect(copied).toContain('Error: listen EADDRINUSE: address already in use ::1:5173');expect(copied).toContain('/private/container/native-startup-frame');
 await page.getByRole('button',{name:'返回',exact:true}).click();await expect(page.getByRole('alert')).toHaveText('本地服务启动失败，请关闭后重新打开应用。');await expect(page.getByRole('button',{name:'重试',exact:true})).toHaveCount(0);await expect(page.getByRole('button',{name:'重新登录',exact:true})).toHaveCount(0);
 await page.evaluate(()=>(window as any).__sessionPlatform.active());expect(await page.evaluate(()=>(window as any).__sessionPlatform.starts)).toBe(1);expect(facts.get(page)!.reads).toBe(0);
});

for(const legacy of [false,true]){
test('Android unavailable runtime keeps the session unread through diagnostics, foreground and system back'+(legacy?' (legacy host without copyText)':''),async({page},testInfo)=>{
 const f=facts.get(page)!;
 f.authenticated=true; // Any unintended session read would expose the fixture account.
 await freezeEntryClock(page);
 await page.setViewportSize({width:320,height:568});
 await page.goto(base+'?platform=android&hold-runtime'+(legacy?'&legacy-no-copy':''));
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const diagnostics=page.getByRole('heading',{name:'开发者控制页',exact:true});
 const back=()=>page.evaluate(()=>(window as any).__settingsBack.press());
 const clipboard=()=>page.evaluate(()=>{
  const {copyAttempts,copies}=(window as any).__sessionPlatform;
  return {attempts:copyAttempts as string[],writes:copies as string[]};
 });
 const failure='当前端侧运行能力尚未就绪。';
 const assertBlocked=async()=>{
  await expect(page.getByRole('alert')).toHaveText(failure);
  await expect(button('开发者控制页')).toBeInViewport({ratio:1});
  await expect(page.getByRole('button',{name:/^(登录|重新登录|重试)$/})).toHaveCount(0);
  await expect(page.getByRole('heading',{name:'Native home'})).toHaveCount(0);
  expect(await page.evaluate(()=>{
   const {starts,presented}=(window as any).__sessionPlatform;
   const {state,errorCode,sessionRead}=(window as any).__startupManager.getSnapshot();
   return {starts,presented,state,errorCode,sessionRead:!!sessionRead,backHandlers:(window as any).__settingsBack.count};
  })).toEqual({starts:1,presented:0,state:'failed',errorCode:'CAPABILITY_UNAVAILABLE',sessionRead:false,backHandlers:0});
  expect(f.httpStatuses).toEqual([]);
 };
 await expect(page.getByTestId('startup-screen')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>!!(window as any).__sessionPlatform.runtimePending)).toBe(true);
 await page.evaluate(()=>(window as any).__sessionPlatform.settleRuntime({
  code:'CAPABILITY_UNAVAILABLE',message:'Android 端侧 Python 和 Claude 运行库等待资格验证。',
 }));
 await page.clock.runFor(1000);
 await assertBlocked();
 if(!legacy)await testInfo.attach('android-component-startup-unavailable',{body:await page.screenshot(),contentType:'image/png'});
 await button('开发者控制页').click();
 await expect(diagnostics).toBeVisible();
 await expect(page.getByText('启动失败',{exact:true})).toBeVisible();
 await expect(page.getByText('CAPABILITY_UNAVAILABLE',{exact:true})).toBeVisible();
 const performance=page.getByTestId('runtime-performance-section');
 await expect(performance.getByText('当前平台或安装包不支持CPU采样',{exact:true})).toBeVisible();
 await expect(button('暂停采样')).toBeDisabled();
 await expect(performance.getByTestId('runtime-cpu-chart')).toHaveCount(0);
 await expect(performance.getByText(/等待|尚无实际样本|OS线程区间排行|原运行实例活动/)).toHaveCount(0);
 const cause=page.getByText(/Android 端侧 Python 和 Claude 运行库等待资格验证/);
 await expect(cause).toBeVisible();
 const copy=button('复制诊断摘要');
 await button('刷新').click();
 await expect(page.getByText('状态已刷新',{exact:true})).toBeVisible();
 await page.evaluate(()=>(window as any).__sessionPlatform.change('background'));
 await expect(button('刷新')).toBeDisabled();
 await expect(copy).toBeDisabled();
 await page.clock.runFor(5000);
 await page.evaluate(()=>(window as any).__sessionPlatform.active());
 await expect(button('刷新')).toBeEnabled();
 await expect(diagnostics).toBeVisible();
 await expect(copy).toBeEnabled();
 expect(await clipboard()).toEqual({attempts:[],writes:[]});
 await cause.scrollIntoViewIfNeeded();
 const position=()=>cause.evaluate(el=>el.getBoundingClientRect().top);
 const initialPosition=await position();
 const original=await cause.textContent();
 expect(original).toContain('\n');
 if(!legacy)await page.evaluate(()=>{(window as any).__sessionPlatform.copyFails=true;});
 await copy.click();
 await expect(page.getByText('复制失败，请重试。',{exact:true})).toBeVisible();
 await expect(page.getByText('诊断摘要已复制',{exact:true})).toHaveCount(0);
 expect(await position()).toBe(initialPosition);
 expect(await cause.textContent()).toBe(original);
 const rejected=await clipboard();
 expect(rejected.writes).toEqual([]);
 expect(rejected.attempts).toHaveLength(legacy?0:1);
 if(!legacy){
  const [summary]=rejected.attempts;
  expect(summary).toContain('启动状态: failed\n');
  expect(summary).toContain('启动错误码: CAPABILITY_UNAVAILABLE\n原会话读取: 未观测\n');
  expect(summary).toContain('[startup]\n'+original);
  await page.evaluate(()=>{(window as any).__sessionPlatform.copyFails=false;});
  await page.clock.runFor(5000);
  expect(await clipboard()).toEqual(rejected);
  await copy.click();
  await expect(page.getByText('诊断摘要已复制',{exact:true})).toBeVisible();
  await expect(page.getByText('复制失败，请重试。',{exact:true})).toHaveCount(0);
  expect(await clipboard()).toEqual({attempts:[summary,summary],writes:[summary]});
  expect(await position()).toBe(initialPosition);
  expect(await cause.textContent()).toBe(original);
 }
 const beforeReturn=await clipboard();
 await testInfo.attach(legacy?'android-component-legacy-copy-failure':'android-component-copy-retry',{body:await page.screenshot(),contentType:'image/png'});
 expect(await page.evaluate(()=>(window as any).__settingsBack.count)).toBe(1);
 expect(await back()).toBe(true);
 await expect(diagnostics).toHaveCount(0);
 await expect(page.getByTestId('startup-screen')).toBeVisible();
 await page.clock.runFor(1000);
 await assertBlocked();
 expect(await back()).toBe(false);
 await button('开发者控制页').click();
 await expect(diagnostics).toBeVisible();
 await button('返回').click();
 await expect(diagnostics).toHaveCount(0);
 await assertBlocked();
 expect(await clipboard()).toEqual(beforeReturn);
});
}

test('error logs preserve Error message, stack and cause and retain only the latest error per source',async({page})=>{
 await open(page);await page.getByRole('button',{name:'开发者控制页',exact:true}).click();
 await page.evaluate(()=>{const manager=(window as any).__startupManager;manager.recordError('config',Error('older config error'));const error=new Error('password=original-value /private/config');Object.defineProperty(error,'cause',{value:Error('original cause')});manager.recordError('config',error);manager.recordError('catalog','original catalog error');});
 await expect(page.getByText(/password=original-value \/private\/config/)).toBeVisible();
 await page.getByRole('button',{name:'复制诊断摘要',exact:true}).click();const copied=await page.evaluate(()=>(window as any).__sessionPlatform.copies[0]);expect(copied).toContain('original cause');expect(copied).toContain('stack');expect(copied).toContain('original catalog error');expect(copied).not.toContain('older config error');
 expect(await page.evaluate(()=>Object.keys((window as any).__startupManager.getSnapshot().errors).sort())).toEqual(['catalog','config']);
});

test('diagnostic observation pauses in background and reads the latest startup result on return',async({page})=>{
 // SessionGate, pending artwork and the diagnostics page each own one AppState subscription.
 await page.goto(base+'?hold-runtime');await page.getByRole('button',{name:'开发者控制页',exact:true}).click();expect(await page.evaluate(()=>(window as any).__sessionPlatform.listeners.size)).toBe(3);
 await page.evaluate(()=>(window as any).__sessionPlatform.change('background'));await expect(page.getByText('观测已暂停，上次读取',{exact:true})).toBeVisible();
 await page.evaluate(()=>(window as any).__sessionPlatform.settleRuntime());await expect.poll(()=>page.evaluate(()=>(window as any).__startupManager.getSnapshot().state)).toBe('ready');await expect(page.getByText('正在启动',{exact:true})).toBeVisible();
 await page.evaluate(()=>(window as any).__sessionPlatform.active());await expect(page.getByText('本地服务已就绪',{exact:true})).toBeVisible();await page.getByRole('button',{name:'返回',exact:true}).click();await expect(page.getByTestId('startup-screen')).toHaveCount(0);expect(await page.evaluate(()=>(window as any).__sessionPlatform.listeners.size)).toBe(1);expect(await page.evaluate(()=>(window as any).__sessionPlatform.starts)).toBe(1);
});

test('short diagnostics keep return fixed and scroll the full title, log, actions and feedback together',async({page})=>{
 await page.setViewportSize({width:320,height:568});
 await open(page);
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const title=page.getByRole('heading',{name:'开发者控制页',exact:true});
 const status=page.getByText('启动状态',{exact:true});
 const refresh=button('刷新'),copy=button('复制诊断摘要'),back=button('返回');
 const reads=facts.get(page)!.reads;
 await button('开发者控制页').click();
 await expect(title).toBeInViewport({ratio:1});
 await expect(refresh).toBeInViewport({ratio:1});
 // Use the actual vertically scrolling ancestor, independent of RN Web's wrapper depth.
 const body=async()=>status.evaluateHandle(el=>{
  for(let node=el.parentElement;node;node=node.parentElement){
   if(/auto|scroll/.test(getComputedStyle(node).overflowY)&&node.scrollHeight>node.clientHeight)return node;
  }
  throw Error('Diagnostic status has no scrollable body');
 });
 const scroll=await body();
 const inside=(locator:typeof title)=>locator.evaluate((el,container)=>container.contains(el),scroll);
 expect(await inside(title)).toBe(false);
 expect(await inside(refresh)).toBe(false);
 await page.setViewportSize({width:568,height:220});
 await expect.poll(()=>inside(title)).toBe(true);
 expect(await inside(back)).toBe(false);
 expect(await inside(refresh)).toBe(true);
 expect(await inside(copy)).toBe(true);
 expect(await inside(page.getByRole('heading',{name:'错误日志',exact:true}))).toBe(true);
 await expect(title).toBeInViewport({ratio:1});
 const backBox=await back.boundingBox();
 await scroll.evaluate(el=>{el.scrollTop=el.scrollHeight;});
 await expect(copy).toBeInViewport({ratio:1});
 await expect(refresh).toBeInViewport({ratio:1});
 const position=()=>scroll.evaluate(el=>el.scrollTop);
 const beforeRefresh=await position();
 await refresh.click();
 const feedback=page.getByText('状态已刷新',{exact:true});
 await expect(feedback).toBeVisible();
 expect(await inside(feedback)).toBe(true);
 await expect(feedback).toBeInViewport({ratio:1});
 expect(await position()).toBe(beforeRefresh);
 await copy.click();
 const result=page.getByText('诊断摘要已复制',{exact:true});
 await expect(result).toBeInViewport({ratio:1});
 expect(await position()).toBe(beforeRefresh);
 await expect(back).toBeInViewport({ratio:1});
 expect(await back.boundingBox()).toEqual(backBox);
 expect(await scroll.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
 await page.setViewportSize({width:320,height:568});
 await expect.poll(()=>inside(title)).toBe(false);
 await expect(copy).toBeInViewport({ratio:1});
 await expect(result).toBeInViewport({ratio:1});
 await back.click();
 await expect(button('登录')).toBeVisible();
 expect(facts.get(page)!.reads).toBe(reads);
 expect(await page.evaluate(()=>{
  const {starts,copies,listeners}=(window as any).__sessionPlatform;
  return {starts,copies:copies.length,listeners:listeners.size};
 })).toEqual({starts:1,copies:1,listeners:1});
});

test('oversized diagnostics text wraps without losing the title or access to a copy retry',async({page})=>{
 await page.setViewportSize({width:320,height:290});
 await open(page);
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 await button('开发者控制页').click();
 await page.addStyleTag({content:'#root * { font-size:36px !important } #root [role=heading], #root [role=heading] * { font-size:52px !important }'});
 const back=button('返回');
 const title=page.getByRole('heading',{name:'开发者控制页',exact:true});
 const reach=async(locator:typeof title)=>{
  await locator.scrollIntoViewIfNeeded();
  await expect(locator).toBeInViewport({ratio:1});
  await expect(back).toBeInViewport({ratio:1});
  expect(await locator.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
 };
 await reach(title);
 await expect(title).toHaveText('开发者控制页');
 expect((await title.boundingBox())!.height).toBeGreaterThan(2*52);
 await reach(page.getByRole('heading',{name:'错误日志',exact:true}));
 await reach(page.getByText('本页读取时间',{exact:true}));
 await reach(button('刷新'));
 const copy=button('复制诊断摘要');
 await reach(copy);
 await page.evaluate(()=>{(window as any).__sessionPlatform.copyFails=true;});
 await copy.click();
 await reach(page.getByText('复制失败，请重试。',{exact:true}));
 await page.evaluate(()=>{(window as any).__sessionPlatform.copyFails=false;});
 await reach(copy);
 await copy.click();
 await reach(page.getByText('诊断摘要已复制',{exact:true}));
 expect(await page.evaluate(()=>(window as any).__sessionPlatform.copies.length)).toBe(1);
 await back.click();
 await expect(button('登录')).toBeVisible();
});

test('the same diagnostics leaf opens from About and preserves the original draft and copy recovery',async({page})=>{
 const f=facts.get(page)!;f.authenticated=true;await page.goto(base);await page.getByRole('textbox',{name:'Existing draft'}).fill('保留已有输入');await page.getByRole('button',{name:'关于',exact:true}).click();await page.getByRole('button',{name:'开发者控制页',exact:true}).click();await expect(page.getByRole('heading',{name:'开发者控制页'})).toBeVisible();
 const reads=f.reads;await page.evaluate(()=>(window as any).__sessionPlatform.copyFails=true);await page.getByRole('button',{name:'复制诊断摘要',exact:true}).click();await expect(page.getByText('复制失败，请重试。',{exact:true})).toBeVisible();
 await page.evaluate(()=>(window as any).__sessionPlatform.copyFails=false);await page.getByRole('button',{name:'复制诊断摘要',exact:true}).click();await expect(page.getByText('诊断摘要已复制',{exact:true})).toBeVisible();await page.getByRole('button',{name:'刷新',exact:true}).click();expect(f.reads).toBe(reads);
 for(const viewport of [{width:390,height:844},{width:1280,height:800}]){await page.setViewportSize(viewport);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);const box=await page.getByRole('button',{name:'刷新',exact:true}).boundingBox();expect(box!.y+box!.height).toBeLessThanOrEqual(viewport.height);}
 await page.screenshot({path:'/tmp/ink-mobile-startup-implementation-20261101/startup-diagnostics-ready.png'});
 await page.getByRole('button',{name:'返回',exact:true}).click();await expect(page.getByRole('button',{name:'开发者控制页',exact:true})).toBeVisible();await page.getByRole('button',{name:'返回',exact:true}).click();await expect(page.getByRole('textbox',{name:'Existing draft'})).toHaveValue('保留已有输入');expect(await page.evaluate(()=>(window as any).__sessionPlatform.starts)).toBe(1);
});

test('session failure keeps the local runtime ready and diagnostic refresh does not replay the request',async({page})=>{
 const f=facts.get(page)!;f.failed=true;await page.goto(base);await expect(page.getByRole('alert')).toHaveText('工作区暂时无法打开，请重试。');await page.getByRole('button',{name:'开发者控制页',exact:true}).click();await expect(page.getByText('本地服务已就绪',{exact:true})).toBeVisible();await expect(page.getByText('原会话读取失败',{exact:true})).toBeVisible();const reads=f.reads;
 await page.getByRole('button',{name:'刷新',exact:true}).click();expect(f.reads).toBe(reads);await page.getByRole('button',{name:'返回',exact:true}).click();f.failed=false;f.authenticated=true;await page.getByRole('button',{name:'重试',exact:true}).click();await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();expect(await page.evaluate(()=>(window as any).__sessionPlatform.starts)).toBe(1);
});

test('native account and registration failures reach the existing diagnostics without reissuing login',async({page})=>{
 await open(page);
 await page.evaluate(()=>{const platform=(window as any).__sessionPlatform;platform.accountError('google',{phase:'authorization-configuration',code:1,message:'OAuth callback mismatch'});platform.accountError('registration','AUTH_REGISTRATION_INCOMPLETE');platform.accountError('login',{domain:'NSURLErrorDomain',code:-1009,message:'The Internet connection appears to be offline.'});platform.accountError('unknown-source','discard this event');});
 await page.getByRole('button',{name:'开发者控制页',exact:true}).click();
 await expect(page.getByText(/OAuth callback mismatch/)).toBeVisible();
 await expect(page.getByText(/AUTH_REGISTRATION_INCOMPLETE/)).toBeVisible();
 await expect(page.getByText(/NSURLErrorDomain/)).toBeVisible();
 await page.getByRole('button',{name:'复制诊断摘要',exact:true}).click();
 const copied=await page.evaluate(()=>(window as any).__sessionPlatform.copies[0]);expect(copied).toContain('authorization-configuration');expect(copied).toContain('AUTH_REGISTRATION_INCOMPLETE');expect(copied).not.toContain('discard this event');
 expect(await page.evaluate(()=>(window as any).__sessionPlatform.presented)).toBe(0);expect(await page.evaluate(()=>(window as any).__sessionPlatform.starts)).toBe(1);
});

// These cases qualify the production JS/native-call boundary. UIKit window ordering,
// dragging, keyboard geometry and app-owned sheets remain separate Simulator checks.
const diagnosticsAccess=(page:Page)=>page.evaluate(()=>(window as any).__sessionPlatform.diagnosticsConfigurations.at(-1)?.enabled);

const editorBox=(y:number)=>({x:25,y,width:325,height:182});
async function openEditorFrames(page:Page){
 facts.get(page)!.authenticated=true;
 await page.goto(base+'?editor-frames');
 const layout=(source='main')=>page.getByRole('button',{name:source+' layout',exact:true});
 await expect(layout()).toBeEnabled();
 return {
  layout,
  update:(patch:Record<string,number|boolean|null>)=>page.evaluate(p=>(window as any).__sessionPlatform.frames.update(p),patch),
  deliver:(box:ReturnType<typeof editorBox>,source='main',index=0)=>page.evaluate(
   v=>(window as any).__sessionPlatform.frames.deliver(v.source,v.index,v.box),{box,source,index}),
  latest:()=>page.evaluate(()=>{
   const {enabled,editorFrame}=(window as any).__sessionPlatform.diagnosticsConfigurations.at(-1);
   return {enabled,frame:editorFrame??null};
  }),
 };
}

test('editor frames reject late measurements, follow parent movement and clear invalid geometry on reactivation',async({page})=>{
 const {layout,update,deliver,latest}=await openEditorFrames(page);
 await layout().click();
 await deliver(editorBox(152),'main',1);
 await deliver(editorBox(90));
 expect(await latest()).toEqual({enabled:true,frame:editorBox(152)});
 await update({conversation:true}); // Same editor size, reversed parent flex order.
 await deliver(editorBox(360));
 expect(await latest()).toEqual({enabled:true,frame:editorBox(360)});
 await update({main:340});
 await update({main:0});
 expect(await latest()).toEqual({enabled:true,frame:null});
 await update({main:620});
 await deliver(editorBox(350),'main',1);
 await deliver(editorBox(125));
 expect(await latest()).toEqual({enabled:true,frame:editorBox(350)});
 for(const invalid of [{width:0},{height:-1},{x:NaN}]){
  await layout().click();
  await deliver({...editorBox(145),...invalid});
  expect(await latest()).toEqual({enabled:true,frame:null});
  await layout().click();
  await deliver(editorBox(145));
  expect(await latest()).toEqual({enabled:true,frame:editorBox(145)});
 }
 expect(facts.get(page)!.reads).toBe(1);
});

test('editor frames survive departing main Chat cleanup and cannot override a diagnostics visibility block',async({page})=>{
 const {layout,update,deliver,latest}=await openEditorFrames(page);
 await deliver(editorBox(152));
 await layout().click();
 await update({side:510});
 await deliver(editorBox(230),'side');
 await update({main:null});
 await deliver(editorBox(100));
 expect(await latest()).toEqual({enabled:true,frame:editorBox(230)});
 await update({blocked:true});
 await layout('side').click();
 await deliver(editorBox(261),'side');
 expect(await latest()).toEqual({enabled:false,frame:editorBox(261)});
 await update({side:null});
 expect(await latest()).toEqual({enabled:false,frame:null});
 await update({main:620});
 await deliver(editorBox(152));
 expect(await latest()).toEqual({enabled:false,frame:editorBox(152)});
 await update({blocked:false});
 expect(await latest()).toEqual({enabled:true,frame:editorBox(152)});
 await page.getByRole('button',{name:'Logout',exact:true}).click();
 await expect.poll(latest).toEqual({enabled:false,frame:null});
 expect(facts.get(page)!.reads).toBe(1);
});

test('About diagnostics suppress the duplicate floating entry only while the retained tab is visible',async({page})=>{
 const f=facts.get(page)!;
 f.authenticated=true;
 await page.goto(base+'?diagnostics-navigation');
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const title=page.getByRole('heading',{name:'开发者控制页',exact:true});
 const enabled=()=>diagnosticsAccess(page);
 await expect.poll(enabled).toBe(true);
 const draft=page.getByRole('textbox',{name:'Existing draft'});
 await draft.fill('保留栏目输入');
 const reads=f.reads;
 await button('关于').click();
 await expect.poll(enabled).toBe(true);
 await button('开发者控制页').click();
 await expect(title).toBeVisible();
 await expect.poll(enabled).toBe(false);
 await button('刷新').click();
 await page.evaluate(()=>(window as any).__appearanceFixture.systemChange('dark'));
 await expect.poll(()=>page.evaluate(()=>(window as any).__sessionPlatform.diagnosticsConfigurations.at(-1))).toMatchObject({enabled:false,background:'#1f1b16'});
 await button('切换栏目').click();
 await expect(title).toHaveCount(0);
 await expect.poll(enabled).toBe(true);
 await expect(draft).toHaveValue('保留栏目输入');
 await button('返回原栏目').click();
 await expect(title).toBeVisible();
 await expect(page.getByText('状态已刷新',{exact:true})).toBeVisible();
 await expect.poll(enabled).toBe(false);
 await button('返回').click();
 await expect(button('开发者控制页')).toBeVisible();
 await expect.poll(enabled).toBe(true);
 await button('返回').click();
 await expect(draft).toHaveValue('保留栏目输入');
 expect(f.reads).toBe(reads);
 expect(f.logoutCalls).toBe(0);
 expect(await page.evaluate(()=>(window as any).__sessionPlatform.diagnosticsDismissals)).toBe(0);
});

test('About diagnostics release cannot restore the floating entry after session loss',async({page})=>{
 const f=facts.get(page)!;
 f.authenticated=true;
 await page.goto(base);
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 await button('关于').click();
 await button('开发者控制页').click();
 await expect.poll(()=>diagnosticsAccess(page)).toBe(false);
 const count=await page.evaluate(()=>(window as any).__sessionPlatform.diagnosticsConfigurations.length);
 const reads=f.reads;
 f.authenticated=false;
 await page.evaluate(()=>(window as any).__sessionPlatform.active());
 await expect(button('登录')).toBeVisible();
 await expect.poll(()=>diagnosticsAccess(page)).toBe(false);
 const updates=await page.evaluate(start=>(window as any).__sessionPlatform.diagnosticsConfigurations.slice(start),count);
 expect(updates).not.toContainEqual(expect.objectContaining({enabled:true}));
 expect(f.reads).toBe(reads+1);
 expect(await page.evaluate(()=>(window as any).__releaseDocuments.calls)).toBe(1);
 await button('登录').click();
 await expect.poll(()=>diagnosticsAccess(page)).toBe(true);
 await page.evaluate(()=>(window as any).__sessionPlatform.cancel());
 await expect.poll(()=>diagnosticsAccess(page)).toBe(false);
});

test('startup diagnostics keep their own floating entry gate when a session becomes ready underneath',async({page})=>{
 const f=facts.get(page)!;
 f.authenticated=true;
 await page.goto(base+'?hold-runtime');
 await page.getByRole('button',{name:'开发者控制页',exact:true}).click();
 await expect(page.getByRole('heading',{name:'开发者控制页',exact:true})).toBeVisible();
 await page.evaluate(()=>(window as any).__sessionPlatform.settleRuntime());
 await expect(page.getByText('原会话有效',{exact:true})).toBeVisible();
 await expect.poll(()=>diagnosticsAccess(page)).toBe(false);
 await page.getByRole('button',{name:'返回',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();
 await expect.poll(()=>diagnosticsAccess(page)).toBe(true);
 expect(f.reads).toBe(1);
});

test('diagnostics access follows login presentation, cancellation, original session and logout',async({page})=>{
 await open(page);
 const enabled=()=>diagnosticsAccess(page);
 await expect.poll(enabled).toBe(false);
 await page.getByRole('button',{name:'登录',exact:true}).click();await expect.poll(enabled).toBe(true);
 await page.evaluate(()=>(window as any).__sessionPlatform.cancel());await expect.poll(enabled).toBe(false);
 await page.getByRole('button',{name:'登录',exact:true}).click();facts.get(page)!.authenticated=true;
 await page.evaluate(()=>(window as any).__sessionPlatform.finish());await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();await expect.poll(enabled).toBe(true);
 await page.evaluate(()=>(window as any).__appearanceFixture.systemChange('dark'));
 await expect.poll(()=>page.evaluate(()=>(window as any).__sessionPlatform.diagnosticsConfigurations.at(-1)?.background)).toBe('#1f1b16');
 await expect(page.getByText('Original account',{exact:true})).toBeVisible();expect(facts.get(page)!.reads).toBe(2);
 await page.getByRole('button',{name:'Logout',exact:true}).click();await expect.poll(enabled).toBe(false);
 expect(facts.get(page)!.logoutCalls).toBe(1);expect(await page.evaluate(()=>(window as any).__sessionPlatform.starts)).toBe(1);
});

test('the native window leaf reuses the original snapshot and closes without replacing business state',async({page})=>{
 const f=facts.get(page)!;f.authenticated=true;await page.goto(base);await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();
 await expect.poll(()=>diagnosticsAccess(page)).toBe(true);
 const configCount=()=>page.evaluate(()=>(window as any).__sessionPlatform.diagnosticsConfigurations.length);
 const beforeOpen=await configCount();
 await page.getByRole('textbox',{name:'Existing draft'}).fill('窗口返回保留输入');const reads=f.reads;
 const observers=await page.evaluate(()=>(window as any).__sessionPlatform.listeners.size);
 await page.evaluate(()=>{(window as any).__startupManager.recordError('recovery','APP05 synthetic recovery failure');(window as any).__mountDiagnosticsLeaf();});
 await expect(page.getByRole('heading',{name:'开发者控制页'})).toBeVisible();await expect(page.getByText(/输入恢复 ·/)).toBeVisible();
 await expect(page.getByText('APP05 synthetic recovery failure',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'刷新',exact:true}).click();await expect(page.getByText('状态已刷新',{exact:true})).toBeVisible();
 await page.evaluate(()=>(window as any).__sessionPlatform.copyFails=true);await page.getByRole('button',{name:'复制诊断摘要',exact:true}).click();await expect(page.getByText('复制失败，请重试。',{exact:true})).toBeVisible();
 await page.evaluate(()=>(window as any).__sessionPlatform.copyFails=false);await page.getByRole('button',{name:'复制诊断摘要',exact:true}).click();await expect(page.getByText('诊断摘要已复制',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>(window as any).__sessionPlatform.copies.at(-1))).toContain('APP05 synthetic recovery failure');
 await page.getByRole('button',{name:'返回',exact:true}).click();await expect(page.getByRole('heading',{name:'开发者控制页'})).toHaveCount(0);
 await expect(page.getByRole('textbox',{name:'Existing draft'})).toHaveValue('窗口返回保留输入');
 expect(await page.evaluate(()=>(window as any).__sessionPlatform.diagnosticsDismissals)).toBe(1);
 expect(await configCount()).toBe(beforeOpen);
 expect(await diagnosticsAccess(page)).toBe(true);
 await expect.poll(()=>page.evaluate(()=>(window as any).__sessionPlatform.listeners.size)).toBe(observers);
 expect(f.reads).toBe(reads);expect(f.logoutCalls).toBe(0);expect(await page.evaluate(()=>(window as any).__sessionPlatform.starts)).toBe(1);
});

test('CPU charts use measured fixture intervals and preserve original state through pause, background and return',async({page})=>{
 const f=facts.get(page)!;f.authenticated=true;await page.clock.install();await page.setViewportSize({width:390,height:1500});
 await page.goto(base+'?cpu-fixture');await expect(page.getByRole('heading',{name:'Native home'})).toBeVisible();
 await page.getByRole('textbox',{name:'Existing draft'}).fill('CPU观察保留原输入');await page.getByRole('button',{name:'关于',exact:true}).click();await page.getByRole('button',{name:'开发者控制页',exact:true}).click();
 await expect(page.getByText('等待两个连续实际样本建立区间，暂停或读取失败处保留断点。',{exact:true})).toBeVisible();
 const reads=f.reads;await page.clock.fastForward(2100);await expect(page.getByText(/App CPU 25.0%/)).toBeVisible();await expect(page.getByText('共享或未归因，CPU未计量',{exact:true})).toBeVisible();await expect(page.getByTestId('runtime-cpu-chart').locator('circle')).toHaveCount(1);await page.clock.fastForward(2100);
 const chart=page.getByTestId('runtime-cpu-chart');
 const legendColor=()=>chart.getByText('App总量',{exact:true}).evaluate(el=>getComputedStyle(el).color);
 const checkLegend=async()=>{
  const primary=await legendColor();
  for(const label of ['主线程（共享） #1','Node主循环（共享） #2']){
   await expect(chart.getByText(label,{exact:true})).toHaveCSS('color',primary);
  }
  return primary;
 };
 const light=await checkLegend();
 const outputs=process.env.APP05_PERFORMANCE_ARTIFACTS??'/tmp/ink-app05-cpu-20261103';mkdirSync(outputs,{recursive:true});await page.screenshot({path:outputs+'/cpu-fixture-light.png'});
 await page.evaluate(()=>(window as any).__appearanceFixture.systemChange('dark'));
 await expect.poll(legendColor).not.toBe(light);
 await checkLegend();
 await page.screenshot({path:outputs+'/cpu-fixture-dark.png'});
 await page.getByRole('button',{name:'暂停采样',exact:true}).click();const calls=await page.evaluate(()=>(window as any).__sessionPlatform.cpuCalls);await page.clock.fastForward(10000);expect(await page.evaluate(()=>(window as any).__sessionPlatform.cpuCalls)).toBe(calls);
 await page.getByRole('button',{name:'恢复采样',exact:true}).click();await expect.poll(()=>page.evaluate(()=>(window as any).__sessionPlatform.cpuCalls)).toBe(calls+1);
 await page.evaluate(()=>(window as any).__sessionPlatform.change('background'));await expect(page.getByText('后台暂停采样',{exact:true})).toBeVisible();const background=await page.evaluate(()=>(window as any).__sessionPlatform.cpuCalls);await page.clock.fastForward(8000);expect(await page.evaluate(()=>(window as any).__sessionPlatform.cpuCalls)).toBe(background);
 await page.evaluate(()=>(window as any).__sessionPlatform.active());await expect.poll(()=>page.evaluate(()=>(window as any).__sessionPlatform.cpuCalls)).toBe(background+1);
 await page.getByRole('button',{name:'返回',exact:true}).click();const closed=await page.evaluate(()=>(window as any).__sessionPlatform.cpuCalls);await page.clock.fastForward(8000);expect(await page.evaluate(()=>(window as any).__sessionPlatform.cpuCalls)).toBe(closed);
 await page.getByRole('button',{name:'返回',exact:true}).click();await expect(page.getByRole('textbox',{name:'Existing draft'})).toHaveValue('CPU观察保留原输入');expect(f.logoutCalls).toBe(0);expect(await page.evaluate(()=>(window as any).__sessionPlatform.starts)).toBe(1);expect(f.reads).toBeGreaterThanOrEqual(reads);
});

test('CPU charts keep app totals without thread support and retain history after capability loss',async({page})=>{
 facts.get(page)!.authenticated=true;
 await page.clock.install();
 await page.goto(base+'?cpu-fixture&app-only-cpu');
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 await button('关于').click();
 await button('开发者控制页').click();
 await expect(page.getByText('OS线程采样不可用，App总量继续显示。',{exact:true})).toBeVisible();
 await expect(page.getByText('等待相同OS线程的连续计数。',{exact:true})).toHaveCount(0);
 await page.clock.fastForward(2100);
 const total=page.getByText(/App CPU 25.0%/);
 await expect(total).toBeVisible();
 const sample=page.getByText(/采样 .+ · 区间/);
 const time=await sample.textContent();
 const calls=await page.evaluate(()=>(window as any).__sessionPlatform.cpuCalls);
 await page.evaluate(()=>(window as any).__loseCPUSupport());
 await button('暂停采样').click();
 await expect(page.getByText('当前平台或安装包不支持CPU采样',{exact:true})).toBeVisible();
 await expect(button('暂停采样')).toBeDisabled();
 await page.clock.fastForward(5000);
 await expect(total).toBeVisible();
 await expect(page.getByTestId('runtime-cpu-chart').locator('circle')).toHaveCount(1);
 expect(await sample.textContent()).toBe(time);
 expect(await page.evaluate(()=>(window as any).__sessionPlatform.cpuCalls)).toBe(calls);
 await button('返回').click();
 await expect(button('开发者控制页')).toBeVisible();
});

test('CPU read failures remain explicit and recover without fabricated zero data',async({page})=>{
 facts.get(page)!.authenticated=true;await page.clock.install();await page.goto(base+'?cpu-fixture');await page.getByRole('button',{name:'关于',exact:true}).click();await page.getByRole('button',{name:'开发者控制页',exact:true}).click();await page.clock.fastForward(2100);
 await page.evaluate(()=>(window as any).__sessionPlatform.cpuFails=true);await page.clock.fastForward(2100);await expect(page.getByText(/采样读取失败/)).toBeVisible();await expect(page.getByText(/App CPU 25.0%/)).toBeVisible();
 await page.evaluate(()=>(window as any).__sessionPlatform.cpuFails=false);await page.clock.fastForward(2100);await expect(page.getByText('正在采样',{exact:true})).toBeVisible();await expect(page.getByText(/App CPU 未计量/)).toBeVisible();
 await page.clock.fastForward(2100);await expect(page.getByText(/App CPU 25.0%/)).toBeVisible();
});
