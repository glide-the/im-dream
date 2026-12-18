// [Sync] 2026-12-19: Cover the localized native home heading, action geometry and enlarged text at the RN Web boundary.
// [Sync] 2026-12-18: Exercise keyboard and outside dismissal of the launcher menu on both viewport sizes.
// [Sync] 2026-12-18: Distinguish the home preview action from editing, and retain eligibility and search after returning.
// [Sync] 2026-11-03: assert Kastention / 卡片结构 display names; preserve fixture-owned names, IDs, routes and business payloads.
// [Input] Original Web panels, Native launcher and persisted-shape Deck/Voice fixtures.
// [Output] Home eligibility, preview fields and draft-only Chat handoff regression evidence.
// [Pos] Provider-free UI/selection qualification; no backend, account or model execution.
// Impact: Project/Episode/canonical artifact/Run-private publication/Hook/DB are out of scope.
// Shared conversation remains unchanged; only local preview, search and callback intent change.
import {expect,test,type Locator,type Page} from '@playwright/test';
import {createServer,transformWithEsbuild} from 'vite';
import {fileURLToPath} from 'node:url';
import {isDeckHomeVisible,isSystemDeckDisplay,matchesDeckHomeQuery,deckPreviewVoices,deckExamplePrompt} from '../app/_dream/components/deck/deckPresentation';
import type {Deck,Voice} from '../app/_dream/api/voiceApi';

const voices:Voice[]=[
  {id:'disabled',deck_id:'published',name:'Disabled author',enabled:false,system_prompt:'Disabled example',icon:'brain',color:'blue',is_system:false},
  {id:'writer',deck_id:'published',name:'Writer',enabled:true,system_prompt:'\n  Keep the original first line  \nSecond line',icon:'brain',color:'blue',is_system:false},
  {id:'editor',deck_id:'published',name:'Editor',enabled:true,system_prompt:'',icon:'brain',color:'green',is_system:false},
  {id:'fourth',deck_id:'published',name:'Fourth Agent',enabled:true,system_prompt:'Fourth example',icon:'brain',color:'green',is_system:false},
];
const published:Deck={id:'published',name:'Published Notes',name_zh:'已发布笔记',description:'Published description',enabled:true,is_system:false,agent_type:'chat',agent_type_revision:1,
  deck_version_capability:true,deck_version:2,deck_version_dirty:false,deck_version_status:'published',deck_plugin_version:'0.1.12',updated_at:'2026-10-28T00:00:00Z',voices};
const decks:Deck[]=[published,{...published,id:'draft',name:'Unpublished Notes',deck_version_dirty:true},{...published,id:'disabled-deck',name:'Disabled Deck',enabled:false},
  {...published,id:'system',name:'System Notes',is_system:true,enabled:false,deck_version:undefined,voices:[]},
  {...published,id:'dream',name:'Dream Workspace',agent_type:'dream'}];

test('home eligibility preserves system defaults and exact published-clean user facts',()=>{
  expect(decks.filter(isDeckHomeVisible).map(deck=>deck.id)).toEqual(['published','system','dream']);
  expect(isSystemDeckDisplay({...published,publish_block_reason:'default_initialized',enabled:false})).toBe(true);
  for(const patch of [{deck_version_capability:false},{deck_version:0},{deck_version_dirty:undefined},{deck_version_status:'draft' as const}])expect(isDeckHomeVisible({...published,...patch})).toBe(false);
  expect(matchesDeckHomeQuery(published,'  NOTES ')).toBe(true);expect(matchesDeckHomeQuery(published,'发布')).toBe(true);expect(matchesDeckHomeQuery(published,'unknown')).toBe(false);
});
test('preview retains original trial fallback, three examples and first nonempty prompt line',()=>{
  expect(deckPreviewVoices(published)).toEqual({voices,trialVoice:voices[1],examples:voices.slice(0,3)});
  expect(deckPreviewVoices({...published,voices:[voices[0]]}).trialVoice).toBe(voices[0]);
  expect(deckPreviewVoices({...published,voices:[]}).trialVoice).toBeNull();
  expect(deckExamplePrompt(published,voices[1],'fallback')).toBe('Keep the original first line');
  expect(deckExamplePrompt(published,voices[2],'fallback')).toBe('Published description');
});

