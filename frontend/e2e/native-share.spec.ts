// [Sync] 2026-12-20: Record every committed diagnostics block count across visibility, pending work and concurrent owners.
// [Sync] 2026-12-20: Cover capture replacement during a pending preview and idle recovery before explicit export.
// [Sync] 2026-12-20: Exercise both first-ready orders, process interruption, HTTP reload failure and explicit recovery.
// [Sync] 2026-11-12: scope Vite optimization artifacts to this isolated share validation.
// [Sync] 2026-11-12: choose the explicit image option before exercising native capture contracts.
// [Sync] 2026-10-28: prebundle the full capture fixture dependency graph so Vite discovery cannot reload an active share job.
// [Input] Production native share owner and actual DOM capture document, with explicit platform/file/HTTP fixtures.
// [Output] Full-history/capture handoff, background-dialog completion, stale ownership and system-cancel cleanup evidence.
// [Pos] Provider-free browser integration; UIKit and private filesystem qualification remain device tests.
import {test as baseTest,expect,type Page} from '@playwright/test';
import {createServer,transformWithEsbuild} from 'vite';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
const test=baseTest.extend<{delayCaptureReady:boolean;failPreload:boolean}>({
 delayCaptureReady:[false,{option:true}],
 failPreload:[false,{option:true}],
});
const png=readFileSync(fileURLToPath(new URL('../public/placeholder-memory.png',import.meta.url))).toString('base64');
const native=`
export * from 'react-native-web';
export const NativeModules={InkRuntime:{
 async importSketch(options){const f=window.__shareFixture,id='png-'+(++f.sequence);f.imports.push({id,name:options.name,size:atob(options.base64).length,png:options.base64.startsWith('iVBOR')});const file={id,name:options.name,type:'image/png',size:atob(options.base64).length,uri:'data:image/png;base64,'+options.base64};f.files.set(id,file);return file;},
 releaseFiles(ids){const f=window.__shareFixture;f.released.push(...ids);ids.forEach(id=>f.files.delete(id));},
 async exportFiles(ids){const f=window.__shareFixture;f.exports.push(ids.map(id=>({id,name:f.files.get(id).name})));if(f.holdExport)await new Promise(resolve=>{f.finishExport=resolve;});return {completed:f.completed};},
 async readWorkspaceImage(id){window.__shareFixture.imageReads.push(id);return {type:'image/png',base64:'${png}'};},
}};
export class NativeEventEmitter {addListener(){return {remove(){}};}}
`;
const webview=`
import React,{useEffect,useRef,useImperativeHandle} from 'react';
export const WebView=React.forwardRef((props,ref)=>{
 const frame=useRef(null),latest=useRef(props);latest.current=props;window.__shareFixture.view=props;
 useImperativeHandle(ref,()=>({
  injectJavaScript(script){frame.current?.contentWindow?.eval(script);},
  reload(){window.__shareFixture.reloads++;latest.current.onLoadStart?.();frame.current?.contentWindow?.location.reload();},
 }));
 useEffect(()=>{
  latest.current.onLoadStart?.();
  const receive=event=>{
   if(event.source!==frame.current?.contentWindow||event.origin!==location.origin||!event.data?.shareFixture)return;
   const f=window.__shareFixture,value=JSON.parse(event.data.raw);
   if(event.data.kind==='command'){f.commands.push(value);return;}
   const deliver=()=>{f.events.push(value);latest.current.onMessage?.({nativeEvent:{url:latest.current.source.uri,data:event.data.raw}});};
   if(window.__delayCaptureReady&&value.type==='ready')f.readyQueue.push(deliver);
   else if(f.deferredFinal&&value.type==='preview'&&!value.partial)f.deferredFinal.push(deliver);
   else deliver();
  };
  window.addEventListener('message',receive);
  return()=>window.removeEventListener('message',receive);
 },[]);
 function loaded(){
  const statusCode=Number(frame.current?.contentDocument?.body?.dataset.httpError);
  if(!statusCode)return;
  window.__shareFixture.httpErrors.push(statusCode);
  latest.current.onHttpError?.({nativeEvent:{url:latest.current.source.uri,statusCode}});
 }
 return <iframe title="Capture document" ref={frame} src={props.source.uri} onLoad={loaded} style={{width:1,height:1,border:0}}/>;
});
`;
const entry=`
import {DiagnosticsOverlayBlocks,useBlockDiagnosticsOverlay} from '/src/components/useBlockDiagnosticsOverlay.native.ts';
import React,{useRef,useState} from 'react';import {createRoot} from 'react-dom/client';import ChatShareSurface from '/app/_dream/components/chat/ChatShareSurface.native.tsx';import i18n from '/app/_dream/i18n.ts';await i18n.changeLanguage('en');
const f=window.__shareFixture={sequence:0,blocks:[],reloads:0,httpErrors:[],readyQueue:[],responses:[],imports:[],released:[],exports:[],files:new Map(),commands:[],events:[],requests:[],held:[],hold:false,completed:false,imageReads:[],acquired:[],resourceReleases:[],withImage:false,failImage:false};
const transport=async(input,init)=>{f.requests.push({path:String(input),signal:init.signal});const result=Response.json({messages:[{id:'older',role:'assistant',parts:[{type:'text',text:'Complete older reply'+(f.withImage?'\\n\\n![Material](workspace://files/material.png)':'')}],metadata:{},created_at:'2026-10-28T00:00:00Z'}]});f.responses.push(result);return f.hold?new Promise(resolve=>f.held.push((response=result)=>resolve(response))):result;};
const resources={async acquire(input){f.acquired.push(input);if(f.failImage)throw new Error('missing');return {id:'workspace-image',name:'material.png',type:'image/png',uri:'file:///material.png',size:12};},release(file){f.resourceReleases.push(file.id);},async text(){return '';},async copy(file){return file;},async export(){return {completed:false};}};
function App(){const ref=useRef(null),[thread,setThread]=useState('source-thread'),[draft,setDraft]=useState('Keep source draft');f.setThread=setThread;return <main><textarea aria-label="Source draft" value={draft} onChange={event=>setDraft(event.target.value)}/><button onClick={()=>ref.current.open()}>Open share</button><ChatShareSurface ref={ref} origin={location.origin} threadId={thread} title="Native share fixture" availability="enabled" transport={transport} resources={resources} snapshot={()=>({messages:[{id:'live',role:'user',parts:[{type:'text',text:'Latest live input'}]}],toolChoice:'manual',pendingConfirmation:{kind:'askuser',partKey:'ask',toolCallId:'ask',toolName:'AskUserQuestion',input:{question:'Original pending question',options:['First','Second']}}})}/></main>;}
function OtherOwner({active}){
 useBlockDiagnosticsOverlay(active);
 return null;
}
function Gate(){
 const [blocks,setBlocks]=useState(0),[active,setActive]=useState(false),[mounted,setMounted]=useState(true);
 f.setOtherActive=setActive;
 f.setShareMounted=setMounted;
 React.useLayoutEffect(()=>{f.blocks.push(blocks);},[blocks]);
 return <DiagnosticsOverlayBlocks.Provider value={setBlocks}>
  <OtherOwner active={active}/>
  {mounted?<App/>:null}
 </DiagnosticsOverlayBlocks.Provider>;
}
createRoot(document.querySelector('#root')).render(<Gate/>);
`;
let server:Awaited<ReturnType<typeof createServer>>,base:string;
const diagnostics=new WeakMap<Page,string[]>();
test.beforeAll(async()=>{
 server=await createServer({root:fileURLToPath(new URL('../',import.meta.url)),configFile:false, cacheDir: fileURLToPath(new URL('../test-results/external-sharing/cache/native-share', import.meta.url)),logLevel:'silent',server:{host:'127.0.0.1',port:0},optimizeDeps:{noDiscovery:true,include:['react','react-dom','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime','react-native-web','react-markdown','remark-gfm','ai','zod','i18next','react-i18next','html-to-image']},plugins:[{
  name:'native-share-integration',enforce:'pre',resolveId(id){if(id==='react-native')return '\0share-native';if(id==='react-native-webview')return '\0share-webview';if(id==='/share-harness.tsx')return '\0share-harness';},
  async load(id){const source=id==='\0share-native'?native:id==='\0share-webview'?webview:id==='\0share-harness'?entry:null;return source?(await transformWithEsbuild(source,'share-harness.tsx',{loader:'tsx',jsx:'automatic'})).code:null;},
  configureServer(vite){vite.middlewares.use(async(req,res,next)=>{
   if(!['/share-harness','/native/chat-export'].includes(req.url??''))return next();const leaf=req.url==='/native/chat-export';
   const bridge=leaf?`<script>window.ReactNativeWebView={postMessage(raw){parent.postMessage({shareFixture:true,kind:'event',raw},location.origin)}};window.addEventListener('message',event=>{if(typeof event.data==='string')parent.postMessage({shareFixture:true,kind:'command',raw:event.data},location.origin)});</script>`:'';
   const script=leaf?`import React from 'react';import {createRoot} from 'react-dom/client';import Component from '/app/_dream/components/chat/ChatImageDocument.tsx';import '/app/_dream/index.css';createRoot(document.querySelector('#root')).render(React.createElement(Component));`:`import '/share-harness.tsx';`;
   res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml(req.url!,`<html><head><link rel="icon" href="data:,"></head><body>${bridge}<div id="root"></div><script type="module">${script}</script></body></html>`));
  });},
 }]});await server.listen();base=server.resolvedUrls!.local[0];
});
test.afterAll(async()=>{await server?.close();});
async function failNextCaptureLoad(page:Page){
 await page.route(base+'native/chat-export',route=>route.fulfill({
  status:503,contentType:'text/html',body:'<html><body data-http-error="503">Unavailable</body></html>',
 }),{times:1});
}
test.beforeEach(async({page,delayCaptureReady,failPreload})=>{
 const errors:string[]=[];diagnostics.set(page,errors);page.on('pageerror',error=>errors.push(error.message));
 await page.route('**/*',route=>{const url=new URL(route.request().url());if(url.origin!==new URL(base).origin||url.pathname.startsWith('/api/')||url.pathname.startsWith('/auth/')){errors.push('Unexpected request '+url.pathname);return route.abort();}return route.continue();});
 if(delayCaptureReady)await page.addInitScript(()=>{(window as any).__delayCaptureReady=true;});
 if(failPreload)await failNextCaptureLoad(page);
 await page.goto(base+'share-harness');await expect(page.getByRole('button',{name:'Open share',exact:true})).toBeVisible();
});
test.afterEach(async({page},info)=>{await info.attach('share-platform-diagnostics',{body:JSON.stringify(await facts(page)),contentType:'application/json'});expect(diagnostics.get(page)).toEqual([]);});
async function facts(page:Page){return page.evaluate(()=>{const f=(window as any).__shareFixture;return {blocks:f.blocks,reloads:f.reloads,httpErrors:f.httpErrors,queuedReady:f.readyQueue.length,consumed:f.responses.filter((response:Response)=>response.bodyUsed).length,imports:f.imports,released:f.released,exports:f.exports,commands:f.commands,events:f.events.map(({base64,images,...value}:any)=>({...value,images:images?.map(({base64,...image}:any)=>image)})),requests:f.requests.map(({signal,...value}:any)=>({...value,aborted:signal?.aborted})),acquired:f.acquired,resourceReleases:f.resourceReleases,imageReads:f.imageReads,files:f.files.size};});}
async function expectBlocks(page:Page,...history:number[]){
 await expect.poll(()=>page.evaluate(()=>(window as any).__shareFixture.blocks)).toEqual(history);
}
const open=async(page:Page)=>{await page.getByRole('button',{name:'Open share',exact:true}).click();await page.getByRole('button',{name:'Export as image',exact:true}).click();};
const download=(page:Page)=>page.getByRole('button',{name:'Download image',exact:true});
test('actual DOM capture receives complete original snapshot and system cancellation preserves retryable preview',async({page})=>{
 await open(page);await expect(download(page)).toBeEnabled({timeout:60000});let data=await facts(page);const render=data.commands.find((event:any)=>event.type==='render');
 expect(render.options.messages.map((message:any)=>message.blocks[0].text)).toEqual(['Complete older reply','Latest live input']);expect(render.options.pendingConfirmation.questions[0].question).toBe('Original pending question');expect(data.requests[0].path).toMatch(/\/source-thread\/messages$/);expect(data.imports.every((file:any)=>file.png&&file.size>0)).toBe(true);
 await download(page).click();await expect.poll(async()=>(await facts(page)).exports.length).toBe(1);await expect(download(page)).toBeEnabled();await expect(page.getByText('Native share fixture',{exact:true})).toBeVisible();
 await expectBlocks(page,0,1);
 await page.evaluate(()=>(window as any).__shareFixture.completed=true);await download(page).click();await expect.poll(async()=>(await facts(page)).exports.length).toBe(2);await expect(download(page)).toHaveCount(0);await expect.poll(async()=>(await facts(page)).files).toBe(0);await expect(page.getByLabel('Source draft',{exact:true})).toHaveValue('Keep source draft');
 await expectBlocks(page,0,1,0);
});
test('closing during the original full-history read retains one job and completion reopens its preview',async({page})=>{
 await page.evaluate(()=>(window as any).__shareFixture.hold=true);await open(page);await expect.poll(async()=>(await facts(page)).requests.length).toBe(1);await page.getByRole('button',{name:'Close',exact:true}).click();
 await page.evaluate(()=>{const f=(window as any).__shareFixture;f.hold=false;f.held.shift()();});await expect(download(page)).toBeEnabled({timeout:60000});expect((await facts(page)).requests).toHaveLength(1);await expect(page.getByLabel('Source draft',{exact:true})).toHaveValue('Keep source draft');
});
test('a Thread change cancels pending history and prevents a late old snapshot from rendering or exporting',async({page})=>{
 await page.evaluate(()=>(window as any).__shareFixture.hold=true);await open(page);await expect.poll(async()=>(await facts(page)).requests.length).toBe(1);await page.evaluate(()=>(window as any).__shareFixture.setThread('different-thread'));await expect(page.getByRole('button',{name:'Close',exact:true})).toHaveCount(0);
 await page.evaluate(()=>{const f=(window as any).__shareFixture;f.hold=false;f.held.shift()();});await expect.poll(async()=>(await facts(page)).requests[0].aborted).toBe(true);expect((await facts(page)).imports).toHaveLength(0);expect((await facts(page)).exports).toHaveLength(0);
 await expectBlocks(page,0,1,0);
});
test('Workspace image bytes use the frozen Thread native owner and release the private lease',async({page})=>{
 await page.evaluate(()=>(window as any).__shareFixture.withImage=true);await open(page);await expect(download(page)).toBeEnabled({timeout:60000});const data=await facts(page);expect(data.acquired).toEqual([{threadId:'source-thread',path:'files/material.png'}]);expect(data.imageReads).toEqual(['workspace-image']);expect(data.resourceReleases).toEqual(['workspace-image']);
});

