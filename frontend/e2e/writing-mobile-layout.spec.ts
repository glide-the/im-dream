// [Sync] 2026-12-20: Keep yesterday’s diary intact during first-load date selection and failed midnight saves.
// [Sync] 2026-12-20: Order new-day blank and manual saves, protect the first diary read and allow edits while preferences load.
// [Sync] 2026-12-19: Reopen the same diary and mood from acknowledged writes after failed autosave, explicit retry and a further edit.
// [Sync] 2026-12-18: Keep a late day-change mood selection from writing into a separately opened note.
// [Sync] 2026-12-18: Cover manual saves, late receipts and new-note recovery through the visible Writing controls.
// [Sync] 2026-12-18: Cover centered page titles and reachable mood controls at compact widths.
// [Sync] 2026-11-25: Writing uses plain backgrounds on both screen sizes.
// [Input] Production Writing routes/components, original session/preferences DTO fixture and installed Chrome.
// [Output] Mobile typography, chooser scrolling/navigation/selection/cancellation, retry and desktop preservation evidence.
// [Pos] Provider-free browser interaction; DOM touch dispatch and fake native boundaries do not qualify device gestures or keyboards.
// Impact: synthetic Writing text/selection and intercepted session/preference writes change. Authentication/permissions and
// original persistence owners remain. Project, Episode, canonical Artifact, Run-private publication, Hook and models are out of scope.
import {expect,test,type Page} from '@playwright/test';
import {installReflectionFixtures} from './fixtures/reflectionsHarness';
import type {WritingDocumentEvent, WritingDocumentState} from '../app/_dream/components/Editor/WritingDocument.protocol';

