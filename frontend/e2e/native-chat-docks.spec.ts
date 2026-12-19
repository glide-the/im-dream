// [Input] Production native ToolConfirmationDock, SketchInputSurface, sketch document and confirmation API.
// [Output] Browser component checks for pending decisions, failed submissions and the native PNG handoff.
// [Pos] Isolated RNW harness. The file bridge, WebView transport and HTTP responses are local fixtures.
// [Sync] 2026-12-19: Exercise production controls without a device, account, model, database or file upload.
// [Sync] 2026-12-19: Check radio and standalone checkbox states when editing a failed tool answer and retrying.
import {expect, test, type Page} from '@playwright/test';
import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer, transformWithEsbuild, type ViteDevServer} from 'vite';

const platform = `
export * from 'react-native-web';
export const NativeModules={InkRuntime:{
  async importSketch({name,base64,maxBytes}){
    const f=window.dockFixture;
    const bytes=atob(base64);
    if(!bytes.startsWith('\\x89PNG\\r\\n\\x1a\\n') || bytes.length>maxBytes)throw Error('Unexpected sketch bytes');
    const id='picked-'+(f.imports.length+1);
    f.imports.push(id);
    return {id,name,size:bytes.length,type:'image/png',uri:'file:///fixture/'+id};
  },
  releaseFiles(ids){ window.dockFixture.released.push(...ids); }
}};
`;

// The same-origin frame runs the real editor. Only the WebView message channel
// and its imperative ref are substituted. Production code owns every receipt.
const webview = `
import {forwardRef,useImperativeHandle,useLayoutEffect,useRef} from 'react';
export const WebView=forwardRef(function WebView({source,onMessage},ref){
  const frame=useRef(null);
  useImperativeHandle(ref,()=>({
    injectJavaScript(script){frame.current.contentWindow.eval(script);},
    reload(){frame.current.contentWindow.location.reload();}
  }),[]);
  useLayoutEffect(()=>{
    window.dockFixture.deliver=(data,url=source.uri)=>onMessage({nativeEvent:{url,data}});
    return ()=>{delete window.dockFixture.deliver;};
  },[onMessage,source.uri]);
  return <iframe ref={frame} title="Local sketch editor" src={source.uri} style={{border:0,width:'100%',height:'100%'}}/>;
});
`;

const sketch = `
import {createRoot} from 'react-dom/client';
import SketchInputDocument from '/app/_dream/components/chat/SketchInputDocument.tsx';
import '/app/_dream/styles/tokens.css';
import '/app/_dream/index.css';
window.ReactNativeWebView={postMessage(data){window.parent.dockFixture.deliver(data,location.href);}};
createRoot(document.getElementById('root')).render(<SketchInputDocument/>);
`;

const entry = `
import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import i18n from '/app/_dream/i18n.ts';
import ToolConfirmationDock from '/app/_dream/components/chat/ToolConfirmationDock.native.tsx';
import SketchInputSurface from '/app/_dream/components/chat/SketchInputSurface.native.tsx';
import {confirmToolCall} from '/app/_dream/components/chat/toolConfirmation.ts';
import {loadBrowserSession} from '/app/_dream/lib/browserSession.ts';
await i18n.changeLanguage('en');
await loadBrowserSession(async()=>Response.json({user:{id:'1',email:'fixture@example.invalid',display_name:null,avatar_url:null,role:'user',created_at:null},csrf_token:'d'.repeat(43)}));
const f=window.dockFixture={requests:[],imports:[],released:[],added:[]};
const [kind,scenario]=location.hash.slice(1).split(':');
const question=kind==='askuser';
const confirmation={kind,toolCallId:'dock-'+kind,partKey:'dock-'+kind,toolName:question?'AskUserQuestion':'Read',
  input:question?{questions:scenario==='choices'?[
    {question:'Reading style',type:'radio',required:true,options:[{label:'Short summary',value:'short'},{label:'Full review',value:'full'}]},
    {question:'Include references',type:'checkbox',required:false}
  ]:[
    {question:'Choose sources',multiSelect:true,required:true,options:['Calendar','Notes']},
    {question:'Reading goal',required:true,type:'text'}
  ]}:{file_path:'notes.txt'}};
function transport(input,init){
  if(new URL(input,location.origin).pathname!=='/api/claude-agent/tool-confirm'||init.method!=='POST')throw Error('Unexpected request');
  const body=JSON.parse(init.body);
  f.requests.push(body);
  return new Promise(resolve=>{f.respond=status=>resolve(Response.json({ok:status===200,approved:body.approved},{status}));});
}
function Harness(){
  const [open,setOpen]=useState(true);
  const confirm=async(approved,reason,answers)=>{
    const receipt=await confirmToolCall('dock-thread',confirmation.toolCallId,approved,reason,answers,transport);
    if(receipt.state!=='resolved')throw Error('Confirmation unavailable');
    setOpen(false);
  };
  return <main style={{height:'100dvh',position:'relative'}}>
    <input aria-label="Existing draft" defaultValue="Keep this draft"/>
    {kind==='sketch'?<>
      <button type="button" onClick={()=>setOpen(true)}>Reopen sketch</button>
      <SketchInputSurface origin={location.origin} open={open} onClose={()=>setOpen(false)}
        onAdd={file=>new Promise(resolve=>{f.added.push(file.id);f.finishUpload=resolve;})}/>
    </>:open?<ToolConfirmationDock confirmation={confirmation} onConfirm={confirm}/>:null}
  </main>;
}
createRoot(document.getElementById('root')).render(<Harness/>);
`;