// Hold only the handoff of a real ChatImageDocument event. Do not manufacture a document ID or preview.
async function deliverReady(page:Page){
 await expect.poll(async()=>(await facts(page)).queuedReady).toBe(1);
 await page.evaluate(()=>(window as any).__shareFixture.readyQueue.shift()());
}
// A replacement document can signal ready independently of a reload requested by the native owner.
async function replaceCaptureDocument(page:Page){
 const url=base+'native/chat-export';
 const frame=page.frame({url});
 if(!frame)throw new Error('Capture document is missing');
 await frame.goto(url,{waitUntil:'domcontentloaded'});
 await deliverReady(page);
}
async function releaseHistory(page:Page){
 await page.evaluate(()=>(window as any).__shareFixture.held.shift()());
 await expect.poll(async()=>(await facts(page)).consumed).toBe(1);
}
const failure=(page:Page)=>page.getByText('Export failed. Please try again.',{exact:true});
const closeCard=(page:Page)=>page.getByRole('button',{name:'Close',exact:true});
const exportImage=(page:Page)=>page.getByRole('button',{name:'Export as image',exact:true});
async function expectOneCapture(page:Page){
 await expect(download(page)).toBeEnabled({timeout:60000});
 await expect(failure(page)).toHaveCount(0);
 const data=await facts(page);
 const ready=data.events.filter((event:any)=>event.type==='ready');
 const renders=data.commands.filter((event:any)=>event.type==='render');
 expect(renders).toHaveLength(1);
 expect(renders[0].documentId).toBe(ready.at(-1).documentId);
 expect(data.events.filter((event:any)=>event.type==='preview'&&!event.partial)).toEqual([
  expect.objectContaining({documentId:renders[0].documentId,requestId:renders[0].requestId}),
 ]);
 expect(data.imports.length).toBeGreaterThan(0);
 expect(data.imports.every((file:any)=>file.png&&file.size>0)).toBe(true);
 expect(data.exports).toHaveLength(0);
 await expect(page.getByLabel('Source draft',{exact:true})).toHaveValue('Keep source draft');
 return data;
}
async function completeExport(page:Page){
 await page.evaluate(()=>{(window as any).__shareFixture.completed=true;});
 await download(page).click();
 await expect.poll(async()=>(await facts(page)).exports.length).toBe(1);
 await expect(download(page)).toHaveCount(0);
 await expect.poll(async()=>(await facts(page)).files).toBe(0);
 await expect(page.getByLabel('Source draft',{exact:true})).toHaveValue('Keep source draft');
}

