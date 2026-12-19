// [Sync] 2026-12-19: Exercise a shared home and Settings catalog retry without losing the first draft receipt.
// [Sync] 2026-12-19: Exercise read-only draft recovery, missing receipts, late navigation and successful empty catalogs.
// [Sync] 2026-12-19: Cover direct creation and catalog recovery from the native title row, and Work entry and return from Installed.
// [Sync] 2026-12-18: Check the published launch row and dirty-draft removal separately from management edit controls.
// [Sync] 2026-11-03: assert Kastention / 卡片结构 display names; preserve fixture-owned names, IDs, routes and business payloads.
// [Input] Production Native Deck manager/editor, original APIs/hooks and public-shape HTTP fixtures.
// [Output] Create/blur-save/Agent/plugin/version/named-confirmation/recovery and narrow-page contracts.
// [Pos] Provider-free technical UI lane; no normal account, service, database or model writes.
// Impact: Project/Episode/artifact/Run/Hook/DB are out of scope; Chat receives local draft intent only.
import {expect,test,type Page} from '@playwright/test';
import {createServer,transformWithEsbuild} from 'vite';
import {fileURLToPath} from 'node:url';

const entry=String.raw`
import React,{useState} from 'react';import {createRoot} from 'react-dom/client';import {Alert,NativeModules} from 'react-native';
import useNativeChatSetup from '/app/_dream/components/chat/useNativeChatSetup.native.ts';
import DeckManager from '/app/_dream/components/DeckManager.native.tsx';
import {listDecksWithVoices} from '/app/_dream/api/deckReadApi.ts';
import {loadBrowserSession} from '/app/_dream/lib/browserSession.ts';import i18n from '/app/_dream/i18n.ts';
await i18n.changeLanguage('en');
await loadBrowserSession(async()=>Response.json({user:{id:'1',email:'fixture@example.invalid',display_name:null,avatar_url:null,role:'user',created_at:null},csrf_token:'a'.repeat(43)}));
const now='2026-10-29T00:00:00Z';
const voice=(deckId,id='writer')=>({id:deckId+'-'+id,deck_id:deckId,name:id==='writer'?'Writer':'New Voice',enabled:true,system_prompt:'Keep the original prompt',icon:'brain',color:'blue',is_system:false});
const deck=(id,name,patch={})=>({id,name,description:'Original notes',enabled:true,is_system:false,agent_type:'chat',agent_type_revision:1,deck_version_capability:true,deck_version:1,deck_version_dirty:false,deck_version_status:'published',draft_revision:1,updated_at:now,voices:[voice(id)],...patch});
const f=window.__nativeDeckFixture={calls:[],confirmations:[],confirmResult:true,trials:[],expirations:0,failUpdate:false,failPlugins:false,conflict:false,holdRelated:false,held:[],failNextCreate:false,holdCatalogFailure:false,decks:[
deck('notes','Published Notes',{parent_id:'template'}),deck('draft','Unpublished Notes',{deck_version:undefined,deck_version_dirty:true,deck_version_status:'unpublished'}),deck('disabled','Disabled Notes',{enabled:false}),
deck('system','System Notes',{is_system:true,enabled:false}),deck('default','Default Notes',{publish_block_reason:'default_initialized',enabled:false}),deck('dream','Dream Workspace',{agent_type:'dream'}),
...Array.from({length:7},(_,i)=>deck('extra-'+i,'Other Notes '+i))],versions:{},refs:[],threads:Array.from({length:21},(_,i)=>({id:'related-'+i,title:'Existing related Chat '+i,deck_id:'notes',created_at:now,updated_at:now})),created:0};
Alert.alert=(title,message,buttons)=>{f.confirmations.push(message);buttons.find(button=>f.confirmResult?button.style==='destructive':button.style==='cancel')?.onPress?.();};
const state=id=>{const row=f.decks.find(deck=>deck.id===id);return {deck_id:id,draft_revision:row?.draft_revision||1,latest_version:row?.deck_version??null,published_draft_revision:row?.deck_version_dirty?0:row?.draft_revision||1,dirty:row?.deck_version_dirty===true,status:row?.deck_version_status||'unpublished',next_version:(row?.deck_version||0)+1};};
const dirty=id=>{const row=f.decks.find(deck=>deck.id===id);row.draft_revision++;row.deck_version_dirty=true;row.deck_version_status='draft';};
async function transport(input,init={}){
 const url=new URL(String(input),'http://fixture.invalid'),method=init.method||'GET',path=url.pathname,body=init.body?JSON.parse(init.body):undefined;
 f.calls.push({path:url.pathname+url.search,method,body,headers:Object.fromEntries(new Headers(init.headers))});
 if(path==='/api/system-config'&&method==='GET')return Response.json({});
 if(path==='/api/decks/catalog'&&method==='GET'){
   if(f.holdCatalogFailure){
     f.holdCatalogFailure=false;
     await new Promise(resolve=>f.held.push(resolve));
     return Response.json({detail:'Catalog temporarily unavailable.'},{status:503});
   }
   if(f.holdCatalogSuccess){f.holdCatalogSuccess=false;await new Promise(resolve=>f.held.push(resolve));}
   return Response.json({decks:structuredClone(f.hideCreated?f.decks.filter(row=>!row.id.startsWith('created-')):f.decks)});
 }
 if(path==='/api/decks'&&method==='POST'&&f.failNextCreate){
   f.failNextCreate=false;
   return Response.json({detail:'Creation was rejected.'},{status:422});
 }
 if(path==='/api/decks'&&method==='POST'){const id='created-'+(++f.created);f.decks.push(deck(id,body.name,{...body,voices:[],deck_version:undefined,deck_version_dirty:true,deck_version_status:'unpublished'}));return Response.json(f.noCreatedId?{}:{deck_id:id});}
 if(path==='/api/voices'&&method==='POST'){const row=f.decks.find(deck=>deck.id===body.deck_id),record={...voice(row.id,'new-'+row.voices.length),...body};row.voices.push(record);dirty(row.id);return Response.json({voice_id:record.id});}
 const vm=/^\/api\/voices\/([^/]+)$/.exec(path);
 if(vm){const row=f.decks.find(deck=>deck.voices.some(voice=>voice.id===vm[1]));if(method==='PUT')Object.assign(row.voices.find(voice=>voice.id===vm[1]),body);else if(method==='DELETE')row.voices=row.voices.filter(voice=>voice.id!==vm[1]);else throw Error('UNEXPECTED_VOICE_HTTP');dirty(row.id);return new Response(null,{status:204});}
 if(path==='/api/claude-plugins/installations'&&method==='GET')return Response.json({installations:[{id:'ready-plugin',package_name:'notes-tools',requested_package_spec:'notes-tools@1.2.3',resolved_version:'1.2.3',artifact_digest:'sha256:'+'a'.repeat(64),status:'ready'},{id:'installing-plugin',package_name:'unfinished-tools',status:'installing'}]});
 const match=/^\/api\/decks\/([^/]+)(.*)$/.exec(path);
 if(match){const id=decodeURIComponent(match[1]),suffix=match[2],row=f.decks.find(deck=>deck.id===id);
  if(suffix==='/version-state'&&method==='GET')return Response.json(state(id));
  if(suffix==='/versions'&&method==='GET')return Response.json({deck_id:id,current:state(id),versions:f.versions[id]||[]});
  if(suffix==='/versions/preview'&&method==='POST'){if(f.conflict||body.expected_draft_revision!==state(id).draft_revision)return Response.json({error_code:'DECK_DRAFT_REVISION_CONFLICT',message:'Draft changed. Read the current version.'},{status:409});return Response.json({...state(id),target_version:state(id).next_version,changes:[{scope:'deck',change_type:'modified',label:'Deck information',fields:['name']}],impact:['Existing conversations remain unchanged']});}
  if(suffix==='/versions'&&method==='POST'){if(body.expected_draft_revision!==state(id).draft_revision||body.expected_base_version!==state(id).latest_version)return Response.json({error_code:'DECK_DRAFT_REVISION_CONFLICT',message:'Draft changed.'},{status:409});
   const version={version:state(id).next_version,base_version:state(id).latest_version,source_draft_revision:state(id).draft_revision,description:body.description,content_hash:'b'.repeat(64),created_by:1,created_at:now,runtime_plugin_version:null};
   row.deck_version=version.version;row.deck_version_dirty=false;row.deck_version_status='published';f.versions[id]=[version,...(f.versions[id]||[])];return Response.json({deck_id:id,version,state:state(id)});}
  if(suffix==='/claude-plugins'){if(method==='GET')return Response.json({refs:f.refs});if(method==='PUT'){if(f.failPlugins)return Response.json({error:{code:'PLUGIN_REF_SAVE_FAILED',message:'Reference save failed'}},{status:503});f.refs=body.refs.map(ref=>({...ref,enabled:1}));dirty(id);return Response.json({refs:f.refs});}}
  if(suffix==='/sync'&&method==='POST'){dirty(id);return Response.json({success:true,synced_voices:row.voices.length});}
  if(suffix===''&&method==='PUT'){if(f.failUpdate)return Response.json({detail:'Save failed; keep your draft.'},{status:503});Object.assign(row,body);dirty(id);return new Response(null,{status:204});}
  if(suffix===''&&method==='DELETE'){f.decks=f.decks.filter(deck=>deck.id!==id);return new Response(null,{status:204});}
 }
 if(path==='/api/claude-agent/threads'&&method==='GET'){const reply=()=>Response.json({threads:structuredClone(f.threads.filter(row=>row.deck_id===url.searchParams.get('deck_id')).slice(Number(url.searchParams.get('offset')||0),Number(url.searchParams.get('offset')||0)+Number(url.searchParams.get('limit'))))});if(f.holdRelated){const captured=reply();return new Promise(resolve=>f.held.push(()=>resolve(captured)));}return reply();}
 if(path.startsWith('/api/claude-agent/threads/')&&method==='DELETE'){f.threads=f.threads.filter(row=>row.id!==path.split('/').pop());return new Response(null,{status:204});}
 throw Error('UNEXPECTED_FIXTURE_HTTP '+method+' '+path);
}
function Fixture(){const [active,setActive]=useState(true);f.setActive=setActive;const [decks,setDecks]=useState(structuredClone(f.decks));const refresh=async()=>{const next=await listDecksWithVoices(transport);setDecks(next);return next;};return <div style={{height:'100vh',display:'flex',flexDirection:'column'}}><DeckManager decks={decks} active={active} loading={false} onRefresh={refresh} transport={transport} onSessionExpired={()=>f.expirations++} onTryDeck={(deck,voice,input)=>f.trials.push({deckId:deck.id,voiceId:voice.id,input})}/></div>;}
function SharedCatalog(){
 const setup=useNativeChatSetup({transport});
 const [work,setWork]=useState(false);
 const props={decks:setup.decks,loading:setup.loading,error:setup.catalogError,onRefresh:setup.refreshDecks,transport,onTryDeck:()=>{}};
 return <div style={{height:'100vh',display:'flex',flexDirection:'column'}}>
   <button onClick={()=>setWork(value=>!value)}>Toggle Settings</button>
   <div style={{display:work?'none':'flex',flex:1,minHeight:0}}><DeckManager {...props} active={!work}/></div>
   <div style={{display:work?'flex':'none',flex:1,minHeight:0}}><DeckManager {...props} active={work} managementOnly/></div>
 </div>;
}
const shared=new URLSearchParams(location.search).has('shared');
if(shared)NativeModules.InkRuntime={ensureStarted:async()=>({state:'ready',localWebOrigin:location.origin})};
createRoot(document.getElementById('root')).render(shared?<SharedCatalog/>:<Fixture/>);
`;
let server:Awaited<ReturnType<typeof createServer>>,base:string;
const diagnostics=new WeakMap<Page,string[]>();
test.beforeAll(async()=>{
  const root=fileURLToPath(new URL('../',import.meta.url));
  server=await createServer({root,configFile:false,logLevel:'silent',cacheDir:'/tmp/ink-ios-deck-management-20261029/vite',
    optimizeDeps:{noDiscovery:true,include:['react','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime','react-native-web','react-native-svg','react-native-svg/lib/module/elements.web.js','i18next','react-i18next','zod']},
    resolve:{alias:[{find:/^react-native$/,replacement:root+'e2e/native/platform-web-boundary.ts'},{find:/^react-native-svg$/,replacement:root+'e2e/native/svg-web-boundary.tsx'}]},
    server:{host:'127.0.0.1',port:0,strictPort:true},plugins:[{name:'native-deck-manager-fixture',enforce:'pre',resolveId(id){if(id==='/native-deck-manager-entry.tsx')return '\0native-deck-manager-entry';},
      async load(id){if(id==='\0native-deck-manager-entry')return transformWithEsbuild(entry,'native-deck-manager-entry.tsx',{loader:'tsx',jsx:'automatic',target:'esnext'});},
      configureServer(vite){vite.middlewares.use(async(req,res,next)=>{if(req.url?.split('?')[0]!=='/native-deck-manager-fixture')return next();res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml('/native-deck-manager-fixture','<html><head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"></head><body style="margin:0"><div id="root"></div><script type="module" src="/native-deck-manager-entry.tsx"></script></body></html>'));});}}]});
  await server.listen();const address=server.httpServer?.address();if(!address||typeof address==='string')throw Error('FIXTURE_LISTENER_MISSING');base='http://127.0.0.1:'+address.port+'/native-deck-manager-fixture';
});
test.afterAll(async()=>{await server?.close();});
test.beforeEach(async({page})=>{const errors:string[]=[];diagnostics.set(page,errors);page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});await page.route('**/*',route=>new URL(route.request().url()).origin===new URL(base).origin?route.continue():route.abort());await page.setViewportSize({width:390,height:844});await page.goto(base);await expect(page.getByRole('button',{name:"Open Kastention settings",exact:true})).toBeVisible();});
test.afterEach(async({page})=>{expect(diagnostics.get(page)).toEqual([]);});
async function work(page:Page){
  await page.getByTestId('native-deck-installed-heading').getByRole('button',{name:'Open Kastention settings',exact:true}).click();
  await expect(page.getByTestId('native-deck-management')).toBeVisible();
}
async function edit(page:Page){await work(page);await page.getByRole('button',{name:'Edit Published Notes',exact:true}).click();await expect(page.getByRole('textbox',{name:"Kastention name",exact:true})).toHaveValue('Published Notes');await expect(page.getByRole('button',{name:'版本记录',exact:true})).toBeEnabled();}
async function calls(page:Page){return page.evaluate(()=>(window as any).__nativeDeckFixture.calls);}

