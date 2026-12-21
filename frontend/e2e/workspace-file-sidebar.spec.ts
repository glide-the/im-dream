// [Sync] 2026-12-19: Serve the same fixture shell with the initial closed-state search parameter.
// [Sync] 2026-12-18: cover initial close, folder reentry, late replies, revoked access and recoverable loads.
// [Input] Original Web FileSidebar, shared Workspace API/model, public-shaped fixtures and installed Chrome.
// [Output] DELETE/CSRF, failure recovery, folder upload/download and shared tree/read contracts without business data writes.
// [Pos] Provider-free Web compatibility gate; Project/Episode/Thread persistence, Hook and actual filesystem remain outside scope.
// [Sync] 2026-10-28: exercise the original visible file controls before native sidebar reuse.
import {expect,test} from '@playwright/test';
import {createServer} from 'vite';
import {createServer as netServer} from 'node:net';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {loadBrowserSession,clearBrowserSession} from '../app/_dream/lib/browserSession';
import {readWorkspaceFileTree,deleteWorkspaceFile,buildTree,flattenVisible} from '../app/_dream/api/workspaceFilesApi';
const csrf='f'.repeat(43),file={name:'report.md',path:'files/report.md',isDirectory:false,size:12,modifiedAt:'2026-10-28T00:00:00Z'};
let server:Awaited<ReturnType<typeof createServer>>,base:string;
test.beforeAll(async()=>{
 const port=await new Promise<number>((resolve,reject)=>{const s=netServer();s.once('error',reject);s.listen(0,'127.0.0.1',()=>{const a=s.address();if(!a||typeof a==='string')return reject(Error('PORT'));s.close(e=>e?reject(e):resolve(a.port));});});
 server=await createServer({root:fileURLToPath(new URL('../',import.meta.url)),configFile:false,logLevel:'silent',cacheDir:'/tmp/ink-workspace-sidebar-web-cache-20261028',esbuild:{jsx:'automatic'},optimizeDeps:{noDiscovery:true,include:['react','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime','i18next','react-i18next','zod']},server:{host:'127.0.0.1',port,strictPort:true},plugins:[{name:'original-workspace-sidebar',resolveId(id){if(id==='/workspace-sidebar.js')return '\0workspace-sidebar';},load(id){if(id==='\0workspace-sidebar')return `
 import React,{useState} from 'react';import {createRoot} from 'react-dom/client';
 import i18n from '/app/_dream/i18n.ts';
 await i18n.changeLanguage('en');
 import FileSidebar from '/app/_dream/components/dashboard/FileSidebar.tsx';import {loadBrowserSession} from '/app/_dream/lib/browserSession.ts';import '/app/_dream/styles/tokens.css';
 await loadBrowserSession(async()=>Response.json({user:{id:'1',email:'fixture@example.invalid',display_name:null,avatar_url:null,role:'user',created_at:null},csrf_token:'${csrf}'}));
 function Harness(){
  const [open,setOpen]=useState(!location.search.includes('closed'));
  const [sessionId,setSession]=useState('fixture-thread');
  return React.createElement('div',{style:{display:'flex',height:'100vh'}},
    React.createElement('main',null,
      React.createElement('textarea',{'aria-label':'Source draft',defaultValue:'Existing draft'}),
      React.createElement('button',{onClick:()=>setOpen(true)},'Open files'),
      React.createElement('button',{onClick:()=>setSession('thread-b')},'Switch Thread')),
    React.createElement(FileSidebar,{sessionId,open,onClose:()=>setOpen(false)}));
 }
 createRoot(document.querySelector('#root')).render(React.createElement(Harness));`;},configureServer(vite){vite.middlewares.use(async(req,res,next)=>{if(req.url?.split('?')[0]!=='/workspace-sidebar')return next();res.setHeader('Content-Type','text/html');res.end(await vite.transformIndexHtml('/workspace-sidebar','<html><head><link rel="icon" href="data:,"></head><body style="margin:0"><div id="root"></div><script type="module" src="/workspace-sidebar.js"></script></body></html>'));});}}]});await server.listen();base=`http://127.0.0.1:${port}/workspace-sidebar`;
});
test.afterAll(async()=>{await server?.close();});
test.beforeEach(async({page})=>{page.on('pageerror',error=>{throw error;});});
test.afterEach(()=>clearBrowserSession());
test('original delete uses DELETE and CSRF, refreshes only after success and retains the source draft',async({page})=>{
 const writes:unknown[]=[],errors:string[]=[];let removed=false;
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/workspace/files**',async route=>{
  const req=route.request();expect(req.headers()['x-ink-csrf']).toBe(csrf);expect(req.headers().authorization).toBeUndefined();
  if(req.method()==='DELETE'){writes.push(req.postDataJSON());removed=true;return route.fulfill({json:{deleted:true}});}
  expect(req.method()).toBe('GET');return route.fulfill({json:{files:removed?[]:[{...file,path:'report.md'}]}});
 });await page.goto(base);await page.getByRole('button',{name:'Delete report.md',exact:true}).click();await expect(page.getByRole('button',{name:'Delete report.md',exact:true})).toHaveCount(0);
 expect(writes).toEqual([{sessionId:'fixture-thread',path:'report.md'}]);await expect(page.getByRole('textbox',{name:'Source draft'})).toHaveValue('Existing draft');expect(errors).toEqual([]);
});
test('original failed delete retains the file and exposes the actual error before an explicit retry',async({page})=>{
 let attempts=0,removed=false;await page.route('**/api/workspace/files**',route=>{
  if(route.request().method()==='DELETE'){attempts++;if(attempts===1)return route.fulfill({status:503,json:{error:'Fixture delete unavailable'}});removed=true;return route.fulfill({json:{deleted:true}});}
  return route.fulfill({json:{files:removed?[]:[{...file,path:'report.md'}]}});
 });await page.goto(base);const remove=page.getByRole('button',{name:'Delete report.md',exact:true});await remove.click();await expect(page.getByText('Fixture delete unavailable',{exact:true})).toBeVisible();await expect(remove).toBeVisible();expect(attempts).toBe(1);await remove.click();await expect(remove).toHaveCount(0);expect(attempts).toBe(2);
});
test('original folder selection uploads into that path and directory download remains ZIP',async({page})=>{
 const uploads:string[]=[];await page.route('**/api/workspace/files**',route=>{
  const req=route.request(),url=new URL(req.url());expect(req.headers()['x-ink-csrf']).toBe(csrf);
  if(url.pathname.endsWith('/download'))return route.fulfill({contentType:'application/zip',headers:{'Content-Disposition':'attachment; filename="project.zip"'},body:Buffer.from('UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA==','base64')});
  if(req.method()==='POST'){uploads.push(req.postDataBuffer()!.toString());return route.fulfill({json:{uploaded:['project/note.txt']}});}
  return route.fulfill({json:{tree:[{name:'project',path:'project',isDirectory:true,size:0,modifiedAt:file.modifiedAt,children:[{...file,path:'project/report.md'}]}]}});
 });await page.goto(base);const downloadEvent=page.waitForEvent('download');await page.getByRole('button',{name:'Download project as ZIP',exact:true}).click();expect((await downloadEvent).suggestedFilename()).toBe('project.zip');
 await page.getByRole('button',{name:'Open project',exact:true}).click();
 await page.locator('input[type=file]').first().setInputFiles({name:'note.txt',mimeType:'text/plain',buffer:Buffer.from('Fixture note')});
 await expect.poll(()=>uploads.length).toBe(1);expect(uploads[0]).toContain('name="path"\r\n\r\nproject');expect(uploads[0]).toContain('filename="note.txt"');expect(uploads[0]).toContain('name="relativePath"\r\n\r\nnote.txt');
});
test('shared tree/read transport keeps normalization, cancellation, authentication and error semantics',async()=>{
 await loadBrowserSession(async()=>Response.json({user:{id:'1',email:'fixture@example.invalid',display_name:null,avatar_url:null,role:'user',created_at:null},csrf_token:csrf}));
 const c=new AbortController();let calls=0;const transport:typeof fetch=async(input,init)=>{calls++;expect(new Headers(init?.headers).get('x-ink-csrf')).toBe(csrf);expect(init?.signal).toBe(c.signal);expect(new URL(String(input),'http://fixture.invalid').searchParams.get('recursive')).toBe('1');return Response.json({files:[file]});};
 const tree=await readWorkspaceFileTree('fixture-thread',{transport,signal:c.signal});expect(flattenVisible(tree,'files')[0].path).toBe(file.path);expect(buildTree([{...file,path:'files\\report.md'}])[0].children?.[0].path).toBe(file.path);expect(calls).toBe(1);
 await expect(deleteWorkspaceFile('fixture-thread','files/report.md',async(_,init)=>{expect(init?.method).toBe('DELETE');expect(JSON.parse(String(init?.body))).toEqual({sessionId:'fixture-thread',path:file.path});return Response.json({error:'Original denied'},{status:403});})).rejects.toThrow('Original denied');
});