let server: ViteDevServer;
let base: string;
let cacheDir: string;
test.beforeAll(async()=>{
  cacheDir=await mkdtemp(join(tmpdir(),'ink-chat-docks-'));
  const modules=new Map([['react-native',platform],['react-native-webview',webview],
    ['/dock-entry.tsx',entry],['/sketch-entry.tsx',sketch]]);
  server=await createServer({
    root:fileURLToPath(new URL('../',import.meta.url)),configFile:false,cacheDir,logLevel:'silent',
    server:{host:'127.0.0.1',port:0,strictPort:true,hmr:false},
    optimizeDeps:{noDiscovery:true,include:['react','react-dom','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime','react-native-web','react-icons/lu','react-i18next','i18next','ai','zod']},
    plugins:[{
      name:'native-chat-dock-boundaries',enforce:'pre',
      resolveId(id){if(modules.has(id))return '\0dock:'+id;},
      async load(id){
        if(!id.startsWith('\0dock:'))return;
        const source=modules.get(id.slice(6));
        if(source)return transformWithEsbuild(source,'dock.tsx',{loader:'tsx',jsx:'automatic',target:'esnext'});
      },
      configureServer(vite){
        vite.middlewares.use(async(req,res,next)=>{
          const path=req.url;
          if(path!=='/native-docks'&&path!=='/native/sketch')return next();
          const script=path==='/native/sketch'?'sketch':'dock';
          res.setHeader('Content-Type','text/html');
          res.end(await vite.transformIndexHtml(path,'<!doctype html><html><head><link rel="icon" href="data:,"></head><body style="margin:0"><div id="root"></div><script type="module" src="/'+script+'-entry.tsx"></script></body></html>'));
        });
      },
    }],
  });
  await server.listen();
  const address=server.httpServer?.address();
  if(!address||typeof address==='string')throw Error('Missing local dock listener');
  base='http://127.0.0.1:'+address.port;
});
test.afterAll(async()=>{
  await server?.close();
  if(cacheDir)await rm(cacheDir,{recursive:true,force:true});
});
test.beforeEach(async({page})=>{
  await page.setViewportSize({width:390,height:844});
  page.on('pageerror',error=>{throw error;});
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    return url.origin===base&&!/^\/(api|auth)\//.test(url.pathname)?route.continue():route.abort();
  });
});

const requests=(page:Page)=>page.evaluate(()=>(window as any).dockFixture.requests);
const respond=(page:Page,status:number)=>page.evaluate(code=>(window as any).dockFixture.respond(code),status);

test('native approval is explicit and retains the pending controls until an accepted retry',async({page})=>{
  await page.goto(base+'/native-docks#confirm');
  const approve=page.getByRole('button',{name:'Approve',exact:true});
  const reject=page.getByRole('button',{name:'Reject',exact:true});
  await expect(approve).toBeEnabled();
  expect(await requests(page)).toEqual([]);
  await approve.click();
  await expect(approve).toBeDisabled();
  await expect(reject).toBeDisabled();
  const expected={thread_id:'dock-thread',tool_call_id:'dock-confirm',approved:true};
  expect(await requests(page)).toEqual([expected]);
  await respond(page,503);
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(reject).toBeEnabled();
  await approve.click();
  await expect(approve).toBeDisabled();
  await expect(page.getByRole('alert')).toHaveCount(0);
  expect(await requests(page)).toEqual([expected,expected]);
  await respond(page,200);
  await expect(approve).toHaveCount(0);
  await expect(page.getByLabel('Existing draft')).toHaveValue('Keep this draft');
});

for(const [kind,label,reason] of [
  ['confirm','Reject','User rejected the tool execution'],
  ['reject-only','Reject and continue','User rejected the tool execution'],
  ['askuser','Cancel','User cancelled the question'],
]){
  test('native '+kind+' sends only the explicit negative decision',async({page})=>{
    await page.goto(base+'/native-docks#'+kind);
    const button=page.getByRole('button',{name:label,exact:true});
    await expect(button).toBeEnabled();
    if(kind==='reject-only')await expect(page.getByRole('button',{name:'Approve'})).toHaveCount(0);
    if(kind==='askuser')await page.getByRole('textbox',{name:'Reading goal'}).fill('Do not submit this');
    await button.click();
    await expect(button).toBeDisabled();
    expect(await requests(page)).toEqual([{thread_id:'dock-thread',tool_call_id:'dock-'+kind,approved:false,reason}]);
    await respond(page,200);
    await expect(button).toHaveCount(0);
    await expect(page.getByLabel('Existing draft')).toHaveValue('Keep this draft');
  });
}

