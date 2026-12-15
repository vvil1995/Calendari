import {COPES,JOCS,cpu,legal,publicDomino,scoreBoxes,tile} from './taulers.mjs';
import {move,next,start} from './campionat.mjs';
import {connect} from './sala.mjs';

const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const test=query.get('test')==='1';
const preview=test&&query.get('premi')==='1';
const prefix=test?'test-':'';
const saveKey=prefix+'champions-16-v1', rewardKey=test?'opened-16-test':'opened-16';
const players=['Patri','Víctor'];
const view=$('view');
const empty={trophies:[],history:[],played:false,offline:null,code:null,roomGame:null,sound:true};
let progress=load(), screen='intro', selectedMode='local', difficulty='medium', game=null;
let offline=progress.offline, room=null, rpc, error='', waiting=false, coverHand=false;
let pane=null, timer=null, poll=null, sequence=0, polling=false, featured=null, hulkLine='', picked=null, audio;
const session=()=>selectedMode==='online'?room?.match:offline;
const esc=value=>String(value??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const img=(name,alt='',cls='')=>`<img class="${cls}" src="dia16/art/${name}.webp" alt="${esc(alt)}">`;
const btn=(label,action,cls='',disabled=false)=>`<button class="${cls}" data-action="${action}" ${disabled?'disabled':''}>${label}</button>`;
const readyGift=()=>progress.trophies.length===4||localStorageSafe(rewardKey)==='1';
function localStorageSafe(key){try{return localStorage.getItem(key);}catch{return null;}}
function load(){
  try{return {...empty,...JSON.parse(localStorageSafe(saveKey)||'{}')};}catch{return structuredClone(empty);}
}
function save(){
  progress.offline=offline;
  try{
    localStorage.setItem(saveKey,JSON.stringify(progress));
    if(readyGift())localStorage.setItem(rewardKey,'1');
  }catch{ /* The current session continues. */ }
}
function go(name){
  sequence++;clearTimeout(timer);clearInterval(poll);
  screen=name;error='';waiting=false;picked=null;
  render();window.scrollTo(0,0);
  if(name==='play'&&selectedMode==='online'){poll=setInterval(refresh,1400);}
  if(name==='play')queueCpu();
}
function celebrate(){
  if(!progress.sound)return;
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    audio.resume().catch(()=>{});
    [440,554,659].forEach((value,i)=>{
      const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.07;
      o.frequency.value=value;gain.gain.setValueAtTime(.043,t);gain.gain.exponentialRampToValueAtTime(.001,t+.18);
      o.connect(gain);gain.connect(audio.destination);o.start(t);o.stop(t+.2);
    });
  }catch{ /* Sound is optional. */ }
}
function addTrophy(g){
  if(progress.trophies.includes(g))return;
  progress.trophies.push(g);featured=g;
}
function record(p,tie,id){
  if(progress.history.some(x=>x.id===id))return;
  progress.history.unshift({id,game:p.game,winner:p.winner,tie});
  if(p.winner===0&&!tie)addTrophy(p.game);
}
function report(p,before){
  const entries=['Això sí que és un torn amb pedigrí.','La graderia aguanta la respiració!','Tothom atent: el marcador es mou.','He sentit un «uau» fins i tot des de la caseta.'];
  if(p.winner===0)hulkLine='Victòria de la Patri! Que sonin els cascavells!';
  else if(p.winner===1)hulkLine='El Víctor guanya. Això demana una revenja!';
  else if(p.winner===-1)hulkLine='Empat! Ningú no afluixa en aquest estadi.';
  else if(p.game===3&&p.turn===before.turn)hulkLine='Caixa tancada i un altre torn!';
  else if(p.game===2&&p.turn===before.turn)hulkLine='Una fitxa del pou pot capgirar la partida.';
  else hulkLine=entries[Math.floor(Math.random()*entries.length)];
}
function panel(html,classes=''){view.innerHTML=`<section class="panel ${classes}">${html}</section>`;}
function intro(){
  panel(`${img('portada','La batalla dels campions','cover')}<h1 class="sr">La batalla dels campions</h1>
    <div class="body"><p>Guanya els quatre trofeus del campionat nadalenc.</p>${btn(img('jugar','JUGAR'),'hall','play-button')}</div>`);
}
function hall(){
  const stats=[0,1,-1].map(side=>progress.history.filter(r=>r.winner===side&&!r.tie).length);
  panel(`<div class="body hall"><h1>Sala de trofeus</h1><p class="progress">${img('icona-marcador','','inline-icon')} <strong>${progress.trophies.length}/4</strong> trofeus</p>
  <div class="trophies">${COPES.map((name,i)=>`<article class="${progress.trophies.includes(i)?'unlocked':'locked'} ${featured===i?'new':''}">
    ${img('copa-'+i,'')}<strong>${name}</strong></article>`).join('')}</div>
  <p>${stats[0]} victòries · ${stats[1]} derrotes · ${stats[2]} empats</p></div>
  <div class="body">
    ${readyGift()?btn('Veure el regal','gift','gold'):''}
    ${offline&&!offline.done?btn('Continua la partida desada','continue'):''}
    ${progress.code?btn('Reconnecta a la sala '+esc(progress.code),'reconnect'):''}
    ${btn(progress.played?'Nou campionat':'Comença el campionat','setup-campaign','gold')}
    ${progress.played||readyGift()?`<div class="single"><h2>${readyGift()?'Joc lliure':'Recupera els trofeus pendents'}</h2><div class="actions">
      ${JOCS.map((name,i)=>readyGift()||!progress.trophies.includes(i)?btn(name,'setup-'+i):'').join('')}</div></div>`:''}
    ${progress.history.length?btn('Historial de resultats','history'):''}
  </div>`);
  featured=null;
}
function lobby(){
  panel(`<div class="body"><h1>${game===null?'Tria la modalitat':JOCS[game]}</h1>
    ${game===null?img('arena','','small-cover'):img('joc-'+game,'','small-cover')}
    <div class="actions modes">${[['local','Dos al mateix mòbil'],['cpu','Contra la CPU'],['online','Sala en línia']].map(([id,label])=>btn(img({local:'icona-rivals',cpu:'icona-local',online:'icona-marcador'}[id],'','inline-icon')+' '+label,'mode-'+id,selectedMode===id?'gold':'')).join('')}</div>
    ${selectedMode==='cpu'?'<label>Dificultat <select id="difficulty"><option value="easy">Fàcil</option><option value="medium">Mitjana</option><option value="hard">Difícil</option></select></label>':''}
    ${selectedMode==='online'?`<p>La Patri crea la sala i el Víctor hi entra amb el codi.</p>
      ${btn('Crea una sala','create-room','gold',waiting)}<form id="join" class="actions"><label>Codi de sala <input name="code" maxlength="8" autocapitalize="characters" required></label><button ${waiting?'disabled':''}>Uneix-t’hi</button></form>
      ${progress.code?btn('Reconnecta a la sala '+esc(progress.code),'reconnect','',waiting):''}`:btn('Jugar','start','gold')}
    ${error?`<p role="alert" class="error">${esc(error)}</p>`:''}
    <p>${btn('Torna als trofeus','hall')}</p></div>`);
  if($('difficulty')){
    $('difficulty').value=difficulty;
    $('difficulty').onchange=e=>difficulty=e.target.value;
  }
}
function dominoTile(pair){
  return `<span class="domino">${pair.map(n=>`<span class="pips" aria-label="${n} punts"
    data-pips="${n}">${Array.from({length:9},(_,i)=>pipCells[n].includes(i)?'<i></i>':'<b></b>').join('')}</span>`).join('')}</span>`;
}
const pipCells=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];

