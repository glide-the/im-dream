// [Sync] 2026-11-28: execute the host script against the fixture document and capture its native marker and state.
// [Input] Production WritingView WebView callbacks and an explicit synthetic local document.
// [Output] Observable document URL/state and navigation messages for native frame qualification.
// [Pos] Technical facade only; original DOM editor and real WKWebView require separate checks.
// [Sync] 2026-11-01: decode actual injected Writing state for context-request identity assertions; DOM replies remain explicit fixture events.
import {forwardRef,useEffect,useImperativeHandle,useRef} from 'react';
export const WebView=forwardRef(function FixtureWebView(props:any,ref:any){
 const current=useRef(props);current.current=props;
 const f=(window as any).__writingFrame??=((window as any).__writingFrame={urls:[],scripts:[],states:[],documentId:'fixture-writing-document'});
 const document=useRef({});
 function emit(event:any){current.current.onMessage?.({nativeEvent:{url:current.current.source.uri,data:JSON.stringify({documentId:f.documentId,...event})}});}
 function loadDocument(){
  document.current={location:{href:current.current.source.uri},dispatchEvent:(event:MessageEvent)=>f.states.push(JSON.parse(event.data))};
  current.current.onLoadStart?.();
  emit({type:'ready'});
 }
 f.emit=emit;
 useImperativeHandle(ref,()=>({injectJavaScript:(script:string)=>{
  f.scripts.push(script);
  new Function('window',script)(document.current);
  f.nativeHost=Object.getOwnPropertyDescriptor(document.current,'__INK_NATIVE_HOST__')?.value;
 },reload:loadDocument}),[]);
 useEffect(()=>{f.urls.push(props.source.uri);loadDocument();},[props.source.uri]);
 return <div role="status" aria-label="Synthetic Writing document" style={{flex:1}}>Original editor document boundary</div>;
});