test('native question requires both inputs and preserves the completed answers on failure',async({page})=>{
  await page.goto(base+'/native-docks#askuser');
  const submit=page.getByRole('button',{name:'Submit',exact:true});
  const source=page.getByRole('checkbox',{name:'Notes',exact:true});
  const goal=page.getByRole('textbox',{name:'Reading goal'});
  await expect(submit).toBeDisabled();
  await source.click();
  await expect(submit).toBeDisabled();
  await goal.fill('Review the notes');
  await submit.click();
  await expect(source).toBeDisabled();
  await respond(page,503);
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(source).toBeChecked();
  await expect(goal).toHaveValue('Review the notes');
  await submit.click();
  const expected={thread_id:'dock-thread',tool_call_id:'dock-askuser',approved:true,
    answers:{'Choose sources':['Notes'],'Reading goal':'Review the notes'}};
  await expect.poll(()=>requests(page)).toEqual([expected,expected]);
  await respond(page,200);
  await expect(submit).toHaveCount(0);
});

test('native radio and standalone checkbox answers remain editable after a failed submission',async({page})=>{
  await page.goto(base+'/native-docks#askuser:choices');
  const short=page.getByRole('radio',{name:'Short summary',exact:true});
  const full=page.getByRole('radio',{name:'Full review',exact:true});
  const references=page.getByRole('checkbox',{name:'Include references',exact:true});
  const submit=page.getByRole('button',{name:'Submit',exact:true});
  const decision={thread_id:'dock-thread',tool_call_id:'dock-askuser',approved:true};
  const first={...decision,answers:{'Reading style':'short','Include references':true}};
  const revised={...decision,answers:{'Reading style':'full','Include references':false}};

  await expect(submit).toBeDisabled();
  for(const choice of [short,full,references])await expect(choice).toHaveAttribute('aria-checked','false');
  await references.click();
  await expect(submit).toBeDisabled();
  await short.click();
  await expect(short).toBeChecked();
  await expect(references).toBeChecked();
  expect(await requests(page)).toEqual([]);
  await submit.click();
  for(const choice of [short,full,references,submit])await expect(choice).toBeDisabled();
  await expect.poll(()=>requests(page)).toEqual([first]);
  await respond(page,503);

  await expect(page.getByRole('alert')).toBeVisible();
  for(const choice of [short,references]){
    await expect(choice).toBeEnabled();
    await expect(choice).toBeChecked();
    await expect(choice).toContainText('✓');
  }
  await expect(full).toHaveAttribute('aria-checked','false');
  await full.click();
  await references.click();
  await expect(full).toBeChecked();
  await expect(full).toContainText('✓');
  for(const choice of [short,references]){
    await expect(choice).toHaveAttribute('aria-checked','false');
    await expect(choice).not.toContainText('✓');
  }
  expect(await requests(page)).toEqual([first]);
  await submit.click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect.poll(()=>requests(page)).toEqual([first,revised]);
  await respond(page,200);
  await expect(submit).toHaveCount(0);
  await expect(page.getByLabel('Existing draft')).toHaveValue('Keep this draft');
  expect(await requests(page)).toEqual([first,revised]);
});

test('native sketch retains ink after rejection and transfers only the accepted PNG handle',async({page})=>{
  await page.goto(base+'/native-docks#sketch');
  const editor=page.frameLocator('iframe[title="Local sketch editor"]');
  const canvas=editor.locator('canvas');
  const add=editor.getByRole('button',{name:'Add to message',exact:true});
  await expect(add).toBeDisabled();
  await canvas.scrollIntoViewIfNeeded();
  const box=(await canvas.boundingBox())!;
  await page.mouse.move(box.x+box.width*.35,box.y+box.height*.5);
  await page.mouse.down();
  await page.mouse.move(box.x+box.width*.6,box.y+box.height*.55,{steps:12});
  await page.mouse.up();
  await expect(add).toBeEnabled();
  await editor.getByRole('button',{name:'Back',exact:true}).last().click();
  await expect(canvas).toHaveCount(0);
  await page.getByRole('button',{name:'Reopen sketch'}).click();
  await add.click();
  const facts=()=>page.evaluate(()=>{
    const {imports,added,released}=(window as any).dockFixture;
    return {imports,added,released};
  });
  await expect.poll(facts).toEqual({imports:['picked-1'],added:['picked-1'],released:[]});
  await expect(editor.getByRole('button',{name:'Adding…',exact:true})).toBeDisabled();
  await page.evaluate(()=>(window as any).dockFixture.finishUpload(false));
  await expect(add).toBeEnabled();
  expect((await facts()).released).toEqual(['picked-1']);
  await add.click();
  await expect.poll(facts).toEqual({imports:['picked-1','picked-2'],added:['picked-1','picked-2'],released:['picked-1']});
  await page.evaluate(()=>(window as any).dockFixture.finishUpload(true));
  await expect(canvas).toHaveCount(0);
  await page.getByRole('button',{name:'Reopen sketch'}).click();
  await expect(add).toBeDisabled();
  expect((await facts()).released).toEqual(['picked-1']);
  await expect(page.getByLabel('Existing draft')).toHaveValue('Keep this draft');
  expect(await requests(page)).toEqual([]);
});