test('closed sidebar reopens at the same folder and submits one directory with relative paths', async ({page}, info) => {
  const writes: string[] = [];
  await page.setViewportSize({width: 320, height: 420});
  await page.route('**/api/workspace/files**', route => {
    if (route.request().method() === 'POST') {
      writes.push(route.request().postDataBuffer()!.toString());
      return route.fulfill({json: {uploaded: ['project/folder/notes/a.txt']}});
    }
    return route.fulfill({json: {files: [{...file, path: 'project/report.md'}]}});
  });
  await page.goto(base + '?closed');
  const launch = page.getByRole('button', {name: 'Open files'});
  await launch.click();
  const panel = page.getByRole('dialog', {name: 'Files'});
  await expect(panel.getByRole('button', {name: 'Close files'})).toBeFocused();
  await expect(panel.locator('input[webkitdirectory]')).toHaveCount(1);
  await panel.getByRole('button', {name: 'Open project'}).click();
  await expect(panel.getByText('report.md', {exact: false}).first()).toBeVisible();
  await panel.getByRole('button', {name: 'Close files'}).focus();
  await page.keyboard.press('Escape');
  await expect(launch).toBeFocused();
  await launch.click();
  await expect(panel.getByRole('button', {name: 'project', exact: true})).toHaveAttribute('aria-current', 'location');
  await expect(panel.locator('input[webkitdirectory]')).toHaveCount(1);
  await mkdir(info.outputPath('folder/notes'), {recursive: true});
  await writeFile(info.outputPath('folder/notes/a.txt'), 'Fixture note');
  const chooser = page.waitForEvent('filechooser');
  await panel.getByRole('button', {name: 'Upload folder'}).click();
  await (await chooser).setFiles(info.outputPath('folder'));
  await expect.poll(() => writes.length).toBe(1);
  expect(writes[0]).toContain('name="path"\r\n\r\nproject');
  expect(writes[0]).toContain('name="relativePath"\r\n\r\nfolder/notes/a.txt');
  await expect(panel.getByRole('status')).toContainText('Uploaded');
  expect(await panel.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
  await panel.getByRole('button', {name: 'Close files'}).click();
  await expect(page.getByRole('textbox', {name: 'Source draft'})).toHaveValue('Existing draft');
});

test('an older directory response cannot replace the new Thread or restore its old path', async ({page}) => {
  let release!: () => void;
  const held = new Promise<void>(resolve => {release = resolve;});
  let refreshing = false, reads = 0;
  await page.route('**/api/workspace/files**', async route => {
    if (new URL(route.request().url()).searchParams.get('sessionId') === 'thread-b') {
      return route.fulfill({json: {files: [{...file, name: 'second.md', path: 'second.md'}]}});
    }
    if (++reads === 2) {refreshing = true; await held;}
    return route.fulfill({json: {files: [file]}});
  });
  await page.goto(base);
  await page.getByRole('complementary').getByRole('button', {name: 'Open files', exact: true}).click();
  await expect(page.getByRole('button', {name: 'Download report.md'})).toBeVisible();
  await page.getByRole('button', {name: 'Refresh files'}).click();
  await expect.poll(() => refreshing).toBe(true);
  await page.getByRole('button', {name: 'Switch Thread'}).click();
  await expect(page.getByRole('button', {name: 'Download second.md'})).toBeVisible();
  release();
  await expect(page.getByRole('button', {name: 'Download report.md'})).toHaveCount(0);
  await expect(page.getByRole('button', {name: 'Download second.md'})).toBeVisible();
});

for (const status of [401, 403, 404, 409]) test('retryable failure retains a known tree until HTTP ' + status, async ({page}) => {
  let code = 503;
  await page.route('**/api/workspace/files**', route => code
    ? route.fulfill({status: code, json: {error: 'Fixture directory unavailable'}})
    : route.fulfill({json: {files: [{...file, path: file.name}]}}));
  await page.goto(base);
  await expect(page.getByRole('alert')).toContainText('Fixture directory unavailable');
  await expect(page.getByText('No files yet.')).toHaveCount(0);
  code = 0;
  await page.getByRole('button', {name: 'Retry'}).click();
  const download = page.getByRole('button', {name: 'Download report.md'});
  await expect(download).toBeVisible();
  code = 503;
  await page.getByRole('button', {name: 'Refresh files'}).click();
  await expect(page.getByRole('alert')).toContainText('Fixture directory unavailable');
  await expect(download).toBeVisible();
  code = status;
  await page.getByRole('button', {name: 'Retry'}).click();
  await expect(download).toHaveCount(0);
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('button', {name: 'Upload folder'})).toBeDisabled();
  await expect(page.getByText('No files yet.')).toHaveCount(0);
});

