// [Sync] 2027-01-02: Exercise the normal Chat route with an existing Writing session in the app shell.
// [Sync] 2026-12-20: Declare the unused Deck slot explicitly in the Chat and Timeline navigation fixture.
// [Sync] 2026-12-19: Mount the production Dream Thread in a narrow workspace column for task navigation.
// [Input] Production Web Router, ChatView and synthetic test session responses.
// [Output] Visible Chat/Timeline navigation and mount evidence for the isolated browser harness.
// [Pos] Physical Vite scan entry; all Chat state and rendering remain owned by production modules.
// [Sync] 2026-11-13: wait for the original AuthProvider session before mounting authenticated Chat consumers.
// [Sync] 2026-11-13: Chinese visual checks use the original App font assets and an explicit fixture locale.
import React,{useState} from 'react';import {createRoot} from 'react-dom/client';
import {StoryWorkspaceRouter} from '../../app/_dream/router/story-workspace.tsx';
import ChatView from '../../app/_dream/components/chat/ChatView.tsx';
import {StoryWorkspaceDreamThreadChat} from '../../app/_dream/components/story-workspace/dream/StoryWorkspaceDreamThreadChat';
import '../../app/_dream/views/story-workspace/StoryWorkspaceDreamPage.css';
import {AuthProvider,useAuth} from '../../app/_dream/contexts/AuthContext.tsx';
import i18n from '../../app/_dream/i18n.ts';import '../../app/_dream/index.css';
import '../../app/_dream/App.css';
declare global {interface Window {__routeCache:{mounts:number;noteSaves:number}}}
await i18n.changeLanguage(new URLSearchParams(location.search).get('lang')==='zh'?'zh':'en');window.__routeCache={mounts:0,noteSaves:0};
function Chat({visible}:{visible:boolean}){
 React.useEffect(()=>{window.__routeCache.mounts++;},[]);
 const note = new URLSearchParams(location.search).has('with-note') ? {id:'fixture-note'} : undefined;
 return <ChatView isVisible={visible} editorState={note}
   ensureEditorSessionPersisted={async()=>{window.__routeCache.noteSaves++;}}/>;
}
function Harness(){const [visible,setVisible]=useState(true);return <div style={{height:'100vh',display:'flex',flexDirection:'column'}}><div>{['chat','timeline'].map(route=><button key={route} onClick={()=>{history.pushState({},'','/story-workspace/'+route);dispatchEvent(new PopStateEvent('popstate'));}}>Navigate {route}</button>)}</div><StoryWorkspaceRouter decksContent={null} onRouteChange={route=>setVisible(route==='chat')} workspaceContent={{chat:<Chat visible={visible}/>,timeline:<div>Timeline fixture</div>}}/></div>;}
export function AuthenticatedHarness(){
 const auth=useAuth();
 if(auth.isLoading)return <p>Loading fixture session</p>;
 if(!auth.isAuthenticated)return <p role="alert">Fixture session unavailable</p>;
 if(location.pathname==='/story-workspace/dream'){
  // The fixture supplies only the rail geometry and its existing Thread.
  // Task links, the side panel and both composers are owned by production Chat.
  return <div style={{display:'flex',width:'min(390px, 100%)',height:'100dvh'}}>
   <StoryWorkspaceDreamThreadChat threadId="fixture-dream-source"/>
  </div>;
 }
 return <Harness/>;
}
const root=document.getElementById('root');if(!root)throw Error('CACHE_ROOT_MISSING');createRoot(root).render(<AuthProvider><AuthenticatedHarness/></AuthProvider>);
