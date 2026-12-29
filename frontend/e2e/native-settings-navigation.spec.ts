// [Sync] 2026-12-27: Check token navigation, one-time display and cleanup through the native back action.
// [Sync] 2026-12-20: Check MCP directory failures and recovery after an unavailable capability check.
// [Sync] 2026-12-20: Distinguish unknown, last-read and empty Notion summaries across retry and AppState changes.
// [Sync] 2026-11-03: assert Kastention / 卡片结构 display names; preserve fixture-owned names, IDs, routes and business payloads.
// [Input] Production Settings/resource-owner composition, original DTOs and explicit native module/HTTP fixtures.
// [Output] Settings category/Work/Calendar navigation, retained Chat state and account-scoped OAuth/read lifecycles.
// [Pos] Provider-free technical qualification; actual system browser, native build and real business remain separate acceptance.
// [Sync] 2026-11-01: use the shared fixture's published Memory/Product export names.
import {expect,test,type Page} from '@playwright/test';
import {createServer,transformWithEsbuild} from 'vite';
import {fileURLToPath} from 'node:url';
const entry=String.raw`
import React,{useState} from 'react';import {createRoot} from 'react-dom/client';
import SettingsPage from '/app/_dream/views/story-workspace/StoryWorkspaceSettingsPage.native.tsx';
import {createNativeSettingsResources} from '/src/platform/settingsResources.native.ts';
import {MCP_OAUTH_OPERATION_STORAGE_KEY as key} from '/app/_dream/components/claude-mcp/oauthHandoff.ts';
import {loadBrowserSession} from '/app/_dream/lib/browserSession.ts';
import {memorySnapshot as initial,subscriptionContext as context,subscriptionPlans as plans} from '/e2e/native/settings-fixture-data.ts';
import i18n from '/app/_dream/i18n.ts';import '/app/_dream/styles/tokens.css';
await i18n.changeLanguage('en');await loadBrowserSession(async()=>Response.json({user:{id:'7',email:'settings@example.invalid',display_name:null,avatar_url:null,role:'user',created_at:null},csrf_token:'r'.repeat(43)}));
window.__settingsFixture={uuidCalls:[]};
const f=window.__settingsNav={calls:[],back:0,expired:0,saved:0,logout:0,logoutFails:false,holdReads:false,readAborted:0,results:{},owners:{},key};
const off={generation:false,edit:false,configured:false,entitled:true,callable:false};const config={model:'chat-a',image_model:'',system_prompt:'Original prompt',workspace_enabled:true,im_full_access_enabled:false,sandbox_network_mode:'allowlist',sandbox_network_allowed_domains:[],sandbox_fs_allowed_write_paths:[],env_vars:{}};
const operation=id=>({id,server_name:'original-mcp',state:'exchanging_code',authorization_url:null,error:null,redirect_submitted:true,created_at:'2026-10-29T00:00:00Z',updated_at:'2026-10-29T00:00:00Z'});
async function transport(input,init={}){
 const path=new URL(String(input),'http://fixture.invalid').pathname,method=init.method||'GET',body=init.body?JSON.parse(init.body):null;f.calls.push({path,method,body,headers:Object.fromEntries(new Headers(init.headers))});
 if(f.holdReads&&method==='GET')return new Promise((resolve,reject)=>{const abort=()=>{f.readAborted++;reject(Error('fixture read aborted'));};init.signal?.addEventListener('abort',abort,{once:true});if(init.signal?.aborted)abort();});
 if(path==='/api/settings/tokens'){
  if(method==='GET')return Response.json({items:f.tokenItem?[f.tokenItem]:[]});
  f.tokenItem={id:'779a1937-62e4-451e-b63c-93e8e7a0207e',label:body.label,permission:body.permission,created_at:'2026-12-26T00:00:00Z',expires_at:'2030-01-01T00:00:00Z',revoked_at:null,last_used_at:null};
  return Response.json({item:f.tokenItem,token:'dpt_'+'b'.repeat(43)});
 }
 if(path==='/api/system-config'){if(method==='PUT')Object.assign(config,body);return Response.json(config);}
 if(path==='/api/gateway/models')return Response.json({defaultModelAlias:'chat-a',data:[{modelAlias:'chat-a',displayName:'Original Chat',protocol:'openai',capabilities:{chat:true,tools:true},contextWindow:null,maxOutputTokens:null,enabled:true,callable:true,availability:'included',requiredPlanCode:null,upgradeHint:null,images:off,responsesImage:off}]});
 if(path==='/api/memory/behavior')return Response.json(initial);
 if(path.includes('/api/story-workspace/subscription/'))return Response.json(path.endsWith('/plans')?plans:context);
 if(path==='/api/connectors')return f.connectorResponse?.clone()??Response.json({connectors:[]});
 if(path==='/api/connectors/notion/capabilities')return Response.json({catalog:{schema_version:5,package_revision:'settings-navigation-1',cli_installation:{status:'missing',required_version:'0.15.1',install_command:'npm install -g ntn@0.15.1'},mcp_inventory:{status:'not_integrated',revision:null,read_status:'not_integrated',write_status:'not_integrated'},skills:[],operations:[]}});
 if(path==='/api/claude-mcp/capability')return f.mcpCapabilityError?.clone()??Response.json({enabled:f.mcpEnabled??false,reason_code:f.mcpEnabled?null:f.mcpReason??'CLAUDE_MCP_SCHEMA_CAPABILITY_UNAVAILABLE',cli_version:null,minimum_cli_version:null,headless_minimum_cli_version:null,credential_identity:null,management_mode:'managed_db',schema_capability:'dream.managed-mcp-resources.v1',schema_version:1,transports:['streamable_http','sse','stdio']});
 if(path==='/api/claude-mcp/servers')return f.mcpServersError?.clone()??Response.json({servers:[]});
 if(path.includes('/api/claude-mcp/auth-operations/'))return Response.json({operation:operation(path.split('/').at(-2))});
 if(path==='/api/claude-plugins/installations')return Response.json({installations:[],permissions:{can_manage_shared_plugins:true}});
 if(path==='/api/claude-plugins/operations')return Response.json({operations:[]});
 throw Error('UNEXPECTED_SETTINGS_HTTP '+method+' '+path);
}
f.makeOwner=(name,id)=>{f.owners[name]=createNativeSettingsResources(id,()=>f.expired++,transport);};
f.authorize=(name,id)=>{f.results[id]='pending';void f.owners[name].authorize({id,server_name:'original-mcp',state:'waiting_for_user',authorization_url:'https://authorization.example.invalid/authorize?redirect_uri=com.inkmemory.mobile.mcp%3A%2Foauth%2Fcallback',error:null,redirect_submitted:false,created_at:'2026-10-29T00:00:00Z',updated_at:'2026-10-29T00:00:00Z'}).then(()=>f.results[id]='completed').catch(()=>f.results[id]='failed');};
f.pending=()=>window.__appearanceFixture.read(key);
function Harness(){const [navigation,setNavigation]=useState({nonce:0,target:'menu'}),[active,setActive]=useState(true),[draft,setDraft]=useState('Original unsent Chat draft');return <div style={{height:'100dvh',display:'flex',flexDirection:'column'}}><textarea aria-label="Existing Chat draft" value={draft} onChange={event=>setDraft(event.target.value)}/><div><button onClick={()=>setNavigation(value=>({nonce:value.nonce+1,target:'resources'}))}>Open Calendar resources</button><button onClick={()=>setNavigation(value=>({nonce:value.nonce+1,target:'menu'}))}>Open Settings root</button><button onClick={()=>setActive(value=>!value)}>Toggle Settings</button></div><div style={{display:active?'flex':'none',flex:1,minHeight:0,flexDirection:'column'}}><SettingsPage ownerId="7" origin="http://localhost:5173" active={active} navigation={navigation} decks={[]} loading={false} transport={transport} onRefreshDecks={async()=>[]} onTryDeck={()=>{throw Error('Unexpected draft launch');}} onBack={()=>f.back++} onSessionExpired={()=>f.expired++} onConfigSaved={()=>f.saved++} logout={async()=>{f.logout++;if(f.logoutFails)throw Error('fixture logout failure');}}/></div></div>;}
if(location.search.includes('owner'))document.querySelector('#root').textContent='Resource owner fixture ready';else createRoot(document.querySelector('#root')).render(<Harness/>);
`;
let server:Awaited<ReturnType<typeof createServer>>,base:string;
const failures=new WeakMap<Page,string[]>();
test.beforeAll(async()=>{const root=fileURLToPath(new URL('../',import.meta.url));server=await createServer({root,configFile:false,logLevel:'silent',cacheDir:'/tmp/ink-native-settings-owner-20261029/vite-settings-navigation',define:{__DEV__:'false'},optimizeDeps:{noDiscovery:true,include:['react','react-dom','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime','react-native-web','react-native-svg','react-native-svg/lib/module/elements.web.js','i18next','react-i18next','zod','ai','react-markdown','remark-gfm','rehype-highlight']},resolve:{alias:[{find:/^react-native$/,replacement:root+'e2e/native/resources-platform-web-boundary.ts'},{find:/^react-native-svg$/,replacement:root+'e2e/native/svg-web-boundary.tsx'}]},server:{host:'127.0.0.1',port:0,strictPort:true},plugins:[{name:'native-settings-navigation-fixture',enforce:'pre',resolveId(id,importer){if(id==='/settings-navigation-entry.tsx')return '\0settings-navigation-entry';if(id.endsWith('/interfaceSettings')&&importer&&!importer.endsWith('interfaceSettings.ios.ts'))return root+'src/platform/interfaceSettings.ios.ts';},async load(id){return id==='\0settings-navigation-entry'?(await transformWithEsbuild(entry,'settings-navigation-entry.tsx',{loader:'tsx',jsx:'automatic',target:'esnext'})).code:null;},configureServer(vite){vite.middlewares.use(async(req,res,next)=>{if(req.url?.split('?')[0]!=='/native-settings-navigation')return next();res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml('/native-settings-navigation','<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"></head><body style="margin:0"><div id="root"></div><script type="module" src="/settings-navigation-entry.tsx"></script></body></html>'));});}}]});await server.listen();const address=server.httpServer?.address();if(!address||typeof address==='string')throw Error('SETTINGS_NAV_LISTENER');base=`http://127.0.0.1:${address.port}/native-settings-navigation`;});
test.afterAll(async()=>{await server?.close();});
test.beforeEach(async({page})=>{const errors:string[]=[];failures.set(page,errors);page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});await page.setViewportSize({width:390,height:844});await page.route('**/api/**',route=>new URL(route.request().url()).pathname.startsWith('/api/')?route.abort():route.continue());});
test.afterEach(async({page})=>{expect(failures.get(page)).toEqual([]);});
const facts=(page:Page)=>page.evaluate(()=>{const f=(window as any).__settingsNav,p=(window as any).__resourcePlatform;return {calls:f.calls,results:f.results,pending:f.pending(),prompts:p.prompts.map((value:any)=>value.operationId),cancelled:p.cancelled,expired:f.expired};});
async function owner(page:Page){await page.goto(base+'?owner=1');await expect(page.getByText('Resource owner fixture ready',{exact:true})).toBeVisible();await page.evaluate(()=>(window as any).__settingsNav.makeOwner('a','7'));}
test('native Settings opens its categories and preserves the original Chat draft',async({page})=>{
 await page.goto(base);await expect(page.getByRole('heading',{name:'Settings',exact:true})).toBeVisible();for(const name of ['General','Subscription','Work','Memory responses','AI models','Token distribution','About'])await expect(page.getByRole('button',{name,exact:true})).toBeVisible();
 for(const name of ['General','Subscription','Memory responses','AI models','About']){await page.getByRole('button',{name,exact:true}).click();await expect(page.getByRole('button',{name:/back/i}).first()).toBeVisible();await page.getByRole('button',{name:/back/i}).first().click();await expect(page.getByRole('heading',{name:'Settings',exact:true})).toBeVisible();}
 await page.getByRole('button',{name:'Work',exact:true}).click();await expect(page.getByRole('tablist',{name:'Work management categories',exact:true}).getByRole('tab')).toHaveText(["Kastention",'Resource links','Plugins']);await page.getByRole('tab',{name:'Plugins',exact:true}).click();await expect.poll(async()=>((await facts(page)).calls.filter((call:any)=>call.path==='/api/claude-plugins/installations').length)).toBe(1);await page.getByRole('button',{name:'Back',exact:true}).click();
 await page.evaluate(()=>(window as any).__settingsNav.logoutFails=true);await page.getByRole('button',{name:'Logout',exact:true}).click();await expect(page.getByRole('alert')).toHaveText('退出失败，请重试。');await expect(page.getByRole('textbox',{name:'Existing Chat draft'})).toHaveValue('Original unsent Chat draft');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('native Token distribution opens directly and discards its one-time value on exit',async({page})=>{
 await page.goto(base);
 const button=(name:string)=>page.getByRole('button',{name,exact:true});
 const tokens=button('Token distribution');
 await expect(tokens).toBeVisible();
 const menu=await page.getByRole('button').allTextContents();
 expect(menu.slice(menu.indexOf('AI models'),menu.indexOf('AI models')+3)).toEqual(['AI models','Token distribution','About']);
 await button('General').click();
 await expect(tokens).toBeHidden();
 await button('Back').first().click();
 expect((await facts(page)).calls.filter((c:any)=>c.path==='/api/settings/tokens')).toHaveLength(0);
 await page.getByRole('textbox',{name:'Search settings',exact:true}).fill('Quest');
 await tokens.click();
 await page.getByRole('textbox',{name:'Name',exact:true}).fill('Test client');
 await button('Create token').click();
 const secret=page.getByText('dpt_'+'b'.repeat(43),{exact:true});
 await expect(secret).toBeVisible();
 await button('Back').first().click();
 await expect(secret).toHaveCount(0);
 await tokens.click();
 await expect(page.getByText('Test client · Read only · Active',{exact:true})).toBeVisible();
 await expect(secret).toHaveCount(0);
});
test('native Settings search and Calendar resources intent reach the original resources pages',async({page})=>{
 await page.goto(base);await page.getByRole('textbox',{name:'Search settings',exact:true}).fill('notion');await page.getByRole('button',{name:'Resource links',exact:true}).click();await expect(page.getByRole('heading',{name:'资源链接',exact:true})).toBeVisible();await page.getByRole('button',{name:'Notion',exact:true}).click();await expect(page.getByRole('heading',{name:'Notion CLI',exact:true})).toBeVisible();await expect(page.getByRole('tab')).toHaveCount(0);await page.getByRole('button',{name:'← 资源',exact:true}).click();await expect(page.getByRole('heading',{name:'资源链接',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Open Settings root',exact:true}).click();await expect(page.getByRole('heading',{name:'Settings',exact:true})).toBeVisible();await page.getByRole('button',{name:'Open Calendar resources',exact:true}).click();await expect(page.getByRole('heading',{name:'资源链接',exact:true})).toBeVisible();await expect(page.getByRole('tab',{name:'Resource links',exact:true})).toHaveAttribute('aria-selected','true');
 await page.getByRole('button',{name:'Toggle Settings',exact:true}).click();await expect(page.getByRole('heading',{name:'资源链接',exact:true})).toHaveCount(0);await page.getByRole('button',{name:'Toggle Settings',exact:true}).click();await expect(page.getByRole('heading',{name:'资源链接',exact:true})).toBeVisible();await expect(page.getByRole('textbox',{name:'Existing Chat draft'})).toHaveValue('Original unsent Chat draft');expect((await facts(page)).calls.filter((call:any)=>call.method!=='GET')).toEqual([]);await page.screenshot({path:'/tmp/ink-native-settings-owner-20261029/native-settings-resources.png'});
});
for (const [reason, advice] of [
  ['CLAUDE_MCP_SCHEMA_CAPABILITY_MISSING', '联系管理员'],
  ['CLAUDE_MCP_DISABLED', '稍后再试'],
]) {
  test(`native Work keeps MCP actions unavailable for ${reason}`, async ({page}) => {
    await page.goto(base);
    await page.evaluate(value => { (window as any).__settingsNav.mcpReason = value; }, reason);
    await page.getByRole('button', {name: 'Work', exact: true}).click();
    await page.getByRole('tab', {name: 'Resource links', exact: true}).click();
    const feedback = page.getByRole('alert').filter({hasText: 'MCP'});
    await expect(feedback).toContainText(advice);
    await expect(feedback).not.toContainText(/自动重试|PostgreSQL|Drizzle|capability|0038/);
    await expect(page.getByRole('button', {name: '连接工具'})).toHaveCount(0);
    await expect(page.getByRole('button', {name: 'Notion', exact: true})).toBeEnabled();
  });
}

async function retryMcpDirectory(page: Page, expectedReads: number) {
  const retry = page.getByRole('button', {name: '重新读取 MCP', exact: true});
  await expect(page.getByText('尚未配置 MCP 服务')).toHaveCount(0);
  await expect(page.getByText(/已连接\s*0|已启用\s*0/)).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Notion', exact: true})).toBeEnabled();
  await page.evaluate(() => {
    const f = (window as any).__settingsNav;
    delete f.mcpCapabilityError;
    delete f.mcpServersError;
    f.mcpEnabled = true;
  });
  await retry.click();
  await expect(page.getByText('尚未配置 MCP 服务')).toBeVisible();
  await expect(page.getByRole('button', {name: '连接工具', exact: true})).toBeEnabled();
  await expect(page.getByRole('alert').filter({hasText: 'MCP'})).toHaveCount(0);
  await expect(retry).toHaveCount(0);
  const result = await facts(page);
  for (const path of ['/api/claude-mcp/capability', '/api/claude-mcp/servers']) {
    expect(result.calls.filter((call: {path: string}) => call.path === path)).toHaveLength(expectedReads);
  }
  expect(result.calls.every((call: {method: string}) => call.method === 'GET')).toBe(true);
  expect(result.expired).toBe(0);
}

for (const status of [503, 403]) {
  test(`native Work recovers MCP directory after servers returns ${status}`, async ({page}) => {
    await page.goto(base);
    await page.getByRole('button', {name: 'Work', exact: true}).click();
    await page.evaluate(code => {
      const f = (window as any).__settingsNav;
      f.mcpEnabled = true;
      f.mcpServersError = Response.json({error: {code: 'SERVER_LIST_FAILURE', message: 'fixture list error'}}, {status: code});
    }, status);
    await page.getByRole('tab', {name: 'Resource links', exact: true}).click();
    const alert = page.getByRole('alert').filter({hasText: 'MCP'});
    await expect(alert).toContainText(status === 403 ? '无权查看 MCP 服务列表' : '未能读取 MCP 服务列表');
    await expect(alert).not.toContainText(/fixture list error|SERVER_LIST_FAILURE/);
    await retryMcpDirectory(page, 2);
  });
}

test('native Work recovers MCP directory after the automatic capability retry fails', async ({page}) => {
  await page.clock.install({time: new Date('2026-12-20T00:00:00Z')});
  await page.clock.pauseAt(new Date('2026-12-20T00:00:01Z'));
  await page.goto(base);
  await page.getByRole('button', {name: 'Work', exact: true}).click();
  await page.getByRole('tab', {name: 'Resource links', exact: true}).click();
  const alert = page.getByRole('alert').filter({hasText: 'MCP'});
  await expect(alert).toContainText('自动重试');
  await page.evaluate(() => {
    (window as any).__settingsNav.mcpCapabilityError = Response.json(
      {error: {code: 'CAPABILITY_READ_FAILURE', message: 'fixture capability error'}}, {status: 503},
    );
  });
  await page.clock.fastForward(2000);
  await expect(alert).toContainText('未能确认 MCP 工具连接状态');
  await expect(page.getByText('自动重试')).toHaveCount(0);
  await expect(page.getByRole('button', {name: '连接工具', exact: true})).toHaveCount(0);
  await page.clock.fastForward(2000);
  await retryMcpDirectory(page, 3);
});

for (const status of [401, 403]) {
  test(`native Work clears a known result on ${status} and respects session ownership`, async ({page}) => {
    await page.goto(base);
    await page.getByRole('button', {name: 'Work', exact: true}).click();
    await page.getByRole('tab', {name: 'Resource links', exact: true}).click();
    const row = page.getByRole('button', {name: 'Notion', exact: true});
    await expect(row).toContainText(/0\s*个来源/);
    await page.evaluate(code => {
      const platform = (window as any).__resourcePlatform;
      platform.change('background');
      (window as any).__settingsNav.connectorResponse = Response.json({detail: 'access denied'}, {status: code});
      platform.change('active');
    }, status);
    const alerts = page.getByRole('alert');
    await expect(alerts.filter({hasText: 'Notion'})).toContainText(status === 401 ? '重新登录' : '账户权限');
    await expect(alerts.filter({hasText: 'MCP'})).toContainText('自动重试');
    await expect(alerts).toHaveCount(2);
    await expect(row).not.toContainText(/未连接|最近交互|个来源/);
    const result = await facts(page);
    expect(result.expired).toBe(status === 401 ? 1 : 0);
    expect(result.calls.every((call: {method: string}) => call.method === 'GET')).toBe(true);
  });
}

test('native Work retries unknown Notion status and keeps the last sources on a failed foreground refresh', async ({page}, info) => {
  await page.setViewportSize({width: 375, height: 667});
  await page.goto(base);
  await page.getByRole('button', {name: 'Work', exact: true}).click();
  await page.evaluate(() => {
    (window as any).__settingsNav.connectorResponse = Response.json({detail: 'Not Found'}, {status: 404});
  });
  await page.getByRole('tab', {name: 'Resource links', exact: true}).click();
  const row = page.getByRole('button', {name: 'Notion', exact: true});
  const alert = page.getByRole('alert').filter({hasText: /Notion|上次/});
  const retry = page.getByRole('button', {name: /重试/});
  await expect(alert).toContainText('未能读取 Notion 连接状态');
  await expect(page.getByText('Not Found')).toHaveCount(0);
  await expect(row).toBeEnabled();
  await expect(row).toContainText('状态未知');
  await expect(row).not.toContainText(/未连接|暂无交互|0\s*个来源/);
  await info.attach('native-first-read', {body: await page.screenshot(), contentType: 'image/png'});
  await page.evaluate(() => {
    (window as any).__settingsNav.connectorResponse = Response.json({connectors: [{
      id: 'notion-native', name: 'Notion Resource Connector', platform: 'notion', auth_status: 'authenticated',
      updated_at: '2026-10-29T00:00:00Z', last_synced_at: '2026-10-28T00:00:00Z',
      sources: [{id: 'source-db-old', external_id: 'db-old', resource_type: 'notion_database',
        title: '原有成功索引', sync_status: 'synced', page_count: 2, updated_at: '2026-10-28T00:00:00Z'}],
    }]});
  });
  await retry.click();
  await expect(row).toContainText('已连接');
  await expect(row).toContainText(/1\s*个来源/);
  await expect(alert).toHaveCount(0);
  await page.evaluate(() => {
    const platform = (window as any).__resourcePlatform;
    platform.change('background');
    (window as any).__settingsNav.connectorResponse = Response.json({detail: 'Not Found'}, {status: 404});
    platform.change('active');
  });
  await expect(alert).toContainText('上次');
  await expect(page.getByText('Not Found')).toHaveCount(0);
  await info.attach('native-refresh', {body: await page.screenshot(), contentType: 'image/png'});
  await expect(row).toContainText('已连接');
  await expect(row).toContainText(/1\s*个来源/);
  await page.evaluate(() => { delete (window as any).__settingsNav.connectorResponse; });
  await retry.click();
  await expect(row).toContainText('未连接');
  await expect(row).toContainText(/0\s*个来源/);
  await expect(alert).toHaveCount(0);
  await row.click();
  await expect(page.getByRole('heading', {name: 'Notion CLI', exact: true})).toBeVisible();
  await page.getByRole('button', {name: '← 资源', exact: true}).click();
  await expect(row).toContainText('未连接');
  await page.getByRole('button', {name: 'Back', exact: true}).click();
  await expect(page.getByRole('heading', {name: 'Settings', exact: true})).toBeVisible();
  await expect(page.getByRole('textbox', {name: 'Existing Chat draft'})).toHaveValue('Original unsent Chat draft');
  const result = await facts(page);
  expect(result.expired).toBe(0);
  expect(result.calls.every((call: {method: string}) => call.method === 'GET')).toBe(true);
});
test('resource owner stores only its original public operation ID and submits the same callback',async({page})=>{
 await owner(page);await page.evaluate(()=>(window as any).__settingsNav.authorize('a','op-a'));await expect.poll(async()=>(await facts(page)).prompts.length).toBe(1);const current=await facts(page);expect(JSON.parse(current.pending)).toEqual({owner_id:'7',value:'op-a'});await page.evaluate(()=>(window as any).__resourcePlatform.finish('op-a','com.inkmemory.mobile.mcp:/oauth/callback?code=fixture-private-code&state=fixture-private-state'));await expect.poll(async()=>(await facts(page)).results['op-a']).toBe('completed');const result=await facts(page);expect(result.calls).toHaveLength(1);expect(result.calls[0]).toMatchObject({path:'/api/claude-mcp/auth-operations/op-a/redirect',method:'POST',body:{redirect_url:'com.inkmemory.mobile.mcp:/oauth/callback?code=fixture-private-code&state=fixture-private-state'}});expect(result.pending).toBe('');
});
test('resource owner distinguishes user cancellation from account disposal',async({page})=>{
 await owner(page);await page.evaluate(()=>(window as any).__settingsNav.authorize('a','op-cancel'));await expect.poll(async()=>(await facts(page)).prompts.length).toBe(1);await page.evaluate(()=>(window as any).__resourcePlatform.cancel('op-cancel'));await expect.poll(async()=>(await facts(page)).results['op-cancel']).toBe('completed');expect((await facts(page)).calls.map((call:any)=>call.path)).toEqual(['/api/claude-mcp/auth-operations/op-cancel/cancel']);
 await page.evaluate(()=>{const f=(window as any).__settingsNav;f.calls=[];f.authorize('a','op-dispose');});await expect.poll(async()=>(await facts(page)).prompts.length).toBe(2);await page.evaluate(()=>{const f=(window as any).__settingsNav;f.owners.a.dispose();f.makeOwner('b','8');f.owners.b.forget('op-dispose');});await expect.poll(async()=>(await facts(page)).results['op-dispose']).toBe('failed');const result=await facts(page);expect(result.cancelled).toEqual(['op-dispose']);expect(result.calls).toEqual([]);expect(JSON.parse(result.pending)).toEqual({owner_id:'7',value:'op-dispose'});
});
test('resource owner aborts local reads and releases AppState observation without server writes',async({page})=>{
 await owner(page);await page.evaluate(()=>{const f=(window as any).__settingsNav;f.holdReads=true;f.results.read='pending';void f.owners.a.connector.listConnectors().catch(()=>f.results.read='aborted');f.owners.a.dispose();});await expect.poll(async()=>(await facts(page)).results.read).toBe('aborted');expect(await page.evaluate(()=>(window as any).__settingsNav.readAborted)).toBe(1);expect(await page.evaluate(()=>(window as any).__resourcePlatform.listeners.size)).toBe(0);expect((await facts(page)).calls.filter((call:any)=>call.method!=='GET')).toEqual([]);
});
test('resource owner combines page visibility with AppState and leaves refreshes read-only',async({page})=>{
 await owner(page);await page.evaluate(()=>{const f=(window as any).__settingsNav;f.visibility=[];f.refresh=0;f.owners.a.watchVisibility(()=>f.visibility.push(f.owners.a.isVisible()));f.owners.a.observation.subscribe(()=>f.refresh++,()=>{});f.owners.a.setVisible(true);(window as any).__resourcePlatform.change('background');(window as any).__resourcePlatform.change('active');f.owners.a.connector.notifyResourceConnectorsChanged({reason:'connector-updated'});f.owners.a.setVisible(false);});expect(await page.evaluate(()=>(window as any).__settingsNav.visibility)).toEqual([true,false,true,false]);expect(await page.evaluate(()=>(window as any).__settingsNav.refresh)).toBe(1);expect((await facts(page)).calls).toEqual([]);
});
