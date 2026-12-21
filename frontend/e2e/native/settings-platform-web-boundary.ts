// [Sync] 2026-12-19: Provide opt-in Android back events to the existing Settings component fixture.
// [Input] Explicit native Settings fixture device and browser crypto at a test-only module boundary.
// [Output] RNW/Settings facade, observable native UUID calls and Android back subscriptions.
// [Pos] Harness only; Foundation UUID and UserDefaults require device-level acceptance.
export * from './appearance-platform-web-boundary';
import {BackHandler as WebBackHandler,Platform as WebPlatform} from 'react-native-web';
const OS=new URLSearchParams(location.search).get('platform')==='android'?'android':'ios';
export const Platform={...WebPlatform,OS,select:(values:Record<string,unknown>)=>values[OS]??values.native??values.default};
// Vite can reach this same fixture through a prebundle and a direct import.
const listeners:Set<()=>boolean>=(window as any).__settingsBackListeners??=new Set<()=>boolean>();
export const BackHandler=OS==='android'?{
  addEventListener(event:string,listener:()=>boolean){
    if(event!=='hardwareBackPress')throw Error('UNEXPECTED_BACK_EVENT');
    listeners.add(listener);
    return {remove:()=>listeners.delete(listener)};
  },
}:WebBackHandler;
if(OS==='android'){
  (window as any).__settingsBack={
    get count(){return listeners.size;},
    press:()=>[...listeners].reverse().some(listener=>listener()),
  };
}
export const NativeModules={InkRuntime:{randomUUID:async()=>{const id=crypto.randomUUID();(window as any).__settingsFixture.uuidCalls.push(id);return id;}}};