interface WritingHost {
 events: WritingDocumentEvent[];
 revision: number;
 documentId: string;
 send: (overrides?: Partial<WritingDocumentState>) => void;
}
type TestWindow = typeof window & {__writingDocument: WritingHost; __INK_NATIVE_HOST__: {framework: string}};
const base=process.env.E2E_WEB_BASE;
if(!base)throw Error('E2E_WEB_BASE_REQUIRED');
const evidence=process.env.INK_WRITING_EVIDENCE_DIR??'/tmp/ink-writing-mobile-implementation-20261101/validation';
const states={happy:{name:'Happy',prompt:'happy'},ok:{name:'OK',prompt:'ok'},unhappy:{name:'Unhappy',prompt:'unhappy'}};
const originalProse='普通日历笔记仍然可见';
type WritingOptions={width?:number;height?:number;selected?:string|null;document?:boolean;long?:boolean;fail?:boolean;widgetOnly?:boolean};
async function setupWriting(page:Page,{width=390,height=844,selected='happy',document=false,long=false,fail=false,widgetOnly=false}:WritingOptions){
 const f=await installReflectionFixtures(page),writes:unknown[]=[],saves:{session_id:string;name?:string;editor_state?:{cells:{content?:string}[]}}[]=[],errors=f.errors;let failNext=fail;
 if(fail)f.allowHttpError(503,'/api/preferences');
 await page.addInitScript(()=>{
  localStorage.setItem('ink-language','zh');
  sessionStorage.setItem('ink-dream-web-oauth', JSON.stringify({refresh_token:'isolated-writing-refresh'}));
 });
 await page.route('**/auth/refresh',route=>route.fulfill({json:{access_token:'writing-test',refresh_token:'isolated-writing-refresh',expires_at:Date.UTC(2035,0,1)}}));
 if(!document)await page.route('**/auth/session',route=>route.fulfill({json:{user:{
  id:'20260929',email:'writing@example.test',display_name:'Writing',avatar_url:null,role:'user',created_at:'2026-09-28T12:00:00Z'
 }}}));
 await page.route('**/api/preferences',async route=>{
  if(route.request().method()==='GET')return route.fulfill({json:{first_login_completed:true,timezone:'UTC',selected_state:selected,updated_at:'2026-09-28T12:00:00Z',state_config:{states,greeting:long?'Today is a day to explore how you feel. '.repeat(45):'How are you feeling today?'}}});
  const body=route.request().postDataJSON();
  if('selected_state' in body){
   writes.push(body);
   if(failNext){failNext=false;return route.fulfill({status:503,json:{detail:'fixture preference save failed'}});}
   selected=body.selected_state;
  }
  return route.fulfill({json:{success:true}});
 });
 await page.route('**/api/sessions',async route=>{if(route.request().method()!=='POST')return route.fallback();saves.push(route.request().postDataJSON());return route.fulfill({json:{success:true}});});
 if(widgetOnly)await page.route('**/api/sessions/note_existing_qa',route=>{
  if(route.request().method()!=='GET')return route.fallback();
  const id='note_existing_qa',created='2026-09-28T07:30:00Z';
  return route.fulfill({json:{id,name:'Linked conversation',created_at:created,updated_at:created,
    editor_state:{id,createdAt:created,selectedState:'happy',commentors:[],tasks:[],weightPath:[],overlappedPhrases:[],notFoundPhrases:[],
      cells:[{id:'widget',type:'widget',widgetType:'chat',data:{id:'card',voiceName:'Guide',
        voiceConfig:{name:'Writing guide',tagline:'',icon:'brain',color:'blue'},messages:[],createdAt:Date.parse(created)}},
        {id:'prose',type:'text',content:''}]}}});
 });
 await page.clock.setFixedTime(new Date('2026-09-28T12:00:00Z'));
 await page.setViewportSize({width,height});
 if(document)await page.addInitScript(()=>{
  const host = window as TestWindow;
  host.__INK_NATIVE_HOST__ = {framework:'react-native'};
  const f: WritingHost = {
   events:[], revision:0, documentId:'',
   send(overrides={}) {
    window.dispatchEvent(new MessageEvent('message',{data:JSON.stringify({type:'state',documentId:f.documentId,revision:++f.revision,active:true,theme:'light',language:'en',showEnergyBar:true,...overrides})}));
   },
  };
  host.__writingDocument=f;
  window.ReactNativeWebView={postMessage:(raw:string)=>{
   const event: WritingDocumentEvent=JSON.parse(raw);
   f.events.push(event);
   if(event.type==='ready'){f.documentId=event.documentId;f.send();}
  }};
 });
 return {f,writes,saves,errors};
}
async function open(page:Page,options:WritingOptions={}){
 const fixture=await setupWriting(page,options);
 await page.goto(base+(options.document?'/native/writing':'/story-workspace/writing'),{waitUntil:'domcontentloaded'});
 const editor=page.locator('textarea.writing-prose').first();
 await expect(editor).toBeVisible();
 await expect(editor).toHaveValue(options.widgetOnly?'':originalProse);
 if(options.widgetOnly)await expect(page.getByText('Writing guide',{exact:true})).toBeVisible();
 await expect(page.locator('.writing-editor-viewport')).not.toHaveAttribute('aria-busy','true');
 await expect.poll(()=>page.locator('.state-chooser').count()).toBe(1);
 return fixture;
}
async function assertGeometry(page:Page){
 return page.locator('textarea.writing-prose').first().evaluate(el=>{const s=getComputedStyle(el);return {font:parseFloat(s.fontSize),line:parseFloat(s.lineHeight),padding:s.padding,display:s.display,background:s.backgroundImage,height:el.clientHeight,scroll:el.scrollHeight};});
}
test('mobile Writing shares line metrics, resizes long prose and returns through the original More menu',async({page})=>{
 const f=await open(page);const editor=page.locator('textarea.writing-prose').first();
 await editor.fill('');const empty=await assertGeometry(page);expect(Math.abs(empty.height-empty.line)).toBeLessThanOrEqual(1);
 await expect(page.locator('.writing-page-header').getByRole('button',{name:'Happy',exact:true})).toBeVisible();
 const text='An ordinary morning. 中文段落会随着可用宽度自动换行。 '.repeat(45)+'\n\nA final line.\n';await editor.fill(text);
 await expect.poll(async()=>{const g=await assertGeometry(page);return g.scroll-g.height;}).toBeLessThanOrEqual(1);
 const g=await assertGeometry(page);expect(g.font).toBe(18);expect(g.line).toBeCloseTo(28.8,1);expect(g.padding).toBe('0px');expect(g.display).toBe('block');expect(g.background).toBe('none');
 await page.locator('.writing-page').evaluate(el=>(el as HTMLElement).style.setProperty('--writing-font-size','22px'));
 await expect.poll(async()=>Math.round((await assertGeometry(page)).line*10)).toBe(352);
 await page.setViewportSize({width:320,height:568});await expect.poll(async()=>{const g=await assertGeometry(page);return g.scroll-g.height;}).toBeLessThanOrEqual(1);await expect(editor).toHaveValue(text);
 await editor.focus();await page.locator('.writing-page-header').getByRole('button',{name:'Happy',exact:true}).click();await expect(editor).not.toBeFocused();await expect(page.getByRole('dialog',{name:'How are you feeling today?'})).toBeVisible();
 await page.getByRole('button',{name:'← 更多',exact:true}).click();await expect(page.getByRole('dialog',{name:'更多',exact:true})).toBeVisible();expect(f.writes).toEqual([]);
 await page.getByRole('dialog',{name:'更多',exact:true}).getByRole('button',{name:'写作',exact:true}).click();await expect(page.locator('.state-chooser-overlay')).toHaveCount(0);await expect(editor).toHaveValue(text);
 await expect.poll(()=>f.saves.some(save=>save.editor_state?.cells?.some(cell=>cell.content===text))).toBe(true);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(f.errors).toEqual([]);expect(f.f.createRequests).toEqual([]);await page.screenshot({path:evidence+'/writing-mobile.png'});
});
test('short chooser scrolls all content, touch dragging does not select and clicking submits once',async({page})=>{
 const f=await open(page,{height:360,selected:null,long:true});const scroll=page.locator('.state-chooser-scroll');await expect(scroll).toBeVisible();
 expect(await scroll.evaluate(el=>el.scrollHeight>el.clientHeight)).toBe(true);
 const bounds=await scroll.boundingBox();expect(bounds).not.toBeNull();
 const touch=await page.context().newCDPSession(page);
 const x=bounds!.x+bounds!.width/2,y=bounds!.y+bounds!.height-20,distance=Math.min(160,bounds!.height-40);
 await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
 for(let step=1;step<=8;step++){
  await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-distance*step/8}]});
  await page.waitForTimeout(16); // One gesture frame; no product readiness delay.
 }
 await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await expect.poll(()=>scroll.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);expect(f.writes).toEqual([]);await touch.detach();
 await scroll.evaluate(el=>{el.scrollTop=el.scrollHeight;});await expect(page.getByText('选择心情，开始写作',{exact:true})).toBeInViewport();
 const option=page.getByRole('button',{name:'Happy',exact:true});await option.scrollIntoViewIfNeeded();
 await option.dispatchEvent('pointerdown',{pointerType:'touch',clientX:120,clientY:190});await option.dispatchEvent('pointermove',{pointerType:'touch',clientX:120,clientY:140});await option.dispatchEvent('pointercancel',{pointerType:'touch'});await option.dispatchEvent('click');
 expect(f.writes).toEqual([]);
 await option.click();await expect.poll(()=>f.writes.length).toBe(1);expect(f.writes[0]).toEqual({selected_state:'happy'});await expect(page.locator('.state-chooser-overlay')).toHaveCount(0);await expect(page.locator('textarea.writing-prose').first()).not.toBeFocused();expect(f.errors).toEqual([]);
});
test('page return cancels both pending selection stages without changing the stored choice',async({page})=>{
 const f=await open(page);const action=page.locator('.writing-page-header').getByRole('button',{name:'Happy',exact:true});
 for(const delay of [0,260]){
  await action.click();await page.getByRole('dialog').getByRole('button',{name:'OK',exact:true}).click();
  if(delay)await page.waitForTimeout(delay); // Exercise both sides of the original 200ms callback.
  await page.getByRole('button',{name:'← 更多',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'更多',exact:true})).toBeVisible();
  await page.waitForTimeout(1100); // Exceed the original combined 200ms/800ms submission delay.
  expect(f.writes).toEqual([]);
  await page.getByRole('dialog',{name:'更多',exact:true}).getByRole('button',{name:'写作',exact:true}).click();
  await expect(action).toBeVisible();await expect(page.locator('.state-chooser-overlay')).toHaveCount(0);
 }
 expect(f.errors).toEqual([]);
});
test('failed preference save keeps the value and retries without creating another session',async({page})=>{
 const f=await open(page,{fail:true});await page.locator('.writing-page-header').getByRole('button',{name:'Happy',exact:true}).click();await page.getByRole('dialog').getByRole('button',{name:'OK',exact:true}).click();
 await expect(page.getByRole('alert').filter({hasText:'心情保存失败'})).toBeVisible();await expect(page.locator('.writing-page-header').getByRole('button',{name:'OK',exact:true})).toBeVisible();
 const sessionIds=()=>new Set(f.saves.map(save=>save.session_id));const before=sessionIds();await page.getByRole('alert').getByRole('button').click();await expect.poll(()=>f.writes.length).toBe(2);await expect(page.getByRole('alert').filter({hasText:'心情保存失败'})).toHaveCount(0);
 expect(f.writes).toEqual([{selected_state:'ok'},{selected_state:'ok'}]);expect([...sessionIds()].every(id=>before.has(id))).toBe(true);expect(f.errors.filter(error=>!error.startsWith('console: Failed to save state to database:'))).toEqual([]);expect(f.errors.filter(error=>error.startsWith('console: Failed to save state to database:'))).toHaveLength(1);
});
test('native document stays mobile in landscape and consumes the header open nonce once',async({page})=>{
 const f=await open(page,{document:true,width:844,height:390});await expect(page.locator('.writing-page-header')).toHaveCount(0);await expect.poll(()=>page.evaluate(()=>(window as TestWindow).__writingDocument.events.some(e=>e.type==='chooser-view'&&!e.loading&&!e.expanded))).toBe(true);
 // Development Strict Mode can remount the document before the first chooser view.
 const readyDocuments=()=>page.evaluate(()=>(window as TestWindow).__writingDocument.events.filter(e=>e.type==='ready').map(e=>e.documentId));
 const initialReady=await readyDocuments();
 const startupErrors=[...f.errors];
 expect(startupErrors.length).toBeLessThan(initialReady.length);
 for(const error of startupErrors) expect(error).toBe('request: net::ERR_ABORTED '+base+'/auth/session');
 expect(initialReady.at(-1)).toBe(await page.evaluate(()=>(window as TestWindow).__writingDocument.documentId));
 expect((await assertGeometry(page)).line).toBeCloseTo(28.8,1);
 await page.evaluate(()=>(window as TestWindow).__writingDocument.send({openChooserNonce:1}));await expect(page.getByRole('dialog')).toBeVisible();await page.getByRole('dialog').getByRole('button',{name:'OK',exact:true}).click();await expect.poll(()=>f.writes.length).toBe(1);await expect(page.locator('.state-chooser-overlay')).toHaveCount(0);
 await page.evaluate(()=>(window as TestWindow).__writingDocument.send({openChooserNonce:1}));await expect(page.locator('.state-chooser-overlay')).toHaveCount(0);
 await page.evaluate(()=>(window as TestWindow).__writingDocument.send({active:false}));await page.evaluate(()=>(window as TestWindow).__writingDocument.send({active:true}));await expect(page.locator('.state-chooser-overlay')).toHaveCount(0);
 expect(await readyDocuments()).toEqual(initialReady);expect(f.errors).toEqual(startupErrors);
});
test('desktop retains original line height, compact chooser and floating Writing tools',async({page})=>{
 const f=await open(page,{width:1280});await expect(page.locator('.writing-page-header')).toHaveCount(0);await expect(page.locator('.state-chooser').getByText('Happy',{exact:true})).toBeVisible();expect((await assertGeometry(page)).line).toBeCloseTo(32.4,1);
 expect(await page.locator('.notebook-lines').evaluate(el=>getComputedStyle(el).backgroundImage)).toBe('none');await expect(page.locator('.writing-mobile-tools')).toHaveCount(0);expect(f.errors).toEqual([]);await page.screenshot({path:evidence+'/writing-desktop.png'});
});

