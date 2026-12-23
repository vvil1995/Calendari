import {progressStore} from '../progres.mjs?v=6';
import {maps} from './mapes.mjs?v=2';
import {Expedition,newStage} from './motor.mjs?v=4';
import {phaseNames,guardStatus} from './guardia.mjs?v=4';
import {art,shared,actorArt,createScreen} from './pantalla.mjs?v=4';
import {opening,intro,transition,crystal,guardian,ending} from './historia.mjs?v=2';

const $=id=>document.getElementById(id);
const query=new URLSearchParams(window.portal24?'?test=1':location.search);
const test=query.get('test')==='1';
const numbered=Number(query.get('escenari'));
const direct=test&&(query.get('boss')==='1'||query.get('final')==='1'||Number.isInteger(numbered)&&numbered>=1&&numbered<=5);
const store=progressStore(test);
const progress=store.load();
const fresh=()=>({version:1,view:'intro',stage:0,line:0,levels:{},dialogs:[],bossDefeated:false,hulk:false,duct:false,jan:false});
const chapter=direct?fresh():progress.chapters[21]??fresh();
const opened=test||Date.now()>=Date.parse(opening);
const screen=$('screen'),platform=$('platform'),paint=createScreen($('canvas'));
const image=(src,alt='',cls='')=>`<img src="${src}" alt="${alt}" class="${cls}" draggable="false">`;
const btn=(label,action,attrs='')=>`<button type="button" data-action="${action}" ${attrs}>${label}</button>`;
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const primary='class="primary"';
const known={Patri:'patri',Jan:'jan'};
let game=null,level=chapter.stage,replay=false,page='',noticeUntil=0,mode='',dialog=null,puzzle=[];
let audio,music,lastHud=0,stepMusic=0,last=0,carry=0;
const landscape=matchMedia('(orientation: landscape)');
const touchDevice=matchMedia('(pointer: coarse)');
const inGame=()=>page==='playing'||page==='paused';
const orientationBlocked=()=>inGame()&&touchDevice.matches&&!landscape.matches;
const nativeFullscreen=()=>document.fullscreenElement||document.webkitFullscreenElement;
const fullRequest=()=>document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen;
let triedFullscreen=!!window.portal24;
function syncViewport(){
  const blocked=orientationBlocked();
  platform.hidden=!inGame()||blocked;
  platform.inert=page==='paused';
  screen.hidden=page==='playing'||blocked;
  $('rotate21').hidden=!blocked;
  document.body.classList.toggle('playing21',inGame());
  document.body.classList.toggle('paused21',page==='paused');
  const control=$('fullscreen21');
  if(control){
    control.textContent=nativeFullscreen()?'Surt de pantalla completa':'Pantalla completa';
    control.setAttribute('aria-pressed',String(Boolean(nativeFullscreen())));
  }
}
async function requestFull(){
  const request=fullRequest();
  if(!request||nativeFullscreen()||orientationBlocked())return;
  triedFullscreen=true;
  try{await request.call(document.documentElement);}catch{ /* The game still uses the available viewport. */ }
}

