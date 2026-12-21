// [Sync] 2026-12-19: Discover skills only for a focused slash draft and discard retired menu responses.
// [Input] Original draft/focus, workspace capability and Deck/Thread Skill context.
// [Output] Existing catalog discovery, builtin compact, filtering, dismissal and keyboard selection state.
// [Pos] Shared headless composer interaction; no command execution, submission or permission changes.
import {useCallback,useEffect,useMemo,useState,type Dispatch,type SetStateAction} from 'react';
import {filterInstalledSkillCommands,loadAvailableSkillCommands,skillCommandQuery,withBuiltinCompact,type AvailableSkillCommand} from './slashSkillCommands';
export type ComposerSkillKey='ArrowDown'|'ArrowUp'|'Enter'|'Tab'|'Escape';
export default function useComposerSkills({query,setQuery,focused,workspaceEnabled,deckId,threadId,transport=fetch}:{query:string;setQuery:Dispatch<SetStateAction<string>>;focused:boolean;workspaceEnabled?:boolean;deckId?:string;threadId?:string;transport?:typeof fetch}) {
  const [activeIndex,setActiveIndex]=useState(0),[dismissed,setDismissed]=useState<string|null>(null);
  const needsCatalog=workspaceEnabled && focused && dismissed!==query && skillCommandQuery(query)!==null;
  // One owner per open menu. Typing more letters only filters its results.
  const owner=useMemo(()=>needsCatalog?{deckId,threadId,transport}:null,[needsCatalog,deckId,threadId,transport]);
  const [catalog,setCatalog]=useState<{owner:NonNullable<typeof owner>;commands:readonly AvailableSkillCommand[]}>();
  useEffect(()=>{
    if(!owner)return;
    let active=true;
    const {transport:request}=owner;
    const read:typeof fetch=(input,init)=>active?request(input,init):Promise.reject(new Error('HTTP_ABORTED'));
    void loadAvailableSkillCommands(owner,read).then(commands=>{if(active)setCatalog({owner,commands});})
      .catch(()=>{if(active)setCatalog(undefined);});
    return()=>{active=false;};
  },[owner]);
  const matches=useMemo(()=>!focused || dismissed===query?[]:filterInstalledSkillCommands(query,withBuiltinCompact(catalog?.owner===owner?catalog.commands:[])),[dismissed,catalog,owner,focused,query]);
  useEffect(()=>{setActiveIndex(0);if(dismissed!==null && dismissed!==query)setDismissed(null);},[dismissed,query]);
  const resetDismissal=useCallback(()=>setDismissed(null),[]);
  const select=useCallback((command:AvailableSkillCommand)=>{setQuery(`${command.command} `);setDismissed(null);},[setQuery]);
  function keyDown(key:string):boolean {
    if(!matches.length)return false;
    if(key==='ArrowDown'){setActiveIndex(current=>(current+1)%matches.length);return true;}
    if(key==='ArrowUp'){setActiveIndex(current=>(current-1+matches.length)%matches.length);return true;}
    if(key==='Enter' || key==='Tab'){select(matches[activeIndex] ?? matches[0]);return true;}
    if(key==='Escape'){setDismissed(query);return true;}
    return false;
  }
  return {matches,activeIndex,select,keyDown,resetDismissal};
}
