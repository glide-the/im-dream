// [Sync] 2027-01-02: Verify that only ordinary Chat prepares and sends the ambient Writing note.
// [Sync] 2027-01-02: Verify explicit resends after a saved failure, an unreadable queue and delayed acknowledgement.
// [Sync] 2027-01-01: Verify normal Chat retains the draft and sends once after a Dream confirmation leaves the queue.
// [Sync] 2026-12-20: Check unconfirmed and failed first replies in a linked side chat, including read-only recovery.
// [Sync] 2026-12-19: Retain side drafts and attachments across history refresh, and distinguish replies after a delayed Dream task switch.
// [Sync] 2026-12-19: Restore Web sessions through the OAuth fixture and exercise an independent task sidebar through its public URL.
// [Sync] 2026-11-13: normal Chat first and later requests preserve and clear the submitted MCP selection.
// [Input] Production StoryWorkspaceRouter/ChatView and explicit synthetic session/catalog/history HTTP boundaries.
// [Output] Desktop/narrow retained Chat mount, draft, catalog refresh and prose-before-status evidence.
// [Pos] Provider-free browser qualification; no normal account, database, model or native runtime writes.
// [Sync] 2026-11-09: prove composer availability before history/status, draft continuity, failure recovery and one same-Thread send.
// [Sync] 2026-11-13: qualify the combined Agent/model controls through production ChatView, ChatPanel and retained routing.
// Impact: Chat presentation and fixture preferences change; Thread identity and original send DTO remain.
// Project/Episode, canonical artifacts, Run-private publication, after-turn Hook and PostgreSQL are out of scope.
import {test,expect,type Page} from '@playwright/test';
import {createServer} from 'vite';
import {fileURLToPath} from 'node:url';
import {composerModels,installComposerApi} from './fixtures/chatComposerApi';
import {installWebSession} from './fixtures/webSession';
test.use({screenshot:'only-on-failure'});

let server:Awaited<ReturnType<typeof createServer>>,base:string;
test.beforeEach(async({page})=>{
 await installWebSession(page,base,{id:'1',email:'fixture@example.invalid',display_name:null,avatar_url:null,role:'user',created_at:null});
});

function emptyThreadActivity(path:string){
 if(path.endsWith('/plan'))return {exists:false,plan_mode:'none',slug:null,file_name:null,content:null,updated_at:null};
 if(path.endsWith('/todos'))return {exists:false,source:null,todos:[],truncated:false,updated_at:null};
 if(path.endsWith('/subagents'))return {exists:false,tasks:[],counts:{running:0,completed:0,ended:0,total:0},updated_at:null};
 if(path.endsWith('/task-links')||path.endsWith('/scheduled-tasks'))return {source:null,created:[]};
 if(path.endsWith('/turn-navigation'))return {items:[]};
 if(path.endsWith('/turns'))return {turns:[]};
 return null;
}
test.beforeAll(async()=>{
 server=await createServer({root:fileURLToPath(new URL('../',import.meta.url)),configFile:false,logLevel:'silent',cacheDir:'/tmp/ink-chat-cache-20261103-validation/vite-web-route-real-entry',resolve:{alias:[{find:/^react-native$/,replacement:'react-native-web'}],extensions:['.web.tsx','.tsx','.web.ts','.ts','.web.js','.js','.mjs','.json']},optimizeDeps:{entries:['e2e/fixtures/chat-route-cache.tsx']},server:{host:'127.0.0.1',port:0},plugins:[{name:'chat-route-cache',configureServer(vite){vite.middlewares.use(async(req,res,next)=>{if(!req.url?.startsWith('/story-workspace/'))return next();res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml('/story-workspace/chat','<html><head><link rel="icon" href="data:,"></head><body style="margin:0"><div id="root"></div><script type="module" src="/e2e/fixtures/chat-route-cache.tsx"></script></body></html>'));});}}]});await server.listen();const address=server.httpServer!.address();if(!address||typeof address==='string')throw Error('PORT');base='http://127.0.0.1:'+address.port;
});

