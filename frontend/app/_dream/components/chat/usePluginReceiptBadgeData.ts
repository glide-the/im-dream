// [Sync] 2026-12-18: retain read failures separately from confirmed empty manifests and support explicit rereads.
// [Input] Original Thread plugin receipt, Deck references and authenticated HTTP transport.
// [Output] Shared receipt polling and ready configured-plugin snapshots for Web and native metadata.
// [Pos] Read-only data lifecycle extracted from PluginReceiptBadge; plugin and Thread ownership stay on the server.
// [Sync] 2026-11-19: allow an idle legacy Thread to check for a receipt without polling.
import {useEffect,useState} from 'react';
import {getThreadPluginLoadReceipt,listClaudePluginInstallations,type ClaudePluginInstallation,type PluginLoadReceipt} from '../../api/claudePluginAdminApi';
import type {Deck} from '../../api/voiceApi';

// Web keeps the original stale-result guard; native enables request cancellation.
// Preserve the existing badge's first-run packing observation window.
const RECEIPT_RETRY_MS=3000;
const MAX_RECEIPT_ATTEMPTS=40;

export default function usePluginReceiptBadgeData({threadId,deck,transport=fetch,enabled=true,abortReads=false,observePacking=true}:{threadId:string|null;deck?:Deck;transport?:typeof fetch;enabled?:boolean;abortReads?:boolean;observePacking?:boolean}) {
  const [receipt,setReceipt]=useState<PluginLoadReceipt|null>(null);
  const [configuredPlugins,setConfiguredPlugins]=useState<ClaudePluginInstallation[]|null>(null);
  const [receiptFailed,setReceiptFailed]=useState(false);
  const [configurationFailed,setConfigurationFailed]=useState(false);
  const [refresh,setRefresh]=useState(0);
  const deckId=deck?.id;
  useEffect(()=>{
    setReceipt(null);
    setConfiguredPlugins(null);
    setReceiptFailed(false);
    setConfigurationFailed(false);
  },[threadId,deckId]);
  useEffect(()=>{
    if(!threadId || !enabled)return;
    let cancelled=false,attempts=0;
    let retryTimer:ReturnType<typeof setTimeout>|undefined;
    const controller=abortReads?new AbortController():undefined;
    const read:typeof fetch=(input,init)=>transport(input,controller?{...init,signal:controller.signal}:init);
    const retry=()=>{attempts++;if(observePacking && !cancelled && attempts<MAX_RECEIPT_ATTEMPTS)retryTimer=setTimeout(load,RECEIPT_RETRY_MS);};
    function load() {
      void getThreadPluginLoadReceipt(threadId!,read).then(payload=>{
        if(cancelled)return;
        setReceiptFailed(false);
        const packed=payload?.receipt?.plugins ?? payload?.launch_manifest?.plugins ?? [];
        if(packed.length>0){setReceipt(payload);return;}
        retry();
      }).catch(()=>{if(!cancelled){setReceiptFailed(true);retry();}});
    }
    load();
    return()=>{cancelled=true;controller?.abort();if(retryTimer!==undefined)clearTimeout(retryTimer);};
  },[threadId,deckId,transport,enabled,abortReads,observePacking,refresh]);
  const hasReceiptPlugins=(receipt?.receipt?.plugins ?? receipt?.launch_manifest?.plugins ?? []).length>0;
  useEffect(()=>{
    if(!deck || hasReceiptPlugins || !enabled)return;
    let cancelled=false;
    const controller=abortReads?new AbortController():undefined;
    const read:typeof fetch=(input,init)=>transport(input,controller?{...init,signal:controller.signal}:init);
    void listClaudePluginInstallations(read).then(({installations})=>{
      if(cancelled)return;
      setConfigurationFailed(false);
      setConfiguredPlugins(installations.filter(installation=>installation.status==='ready'
        && (installation.deck_refs ?? []).some(ref=>ref.deck_id===deck.id && ref.enabled)));
    }).catch(()=>{if(!cancelled)setConfigurationFailed(true);});
    return()=>{cancelled=true;controller?.abort();};
  },[deck,threadId,hasReceiptPlugins,transport,enabled,abortReads,refresh]);
  const readFailed=receiptFailed || (!hasReceiptPlugins && configurationFailed);
  const retry=()=>{
    setReceiptFailed(false);
    setConfigurationFailed(false);
    setRefresh(value=>value+1);
  };
  return {receipt,configuredPlugins,readFailed,retry};
}
