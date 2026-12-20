export function createChapter(){
  return {scene:'error',line:0,dialogues:[],investigated:[],room:null,circuit:{index:0,turns:null},sort:{index:0,returned:[]},core:0,minigames:[]};
}
export function createProgress(){
  return {version:1,chapter:20,chapters:{20:createChapter()},completed:[],family:{patri:'casa',jan:'casa',victor:'casa',hulk:'casa'},recovered:[],portals:{21:'tancat'},inventory:[],knowledge:[],sound:true};
}
export function progressStore(test){
  const key=test?'multivers-nadal-test':'multivers-nadal';
  const marker=test?'opened-20-test':'opened-20';
  return {
    load(){
      try {
        const saved=JSON.parse(localStorage.getItem(key));
        if(saved?.version===1&&saved.chapters?.[20])return saved;
      } catch { /* Continue without a previous session. */ }
      return createProgress();
    },
    save(progress){
      try {
        localStorage.setItem(key,JSON.stringify(progress));
        if(progress.completed.includes(20))localStorage.setItem(marker,'1');
      } catch { /* Keep the current session playable. */ }
    }
  };
}