for(const width of [1200,390])test(`normal Chat wires Agent and model selection through first and later turns at ${width}px`,async({page},info)=>{
 await page.setViewportSize({width,height:850});
 const errors:string[]=[],unexpected:string[]=[],creates:Record<string,unknown>[]=[],sends:Record<string,unknown>[]=[],modelPatches:Record<string,unknown>[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('console',message=>{if(message.type()==='error')errors.push(message.text()+' '+message.location().url);});
 page.on('requestfailed',request=>{if(request.url().startsWith(base)&&request.failure()?.errorText!=='net::ERR_ABORTED')errors.push(request.url());});
 await installComposerApi(page);
 let model='fixture-model-a',persistedVoice='fixture-writer',created=false,legacy=false,configReads=0;
 const voices=[
  {id:'fixture-writer',deck_id:'fixture-deck',thread_id:'fixture-A',name:'Writer',enabled:true,icon:'brain',color:'blue',system_prompt:'Writer role',is_system:false},
  {id:'fixture-reviewer',deck_id:'fixture-deck',name:'Reviewer',enabled:true,icon:'brain',color:'blue',system_prompt:'Reviewer role',is_system:false},
 ];
 const decks=[{id:'fixture-deck',name:'Writing',enabled:true,is_system:false,agent_type:'chat',agent_type_revision:1,voices},
  {id:'fixture-other-deck',name:'Other',enabled:true,is_system:false,agent_type:'chat',agent_type_revision:1,voices:[{...voices[0],id:'fixture-other-agent',deck_id:'fixture-other-deck',name:'Other Agent'}]}];
 const thread=()=>({id:'fixture-A',title:'Composer conversation',...(legacy?{}:{deck_id:'fixture-deck',voice_id:persistedVoice}),created_at:'2026-11-13T00:00:00Z',updated_at:'2026-11-13T00:00:00Z'});
 await page.route('**/*',async route=>{
  const request=route.request(),url=new URL(request.url()),path=url.pathname;
  const json=(value:unknown)=>route.fulfill({json:value});
  if(url.origin!==base)return route.abort();
  if(path==='/auth/session'||path==='/auth/refresh')return route.fallback();
  if(!path.startsWith('/api/'))return route.continue();
  if(path==='/api/system-config'){
   configReads++;
   if(request.method()==='PUT'){const patch=request.postDataJSON();modelPatches.push(patch);model=patch.model;}
   return json({data:{model,workspace_enabled:false,im_full_access_enabled:false}});
  }
  if(path==='/api/decks/catalog')return json({decks});
  if(path==='/api/claude-plugins/installations')return json({installations:[]});
  if(path==='/api/story-workspace/dream-runs')return json({runs:[]});
  if(path==='/api/claude-agent/threads'){
   if(request.method()==='POST'){creates.push(request.postDataJSON());created=true;return json({thread_id:'fixture-A'});}
   return json({threads:created?[thread()]:[]});
  }
  if(path==='/api/claude-agent'&&request.method()==='POST'){
   const body=request.postDataJSON();sends.push(body);
   // The existing router persists ThreadSelectVoice before starting a selected-Agent turn.
   persistedVoice=body.voiceId??persistedVoice;
   return route.fulfill({contentType:'text/event-stream',body:[
    'data: {"type":"text-start","id":"reply-text"}',
    `data: {"type":"message-metadata","sessionId":"fixture-session","turnId":"fixture-turn-${sends.length}","turnIndex":${sends.length-1}}`,
    `data: {"type":"text-delta","id":"reply-text","delta":"Answer ${sends.length}"}`,
    'data: {"type":"text-end","id":"reply-text"}',
    `data: {"type":"message-final","text":"Answer ${sends.length}","sessionId":"fixture-session"}`,
    'data: {"type":"finish","finishReason":"stop"}','data: [DONE]','',
   ].join('\n\n')});
  }
  if(path.endsWith('/plugin-load-receipt'))return json({thread_id:'fixture-A',deck_id:'fixture-deck',workspace_found:false,receipt:null,launch_manifest:null});
  if(path.endsWith('/messages'))return json({thread:thread(),messages:sends.flatMap((send,index)=>[send.message,{id:`fixture-reply-${index+1}`,role:'assistant',metadata:{turnId:`fixture-turn-${index+1}`,sessionId:'fixture-session',turnIndex:index},parts:[{type:'text',text:`Answer ${index+1}`}]}]),has_more:false,next_cursor:null,latest_message_id:sends.length?`fixture-reply-${sends.length}`:null,unchanged:false});
  if(path.endsWith('/status'))return json({running:false,lifecycle:'idle',turn_count:sends.length,pending_tool_call_ids:[],tool_confirmation_observation:'known'});
  if(path.endsWith('/inputs'))return json({entries:[],local_owner:false});
  const activity=emptyThreadActivity(path);
  if(request.method()==='GET'&&activity)return json(activity);
  if(['/api/gateway/models','/api/storage','/api/claude-agent/skill-commands','/api/claude-mcp/capability','/api/claude-mcp/servers'].includes(path))return route.fallback();
  unexpected.push(path);return route.fulfill({status:503,body:'Unexpected fixture API'});
 });
 await page.goto(base+'/story-workspace/chat');
 const agent=()=>page.getByRole('button',{name:/^Agent and tools:/}),picker=page.getByTestId('model-selector-button'),editor=()=>page.getByRole('textbox',{name:'Chat input'});
 await expect(picker).toContainText('IM Model Alpha');
 await expect(agent()).toHaveCount(1);await expect(page.getByRole('button',{name:'Tools',exact:true})).toHaveCount(0);
 await editor().fill('Help me review this idea');
 await agent().click();await page.getByRole('button',{name:'Select Agent',exact:true}).click();await page.getByRole('option',{name:'Writer',exact:false}).click();
 await expect(agent()).toContainText('Writer');
 await agent().click();await page.getByRole('switch',{name:'Research library'}).click();await page.keyboard.press('Escape');
 await picker.click();await page.getByRole('dialog',{name:'Select model',exact:true}).getByRole('option',{name:/IM Model Beta/}).click();
 await expect(page.getByRole('button',{name:'Send message',exact:true})).toBeEnabled();
 expect(modelPatches).toEqual([{model:'fixture-model-b'}]);await expect(editor()).toHaveText('Help me review this idea');
 await page.getByRole('button',{name:'Send message',exact:true}).click();
 await expect.poll(()=>sends.length).toBe(1);await expect(page.getByText('Answer 1',{exact:true})).toBeVisible();
 expect(creates).toEqual([{deckId:'fixture-deck',voiceId:'fixture-writer'}]);
 expect(sends[0]).toMatchObject({id:'fixture-A',deckId:'fixture-deck',voiceId:'fixture-writer',resume:true,toolChoice:'auto'});
 expect(sends[0]).not.toHaveProperty('model');expect(sends[0].tools).toEqual([{type:'mcp',server_name:'research'}]);
 await expect(picker).toContainText('IM Model Beta');await editor().fill('Please consider a second approach');
 await agent().click();await page.getByRole('button',{name:'Select Agent',exact:true}).click();
 await expect(page.getByRole('option',{name:'Other Agent',exact:false})).toHaveCount(0);
 await expect(page.getByRole('option',{name:'No Agent',exact:false})).toHaveCount(0);
 await page.getByRole('option',{name:'Reviewer',exact:false}).click();await expect(agent()).toContainText('Reviewer');
 await agent().click();const tools=page.getByRole('dialog',{name:'Agent & tools'});
 await expect(tools.getByRole('switch',{name:'Research library'})).toBeChecked();await tools.getByRole('switch',{name:'Research library'}).click();
 await tools.getByRole('radio',{name:'Confirm each step',exact:true}).check();await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'Send message',exact:true}).click();
 await expect.poll(()=>sends.length).toBe(2);await expect(page.getByText('Answer 2',{exact:true})).toBeVisible();
 expect(sends[1].tools).toEqual([]);expect(creates).toHaveLength(1);expect(sends[1]).toMatchObject({id:'fixture-A',deckId:'fixture-deck',voiceId:'fixture-reviewer',resume:true,toolChoice:'manual'});
 await editor().fill('Keep this draft while I browse');
 for(const menu of ['agent','model']){
  if(menu==='agent')await agent().click();else await picker.click();
  // A host route intent can arrive while a portal is open, including a narrow-screen sheet.
  await page.evaluate(()=>{history.pushState({},'','/story-workspace/timeline');dispatchEvent(new PopStateEvent('popstate'));});
  await expect(page.getByText('Timeline fixture',{exact:true})).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  model='fixture-model-a';const readsBefore=configReads;
  await page.getByRole('button',{name:'Navigate chat',exact:true}).click();
  await expect.poll(()=>configReads).toBeGreaterThan(readsBefore);
  await expect(picker).toContainText('IM Model Alpha');await expect(editor()).toHaveText('Keep this draft while I browse');
  await expect(agent()).toContainText('Reviewer');expect(await page.evaluate(()=>window.__routeCache.mounts)).toBe(1);
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(sends).toHaveLength(2);expect(modelPatches).toEqual([{model:'fixture-model-b'}]);expect(unexpected).toEqual([]);expect(errors).toEqual([]);
 await expect(page.getByText('Answer 1',{exact:true})).toHaveCount(1);await expect(page.getByText('Answer 2',{exact:true})).toHaveCount(1);
 await page.screenshot({path:info.outputPath('normal-chat-agent-model.png'),fullPage:true});
 // Legacy Thread metadata still uses the production Voice.thread_id display fallback.
 legacy=true;await page.getByTitle('New chat',{exact:true}).click();
 await page.getByRole('button',{name:'Composer conversation',exact:true}).click();
 await expect(page.getByRole('button',{name:'Send message',exact:true})).toBeVisible();
 await expect(agent()).toContainText('Writer');await agent().click();
 await page.getByRole('button',{name:'Select Agent',exact:true}).click();
 await expect(page.getByRole('option',{name:'Writer',exact:false})).toHaveAttribute('aria-selected','true');
 await expect(page.getByRole('option',{name:'Reviewer',exact:false})).toBeVisible();
 await expect(page.getByRole('option',{name:'Other Agent',exact:false})).toHaveCount(0);
 await page.keyboard.press('Escape');expect(errors).toEqual([]);expect(unexpected).toEqual([]);
});
test.afterAll(async()=>{await server?.close();});
for(const width of [1200,390])for(const failFirst of [false,true])test('retained Chat route and fresh reading at '+width+'px'+(failFirst?' with status retry':''),async({page},testInfo)=>{
 await page.setViewportSize({width,height:800});const calls:string[]=[],errors:string[]=[],unexpected:string[]=[];
 let releaseStatus:()=>void=()=>{},releaseMessages:()=>void=()=>{},statusHeld=true,messagesHeld=true,statusFailed=failFirst;
 const sends:Record<string,unknown>[]=[];
 await installComposerApi(page);
 page.on('pageerror',cause=>errors.push(cause.message));
 page.on('console',message=>{if(message.type()==='error')console.log('CACHE_ROUTE_CONSOLE '+message.text());});
 page.on('response',async response=>{if(response.url().startsWith(base)&&response.status()>=400)console.log('CACHE_ROUTE_HTTP '+response.status()+' '+response.url()+' '+(await response.text().catch(()=>'' )).slice(0,1200));});
 await page.route('**/*',async route=>{
  const url=new URL(route.request().url()),path=url.pathname;
  const json=(value:unknown)=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(value)});
  if(url.origin!==base)return route.abort();
  if(path==='/auth/session'||path==='/auth/refresh')return route.fallback();
  if(!path.startsWith('/api/'))return route.continue();calls.push(path);
  if(path==='/api/claude-agent'&&route.request().method()==='POST'){
   sends.push(route.request().postDataJSON() as Record<string,unknown>);
   return route.fulfill({status:200,contentType:'text/event-stream',body:[
    'data: {"type":"start","messageId":"fixture-reply"}',
    'data: {"type":"text-start","id":"reply-text"}',
    'data: {"type":"text-delta","id":"reply-text","delta":"Continued answer"}',
    'data: {"type":"text-end","id":"reply-text"}',
    'data: {"type":"finish","finishReason":"stop"}','data: [DONE]','',
   ].join('\n\n')});
  }
  if(path==='/api/storage')return json({type:'unknown',supportsDirectUpload:false,isConfigured:false});
  if(path.endsWith('/plugin-load-receipt'))return json({thread_id:'fixture-A',deck_id:null,workspace_found:false,receipt:null,launch_manifest:null});
  if(path==='/api/claude-plugins/installations')return json({installations:[]});
  if(path==='/api/claude-mcp/capability'||path==='/api/claude-mcp/servers')return route.fallback();
  if(path==='/api/decks/catalog')return json({decks:[]});
  if(path==='/api/system-config')return json({data:{model:'fixture-model-a',workspace_enabled:false,im_full_access_enabled:false}});
  if(path==='/api/gateway/models')return json({data:composerModels,defaultModelAlias:'fixture-model-a'});
  if(path==='/api/story-workspace/dream-runs')return json({runs:[]});
  if(path==='/api/claude-agent/threads')return json({threads:[{id:'fixture-A',title:'Existing A',created_at:'2026-11-03T00:00:00Z',updated_at:'2026-11-03T00:00:00Z'}]});
  if(path.endsWith('/messages')){
   if(messagesHeld)await new Promise<void>(resolve=>{releaseMessages=resolve;});
   return json({thread:{id:'fixture-A',title:'Existing A'},messages:[{id:'a1',role:'assistant',parts:[{type:'text',text:'Saved browser answer\n\n'+Array.from({length:40},(_,index)=>'Saved paragraph '+index+'. A complete reading position stays with this conversation.').join('\n\n')}],created_at:'2026-11-03T00:00:00Z'}],has_more:false,next_cursor:null,latest_message_id:'a1',unchanged:false});
  }
  if(path.endsWith('/status')){if(statusHeld)await new Promise<void>(resolve=>{releaseStatus=resolve;});if(statusFailed)return route.fulfill({status:503,contentType:'application/json',body:'{"detail":"Synthetic status outage"}'});return json({running:false,lifecycle:'idle',turn_count:1,pending_tool_call_ids:[],tool_confirmation_observation:'known'});}
  if(path.endsWith('/inputs'))return json({entries:[],local_owner:false});
  if(path==='/api/claude-agent/skill-commands')return json({commands:[]});
  const activity=emptyThreadActivity(path);
  if(route.request().method()==='GET'&&activity)return json(activity);
  unexpected.push(path);return route.fulfill({status:503,body:'Unexpected fixture API'});
 });
 await page.goto(base+'/story-workspace/chat');
 try {await expect(page.getByRole('button',{name:'Existing A',exact:true})).toBeVisible();}
 catch(cause){console.log('CACHE_ROUTE_DIAGNOSTIC '+JSON.stringify({calls,errors,unexpected,body:await page.locator('body').innerText()}));await page.screenshot({path:testInfo.outputPath('initial-route-failure.png')});throw cause;}
 const editor=page.locator('[contenteditable="true"]').first();await editor.fill('Retained draft text');
 await page.getByRole('button',{name:'Navigate timeline',exact:true}).click();await expect(page.getByText('Timeline fixture',{exact:true})).toBeVisible();await expect(page.getByTestId('retained-chat-route')).toBeHidden();
 const deckReads=calls.filter(path=>path==='/api/decks/catalog').length;
 await page.getByRole('button',{name:'Navigate chat',exact:true}).click();await expect(editor).toContainText('Retained draft text');expect(await page.evaluate(()=>window.__routeCache.mounts)).toBe(1);
 await expect.poll(()=>calls.filter(path=>path==='/api/decks/catalog').length).toBeGreaterThan(deckReads);
 await page.getByRole('button',{name:'Existing A',exact:true}).click();
 // History and status remain unresolved: the production composer accepts a draft and blocks Enter.
 await expect.poll(()=>calls.some(path=>path.endsWith('/messages'))).toBe(true);
 await expect(editor).toBeVisible();await editor.fill('Continue this conversation');
 await expect(page.getByRole('button',{name:'Loading conversation…',exact:true})).toBeDisabled();
 const composer=await editor.elementHandle();
 await editor.press('Enter');await expect(editor).toContainText('Continue this conversation');expect(sends).toHaveLength(0);
 messagesHeld=false;releaseMessages();await expect(page.getByTestId('chat-history-preview')).toContainText('Saved browser answer');
 await expect.poll(()=>calls.some(path=>path.endsWith('/status'))).toBe(true);expect(calls.filter(path=>path==='/api/claude-agent').length).toBe(0);
 if(failFirst){
  statusHeld=false;releaseStatus();await expect(page.getByRole('alert')).toContainText('could not');
  await expect(editor).toContainText('Continue this conversation');await editor.press('Enter');expect(sends).toHaveLength(0);
  statusHeld=true;statusFailed=false;
  const statusReads=calls.filter(path=>path.endsWith('/status')).length;
  await page.getByRole('button',{name:'Retry',exact:true}).click();
  await expect.poll(()=>calls.filter(path=>path.endsWith('/status')).length).toBeGreaterThan(statusReads);
 }
 statusHeld=false;releaseStatus();await expect(page.getByTestId('chat-history-preview')).toHaveCount(0);await expect(page.getByText('Saved browser answer',{exact:true})).toBeVisible();
 await expect(editor).toContainText('Continue this conversation');expect(await composer!.evaluate(element=>element.isConnected)).toBe(true);
 await expect(page.getByRole('button',{name:'Send message',exact:true})).toBeEnabled();expect(sends).toHaveLength(0);
 const scroller=page.locator('[data-chat-scroll-region="messages"]');
 console.log('CACHE_ROUTE_GEOMETRY '+JSON.stringify(await scroller.evaluate(element=>({scroll:element.scrollHeight,client:element.clientHeight,body:document.body.scrollHeight,viewport:innerHeight}))));
 await expect.poll(()=>scroller.evaluate(element=>element.scrollHeight>element.clientHeight)).toBe(true);
 await page.evaluate(()=>document.fonts.ready);
 await scroller.evaluate(async element=>{await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));element.scrollTo({top:120,behavior:'instant'});element.dispatchEvent(new Event('scroll'));});
 await expect.poll(()=>scroller.evaluate(element=>Math.abs(element.scrollTop-120))).toBeLessThan(3);
 console.log('CACHE_ROUTE_BEFORE_LEAVE '+JSON.stringify(await scroller.evaluate(element=>({top:element.scrollTop,scroll:element.scrollHeight,client:element.clientHeight}))));
 await page.getByRole('button',{name:'Navigate timeline',exact:true}).click();await page.getByRole('button',{name:'Navigate chat',exact:true}).click();
 console.log('CACHE_ROUTE_AFTER_RETURN '+JSON.stringify(await scroller.evaluate(element=>({top:element.scrollTop,scroll:element.scrollHeight,client:element.clientHeight}))));
 await expect.poll(()=>scroller.evaluate(element=>Math.abs(element.scrollTop-120))).toBeLessThan(3);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);expect(unexpected).toEqual([]);
 await page.screenshot({path:testInfo.outputPath('chat-cache-'+width+'.png')});
 await page.getByRole('button',{name:'Send message',exact:true}).click();await expect.poll(()=>sends.length).toBe(1);
 expect(sends[0].id).toBe('fixture-A');expect(sends[0].resume).toBe(true);
 await expect(page.getByText('Continue this conversation',{exact:true})).toBeVisible();
 expect(errors).toEqual([]);expect(unexpected).toEqual([]);
});