test.describe('share diagnostics overlay ownership',()=>{
 const choices=(page:Page)=>page.getByRole('button',{name:'Open share',exact:true}).click();
 const otherOwner=(page:Page,active:boolean)=>page.evaluate(value=>(window as any).__shareFixture.setOtherActive(value),active);
 for(const first of ['share','diagnostics'] as const){
  test('independent owners release '+first+' first without exposing the floating entry',async({page})=>{
   await choices(page);
   await expect(exportImage(page)).toBeVisible();
   await expectBlocks(page,0,1);
   await otherOwner(page,true);
   await expectBlocks(page,0,1,2);
   if(first==='share')await closeCard(page).click();
   else await otherOwner(page,false);
   await expectBlocks(page,0,1,2,1);
   if(first==='share')await otherOwner(page,false);
   else await closeCard(page).click();
   await expectBlocks(page,0,1,2,1,0);
   await expect(closeCard(page)).toHaveCount(0);
   expect((await facts(page)).requests).toHaveLength(0);
   await expect(page.getByLabel('Source draft',{exact:true})).toHaveValue('Keep source draft');
  });
 }

 test('unmounting a pending share releases only its own block and cancels the old read',async({page})=>{
  await otherOwner(page,true);
  await expectBlocks(page,0,1);
  await page.evaluate(()=>{(window as any).__shareFixture.hold=true;});
  await open(page);
  await expectBlocks(page,0,1,2);
  await page.evaluate(()=>(window as any).__shareFixture.setShareMounted(false));
  await expectBlocks(page,0,1,2,1);
  await expect.poll(async()=>(await facts(page)).requests[0].aborted).toBe(true);
  await page.evaluate(()=>(window as any).__shareFixture.held.shift()());
  await otherOwner(page,false);
  await expectBlocks(page,0,1,2,1,0);
  expect((await facts(page)).imports).toHaveLength(0);
 });

 for(const cause of ['history failure','document termination'] as const){
  test('hidden '+cause+' reopens the failure card with no transient release',async({page})=>{
   await page.evaluate(()=>{(window as any).__shareFixture.hold=true;});
   await open(page);
   await closeCard(page).click();
   await expect(closeCard(page)).toHaveCount(0);
   await expectBlocks(page,0,1);
   if(cause==='history failure'){
    await page.evaluate(()=>(window as any).__shareFixture.held.shift()(Response.json({},{status:503})));
   }else{
    await page.evaluate(()=>(window as any).__shareFixture.view.onContentProcessDidTerminate());
    await expect.poll(async()=>(await facts(page)).requests[0].aborted).toBe(true);
    await page.evaluate(()=>(window as any).__shareFixture.held.shift()());
   }
   await expect(failure(page)).toBeVisible();
   await expect(exportImage(page)).toBeEnabled();
   await expectBlocks(page,0,1);
   await closeCard(page).click();
   await expectBlocks(page,0,1,0);
   const data=await facts(page);
   expect(data.requests).toHaveLength(1);
   expect(data.imports).toHaveLength(0);
   expect(data.exports).toHaveLength(0);
   await expect(page.getByLabel('Source draft',{exact:true})).toHaveValue('Keep source draft');
  });
 }

 test('manual reopen, preview back and a hidden download hold the entry until delivery ends',async({page})=>{
  await page.evaluate(()=>{(window as any).__shareFixture.hold=true;});
  await open(page);
  await closeCard(page).click();
  await expect(closeCard(page)).toHaveCount(0);
  await choices(page);
  await expect(page.getByText('Preparing preview…',{exact:true})).toBeVisible();
  await releaseHistory(page);
  const data=await expectOneCapture(page);
  expect(data.requests).toHaveLength(1);
  await page.getByRole('button',{name:'Back',exact:true}).click();
  await expect(exportImage(page)).toBeEnabled();
  await expectBlocks(page,0,1);
  await page.evaluate(()=>{
   const f=(window as any).__shareFixture;
   f.hold=false;
   f.holdExport=true;
   f.completed=true;
  });
  await exportImage(page).click();
  await expect(download(page)).toBeEnabled({timeout:60000});
  await download(page).click();
  await expect.poll(async()=>(await facts(page)).exports.length).toBe(1);
  await closeCard(page).click();
  await expect(closeCard(page)).toHaveCount(0);
  await expectBlocks(page,0,1);
  await page.evaluate(()=>(window as any).__shareFixture.finishExport());
  await expectBlocks(page,0,1,0);
  await expect.poll(async()=>(await facts(page)).files).toBe(0);
  const finished=await facts(page);
  expect(finished.requests).toHaveLength(2);
  expect(finished.exports).toHaveLength(1);
  await expect(page.getByLabel('Source draft',{exact:true})).toHaveValue('Keep source draft');
 });
});