for (const width of [390,1280]) test('Writing protects the first diary read and reopens the edited original at '+width, async ({page},info) => {
  const {saves,writes,errors}=await setupWriting(page,{width});
  const id='note_existing_qa';
  const viewport=page.locator('.writing-editor-viewport');
  const editor=viewport.locator('textarea.writing-prose').first();
  const create=page.getByTitle('New Session',{exact:true});
  const save=page.getByRole('button',{name:'Save today',exact:true});
  let release!:()=>void,reading=false;
  const pending=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/api/sessions/'+id, async route=>{
    if(route.request().method()!=='GET')return route.fallback();
    reading=true;
    await pending;
    return route.fallback();
  });
  try {
    await page.goto(base+'/story-workspace/writing',{waitUntil:'domcontentloaded'});
    await expect.poll(()=>reading).toBe(true);
    await expect(viewport).toBeVisible();
    await page.screenshot({path:info.outputPath('first-diary-read.png')});
    await expect(editor).toBeHidden();
    await expect(viewport).toHaveAttribute('aria-busy','true');
    await expect(create).toBeHidden();
    await expect(save).toBeHidden();
    if(width===390)await expect(page.locator('.writing-page-header').getByRole('button',{name:'正在读取…'})).toBeDisabled();
    if(width===1280){
      const readingStatus=viewport.getByRole('status');
      await expect(readingStatus).toBeVisible();
      await expect(readingStatus).toHaveText(/\S/);
    }
    await viewport.click();
    await page.keyboard.type('Too early');
    await expect(viewport.getByRole('textbox')).toHaveCount(0);
    expect(saves).toEqual([]);
  } finally {release();}
  await expect(editor).toHaveValue(originalProse);
  await expect(editor).toBeEditable();
  await expect(viewport).not.toHaveAttribute('aria-busy','true');
  await expect(create).toBeVisible();
  if(width===1280)await expect(save).toBeEnabled();
  expect(saves).toEqual([]);

  const ending=' 今天继续记录。';
  const persisted=page.waitForResponse(r=>r.request().method()==='POST' && r.ok() && new URL(r.url()).pathname==='/api/sessions');
  await editor.press('End');
  await page.keyboard.insertText(ending);
  await expect(editor).toHaveValue(originalProse+ending);
  await (await persisted).finished();
  expect(saves).toMatchObject([{session_id:id,editor_state:{id,cells:[{type:'text',content:originalProse+ending}]}}]);
  const saved=saves[0];
  await page.route('**/api/sessions/'+id, route=>route.request().method()!=='GET'?route.fallback():route.fulfill({json:{
    id:saved.session_id,name:saved.name,editor_state:saved.editor_state,
    created_at:'2026-09-28T07:30:00Z',updated_at:'2026-09-28T12:00:00Z',
  }}));
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(editor).toHaveValue(originalProse+ending);
  await expect(editor).toBeEditable();
  expect(saves).toHaveLength(1);
  expect(writes).toEqual([]);
  expect(errors).toEqual([]);
});

