// [Sync] 2026-12-20: Pass visible editor geometry to the existing overlay independently of its access rules.
// [Sync] 2026-12-20: Restore the floating entry when the last page or share task releases it.
// [Sync] 2026-12-20: Suppress the floating diagnostics entry while the current business tab shows the same page.
// [Sync] 2026-12-20: Respect system insets on the absolute startup diagnostics overlay.
// [Sync] 2026-12-19: Suspend underlying back actions during startup, login or a diagnostics overlay.
// [Sync] 2026-12-18: let signed-out and recovery actions scroll within the safe area on short screens.
// [Sync] 2026-11-02: adopt display-only Kastention naming; existing behavior and technical identities remain.
// [Sync] 2026-11-02: connect original account failures to runtime diagnostics and align the packaged native callback.
// [Sync] 2026-11-02: expose the scene-owned diagnostics button after login and over the existing login sheet; keep session ownership unchanged.
// [Sync] 2026-10-31: release current Native documents before account loss/change/logout; original Cookie/CSRF/login semantics remain.
// [Sync] 2026-10-30: wait for login-sheet dismissal before showing the native home; coalesce login taps and treat closing as cancellation.
// [Sync] 2026-10-29: pass the validated public user to account-scoped native navigation; authentication and session refresh retain their owners.
// [Sync] 2026-11-03: scope native Thread presence to the original authenticated account and defer idle presentation while covered.
// [Input] Application-owned backend readiness and normal Web login completion.
// [Sync] 2026-11-27: deliver a tapped task card and dismiss session diagnostics once the session confirms its owner.
// [Sync] 2026-10-29: follow the native local appearance while retaining original session/refresh ownership.
// [Output] Native application session using original BFF Cookie/CSRF semantics.
// [Pos] Native session boundary; the Web view is limited to the existing authentication flow.
// [Sync] 2026-11-01: keep diagnostics reachable while startup/session is pending, without releasing the original account view.
// [Sync] 2026-11-01: retain original session-read errors for the existing diagnostics page.
// [Sync] 2026-11-02: show themed vector/wordmark and a separate preparation footer; diagnostics pauses motion.
// [Sync] 2026-11-03: overlay entry artwork for one visible second on launch/background return, retaining the account subtree.
// [Sync] 2026-10-28: coalesce foreground/401 session reads and apply only the canonical current snapshot.
import { BRAND_NAME } from '../../app/_dream/constants/brand';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {ActivityIndicator,AppState,Keyboard,NativeEventEmitter,NativeModules,Pressable,SafeAreaView,ScrollView,StyleSheet,Text,View} from 'react-native';
import useInkColors from '../components/useInkColors.native';
import {NativeBackBlocked} from '../components/NativeBackView.native';
import RuntimeDiagnostics from '../components/RuntimeDiagnostics.native';
import {DiagnosticsEditorRegion,type EditorRegion} from '../components/useDiagnosticsEditor.native';
import {DiagnosticsOverlayBlocks} from '../components/useBlockDiagnosticsOverlay.native';
import StartupScreen from '../components/StartupScreen.native';
import useStartupPresentation from './useStartupPresentation.native';
import {isBrowserSessionCurrent,loadBrowserSession,revokeBrowserSession,type BrowserSession,type BrowserUser} from '../../app/_dream/lib/browserSession';
import {BackendRuntimeManager} from '../runtime/BackendRuntimeManager';
import {IdlePresentationBlocked} from '../components/useIdleScreenSaver.native';
import {clientFetch} from './transport';
type TaskCardRoute = {ownerId:string; threadId:string; consume:()=>void};
export default function SessionGate({children,beforeRelease}: {beforeRelease?:()=>Promise<void>;children: (logout: () => Promise<void>,refresh:()=>Promise<void>,user:BrowserUser,taskCard?:TaskCardRoute) => ReactNode}) {
  const [session, setSession] = useState<BrowserSession | null>(null);
  const [taskCard,setTaskCard]=useState<TaskCardRoute>();
  const currentSession=useRef(session),release=useRef(beforeRelease);currentSession.current=session;release.current=beforeRelease;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [loggingIn,setLoggingIn]=useState(false);
  const [diagnostics,setDiagnostics]=useState(false);
  const [overlayBlocks,setOverlayBlocks]=useState(0);
  const [editorRegion,setEditorRegion]=useState<EditorRegion|null>(null);
  const editorFrame=session?editorRegion?.frame:undefined;
  const [runtimeFailed,setRuntimeFailed]=useState(false);
  const [checkingSession,setCheckingSession]=useState(false);
  const presentation=useStartupPresentation(!diagnostics&&!loggingIn);
  const showStartup=presentation.visible||(!session&&loading);
  const loginPending=useRef(false);
  const inFlight=useRef<Promise<void>|null>(null),mounted=useRef(true);
  const colors=useInkColors(),foreground=colors['color-text-primary'];
  const background=colors['color-bg-app'],surface=colors['color-bg-paper'],border=colors['color-border-paper'];
  const diagnosticsAccess=(session!==null||loggingIn)&&!diagnostics&&overlayBlocks===0;
  useEffect(()=>BackendRuntimeManager.bindThreadPresence(session?.user.id),[session?.user.id]);
  useEffect(()=>{
    NativeModules.InkRuntime?.configureDiagnosticsOverlay?.({enabled:diagnosticsAccess,background,surface,foreground,border,editorFrame});
  },[diagnosticsAccess,background,surface,foreground,border,editorFrame]);
  useEffect(()=>()=>{NativeModules.InkRuntime?.configureDiagnosticsOverlay?.({enabled:false});},[]);
  const startupError=()=>BackendRuntimeManager.getSnapshot().errorCode==='CAPABILITY_UNAVAILABLE'?'当前端侧运行能力尚未就绪。':'本地服务启动失败，请关闭后重新打开应用。';
  function refresh():Promise<void> {
    if(loginPending.current)return Promise.resolve();
    if(inFlight.current)return inFlight.current;
    if(BackendRuntimeManager.getSnapshot().state==='failed') {
      if(mounted.current){setRuntimeFailed(true);setLoading(false);setError(startupError());}
      return Promise.resolve();
    }
    const operation=(async()=>{
      if(mounted.current){setLoading(true);setError('');setCheckingSession(false);}
      try {await BackendRuntimeManager.ensureStarted();if(mounted.current)setCheckingSession(true);BackendRuntimeManager.recordSessionRead('reading');const next=await loadBrowserSession(clientFetch);if(mounted.current && !loginPending.current && isBrowserSessionCurrent(next)){
        BackendRuntimeManager.recordSessionRead(next?'available':'signed_out');
        if(next)BackendRuntimeManager.refreshThreadPresence(next.user.id);
        if(currentSession.current&&currentSession.current.user.id!==next?.user.id)await release.current?.().catch(()=>undefined);
        if(mounted.current&&!loginPending.current&&isBrowserSessionCurrent(next))setSession(next);
      }}
      catch (cause) {
        const failed=BackendRuntimeManager.getSnapshot().state==='failed';
        if(!failed){BackendRuntimeManager.recordSessionRead('unavailable');BackendRuntimeManager.recordError('session',cause);}
        if(mounted.current){setRuntimeFailed(failed);setError(failed?startupError():'工作区暂时无法打开，请重试。');}
      }
      finally {if(mounted.current)setLoading(false);}
    })();
    inFlight.current=operation;void operation.finally(()=>{if(inFlight.current===operation)inFlight.current=null;});return operation;
  }
  useEffect(()=>{mounted.current=true;void refresh();const listener=AppState.addEventListener('change',next=>{presentation.onAppState(next);if(next==='active')void refresh();});return()=>{mounted.current=false;listener.remove();};},[]);
  useEffect(()=>{
    const native=NativeModules.InkRuntime;
    if(typeof native?.takeThreadActivityRoute!=='function')return;
    let subscribed=true;
    const receive=async()=>{
      const value=await native.takeThreadActivityRoute();
      if(!subscribed || !value || typeof value.ownerId!=='string' || typeof value.threadId!=='string')return;
      const route:TaskCardRoute={ownerId:value.ownerId,threadId:value.threadId,
        consume:()=>setTaskCard(current=>current===route?undefined:current)};
      // Keep cold-start taps through sign-in. Every warm tap joins the same session refresh as foreground entry.
      void refresh();
      setTaskCard(route);
    };
    const listener=new NativeEventEmitter(native).addListener('InkThreadActivityRoute',receive);
    void receive();
    return ()=>{subscribed=false;listener.remove();};
  },[]);
  const validated = !loading && !error && !loggingIn && session && isBrowserSessionCurrent(session);
  useEffect(()=>{
    if(!validated || !taskCard)return;
    if(taskCard.ownerId!==session?.user.id)taskCard.consume();
    else setDiagnostics(false);
  },[validated,taskCard,session]);
  useEffect(()=>{
    if(typeof NativeModules.InkRuntime?.addListener!=='function'||typeof NativeModules.InkRuntime?.removeListeners!=='function')return;
    const listener=new NativeEventEmitter(NativeModules.InkRuntime).addListener('InkAccountError',(value:unknown)=>{
      if(!value||typeof value!=='object'||!('source' in value)||!('error' in value))return;
      if(value.source==='login'||value.source==='registration'||value.source==='google')BackendRuntimeManager.recordError(value.source,value.error);
    });
    return()=>listener.remove();
  },[]);
  async function login() {
    if(loginPending.current)return;
    loginPending.current=true;setLoggingIn(true);setError('');
    try {
      if(inFlight.current)await inFlight.current;
      await NativeModules.InkRuntime.presentLogin();
      loginPending.current=false;await refresh();
    }
    catch(cause) {
      if(!(cause&&typeof cause==='object'&&'code' in cause&&cause.code==='LOGIN_CANCELLED'))BackendRuntimeManager.recordError('login',cause);
      if(mounted.current&&!(cause&&typeof cause==='object'&&'code' in cause&&cause.code==='LOGIN_CANCELLED'))setError('登录未完成，可重新打开登录页面。');
    }
    finally {loginPending.current=false;if(mounted.current)setLoggingIn(false);}
  }
  async function logout() { await release.current?.().catch(()=>undefined); await revokeBrowserSession(clientFetch); setTaskCard(undefined); setSession(null); }
  const openDiagnostics=()=>{Keyboard.dismiss();setDiagnostics(true);};
  const content=session?(
    <DiagnosticsOverlayBlocks.Provider value={setOverlayBlocks}>
      <DiagnosticsEditorRegion.Provider value={setEditorRegion}>
        {children(logout,refresh,session.user,validated && taskCard?.ownerId===session.user.id?taskCard:undefined)}
      </DiagnosticsEditorRegion.Provider>
    </DiagnosticsOverlayBlocks.Provider>
  ):loading?null:(
    <SafeAreaView style={styles.fill}>
      <ScrollView testID="session-entry" style={styles.fill} contentInsetAdjustmentBehavior="never" contentContainerStyle={styles.entry}>
        <Text accessibilityRole="header" style={{fontSize:24,textAlign:'center',color:foreground}}>{BRAND_NAME}</Text>
        {loading||loggingIn ? <><ActivityIndicator color={foreground} /><Text style={{color:foreground}}>{loggingIn?'正在登录':checkingSession?'正在检查登录状态':'正在准备本地服务'}</Text></> : !runtimeFailed?<Pressable accessibilityRole="button" onPress={() => void (error ? refresh() : login())} style={styles.action}><Text style={{color:foreground}}>{error ? '重试' : '登录'}</Text></Pressable>:null}
        {error ? <Text accessibilityRole="alert" style={{color:foreground,textAlign:'center'}}>{error}</Text> : null}
        {error && !runtimeFailed && !loading && !loggingIn ? <Pressable accessibilityRole="button" onPress={() => void login()} style={styles.action}><Text style={{color:foreground}}>重新登录</Text></Pressable> : null}
        <Pressable accessibilityRole="button" onPress={openDiagnostics} style={styles.action}><Text style={{color:foreground}}>开发者控制页</Text></Pressable>
      </ScrollView>
    </SafeAreaView>
  );
  return <IdlePresentationBlocked.Provider value={diagnostics||showStartup||loggingIn}><View style={{flex:1}}>
    <View style={{flex:1}} pointerEvents={diagnostics||showStartup?'none':'auto'} aria-hidden={diagnostics||showStartup} accessibilityElementsHidden={diagnostics||showStartup} importantForAccessibility={diagnostics||showStartup?'no-hide-descendants':'auto'}><NativeBackBlocked blocked={diagnostics||showStartup||loggingIn}>{content}</NativeBackBlocked></View>
    {showStartup?<View style={{position:'absolute',top:0,bottom:0,left:0,right:0}} pointerEvents={diagnostics?'none':'auto'} aria-hidden={diagnostics} accessibilityElementsHidden={diagnostics} importantForAccessibility={diagnostics?'no-hide-descendants':'auto'}><StartupScreen visible={!diagnostics} checkingSession={checkingSession} onDiagnostics={openDiagnostics}/></View>:null}
    {diagnostics?<SafeAreaView style={[StyleSheet.absoluteFill, {backgroundColor:background}]}><RuntimeDiagnostics onBack={()=>setDiagnostics(false)}/></SafeAreaView>:null}
  </View></IdlePresentationBlocked.Provider>;
}
const styles=StyleSheet.create({
  fill:{flex:1},
  entry:{flexGrow:1,alignItems:'center',justifyContent:'center',padding:24,gap:20},
  action:{minWidth:44,minHeight:44,maxWidth:'100%',padding:12,alignItems:'center',justifyContent:'center'},
});
