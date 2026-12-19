// [Sync] 2026-12-19: verify the grip accepts touch before measuring its center after native reader reflow.
// [Sync] 2026-12-19: deliver a validated task snapshot after dashboard unmount with its native owner still alive.
// [Sync] 2026-12-19: check same-time report return and standalone content dismissal before any analysis submission.
// [Sync] 2026-12-18: cover short-screen trait reading, scaled controls, resize and return without new tasks.
// [Sync] 2026-12-18: check the compact dated header and original source target alongside the shared detail handle.
// [Sync] 2026-11-01: verify native detail PanResponder snapping/cancel, independent scroll and task preservation.
// [Sync] 2026-11-02: cover account-timezone aggregates, late preference reads and preserved task observation; execution pending after validation pause.
// [Sync] 2026-11-02: cover completed-task metadata failure and recovery through the existing save retry; execution remains pending.
// [Sync] 2026-11-02: map the reported duplicated unknown-submission error to one alert, explicit recovery and committed-task reads without a second creation.
// [Sync] 2026-11-03: use the same source-module route bypass for controlled error fixtures and dashboard journeys; keep alert assertions intact.
// [Input] Production Native Reflections page/API/storage adapter and original shared public DTO fixtures.
// [Output] Provider-free UI/SSE/idempotency/config/source/history/recovery and lifecycle evidence.
// [Pos] Explicit RNW/platform fixture; normal accounts, backend, database, CLI and models remain outside this lane.
// Impact: synthetic Reflections task/report only; Chat draft unchanged. Project/Episode/canonical artifacts,
// Run-private publication and after-turn Hook are out of scope. HTTP fixtures reuse the original Web harness.
import {expect,test,type Page} from '@playwright/test';
import {createServer,transformWithEsbuild} from 'vite';
import {fileURLToPath} from 'node:url';
import {installReflectionFixtures,TASK_ID,AGENT_ID,CONNECTOR_ID,SNAPSHOT_VERSION,contentSummary,makeTask,resultFor} from './fixtures/reflectionsHarness';
const root=fileURLToPath(new URL('../',import.meta.url));
const entry=String.raw`
import React,{useState} from 'react';import {createRoot} from 'react-dom/client';
import Analysis,{ReflectionTaskError} from '/app/_dream/components/AnalysisView.native.tsx';
import {createNativeReflections} from '/src/platform/reflections.native.ts';
import {loadBrowserSession} from '/app/_dream/lib/browserSession.ts';import i18n from '/app/_dream/i18n.ts';
import {STORAGE_KEYS} from '/app/_dream/constants/storageKeys.ts';
import '/app/_dream/styles/tokens.css';import '/app/_dream/index.css';
const query=new URLSearchParams(location.search);await i18n.changeLanguage(query.get('lang')||'en');
await loadBrowserSession(async()=>Response.json({user:{id:query.get('owner')||'7',email:'reflection@example.invalid',display_name:null,avatar_url:null,role:'user',created_at:null},csrf_token:'s'.repeat(43)}));
window.__settingsFixture={uuidCalls:[]};const f=window.__nativeReflections={backs:0,timelines:0,expired:0,consumed:0,calls:[],disposed:false};
function Harness(){const [shown,setShown]=useState(true),[mounted,setMounted]=useState(true),[draft,setDraft]=useState('Existing unsent Chat draft'),[timezone,setTimezone]=useState(query.get('timezone')||'UTC');const [resource]=useState(()=>{
   const owner=createNativeReflections(query.get('owner')||'7',()=>f.expired++);
   if(query.has('pendingValidation')){
     const readTask=owner.api.getReflectionTask;
     owner.api.getReflectionTask=async(id,signal)=>{
       const task=await readTask(id,signal);
       f.validationSignal=signal;
       await new Promise(resolve=>{f.deliverTask=resolve;});
       f.deliveredStatus=task.status;
       return task;
     };
   }
   return owner;
 });
 if(query.has('seed')&&!sessionStorage.getItem('native-reflection-seeded')){const saved=localStorage.getItem(STORAGE_KEYS.REFLECTIONS_ACTIVE_TASK);if(saved)resource.storage.setItem(STORAGE_KEYS.REFLECTIONS_ACTIVE_TASK,saved);sessionStorage.setItem('native-reflection-seeded','true');}
 f.readNative=key=>resource.storage.getItem(key);f.writeNative=(key,value)=>resource.storage.setItem(key,value);f.dispose=()=>{resource.dispose();f.disposed=true;};
 if(query.has('errorFixture'))return <ReflectionTaskError errors={JSON.parse(query.get('errorFixture'))}/>;
 return <div style={{height:'100dvh',display:'flex',flexDirection:'column'}}><textarea aria-label="Existing Chat draft" value={draft} onChange={event=>setDraft(event.target.value)}/>
 <div><button onClick={()=>setShown(value=>!value)}>{shown?'Hide Reflections':'Show Reflections'}</button><button onClick={()=>{if(!query.has('pendingValidation'))f.dispose();setMounted(false);}}>Unmount Reflections</button>{query.has('changeTimezone')?<button onClick={()=>setTimezone('Asia/Shanghai')}>Use account timezone</button>:null}</div>
 <div style={{flex:1,minHeight:0,display:shown?'flex':'none',flexDirection:'column'}}>{mounted?<Analysis timezone={timezone} authenticated active={shown} api={resource.api} storage={resource.storage} initialSection={query.get('section')} onSectionConsumed={()=>f.consumed++} onBack={()=>{f.backs++;setShown(false);}} onTimeline={()=>f.timelines++}/>:null}</div></div>;}
createRoot(document.querySelector('#root')).render(<Harness/>);
`;
let server:Awaited<ReturnType<typeof createServer>>,base:string;
type HttpCall={path:string;method:string;body:any;headers:Record<string,string>};
const observed=new WeakMap<Page,HttpCall[]>();
test.beforeEach(async({page})=>{const calls:HttpCall[]=[];observed.set(page,calls);page.on('request',request=>{const url=new URL(request.url());if(!url.pathname.startsWith('/api/'))return;let body:unknown=null;try{body=request.postDataJSON();}catch{/* GET and empty-body requests keep null. */}calls.push({path:url.pathname+url.search,method:request.method(),body,headers:request.headers()});});});
test.beforeAll(async()=>{
 server=await createServer({root,configFile:false,logLevel:'silent',cacheDir:'/tmp/ink-native-reflections-20261029/vite',optimizeDeps:{noDiscovery:true,include:['react','react-dom','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime','react-native-web','react-native-svg','react-native-svg/lib/module/elements.web.js','i18next','react-i18next','zod']},resolve:{alias:[{find:/^react-native$/,replacement:root+'e2e/native/reflections-platform-web-boundary.ts'},{find:/^react-native-svg$/,replacement:root+'e2e/native/svg-web-boundary.tsx'}]},server:{host:'127.0.0.1',port:0,strictPort:true},plugins:[{name:'native-reflections-fixture',enforce:'pre',resolveId(id){if(id==='/reflections-entry.tsx')return '\0reflections-entry';},async load(id){return id==='\0reflections-entry'?(await transformWithEsbuild(entry,'reflections-entry.tsx',{loader:'tsx',jsx:'automatic',target:'esnext'})).code:null;},configureServer(vite){vite.middlewares.use(async(req,res,next)=>{if(req.url?.split('?')[0]!=='/native-reflections')return next();res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml('/native-reflections','<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"></head><body style="margin:0"><div id="root"></div><script type="module" src="/reflections-entry.tsx"></script></body></html>'));});}}]});await server.listen();const address=server.httpServer?.address();if(!address||typeof address==='string')throw Error('REFLECTIONS_FIXTURE_LISTENER');base='http://127.0.0.1:'+address.port+'/native-reflections';
});
test.afterAll(async()=>{await server?.close();});
async function navigate(page:Page,query=''){await page.route('**/app/_dream/**',route=>route.continue());await page.setViewportSize({width:390,height:844});await page.goto(base+query);}
async function open(page:Page,query=''){await navigate(page,query);await expect(page.getByRole('heading',{name:'Reflections',exact:true})).toBeVisible();}
async function configFixture(page:Page){
 const writes:{method:string;body:unknown}[]=[];
 const defaults={'WORKFLOW.md':'Original fixture workflow','MEMORY_QUERY_PROMPT.md':'Original query','MEMORY_Distiller_PROMPT.md':'Original distill','MEMORY_ANSWER_PROMPT.md':'Original answer','DEFAULT_UPDATE_MEMORY_PROMPT.md':'Original update'};
 let files={...defaults},custom=false;
 await page.route('**/api/reflections/config/*',async route=>{
  const req=route.request(),section=new URL(req.url()).pathname.split('/').at(-1);
  if(req.method()==='PUT'){const body=req.postDataJSON();writes.push({method:'PUT',body});files={...files,...body.prompt_files};custom=true;await route.fulfill({json:{saved:true,section,updatedFiles:Object.keys(body.prompt_files)}});}
  else if(req.method()==='DELETE'){writes.push({method:'DELETE',body:null});files={...defaults};custom=false;await route.fulfill({json:{reset:true,section}});}
  else await route.fulfill({json:{section,display_name:'Recurring Themes',display_name_zh:'重复主题',usedCustomConfig:custom,prompt_files:files}});
 });return writes;
}
const stateCalls=async(page:Page)=>observed.get(page)??[];