const held=new Set(),pointers=new Map(),edges=new Set();
const notes={
 jump:[350,500],double:[500,740],attack:[240,570],required:[466,650,880],optional:[523,780],missions:[300,440,620],
 portal:[140,190,290,430],enemy:[238,330,480],hurt:[200,140],checkpoint:[350,520,660],phase:[185,292,395],
 slam:[130,105],switch:[330,490],'boss-won':[392,523,659,784,1047],rescue:[392,520,710]
};
const tracks=[[262,392,330,523],[294,370,440,587],[146,220,196,293],[139,167,208,277],[130,195,174,261],[116,174,155,232],[196,247,294,392,523]];
function sound(seq,volume=.05,gap=.075){
  if(!progress.sound||!audio||audio.state!=='running')return;
  seq.forEach((f,i)=>{
    const tone=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime+i*gap;
    tone.type='sine';tone.frequency.value=f;
    gain.gain.setValueAtTime(volume,at);gain.gain.exponentialRampToValueAtTime(.001,at+.24);
    tone.connect(gain);gain.connect(audio.destination);tone.start(at);tone.stop(at+.25);
  });
}
function unlock(){
  if(!progress.sound)return;
  try{
    audio??=new AudioContext();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    if(!music)music=setInterval(()=>{
      if(document.hidden||page==='paused')return;
      const tune=tracks[page==='story'&&['ending','final'].includes(mode)||page==='complete'?6:game?.guard&&!game.guard.defeated?5:level];
      sound([tune[stepMusic++%tune.length]],.015);
    },660);
  }catch{ /* The adventure remains playable without sound. */ }
}
function copyUnique(items,more){return [...new Set([...(items??[]),...more])];}
function save(){
  if(direct||!opened)return;
  const latest=store.load();
  latest.chapters[21]=chapter;
  latest.chapter=Math.max(latest.chapter??20,21);
  latest.sound=progress.sound;
  if(chapter.hulk){
    if(latest.chapter===21)latest.family={...latest.family,patri:'casa',jan:'amb la Patri',
      hulk:chapter.view==='complete'?'casa':'amb la Patri',victor:'desaparegut'};
    latest.recovered=copyUnique(latest.recovered,['hulk']);
  }
  if(chapter.duct)latest.abilities={...latest.abilities,hulk:copyUnique(latest.abilities?.hulk,['conductes'])};
  if(chapter.jan)latest.knowledge=copyUnique(latest.knowledge,['El Jan ha estabilitzat un portal amb energia daurada.']);
  latest.portals={...latest.portals,21:chapter.view==='complete'?'retornat':'estable'};
  const fragments=Object.values(chapter.levels).flatMap(s=>s.optional);
  latest.inventory=copyUnique(latest.inventory,fragments.map(id=>'quantum-21-'+id));
  if(chapter.levels[1]?.missions.includes('p3')&&chapter.stage>=2)latest.inventory=copyUnique(latest.inventory,['clau-mines-21']);
  if(chapter.view==='complete')latest.completed=copyUnique(latest.completed,[21]);
  store.save(latest);
  try{if(latest.completed.includes(21))localStorage.setItem(test?'opened-21-test':'opened-21','1');}catch{}
}
function view(next){
  page=next;syncViewport();
  held.clear();pointers.clear();edges.clear();carry=0;
  document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));
  window.scrollTo(0,0);
}
function displayStory(kind,lines,index,context=''){
  mode=kind;dialog={lines,index,kind,context};view('story');
  screen.innerHTML='<article class="panel story transicio"><button type="button" data-action="next" class="scene-image" aria-label="Avança el diàleg"><img alt=""></button><section class="dialogue" id="speech21" aria-live="polite"></section></article>';
  line();
}
function line(){
  const [picture,name,text,mood]=dialog.lines[dialog.index], portrait=name==='Tonio'?shared('tonio-'+(mood??'explicant')):known[name]?shared(known[name]):mood?actorArt(mood):'';
  const pictureNode=screen.querySelector('.scene-image img');
  if(pictureNode.getAttribute('src')!==art(picture))pictureNode.src=art(picture);
  $('speech21').innerHTML=`${mode==='intro'&&dialog.index===0?'<h2>Capítol 2 · A la recerca del Hulk</h2>':''}<div class="speech">${portrait?image(portrait,'','portrait'):''}<div><h1>${escape(name)}</h1><p>${escape(text)}</p></div></div><footer><small>${dialog.index+1} / ${dialog.lines.length}</small>${btn('Continua','next',primary)}</footer>`;
  const ahead=dialog.lines[dialog.index+1];
  if(ahead&&ahead[0]!==picture){const im=new Image();im.src=art(ahead[0]);}
}
function storyDone(){
  if(mode==='intro'){chapter.view='map';chapter.line=0;save();begin(0);if(touchDevice.matches)requestFull();return;}
  if(mode==='crystal'||mode==='guardian'||mode==='npc'||mode==='rescue'||mode==='help'){view('playing');return;}
  if(mode==='transition'){if(replay){complete();return;}chapter.view='map';chapter.line=0;chapter.stage=level+1;save();begin(chapter.stage);return;}
  if(mode==='ending'){
    if(replay){complete();return;}
    chapter.hulk=true;chapter.duct=true;chapter.jan=true;chapter.view='complete';chapter.line=0;save();complete();
  }
}
function advance(){
  if(!dialog)return;
  if(!replay)chapter.dialogs=copyUnique(chapter.dialogs,[mode+':'+dialog.context+':'+dialog.index]);
  if(mode==='ending'&&!replay){
    if(dialog.index===3)chapter.duct=true;
    if(dialog.index===5)chapter.jan=true;
  }
  if(dialog.index+1>=dialog.lines.length){storyDone();return;}
  dialog.index++;
  if(!replay&&['intro','transition','ending'].includes(mode))chapter.line=dialog.index;
  save();line();
}
function begin(index,record){
  level=index;
  if(!replay&&chapter.view!=='complete'){
    chapter.stage=index;chapter.view='map';
    chapter.levels[index]??=newStage();
  }
  game=new Expedition(maps[index],record??chapter.levels[index]??newStage(),onEvent);
  save();view('playing');hud();
  $('notice').hidden=true;
}
function notice(text,ms=3200){
  $('notice').textContent=text;$('notice').hidden=false;noticeUntil=performance.now()+ms;
}
function hud(){
  if(!game)return;
  const {record,map}=game;
  $('stage').textContent=(level+1)+' · '+map.title;
  $('lives').textContent=record.lives+' / 3 vides';
  $('fragments').textContent='Fragments: '+record.required.length+' clau · '+record.optional.length+' opcionals';
  const done=map.goals.filter(id=>game.fulfilled(id)).length;
  $('objective').textContent=(game.eligible()?map.done:map.goal)+' '+done+'/'+map.goals.length;
  const near=game.near();
  $('interact').disabled=!near;$('interact').textContent=near?near.name??'Interactua':'Interactua';
  $('interact').title=near?.name??'';
  const b=game.guard;
  $('boss').hidden=!b||b.defeated;
  if(b&&!b.defeated){
    $('phase').textContent='El Guardià · Fase '+(b.phase+1)+' · '+phaseNames[b.phase];
    $('health').value=b.hp;
    $('attack-warning').textContent=guardStatus(b);
  }
}
function onEvent(kind,data){
  if(notes[kind])sound(notes[kind]);
  if(kind==='notice'){notice(data);return;}
  if(kind==='checkpoint'){notice(data);save();return;}
  if(kind==='hurt'){notice(data);save();return;}
  if(kind==='phase'){
    notice(game.guard.phase===1?'Desactiva les dues àncores de l’escut.':'El Guardià combina esquerdes i impactes.');return;
  }
  if(kind==='npc'){displayStory('npc',[[level===0?'arribada':level===2?'cristall':'mon-3',data.name,data.line,data.actor]],0,data.id);return;}
  if(kind==='crystal'){displayStory('crystal',crystal,0);return;}
  if(kind==='guardian'){save();displayStory('guardian',guardian,0);return;}
  if(kind==='puzzle'){
    puzzle=[];view('puzzle');
    screen.innerHTML=`<article class="panel padded"><h1>Terminal de la fortalesa</h1><p>El gravat diu: «Primer allò que creix sota terra, després allò que il·lumina la nit, i al final allò que sosté els murs.»</p><p id="spell" role="status"></p><div class="actions">${['Arrel','Lluna','Roca'].map((x,i)=>btn(x,'seal-'+i)).join('')}</div>
    <div class="actions">${btn('Torna al recorregut','resume')}</div></article>`;return;
  }
  if(kind==='rescue'){
    notice('Animal alliberat · fragment recuperat.');save();return;
  }
  if(kind==='exit'){
    if(window.portal24)return window.portal24.end(true);
    if(replay){displayStory('transition',transition[level],0);return;}
    chapter.view='transition';chapter.line=0;save();displayStory('transition',transition[level],0);return;
  }
  if(kind==='boss-won'){
    game.record.boss='won';if(!replay)chapter.bossDefeated=true;
    notice('El Guardià cau. La gàbia ha perdut l’energia!');
    sound(notes['boss-won']);save();return;
  }
  if(kind==='cage'){
    if(!replay){chapter.hulk=true;chapter.view='ending';chapter.line=0;save();}
    displayStory('ending',ending,0);return;
  }
  if(replay&&kind==='optional'&&chapter.levels[level])chapter.levels[level].optional=copyUnique(chapter.levels[level].optional,[data]);
  if(!replay&&['required','optional','missions','talked','freed'].includes(kind)||replay&&kind==='optional')save();
}
function complete(){
  view('complete');
  screen.innerHTML=`<article class="panel finale">${image(art('retorn'),'La Patri, el Jan, el Hulk i el Tonio de tornada al menjador','banner')}
  <div class="padded"><p>Capítol 2 completat</p><h1>Continuarà…</h1><h2>Capítol 3 · Realitat 22</h2>
  <p>Hulk recuperat. Habilitat descoberta: travessar conductes.</p>
  <div class="actions"><a href="index.html" class="button primary">Torna al calendari</a></div>
  <div class="quest-map">${maps.map((m,i)=>btn(m.title,'replay-'+i)).join('')}</div></div></article>`;
}
function pause(){
  view('paused');
  const tip=game.guard&&!game.guard.defeated?guardStatus(game.guard):maps[level].goal;
  screen.innerHTML=`<article class="panel padded pause-menu" role="dialog" aria-modal="true" aria-labelledby="pause-title">
    <h1 id="pause-title">Partida en pausa</h1>
    <div class="pause-actions">
      ${btn('Continua','resume',primary)}
      ${btn('So','sound','id="pause-sound" aria-pressed="true"')}
      ${fullRequest()?btn('Pantalla completa','fullscreen','id="fullscreen21" aria-pressed="false"'):''}
      <a class="button" href="${$('back').getAttribute('href')}">Torna al calendari</a>
    </div>
    <details><summary>Controls</summary><p>Mòbil: mantén premudes les fletxes per caminar. Combina-les amb Corre, Salta o Ataca. Toca Salta una segona vegada a l’aire per fer un doble salt.</p><p>Teclat: fletxes o A/D per moure’t, Majúscules per córrer, espai per saltar, X per atacar, E per interactuar i Esc per pausar.</p></details>
    <details><summary>Comunicador del Tonio</summary><p>${escape(tip)}</p></details>
  </article>`;
  setSound();syncViewport();
  if(!orientationBlocked())screen.querySelector('[data-action="resume"]').focus();
  save();
}
$('pause').addEventListener('click',pause);
platform.addEventListener('pointerup',event=>{
  if(event.pointerType==='touch'&&page==='playing'&&!triedFullscreen&&event.target.closest('[data-control]'))requestFull();
});
async function toggleFullscreen(){
  if(nativeFullscreen()){
    const exit=document.exitFullscreen||document.webkitExitFullscreen;
    try{await exit?.call(document);}catch{}
  }else await requestFull();
  syncViewport();
}
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,syncViewport);
for(const query of [landscape,touchDevice])query.addEventListener('change',()=>{
  if(page==='playing'){held.clear();pointers.clear();edges.clear();carry=0;document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'));}
  syncViewport();
});
function toggleSound(){
  progress.sound=!progress.sound;setSound();save();
  if(progress.sound){unlock();sound([440]);}
  else audio?.suspend().catch(()=>{});
}
$('sound').addEventListener('click',toggleSound);
function setSound(){
  for(const control of [$('sound'),$('pause-sound')]){
    if(!control)continue;
    control.textContent=progress.sound?'So activat':'So silenciat';
    control.setAttribute('aria-pressed',String(progress.sound));
  }
}
screen.addEventListener('click',event=>{
  const action=event.target.closest('[data-action]')?.dataset.action;
  if(!action)return;unlock();
  if(action==='next'){advance();return;}
  if(action==='resume'){view('playing');return;}
  if(action==='sound'){toggleSound();return;}
  if(action==='fullscreen'){toggleFullscreen();return;}
  if(action.startsWith('replay-')){
    replay=true;const index=Number(action.slice(7)),record=newStage();
    record.optional=[...(chapter.levels[index]?.optional??[])];begin(index,record);return;
  }
  if(action.startsWith('seal-')){
    const next=Number(action.slice(5));
    if(puzzle.length!==next){puzzle=[];$('spell').textContent='El gravat s’apaga. Torna a començar per l’arrel.';sound([175]);return;}
    puzzle.push(next);$('spell').textContent=puzzle.length+' de 3 segells en ordre.';
    if(puzzle.length===3){game.add('missions','seq');view('playing');notice('La porta de la fortalesa s’obre.');}
  }
});
const keymap={ArrowLeft:'left',ArrowRight:'right',a:'left',d:'right',' ':'jump',ArrowUp:'jump',w:'jump',Shift:'run',x:'attack',e:'interact'};
function press(control){if(!['left','right','run'].includes(control))edges.add(control);}
for(const button of document.querySelectorAll('[data-control]')){
  const control=button.dataset.control;
  button.addEventListener('pointerdown',event=>{
    if(page!=='playing'||orientationBlocked()||event.button!==0||button.disabled)return;
    event.preventDefault();button.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId,control);button.classList.add('held');press(control);unlock();
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(name,event=>{
    if(pointers.get(event.pointerId)===control)pointers.delete(event.pointerId);
    if(![...pointers.values()].includes(control))button.classList.remove('held');
  });
  button.addEventListener('click',event=>{if(event.detail===0)press(control);});
}
window.addEventListener('keydown',event=>{
  if(page==='paused'&&event.key==='Escape'&&!orientationBlocked()){view('playing');return;}
  if(page!=='playing'||orientationBlocked()||event.ctrlKey||event.metaKey||event.altKey)return;
  if(event.key==='Escape'){pause();return;}
  if(event.key===' '&&event.target.closest('button,a'))return;
  const key=event.key.length===1?event.key.toLowerCase():event.key;
  const control=keymap[key];
  if(!control)return;event.preventDefault();unlock();
  held.add(control);if(!event.repeat)press(control);
});
window.addEventListener('keyup',event=>{
  const key=event.key.length===1?event.key.toLowerCase():event.key;
  held.delete(keymap[key]);
});
window.addEventListener('blur',()=>{if(!window.portal24&&page==='playing')pause();});
document.addEventListener('visibilitychange',()=>{if(!window.portal24&&document.hidden&&page==='playing')pause();});
window.addEventListener('pagehide',save);
function frame(t){
  const dt=Math.min(.05,(t-(last||t))/1000);last=t;
  if(page==='playing'&&game&&!orientationBlocked()){
    carry+=dt;
    while(carry>=1/120&&page==='playing'){
      const active=new Set([...held,...pointers.values()]);
      game.step(1/120,{left:active.has('left'),right:active.has('right'),run:active.has('run'),
        jump:edges.delete('jump'),attack:edges.delete('attack'),interact:edges.delete('interact')});
      carry-=1/120;
    }
    if(page==='playing')paint(game,dt);
    if(t-lastHud>110){hud();lastHud=t;}
    if(t>=noticeUntil)$('notice').hidden=true;
  }else if(page==='paused'&&game&&!orientationBlocked())paint(game,0);
  requestAnimationFrame(frame);
}

if(!opened){
  $('sound').hidden=true;screen.innerHTML='<article class="panel padded"><h1>Realitat 21</h1><p>El portal s’obre el 21 de desembre.</p></article>';
}else{
  if(test)$('back').href='index.html?test=1';
  setSound();
  if(window.portal24){maps[0]=window.portal24.forest(maps[0]);begin(0,newStage());}
  else if(test&&query.get('final')==='1')displayStory('ending',ending,0);
  else if(test&&query.get('boss')==='1'){
    const record=newStage();record.boss=true;record.checkpoint='arena';record.missions=[...maps[4].goals];
    begin(4,record);
  } else if(direct)begin(numbered-1,newStage());
  else if(chapter.view==='complete')complete();
  else if(chapter.view==='ending')displayStory('ending',ending,chapter.line);
  else if(chapter.view==='transition'){level=chapter.stage;displayStory('transition',transition[level],chapter.line);}
  else if(chapter.view==='map')begin(chapter.stage);
  else displayStory('intro',intro,chapter.line);
  requestAnimationFrame(frame);
}