async function installSideTask(page:Page,{unavailable=false,dream=false,relatedTask=''}={}){
 const errors:string[]=[],unexpected:string[]=[],reads:string[]=[];
 const sends:Record<string,unknown>[]=[];
 page.on('pageerror',error=>errors.push(error.message));
 const api=await installComposerApi(page);
 const task='side-task-fixture';
 const thread={id:task,title:'Review the outline',created_at:'2026-11-13T00:00:00Z',updated_at:'2026-11-13T00:00:00Z'};
 const stored={id:'saved-side-answer',role:'assistant',parts:[{type:'text',text:'Original side history'}],created_at:thread.created_at};
 const source={...thread,id:'fixture-dream-source',title:'Dream outline'};
 const link={task_id:'fixture-review',source_thread_id:source.id,thread_id:task,title:thread.title,
   launch_status:'starting',launch_error_code:null,created_at:thread.created_at};
 const sourceReply={...stored,id:'saved-dream-answer',parts:[{type:'text',text:'The outline is ready for review.'}]};
 const prompt='Continue the side review';
 const answer='Side review completed';
 const mainDraft='This draft belongs to the main conversation';
 await page.route('**/*',async route=>{
  const request=route.request(),url=new URL(request.url()),path=url.pathname;
  const json=(value:unknown)=>route.fulfill({json:value});
  if(url.origin!==base)return route.abort();
  if(path==='/auth/session'||path==='/auth/refresh')return route.fallback();
  if(!path.startsWith('/api/'))return route.continue();
  if(path==='/api/claude-agent'&&request.method()==='POST'){
   sends.push(request.postDataJSON());
   // Only the original SSE endpoint supplies the new answer during this turn.
   return route.fulfill({contentType:'text/event-stream',body:relatedTask&&sends.at(-1)?.id===relatedTask?chapterReplyStream:[
    'data: {"type":"start","messageId":"side-reply"}',
    'data: {"type":"text-start","id":"side-text"}',
    'data: {"type":"message-metadata","sessionId":"side-session","turnId":"side-turn","turnIndex":1}',
    'data: {"type":"text-delta","id":"side-text","delta":"Side review "}',
    'data: {"type":"text-delta","id":"side-text","delta":"completed"}',
    'data: {"type":"text-end","id":"side-text"}',
    'data: {"type":"message-final","text":"Side review completed","sessionId":"side-session"}',
    'data: {"type":"finish","finishReason":"stop"}','data: [DONE]','',
   ].join('\n\n')});
  }
  if(request.method()==='GET'){
   if(path==='/api/system-config')return json({data:{model:'fixture-model-a',workspace_enabled:false,im_full_access_enabled:false}});
   if(path==='/api/decks/catalog')return json({decks:[]});
   if(path==='/api/claude-plugins/installations')return json({installations:[]});
   if(path==='/api/story-workspace/dream-runs')return json({runs:[]});
   if(path==='/api/claude-agent/threads')return json({threads:[thread]});
   if(['/api/gateway/models','/api/storage','/api/claude-agent/skill-commands','/api/claude-mcp/capability','/api/claude-mcp/servers'].includes(path))return route.fallback();
   const isSource=dream&&path.startsWith('/api/claude-agent/threads/'+source.id+'/');
   if(isSource||path.startsWith('/api/claude-agent/threads/'+task+'/')||(relatedTask&&path.startsWith('/api/claude-agent/threads/'+relatedTask+'/'))){
    const resource=path.split('/').at(-1)!;
    if(!isSource)reads.push(resource);
    if(resource==='task-links'&&dream)return json(isSource
     ?{source:null,created:[link]}
     :{source:{...link,source_title:source.title},created:[]});
    if(resource==='messages'&&isSource)return json({thread:source,messages:[sourceReply],has_more:false,next_cursor:null,latest_message_id:sourceReply.id,unchanged:false});
    if(resource==='messages' && unavailable)return route.fulfill({status:503,json:{detail:'History temporarily unavailable'}});
    if(resource==='messages')return json({thread,messages:[stored],has_more:false,next_cursor:null,latest_message_id:stored.id,unchanged:false});
    if(resource==='status')return json({running:false,lifecycle:'idle',turn_count:1,pending_tool_call_ids:[],tool_confirmation_observation:'known'});
    if(resource==='inputs')return json({entries:[],local_owner:false});
    if(resource==='plugin-load-receipt')return route.fallback();
    const activity=emptyThreadActivity(path);
    if(activity)return json(activity);
   }
  }
  unexpected.push(request.method()+' '+path);
  return route.fulfill({status:503,body:'Unexpected side task request'});
 });
 return {api,task,thread,stored,link,source,prompt,answer,mainDraft,errors,unexpected,reads,sends,restoreHistory:()=>{unavailable=false;}};
}