test.describe('native image export with controlled capture readiness',()=>{
 test.use({delayCaptureReady:true});
 for(const first of ['document','history'] as const){
  test('immediate export survives closing with '+first+' first and no reload',async({page})=>{
   await page.evaluate(()=>{(window as any).__shareFixture.hold=true;});
   await open(page);
   await expect(page.getByText('Preparing preview…',{exact:true})).toBeVisible();
   const started=await facts(page);
   expect(started.blocks).toEqual([0,1]);
   expect(started.reloads).toBe(0);
   expect(started.requests).toHaveLength(1);
   expect(started.events).toHaveLength(0);
   await closeCard(page).click();
   await expect(closeCard(page)).toHaveCount(0);
   if(first==='document')await deliverReady(page);
   else await releaseHistory(page);
   const waiting=await facts(page);
   expect(waiting.blocks).toEqual([0,1]);
   expect(waiting.consumed).toBe(first==='history'?1:0);
   expect(waiting.events.map((event:any)=>event.type)).toEqual(first==='document'?['ready']:[]);
   expect(waiting.commands).toHaveLength(0);
   expect(waiting.requests[0].aborted).toBe(false);
   await expect(closeCard(page)).toHaveCount(0);
   if(first==='document')await releaseHistory(page);
   else await deliverReady(page);
   const data=await expectOneCapture(page);
   expect(data.blocks).toEqual([0,1]);
   expect(data.requests).toEqual([{path:expect.stringMatching(/\/source-thread\/messages$/),aborted:false}]);
   expect(data.reloads).toBe(0);
   expect(data.events.filter((item:any)=>item.type==='ready')).toHaveLength(1);
   await completeExport(page);
   await expectBlocks(page,0,1,0);
  });
 }

 test('content process interruption and a failed reload retain explicit export recovery',async({page})=>{
  await page.evaluate(()=>{(window as any).__shareFixture.hold=true;});
  await open(page);
  await deliverReady(page);
  await page.evaluate(()=>(window as any).__shareFixture.view.onContentProcessDidTerminate());
  await expect(failure(page)).toBeVisible();
  await expect(exportImage(page)).toBeEnabled();
  const stopped=await facts(page);
  expect(stopped.reloads).toBe(0);
  expect(stopped.requests.map((request:any)=>request.aborted)).toEqual([true]);
  await failNextCaptureLoad(page);
  await exportImage(page).click();
  await expect.poll(async()=>(await facts(page)).httpErrors).toEqual([503]);
  await expect(failure(page)).toBeVisible();
  await expect(exportImage(page)).toBeEnabled();
  const interrupted=await facts(page);
  expect(interrupted.reloads).toBe(1);
  expect(interrupted.requests.map((request:any)=>request.aborted)).toEqual([true,true]);
  expect(interrupted.imports).toHaveLength(0);
  expect(interrupted.exports).toHaveLength(0);

  await page.evaluate(()=>{(window as any).__shareFixture.hold=false;});
  await exportImage(page).click();
  await deliverReady(page);
  await page.evaluate(()=>(window as any).__shareFixture.held.splice(0).forEach((release:()=>void)=>release()));
  const recovered=await expectOneCapture(page);
  expect(recovered.reloads).toBe(2);
  expect(recovered.requests.map((request:any)=>request.aborted)).toEqual([true,true,false]);
  const documents=recovered.events.filter((event:any)=>event.type==='ready').map((event:any)=>event.documentId);
  expect(documents).toHaveLength(2);
  expect(documents[1]).not.toBe(documents[0]);
  await completeExport(page);
 });

 test('a new document after render aborts the old job and never replays it or accepts its late PNG',async({page})=>{
  await page.evaluate(()=>{(window as any).__shareFixture.deferredFinal=[];});
  await open(page);
  await deliverReady(page);
  await expect.poll(()=>page.evaluate(()=>(window as any).__shareFixture.deferredFinal.length),{timeout:60000}).toBe(1);
  const first=await facts(page);
  const firstRenders=first.commands.filter((item:any)=>item.type==='render');
  expect(firstRenders).toHaveLength(1);
  await replaceCaptureDocument(page);
  await expect(failure(page)).toBeVisible();
  await expect(exportImage(page)).toBeEnabled();
  await page.evaluate(()=>{
   const f=(window as any).__shareFixture;
   const deliver=f.deferredFinal.shift();
   delete f.deferredFinal;
   deliver();
  });
  await expect(download(page)).toHaveCount(0);
  await expect.poll(async()=>(await facts(page)).files).toBe(0);
  const stopped=await facts(page);
  const documents=stopped.events.filter((item:any)=>item.type==='ready').map((item:any)=>item.documentId);
  expect(documents).toHaveLength(2);
  expect(documents[0]).toBe(firstRenders[0].documentId);
  expect(documents[1]).not.toBe(documents[0]);
  expect(stopped.events.at(-1)).toMatchObject({type:'preview',partial:false,documentId:documents[0],requestId:firstRenders[0].requestId});
  expect(stopped.requests.map((request:any)=>request.aborted)).toEqual([true]);
  expect(stopped.commands.filter((item:any)=>item.type==='render')).toEqual(firstRenders);
  expect(stopped.exports).toHaveLength(0);
  await exportImage(page).click();
  await expect(download(page)).toBeEnabled({timeout:60000});
  await expect(failure(page)).toHaveCount(0);
  const recovered=await facts(page);
  expect(recovered.reloads).toBe(0);
  expect(recovered.requests.map((request:any)=>request.aborted)).toEqual([true,false]);
  const renders=recovered.commands.filter((item:any)=>item.type==='render');
  expect(renders).toHaveLength(2);
  expect(renders[1].documentId).toBe(documents[1]);
  expect(renders[1].requestId).not.toBe(firstRenders[0].requestId);
  await completeExport(page);
 });

 test.describe('failed capture preloading',()=>{
  test.use({failPreload:true});
  test('an idle replacement ready restores preloading without reloading again on export',async({page})=>{
   await expect.poll(async()=>(await facts(page)).httpErrors).toEqual([503]);
   await replaceCaptureDocument(page);
   const idle=await facts(page);
   expect(idle.requests).toHaveLength(0);
   expect(idle.commands).toHaveLength(0);
   expect(idle.reloads).toBe(0);
   await expect(closeCard(page)).toHaveCount(0);
   await open(page);
   const recovered=await expectOneCapture(page);
   expect(recovered.reloads).toBe(0);
   expect(recovered.requests).toEqual([{path:expect.stringMatching(/\/source-thread\/messages$/),aborted:false}]);
   await completeExport(page);
  });
  test('idle document failure stays silent across close and Thread change until explicit export',async({page})=>{
   await expect.poll(async()=>(await facts(page)).httpErrors).toEqual([503]);
   await expect(closeCard(page)).toHaveCount(0);
   await page.getByRole('button',{name:'Open share',exact:true}).click();
   await expect(failure(page)).toHaveCount(0);
   await closeCard(page).click();
   await expect(closeCard(page)).toHaveCount(0);
   await page.evaluate(()=>(window as any).__shareFixture.setThread('different-thread'));
   const idle=await facts(page);
   expect(idle.requests).toHaveLength(0);
   expect(idle.reloads).toBe(0);
   expect(idle.commands).toHaveLength(0);
   await open(page);
   await deliverReady(page);
   const recovered=await expectOneCapture(page);
   expect(recovered.reloads).toBe(1);
   expect(recovered.requests).toEqual([{path:expect.stringMatching(/\/different-thread\/messages$/),aborted:false}]);
   await completeExport(page);
  });
 });
});