for(const scenario of [
 {name:'one failure across all sections',errors:{echoes:'Submission recovery failed.',traits:'Submission recovery failed.',patterns:'Submission recovery failed.'},message:'Submission recovery failed.'},
 {name:'different section failures',errors:{echoes:'Submission recovery failed.',traits:'Agent unavailable.',patterns:'Submission recovery failed.'},message:'Submission recovery failed. | Agent unavailable.'},
])test(`native task error retains ${scenario.name} in one alert`,async({page})=>{
 const f=await installReflectionFixtures(page);
 await navigate(page,'?errorFixture='+encodeURIComponent(JSON.stringify(scenario.errors)));
 await expect(page.getByRole('alert')).toHaveText(scenario.message);await expect(page.getByRole('alert')).toHaveCount(1);
 expect(f.createRequests).toEqual([]);expect(f.startRequests).toEqual([]);expect(f.errors).toEqual([]);
});

test.describe('native account timezone refresh',()=>{
test.use({timezoneId:'UTC'});
test('native aggregates use the account timezone when the device timezone differs',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-10-13T03:30:00Z'));
 const f=await installReflectionFixtures(page,{seedReport:true});
 await page.route('**/api/sessions/aggregate*',route=>route.fulfill({json:{stats:{total_days:1,total_entries:1,total_words:42},sessions:[{id:'account-date-entry',name:'A diary entry',created_at:'2026-10-12T23:30:00Z',updated_at:'2026-10-12T23:30:00Z',has_text:true,word_count:42}],timezone:'Asia/Shanghai'}}));
 await open(page,'?timezone=Asia%2FShanghai');
 await expect(page.getByRole('button',{name:/Open analysis created/}).first()).toBeVisible();
 await expect.poll(async()=>(await stateCalls(page)).filter(call=>call.path.startsWith('/api/sessions/aggregate')).map(call=>new URL(call.path,'http://fixture.invalid').searchParams.get('timezone'))).toEqual(['Asia/Shanghai']);
 await page.getByRole('button',{name:'Generate New Analysis',exact:true}).click();
 await expect(page.getByRole('checkbox',{name:'A diary entry',exact:true})).toBeVisible();
 await expect(page.getByText('2026-10-13 · 42 words',{exact:true})).toBeVisible();
 expect(f.createRequests).toEqual([]);expect(f.startRequests).toEqual([]);expect(f.errors).toEqual([]);
});

test('native late timezone aggregate cannot replace current stats or same-day diary choices',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-10-13T03:30:00Z'));
 const f=await installReflectionFixtures(page,{seedReport:true});
 let releaseOld:()=>void=()=>{},oldRead=false;
 const held=new Promise<void>(resolve=>{releaseOld=resolve;});
 await page.route('**/api/sessions/aggregate*',async route=>{
  const old=new URL(route.request().url()).searchParams.get('timezone')==='UTC';
  if(old){oldRead=true;await held;}
  await route.fulfill({json:{stats:{total_days:old?169:229,total_entries:1,total_words:42},sessions:[{id:old?'old-timezone-entry':'account-timezone-entry',name:old?'Old timezone diary':'Account timezone diary',created_at:'2026-10-12T03:00:00Z',updated_at:'2026-10-12T03:00:00Z',has_text:true,word_count:42}],timezone:old?'UTC':'Asia/Shanghai'}});
 });
 try{
  await open(page,'?changeTimezone=1');await expect.poll(()=>oldRead).toBe(true);
  await expect(page.getByRole('button',{name:/Open analysis created/}).first()).toBeVisible();
  const historyReads=f.historyRequests.length;
  await page.getByRole('button',{name:'Use account timezone',exact:true}).click();
  await expect(page.getByText('229',{exact:true})).toBeVisible();
  const oldResponse=page.waitForResponse(response=>new URL(response.url()).pathname==='/api/sessions/aggregate'&&new URL(response.url()).searchParams.get('timezone')==='UTC');
  releaseOld();await (await oldResponse).finished();
  expect(f.historyRequests).toHaveLength(historyReads);
  await page.getByRole('button',{name:'Generate New Analysis',exact:true}).click();
  await expect(page.getByRole('checkbox',{name:'Account timezone diary',exact:true})).toBeVisible();
  await expect(page.getByRole('checkbox',{name:'Old timezone diary',exact:true})).toHaveCount(0);
  await page.getByRole('button',{name:'Re-analyze selected entries',exact:true}).click();
  await expect(page.getByRole('tab',{name:'Recurring Themes',exact:true})).toBeVisible();
  expect(f.createRequests).toHaveLength(1);expect(f.createRequests[0].session_ids).toEqual(['account-timezone-entry']);
  expect(f.errors).toEqual([]);
 }finally{releaseOld();}
});