test('Writing accepts edits to the loaded diary while its preferences are still pending',async({page})=>{
  const {saves,writes,errors}=await setupWriting(page,{width:390});
  const id='note_existing_qa',ending=' 先把这一句写下。';
  const editor=page.locator('textarea.writing-prose').first();
  const header=page.locator('.writing-page-header');
  let release!:()=>void,noteRequested=false,waiting=false;
  const pending=new Promise<void>(resolve=>{release=resolve;});
  // Startup and timezone sync also read preferences. Hold only reads after the diary detail request.
  await page.route('**/api/sessions/'+id,route=>{
    if(route.request().method()==='GET')noteRequested=true;
    return route.fallback();
  });
  await page.route('**/api/preferences',async route=>{
    if(noteRequested && route.request().method()==='GET'){
      waiting=true;
      await pending;
    }
    return route.fallback();
  });
  try {
    await page.goto(base+'/story-workspace/writing',{waitUntil:'domcontentloaded'});
    await expect.poll(()=>waiting).toBe(true);
    await expect(header.getByRole('button',{name:'正在读取…'})).toBeDisabled();
    await expect(editor).toHaveValue(originalProse);
    await expect(editor).toBeEditable();
    await editor.press('End');
    await page.keyboard.insertText(ending);
    await expect(editor).toHaveValue(originalProse+ending);
  } finally {release();}
  await expect(header.getByRole('button',{name:'Happy',exact:true})).toBeEnabled();
  await expect.poll(()=>saves,{timeout:10000}).toMatchObject([
    {session_id:id,editor_state:{id,cells:[{type:'text',content:originalProse+ending}]}},
  ]);
  await expect(editor).toHaveValue(originalProse+ending);
  expect(writes).toEqual([]);
  expect(errors).toEqual([]);
});

test('Writing keeps a new day’s first edit when Save today precedes the initial blank receipt',async({page})=>{
  const {saves,writes,errors}=await setupWriting(page,{width:1280});
  await page.clock.setFixedTime(new Date('2026-09-29T12:00:00Z'));
  const editor=page.locator('textarea.writing-prose').first();
  const manual=page.getByRole('button',{name:'Save today',exact:true});
  const success=page.getByRole('status').filter({hasText:'已保存'});
  const text='新一天的第一行，不能被空白稿覆盖。';
  let release!:()=>void;
  const pending=new Promise<void>(resolve=>{release=resolve;});
  const attempts:typeof saves=[];
  // The shared fixture acknowledges a write only after it falls through this gate.
  await page.route('**/api/sessions',async route=>{
    if(route.request().method()==='POST'){
      attempts.push(route.request().postDataJSON());
      if(attempts.length===1)await pending;
    }
    return route.fallback();
  });
  const snapshot=(id:string,content:string)=>({session_id:id,editor_state:{id,cells:[{type:'text',content}]}});
  try {
    await page.goto(base+'/story-workspace/writing',{waitUntil:'domcontentloaded'});
    await expect.poll(()=>attempts.length).toBe(1);
    const id=attempts[0].session_id;
    expect(id).toBeTruthy();
    expect(id).not.toBe('note_existing_qa');
    expect(attempts[0]).toMatchObject(snapshot(id,''));
    await expect(editor).toBeEditable();
    await expect(editor).toHaveValue('');
    await editor.fill(text);
    await manual.click();
    await expect(editor).toHaveValue(text);
    await expect(success).toHaveCount(0);
    expect(attempts).toHaveLength(1);
    expect(saves).toEqual([]);
  } finally {release();}
  await expect(success).toBeVisible();
  const id=attempts[0].session_id;
  expect(saves).toMatchObject([snapshot(id,''),snapshot(id,text)]);
  await expect(editor).toHaveValue(text);
  expect(writes).toEqual([]);
  expect(errors).toEqual([]);
});