function four(p,allowed){
  return `<div class="four"><div class="four-controls">${Array.from({length:7},(_,i)=>btn(String(i+1),'col-'+i,'',!allowed||p.board[i]!==-1)).join('')}</div>
    <div class="four-board">${p.board.map((side,i)=>`<span class="slot ${p.line.includes(i)?'winning':''} ${p.last===i?'latest':''}">${side<0?'':img('fitxa-'+side,players[side])}</span>`).join('')}</div></div>`;
}
function nim(p,allowed){
  return `<div class="nim">${p.piles.map((count,i)=>`<article><label for="pile-${i}">Pila ${i+1} · ${count}</label>
    <div class="objects">${Array.from({length:count},()=>img('nim-'+i)).join('')}</div>
    ${allowed&&count?`<label class="sr" for="pile-${i}">Objectes a retirar de la pila ${i+1}</label><select id="pile-${i}">${Array.from({length:count},(_,j)=>`<option value="${j+1}">Retira ${j+1}</option>`).join('')}</select>
    ${btn('Selecciona','pile-'+i,picked?.pile===i?'gold':'')}`:''}</article>`).join('')}</div>
  ${picked&&allowed?`<div class="actions"><p>${picked.count} de la pila ${picked.pile+1}</p>${btn('Confirma la retirada','confirm-nim','gold')}</div>`:''}`;
}
function domino(p,allowed,seat,moves){
  const showHand=allowed&&!coverHand;
  const hand=p.hands[seat];
  return `<p>Mà del rival: ${p.hands[1-seat].length} · Pou: ${p.pool.length}</p>
   <div class="chain" tabindex="0" aria-label="Cadena del dòmino; es pot desplaçar horitzontalment">${p.chain.length?p.chain.map(dominoTile).join(''):'La cadena és buida.'}</div>
   ${coverHand?`<p>Passa el mòbil a ${players[p.turn]} abans de mostrar la mà.</p>${btn('Mostra la mà','hand','gold')}`:''}
   ${showHand?`<div class="hand">${hand.map(id=>btn(dominoTile(tile(id)),'tile-'+id,picked===id?'gold':'',!moves.some(m=>m.id===id))).join('')}</div>
   <div class="actions">${moves.filter(m=>m.id===picked||'draw'in m).map(m=>'draw'in m?btn(m.draw?'Roba del pou':'Passa torn',m.draw?'draw':'pass','gold'):btn(m.side==='left'?'Col·loca a l’esquerra':'Col·loca a la dreta','put-'+m.side,'gold')).join('')}</div>`:''}`;
}
function boxes(p,allowed){
  const scores=scoreBoxes(p);
  const items=[];
  for(let y=0;y<11;y++)for(let x=0;x<11;x++){
    if(y%2===0&&x%2===0){items.push('<i class="dot"></i>');continue;}
    if(y%2===1&&x%2===1){
      const owner=p.boxes[Math.floor(y/2)*5+Math.floor(x/2)];
      items.push(`<span class="square team-${owner}">${owner<0?'':img('emblema-'+owner,players[owner])}</span>`);
      continue;
    }
    const edge=y%2===0?y/2*5+Math.floor(x/2):30+Math.floor(y/2)*6+x/2;
    const label=(y%2===0?'Horitzontal':'Vertical')+' '+(Math.floor(y/2)+1)+', '+(Math.floor(x/2)+1);
    items.push(`<button class="edge ${y%2===0?'horizontal':'vertical'} team-${p.edges[edge]}" data-action="edge-${edge}" aria-label="${label}" ${allowed&&p.edges[edge]===-1?'':'disabled'}></button>`);
  }
  return `<p class="score">Patri ${scores[0]} · ${scores[1]} Víctor</p><div class="boxes">${items.join('')}</div>`;
}
function playing(){
  const m=session();
  if(selectedMode==='online'&&(!room||!room.ready)){
    panel(`<div class="body"><h1>Sala del campionat</h1>${room?`<p>Comparteix aquest codi amb el Víctor.</p><strong class="code">${esc(room.code)}</strong>
      <p>${btn('Copia l’enllaç','copy')} ${btn('Copia el codi','copy-code')}</p>`:'<p>Connectant…</p>'}
      ${error?`<p role="alert">${esc(error)}</p>`:''}${btn('Torna als trofeus','hall')}</div>`);
    return;
  }
  if(m.done){summary(m);return;}
  const p=m.position;
  const allowed=p.winner===null&&!waiting&&(selectedMode==='local'||selectedMode==='cpu'&&p.turn===0||selectedMode==='online'&&p.turn===room.seat);
  const seat=selectedMode==='online'?room.seat:selectedMode==='cpu'?0:p.turn;
  const ownMoves=allowed?(selectedMode==='online'&&p.game===2?p.moves:legal(p)):[];
  let title=p.winner===null?'Torn de '+players[p.turn]:p.winner===-1?'Empat':players[p.winner]+' guanya!';
  if(selectedMode==='cpu'&&p.turn===1&&p.winner===null)title='El Víctor està pensant…';
  const desktopStatus=p.winner===null?'jan-serios':p.winner===0?'jan-content':'jan-sorpresa';
  const hasControl=selectedMode!=='online'||room.seat===0;
  panel(`<div class="body arena">
    <div class="top">${btn('← Trofeus','hall')}<strong>${m.tie?'Desempat':m.game===null?'Partida '+(m.round+1)+' de 4':'Partida individual'}</strong></div>
    <div class="referee">${img(desktopStatus,'Jan')}<div><h1>${JOCS[p.game]}</h1><strong role="status">${img('icona-arbitre','','inline-icon')} ${title}</strong></div>${img('hulk','Hulk')}</div>
    <div class="competitors">${players.map((name,i)=>`<span class="${p.turn===i?'turn':''}">
      ${img(i?'victor':'patri','')} ${name}</span>`).join('')}</div>
    ${room&&selectedMode==='online'?`<p>Sala ${esc(room.code)} · Jugues com a ${players[seat]}</p>`:''}
    ${p.game===0?four(p,allowed):p.game===1?nim(p,allowed):p.game===2?domino(p,allowed,seat,ownMoves):boxes(p,allowed)}
    <p class="comment" aria-live="polite">${hulkLine?esc(hulkLine):'El Hulk és a la cabina de comentaris.'}</p>
    ${p.winner===0&&!m.tie&&featured===p.game?`<p class="earned">${img('copa-'+p.game,'')} ${COPES[p.game]} desbloquejada!</p>`:''}
    ${error?`<p class="error" role="alert">${esc(error)}</p>`:''}
    ${p.winner!==null?`<div class="actions">${hasControl?btn(m.game!==null?'Veure el resultat':m.tie?'Resultat del desempat':'Continua','next','gold',waiting):'<p>La Patri decidirà quan continuar.</p>'}
    ${hasControl&&p.winner===-1?btn('Repeteix la partida empatada','replay','',waiting):''}</div>`:''}</div>`);
  if(p.game===2&&pane){const chain=view.querySelector('.chain');chain.scrollLeft=pane;}
}
function summary(m){
  const result=m.champion===undefined?m.position.winner:m.champion;
  panel(`<div class="body"><h1>${m.game!==null?'Resultat de la partida':'Resultat del campionat'}</h1>
    <p>${result===-1?'Empat':players[result]+' guanya!'}</p>
    ${m.game===null?`<p>Patri ${m.score[0]} · ${m.score[1]} Víctor · ${m.draws} empats</p>`:''}
    ${m.tie?'<p>El 4 en ratlla de desempat ha decidit el resultat.</p>':''}
    <div class="actions">${btn('Torna als trofeus','hall','gold')}${readyGift()?btn('Veure el regal','gift'):''}</div></div>`);
}
function history(){
  panel(`<div class="body"><h1>Historial de resultats</h1>
    <ul class="history">${progress.history.map(h=>`<li>${h.tie?'Desempat · ':''}${JOCS[h.game]} · ${h.winner===-1?'Empat':'Guanya '+players[h.winner]}</li>`).join('')}</ul>
    ${btn('Torna als trofeus','hall')}</div>`);
}
function gift(){
  panel(`${img('final','La Patri rep la copa al podi, amb el Jan, el Víctor i el Hulk','cover')}
    <div class="body gift">${img('copa-campiona','Copa de campiona','gift-art')} ${img('regal','','gift-art')}<p>El Jan proclama la Patri campiona oficial.</p><h1>Enhorabona, campiona!</h1>
    <p>Has demostrat que ets la reina dels jocs de taula. Però la competició encara no s’ha acabat… Demana-li al Víctor el teu nou joc de taula!</p>
    <div class="actions">${btn('Torna als trofeus','hall','gold')}<a href="${test?'index.html?test=1':'index.html'}">Torna al calendari</a></div></div>`);
}
function render(){
  ({intro,hall,lobby,play:playing,history,gift}[screen])();
}
function setOffline(m,initial=false){
  const before=offline?.position;
  offline=m;
  if(initial){offline.localId=crypto.randomUUID();hulkLine='';}
  if(!before||before.game!==m.position.game||initial||before.winner!==null){
    coverHand=m.mode==='local'&&m.position.game===2;pane=null;
  }else if(m.mode==='local'&&m.position.game===2&&before.turn!==m.position.turn)coverHand=true;
  if(before&&!initial&&before.winner===null){report(m.position,before);celebrate();}
  if(m.position.winner!==null&&!m.done){
    const unique=m.localId+':'+m.round+':'+Boolean(m.tie)+':'+(m.attempt??0);
    record(m.position,m.tie,unique);
  }
  if(m.done&&m.game===null)progress.played=true;
  picked=null;save();
  if(screen==='play')render();
  queueCpu();
}
function queueCpu(){
  clearTimeout(timer);
  if(screen!=='play'||selectedMode!=='cpu'||!offline||offline.done||offline.position.winner!==null||offline.position.turn!==1)return;
  const turn=offline.position, version=sequence;
  timer=setTimeout(()=>{
    if(version!==sequence)return;
    const action=cpu(turn.game===2?publicDomino(turn,1):turn,offline.difficulty);
    if(action)makeMove(action);
  },520+Math.floor(Math.random()*380));
}
function mergeRoom(snapshot){
  if(room&&room.code===snapshot.code&&snapshot.rev<room.rev)return;
  const was=room?.match.position;
  const entering=!room||snapshot.code!==room.code||snapshot.rev!==room.rev;
  room=snapshot;progress.code=room.code;progress.roomGame=room.match.game;
  if(entering){
    for(const id of room.trophies)if(room.seat===0)addTrophy(id);
    const p=room.match.position;
    if(was&&was.winner===null)report(p,was);
    if(room.seat===0){
      for(const entry of [...(room.history??[])].reverse())record(entry,entry.tie,'room:'+entry.room+':'+entry.rev);
    }
    if(room.match.done&&room.seat===0&&room.match.game===null)progress.played=true;
    picked=null;pane=null;
  }
  save();
  return entering;
}
async function request(action,payload,launch=false){
  if(waiting)return;
  const version=sequence;
  waiting=true;error='';render();
  try{
    rpc??=connect(test);
    const data=await rpc(action,payload);
    if(version!==sequence)return;
    mergeRoom(data);
    if(launch){go('play');return;}
  }catch(e){if(version===sequence)error=e.message;}
  finally{if(version===sequence){waiting=false;render();}}
}
async function refresh(){
  if(waiting||polling||!room)return;
  const version=sequence;
  polling=true;
  try{
    const data=await rpc('state',{code:room.code});
    if(version===sequence&&mergeRoom(data)){error='';render();}
  }catch(e){if(version===sequence&&!error){error=e.message;render();}}
  finally{polling=false;}
}
function retireNim(){
  if(waiting||!picked)return;
  const action=picked, token=sequence;
  const objects=view.querySelectorAll('.nim article')[action.pile].querySelectorAll('img');
  Array.from(objects).slice(-action.count).forEach(item=>item.classList.add('removed'));
  waiting=true;
  timer=setTimeout(()=>{
    if(token!==sequence)return;
    waiting=false;makeMove(action);
  },matchMedia('(prefers-reduced-motion: reduce)').matches?0:200);
}
function makeMove(action){
  if(selectedMode==='online'){request('move',{code:room.code,rev:room.rev,move:action});return;}
  const m=move(offline,action);if(m)setOffline(m);
}
function nextRound(replay){
  if(selectedMode==='online'){request(replay?'replay':'next',{code:room.code,rev:room.rev});return;}
  const m=next(offline,replay);
  if(m){m.attempt=replay?(offline.attempt??0)+1:0;setOffline(m);}
}
view.addEventListener('submit',event=>{
  if(event.target.id!=='join')return;
  event.preventDefault();
  const code=new FormData(event.target).get('code').trim().toUpperCase();
  if(/^[A-F0-9]{8}$/.test(code)){room=null;request('join',{code},true);}
  else{error='El codi ha de tenir vuit lletres o xifres.';render();}
});
view.addEventListener('click',async event=>{
  const action=event.target.closest('button[data-action]')?.dataset.action;
  if(!action)return;
  const [type,value]=action.split('-');
  pane=view.querySelector('.chain')?.scrollLeft??pane;
  switch(type){
    case 'hall':case 'history':go(type);break;
    case 'gift':if(readyGift()||preview)go('gift');break;
    case 'setup':game=value==='campaign'?null:Number(value);go('lobby');break;
    case 'mode':selectedMode=value;error='';render();break;
    case 'start':setOffline(start(selectedMode,difficulty,game),true);go('play');break;
    case 'continue':selectedMode=offline.mode;coverHand=offline.mode==='local'&&offline.position.game===2;go('play');break;
    case 'create':room=null;request('create',{game},true);break;
    case 'reconnect':selectedMode='online';room=null;request('state',{code:progress.code},true);break;
    case 'copy':{
      const share=new URL(location.href);share.search='';if(test)share.searchParams.set('test','1');share.searchParams.set('sala',room.code);
      try{await navigator.clipboard.writeText(value==='code'?room.code:String(share));error='Copiat!';}
      catch{error='Comparteix el codi '+room.code+'.';}
      render();break;
    }
    case 'col':makeMove({col:Number(value)});break;
    case 'pile':picked={pile:Number(value),count:Number($('pile-'+value).value)};render();break;
    case 'confirm':retireNim();break;
    case 'hand':coverHand=false;render();break;
    case 'tile':picked=Number(value);render();break;
    case 'put':makeMove({id:picked,side:value});break;
    case 'draw':case 'pass':makeMove({draw:type==='draw'});break;
    case 'edge':makeMove({edge:Number(value)});break;
    case 'next':case 'replay':nextRound(type==='replay');break;
  }
});
$('sound').onclick=()=>{
  progress.sound=!progress.sound;save();$('sound').setAttribute('aria-pressed',String(progress.sound));
};
if(test)$('back').href='index.html?test=1';
if(!test&&Date.now()<Date.parse('2026-12-15T00:00:00+01:00'))panel('<div class="body"><h1>La batalla dels campions</h1><p>El campionat s’obre el 16 de desembre.</p></div>');
else {
  $('sound').hidden=false;$('sound').setAttribute('aria-pressed',String(progress.sound));
  const code=query.get('sala')?.toUpperCase();
  if(preview)go('gift');
  else if(code&&/^[A-F0-9]{8}$/.test(code)){
    selectedMode='online';go('lobby');request('join',{code},true);
  }else go('intro');
}