test('native timezone refresh preserves the original running task and stream',async({page})=>{
 const f=await installReflectionFixtures(page,{holdSse:true});
 try{
  await open(page,'?changeTimezone=1');await expect.poll(()=>f.historyRequests.length).toBe(1);
  await page.getByRole('button',{name:'Generate New Analysis',exact:true}).click();
  await expect.poll(()=>f.eventRequests.length).toBe(1);await expect.poll(()=>f.startRequests.length).toBe(1);
  await page.getByRole('button',{name:'Use account timezone',exact:true}).click();
  await expect.poll(async()=>(await stateCalls(page)).filter(call=>call.path.startsWith('/api/sessions/aggregate')).length).toBe(2);
  expect(f.historyRequests).toHaveLength(1);expect(f.eventRequests).toEqual([TASK_ID]);expect(f.startRequests).toEqual([TASK_ID]);expect(f.createRequests).toHaveLength(1);
  f.releaseSse?.();await expect(page.getByRole('tab',{name:'Recurring Themes',exact:true})).toBeVisible();
  expect(f.createRequests).toHaveLength(1);expect(f.eventRequests).toEqual([TASK_ID]);expect(f.errors).toEqual([]);
 }finally{f.releaseSse?.();}
});
});

test('native reports preserve saved sources, section/result reading and the existing timeline callback',async({page})=>{
 const f=await installReflectionFixtures(page,{seedReport:true,includeNotion:true});f.reports[0].report_data.analysis_content=contentSummary(true,true);f.reports[0].report_data.echoes.push({...f.reports[0].report_data.echoes[0],id:'badf6bcd-0442-4119-a5b8-b635341e2661',title:'Second insight',description:'Second complete result.'});await open(page);await expect(page.getByRole('button',{name:/Open analysis created/}).first()).toBeVisible();await page.screenshot({path:'/tmp/ink-native-reflections-20261029/native-dashboard.png'});await page.getByRole('button',{name:/Open analysis created/}).first().click();await expect(page.getByText('Diary scope · 1 entries',{exact:true})).toBeVisible();await expect(page.getByText('Analysis Agent: Reflective analyst',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Notion · Pages read: 1',exact:true}).click();await expect(page.getByRole('link',{name:'Weekly notes',exact:true})).toBeInViewport({ratio:1});await page.getByRole('tab',{name:'Recurring Themes',exact:true}).click();await page.getByRole('button',{name:'Repeated concern',exact:true}).click();await expect(page.getByText('A stable provider-free reflection result.',{exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Previous result',exact:true})).toBeDisabled();await expect(page.getByRole('button',{name:'Next result',exact:true})).toBeEnabled();await page.getByRole('button',{name:'Next result',exact:true}).click();await expect(page.getByText('Second complete result.',{exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'/tmp/ink-native-reflections-20261029/native-report.png'});await expect(page.getByRole('button',{name:'Next result',exact:true})).toBeDisabled();await page.getByRole('button',{name:'Previous result',exact:true}).click();await expect(page.getByText('A stable provider-free reflection result.',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Past Reflections',exact:false}).first().click();await expect(page.getByRole('heading',{name:'Reflections',exact:true})).toBeVisible();await page.getByRole('button',{name:'Past Reflections',exact:false}).first().click();expect(await page.evaluate(()=>(window as any).__nativeReflections.timelines)).toBe(1);expect(f.createRequests).toEqual([]);expect(f.startRequests).toEqual([]);expect(f.errors).toEqual([]);
});
test('native generation uses original UUID/CSRF, SSE-before-start, report retry and the retained Chat draft',async({page})=>{
 const f=await installReflectionFixtures(page,{reportSaveFailureOnce:true});await open(page);await page.getByRole('button',{name:'Generate New Analysis',exact:true}).click();await expect(page.getByRole('button',{name:'Retry save',exact:true})).toBeVisible();expect(f.createRequests).toHaveLength(1);expect(f.startRequests).toEqual([TASK_ID]);expect(f.eventRequests).toEqual([TASK_ID]);expect(f.createRequests[0].request_key).toMatch(/^[0-9a-f-]{36}$/);expect(await page.evaluate(()=>(window as any).__settingsFixture.uuidCalls)).toHaveLength(1);await page.getByRole('button',{name:'Retry save',exact:true}).click();await expect(page.getByRole('button',{name:'Retry save',exact:true})).toHaveCount(0);expect(f.reportRequests).toEqual([TASK_ID,TASK_ID]);const calls=await stateCalls(page);expect(calls.findIndex(call=>call.path.endsWith('/events'))).toBeLessThan(calls.findIndex(call=>call.path.endsWith('/start')));expect(calls.find(call=>call.path==='/api/reflections/tasks')?.headers['x-ink-csrf']).toBe('s'.repeat(43));expect(calls.every(call=>!call.headers.authorization)).toBe(true);await expect(page.getByRole('textbox',{name:'Existing Chat draft',exact:true})).toHaveValue('Existing unsent Chat draft');expect(f.errors).toEqual([]);
});
test('native completed-task metadata failure offers save recovery without another analysis',async({page})=>{
 const f=await installReflectionFixtures(page,{includeNotion:true});
 const taskPath=`/api/reflections/tasks/${TASK_ID}`;
 let metadataReads=0;
 f.allowHttpError(503,taskPath);
 await page.route(`**${taskPath}`,async route=>{
  metadataReads++;
  // The first read delivers completed results; the next read supplies report time and sources.
  if(metadataReads===2){await route.fulfill({status:503,json:{detail:'ADMIN_UNAVAILABLE'}});return;}
  const task=makeTask(f);f.taskResponses.push(task);await route.fulfill({json:task});
 });
 await open(page);await page.getByRole('button',{name:'Generate New Analysis',exact:true}).click();
 await expect(page.getByRole('button',{name:'Retry save',exact:true})).toBeVisible();
 expect(metadataReads).toBe(2);expect(f.reportRequests).toEqual([]);
 expect(f.createRequests).toHaveLength(1);expect(f.startRequests).toEqual([TASK_ID]);
 await page.getByRole('button',{name:'Retry save',exact:true}).click();
 await expect(page.getByRole('button',{name:'Retry save',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:/Open analysis created/}).first().click();
 await page.getByRole('tab',{name:'Recurring Themes',exact:true}).click();
 await page.getByRole('button',{name:'Repeated concern',exact:true}).click();
 await expect(page.getByText('A stable provider-free reflection result.',{exact:true})).toBeVisible();
 expect(f.reportRequests).toEqual([TASK_ID]);expect(f.createRequests).toHaveLength(1);expect(f.startRequests).toEqual([TASK_ID]);
 await expect(page.getByRole('textbox',{name:'Existing Chat draft',exact:true})).toHaveValue('Existing unsent Chat draft');
 expect(f.errors).toEqual([]);
});
test('native unknown creation recovers the exact pending request through Settings after reload',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-10-14T03:30:00Z'));
 const f=await installReflectionFixtures(page,{creationUnknownOnce:true,seedReport:true});
 await open(page);await page.getByRole('button',{name:/Open analysis created/}).first().waitFor();
 await page.getByRole('button',{name:'Generate New Analysis',exact:true}).click();
 const message='The previous analysis submission has not been confirmed. Retry to recover it.';
 await expect(page.getByRole('alert')).toHaveText(message);await expect(page.getByText(message,{exact:true})).toHaveCount(1);
 await expect(page.getByRole('button',{name:'Recover previous analysis',exact:true})).toBeVisible();
 const first=f.createRequests[0];expect(f.createRequests).toHaveLength(1);expect(f.startRequests).toEqual([]);
 // A same-day report arriving before recovery must not open a new-input diary chooser.
 f.reports[0].analysis_created_at='2026-10-14T03:00:00Z';
 await page.reload();await expect(page.getByRole('heading',{name:'Reflections',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:/Open analysis created/}).first()).toBeVisible();
 expect(f.createRequests).toHaveLength(1);expect(f.startRequests).toEqual([]);
 await page.getByRole('button',{name:'Recover previous analysis',exact:true}).click();
 await expect(page.getByRole('tab',{name:'Recurring Themes',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Today already has a Reflections analysis.',exact:true})).toHaveCount(0);
 expect(f.createRequests).toHaveLength(2);expect(f.createRequests[1]).toEqual(first);expect(f.startRequests).toEqual([TASK_ID]);expect(f.errors).toEqual([]);
});
test('native committed submission survives a failed task read and recovers without another POST',async({page})=>{
 const f=await installReflectionFixtures(page,{creationUnknownOnce:true,committedTaskIdOnUnknown:true});f.taskStatus='CREATED';
 const taskPath=`/api/reflections/tasks/${TASK_ID}`;let taskReads=0;
 f.allowHttpError(503,taskPath);
 await page.route(`**${taskPath}`,async route=>{
  taskReads++;
  if(taskReads===1){await route.fulfill({status:503,json:{detail:'ADMIN_UNAVAILABLE'}});return;}
  const task=makeTask(f);f.taskResponses.push(task);await route.fulfill({json:task});
 });
 await open(page);await page.getByRole('button',{name:'Generate New Analysis',exact:true}).click();
 await expect(page.getByRole('button',{name:'Recover previous analysis',exact:true})).toBeVisible();
 expect(f.createRequests).toHaveLength(1);expect(taskReads).toBe(0);
 await page.getByRole('button',{name:'Recover previous analysis',exact:true}).click();
 await expect(page.getByRole('alert')).toHaveText('The previous analysis was created. Retry to read its status.');
 expect(taskReads).toBe(1);expect(f.createRequests).toHaveLength(1);expect(f.startRequests).toEqual([]);
 const pending=await page.evaluate(()=>(window as any).__nativeReflections.readNative('reflections-pending-submission'));
 expect(JSON.parse(pending).task_id).toBe(TASK_ID);
 await page.reload();await expect(page.getByRole('button',{name:'Recover previous analysis',exact:true})).toBeVisible();
 expect(taskReads).toBe(1);expect(f.createRequests).toHaveLength(1);
 await page.getByRole('button',{name:'Recover previous analysis',exact:true}).click();
 await expect(page.getByRole('tab',{name:'Recurring Themes',exact:true})).toBeVisible();
 expect(f.createRequests).toHaveLength(1);expect(f.startRequests).toEqual([TASK_ID]);expect(f.eventRequests).toEqual([TASK_ID]);
 expect(await page.evaluate(()=>(window as any).__nativeReflections.readNative('reflections-pending-submission'))).toBeNull();
 expect(f.errors).toEqual([]);
});
for(const status of ['RUNNING','COMPLETED'] as const)test(`native recovery reads the original ${status} task without starting or creating another task`,async({page})=>{
 const f=await installReflectionFixtures(page,{creationUnknownOnce:true,committedTaskIdOnUnknown:true});
 f.taskStatus=status;
 await open(page);await page.getByRole('button',{name:'Generate New Analysis',exact:true}).click();
 await expect(page.getByRole('button',{name:'Recover previous analysis',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Recover previous analysis',exact:true}).click();
 await expect(page.getByRole('tab',{name:'Recurring Themes',exact:true})).toBeVisible();
 expect(f.createRequests).toHaveLength(1);expect(f.startRequests).toEqual([]);expect(f.eventRequests).toEqual(status==='RUNNING'?[TASK_ID]:[]);expect(f.reportRequests).toEqual([TASK_ID]);expect(f.errors).toEqual([]);
});
test('native definite creation failure clears pending recovery and displays its error once',async({page})=>{
 const f=await installReflectionFixtures(page,{createError:'REFLECTION_AGENT_UNAVAILABLE'});
 await open(page);await page.getByRole('button',{name:'Generate New Analysis',exact:true}).click();
 await expect.poll(()=>f.createRequests.length).toBe(1);expect(f.startRequests).toEqual([]);
 const message='The selected analysis Agent is unavailable. Select it again.';
 await expect(page.getByRole('alert')).toHaveText(message);await expect(page.getByText(message,{exact:true})).toHaveCount(1);
 await expect(page.getByRole('button',{name:'Recover previous analysis',exact:true})).toHaveCount(0);
 expect(await page.evaluate(()=>(window as any).__nativeReflections.readNative('reflections-pending-submission'))).toBeNull();
 const first=f.createRequests[0];f.createError=undefined;
 await page.getByRole('button',{name:'Generate New Analysis',exact:true}).click();
 await expect(page.getByRole('tab',{name:'Recurring Themes',exact:true})).toBeVisible();
 expect(f.createRequests).toHaveLength(2);expect(f.createRequests[1].request_key).not.toBe(first.request_key);expect(f.startRequests).toEqual([TASK_ID]);expect(f.errors).toEqual([]);
});
test('native prepared task stays idle and explicit continuation uses the original task',async({page})=>{
 const f=await installReflectionFixtures(page,{activeTaskOnLoad:true,taskStatus:'CREATED'});await open(page);await expect(page.getByRole('button',{name:'Continue unstarted analysis',exact:true})).toBeVisible();expect(f.startRequests).toEqual([]);expect(f.createRequests).toEqual([]);await page.getByRole('button',{name:'Continue unstarted analysis',exact:true}).click();await expect(page.getByRole('tab',{name:'Recurring Themes',exact:true})).toBeVisible();expect(f.createRequests).toEqual([]);expect(f.startRequests).toEqual([TASK_ID]);expect(f.errors).toEqual([]);
});
test('native active task reconnects from its original task/event identity without another creation',async({page})=>{
 const f=await installReflectionFixtures(page,{activeTaskOnLoad:true});await open(page,'?seed=1');await expect(page.getByRole('tab',{name:'Recurring Themes',exact:true})).toBeVisible();expect(f.createRequests).toEqual([]);expect(f.startRequests).toEqual([]);expect(f.eventRequests).toContain(TASK_ID);expect((await stateCalls(page)).find(call=>call.path.endsWith('/events'))?.headers['last-event-id']).toBe('event-1');expect(f.errors).toEqual([]);
});
test('native same-day rerun reuses the original diary choice and inline Notion selection',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-10-13T03:30:00Z'));const f=await installReflectionFixtures(page,{seedReport:true});await open(page);await page.getByRole('button',{name:'Generate New Analysis',exact:true}).click();await expect(page.getByRole('heading',{name:'Today already has a Reflections analysis.',exact:true})).toBeVisible();await page.getByRole('checkbox',{name:'A diary entry',exact:true}).click();await expect(page.getByRole('button',{name:'Re-analyze selected entries',exact:true})).toBeDisabled();await page.getByRole('switch',{name:'Include Notion in analysis',exact:true}).check();await page.getByRole('button',{name:'Re-analyze selected entries',exact:true}).click();await expect(page.getByRole('tab',{name:'Recurring Themes',exact:true})).toBeVisible();expect(f.createRequests[0].session_ids).toEqual([]);expect(f.createRequests[0].analysis_content).toMatchObject({include_notion:true,connector_id:CONNECTOR_ID,snapshot_version:SNAPSHOT_VERSION});expect(f.errors).toEqual([]);
});
test('native source selection preserves original Notion and Agent inputs',async({page})=>{
 const f=await installReflectionFixtures(page);await open(page);
 const content=page.getByRole('button',{name:'Analysis content',exact:false});
 const notion=page.getByRole('switch',{name:'Include Notion in analysis',exact:true});
 const agent=page.getByRole('button',{name:'Analysis Agent',exact:true});
 const close=page.getByRole('button',{name:'Close',exact:true});
 await content.click();await notion.check();await agent.click();
 await page.getByRole('button',{name:/Reflective analyst/}).click();
 await close.click();
 await expect(notion).toHaveCount(0);
 await content.click();
 await expect(notion).toBeChecked();
 await expect(agent).toContainText('Reflective analyst');
 await close.click();
 expect(f.createRequests).toEqual([]);expect(f.startRequests).toEqual([]);
 expect(await page.evaluate(()=>(window as any).__nativeReflections.backs)).toBe(0);
 await page.getByRole('button',{name:'Generate New Analysis',exact:true}).click();await expect(page.getByRole('tab',{name:'Recurring Themes',exact:true})).toBeVisible();expect(f.createRequests[0].analysis_content).toMatchObject({include_notion:true,agent_id:AGENT_ID,connector_id:CONNECTOR_ID,snapshot_version:SNAPSHOT_VERSION});expect(f.errors).toEqual([]);
});
test('native config reads, edits, saves and restores the original prompt-file fields',async({page})=>{
 const f=await installReflectionFixtures(page),writes=await configFixture(page);await open(page);await page.getByRole('button',{name:'Recurring Themes Configure analysis prompts',exact:true}).click();await page.getByRole('textbox',{name:'WORKFLOW.md',exact:true}).fill('Explicit fixture edit');await expect(page.getByRole('button',{name:'Save Changes',exact:true})).toBeInViewport({ratio:1});await page.screenshot({path:'/tmp/ink-native-reflections-20261029/native-config.png'});await page.getByRole('button',{name:'Save Changes',exact:true}).click();await expect(page.getByRole('textbox',{name:'WORKFLOW.md',exact:true})).toHaveCount(0);expect(writes[0]).toMatchObject({method:'PUT',body:{prompt_files:{'WORKFLOW.md':'Explicit fixture edit'}}});await page.getByRole('button',{name:'Recurring Themes Configure analysis prompts',exact:true}).click();await expect(page.getByRole('textbox',{name:'WORKFLOW.md',exact:true})).toHaveValue('Explicit fixture edit');await page.getByRole('button',{name:'Reset to Default',exact:true}).click();await expect(page.getByRole('textbox',{name:'WORKFLOW.md',exact:true})).toHaveValue('Original fixture workflow');expect(writes[1]).toEqual({method:'DELETE',body:null});expect(f.createRequests).toEqual([]);expect(f.errors).toEqual([]);
});
for (const taskStatus of ['RUNNING','COMPLETED'] as const) test(`native late ${taskStatus} validation after unmount keeps recovery without resuming or submitting`, async ({page}) => {
  const fixture = await installReflectionFixtures(page, {taskStatus});
  await open(page, '?pendingValidation');
  const active = JSON.stringify({taskId: TASK_ID, sections: ['echoes'], lastEventId: 'event-1', startedAt: Date.now()});
  await page.evaluate(value => (window as any).__nativeReflections.writeNative('reflections-active-task', value), active);
  await page.getByRole('button', {name: 'Generate New Analysis', exact: true}).click();
  await expect.poll(() => page.evaluate(() => typeof (window as any).__nativeReflections.deliverTask)).toBe('function');
  await page.getByRole('button', {name: 'Unmount Reflections', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'Reflections', exact: true})).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => (window as any).__nativeReflections.validationSignal?.aborted)).toBe(true);
  await page.evaluate(() => (window as any).__nativeReflections.deliverTask());
  await expect.poll(() => page.evaluate(() => (window as any).__nativeReflections.deliveredStatus)).toBe(taskStatus);
  expect(await page.evaluate(() => (window as any).__nativeReflections.readNative('reflections-active-task'))).toBe(active);
  const requests = (await stateCalls(page)).filter(call => call.path.startsWith('/api/reflections/tasks'));
  expect(requests.map(call => [call.method,call.path])).toEqual([['GET', `/api/reflections/tasks/${TASK_ID}`]]);
  expect(fixture.eventRequests).toEqual([]); expect(fixture.createRequests).toEqual([]);
  expect(fixture.startRequests).toEqual([]); expect(fixture.stopRequests).toEqual([]);
  expect(fixture.errors).toEqual([]);
});

test('native hidden scene retains its state while disposal cancels only local observation',async({page})=>{
 const f=await installReflectionFixtures(page,{holdSse:true});await open(page);await page.getByRole('button',{name:'Generate New Analysis',exact:true}).click();await expect.poll(()=>f.eventRequests.length).toBe(1);await page.getByRole('button',{name:'Hide Reflections',exact:true}).click();await page.getByRole('button',{name:'Show Reflections',exact:true}).click();await expect(page.getByRole('button',{name:'Reflecting...',exact:false})).toBeDisabled();expect(f.createRequests).toHaveLength(1);const aborted=page.waitForEvent('requestfailed',request=>new URL(request.url()).pathname===`/api/reflections/tasks/${TASK_ID}/events`&&request.failure()?.errorText==='net::ERR_ABORTED');await page.getByRole('button',{name:'Unmount Reflections',exact:true}).click();await aborted;f.releaseSse?.();await expect.poll(()=>page.evaluate(()=>(window as any).__nativeReflections.disposed)).toBe(true);expect(f.createRequests).toHaveLength(1);expect((await stateCalls(page)).filter(call=>/cancel|stop/.test(call.path))).toEqual([]);expect(f.errors.filter(error=>error!==`request: net::ERR_ABORTED ${new URL(base).origin}/api/reflections/tasks/${TASK_ID}/events`)).toEqual([]);
});

test('native recovery storage ignores another owner and rejects unrelated preference keys',async({page})=>{
 const f=await installReflectionFixtures(page);await open(page);
 await page.evaluate(()=>{const f=(window as any).__nativeReflections;f.writeNative('reflections-pending-submission','Original owner fixture');});
 expect(await page.evaluate(()=>(window as any).__nativeReflections.readNative('reflections-pending-submission'))).toBe('Original owner fixture');
 await open(page,'?owner=8');expect(await page.evaluate(()=>(window as any).__nativeReflections.readNative('reflections-pending-submission'))).toBeNull();
 expect(await page.evaluate(()=>{try{(window as any).__nativeReflections.writeNative('ink-theme','dark');return 'unexpected write';}catch(error){return (error as Error).message;}})).toBe('REFLECTIONS_STORAGE_KEY_INVALID');
 expect(f.createRequests).toEqual([]);expect(f.startRequests).toEqual([]);expect(f.errors).toEqual([]);
});

test('native failed start reports the original error without a grace-timer resubmission',async({page})=>{
 await page.clock.install();const f=await installReflectionFixtures(page);f.allowHttpError(503,`/api/reflections/tasks/${TASK_ID}/start`);
 await page.route(`**/api/reflections/tasks/${TASK_ID}/events`,async route=>{f.eventRequests.push(TASK_ID);f.taskStatus='CREATED';await route.fulfill({contentType:'text/event-stream',body:`data: ${JSON.stringify({id:'connected_fixture',task_id:TASK_ID,type:'reflection.stream.connected',sequence:1,created_at:'2026-10-13T03:00:00Z',payload:{}})}\n\n`});});
 await page.route(`**/api/reflections/tasks/${TASK_ID}/start`,route=>route.fulfill({status:503,json:{detail:{error_code:'START_UNAVAILABLE'}}}));
 await open(page);await page.getByRole('button',{name:'Generate New Analysis',exact:true}).click();await expect(page.getByRole('alert')).toContainText('Failed to start reflections task (503)');await expect(page.getByRole('button',{name:'Generate New Analysis',exact:true})).toBeEnabled();
 await page.clock.runFor(1500);expect((await stateCalls(page)).filter(call=>call.path.endsWith('/start'))).toHaveLength(1);expect(f.createRequests).toHaveLength(1);expect(f.errors).toEqual([]);
});


test('native short-screen trait keeps one passage and its reading position as enlarged controls reflow',async({page})=>{
  const fixture=await installReflectionFixtures(page,{seedReport:true});
  const evidence='同一天的两条日记都记下了相同的细节。'.repeat(80);
  fixture.reports[0].report_data.traits=[{...resultFor('traits'),evidence,confidence:'low'}];
  await navigate(page,'?lang=zh');
  await page.setViewportSize({width:320,height:460});
  await page.addStyleTag({content:'[data-testid="reflection-reader"] * {font-size:24px !important;line-height:1.4 !important;}'});
  const report=page.getByRole('button',{name:/打开创建于/}).first();
  await report.click();
  await page.getByRole('tab',{name:'性格折射',exact:true}).click();
  const result=page.getByRole('button',{name:'Careful observer',exact:true});
  await result.click();
  const detail=page.getByTestId('reflection-detail');
  const body=detail.getByTestId('reflection-detail-body');
  const handle=detail.getByLabel('调整回顾详情高度',{exact:true});
  const close=detail.getByRole('button',{name:'关闭',exact:true});
  await expect(handle).toHaveAttribute('aria-valuenow','70');
  await expect(handle).toBeInViewport({ratio:1});
  await expect(close).toBeInViewport({ratio:1});
  await expect(body.getByText(evidence,{exact:true})).toHaveCount(1);
  await expect(body.getByText(evidence,{exact:true})).toHaveCSS('font-size','24px');
  await expect(body.getByText('置信度 · 低',{exact:true})).toBeVisible();
  const before=await body.evaluate(el=>{el.scrollTop=150;return {offset:el.scrollTop,width:el.clientWidth};});
  expect(before.offset).toBe(150);
  await page.setViewportSize({width:360,height:480});
  await expect.poll(()=>body.evaluate(el=>el.clientWidth)).toBeGreaterThan(before.width);
  await expect.poll(()=>body.evaluate(el=>el.scrollTop)).toBe(before.offset);
  const cdp=await page.context().newCDPSession(page);
  await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  // CDP uses raw coordinates. Check the resized grip is stable and hittable without dispatching a click.
  await expect(handle).toBeInViewport({ratio:1});
  await expect(handle).toHaveCSS('touch-action','none');
  await handle.click({trial:true});
  await expect.poll(()=>body.evaluate(el=>el.scrollTop)).toBe(before.offset);
  const box=(await handle.boundingBox())!;
  const x=box.x+box.width/2,y=box.y+box.height/2;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
  for(let i=1;i<=5;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+i*24,id:1}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await expect(handle).toHaveAttribute('aria-valuenow','45');
  await expect(handle).toBeInViewport({ratio:1});
  await expect(close).toBeInViewport({ratio:1});
  await expect.poll(()=>body.evaluate(el=>el.clientHeight)).toBeGreaterThanOrEqual(44);
  await body.evaluate(el=>{el.scrollTop=el.scrollHeight;});
  await expect(body.getByRole('heading',{name:'相关笔记',exact:true})).toHaveCount(1);
  const end=body.getByText('相关笔记功能即将推出',{exact:true});
  await expect(end).toBeInViewport();
  const [endBox,bodyBox]=await Promise.all([end.boundingBox(),body.boundingBox()]);
  expect(endBox!.y+endBox!.height).toBeLessThanOrEqual(bodyBox!.y+bodyBox!.height+1);
  await expect(handle).toHaveAttribute('aria-valuenow','45');
  await close.click();
  await expect(detail).toHaveCount(0);
  await expect(result).toBeVisible();
  await page.getByRole('button',{name:'← 历史回顾',exact:true}).click();
  await expect(report).toBeVisible();
  expect(fixture.createRequests).toEqual([]);
  expect(fixture.startRequests).toEqual([]);
  expect(fixture.errors).toEqual([]);
  await cdp.detach();
});

test('native report return restores the selected same-time preview in a short dashboard', async ({page}, testInfo) => {
  const fixture = await installReflectionFixtures(page, {seedReport: true});
  const seed = fixture.reports[0];
  fixture.reports = [3, 2, 1].map(index => ({
    ...seed, id: 9000 + index, analysis_created_at: seed.created_at,
    report_data: {...seed.report_data, task_id: `80000000-0000-4000-8000-${String(index).padStart(12, '0')}`,
      echoes: [{...seed.report_data.echoes[0], title: `Saved reflection ${index}`}]},
  }));
  await open(page);
  await page.setViewportSize({width: 320, height: 480});
  const entries = page.getByRole('button', {name: /Open analysis created/});
  await expect(entries).toHaveCount(3);
  const entry = entries.nth(1);
  const top = () => entry.evaluate(node => node.getBoundingClientRect().top);
  const initial = await top();
  await entry.evaluate(node => node.scrollIntoView({block: 'center'}));
  await expect(entry).toBeInViewport({ratio: 1});
  const before = await top();
  expect(before).toBeLessThan(initial);
  await entry.click();
  await expect(page.getByRole('button', {name: 'Saved reflection 2', exact: true})).toBeVisible();
  await page.getByRole('button', {name: '← Past Reflections', exact: true}).click();
  await expect.poll(async () => Math.abs(await top() - before)).toBeLessThanOrEqual(1);
  await expect(entry).toBeInViewport({ratio: 1});
  await page.screenshot({path: testInfo.outputPath('native-reflection-history-return.png')});
  expect(fixture.createRequests).toEqual([]); expect(fixture.startRequests).toEqual([]); expect(fixture.errors).toEqual([]);
});

test('native saved report detail handle drags and snaps without taking over content scrolling or creating tasks', async ({page}, testInfo) => {
  const fixture = await installReflectionFixtures(page, {seedReport: true});
  fixture.reports[0].report_data.echoes[0].description = 'A long saved reflection for native reading. '.repeat(120);
  await open(page); await page.getByRole('button', {name: /Open analysis created/}).first().click();
  await expect(page.getByRole('heading',{name:/Analysis report · .*2026/})).toBeVisible();
  const back = page.getByRole('button',{name:'← Past Reflections',exact:true});
  await expect(back).toBeVisible();
  expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.getByRole('tab', {name: 'Recurring Themes', exact: true}).click();
  await page.getByRole('button', {name: 'Repeated concern', exact: true}).click();
  const handle = page.getByLabel('Resize reflection details', {exact: true});
  const detail = page.getByTestId('reflection-detail');
  await expect(handle).toHaveAttribute('aria-valuenow', '70');
  const initial = (await detail.boundingBox())!.height;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setTouchEmulationEnabled', {enabled: true, maxTouchPoints: 1});
  const drag = async (distance: number, cancel = false) => {
    await expect(handle).toBeInViewport({ratio:1});
    await expect(handle).toHaveCSS('touch-action','none');
    await handle.click({trial:true});
    const box = (await handle.boundingBox())!;
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    const touch = (nextY: number) => [{x, y: nextY, id: 1}];
    await cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: touch(y)});
    for (let step = 1; step <= 5; step++) await cdp.send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: touch(y + distance * step / 5)});
    await cdp.send('Input.dispatchTouchEvent', {type: cancel ? 'touchCancel' : 'touchEnd', touchPoints: []});
  };
  await drag(-140); await expect(handle).toHaveAttribute('aria-valuenow', '90');
  expect((await detail.boundingBox())!.height).toBeGreaterThan(initial);
  const content = detail.getByLabel('Repeated concern', {exact: true});
  await content.hover(); await page.mouse.wheel(0, 350);
  await expect.poll(() => content.evaluate(node => node.scrollTop)).toBeGreaterThan(0);
  await expect(handle).toHaveAttribute('aria-valuenow', '90');
  await drag(140, true); await expect(handle).toHaveAttribute('aria-valuenow', '90');
  await drag(200); await expect(handle).toHaveAttribute('aria-valuenow', '45');
  expect((await detail.boundingBox())!.height).toBeLessThan(initial);
  await page.screenshot({path: testInfo.outputPath('native-reflection-detail-handle.png')});
  await detail.getByRole('button', {name: 'Close', exact: true}).click(); await expect(handle).toHaveCount(0);
  expect(fixture.createRequests).toEqual([]); expect(fixture.startRequests).toEqual([]); expect(fixture.errors).toEqual([]);
  await cdp.detach();
});