for (const kind of ['dream','chat'] as const) {
 test('normal Chat scopes the ambient Writing session for a saved '+kind+' conversation', async ({page}) => {
  const {thread,stored,sends,errors,unexpected,answer}=await installSideTask(page);
  page.on('console',event=>{if(event.type()==='error')errors.push(event.text());});
  page.on('requestfailed',req=>{if(req.failure()?.errorText!=='net::ERR_ABORTED')errors.push(new URL(req.url()).pathname);});
  const saved={...thread,deck_id:'story-deck',voice_id:'writer'};
  const voice={id:'writer',deck_id:'story-deck',name:'Writer',enabled:true,icon:'brain',color:'blue',system_prompt:'Writer',is_system:false};
  await page.route(url=>url.pathname==='/api/decks/catalog',route=>route.fulfill({json:{decks:[
   {id:'story-deck',name:'Story',enabled:true,is_system:false,agent_type:kind,agent_type_revision:1,voices:[voice]},
  ]}}));
  await page.route(url=>url.pathname==='/api/claude-agent/threads',route=>route.fulfill({json:{threads:[saved]}}));
  await page.route(url=>url.pathname==='/api/claude-agent/threads/'+thread.id+'/messages',
   route=>route.fulfill({json:sideHistory(saved,[stored])}));
  await page.goto(base+'/story-workspace/chat?lang=zh&with-note');
  await page.getByRole('button',{name:thread.title,exact:true}).click();
  const editor=page.getByRole('textbox',{name:'聊天输入'});
  await expect(page.getByText('Original side history',{exact:true})).toBeVisible();
  await editor.fill('请缩短首集。');
  await page.getByRole('button',{name:'发送消息'}).click();
  await expect(page.getByText(answer,{exact:true})).toBeVisible();
  expect(sends).toHaveLength(1);
  expect(sends[0]).toMatchObject({id:thread.id,deckId:'story-deck',voiceId:'writer',resume:true});
  if(kind==='dream')expect(sends[0]).not.toHaveProperty('editor_state');
  else expect(sends[0].editor_state).toEqual({id:'fixture-note'});
  expect(await page.evaluate(()=>window.__routeCache.noteSaves)).toBe(kind==='dream'?0:1);
  expect(unexpected).toEqual([]);
  expect(errors).toEqual([]);
 });
}

for (const unknown of [false,true]) {
 test('normal Chat handles a workflow refusal with outcome_unknown='+unknown, async ({page}) => {
  const {thread,sends,unexpected,answer}=await installSideTask(page);
  const prompt='请确认项目。';
  let attempts=0;
  let rejectedId='';
  await page.route(url=>url.pathname==='/api/claude-agent',route=>{
   if(++attempts>1)return route.fallback();
   rejectedId=route.request().postDataJSON().message.id;
   return route.fulfill({status:403,json:{detail:{error_code:'DELEGATION_WORKFLOW_CONTEXT_DENIED',outcome_unknown:unknown}}});
  });
  await page.goto(base+'/story-workspace/chat?lang=zh');
  await page.getByRole('button',{name:thread.title,exact:true}).click();
  const editor=page.getByRole('textbox',{name:'聊天输入'});
  await expect(page.getByText('Original side history',{exact:true})).toBeVisible();
  await editor.fill(prompt);
  await page.getByRole('button',{name:'发送消息'}).click();
  const alert=page.getByRole('alert');
  await expect(alert).toContainText(unknown?'消息处理未完成':'本次消息未发送');
  await expect(editor).toHaveText(prompt);
  await expect(page.getByRole('button',{name:'重新加载对话'})).toBeVisible();
  expect(attempts).toBe(1);
  if(!unknown){
   expect(rejectedId).toBeTruthy();
   await expect(page.locator('[data-chat-message-id="'+rejectedId+'"]')).toHaveCount(0);
   await page.getByRole('button',{name:'重新加载对话'}).click();
   await expect(alert).toHaveCount(0);
   await expect(editor).toHaveText(prompt);
   expect(attempts).toBe(1);
   await page.getByRole('button',{name:'发送消息'}).click();
   await expect(page.getByText(answer,{exact:true})).toBeVisible();
   expect(sends).toHaveLength(1);
   expect(attempts).toBe(2);
  }
  expect(unexpected).toEqual([]);
 });
}