test('Writing waits for the mood before exposing a previous-day diary updated today',async({page},info)=>{
  const {saves,writes,errors}=await setupWriting(page,{width:390,selected:null});
  const prior={id:'note_existing_qa',date_key:'2026-09-27',first_line:originalProse,
    created_at:'2026-09-27T07:30:00Z',updated_at:'2026-09-28T07:30:00Z'};
  const viewport=page.locator('.writing-editor-viewport');
  const editor=viewport.locator('textarea.writing-prose').first();
  let release!:()=>void,requested=false,waiting=false;
  const pending=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/api/**',async route=>{
    if(route.request().method()!=='GET')return route.fallback();
    const path=new URL(route.request().url()).pathname;
    if(path==='/api/sessions')return route.fulfill({json:{sessions:[prior]}});
    if(path==='/api/sessions/'+prior.id){
      requested=true;
      return route.fulfill({json:{...prior,name:originalProse,editor_state:{
        id:prior.id,createdAt:prior.created_at,cells:[{id:'text-fixture',type:'text',content:originalProse}],
        commentors:[],tasks:[],weightPath:[],overlappedPhrases:[],notFoundPhrases:[],
      }}});
    }
    if(path==='/api/preferences' && requested){
      waiting=true;
      await pending;
    }
    return route.fallback();
  });
  try {
    await page.goto(base+'/story-workspace/writing',{waitUntil:'domcontentloaded'});
    await expect.poll(()=>waiting).toBe(true);
    await expect(viewport).toBeVisible();
    await page.screenshot({path:info.outputPath('previous-day-mood-pending.png')});
    await expect(editor).toBeHidden();
    await expect(viewport).toHaveAttribute('aria-busy','true');
    expect(saves).toEqual([]);
    expect(writes).toEqual([]);
  } finally {release();}
  await expect.poll(()=>saves.length).toBe(1);
  const id=saves[0].session_id;
  expect(id).toBeTruthy();
  expect(id).not.toBe(prior.id);
  expect(saves[0].editor_state).toMatchObject({id,createdAt:expect.stringMatching(/^2026-09-28T/),cells:[{type:'text',content:''}]});
  await expect(editor).toHaveValue('');
  await page.getByRole('dialog').getByRole('button',{name:'OK',exact:true}).click();
  await expect(page.locator('.writing-page-header').getByRole('button',{name:'OK',exact:true})).toBeEnabled();
  const text='今天的新稿只写今天的内容。';
  await editor.fill(text);
  await expect.poll(()=>saves.at(-1),{timeout:10000}).toMatchObject({
    session_id:id,editor_state:{id,selectedState:'ok',cells:[{type:'text',content:text}]},
  });
  await expect(editor).toHaveValue(text);
  expect([...new Set(saves.map(save=>save.session_id))]).toEqual([id]);
  expect(writes).toEqual([{selected_state:'ok'}]);
  expect(errors).toEqual([]);
});

test('Writing retries the unsaved diary before switching days from the mood chooser',async({page},info)=>{
  const {f,saves,writes,errors}=await open(page);
  const id='note_existing_qa',edited=originalProse+' 睡前的最后一句。';
  const editor=page.locator('textarea.writing-prose').first();
  const header=page.locator('.writing-page-header');
  const happy=header.getByRole('button',{name:'Happy',exact:true});
  const choose=async()=>{
    await happy.click();
    await page.getByRole('dialog').getByRole('button',{name:'OK',exact:true}).click();
  };
  f.allowHttpError(503,'/api/sessions');
  let release!:()=>void;
  const pending=new Promise<void>(resolve=>{release=resolve;});
  const attempts:typeof saves=[];
  const original={session_id:id,editor_state:{id,cells:[{type:'text',content:edited}]}};
  await page.route('**/api/sessions',async route=>{
    if(route.request().method()!=='POST')return route.fallback();
    const body=route.request().postDataJSON();
    attempts.push(body);
    if(body.session_id===id){
      if(attempts.length===1)return route.fulfill({status:503,json:{detail:'Diary unavailable'}});
      await pending;
    }
    return route.fallback();
  });
  try {
    await expect(happy).toBeEnabled();
    await editor.fill(edited);
    await page.clock.setFixedTime(new Date('2026-09-29T12:00:00Z'));
    await choose();
    await expect.poll(()=>attempts.length).toBeGreaterThan(0);
    await page.screenshot({path:info.outputPath('midnight-first-save.png')});
    expect(attempts).toMatchObject([original]);
    await expect(page.getByRole('alert').filter({hasText:'保存失败'})).toBeVisible();
    await expect(editor).toHaveValue(edited);
    await expect(happy).toBeEnabled();
    expect(saves).toEqual([]);
    expect(writes).toEqual([]);
    await choose();
    await expect.poll(()=>attempts.length).toBe(2);
    expect(attempts).toMatchObject([original,original]);
    await expect(editor).toHaveValue(edited);
    expect(saves).toEqual([]);
    expect(writes).toEqual([]);
  } finally {release();}
  await expect(header.getByRole('button',{name:'OK',exact:true})).toBeEnabled();
  await expect(editor).toHaveValue('');
  expect(saves[0]).toMatchObject(original);
  expect(saves[0].editor_state).not.toMatchObject({selectedState:'ok'});
  const today=saves[1].session_id;
  expect(today).toBeTruthy();
  expect(today).not.toBe(id);
  expect(saves[1].editor_state).toMatchObject({id:today,createdAt:expect.stringMatching(/^2026-09-29T/),cells:[{type:'text',content:''}]});
  const text='今天的第一句。';
  await editor.fill(text);
  await expect.poll(()=>saves.at(-1),{timeout:10000}).toMatchObject({
    session_id:today,editor_state:{id:today,selectedState:'ok',cells:[{type:'text',content:text}]},
  });
  expect(saves.slice(1).every(save=>save.session_id===today)).toBe(true);
  expect(writes).toEqual([{selected_state:'ok'}]);
  expect(errors).toEqual([]);
});