test('native Work preserves full inventory, system locks, filters and pagination without writes',async({page})=>{
  await work(page);await expect(page.getByRole('button',{name:'Edit Unpublished Notes',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Edit Disabled Notes',exact:true})).toBeVisible();
  for(const name of ['System Notes','Default Notes']){await expect(page.getByRole('button',{name:'Edit '+name,exact:true})).toBeDisabled();await expect(page.getByRole('switch',{name:new RegExp(name)})).toHaveCount(0);}
  await expect(page.getByText('Dream Workspace',{exact:true})).toHaveCount(0);await expect(page.getByText('Page 1 of 2',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Next',exact:true}).click();await expect(page.getByText('Page 2 of 2',{exact:true})).toBeVisible();
  await page.getByRole('textbox',{name:"Search managed Kastention",exact:true}).fill('unpublished');await expect(page.getByRole('button',{name:'Edit Unpublished Notes',exact:true})).toBeVisible();
  await expect(page.getByText('Page 2 of 2',{exact:true})).toHaveCount(0);expect(await calls(page)).toEqual([]);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.getByRole('button',{name:'‹ Back to app',exact:true}).click();
  await expect(page.getByTestId('native-deck-management')).toBeHidden();
  await expect(page.getByTestId('native-deck-header').getByRole('heading',{name:'Kastention',exact:true})).toBeVisible();
  await expect(page.getByTestId('native-deck-card-notes')).toBeVisible();
  await expect(page.getByRole('button',{name:'Edit Unpublished Notes',exact:true})).toHaveCount(0);
  expect(await calls(page)).toEqual([]);
});

test('native home refresh keeps filtered results during a failed read and applies the next catalog',async({page})=>{
  const home=page.getByTestId('native-deck-home');
  const refresh=home.getByTestId('native-deck-header').getByRole('button',{name:'Refresh',exact:true});
  const search=home.getByRole('textbox',{name:'Search available Kastention',exact:true});
  const result=home.getByTestId('native-deck-card-notes');
  const excluded=home.getByTestId('native-deck-card-extra-0');
  await expect(excluded).toBeVisible();
  await search.fill('Published');
  await expect(excluded).toHaveCount(0);
  await page.evaluate(()=>{(window as any).__nativeDeckFixture.holdCatalogFailure=true;});
  await refresh.click();
  try {
    await expect.poll(()=>page.evaluate(()=>(window as any).__nativeDeckFixture.held.length)).toBe(1);
    await expect(refresh).toBeDisabled();
    await expect(result).toHaveAccessibleName('Open Published Notes');
  } finally {
    await page.evaluate(()=>(window as any).__nativeDeckFixture.held.splice(0).forEach((release:()=>void)=>release()));
  }
  const failure=page.getByRole('alert').filter({hasText:'Catalog temporarily unavailable.'});
  await expect(failure).toBeVisible();
  await expect(search).toHaveValue('Published');
  await expect(result).toHaveAccessibleName('Open Published Notes');
  await expect(excluded).toHaveCount(0);
  await expect(refresh).toBeEnabled();
  expect(await calls(page)).toHaveLength(1);
  await page.evaluate(()=>{
    const fixture=(window as any).__nativeDeckFixture;
    fixture.decks.find((row:{id:string})=>row.id==='notes').name='Published Notes updated';
  });
  await refresh.click();
  await expect(result).toHaveAccessibleName('Open Published Notes updated');
  await expect(failure).toHaveCount(0);
  await expect(search).toHaveValue('Published');
  await expect(excluded).toHaveCount(0);
  expect((await calls(page)).map(({method,path}:{method:string;path:string})=>[method,path])).toEqual([
    ['GET','/api/decks/catalog'],['GET','/api/decks/catalog'],
  ]);
});

test('native home Create retries a rejected request and opens the new draft directly in the editor',async({page})=>{
  const create=page.getByTestId('native-deck-header').getByRole('button',{name:'Create',exact:true});
  const name=page.getByRole('textbox',{name:'Kastention name',exact:true});
  await page.evaluate(()=>{(window as any).__nativeDeckFixture.failNextCreate=true;});
  await create.click();
  const failure=page.getByRole('alert').filter({hasText:'Creation was rejected.'});
  await expect(failure).toBeVisible();
  await expect(name).toHaveCount(0);
  await expect(create).toBeEnabled();
  expect(await calls(page)).toHaveLength(1);
  await create.click();
  await expect(name).toHaveValue('New Kastention');
  await expect(page.getByTestId('native-deck-management')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'版本记录',exact:true})).toBeEnabled();
  await page.getByRole('button',{name:'Close',exact:true}).click();
  await expect(name).toHaveCount(0);
  await expect(failure).toHaveCount(0);
  await expect(create).toBeVisible();
  await expect(page.getByRole('button',{name:'Open New Kastention',exact:true})).toHaveCount(0);
  await work(page);
  await page.getByRole('textbox',{name:'Search managed Kastention',exact:true}).fill('New Kastention');
  await expect(page.getByRole('button',{name:'Edit New Kastention',exact:true})).toBeVisible();
  const requests=await calls(page);
  const creates=requests.filter((call:{method:string})=>call.method!=='GET');
  expect(creates).toHaveLength(2);
  for(const request of creates){
    expect(request).toMatchObject({method:'POST',path:'/api/decks',body:{name:'New Kastention',description:'Describe your Kastention here',icon:'brain',color:'blue'}});
    expect(request.headers['x-ink-csrf']).toHaveLength(43);
  }
  expect(requests.filter((call:{path:string})=>call.path==='/api/decks/catalog')).toHaveLength(1);
  expect(await page.evaluate(()=>(window as any).__nativeDeckFixture.created)).toBe(1);
});
test('native create retains original defaults and blur-save failure preserves the local draft for retry',async({page})=>{
  await work(page);await page.getByRole('button',{name:"Create Kastention",exact:true}).click();const field=page.getByRole('textbox',{name:"Kastention name",exact:true});await expect(field).toHaveValue("New Kastention");
  expect((await calls(page)).find((call:any)=>call.path==='/api/decks'&&call.method==='POST').body).toEqual({name:"New Kastention",description:"Describe your Kastention here",icon:'brain',color:'blue'});
  await page.evaluate(()=>(window as any).__nativeDeckFixture.failUpdate=true);await field.fill('Notes for travel');await page.getByRole('heading',{name:"Kastention information",exact:true}).click();
  await expect(page.getByRole('button',{name:'重试保存 Kastention name',exact:true})).toBeVisible();await expect(field).toHaveValue('Notes for travel');
  await page.getByRole('tab',{name:/^Agents/}).click();await page.getByRole('tab',{name:'概览',exact:true}).click();await expect(field).toHaveValue('Notes for travel');await expect(page.getByRole('button',{name:'重试保存 Kastention name',exact:true})).toBeVisible();
  await page.evaluate(()=>(window as any).__nativeDeckFixture.failUpdate=false);await page.getByRole('button',{name:'重试保存 Kastention name',exact:true}).click();
  await expect(page.getByRole('button',{name:'重试保存 Kastention name',exact:true})).toHaveCount(0);await expect(page.getByText('草稿 r2',{exact:false})).toBeVisible();expect(await page.evaluate(()=>(window as any).__nativeDeckFixture.trials)).toEqual([]);
});
test('native Agent operations retain original default payload, visual options, switch and delete cancellation',async({page})=>{
  await edit(page);await page.getByRole('tab',{name:/^Agents/}).click();await page.getByRole('button',{name:'+ Add',exact:true}).click();const field=page.getByRole('textbox',{name:'Agent Name',exact:true});await expect(field).toHaveValue('New Voice');
  expect((await calls(page)).find((call:any)=>call.path==='/api/voices'&&call.method==='POST').body).toEqual({deck_id:'notes',name:'New Voice',system_prompt:'You are a helpful assistant.',icon:'brain',color:'blue'});
  await field.fill('Travel writer');await page.getByText('Agent Prompt',{exact:true}).click();await expect(page.getByRole('button',{name:'Travel writer',exact:true})).toBeVisible();
  await page.getByRole('radio',{name:'Agent Icon compass',exact:true}).click();await expect(page.getByRole('radio',{name:'Agent Icon compass',exact:true})).toBeChecked();
  await page.getByRole('radio',{name:'Agent Color Green',exact:true}).click();await expect(page.getByRole('radio',{name:'Agent Color Green',exact:true})).toBeChecked();
  await page.getByRole('switch',{name:'Toggle Travel writer',exact:true}).click();await expect(page.getByRole('switch',{name:'Toggle Travel writer',exact:true})).not.toBeChecked();await page.getByRole('button',{name:'Travel writer',exact:true}).click();
  await page.evaluate(()=>(window as any).__nativeDeckFixture.confirmResult=false);await page.getByRole('button',{name:'Delete',exact:true}).click();expect((await calls(page)).some((call:any)=>call.path.startsWith('/api/voices/')&&call.method==='DELETE')).toBe(false);
  expect(await page.evaluate(()=>(window as any).__nativeDeckFixture.confirmations.at(-1))).toContain('Travel writer');
  await page.evaluate(()=>(window as any).__nativeDeckFixture.confirmResult=true);await page.getByRole('button',{name:'Delete',exact:true}).click();await expect(page.getByRole('button',{name:'Travel writer',exact:true})).toHaveCount(0);
});
test('native plugin refs retain ready eligibility, selection after failure and original retry payload',async({page})=>{
  await edit(page);await page.getByRole('tab',{name:'Claude 插件',exact:true}).click();const plugin=page.getByRole('checkbox',{name:'notes-tools v1.2.3',exact:true});await expect(plugin).toBeVisible();await expect(page.getByText('unfinished-tools',{exact:true})).toHaveCount(0);
  await plugin.click();await page.evaluate(()=>(window as any).__nativeDeckFixture.failPlugins=true);await page.getByRole('button',{name:'保存插件选择',exact:true}).click();await expect(page.getByRole('alert')).toBeVisible();await expect(plugin).toBeChecked();
  await page.evaluate(()=>(window as any).__nativeDeckFixture.failPlugins=false);await page.getByRole('button',{name:'保存插件选择',exact:true}).click();await expect(page.getByText('已保存 ✓',{exact:true})).toBeVisible();
  expect((await calls(page)).filter((call:any)=>call.path.endsWith('/claude-plugins')&&call.method==='PUT').at(-1).body).toEqual({refs:[{plugin_installation_id:'ready-plugin',enabled:true,order_index:0}]});
  expect((await calls(page)).filter((call:any)=>call.path.startsWith('/api/claude-plugins/')&&call.method!=='GET')).toEqual([]);
});
test('native content version requires explicit diff confirmation, exact CAS and original immutable history',async({page})=>{
  await edit(page);await page.getByRole('textbox',{name:'Description',exact:true}).fill('Notes to keep');await page.getByRole('heading',{name:"Kastention information",exact:true}).click();
  await expect(page.getByRole('button',{name:'提交 v2',exact:true})).toBeEnabled();await page.getByRole('button',{name:'提交 v2',exact:true}).click();await expect(page.getByRole('button',{name:'确认提交 v2',exact:true})).toBeVisible();
  expect((await calls(page)).filter((call:any)=>call.path==='/api/decks/notes/versions'&&call.method==='POST')).toHaveLength(0);await page.getByRole('button',{name:'取消',exact:true}).click();
  await page.getByRole('button',{name:'提交 v2',exact:true}).click();await page.getByRole('textbox',{name:'版本说明（可选）',exact:true}).fill('First native notes');await page.getByRole('button',{name:'确认提交 v2',exact:true}).click();
  await expect(page.getByRole('textbox',{name:"Kastention name",exact:true})).toHaveValue('Published Notes');expect((await calls(page)).find((call:any)=>call.path==='/api/decks/notes/versions'&&call.method==='POST').body).toEqual({expected_draft_revision:2,expected_base_version:1,description:'First native notes'});
  await page.getByRole('button',{name:'版本记录',exact:true}).click();await expect(page.getByText(/First native notes/)).toBeVisible();await expect(page.getByText('v2',{exact:true}).first()).toBeVisible();
  for(const call of await calls(page)){if(call.path.startsWith('/api/decks/')||call.path.startsWith('/api/voices')){expect(call.headers['x-ink-csrf']).toHaveLength(43);expect(call.headers.authorization).toBeUndefined();}}
  expect(await page.evaluate(()=>(window as any).__nativeDeckFixture.trials)).toEqual([]);
});
test('native preview conflict refreshes original state and creates no content version',async({page})=>{
  await edit(page);await page.getByRole('textbox',{name:'Description',exact:true}).fill('Changed draft');await page.getByRole('heading',{name:"Kastention information",exact:true}).click();await expect(page.getByRole('button',{name:'提交 v2',exact:true})).toBeEnabled();
  await page.evaluate(()=>(window as any).__nativeDeckFixture.conflict=true);await page.getByRole('button',{name:'提交 v2',exact:true}).click();await expect(page.getByRole('button',{name:'确认提交 v2',exact:true})).toHaveCount(0);await expect(page.getByRole('alert')).toContainText('Draft changed. Read the current version.');
  expect((await calls(page)).filter((call:any)=>call.path==='/api/decks/notes/versions'&&call.method==='POST')).toEqual([]);await expect(page.getByRole('textbox',{name:'Description',exact:true})).toHaveValue('Changed draft');
});
test('native related Chat keeps original Deck filter, paging and delete confirmation',async({page})=>{
  await work(page);await page.getByRole('button',{name:'More actions for Published Notes',exact:true}).click();await page.getByRole('button',{name:'Related conversations',exact:true}).click();await expect(page.getByText('Existing related Chat 0',{exact:true})).toBeVisible();
  expect((await calls(page)).find((call:any)=>call.path.startsWith('/api/claude-agent/threads?')).path).toBe('/api/claude-agent/threads?deck_id=notes&limit=20');
  await page.getByRole('button',{name:'Load more',exact:true}).click();await expect(page.getByText('Existing related Chat 20',{exact:true})).toBeVisible();
  await page.evaluate(()=>(window as any).__nativeDeckFixture.confirmResult=false);await page.getByRole('button',{name:'Delete',exact:true}).first().click();expect((await calls(page)).some((call:any)=>call.method==='DELETE')).toBe(false);
  await page.evaluate(()=>(window as any).__nativeDeckFixture.confirmResult=true);await page.getByRole('button',{name:'Delete',exact:true}).first().click();await expect(page.getByText('Existing related Chat 0',{exact:true})).toHaveCount(0);
});


test('native commit conflict keeps reviewed CAS, requires a new preview and retains the draft',async({page})=>{
  await edit(page);await page.getByRole('textbox',{name:'Description',exact:true}).fill('Draft reviewed before conflict');await page.getByRole('heading',{name:"Kastention information",exact:true}).click();
  await expect(page.getByRole('button',{name:'提交 v2',exact:true})).toBeEnabled();await page.getByRole('button',{name:'提交 v2',exact:true}).click();await expect(page.getByRole('button',{name:'确认提交 v2',exact:true})).toBeVisible();
  await page.evaluate(()=>{const row=(window as any).__nativeDeckFixture.decks.find((deck:any)=>deck.id==='notes');row.draft_revision++;});
  await page.getByRole('button',{name:'确认提交 v2',exact:true}).click();await expect(page.getByRole('alert')).toContainText('Draft changed.');await expect(page.getByRole('button',{name:'确认提交 v2',exact:true})).toHaveCount(0);
  await expect(page.getByRole('textbox',{name:'Description',exact:true})).toHaveValue('Draft reviewed before conflict');expect(await page.evaluate(()=>(window as any).__nativeDeckFixture.versions.notes??[])).toEqual([]);
  await page.getByRole('button',{name:'提交 v2',exact:true}).click();await expect(page.getByRole('button',{name:'确认提交 v2',exact:true})).toBeVisible();await page.getByRole('button',{name:'确认提交 v2',exact:true}).click();
  await expect(page.getByRole('textbox',{name:"Kastention name",exact:true})).toBeVisible();const commits=(await calls(page)).filter((call:any)=>call.path==='/api/decks/notes/versions'&&call.method==='POST');
  expect(commits.map((call:any)=>call.body)).toEqual([{expected_draft_revision:2,expected_base_version:1,description:null},{expected_draft_revision:3,expected_base_version:1,description:null}]);
});
test('native Deck enable/delete/sync preserve original payloads and destructive cancellation',async({page})=>{
  await work(page);await page.getByRole('switch',{name:'Enable Disabled Notes',exact:true}).click();await expect(page.getByRole('switch',{name:'Disable Disabled Notes',exact:true})).toBeChecked();
  expect((await calls(page)).find((call:any)=>call.path==='/api/decks/disabled'&&call.method==='PUT').body).toEqual({enabled:true});
  await page.evaluate(()=>(window as any).__nativeDeckFixture.confirmResult=false);await page.getByRole('button',{name:'More actions for Published Notes',exact:true}).click();await page.getByRole('button',{name:'Sync with Original',exact:true}).click();
  expect((await calls(page)).some((call:any)=>call.path.endsWith('/sync'))).toBe(false);await page.evaluate(()=>(window as any).__nativeDeckFixture.confirmResult=true);
  await page.getByRole('button',{name:'More actions for Published Notes',exact:true}).click();await page.getByRole('button',{name:'Sync with Original',exact:true}).click();await expect.poll(async()=>(await calls(page)).filter((call:any)=>call.path==='/api/decks/notes/sync').length).toBe(1);
  await page.evaluate(()=>(window as any).__nativeDeckFixture.confirmResult=false);await page.getByRole('button',{name:'More actions for Disabled Notes',exact:true}).click();await page.getByRole('button',{name:"Delete Kastention",exact:true}).click();
  expect(await page.evaluate(()=>(window as any).__nativeDeckFixture.confirmations.at(-1))).toContain('Disabled Notes');
  expect((await calls(page)).some((call:any)=>call.path==='/api/decks/disabled'&&call.method==='DELETE')).toBe(false);await page.evaluate(()=>(window as any).__nativeDeckFixture.confirmResult=true);
  await page.getByRole('button',{name:'More actions for Disabled Notes',exact:true}).click();await page.getByRole('button',{name:"Delete Kastention",exact:true}).click();await expect(page.getByRole('button',{name:'Edit Disabled Notes',exact:true})).toHaveCount(0);
});
test('native related-history close rejects a late response from the old Deck',async({page})=>{
  await work(page);await page.evaluate(()=>(window as any).__nativeDeckFixture.holdRelated=true);await page.getByRole('button',{name:'More actions for Published Notes',exact:true}).click();await page.getByRole('button',{name:'Related conversations',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>(window as any).__nativeDeckFixture.held.length)).toBe(1);await page.getByRole('button',{name:'Close',exact:true}).click();await page.evaluate(()=>(window as any).__nativeDeckFixture.holdRelated=false);
  await page.getByRole('button',{name:'More actions for Disabled Notes',exact:true}).click();await page.getByRole('button',{name:'Related conversations',exact:true}).click();await expect(page.getByText('No related conversations',{exact:true})).toBeVisible();
  await page.evaluate(()=>(window as any).__nativeDeckFixture.held.splice(0).forEach((release:any)=>release()));await expect(page.getByText('Existing related Chat 0',{exact:true})).toHaveCount(0);await expect(page.getByText('No related conversations',{exact:true})).toBeVisible();
});


test('native preview remains on the selected Deck after an edit makes it a dirty draft',async({page})=>{
  const launch = page.getByTestId('native-deck-card-notes');
  await expect(launch).toHaveAccessibleName('Open Published Notes');
  await launch.click();await expect(page.getByTestId('native-deck-preview')).toBeVisible();
  await page.getByRole('button',{name:'Edit',exact:true}).click();await expect(page.getByRole('textbox',{name:'Description',exact:true})).toHaveValue('Original notes');
  await page.getByRole('textbox',{name:'Description',exact:true}).fill('Keep this selected Deck open');await page.getByRole('heading',{name:"Kastention information",exact:true}).click();await expect(page.getByRole('button',{name:'提交 v2',exact:true})).toBeEnabled();
  await page.getByRole('button',{name:'Close',exact:true}).click();await expect(page.getByTestId('native-deck-preview')).toBeVisible();await expect(page.getByText('Published Notes',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:/Back to Kastention/}).click();await expect(page.getByTestId('native-deck-home')).toBeVisible();
  await expect(launch).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Open Published Notes',exact:true})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Edit Published Notes',exact:true})).toHaveCount(0);
});

