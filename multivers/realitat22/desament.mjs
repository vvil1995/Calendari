import {progressStore} from '../progres.mjs?v=6';

export const freshChapter=()=>({
  version:1,view:'story',story:'intro',line:0,intro:false,
  npc:[],secrets:[],fragments:[],position:null,
  gravetat:0,fabrica:0,rooms:{},estabilitzador:false,nucli:false,
  archive:false,puzzles:{robot:0,xarxa:0,circuit:0},discoveries:[],done:false
});
export function createSave(test,isolated){
  const store=progressStore(test);
  const state=store.load();
  const chapter=isolated?freshChapter():state.chapters[22]??freshChapter();
  function save(){
    const latest=store.load();
    latest.sound=state.sound;
    if(!isolated){
      latest.chapters[22]=chapter;
      latest.chapter=Math.max(latest.chapter,22);
      latest.inventory=[...new Set([...latest.inventory,...chapter.fragments.map(id=>'quantum-22-'+id)])];
      latest.knowledge=[...new Set([...latest.knowledge,...chapter.discoveries])];
      if(chapter.estabilitzador)latest.inventory=[...new Set([...latest.inventory,'estabilitzador-22'])];
      if(chapter.nucli)latest.inventory=[...new Set([...latest.inventory,'nucli-22'])];
      if(chapter.done){
        latest.completed=[...new Set([...latest.completed,22])];
        if(latest.chapter===22)latest.family={...latest.family,patri:'casa',jan:'casa',hulk:'casa',victor:'realitat-23'};
        latest.portals={23:'tancat',...latest.portals,22:'retornat'};
        latest.abilities={...latest.abilities,hulk:[...new Set([...(latest.abilities?.hulk??[]),'conductes','cooperació'])]};
        try{localStorage.setItem(test?'opened-22-test':'opened-22','1');}catch{}
      }
    }
    store.save(latest);
  }
  return {state,chapter,save};
}