test('normal Chat recovers a saved unanswered input after an unclassified stream error', async ({page}) => {
 const {thread,stored,sends,errors,unexpected,answer} = await installSideTask(page);
 const path = '/api/claude-agent/threads/'+thread.id;
 const prompt = '再修改一下这段。';
 let firstId: string | undefined;
 page.on('console', event => { if (event.type()==='error') errors.push(event.text()); });
 await page.route(url => url.pathname===path+'/inputs', route => route.fulfill({json:{
  local_owner:false,remote_running:false,entries:firstId ? [{
   message_id:firstId,thread_id:thread.id,queue_sequence:'2',status:'failed',revision:4,
   dispatch_turn_id:'failed-turn',created_at:thread.created_at,text:prompt,
  }] : [],
 }}));
 await page.route(url => url.pathname===path+'/messages', route => {
  const history = firstId ? [stored,{...stored,id:firstId,role:'user',parts:[{type:'text',text:prompt}]}] : [stored];
  return route.fulfill({json:sideHistory(thread,history)});
 });
 await page.route(url => url.pathname==='/api/claude-agent', route => {
  if (firstId || route.request().method()!=='POST') return route.fallback();
  firstId = route.request().postDataJSON().message.id;
  return route.fulfill({contentType:'text/event-stream', body:[
   'data: {"type":"error","errorText":"private diagnostic"}',
   'data: {"type":"finish","finishReason":"error"}','',
  ].join('\n\n')});
 });
 await page.goto(base+'/story-workspace/chat?lang=zh');
 await page.getByRole('button',{name:thread.title,exact:true}).click();
 const editor = page.getByRole('textbox',{name:'聊天输入'});
 const send = page.getByRole('button',{name:'发送消息'});
 await editor.fill(prompt);
 await send.click();
 const error = page.locator('[data-chat-turn-error]');
 await expect(error).toContainText('这条消息未收到回复');
 await expect(error).not.toContainText('private diagnostic');
 await expect(error.getByRole('button')).toHaveCount(0);
 await expect(page.locator('[data-chat-message-id="'+firstId+'"]')).toHaveCount(1);
 await expect(editor).toHaveText(prompt);
 expect(sends).toHaveLength(0);
 await send.click();
 await expect(page.getByText(answer,{exact:true})).toBeVisible();
 await expect(error).toHaveCount(0);
 expect(sends).toHaveLength(1);
 expect(sends[0]).toMatchObject({id:thread.id,resume:true,message:{id:expect.any(String),parts:[{type:'text',text:prompt}]}});
 expect((sends[0].message as {id:string}).id).not.toBe(firstId);
 expect(unexpected).toEqual([]);
 expect(errors).toEqual([]);
});

for (const accepted of [true,false]) {
 test('normal Chat recovers a late queue result before retry with accepted='+accepted, async ({page}) => {
  const {thread,sends,errors,unexpected,answer} = await installSideTask(page);
  const path = '/api/claude-agent/threads/'+thread.id;
  const prompt = '继续这段对话。';
  let firstId: string | undefined;
  let receipt: 'missing'|'unavailable'|'ready' = 'missing';
  await page.route(url => url.pathname===path+'/inputs', route => {
   if (receipt==='unavailable') return route.fulfill({json:{}});
   const entries = receipt==='ready' && accepted ? [{
    message_id:firstId,thread_id:thread.id,queue_sequence:'2',status:'failed',revision:4,
    dispatch_turn_id:'failed-turn',created_at:thread.created_at,text:prompt,
   }] : [];
   return route.fulfill({json:{local_owner:false,remote_running:false,entries}});
  });
  await page.route(url => url.pathname==='/api/claude-agent', route => {
   if (firstId || route.request().method()!=='POST') return route.fallback();
   firstId = route.request().postDataJSON().message.id;
   return route.fulfill({contentType:'text/event-stream',body:'data: {"type":"error","errorText":"fixture"}\n\n'});
  });
  await page.goto(base+'/story-workspace/chat?lang=zh');
  await page.getByRole('button',{name:thread.title,exact:true}).click();
  const editor = page.getByRole('textbox',{name:'聊天输入'});
  const send = page.getByRole('button',{name:'发送消息'});
  await editor.fill(prompt);
  await send.click();
  await expect(page.getByRole('button',{name:'重新加载对话'})).toBeVisible();
  await expect(editor).toHaveText(prompt);
  await expect(send).toBeEnabled();
  receipt = 'unavailable';
  await send.click();
  await expect(page.locator('.chat-input-queue-error')).toBeVisible();
  await expect(editor).toHaveText(prompt);
  expect(sends).toHaveLength(0);
  receipt = 'ready';
  await send.click();
  await expect(page.getByText(answer,{exact:true})).toBeVisible();
  await expect(page.locator('.chat-input-queue-error')).toHaveCount(0);
  expect(sends).toHaveLength(1);
  const retry = sends[0].message as {id:string};
  if (accepted) expect(retry.id).not.toBe(firstId);
  else expect(retry.id).toBe(firstId);
  await expect(page.locator('[data-chat-message-id="'+firstId+'"]')).toHaveCount(1);
  expect(unexpected).toEqual([]);
  expect(errors).toEqual([]);
 });
}

for (const outcome of ['consumed', 'failed'] as const) {
 test('normal Chat resumes the same conversation after Dream confirmation is '+outcome, async ({page}) => {
  const {thread, stored, sends, errors, unexpected, answer} = await installSideTask(page);
  const path = '/api/claude-agent/threads/'+thread.id;
  const entry = {message_id:'confirmation-1', thread_id:thread.id, queue_sequence:'2',
   dispatch_turn_id:'confirmation-turn', created_at:thread.created_at, text:'Confirmation'};
  let settled = false;
  page.on('console', message => { if (message.type()==='error') errors.push(message.text()); });
  page.on('requestfailed', request => {
   if (request.url().startsWith(base) && request.failure()?.errorText!=='net::ERR_ABORTED') errors.push(request.url());
  });
  await page.route(url => url.pathname===path+'/inputs', route => {
   if (route.request().method()!=='GET') return route.fallback();
   return route.fulfill({json:{local_owner:false,remote_running:!settled,entries:[
    {...entry,status:settled ? outcome : 'dispatching',revision:settled ? 4 : 3},
   ]}});
  });
  const reply = {...stored,metadata:{turnId:entry.dispatch_turn_id,turnStatus:outcome==='consumed'?'completed':'cancelled'}};
  await page.route(url => url.pathname===path+'/messages', route => route.fulfill({json:sideHistory(thread,[reply])}));
  await page.goto(base+'/story-workspace/chat?lang=zh');
  await page.getByRole('button',{name:thread.title,exact:true}).click();
  const editor = page.getByRole('textbox',{name:'聊天输入'});
  const send = page.getByRole('button',{name:'发送消息'});
  const busy = page.getByText('此对话正在其他端处理，输入已保留，请稍后继续。');
  const draft = '接下来请继续修改第二段。';
  await expect(busy).toBeVisible();
  await editor.fill(draft);
  await editor.press('Enter');
  await expect(send).toBeDisabled();
  await expect(editor).toHaveText(draft);
  settled = true;
  await expect(busy).toHaveCount(0);
  await expect(send).toBeEnabled();
  await expect(editor).toHaveText(draft);
  expect(sends).toHaveLength(0);
  await send.click();
  await expect(page.getByText(answer,{exact:true})).toBeVisible();
  await expect(editor).toHaveText('');
  expect(sends).toHaveLength(1);
  expect(sends[0]).toMatchObject({id:thread.id,resume:true,message:{parts:[{type:'text',text:draft}]}});
  expect(unexpected).toEqual([]);
  expect(errors).toEqual([]);
 });
}