async function releaseCatalog(page:Page){
  await expect.poll(()=>page.evaluate(()=>(window as any).__nativeDeckFixture.held.length)).toBe(1);
  await page.evaluate(()=>(window as any).__nativeDeckFixture.held.shift()());
}

test('one creation survives a failed read and a successful read missing the draft before opening its own editor',async({page})=>{
  const home=page.getByTestId('native-deck-home');
  const create=home.getByRole('button',{name:'Create',exact:true});
  const retry=home.getByRole('button',{name:'Retry',exact:true});
  await page.evaluate(()=>{(window as any).__nativeDeckFixture.holdCatalogFailure=true;});
  await create.click();
  await releaseCatalog(page);
  await expect(page.getByRole('alert')).toHaveCount(1);
  await expect(home.getByRole('alert')).toContainText('Draft created.');
  await expect(home.getByRole('alert')).toContainText('Catalog temporarily unavailable.');
  await expect(create).toBeDisabled();
  await expect(home.getByTestId('native-deck-card-notes')).toBeVisible();
  await page.evaluate(()=>{(window as any).__nativeDeckFixture.hideCreated=true;});
  await retry.click();
  await expect(home.getByRole('alert')).toContainText('Draft created.');
  await expect(home.getByRole('alert')).not.toContainText('Catalog temporarily unavailable.');
  await expect(create).toBeDisabled();
  await page.evaluate(()=>{(window as any).__nativeDeckFixture.hideCreated=false;});
  await retry.click();
  await expect(page.getByRole('textbox',{name:'Kastention name',exact:true})).toHaveValue('New Kastention');
  const requests=await calls(page);
  expect(requests.filter((r:{method:string})=>r.method!=='GET')).toHaveLength(1);
  expect(requests.filter((r:{path:string})=>r.path==='/api/decks/catalog')).toHaveLength(3);
  await expect.poll(async()=>(await calls(page)).some((r:{path:string})=>r.path==='/api/decks/created-1/version-state')).toBe(true);
  await page.getByRole('button',{name:'Close',exact:true}).click();
  await expect(create).toBeEnabled();
  await expect(home.getByRole('alert')).toHaveCount(0);
});

