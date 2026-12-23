import '../menjador/geometry.js?v=neopolis1';
import {Team,otherActor} from './equip.mjs';
import {city,gravityMaps,coopMaps} from './mapes.mjs?v=5';
import {NeopolisRun,platformRecord} from './plataformes.mjs?v=5';
import {challengeCount,tasks,validateArchive} from './arxiu.mjs?v=3';
import {mountPuzzle} from './puzles.mjs?v=24';
import {art,prior,createPainter} from './pantalla.mjs?v=5';
import {story,picture,portraits,OPENING} from './historia.mjs?v=4';
import {createSave} from './desament.mjs';

const $=id=>document.getElementById(id);
const view=$('view'),nav=$('navigation'),soundButton=$('sound');
const params=new URLSearchParams(window.portal24?'?test=1':location.search);
const test=params.get('test')==='1', route=test?params.get('prova'):null;
const direct=['ciutat','gravetat','fabrica','arxiu','robot','xarxa','circuit','final'].includes(route);
const opened=test||Date.now()>=Date.parse(OPENING);
const {state,chapter,save}=createSave(test,direct);
const calendar='index.html'+(test?'?test=1':'');
nav.querySelector('a').href=calendar;
if(!validateArchive())throw new Error('Dades de l’arxiu invàlides');
const archiveReady=()=>Object.keys(tasks).every(kind=>chapter.puzzles[kind]>=challengeCount);
const portrait=(id)=>id==='patri'?'multivers/art/patri.webp':'multivers/realitat21/art/hulk-repos.webp';
const image=(src,alt='',cls='')=>`<img class="${cls}" src="${src}" alt="${alt}" draggable="false">`;
const action=(text,id,attrs='')=>`<button type="button" data-action="${id}" ${attrs}>${text}</button>`;
const control=(text,id,attrs='')=>`<button type="button" data-control="${id}" ${attrs}>${text}</button>`;
const primary='class="primary"';
const keyboard={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down',' ':'jump',Shift:'run',e:'interact',x:'attack',q:'swap',g:'gravity'};
const coarse=matchMedia('(pointer:coarse)'),landscape=matchMedia('(orientation:landscape)');
const keys=new Set(),pointers=new Map(),edges=new Set();
const held=new Set(['left','right','up','down','run']);
let run,team,painter,area='',roomIndex=0,blocking=false,paused=false,disposePuzzle;
let previous=0,carry=0,noticeUntil=0,lastPositionSave=0,lastHud=0,cityTime=0,moving=false,inService=false,cityNear;
let audio,music,triedFullscreen=false,musicTick=0;
const tracks={
  ciutat:[392,494,587,659,587,494],gravetat:[330,440,523,659,587,440],
  fabrica:[165,247,330,294,220,294],arxiu:[262,330,392,523,440,330],story:[294,370,440,554,440,370]
};
const effects={jump:[360,530],double:[530,740],attack:[325,590],gravity:[395,315,565],portal:[210,420,710],
  swap:[590,465],checkpoint:[350,520,660],required:[466,650,880],win:[392,523,659,784],switch:[337,492],hurt:[230,130],error:[190,140]};
function notes(sequence,volume=.04){
  if(!state.sound||audio?.state!=='running')return;
  sequence.forEach((f,i)=>{
    const at=audio.currentTime+i*.085,osc=audio.createOscillator(),gain=audio.createGain();
    osc.type='sine';osc.frequency.value=f;
    gain.gain.setValueAtTime(volume,at);gain.gain.exponentialRampToValueAtTime(.001,at+.24);
    osc.connect(gain);gain.connect(audio.destination);osc.start(at);osc.stop(at+.25);
  });
}
function effect(name){if(effects[name])notes(effects[name]);}
function activateAudio(){
  if(!state.sound)return;
  try{
    audio??=new AudioContext();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    music??=setInterval(()=>{
      if(document.hidden||paused||blocking)return;
      const track=tracks[area||(['archive','puzzle'].includes(chapter.view)?'arxiu':'story')];
      notes([track[musicTick++%track.length]],.012);
    },620);
  }catch{ /* El capítol també es pot jugar sense àudio. */ }
}
function toggleSound(){
  state.sound=!state.sound;syncSound();save();
  if(state.sound){activateAudio();effect('switch');}
  else audio?.suspend().catch(()=>{});
}
function syncSound(){
  for(const node of [soundButton,$('pause-sound')])if(node){
    node.textContent=state.sound?'So activat':'So silenciat';node.setAttribute('aria-pressed',String(state.sound));
  }
}
function syncFullscreen(){
  const control=$('full-choice');
  if(control)control.textContent=document.fullscreenElement||document.webkitFullscreenElement?'Surt de pantalla completa':'Pantalla completa';
}
const canFullscreen=()=>document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen;
async function fullscreen(toggle=false){
  if(blocking)return;
  const root=document.documentElement;
  try{
    if(document.fullscreenElement||document.webkitFullscreenElement){
      if(toggle)await (document.exitFullscreen||document.webkitExitFullscreen)?.call(document);
    }else if(canFullscreen()){
      triedFullscreen=true;
      await canFullscreen().call(root);
    }
  }catch{ /* El joc continua ocupant el visor disponible. */ }
  syncFullscreen();
}
function clearInput(){
  keys.clear();pointers.clear();edges.clear();carry=0;
  view.querySelectorAll('.held').forEach(button=>button.classList.remove('held'));
}
function orientation(){
  blocking=Boolean(area&&coarse.matches&&!landscape.matches);
  const rotate=$('rotate22'), arena=$('area22');
  if(rotate)rotate.hidden=!blocking;
  if(arena)arena.hidden=blocking;
  if(blocking)clearInput();
}
function resetView(){
  disposePuzzle?.();disposePuzzle=null;clearInput();
  area='';run=null;team=null;paused=false;blocking=false;
  document.body.classList.remove('immersive22','puzzle22');
  nav.hidden=false;
  window.scrollTo(0,0);
}
function getLine(){
  const lines=story[chapter.story];
  return {lines,entry:lines[Math.min(chapter.line,lines.length-1)]};
}
function showStory(id,line=0){
  chapter.view='story';chapter.story=id;chapter.line=line;save();
  renderStory();
}
function renderStory(){
  const {lines,entry:[scene,speaker,text,mood]}=getLine();
  const icon=speaker==='Tonio'?'multivers/art/tonio-'+(mood??'explicant')+'.webp':portraits[speaker];
  if(!view.querySelector('.story22')){
    resetView();
    view.innerHTML=`<article class="panel story22">
      ${action('<img alt="" draggable="false">','next','class="scene-image" aria-label="Avança el diàleg"')}
      <section class="dialogue" aria-live="polite"></section></article>`;
  }
  const illustration=view.querySelector('.scene-image img');
  if(illustration.getAttribute('src')!==picture(scene))illustration.src=picture(scene);
  view.querySelector('.story22 .dialogue').innerHTML=`${chapter.story==='intro'&&chapter.line===0?'<h2>Capítol 3 · Neòpolis 3026</h2>':''}
    <div class="speech">${icon?image(icon,'','portrait'):''}<div><h1>${speaker}</h1><p>${text}</p></div></div>
    <footer><small>${chapter.line+1} / ${lines.length}</small>${action('Continua','next',primary)}</footer>`;
  const ahead=lines[chapter.line+1];
  if(ahead&&ahead[0]!==scene)new Image().src=picture(ahead[0]);
}
function nextLine(){
  if(chapter.line+1<getLine().lines.length){chapter.line++;save();renderStory();return;}
  if(chapter.story==='intro'){
    chapter.intro=true;cityView();if(coarse.matches)fullscreen();return;
  }
  if(chapter.story==='gravetat'||chapter.story==='fabrica'){platformView(chapter.story);return;}
  if(chapter.story==='arxiu'){archiveView();return;}
  if(chapter.story==='final'){
    chapter.discoveries=[...new Set([...chapter.discoveries,
      'El Víctor és a la realitat 23. El senyal de Neòpolis era un eco dimensional.',
      'El Devorador recopila energia de les realitats per controlar-les.',
      'L’arxiu de Neòpolis no pot identificar la freqüència daurada del Jan.'])];
    chapter.done=true;complete();return;
  }
  cityView();
}
function complete(){
  resetView();chapter.view='complete';save();
  view.innerHTML=`<article class="panel finale">${image(picture('retorn'),'La família torna al menjador','banner')}
    <div class="padded"><p class="eyebrow">Capítol 3 completat</p><h1>Continuarà…</h1>
    <h2>Capítol 4 · Realitat 23</h2><p>Objectiu: recuperar el Víctor</p>
    <p class="closed">Disponible el 23 de desembre</p>
    <div class="actions"><a class="button primary" href="${calendar}">Torna al calendari</a>${action('Torna a Neòpolis','city')}</div></div></article>`;
}
function rememberCity(){
  if(!team)return;
  chapter.position=Object.fromEntries(Object.entries(team.members).map(([id,p])=>[id,{...p}]));
  chapter.position.active=team.active;
  save();
}
function cityView(position){
  resetView();chapter.view='city';area='ciutat';save();
  const saved=position??chapter.position, spawn=city.spawn;
  const make=id=>({...((saved?.[id]&&city.walk(saved[id].x,saved[id].y))?saved[id]:spawn[id])});
  team=new Team(make('patri'),make('hulk'));
  if(saved?.active==='hulk')team.swap();
  inService=team.active==='hulk'&&team.current.y<410;
  mountWorld(true);
  updateCity();
}
function cityObjective(){
  if(chapter.done)return 'El portal de la realitat 23 s’obrirà demà.';
  if(chapter.nucli&&chapter.estabilitzador)return 'Porta els dos components a l’arxiu central.';
  const find=[];
  if(!chapter.estabilitzador)find.push('estabilitzador');
  if(!chapter.nucli)find.push('nucli energètic');
  return 'Recupera '+(find.length===2?'l’estabilitzador i el nucli energètic.':find[0]==='estabilitzador'?'l’estabilitzador.':'el nucli energètic.');
}
function updateCity(){
  cityNear=globalThis.RoomGeometry.nearest(team.current,city.points.filter(o=>
    (o.id!=='cambra'&&o.id!=='diposit'||inService)&&(!chapter.secrets.includes(o.id)||o.kind!=='secret')));
  $('details22').textContent=chapter.secrets.length+' / 3 secrets · '+chapter.fragments.length+' fragments';
  updateControls(cityNear);
}
function cityInteract(){
  const o=cityNear;
  if(!o)return;
  if(o.kind==='door'){
    if(team.active!=='patri'){notify('Canvia a la Patri perquè entri a l’edifici.');return;}
    rememberCity();
    if(o.id==='arxiu'){
      if(!chapter.estabilitzador||!chapter.nucli){notify('L’arxiu necessita l’estabilitzador gravitatori i el nucli energètic.');return;}
      if(chapter.archive)archiveView();
      else{chapter.archive=true;discover('victor-3026');showStory('arxiu');}
      return;
    }
    if(chapter[o.id]>=challengeCount){notify('Ja heu recuperat el component d’aquest edifici.');return;}
    if(chapter.npc.includes(o.id))platformView(o.id);
    else{discover(o.id);showStory(o.id);}
    return;
  }
  if(o.kind==='portal'){
    if(chapter.done)complete();
    else notify('El Tonio manté el portal estable. Abans de tornar, cal comprovar el senyal del Víctor.');
    return;
  }
  if(o.kind==='duct'){
    if(team.active!=='hulk'){notify('Només el Hulk cap en aquest conducte.');return;}
    Object.assign(team.current,o.id==='conducte'?{x:170,y:345,facing:'right'}:{x:130,y:540,facing:'down'});
    inService=o.id==='conducte';effect('portal');rememberCity();updateCity();return;
  }
  if(o.kind==='npc'){
    discover(o.id);
    if(o.id==='amagat'){
      findSecret(o.id,false);notify('Robot de manteniment: «M’amago de l’actualització. Volen treure’m el mode migdiada.»',4500);
    }else notify('Robot de repartiment: «Teniu un paquet per a un Víctor. En tinc dotze a la llista. Pot ser més concret?»',4500);
    return;
  }
  findSecret(o.id,true);notify('Fragment quàntic recuperat!');updateCity();
}
function discover(id){
  if(!chapter.npc.includes(id)){chapter.npc.push(id);save();}
}
function findSecret(id,hasFragment){
  if(chapter.secrets.includes(id))return;
  chapter.secrets.push(id);
  if(hasFragment)chapter.fragments.push(id);
  save();effect('required');
}
function platformView(kind,index=chapter[kind],reset=false){
  resetView();area=kind;chapter.view='platform';chapter.area=kind;
  const maps=kind==='gravetat'?gravityMaps:coopMaps;
  roomIndex=Math.max(0,Math.min(index,maps.length-1));
  const map=maps[roomIndex];
  const layout=['g6','g8','g10'].includes(map.id)?3:2;
  if(reset||roomIndex>=3&&chapter.rooms[map.id]?.layout!==layout)delete chapter.rooms[map.id];
  const record=chapter.rooms[map.id]??=platformRecord();
  if(roomIndex>=3)record.layout=layout;
  if(kind==='fabrica'){
    // Els mecanismes són cooperatius: reprendre una sala la torna al seu estat inicial.
    const empty=platformRecord();
    Object.assign(record,empty);
  }
  run=new NeopolisRun(map,record,worldEvent,kind==='fabrica');
  team=run.team;save();mountWorld(false);
  updateRun();
}
function platformAdvance(){
  const kind=area;
  chapter[kind]=Math.max(chapter[kind],roomIndex+1);
  if(chapter[kind]<challengeCount){platformView(kind);notify('Prova superada.');effect('win');return;}
  const gravity=kind==='gravetat';
  chapter[gravity?'estabilitzador':'nucli']=true;
  effect('win');showStory(gravity?'estabilitzador':'nucli');
}
function worldEvent(event,data){
  effect(event);
  if(event==='notice'||event==='checkpoint'||event==='hurt')notify(data);
  if(event==='exit'){platformAdvance();return;}
  if(['required','missions','checkpoint','hurt'].includes(event))save();
  if(event==='gravity'||event==='swap')updateRun();
}
function notify(text,duration=2700){
  const node=$('notice22');
  if(!node)return;
  node.textContent=text;node.hidden=false;noticeUntil=performance.now()+duration;
}
function mountWorld(topdown){
  const usesHulk=Boolean(team);
  document.body.classList.add('immersive22');nav.hidden=true;
  view.innerHTML=`<section class="panel padded rotate22" id="rotate22" hidden><h1>Gira el mòbil</h1><p>Posa’l en horitzontal per continuar.</p>${action('Torna al calendari','calendar')}</section>
    <section id="area22" aria-label="${topdown?'Plaça de Neòpolis':'Plataformes de Neòpolis'}">
    <canvas id="canvas22" width="900" height="507" aria-label="${topdown?'Mapa explorable de la ciutat':'Recorregut de plataformes'}"></canvas>
    <div class="hud22"><div class="panel mission22"><strong>${topdown?'Neòpolis 3026':(roomIndex+1)+' · '+run.map.title}</strong>
      <p id="details22"></p><p id="objective22">${topdown?cityObjective():run.map.goal}</p></div>
      ${action('Pausa','pause','aria-haspopup="dialog"')}</div>
    <p id="notice22" role="status" hidden></p>
    <div class="game-controls">
      <div class="${topdown?'dpad22':'control-group'}" aria-label="Moviment">
        ${topdown?control('↑','up','aria-label="Amunt"'):''}
        ${control('←','left','aria-label="Esquerra"')}${topdown?control('↓','down','aria-label="Avall"'):''}
        ${control('→','right','aria-label="Dreta"')}${topdown?'':control('Corre','run')}
      </div>
      <div class="control-group actions22" aria-label="Accions">
        ${usesHulk?control('','swap','id="swap22"'):''}
        ${control('Interactua','interact','id="interact22"')}
        ${topdown?'':(run.map.invertible?control('Gravetat','gravity','id="gravity22" aria-pressed="false"'):control('Ataca','attack','id="attack22"'))+control('Salta','jump',primary)}
      </div>
    </div>
    <div id="overlay22" hidden></div></section>`;
  painter=createPainter($('canvas22'),topdown);
  for(const button of view.querySelectorAll('[data-control]')){
    const name=button.dataset.control;
    button.addEventListener('pointerdown',event=>{
      if(paused||blocking||button.disabled||event.button!==0)return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId,name);button.classList.add('held');
      if(!held.has(name))edges.add(name);
      activateAudio();
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,event=>{
      pointers.delete(event.pointerId);
      if(!Array.from(pointers.values()).includes(name))button.classList.remove('held');
      if(type==='pointerup'){
        if(area==='ciutat')rememberCity();
        if(event.pointerType==='touch'&&!triedFullscreen)fullscreen();
      }
    });
    button.addEventListener('click',event=>{if(event.detail===0&&!held.has(name)&&!paused&&!blocking){edges.add(name);activateAudio();}});
  }
  orientation();
}
function updateControls(near){
  const interact=$('interact22');
  interact.disabled=!near;
  interact.textContent=near?near.name:'Interactua';
  if(team){
    const swap=$('swap22'),other=otherActor(team.active),label=other==='hulk'?'Hulk':'Patri';
    if(swap.dataset.actor!==other){
      swap.dataset.actor=other;swap.innerHTML=image(portrait(other))+'<span>'+label+'</span>';
      swap.setAttribute('aria-label',other==='hulk'?'Canvia al Hulk':'Canvia a la Patri');
    }
  }
  if($('attack22'))$('attack22').hidden=team.active==='hulk';
  if($('gravity22'))$('gravity22').setAttribute('aria-pressed',String(run.gravity===-1));
}
function updateRun(){
  if(!run||!$('details22'))return;
  const counters=[run.record.lives+' / 3 vides'];
  if(run.map.goals.length)counters.push(run.map.goals.filter(id=>run.fulfilled(id)).length+' / '+run.map.goals.length+' objectius');
  const plates=run.map.points.filter(p=>p.kind==='plate');
  if(plates.length)counters.push(plates.filter(p=>Object.keys(team.members).some(id=>run.plateOccupied(p,id))).length+' / 2 plaques');
  $('details22').textContent=counters.join(' · ');
  updateControls(run.near());
}
function pause(){
  if(!area||blocking)return;
  paused=true;
  const panel=$('overlay22');panel.hidden=false;clearInput();
  panel.innerHTML=`<article class="panel padded pause22" role="dialog" aria-modal="true" aria-labelledby="pause-heading22">
    <h1 id="pause-heading22">Partida en pausa</h1>
    <div class="actions">
      ${action('Continua','resume',primary)}${action('So','sound','id="pause-sound" aria-pressed="true"')}
      ${canFullscreen()?action('Pantalla completa','fullscreen','id="full-choice"'):''}
      ${area==='ciutat'?'':action('Reinicia la sala','reset-room')+action('Torna a la plaça','city')}
      <a class="button" href="${calendar}">Torna al calendari</a>
    </div>
    <details><summary>Comunicador del Tonio</summary><p>${area==='ciutat'?cityObjective():run.map.goal}</p>
    ${area==='fabrica'?'<p>La Patri obre les terminals. Deixa un personatge a cada placa i activa la sortida amb el més proper.</p>':''}</details>
    <details><summary>Controls</summary><p>Mòbil: mantén les fletxes per moure’t i toca els botons d’acció. Teclat: fletxes o WASD, Majúscules per córrer, espai per saltar, X per atacar, E per interactuar, Q per canviar de personatge i G per invertir la gravetat.</p></details>
    </article>`;
  panel.querySelector('[data-action="resume"]').focus({preventScroll:true});
  view.querySelector('.game-controls').inert=true;
  view.querySelector('.hud22').inert=true;
  syncSound();syncFullscreen();rememberCityIfActive();save();
}
function resume(){
  if(!paused)return;
  paused=false;$('overlay22').hidden=true;
  view.querySelector('.game-controls').inert=false;view.querySelector('.hud22').inert=false;
  view.querySelector('[data-action="pause"]').focus({preventScroll:true});
}
function rememberCityIfActive(){if(area==='ciutat')rememberCity();}
function archiveView(){
  resetView();chapter.view='archive';save();
  view.innerHTML=`<article class="panel archive22">
    ${image(art('arxiu'),'L’arxiu central de Neòpolis','banner')}
    <div class="padded"><p class="eyebrow">Neòpolis 3026</p><h1>Arxiu central</h1>
    <p>${archiveReady()?'Les dades del senyal estan a punt.':'Restaura les tres consoles per recuperar les dades del senyal.'}</p>
    <div class="archive-console">${Object.entries(tasks).map(([id,{title}])=>action(`<strong>${title}</strong><span>${chapter.puzzles[id]} de ${challengeCount} proves</span>`,'puzzle-'+id,chapter.puzzles[id]>=challengeCount?'disabled':'')).join('')}</div>
    <div class="actions">${action('Torna a la plaça','city')}${archiveReady()?action('Consulta les dades','final',primary):''}</div></div></article>`;
}
function puzzleView(kind,index=chapter.puzzles[kind]){
  if(index>=challengeCount){archiveView();return;}
  resetView();chapter.view='puzzle';chapter.puzzle=kind;save();
  document.body.classList.add('puzzle22');nav.hidden=true;
  disposePuzzle=mountPuzzle(view,kind,index,{
    onBack:archiveView,
    onNext:()=>index+1===challengeCount?archiveView():puzzleView(kind,index+1),
    onSolved:()=>{if(window.portal24)return window.portal24.end(true);chapter.puzzles[kind]=Math.max(chapter.puzzles[kind],index+1);save();},
    onSound:effect
  });
  syncSound();
}
view.addEventListener('click',event=>{
  const id=event.target.closest('[data-action]')?.dataset.action;
  if(!id)return;
  activateAudio();
  if(id==='next')nextLine();
  if(id==='pause')pause();
  if(id==='resume')resume();
  if(id==='fullscreen')fullscreen(true);
  if(id==='sound')toggleSound();
  if(id==='city')cityView();
  if(id==='calendar')location.href=calendar;
  if(id==='reset-room')platformView(area,roomIndex,true);
  if(id==='final')showStory('final');
  if(id.startsWith('puzzle-'))puzzleView(id.slice(7));
});
soundButton.addEventListener('click',toggleSound);
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,syncFullscreen);
for(const query of [coarse,landscape])query.addEventListener('change',orientation);
function keyName(event){return event.key.length===1?event.key.toLowerCase():event.key;}
window.addEventListener('keydown',event=>{
  if(!area||blocking||event.ctrlKey||event.metaKey||event.altKey)return;
  if(event.key==='Escape'){event.preventDefault();if(paused)resume();else pause();return;}
  if(paused||event.key===' '&&event.target.closest('button,a'))return;
  let key=keyboard[keyName(event)];
  if(key==='up'&&area!=='ciutat')key='jump';
  if(!key)return;
  event.preventDefault();
  if(held.has(key))keys.add(key);
  else if(!event.repeat)edges.add(key);
  activateAudio();
});
window.addEventListener('keyup',event=>{
  if(keys.delete(keyboard[keyName(event)]))rememberCityIfActive();
});
window.addEventListener('pagehide',rememberCityIfActive);
window.addEventListener('blur',()=>{if(opened){clearInput();rememberCityIfActive();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&area&&!paused&&!blocking)pause();});
function tick(now){
  const dt=Math.min(.05,(now-(previous||now))/1000);previous=now;
  if(area&&!blocking){
    if(!paused){
      const active=new Set([...keys,...pointers.values()]);
      if(edges.delete('swap')&&team){
        if(run)run.swap();
        else{team.swap();inService=team.active==='hulk'&&team.current.y<410;rememberCity();updateCity();effect('swap');}
      }
      if(area==='ciutat'){
        cityTime+=dt;
        const dx=Number(active.has('right'))-Number(active.has('left')),dy=Number(active.has('down'))-Number(active.has('up'));
        const actor=team.current;
        moving=globalThis.RoomGeometry.move(actor,dx,dy,dt,[],team.active==='hulk'?354:265,city.walk);
        if(moving){updateCity();if(now-lastPositionSave>700){rememberCity();lastPositionSave=now;}}
        if(edges.delete('interact'))cityInteract();
      }else if(run){
        if(edges.delete('gravity'))run.invertGravity();
        const current=run;
        carry+=dt;
        while(carry>=1/120&&run===current){
          carry-=1/120;
          run.step(1/120,{left:active.has('left'),right:active.has('right'),run:active.has('run'),
            jump:edges.delete('jump'),attack:edges.delete('attack'),interact:edges.delete('interact')});
        }
      }
      if(now-lastHud>=100&&run){updateRun();lastHud=now;}
      if($('notice22')&&now>=noticeUntil)$('notice22').hidden=true;
    }
    if(area==='ciutat')painter({team,time:cityTime,moving:!paused&&moving,inService,near:cityNear,found:chapter.secrets},dt);
    else if(run)painter(run,dt);
  }
  requestAnimationFrame(tick);
}

syncSound();
if(!opened){
  soundButton.hidden=true;
  view.innerHTML='<article class="panel padded"><h1>Realitat 22</h1><p>El portal s’obre el 22 de desembre a les 00.00 h, hora de Barcelona.</p></article>';
}else{
  const index=Math.max(0,Math.min((parseInt(params.get('nivell'),10)||1)-1,challengeCount-1));
  if(window.portal24)puzzleView('xarxa',0);
  else if(route==='ciutat')cityView();
  else if(route==='gravetat'||route==='fabrica'){chapter[route]=index;platformView(route,index);}
  else if(route==='arxiu')archiveView();
  else if(route==='final')showStory('final');
  else if(Object.hasOwn(tasks,route))puzzleView(route,index);
  else if(chapter.view==='city')cityView();
  else if(chapter.view==='platform')platformView(chapter.area);
  else if(chapter.view==='archive')archiveView();
  else if(chapter.view==='puzzle')puzzleView(chapter.puzzle);
  else if(chapter.view==='complete')complete();
  else renderStory();
  requestAnimationFrame(tick);
}