for(const width of [1200,390])test('side task deep link keeps an independent conversation and the main draft at '+width+'px',async({page},info)=>{
 await page.setViewportSize({width,height:800});
 const {api,task,thread,prompt,answer,mainDraft,errors,unexpected,reads,sends,restoreHistory}=await installSideTask(page,{unavailable:width===390});
 const chat=base+'/story-workspace/chat';
 const retained='lang=en&source=outline#review';
 await page.goto(chat+'?task_thread='+task+'&'+retained);
 const side=page.getByRole('complementary',{name:'Open in side chat',exact:true});
 const close=side.getByRole('button',{name:'Close side chat',exact:true});
 const editor=side.getByRole('textbox',{name:'Chat input'});
 const send=side.getByRole('button',{name:'Send message',exact:true});
 const main=page.locator('.chat-home__composer').getByRole('textbox',{name:'Chat input'});
 if(width===390){
  const retry=side.getByRole('button',{name:'Retry',exact:true});
  await expect(retry).toBeVisible();
  await retry.click();
  await expect.poll(()=>reads.filter(name=>name==='messages').length).toBeGreaterThanOrEqual(2);
  await expect(retry).toBeVisible();
  expect(sends).toEqual([]);
  restoreHistory();
  await retry.click();
 }
 await expect(side.getByText(thread.title,{exact:true})).toBeVisible();
 await expect(side.getByText('Original side history',{exact:true})).toBeVisible();
 expect(reads).toEqual(expect.arrayContaining(['messages','status']));
 await expect(close).toBeInViewport({ratio:1});
 await expect(editor).toBeInViewport({ratio:1});
 // Narrow screens can present the side task over the main composer. Enter the
 // main draft while both panes are available, then return to the original size.
 if(width===390)await page.setViewportSize({width:1200,height:800});
 await main.fill(mainDraft);
 await expect(main).toHaveText(mainDraft);
 if(width===390)await page.setViewportSize({width,height:800});
 if(width===390){
  await expect(page.locator('.chat-view > main')).toBeHidden();
  await expect(page.getByRole('textbox',{name:'Chat input'})).toHaveCount(1);
  expect(await side.evaluate((node: HTMLElement)=>node.offsetWidth===node.parentElement!.clientWidth)).toBe(true);
 }else{
  await expect(main).toBeInViewport({ratio:1});
 }
 await editor.fill(prompt);
 await expect(editor).toHaveText(prompt);
 await expect(send).toBeEnabled();
 for(const control of [close,editor,send]){
  await expect(control).toBeInViewport({ratio:1});
  await expect.poll(()=>control.evaluate(node=>{
   const rect=node.getBoundingClientRect();
   return node.contains(document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2));
  })).toBe(true);
 }
 await page.screenshot({path:info.outputPath('task-side-draft-'+width+'.png')});
 const target=(await close.boundingBox())!;
 expect(Math.min(target.width,target.height)).toBeGreaterThanOrEqual(44);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(sends).toHaveLength(0);
 await send.click();
 await expect(side.getByText(prompt,{exact:true})).toBeVisible();
 await expect(side.getByText(answer,{exact:true})).toBeVisible();
 await expect(side.getByText('Original side history',{exact:true})).toHaveCount(1);
 await expect(editor).toHaveText('');
 await page.screenshot({path:info.outputPath('task-side-chat-'+width+'.png')});
 await close.click();
 await expect(side).toHaveCount(0);
 await expect.poll(()=>page.evaluate(()=>Boolean(document.activeElement?.closest('.chat-view > main')))).toBe(true);
 await expect(page).toHaveURL(chat+'?'+retained);
 await expect(main).toBeInViewport({ratio:1});
 await expect(main).toHaveText(mainDraft);
 await expect(page.getByText(answer,{exact:true})).toHaveCount(0);
 expect(await page.evaluate(()=>window.__routeCache.mounts)).toBe(1);
 expect(sends).toHaveLength(1);
 expect(sends[0]).toMatchObject({id:task,resume:true,message:{role:'user',parts:[{type:'text',text:prompt}]}});
 expect(JSON.stringify(sends)).not.toContain(mainDraft);
 expect(api.modelPatches).toEqual([]);
 expect(api.mcpPatches).toEqual([]);
 expect(errors).toEqual([]);
 expect(unexpected).toEqual([]);
});

test('Dream task opens from its saved reply in a narrow desktop column and returns to the original composer',async({page},info)=>{
 await page.setViewportSize({width:1200,height:800});
 const {task,thread,prompt,answer,mainDraft,reads,sends,errors,unexpected}=await installSideTask(page,{dream:true});
 const url=base+'/story-workspace/dream?run=fixture-outline';
 await page.goto(url);
 const host=page.locator('.story-workspace-dream-thread-chat[data-thread-id="fixture-dream-source"]');
 const primary=host.locator(':scope > [data-chat-preview-container]');
 const main=primary.getByRole('textbox',{name:'Chat input',exact:true});
 const created=primary.getByRole('region',{name:'Tasks created by this conversation',exact:true});
 const open=created.getByRole('button',{name:'Open chat',exact:true});
 await expect(primary.getByText('The outline is ready for review.',{exact:true})).toBeVisible();
 await expect(created).toContainText(thread.title);
 await main.fill(mainDraft);
 await expect(main).toHaveText(mainDraft);
 const original=await main.elementHandle();
 await open.click();
 const side=host.getByRole('complementary',{name:'Open in side chat',exact:true});
 const close=side.getByRole('button',{name:'Close side chat',exact:true});
 const editor=side.getByRole('textbox',{name:'Chat input',exact:true});
 await expect(side.getByText('Original side history',{exact:true})).toBeVisible();
 await expect(primary).toBeHidden();
 await expect(host.getByRole('textbox',{name:'Chat input'})).toHaveCount(1);
 await expect(close).toBeInViewport({ratio:1});
 await expect(editor).toBeInViewport({ratio:1});
 expect(await side.evaluate((node: HTMLElement)=>node.offsetWidth===node.parentElement!.clientWidth&&node.offsetWidth===390)).toBe(true);
 expect(reads).toEqual(expect.arrayContaining(['messages','status']));
 expect(sends).toEqual([]);
 await editor.fill(prompt);
 const send=side.getByRole('button',{name:'Send message',exact:true});
 await expect(send).toBeInViewport({ratio:1});
 await send.click();
 await expect(side.getByText(prompt,{exact:true})).toBeVisible();
 await expect(side.getByText(answer,{exact:true})).toBeVisible();
 expect(sends).toHaveLength(1);
 expect(sends[0]).toMatchObject({id:task,resume:true,message:{role:'user',parts:[{type:'text',text:prompt}]}});
 expect(JSON.stringify(sends)).not.toContain(mainDraft);
 await page.screenshot({path:info.outputPath('dream-side-column.png')});
 await close.click();
 await expect(side).toHaveCount(0);
 await expect(main).toBeInViewport({ratio:1});
 await expect(main).toHaveText(mainDraft);
 expect(await original!.evaluate(node=>node.isConnected)).toBe(true);
 await expect(open).toBeFocused();
 await expect(page).toHaveURL(url);
 await expect(primary.getByText(answer,{exact:true})).toHaveCount(0);
 expect(sends).toHaveLength(1);
 expect(errors).toEqual([]);
 expect(unexpected).toEqual([]);
});

// Both hosts use their real editors, navigation and SSE transport, with isolated history, task links and storage.
function sideHistory(thread:{id:string},messages:{id:string}[]){
 return {thread,messages,has_more:false,next_cursor:null,latest_message_id:messages.at(-1)!.id,unchanged:false};
}