test('font swap recomputes original textarea height without changing text or selection',async({page})=>{
 let release!:()=>void;const gate=new Promise<void>(resolve=>{release=resolve;});
 await page.route('**/Excalifont-Regular.woff2',async route=>{await gate;await route.continue();});
 const f=await open(page);const editor=page.locator('textarea.writing-prose').first();
 const text='A long handwritten sentence changes wrapping when its font is ready. '.repeat(45);
 await editor.fill(text);await editor.focus();await editor.evaluate((el:HTMLTextAreaElement)=>el.setSelectionRange(12,25));
 release();await page.evaluate(()=>document.fonts.ready);
 await expect.poll(async()=>{const g=await assertGeometry(page);return g.scroll-g.height;}).toBeLessThanOrEqual(1);
 await expect(editor).toHaveValue(text);expect(await editor.evaluate((el:HTMLTextAreaElement)=>[el.selectionStart,el.selectionEnd])).toEqual([12,25]);expect(f.errors).toEqual([]);
});

for (const width of [320, 390]) test('Writing header keeps the title centered through a round trip at '+width, async ({page}, info) => {
  const {writes,errors} = await open(page, {width, height:568});
  const header = page.locator('.writing-page-header');
  const title = header.getByRole('heading', {name:'写作', exact:true});
  const back = header.getByRole('button', {name:'← 更多', exact:true});
  const mood = header.getByRole('button', {name:'Happy', exact:true});
  await expect(title).toBeVisible();
  for (const control of [back, mood]) {
    await expect(control).toBeInViewport();
    expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  const box = (await header.boundingBox())!, label = (await title.boundingBox())!;
  expect(Math.abs(box.x + box.width / 2 - label.x - label.width / 2)).toBeLessThanOrEqual(1);
  expect(await header.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await info.attach('writing-header-'+width, {body:await page.screenshot(), contentType:'image/png'});
  await back.click();
  await page.getByRole('dialog',{name:'更多'}).getByRole('button',{name:'写作',exact:true}).click();
  await expect(mood).toBeVisible();
  const editor = page.locator('textarea.writing-prose').first();
  const text = 'Keep this draft when returning from Settings.';
  await editor.fill(text);
  await back.click();
  await page.getByRole('dialog',{name:'更多'}).getByRole('button',{name:'设置',exact:true}).click();
  await page.getByRole('button',{name:'返回应用',exact:true}).click();
  await expect(page).toHaveURL(/\/story-workspace\/writing$/);
  await expect(page.getByRole('dialog',{name:'更多'})).toHaveCount(0);
  await expect(mood).toBeVisible();
  await expect(editor).toHaveValue(text);
  await editor.focus();
  await expect(editor).toBeFocused();
  expect(writes).toEqual([]);
  expect(errors).toEqual([]);
});

test.describe('mobile Writing in a wide landscape viewport', () => {
  test.use({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148'});
  test('the visible return button opens More and releases the mood control on close', async ({page}) => {
    const {errors} = await open(page, {width:844, height:390});
    const header = page.locator('.writing-page-header');
    await header.getByRole('button',{name:'← 更多'}).click();
    const dialog = page.getByRole('dialog',{name:'更多'});
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button',{name:'设置',exact:true}).scrollIntoViewIfNeeded();
    await expect(dialog.getByRole('heading',{name:'更多'})).toBeInViewport();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await header.getByRole('button',{name:'Happy',exact:true}).click();
    await expect(page.getByRole('dialog',{name:'How are you feeling today?'})).toBeVisible();
    expect(errors).toEqual([]);
  });
});

async function openSavedNote(page:Page) {
  const {f, errors, saves} = await open(page,{width:1280});
  const editor = page.locator('textarea.writing-prose').first();
  const text = 'Keep the current note and its original ID.';
  await editor.fill(text);
  const saved = () => saves.find(s => s.editor_state?.cells.some(c => c.content === text));
  await expect.poll(() => saved()?.session_id).toBeTruthy();
  return {f, errors, saves, editor, text, id:saved()!.session_id,
    manual:page.getByRole('button',{name:'Save today',exact:true}),
    create:page.getByTitle('New Session',{exact:true})};
}

for (const mode of ['light','dark'] as const) test('manual save failure preserves the original note and can retry in '+mode, async ({page}) => {
  await page.emulateMedia({colorScheme:mode});
  const {f, errors, editor, text, id, manual} = await openSavedNote(page);
  f.allowHttpError(503,'/api/sessions');
  const writes:string[] = [];
  await page.route('**/api/sessions',async route => {
    if (route.request().method() !== 'POST') return route.fallback();
    const body = route.request().postDataJSON();
    writes.push(body.session_id);
    expect(body.editor_state.cells).toContainEqual(expect.objectContaining({content:text}));
    if (writes.length === 1) return route.fulfill({status:503,json:{detail:'fixture failure'}});
    return route.fulfill({json:{success:true}});
  });
  await manual.click();
  const failed = page.getByRole('alert').filter({hasText:'保存失败，请重新保存。'});
  await expect(failed).toBeVisible();
  await expect(editor).toHaveValue(text);
  const colors = await failed.evaluate(el => {
    const s = getComputedStyle(el);
    const brightness = (color:string) => {
      const [r,g,b] = color.match(/\d+/g)!.slice(0,3).map(Number).map(v => v/255)
        .map(c => c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4);
      return .2126*r + .7152*g + .0722*b;
    };
    return {fg:brightness(s.color),bg:brightness(s.backgroundColor)};
  });
  expect(colors.fg > colors.bg).toBe(mode === 'light');
  expect((Math.max(colors.fg,colors.bg)+.05)/(Math.min(colors.fg,colors.bg)+.05)).toBeGreaterThanOrEqual(4.5);
  await manual.click();
  await expect(failed).toHaveCount(0);
  await expect(page.getByRole('status').filter({hasText:'已保存'})).toBeVisible();
  await expect(editor).toHaveValue(text);
  expect(writes).toEqual([id,id]);
  expect(errors).toEqual([]);
});

test('Writing reopens the same note and mood after a failed save, retry and further editing', async ({page}) => {
  const {f, writes, saves, errors} = await open(page);
  const id = 'note_existing_qa';
  const original = '普通日历笔记仍然可见';
  const editor = page.locator('textarea.writing-prose').first();
  const header = page.locator('.writing-page-header');
  const mood = header.getByRole('button',{name:'OK',exact:true});
  const snapshot = (content:string) => ({
    session_id:id,
    editor_state:{id,selectedState:'ok',cells:[{type:'text',content}]},
  });
  await expect(editor).toHaveValue(original);
  await header.getByRole('button',{name:'Happy',exact:true}).click();
  await page.getByRole('dialog').getByRole('button',{name:'OK',exact:true}).click();
  await expect(mood).toBeVisible();
  await expect.poll(() => saves.at(-1),{timeout:10000}).toMatchObject(snapshot(original));
  expect(writes).toEqual([{selected_state:'ok'}]);

  // Keep both attempts offline. Wait for the actual autosave instead of racing its timer.
  const rejected:unknown[] = [];
  let unavailable = true;
  f.allowHttpError(503,'/api/sessions');
  await page.route('**/api/sessions', route => {
    if (!unavailable || route.request().method() !== 'POST') return route.fallback();
    rejected.push(route.request().postDataJSON());
    return route.fulfill({status:503,json:{detail:'Writing fixture storage unavailable'}});
  });
  await page.setViewportSize({width:1280,height:844});
  const manual = page.getByRole('button',{name:'Save today',exact:true});
  await expect(manual).toBeVisible();
  const edited = 'Morning notes. 今天的正文需要在重新打开后保留。';
  await editor.fill(edited);
  await expect.poll(() => rejected.length,{timeout:10000}).toBe(1);
  await manual.click();
  const failed = page.getByRole('alert').filter({hasText:'保存失败，请重新保存。'});
  await expect(failed).toBeVisible();
  await expect(editor).toHaveValue(edited);
  expect(rejected).toMatchObject([snapshot(edited),snapshot(edited)]);
  expect(saves.at(-1)).toMatchObject(snapshot(original));

  unavailable = false;
  await manual.click();
  await expect(failed).toHaveCount(0);
  await expect(page.getByRole('status').filter({hasText:'已保存'})).toBeVisible();
  expect(saves.at(-1)).toMatchObject(snapshot(edited));

  // Return only the last successful POST for this ID, independent of the live editor.
  await page.route('**/api/sessions/'+id, route => {
    const saved = saves.at(-1);
    if (route.request().method() !== 'GET' || saved?.session_id !== id) return route.fallback();
    return route.fulfill({json:{id:saved.session_id,name:saved.name,editor_state:saved.editor_state,
      created_at:'2026-09-28T07:30:00Z',updated_at:'2026-09-28T12:00:00Z'}});
  });
  const reopen = async (content:string) => {
    const read = (path:string) => page.waitForResponse(response =>
      response.request().method() === 'GET' && response.ok() && new URL(response.url()).pathname === path);
    await Promise.all([read('/api/sessions/'+id),read('/api/preferences'),page.reload({waitUntil:'domcontentloaded'})]);
    await expect(editor).toHaveValue(content);
    await expect(mood).toBeVisible();
    await expect(page.getByRole('alert').filter({hasText:'保存失败'})).toHaveCount(0);
  };
  await page.setViewportSize({width:390,height:844});
  await header.getByRole('button',{name:'← 更多',exact:true}).click();
  await page.getByRole('dialog',{name:'更多',exact:true}).getByRole('button',{name:'写作',exact:true}).click();
  await expect(editor).toHaveValue(edited);
  await reopen(edited);
  const continued = edited + ' 接着写完今天的记录。';
  await editor.fill(continued);
  await expect.poll(() => saves.at(-1),{timeout:10000}).toMatchObject(snapshot(continued));
  await reopen(continued);
  expect([...new Set(saves.map(save => save.session_id))]).toEqual([id]);
  expect(writes).toEqual([{selected_state:'ok'}]);
  expect(errors).toHaveLength(1);
  expect(errors[0]).toContain('console: Auto-save failed:');
  expect(errors[0]).toContain('Writing fixture storage unavailable');
});

test('new note retains the previous draft through a failure and edits while a retry is pending', async ({page}) => {
  const {f,errors,editor,text,id,create} = await openSavedNote(page);
  f.allowHttpError(503,'/api/sessions');
  let release!:()=>void;
  const gate = new Promise<void>(resolve => {release = resolve;});
  const writes:string[] = [];
  await page.route('**/api/sessions',async route => {
    if (route.request().method() !== 'POST') return route.fallback();
    const body = route.request().postDataJSON();
    if (body.session_id !== id) return route.fallback();
    writes.push(body.editor_state.cells[0].content);
    if (writes.length === 1) return route.fulfill({status:503,json:{detail:'fixture failure'}});
    if (writes.length === 2) await gate;
    return route.fulfill({json:{success:true}});
  });
  await create.click();
  await expect(page.getByRole('alert').filter({hasText:'保存失败'})).toBeVisible();
  await expect(editor).toHaveValue(text);
  const edited = text + ' Edited during save.';
  try {
    await create.click();
    await expect.poll(() => writes.length).toBe(2);
    await create.click();
    await editor.fill(edited);
  } finally {release();}
  await expect(page.getByRole('alert').filter({hasText:'正文已有更新'})).toBeVisible();
  await expect(editor).toHaveValue(edited);
  expect(writes.filter(value => value === text)).toHaveLength(2);
  await create.click();
  await expect(editor).toHaveValue('');
  expect(writes.at(-1)).toBe(edited);
  expect(errors).toEqual([]);
});

test('a late manual save cannot replace the new entry ID or announce success on the new page', async ({page}) => {
  const {errors,editor,id,manual,create,saves} = await openSavedNote(page);
  let release!:()=>void;
  const gate = new Promise<void>(resolve => {release = resolve;});
  let waiting = false;
  await page.route('**/api/sessions',async route => {
    if (route.request().method() !== 'POST') return route.fallback();
    expect(route.request().postDataJSON().session_id).toBe(id);
    waiting = true;
    await gate;
    return route.fulfill({json:{success:true},headers:{'x-fixture-write':'delayed'}});
  }, {times:1});
  const delayed = page.waitForResponse(r => r.headers()['x-fixture-write'] === 'delayed');
  try {
    await manual.click();
    await expect.poll(() => waiting).toBe(true);
    await create.click();
    await expect(editor).toHaveValue('');
  } finally {release();}
  await (await delayed).finished();
  const fresh = 'This is a separate note.';
  await editor.fill(fresh);
  const next = () => saves.filter(s => s.editor_state?.cells.some(c => c.content === fresh));
  await expect.poll(() => next().length).toBeGreaterThan(0);
  await expect(page.getByRole('status').filter({hasText:'已保存'})).toHaveCount(0);
  const newId = next()[0].session_id;
  expect(newId).toBeTruthy();
  expect(newId).not.toBe(id);
  await manual.click();
  await expect(page.getByRole('status').filter({hasText:'已保存'})).toBeVisible();
  expect(next().map(s => s.session_id)).toEqual([newId,newId]);
  expect(errors).toEqual([]);
});

test('a note with a linked card and empty prose still waits for a successful save before switching', async ({page}) => {
  const {f,errors}=await open(page,{width:390,widgetOnly:true});
  const card=page.getByText('Writing guide',{exact:true});
  await expect(card).toBeVisible();
  f.allowHttpError(503,'/api/sessions');
  let attempts=0;
  await page.route('**/api/sessions',async route=>{
    if(route.request().method()!=='POST')return route.fallback();
    const body=route.request().postDataJSON();
    if(body.session_id!=='note_existing_qa')return route.fallback();
    expect(body.editor_state.cells).toContainEqual(expect.objectContaining({type:'widget',id:'widget'}));
    if(++attempts===1)return route.fulfill({status:503,json:{detail:'fixture failure'}});
    return route.fulfill({json:{success:true}});
  });
  const create=page.getByTitle('New Session',{exact:true});
  await create.click();
  await expect(page.getByRole('alert').filter({hasText:'保存失败'})).toBeVisible();
  await expect(card).toBeVisible();
  await create.click();
  await expect(card).toHaveCount(0);
  await expect(page.locator('textarea.writing-prose').first()).toHaveValue('');
  expect(attempts).toBe(2);
  expect(errors).toEqual([]);
});

test('a late day-change save does not assign yesterday’s choice to a different note', async ({page}) => {
  const {writes,errors,saves} = await open(page);
  const editor = page.locator('textarea.writing-prose').first();
  await expect(editor).toHaveValue('普通日历笔记仍然可见');
  await page.clock.setFixedTime(new Date('2026-09-29T12:00:00Z'));
  let resume!:()=>void, dayId = '';
  const pending = new Promise<void>(resolve => {resume = resolve;});
  await page.route('**/api/sessions', async route => {
    if (route.request().method() !== 'POST') return route.fallback();
    const body = route.request().postDataJSON();
    if (dayId || body.session_id === 'note_existing_qa') return route.fallback();
    dayId = body.session_id;
    await pending;
    await route.fulfill({json:{success:true},headers:{'x-fixture-write':'new-day'}});
  });
  const other = 'selected-separately';
  const created = '2026-09-29T07:30:00Z';
  await page.route('**/api/sessions/'+other, route => route.fulfill({json:{
    id:other, created_at:created, updated_at:created, editor_state:{
      id:other, createdAt:created, selectedState:'happy', cells:[{id:'chosen',type:'text',content:'A different note'}],
      commentors:[], tasks:[], weightPath:[], overlappedPhrases:[], notFoundPhrases:[],
    },
  }}));
  const delayed = page.waitForResponse(r => r.headers()['x-fixture-write'] === 'new-day');
  const header = page.locator('.writing-page-header');
  try {
    await header.getByRole('button',{name:'Happy',exact:true}).click();
    await page.getByRole('dialog').getByRole('button',{name:'OK',exact:true}).click();
    await expect.poll(() => dayId).toBeTruthy();
    await page.evaluate(id => window.dispatchEvent(new CustomEvent('editor:jump-to-cell',{
      detail:{editorSessionId:id,cellId:'chosen'},
    })), other);
    await expect(editor).toHaveValue('A different note');
  } finally {resume();}
  await (await delayed).finished();
  await editor.fill('Still a different note');
  await expect.poll(() => saves.some(save => save.session_id === other
    && save.editor_state?.cells[0].content === 'Still a different note')).toBe(true);
  await expect(header.getByRole('button',{name:'Happy',exact:true})).toBeVisible();
  expect(saves.filter(save => save.session_id === other).at(-1)?.editor_state).toMatchObject({selectedState:'happy'});
  // The held creation was acknowledged by the route above. No second POST may write that blank.
  expect(saves.filter(save => save.session_id === dayId)).toEqual([]);
  expect(writes).toEqual([]);
  expect(errors).toEqual([]);
});