test('success without a draft identifier reads the catalog and never opens a guessed item',async({page})=>{
  await page.evaluate(()=>{(window as any).__nativeDeckFixture.noCreatedId=true;});
  await page.getByRole('button',{name:'Create',exact:true}).click();
  await expect(page.getByTestId('native-deck-home').getByRole('alert')).toContainText('Check it in Settings.');
  await expect(page.getByRole('textbox',{name:'Kastention name',exact:true})).toHaveCount(0);
  expect((await calls(page)).map((r:{method:string})=>r.method)).toEqual(['POST','GET']);
  await work(page);
  await page.getByRole('textbox',{name:'Search managed Kastention',exact:true}).fill('New Kastention');
  await expect(page.getByRole('button',{name:'Edit New Kastention',exact:true})).toBeVisible();
});

for(const switchTo of ['preview','management','tab'])test('a late draft read cannot displace '+switchTo,async({page})=>{
  await page.evaluate(()=>{(window as any).__nativeDeckFixture.holdCatalogSuccess=true;});
  await page.getByRole('button',{name:'Create',exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>(window as any).__nativeDeckFixture.held.length)).toBe(1);
  if(switchTo==='preview')await page.getByTestId('native-deck-card-notes').click();
  if(switchTo==='management')await work(page);
  if(switchTo==='tab'){
    await page.evaluate(()=>{(window as any).__nativeDeckFixture.setActive(false);});
    await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    await page.evaluate(()=>{(window as any).__nativeDeckFixture.setActive(true);});
  }
  await releaseCatalog(page);
  if(switchTo==='preview'){
    await expect(page.getByTestId('native-deck-preview')).toBeVisible();
    await page.getByRole('button',{name:'‹ Back to Kastention',exact:true}).click();
  }
  if(switchTo==='management')await page.getByRole('button',{name:'‹ Back to app',exact:true}).click();
  await expect(page.getByRole('button',{name:'Create',exact:true})).toBeEnabled();
  await expect(page.getByRole('textbox',{name:'Kastention name',exact:true})).toHaveCount(0);
  expect((await calls(page)).map((r:{method:string})=>r.method)).toEqual(['POST','GET']);
});