for(const launch of ['starting','failed'] as const)test('side task reload checks the first reply without resending when '+launch,async({page},info)=>{
 // Freeze the sidebar's periodic refresh so only the visible Reload action can pick up the reply.
 await page.clock.install({time:new Date('2026-12-20T00:00:00Z')});
 await page.clock.pauseAt(new Date('2026-12-20T00:00:01Z'));
 await page.emulateMedia({colorScheme:launch==='starting'?'light':'dark'});
 await page.setViewportSize({width:launch==='starting'?390:1200,height:800});
 const {task,thread,stored,source,link,prompt,errors,unexpected,sends}=await installSideTask(page);
 const path='/api/claude-agent/threads/'+task;
 const initial={id:'side-question',role:'user',parts:[{type:'text',text:thread.title}],created_at:thread.created_at};
 const relation={...link,source_title:source.title,launch_status:launch,launch_error_code:launch==='failed'?'TASK_SESSION_LAUNCH_FAILED':null};
 // After an explicit failure another client can continue the same conversation.
 const continued={...initial,id:'side-continuation',parts:[{type:'text',text:'Please continue the review.'}]};
 const recovered=launch==='failed'?[initial,continued,stored]:[initial,stored];
 let published=false;
 const historyReads:(string|null)[]=[];
 await page.route(url=>url.origin===base&&url.pathname.startsWith(path+'/'),route=>{
  const request=route.request(),resource=new URL(request.url()).pathname;
  if(request.method()!=='GET')return route.fallback();
  if(resource===path+'/task-links')return route.fulfill({json:{source:relation,created:[]}});
  if(resource===path+'/messages'){
   historyReads.push(new URL(request.url()).searchParams.get('known_latest_message_id'));
   return route.fulfill({json:sideHistory(thread,published?recovered:[initial])});
  }
  if(resource===path+'/status')return route.fulfill({json:{running:false,lifecycle:'idle',turn_count:published?1:0,pending_tool_call_ids:[],tool_confirmation_observation:'known'}});
  return route.fallback();
 });
 await page.goto(base+'/story-workspace/chat?task_thread='+task+'&lang=en');
 const side=page.getByRole('complementary',{name:'Open in side chat',exact:true});
 const status=side.getByRole('status').filter({hasText:/First reply status is unconfirmed|The first reply could not start/});
 await expect(status).toContainText(launch==='failed'?'The first reply could not start':'First reply status is unconfirmed');
 const editor=side.getByRole('textbox',{name:'Chat input',exact:true});
 await editor.fill(prompt);
 const reload=status.getByRole('button',{name:'Reload',exact:true});
 await expect(reload).toBeInViewport({ratio:1});
 const geometry=await reload.evaluate(button=>{
  const style=getComputedStyle(button),rect=button.getBoundingClientRect();
  return {width:rect.width,height:rect.height,background:style.backgroundColor,
   border:style.borderTopWidth,decoration:style.textDecorationLine,
   font:style.fontSize,parentFont:getComputedStyle(button.parentElement!).fontSize};
 });
 expect(geometry.width).toBeGreaterThanOrEqual(44);
 expect(geometry.height).toBeGreaterThanOrEqual(44);
 expect(geometry).toMatchObject({background:'rgba(0, 0, 0, 0)',border:'0px',decoration:'underline',font:geometry.parentFont});
 await page.screenshot({path:info.outputPath('side-task-first-reply-'+launch+'.png')});
 await editor.press('Shift+Tab');
 await expect(reload).toBeFocused();
 await expect(reload).toHaveCSS('outline-width','2px');
 await expect(reload).toHaveCSS('outline-style','solid');
 await page.screenshot({path:info.outputPath('side-task-focused-'+launch+'.png')});
 const before=historyReads.length;
 published=true;
 const checked=page.waitForResponse(response=>new URL(response.url()).pathname===path+'/status' && response.ok());
 await reload.click();
 await checked;
 // A single hydration checks the latest message again after the runtime status read.
 await expect.poll(()=>historyReads.slice(before)).toEqual([null,stored.id]);
 // Flush the normal Chat subscription (100 ms), still before the 2 s idle read.
 await page.clock.runFor(250);
 await expect(side.getByText('Original side history',{exact:true})).toBeVisible();
 expect(historyReads.slice(before)).toEqual([null,stored.id]);
 await expect(status).toHaveCount(0);
 await expect(editor).toHaveText(prompt);
 await side.getByRole('button',{name:'Close side chat',exact:true}).click();
 await expect(side).toHaveCount(0);
 expect(sends).toEqual([]);
 expect(errors).toEqual([]);
 expect(unexpected).toEqual([]);
});

test('side task history refresh preserves the focused draft and sends it once to the same task',async({page})=>{
 await page.setViewportSize({width:390,height:800});
 const {task,thread,stored,prompt,answer,errors,unexpected,sends}=await installSideTask(page);
 const update='The outline now includes the final chapter.';
 const added={...stored,id:'saved-extra-chapter',parts:[{type:'text',text:update}]};
 let published=false;
 await page.route(url=>url.pathname==='/api/claude-agent/threads/'+task+'/messages',route=>{
  if(!published)return route.fallback();
  return route.fulfill({json:sideHistory(thread,[stored,added])});
 });
 await page.goto(base+'/story-workspace/chat?task_thread='+task);
 const side=page.getByRole('complementary',{name:'Open in side chat',exact:true});
 const editor=side.getByRole('textbox',{name:'Chat input',exact:true});
 await expect(side.getByText('Original side history',{exact:true})).toBeVisible();
 await editor.fill(prompt);
 await expect(editor).toBeFocused();
 await expect(editor).toHaveText(prompt);
 const original=await editor.elementHandle();
 published=true;
 await expect(side.getByText(update,{exact:true})).toBeVisible();
 await expect(side.getByText('Original side history',{exact:true})).toHaveCount(1);
 expect(await original!.evaluate(node=>node.isConnected)).toBe(true);
 await expect(editor).toBeFocused();
 await expect(editor).toHaveText(prompt);
 expect(sends).toHaveLength(0);
 await page.keyboard.press('Enter');
 await expect(side.getByText(prompt,{exact:true})).toBeVisible();
 await expect(side.getByText(answer,{exact:true})).toBeVisible();
 await expect(side.getByText(update,{exact:true})).toHaveCount(1);
 await expect(editor).toHaveText('');
 expect(sends).toHaveLength(1);
 expect(sends[0]).toMatchObject({id:task,resume:true,message:{role:'user',parts:[{type:'text',text:prompt}]}});
 expect(errors).toEqual([]);
 expect(unexpected).toEqual([]);
});