const entry=`
import React,{useState} from 'react';import {createRoot} from 'react-dom/client';
import i18n from '/app/_dream/i18n.ts';import '/app/_dream/styles/tokens.css';
import {DeckLaunchPanel,DeckPreviewPanel} from '/app/_dream/components/deck/DeckManagerPanels.tsx';
import NativeScreen from '/app/_dream/components/deck/DeckLaunchScreen.native.tsx';
const decks=${JSON.stringify(decks)};
const f=window.__deckLaunchFixture={trials:[],refreshes:0,edits:[],creates:0,settings:0};
const options=new URLSearchParams(location.search),native=options.has('native');
await i18n.changeLanguage(options.get('lang')==='zh'?'zh':'en');
function Fixture(){const [position,setPosition]=useState(),[id,setId]=useState(null),deck=decks.find(deck=>deck.id===id);const trial=(deck,voice,input)=>f.trials.push({deckId:deck.id,voiceId:voice.id,input});
return native?<div style={{height:'100vh',display:'flex',flexDirection:'column'}}><NativeScreen decks={decks} active loading={false} onRefresh={()=>f.refreshes++} onTryDeck={trial}
  onCreateDeck={()=>f.creates++} creatingDeck={options.has('creating')} onOpenSettings={()=>f.settings++}/></div>:
<div className="deck-manager-shell deck-manager-shell--launcher" style={{height:'100dvh'}}><div className="deck-manager-shell__scroll"><div className="deck-manager-shell__content">{deck?<DeckPreviewPanel deck={deck} launchError={null} launchingDream={false} onBack={()=>setId(null)} onEditDeck={id=>f.edits.push(id)} onTryDeck={(id,voice,input)=>trial(decks.find(deck=>deck.id===id),voice,input)}/>:
<DeckLaunchPanel decks={decks} creatingDeck={false} refreshingDecks={false} refreshError={null} operationError={null} onCreateDeck={()=>f.creates++} onRefreshDecks={()=>f.refreshes++} position={position} onOpenDeck={(id,position)=>{setPosition(position);setId(id);}} onOpenSettings={()=>f.settings++}/>}</div></div></div>}
createRoot(document.getElementById('root')).render(<Fixture/>);
`;
let server:Awaited<ReturnType<typeof createServer>>,base:string;
const diagnostics=new WeakMap<Page,string[]>();
test.beforeAll(async()=>{
  const root=fileURLToPath(new URL('../',import.meta.url));
  server=await createServer({root,configFile:false,logLevel:'silent',cacheDir:'/tmp/ink-ios-deck-launch-20261029/vite',
    optimizeDeps:{noDiscovery:true,include:['react','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime','react-native-web','react-native-svg','react-native-svg/lib/module/elements.web.js','i18next','react-i18next']},
    resolve:{alias:[{find:/^react-native$/,replacement:root+'e2e/native/platform-web-boundary.ts'},{find:/^react-native-svg$/,replacement:root+'e2e/native/svg-web-boundary.tsx'}]},
    server:{host:'127.0.0.1',port:0,strictPort:true},plugins:[{name:'deck-presentation-fixture',enforce:'pre',resolveId(id){if(id==='/deck-presentation-entry.tsx')return '\0deck-presentation-entry';},
      async load(id){if(id==='\0deck-presentation-entry')return transformWithEsbuild(entry,'deck-presentation-entry.tsx',{loader:'tsx',jsx:'automatic',target:'esnext'});},
      configureServer(vite){vite.middlewares.use(async(req,res,next)=>{if(req.url?.split('?')[0]!=='/deck-presentation-fixture')return next();res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml('/deck-presentation-fixture','<html><head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"></head><body style="margin:0"><div id="root"></div><script type="module" src="/deck-presentation-entry.tsx"></script></body></html>'));});}}]});
  await server.listen();const address=server.httpServer?.address();if(!address || typeof address==='string')throw Error('FIXTURE_LISTENER_MISSING');base=`http://127.0.0.1:${address.port}/deck-presentation-fixture`;
});
test.afterAll(async()=>{await server?.close();});
test.beforeEach(async({page})=>{const errors:string[]=[];diagnostics.set(page,errors);page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});await page.route('**/*',route=>new URL(route.request().url()).origin===new URL(base).origin?route.continue():route.abort());});
test.afterEach(async({page})=>{expect(diagnostics.get(page)).toEqual([]);});
for (const width of [390,1280]) {
  test('Web launcher has one title and restores its filtered scroll position at '+width+'px',async({page})=>{
    await page.setViewportSize({width,height:350});
    await page.goto(base);
    const home=page.locator('[data-deck-manager-launcher]');
    const title=home.getByRole('heading',{level:1,name:'Kastention',exact:true});
    await expect(title).toBeVisible();
    await expect(home.getByText('Kastention',{exact:true})).toHaveCount(1);
    await expect(home.locator('.deck-manager-home__topbar h1')).toHaveCount(1);
    await expect(home.locator('.deck-manager-home__header p')).toContainText('Open an available Kastention');
    const search=home.getByRole('searchbox');
    const create=home.locator('.deck-manager-create-action');
    await create.click();
    await expect(home.getByRole('menuitem')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(home.getByRole('menu')).toHaveCount(0);
    await expect(create).toBeFocused();
    await create.click();
    await search.click({position:{x:8,y:10}});
    await expect(home.getByRole('menu')).toHaveCount(0);
    await expect(search).toBeFocused();
    await search.fill('NOTES');
    const chat=home.locator('.deck-manager-filter-tabs').getByRole('tab').nth(1);
    await chat.click();
    const scroller=page.locator('.deck-manager-shell__scroll');
    const row=home.locator('.deck-manager-launch-card[data-deck-home-id="published"]');
    await row.focus();
    await row.evaluate(node=>node.scrollIntoView({block:'center'}));
    const top=await scroller.evaluate(node=>node.scrollTop);
    expect(top).toBeGreaterThan(0);
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-deck-preview-id="published"]')).toBeVisible();
    await page.getByRole('button',{name:/Back to Kastention/}).click();
    await expect(row).toBeFocused();
    await expect(search).toHaveValue('NOTES');
    await expect(chat).toHaveAttribute('aria-selected','true');
    await expect.poll(()=>scroller.evaluate(node=>node.scrollTop)).toBe(top);
    expect(await scroller.evaluate(node=>node.scrollWidth<=node.clientWidth)).toBe(true);
  });
}
async function bounds(locator:Locator) {
  return locator.evaluate(element=>{
    const {top,left,bottom,right,width,height}=element.getBoundingClientRect();
    return {top,left,bottom,right,width,height};
  });
}
for(const {width,lang,scheme} of [
  {width:320,lang:'en',scheme:'light'}, {width:390,lang:'zh',scheme:'dark'},
] as const) {
  test('Native launcher groups localized actions under one title at '+width+'px',async({page},testInfo)=>{
    const zh=lang==='zh',name=zh?'卡片结构':'Kastention';
    const url=base+'?native=1&lang='+lang;
    await page.emulateMedia({colorScheme:scheme});
    await page.setViewportSize({width,height:720});
    await page.goto(url);
    const home=page.getByTestId('native-deck-home');
    const header=home.getByTestId('native-deck-header');
    const title=header.getByRole('heading',{name,exact:true});
    const refresh=header.getByRole('button',{name:zh?'刷新':'Refresh',exact:true});
    const create=header.getByRole('button',{name:zh?'创建':'Create',exact:true});
    const search=home.getByRole('textbox',{name:zh?'搜索正式可用的卡片结构':'Search available Kastention',exact:true});
    const installed=home.getByTestId('native-deck-installed-heading');
    const settings=installed.getByRole('button',{name:zh?'打开卡片结构设置':'Open Kastention settings',exact:true});
    await expect(title).toBeVisible();
    await expect(home.getByText(name,{exact:true})).toHaveCount(1);
    await expect(installed.getByRole('heading',{name:zh?'已安装':'Installed',exact:true})).toBeVisible();
    const [heading,reload,add,field,gear]=await Promise.all([title,refresh,create,search,settings].map(bounds));
    for(const target of [reload,add,field,gear]) {
      expect(target.width).toBeGreaterThanOrEqual(44);
      expect(target.height).toBeGreaterThanOrEqual(44);
    }
    expect(heading.left).toBeCloseTo(field.left,0);
    expect(heading.right).toBeLessThanOrEqual(reload.left);
    expect(reload.right).toBeLessThanOrEqual(add.left);
    expect(add.right).toBeLessThanOrEqual(field.right);
    for(const action of [reload,add]) {
      expect(action.top).toBeLessThan(heading.bottom);
      expect(action.bottom).toBeGreaterThan(heading.top);
      expect(action.bottom).toBeLessThan(field.top);
    }
    expect(field.bottom).toBeLessThanOrEqual(gear.top);
    await page.screenshot({path:testInfo.outputPath('native-home-'+lang+'.png')});
    const border=()=>search.evaluate(element=>getComputedStyle(element).borderTopColor);
    const idleBorder=await border();
    await search.focus();
    await expect.poll(border).not.toBe(idleBorder);
    await refresh.click();
    await create.click();
    await settings.click();
    expect(await page.evaluate(()=>(window as any).__deckLaunchFixture)).toMatchObject({refreshes:1,creates:1,settings:1});

    await page.goto(url+'&creating=1');
    const busy=header.getByRole('button',{name:zh?'正在创建卡片结构…':'Creating Kastention…',exact:true});
    await expect(busy).toBeDisabled();
    await expect(busy).toHaveAttribute('aria-busy','true');
    expect((await bounds(busy)).width).toBeCloseTo(add.width,0);
    // Enlarge the title at this boundary to exercise reflow. Device text scaling is a separate check.
    await page.setViewportSize({width:320,height:720});
    await page.addStyleTag({content:'[data-testid="native-deck-title"], [data-testid="native-deck-title"] * {font-size: 52px !important; line-height: 1.3 !important;}'});
    expect((await bounds(title)).bottom).toBeLessThanOrEqual((await bounds(refresh)).top);
    expect((await bounds(busy)).right).toBeLessThanOrEqual((await bounds(search)).right);
    expect((await bounds(header)).bottom).toBeLessThan((await bounds(search)).top);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.setViewportSize({width:844,height:390});
    await expect.poll(async()=>(await bounds(title)).bottom>(await bounds(refresh)).top).toBe(true);
    await expect(settings).toBeInViewport();
  });
}
for(const native of [false,true]) {
  const kind=native?'Native presentation boundary':'original Web';
  test(`${kind} preserves eligibility, search, original preview and draft-only example callback`,async({page})=>{
    await page.setViewportSize({width:390,height:844});await page.goto(base+(native?'?native=1':''));
    const row = native ? page.getByTestId('native-deck-card-published') : page.locator('.deck-manager-launch-card[data-deck-home-id="published"]');
    await expect(row).toBeVisible();
    await expect(row).toHaveAccessibleName('Open Published Notes');
    await expect(page.getByRole('button',{name:'Edit Published Notes',exact:true})).toHaveCount(0);
    await expect(page.getByRole('button',{name:'Open Unpublished Notes',exact:true})).toHaveCount(0);
    await expect(page.getByRole('button',{name:'Open Disabled Deck',exact:true})).toHaveCount(0);
    await expect(page.getByRole('button',{name:'Edit Unpublished Notes',exact:true})).toHaveCount(0);await expect(page.getByRole('button',{name:'Edit Disabled Deck',exact:true})).toHaveCount(0);
    if(native)await expect(page.getByText('Dream Workspace',{exact:true})).toHaveCount(0);
    else {
      const filters = page.locator('.deck-manager-filter-tabs').getByRole('tab');
      await filters.first().press('ArrowLeft');
      await expect(filters.last()).toBeFocused();
      await expect(filters.first()).toHaveAttribute('aria-selected', 'true');
      await page.keyboard.press('Home');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Space');
      await expect(filters.nth(1)).toHaveAttribute('aria-selected', 'true');
    }
    await page.getByRole(native?'textbox':'searchbox',{name:"Search available Kastention"}).fill('NOTES');
    await row.click();
    await expect(page.getByText('Agents 4',{exact:true})).toBeVisible();await expect(page.getByText('0.1.12',{exact:true})).toBeVisible();
    const example=page.getByRole('button',{name:native?'Writer: Keep the original first line':/Writer.*Keep the original first line/});await example.click();
    expect(await page.evaluate(()=>(window as any).__deckLaunchFixture.trials)).toEqual([{deckId:'published',voiceId:'writer',input:'Keep the original first line'}]);
    await page.getByRole('button',{name:/Try now/}).click();
    expect(await page.evaluate(()=>(window as any).__deckLaunchFixture.trials)).toEqual([{deckId:'published',voiceId:'writer',input:'Keep the original first line'},{deckId:'published',voiceId:'writer'}]);
    await page.getByRole('button',{name:/Back to Kastention/}).click();await expect(row).toHaveAccessibleName('Open Published Notes');
    await expect(page.getByRole(native?'textbox':'searchbox',{name:'Search available Kastention'})).toHaveValue('NOTES');
    if (!native) {
      await expect(row).toBeFocused();
      await expect(page.locator('.deck-manager-filter-tabs').getByRole('tab').nth(1)).toHaveAttribute('aria-selected','true');
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  });
}