test('catalog failure replaces empty feedback until retry completes successfully',async({page})=>{
  const home=page.getByTestId('native-deck-home');
  const empty=home.getByText('No Kastention is available on this page.',{exact:true});
  await page.evaluate(()=>{(window as any).__nativeDeckFixture.decks=[];});
  await home.getByRole('button',{name:'Refresh',exact:true}).click();
  await expect(empty).toBeVisible();
  await page.evaluate(()=>{(window as any).__nativeDeckFixture.holdCatalogFailure=true;});
  await home.getByRole('button',{name:'Refresh',exact:true}).click();
  await expect(empty).toHaveCount(0);
  await releaseCatalog(page);
  await expect(home.getByRole('alert')).toHaveCount(1);
  await expect(empty).toHaveCount(0);
  await home.getByRole('button',{name:'Retry',exact:true}).click();
  await expect(empty).toBeVisible();
  await expect(home.getByRole('alert')).toHaveCount(0);
});

test('Settings refresh supersedes a pending home draft read without releasing the create lock',async({page})=>{
  await page.goto(base+'?shared');
  const home=page.getByTestId('native-deck-home');
  const create=home.getByRole('button',{name:'Create',exact:true});
  const toggle=page.getByRole('button',{name:'Toggle Settings',exact:true});
  await expect(create).toBeEnabled();
  await page.evaluate(()=>{(window as any).__nativeDeckFixture.holdCatalogSuccess=true;});
  await create.click();
  await expect.poll(()=>page.evaluate(()=>(window as any).__nativeDeckFixture.held.length)).toBe(1);
  await toggle.click();
  const refresh=page.getByTestId('native-deck-management').getByRole('button',{name:'Refresh',exact:true});
  await refresh.click();
  await expect(refresh).toBeDisabled();
  await releaseCatalog(page);
  await expect(refresh).toBeEnabled();
  await page.evaluate(()=>{(window as any).__nativeDeckFixture.hideCreated=true;});
  await refresh.click();
  await expect.poll(async()=>(await calls(page)).filter((c:{path:string})=>c.path==='/api/decks/catalog').length).toBe(3);
  await expect(refresh).toBeEnabled();
  await toggle.click();
  await expect(home.getByRole('alert')).toContainText('Draft created.');
  await expect(create).toBeDisabled();
  await expect(page.getByRole('textbox',{name:'Kastention name',exact:true})).toHaveCount(0);
  await page.evaluate(()=>{(window as any).__nativeDeckFixture.hideCreated=false;});
  await home.getByRole('button',{name:'Retry',exact:true}).click();
  await expect(page.getByRole('textbox',{name:'Kastention name',exact:true})).toHaveValue('New Kastention');
  expect((await calls(page)).filter((c:{method:string})=>c.method!=='GET')).toHaveLength(1);
  expect((await calls(page)).filter((c:{path:string})=>c.path==='/api/decks/catalog')).toHaveLength(4);
});