test('Dream keeps the newly opened task and its send target when the previous task recovers late',async({page})=>{
 await page.setViewportSize({width:1200,height:800});
 const other='side-task-final-chapter';
 const {task,thread,stored,link,source,prompt,answer,mainDraft,errors,unexpected,sends}=await installSideTask(page,{dream:true,relatedTask:other});
 const next={...thread,id:other,title:'Check the final chapter'};
 const child={...link,task_id:'fixture-final-chapter',source_thread_id:task,thread_id:other,title:next.title};
 const nextText='The ending is ready for comments.';
 const nextMessage={...stored,id:'saved-final-chapter',parts:[{type:'text',text:nextText}]};
 const nextDraft='Please check the last paragraph';
 const path='/api/claude-agent/threads/';
 await page.route(url=>url.pathname===path+task+'/task-links',route=>route.fulfill({json:{source:{...link,source_title:source.title},created:[child]}}));
 await page.route(url=>url.pathname===path+other+'/task-links',route=>route.fulfill({json:{source:{...child,source_title:thread.title},created:[]}}));
 await page.route(url=>url.pathname===path+other+'/messages',route=>route.fulfill({json:sideHistory(next,[nextMessage])}));
 const savedPrompt={...stored,id:'review-question',role:'user',parts:[{type:'text',text:prompt}]};
 const savedAnswer={...stored,id:'side-reply',parts:[{type:'text',text:answer}]};
 let release!:()=>void;
 const blocked=new Promise<void>(resolve=>{release=resolve;});
 const finalProbe=(url:URL)=>url.pathname===path+task+'/messages'&&url.searchParams.get('known_latest_message_id')===savedAnswer.id;
 let pending=false;
 await page.route(url=>url.pathname===path+task+'/messages',async route=>{
  if(!sends.length)return route.fallback();
  // Hold the final idle-history probe, after the original turn has already finished streaming.
  if(finalProbe(new URL(route.request().url()))){pending=true;await blocked;}
  await route.fulfill({json:sideHistory(thread,[stored,savedPrompt,savedAnswer])});
 });
 try{
  await page.goto(base+'/story-workspace/dream?run=fixture-outline');
  const host=page.locator('.story-workspace-dream-thread-chat');
  const primary=host.locator(':scope > [data-chat-preview-container]');
  const main=primary.getByRole('textbox',{name:'Chat input',exact:true});
  const created={name:'Tasks created by this conversation',exact:true};
  const open={name:'Open chat',exact:true};
  await main.fill(mainDraft);
  await primary.getByRole('region',created).getByRole('button',open).click();
  const side=host.getByRole('complementary',{name:'Open in side chat',exact:true});
  const editor=side.getByRole('textbox',{name:'Chat input',exact:true});
  const send=side.getByRole('button',{name:'Send message',exact:true});
  await expect(side.getByText('Original side history',{exact:true})).toBeVisible();
  await editor.fill(prompt);
  await send.click();
  await expect(side.getByText(answer,{exact:true})).toBeVisible();
  await expect.poll(()=>pending).toBe(true);
  expect(sends).toHaveLength(1);
  expect(sends[0]).toMatchObject({id:task,resume:true,message:{role:'user',parts:[{type:'text',text:prompt}]}});
  const tasks=side.getByRole('region',created);
  await expect(tasks).toContainText(next.title);
  await tasks.getByRole('button',open).click();
  await expect(side.getByText(nextText,{exact:true})).toBeVisible();
  await editor.fill(nextDraft);
  await expect(editor).toBeFocused();
  const received=page.waitForResponse(response=>finalProbe(new URL(response.url())));
  release();
  expect(await (await received).finished()).toBeNull();
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  await expect(side.locator('strong').filter({hasText:next.title})).toBeVisible();
  await expect(side.getByText(nextText,{exact:true})).toBeVisible();
  await expect(side.getByText('Original side history',{exact:true})).toHaveCount(0);
  await expect(side.getByText(answer,{exact:true})).toHaveCount(0);
  await expect(editor).toBeFocused();
  await expect(editor).toHaveText(nextDraft);
  await send.click();
  await expect(side.getByText(nextDraft,{exact:true})).toBeVisible();
  await expect(side.getByText(chapterAnswer,{exact:true})).toBeVisible();
  await expect(side.getByText(answer,{exact:true})).toHaveCount(0);
  await expect(side.getByText(nextText,{exact:true})).toHaveCount(1);
  expect(sends).toHaveLength(2);
  expect(sends[1]).toMatchObject({id:other,resume:true,message:{role:'user',parts:[{type:'text',text:nextDraft}]}});
  await side.getByRole('button',{name:'Close side chat',exact:true}).click();
  await expect(main).toHaveText(mainDraft);
  expect(errors).toEqual([]);
  expect(unexpected).toEqual([]);
 }finally{release();}
});

const chapterAnswer='The last paragraph closes the chapter.';
const chapterReplyStream=[
 'data: {"type":"start","messageId":"chapter-reply"}',
 'data: {"type":"text-start","id":"chapter-text"}',
 'data: {"type":"message-metadata","sessionId":"chapter-session","turnId":"chapter-turn","turnIndex":1}',
 'data: {"type":"text-delta","id":"chapter-text","delta":"The last paragraph "}',
 'data: {"type":"text-delta","id":"chapter-text","delta":"closes the chapter."}',
 'data: {"type":"text-end","id":"chapter-text"}',
 'data: {"type":"message-final","text":"The last paragraph closes the chapter.","sessionId":"chapter-session"}',
 'data: {"type":"finish","finishReason":"stop"}','data: [DONE]','',
].join('\n\n');

test('side task history refresh retains a local attachment until removal and sends only the remaining draft',async({page})=>{
 await page.setViewportSize({width:390,height:800});
 const {task,thread,stored,prompt,answer,errors,unexpected,sends}=await installSideTask(page);
 const update='The reviewer added a note about the ending.';
 const added={...stored,id:'saved-review-note',parts:[{type:'text',text:update}]};
 const filename='outline-note.txt';
 const uploads:string[]=[];
 let published=false;
 await page.route(url=>url.pathname==='/api/claude-agent/threads/'+task+'/messages',route=>{
  if(!published)return route.fallback();
  return route.fulfill({json:sideHistory(thread,[stored,added])});
 });
 await page.route(base+'/api/storage/upload',route=>{
  if(route.request().method()!=='POST')return route.fallback();
  uploads.push(route.request().headers()['content-type']);
  return route.fulfill({json:{key:'fixture/'+filename}});
 });
 await page.goto(base+'/story-workspace/chat?task_thread='+task);
 const side=page.getByRole('complementary',{name:'Open in side chat',exact:true});
 const editor=side.getByRole('textbox',{name:'Chat input',exact:true});
 const send=side.getByRole('button',{name:'Send message',exact:true});
 const remove=side.getByRole('button',{name:'Delete file '+filename,exact:true});
 await expect(side.getByText('Original side history',{exact:true})).toBeVisible();
 await editor.fill(prompt);
 await expect(send).toBeEnabled();
 await side.locator('.ai-input-dock > input[type=file]').setInputFiles({
  name:filename,mimeType:'text/plain',buffer:Buffer.from('A local note to remove before sending.'),
 });
 await expect(remove).toBeEnabled();
 await expect(send).toBeEnabled();
 expect(uploads).toEqual([expect.stringMatching(/^multipart\/form-data;/i)]);
 expect(sends).toHaveLength(0);
 published=true;
 await expect(side.getByText(update,{exact:true})).toBeVisible();
 await expect(side.getByText('Original side history',{exact:true})).toHaveCount(1);
 await expect(remove).toBeEnabled();
 await expect(editor).toHaveText(prompt);
 expect(uploads).toHaveLength(1);
 expect(sends).toHaveLength(0);
 await remove.click();
 await expect(remove).toHaveCount(0);
 await expect(editor).toHaveText(prompt);
 expect(sends).toHaveLength(0);
 await send.click();
 await expect(side.getByText(prompt,{exact:true})).toBeVisible();
 await expect(side.getByText(answer,{exact:true})).toBeVisible();
 await expect(side.getByText(update,{exact:true})).toHaveCount(1);
 await expect(editor).toHaveText('');
 expect(uploads).toHaveLength(1);
 expect(sends).toHaveLength(1);
 expect(sends[0]).toMatchObject({id:task,resume:true,message:{role:'user',parts:[{type:'text',text:prompt}]}});
 expect(JSON.stringify(sends[0])).not.toContain(filename);
 expect(errors).toEqual([]);
 expect(unexpected).toEqual([]);
});

test('side task refreshes related tasks only when a remote reply advances the idle history',async({page})=>{
 await page.setViewportSize({width:1200,height:800});
 const {task,thread,stored,link,errors,unexpected,sends}=await installSideTask(page);
 const child={...link,task_id:'remote-outline-review',source_thread_id:task,thread_id:'chapter-thread',title:'Remote chapter check'};
 const reply={...stored,id:'remote-review',parts:[{type:'text',text:'A chapter check was scheduled.'}]};
 const path='/api/claude-agent/threads/'+task;
 let reads=0,probes=0,published=false;
 await page.route(url=>url.pathname===path+'/task-links',route=>{
  reads+=1;
  return route.fulfill({json:{source:null,created:published?[child]:[]}});
 });
 await page.route(url=>url.pathname===path+'/messages',route=>{
  if(!published)return route.fallback();
  if(new URL(route.request().url()).searchParams.has('known_latest_message_id'))probes+=1;
  return route.fulfill({json:sideHistory(thread,[stored,reply])});
 });
 await page.goto(base+'/story-workspace/chat?task_thread='+task);
 const side=page.getByRole('complementary',{name:'Open in side chat',exact:true});
 await expect(side.getByText('Original side history',{exact:true})).toBeVisible();
 await expect.poll(()=>reads).toBe(1);
 await expect(side.getByText(child.title,{exact:true})).toHaveCount(0);
 published=true;
 await expect(side.getByText(reply.parts[0].text,{exact:true})).toBeVisible();
 await expect(side.getByRole('region',{name:'Tasks created by this conversation',exact:true})).toContainText(child.title);
 await expect.poll(()=>probes).toBeGreaterThanOrEqual(2);
 expect(reads).toBe(2);
 expect(sends).toEqual([]);
 expect(errors).toEqual([]);
 expect(unexpected).toEqual([]);
});