for (const folder of [false, true]) test('confirmed delete removes only its subtree when a stale read and failed refresh follow, folder=' + folder, async ({page}) => {
  const target = folder ? 'project' : 'report.md';
  const path = folder ? 'project' : 'project/report.md';
  const contents = [
    {...file, path: 'project/report.md'},
    {...file, name: 'keep.md', path: 'project/keep.md'},
    {...file, name: 'other.md', path: 'project-copy/other.md'},
  ];
  const writes: unknown[] = [];
  let releaseRead!: () => void, releaseWrite!: () => void;
  const earlier = new Promise<void>(resolve => {releaseRead = resolve;});
  const response = new Promise<void>(resolve => {releaseWrite = resolve;});
  let reads = 0;
  await page.route('**/api/workspace/files**', async route => {
    const request = route.request();
    if (request.method() === 'DELETE') {
      writes.push(request.postDataJSON());
      await response;
      return route.fulfill({json: {deleted: true}});
    }
    const index = ++reads;
    if (index === 2) await earlier;
    if (index === 3) return route.fulfill({status: 503, json: {error: 'Directory unavailable'}});
    const files = index < 3 ? contents : contents.filter(item => item.path !== path && !item.path.startsWith(path + '/'));
    return route.fulfill({json: {files}});
  });
  await page.goto(base);
  if (!folder) await page.getByRole('button', {name: 'Open project', exact: true}).click();
  const remove = page.getByRole('button', {name: 'Delete ' + target, exact: true});
  await expect(remove).toBeVisible();
  await page.getByRole('button', {name: 'Refresh files'}).click();
  await expect.poll(() => reads).toBe(2);
  await remove.click();
  await expect(remove).toBeDisabled();
  releaseWrite();
  await expect(page.getByRole('alert')).toContainText('Directory unavailable');
  releaseRead();
  await expect(remove).toHaveCount(0);
  const retained = page.getByRole('button', {name: folder ? 'Open project-copy' : 'Download keep.md', exact: true});
  await expect(retained).toBeVisible();
  await page.getByRole('button', {name: 'Retry'}).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(remove).toHaveCount(0);
  await expect(retained).toBeVisible();
  expect(writes).toEqual([{sessionId: 'fixture-thread', path}]);
});
