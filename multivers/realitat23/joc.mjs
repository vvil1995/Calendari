import {progressStore} from '../progres.mjs?v=6';
import {OPENING,script} from './guio.mjs?v=5';
import {rescue,rooms} from './mapes.mjs?v=3';
import {city,stealth} from './barri.mjs';
import {artist,Street,art,prior} from './pantalla.mjs?v=24b';
import {FactoryRun} from './equip.mjs';
import {Rush,Drive} from './arcade.mjs?v=24b';
import {Targets} from './punteria.mjs?v=2';
import {mountPuzzle} from './puzles.mjs?v=3';

const $=id=>document.getElementById(id);
const view=$('chapter23'),header=$('calendar23').parentElement;
const params=new URLSearchParams(window.portal24?'?test=1':location.search),test=params.get('test')==='1';
const stages=['ciutat','punteria','sigil','caixa','colors','memory','symbols','cursa','conduccio','rescat','sales','final'];
const shortcut=test&&stages.includes(params.get('prova'))?params.get('prova'):'';
const opened=test||Date.now()>=Date.parse(OPENING);
const store=progressStore(test),progress=store.load();
const fresh=()=>({version:1,mode:'cover',scene:'intro',line:0,index:0,city:0,drive:0,flags:[],fragments:[],victor:false,power:false,done:false});
let chapter=shortcut?fresh():progress.chapters[23]??fresh();
const calendar='index.html'+(test?'?test=1':'');
$('calendar23').href=calendar;
const btn=(text,action,attrs='')=>`<button type="button" data-action="${action}" ${attrs}>${text}</button>`;
const ctl=(text,id,extra='')=>`<button type="button" data-input="${id}" ${extra}>${text}</button>`;
const image=(src,cls='',alt='')=>`<img class="${cls}" src="${src}" alt="${alt}" draggable="false">`;
const primary='class="primary"';
const restartButton=test&&!shortcut?btn('Reinicia el capítol','restart-chapter'):'';
if(restartButton)header.insertAdjacentHTML('beforeend',restartButton);
const uniq=(values,more)=>[...new Set([...(values??[]),...more])];
const paths={intro:'ciutat',conflicte:'punteria',entrada:'sigil',caixa:'colors',alarma:'cursa',canviCotxe:'conduccio',fabrica:'rescat',retrobament:'power',final:'complete'};
const actors={patri:'Patri',hulk:'Hulk',victor:'Víctor'};
const portrait={Patri:'multivers/art/patri.webp',Hulk:prior('hulk-repos'),Víctor:'multivers/art/victor.webp',Tonio:'multivers/art/tonio-explicant.webp',Sira:art('informant'),Quim:art('quim'),Remei:art('civil'),Bruc:art('bruc'),Dídac:art('didac'),Mar:art('policia'),'Banda del Moll':art('banda-1')};
const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down',Shift:'run',' ':'jump',e:'interact',x:'attack',q:'swap'};
const continuous=new Set(['left','right','up','down','run']);
const held=new Set(),pointers=new Map(),edges=new Set();
let cityEntry,game,painter,viewMode='',paused=false,failed=false,disposePuzzle,controls,noticeTimer,last=0,carry=0,lastHUD=0,fullTried=!!window.portal24;
let audio,music,soundEnabled=progress.sound;
const coarse=matchMedia('(pointer:coarse)');
const landscape=matchMedia('(orientation:landscape)');
const rotationBlocked=()=>Boolean(game&&coarse.matches&&!landscape.matches);
function syncRotation(){
  const blocked=rotationBlocked(), arena=view.querySelector('.arena23'), prompt=$('rotate23');
  if(!arena)return;
  arena.hidden=blocked;prompt.hidden=!blocked;
  clear();
}
for(const query of [coarse,landscape])query.addEventListener('change',syncRotation);
function save(){
  if(!opened||shortcut)return;
  const latest=store.load();
  latest.chapters[23]=chapter;
  latest.chapter=Math.max(latest.chapter,23);
  latest.sound=soundEnabled;
  latest.inventory=uniq(latest.inventory,chapter.fragments.map(id=>'quantum-23-'+id));
  if(chapter.victor)latest.recovered=uniq(latest.recovered,['hulk','victor']);
  if(chapter.power){
    const existing=latest.abilities??{};
    latest.abilities={...existing,victor:uniq(existing.victor,['superforça']),hulk:uniq(existing.hulk,['conductes']),patri:uniq(existing.patri,['doble salt','energia'])};
    latest.knowledge=uniq(latest.knowledge,['El Devorador ha buscat senyals daurats del Jan.']);
  }
  if(chapter.done){
    latest.completed=uniq(latest.completed,[23]);
    if(latest.chapter===23){
      latest.family={...latest.family,patri:'casa',jan:'casa',hulk:'casa',victor:'casa'};
      latest.portals={...latest.portals,23:'retornat',24:'tancat'};
    }
    latest.knowledge=uniq(latest.knowledge,['El Devorador volia que la família es reunís. Ha parlat a través de la Màquina de Regals.']);
    try{localStorage.setItem(test?'opened-23-test':'opened-23','1');}catch{}
  }
  store.save(latest);
}
function notes(kind,variant=0){
  if(!soundEnabled||audio?.state!=='running')return;
  const tracks={hit:[430,740],bad:[195,143],alarm:[680,460,680,460,680],win:[330,440,587,784],portal:[210,320,480,740],jump:[365,510],note:[[366,454,532,648,727,820][variant]]};
  (tracks[kind]??[]).forEach((frequency,i)=>{
    const t=audio.currentTime+i*.07,o=audio.createOscillator(),g=audio.createGain();
    o.type='sine';o.frequency.value=frequency;
    g.gain.setValueAtTime(.052,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);
    o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.21);
  });
}
function unlock(){
  if(!soundEnabled)return;
  try{
    audio??=new AudioContext();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    let beat=0;
    music??=setInterval(()=>{
      if(document.hidden||paused||rotationBlocked())return;
      const track=['cursa','conduccio','sigil'].includes(viewMode)?[164,220,196,233]:[248,330,294,369];
      if(!soundEnabled||audio?.state!=='running')return;
      const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
      o.frequency.value=track[beat++%track.length];g.gain.setValueAtTime(.012,t);
      g.gain.exponentialRampToValueAtTime(.001,t+.24);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.25);
    },680);
  }catch{ /* El joc continua sense àudio. */ }
}
function syncSound(){
  for(const node of [$('sound23'),$('pause-sound23')])if(node){node.textContent=soundEnabled?'So activat':'So silenciat';node.setAttribute('aria-pressed',String(soundEnabled));}
}
function toggleSound(){
  soundEnabled=!soundEnabled;syncSound();save();
  if(soundEnabled)unlock();else audio?.suspend().catch(()=>{});
}
function clear(){
  held.clear();pointers.clear();edges.clear();carry=0;
  view.querySelectorAll('.held').forEach(e=>e.classList.remove('held'));
}
function cleanup(){
  disposePuzzle?.();disposePuzzle=null;controls?.abort();controls=null;
  clearTimeout(noticeTimer);clear();
  game=null;paused=false;failed=false;header.hidden=false;
  document.body.classList.remove('game23');
  window.scrollTo(0,0);
}
function cover(){
  cleanup();viewMode='cover';
  view.innerHTML=`<article class="panel cover23"><div class="cover-hero23">
    ${image(art('portada'),'','La Patri i el Hulk arriben a la ciutat nocturna de Voltombra')}
    <div><p>DIA 23</p><p>EL MULTIVERS DE NADAL</p><h1>L’equip al complet</h1></div></div>
    <div class="padded">${btn('Jugar','start',primary)}</div></article>`;
}
function startStory(id){
  chapter.mode='story';chapter.scene=id;chapter.line=0;save();story();
}
function conversation(){
  return city[chapter.city].points[chapter.conversation];
}
let replayLine=null;
function storyLines(){
  if(replayLine!==null)return script.final;
  return chapter.scene==='conversa'?conversation().lines.map(([who,line])=>[city[chapter.city].bg,who,line]):script[chapter.scene];
}
function story(){
  viewMode='story';
  if(!view.querySelector('.story23')){
    cleanup();
    view.innerHTML=`<article class="panel story23">${btn('<img draggable="false" alt="">','continue','class="scene-image" aria-label="Avança el diàleg"')}<div class="dialogue" aria-live="polite"></div></article>`;
  }
  const lines=storyLines(),line=replayLine??chapter.line,[scene,speaker,text,showRecord]=lines[line];
  const illustration=view.querySelector('.scene-image img');
  const source=scene==='menjador'?'multivers/menjador/art/menjador.webp':art(scene);
  if(illustration.getAttribute('src')!==source)illustration.src=source;
  view.querySelector('.dialogue').innerHTML=`<div class="speech">${portrait[speaker]?image(portrait[speaker],'portrait'):''}
    <div><h1>${speaker}</h1><p>${text}</p></div></div>
    ${showRecord?'<div class="record23"><strong>Ordre de trasllat</strong><dl><dt>Nom</dt><dd>Víctor</dd><dt>Destinació</dt><dd>Fàbrica vella · zona industrial</dd><dt>Entrada</dt><dd>Recepció de mercaderies</dd></dl></div>':''}
    <footer><small>${line+1} / ${lines.length}</small>${btn('Continua','continue',primary)}</footer>`;
}
function nextLine(){
  if(replayLine!==null){
    if(++replayLine<script.final.length)story();
    else finish();
    return;
  }
  if(++chapter.line<storyLines().length){
    if(chapter.scene==='alarma'&&chapter.line===1)notes('alarm');
    save();story();return;
  }
  if(chapter.scene==='conversa'){
    const p=conversation();
    if(p.key&&!chapter.flags.includes(p.key))chapter.flags.push(p.key);
    if(p.scene){startStory(p.scene);return;}
    enter('ciutat');return;
  }
  if(chapter.scene==='retrobament'){chapter.power=true;save();}
  if(chapter.scene==='final'){chapter.done=true;save();}
  if(chapter.scene==='apuntar'){enter('punteria',1);return;}
  if(chapter.scene==='veu'){enter('rescat',1);return;}
  enter(paths[chapter.scene]);
}
function finish(){
  cleanup();replayLine=null;viewMode='complete';
  view.innerHTML=`<article class="panel last23"><div class="padded"><p class="kicker23">Dia 23 completat</p>
    <h1>Equip recuperat · 4/4</h1><div class="family23">${Object.entries({...portrait,Jan:'multivers/art/jan.webp'}).filter(([id])=>['Patri','Jan','Hulk','Víctor'].includes(id)).map(([id,src])=>`<div>${image(src)}<span>${id} ✓</span></div>`).join('')}</div>
    <blockquote>«Gràcies per reunir-vos. Ara ja tinc tot el que necessito.» <cite>El Devorador</cite></blockquote>
    <h2>Continuarà…</h2><div class="actions">${btn('Torna a veure el final','replay-final')}<a href="${calendar}" class="button primary">Torna al calendari</a></div></div></article>`;
}

function enter(mode,index=0){
  chapter.mode=mode;chapter.index=index;save();render();
}
function advance(){
  notes('win');
  const i=chapter.index,kind=chapter.mode;
  if(kind==='punteria'){
    if(i===0)startStory('apuntar');else startStory('entrada');
  }
  if(kind==='sigil'){
    if(i<2)enter(kind,i+1);else startStory('caixa');
  }
  if(['colors','memory','symbols'].includes(kind)){
    if(i<2){enter(kind,i+1);return;}
    if(kind==='colors')enter('memory');
    if(kind==='memory')enter('symbols');
    if(kind==='symbols')startStory('alarma');
  }
  if(kind==='cursa')startStory('canviCotxe');
  if(kind==='conduccio')startStory('fabrica');
  if(kind==='rescat'){
    if(i===0){startStory('veu');return;}
    chapter.victor=true;save();startStory('retrobament');
  }
  if(kind==='sales'){
    if(i<2)enter(kind,i+1);else startStory('final');
  }
}
function render(){
  const mode=chapter.mode;
  if(mode==='cover'){cover();return;}
  if(mode==='story'){story();return;}
  if(mode==='complete'){finish();return;}
  cleanup();viewMode=mode;
  if(mode==='power'){
    view.innerHTML=`<article class="panel story23">${image(art('forca'),'banner','El Víctor aparta un bloc pesant')}
    <div class="padded"><p class="kicker23">Nova habilitat</p><h1>Superforça</h1>
    <p>Canvia al Víctor per moure blocs amb el botó d’interacció. La Patri pot fer un doble salt i el Hulk pot passar pels conductes.</p>
    ${btn('Entrem a la fàbrica','factory',primary)}</div></article>`;return;
  }
  if(['colors','memory','symbols'].includes(mode)){
    disposePuzzle=mountPuzzle(view,mode,chapter.index,advance,notes);return;
  }
  makeGame();
}

const findings={
  carrega:'La nota caiguda duu un peix blau i la paraula «arxiu».',
  peix:'La Remei reconeix el segell del Vell Moll i ha vist passar el Víctor.',
  comanda:'El Bruc ha trobat un tiquet de la Sira. Comanda 17, sense olives.',
  resguard:'El resguard de la comanda 17 porta la signatura de la Sira.',
  confiança:'El Dídac ens deixa entrar al Vell Moll per parlar amb la Sira.'
};
const instructions={
  ciutat:'Recull pistes i contrasta-les amb els veïns fins a trobar la Sira.',
  punteria:'Neutralitza els qui amenacen amb energia violeta. Deixa passar els civils. Tens tres vides.',
  sigil:'Recull les peces abans de sortir. Els feixos s’aturen a les parets. Al tercer laberint necessitaràs el Hulk.',
  cursa:'Mou-te entre carrils. Fixa’t en els obstacles llunyans per anticipar-te.',
  conduccio:'Mantén Accelera i gira. Frena als revolts. Els punts de control reparen el vehicle.',
  rescat:'Segueix la pista del registre i combina la mobilitat del Hulk amb els mecanismes de la Patri.',
  sales:'Víctor mou els blocs, Patri arriba a les terminals elevades i Hulk obre la sortida. Reuniu-vos al final.'
};
function makeGame(){
  const i=chapter.index;
  if(viewMode==='ciutat'){
    if(chapter.barri!==2){chapter.barri=2;chapter.city=0;save();}
    game=new Street(city[chapter.city],new Set([...chapter.flags,...chapter.fragments]),false,cityEntry);
    cityEntry=null;
  }
  if(viewMode==='sigil')game=new Street(stealth[i],new Set(),true);
  if(viewMode==='rescat')game=new Street(rescue[Math.min(i,1)],new Set());
  if(viewMode==='punteria')game=new Targets(Math.min(i,1));
  if(viewMode==='cursa')game=new Rush();
  if(viewMode==='conduccio')game=new Drive(chapter.drive);
  if(viewMode==='sales')game=new FactoryRun(rooms[i],(event,data)=>{
    if(event==='exit'){advance();return;}
    if(event==='notice')notice(data);
    notes(event);
  });
  const title=game.map?.name??game.map?.title??game.config?.name??(viewMode==='cursa'?'La gran fugida':'Circuit industrial');
  const top=game instanceof Street,car=viewMode==='conduccio',factory=viewMode==='sales',runner=viewMode==='cursa';
  document.body.classList.add('game23');header.hidden=true;
  view.innerHTML=`<section id="rotate23" class="panel padded" hidden role="status">
    <h1>Gira el mòbil</h1><p>Posa’l en horitzontal per jugar. La partida està aturada.</p>
    <a class="button" href="${calendar}">Torna al calendari</a></section>
  <section class="arena23" aria-label="${title}">
  <div class="arena-art23"><canvas id="canvas23" width="900" height="500" aria-label="${title}" tabindex="0"></canvas>
  <div class="gamebar23"><div class="objective23"><h1>${title}</h1><p id="stat23"></p></div>${btn('Pausa','pause','aria-haspopup="dialog"')}</div>
  <p id="notice23" role="status" hidden></p></div>
  <div class="controls23" aria-label="Controls del joc">
    <div class="group23 ${top?'dpad23':''}">
    ${top?ctl('↑','up','aria-label="Amunt"'):''}
    ${top||car||runner||factory?ctl('←','left','aria-label="Esquerra"')+ctl('→','right','aria-label="Dreta"'):''}
    ${top?ctl('↓','down','aria-label="Avall"'):''}
    ${factory?ctl('Corre','run'):''}
    </div>
    <div class="group23">
    ${top||factory?`<span id="party23"></span>${ctl('Interactua','interact','id="interact23"')}`:''}
    ${factory?ctl('Ataca','attack','id="attack23"')+ctl('Salta','jump',primary):''}
    ${game.config?.aim?ctl('Dispara','attack',primary):''}
    ${car?ctl('Frena','down')+ctl('Accelera','up',primary):''}
    </div></div>
    <p class="tip23">${instructions[viewMode]}</p><div id="modal23" hidden></div></section>`;
  painter=artist($('canvas23'));wire();updateHUD();syncRotation();if(!rotationBlocked())renderGame();
  if(game.config?.aim)notice('Arrossega el dit per apuntar i prem Dispara.',3300);
  else if(i===0&&viewMode!=='ciutat')notice(instructions[viewMode],3300);
}
function notice(text,timeout=3200){
  const node=$('notice23');if(!node)return;
  clearTimeout(noticeTimer);
  node.textContent=text;node.hidden=false;
  noticeTimer=setTimeout(()=>{node.hidden=true;},timeout);
}
function changeCity(index){
  const previous=chapter.city;
  if(index<previous){
    const returnDoor=city[index].points.find(p=>p.next===previous);
    cityEntry=[returnDoor.x-74,returnDoor.y];
  }
  chapter.city=index;save();render();
}
function interact(){
  if(!(game instanceof Street))return;
  const p=game.near();
  if(!p)return;
  if(p.actor&&p.actor!==game.team.active){notice('Cal controlar '+(p.actor==='hulk'?'el Hulk':'la Patri')+'.');return;}
  if(p.requires&&!game.flags.has(p.requires)){notice(p.missing??'Et falta una pista o obrir el pas.');return;}
  if(p.to){
    Object.assign(game.team.current,{x:p.to[0],y:p.to[1]});notes('portal');return;
  }
  if(p.lines){
    if(game.team.active==='hulk'){notice('Canvia a la Patri per parlar-hi.');return;}
    if(p.scene){
      if(!chapter.flags.includes(p.key))chapter.flags.push(p.key);
      startStory(p.scene);return;
    }
    chapter.conversation=game.map.points.findIndex(o=>o.label===p.label);
    cityEntry=[game.team.current.x,game.team.current.y];
    startStory('conversa');return;
  }
  if(p.text){
    if(!game.flags.has(p.key)){
      game.flags.add(p.key);
      if(viewMode==='ciutat'){chapter.flags.push(p.key);save();}
    }
    notice(p.text,4800);return;
  }
  if(p.loot){
    game.flags.add(p.key);notice(p.label+' recollida.');notes('hit');return;
  }
  if(p.fragment){
    chapter.fragments.push(p.key);game.flags.add(p.key);save();notes('hit');notice('Fragment quàntic recuperat.');return;
  }
  if(typeof p.next==='number'){changeCity(p.next);return;}

  if(p.next==='next'){
    if(game.map.goals?.some(id=>!game.flags.has(id))){notice('Recull totes les peces i obre el pas abans de sortir.');return;}
    advance();return;
  }
  if(p.key){game.flags.add(p.key);notes('hit');notice('Relé actiu. Ja podeu continuar.');}
}
function updateHUD(){
  const stat=$('stat23');if(!stat)return;
  if(viewMode==='ciutat')stat.textContent='Barri '+(chapter.city+1)+'/4 · '+chapter.fragments.length+' fragments · '+game.map.hint;
  if(viewMode==='sigil')stat.textContent='Laberint '+(chapter.index+1)+'/3 · '+game.map.goals.filter(id=>game.flags.has(id)).length+'/'+game.map.goals.length+' objectius';
  if(viewMode==='sales')stat.textContent='Sala '+(chapter.index+1)+'/3 · '+game.map.goals.filter(x=>game.fulfilled(x)).length+'/'+game.map.goals.length+' portes';
  if(viewMode==='rescat')stat.textContent=game.map.hint;
  if(viewMode==='punteria')stat.textContent='Prova '+(game.config.aim?2:1)+'/2 · '+game.points+'/'+game.total+' neutralitzats · '+Math.max(0,game.lives)+' vides';
  if(viewMode==='cursa'||viewMode==='conduccio'){
    if(!stat.firstElementChild)stat.innerHTML='<span></span><progress max="100" value="0" aria-label="Distància"></progress>';
    const total=viewMode==='cursa'?42:window.portal24?.finishLine??5900;
    stat.firstElementChild.textContent=(window.portal24?(game.distance/1000).toFixed(1).replace('.',',')+' / 12 km · ':'')+(game.lives??game.health)+' vides · '+Math.min(100,Math.floor(game.distance/total*100))+'%';
    stat.lastElementChild.value=game.distance/total*100;
  }
  if(game.team){
    const node=$('party23'),ids=Object.keys(game.team.members);
    if(node.dataset.active!==game.team.active){
      node.dataset.active=game.team.active;
      node.innerHTML=ids.map(id=>btn(actors[id],'select-'+id,`aria-pressed="${id===game.team.active}"`)).join('');
    }
    const p=game.near();
    $('interact23').disabled=!p;
    $('interact23').textContent=p?.label??p?.name??'Interactua';
    const attack=$('attack23');
    if(attack)attack.hidden=game.team.active!=='patri';
  }
}
function renderGame(){
  if(game instanceof Street)painter.top(game);
  if(viewMode==='sales')painter.platform(game);
  if(viewMode==='punteria')painter.targets(game);
  if(viewMode==='cursa')painter.rush(game);
  if(viewMode==='conduccio')painter.drive(game);
}

function pause(message){
  if(!game)return;
  clear();paused=true;failed=Boolean(message);
  const panel=$('modal23');panel.hidden=false;
  panel.innerHTML=`<article class="panel padded" role="dialog" aria-modal="true" aria-labelledby="paused23">
    <h1 id="paused23">${message?'Torna-ho a provar':'Partida en pausa'}</h1>
    <p>${message??instructions[viewMode]}</p><div class="actions">
    ${message?'':btn('Continua','resume',primary)}
    ${btn(viewMode==='conduccio'?'Torna al punt de control':'Reinicia la prova','retry')}
    ${restartButton}${btn('So','sound','id="pause-sound23"')}${btn('Pantalla completa','fullscreen','id="fullscreen23" aria-controls="full-help23"')}
    <a class="button" href="${calendar}">Torna al calendari</a></div>
    ${viewMode==='ciutat'?'<details><summary>Quadern de pistes</summary>'+
      (chapter.flags.filter(id=>findings[id]).map(id=>'<p>'+findings[id]+'</p>').join('')||'<p>Encara no tens pistes.</p>')+'</details>':''}
    <p id="full-help23" role="status" hidden></p><details><summary>Controls de teclat</summary><p>Fletxes o WASD, espai per saltar, Majúscules per córrer, E per interactuar, Q per canviar de personatge i X per atacar.</p></details></article>`;
  view.querySelector('.controls23').inert=true;
  view.querySelector('.gamebar23').inert=true;
  panel.querySelector('button').focus({preventScroll:true});syncSound();syncFullscreen();
}
function resume(){
  if(failed)return;
  paused=false;$('modal23').hidden=true;
  view.querySelector('.controls23').inert=false;view.querySelector('.gamebar23').inert=false;
  $('canvas23').focus({preventScroll:true});
}
function fullscreenAvailable(){return document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen;}
const nativeFull=()=>document.fullscreenElement||document.webkitFullscreenElement;
const standaloneFull=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
function syncFullscreen(){
  const button=$('fullscreen23');
  if(button)button.textContent=nativeFull()?'Surt de pantalla completa':standaloneFull()?'Pantalla completa activa':'Pantalla completa';
  if(nativeFull()&&$('full-help23'))$('full-help23').hidden=true;
}
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,syncFullscreen);
function fullscreenHelp(text){
  const help=$('full-help23');
  if(help){help.textContent=text;help.hidden=false;}
}
async function fullscreen(toggle=false){
  if(rotationBlocked())return;
  fullTried=true;
  const fallback='Per jugar sense les barres del navegador, obre aquest enllaç amb Safari. Toca Comparteix → Afegeix a la pantalla d’inici, activa «Obre com a app web» si apareix i obre la icona nova.';
  try{
    if(nativeFull()){
      if(toggle)await (document.exitFullscreen||document.webkitExitFullscreen)?.call(document);
    }else if(standaloneFull()){
      if(toggle)fullscreenHelp('El joc ja està obert sense les barres del navegador.');
    }else if(fullscreenAvailable()){
      await fullscreenAvailable().call(document.documentElement);
    }else if(toggle)fullscreenHelp(fallback);
  }catch{if(toggle)fullscreenHelp(fallback);}
  syncFullscreen();
}
function press(id){
  if(!continuous.has(id)||viewMode==='cursa')edges.add(id);
}
function wire(){
  controls=new AbortController();
  const {signal}=controls;
  for(const b of view.querySelectorAll('[data-input]')){
    const name=b.dataset.input;
    b.addEventListener('pointerdown',e=>{
      if(paused||rotationBlocked()||b.disabled||e.button!==0)return;
      e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,name);b.classList.add('held');
      press(name);unlock();
    },{signal});
    for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>{
      pointers.delete(e.pointerId);
      if(![...pointers.values()].includes(name))b.classList.remove('held');
    },{signal});
    b.addEventListener('click',e=>{if(e.detail===0&&!paused&&!rotationBlocked())press(name);},{signal});
  }
  view.querySelector('.arena23').addEventListener('pointerup',e=>{
    if(!paused&&e.pointerType==='touch'&&!fullTried&&e.target.closest('[data-input],canvas,[data-action^="select-"]'))fullscreen();
  },{signal});
  const canvas=$('canvas23');
  const getAim=e=>{
    const rect=canvas.getBoundingClientRect();
    return {x:(e.clientX-rect.x)*900/rect.width,y:(e.clientY-rect.y)*500/rect.height};
  };
  canvas.addEventListener('pointerdown',e=>{
    if(paused||rotationBlocked()||viewMode!=='punteria'||e.button!==0)return;
    const aim=getAim(e);
    unlock();
    if(game.config.aim){
      game.cursor=aim;
      canvas.setPointerCapture(e.pointerId);
    }else{
      game.cursor=null;
      notes(game.hit(aim.x,aim.y));
    }
  },{signal});
  canvas.addEventListener('pointermove',e=>{
    if(!paused&&!rotationBlocked()&&viewMode==='punteria'&&game.config.aim&&canvas.hasPointerCapture(e.pointerId))game.cursor=getAim(e);
  },{signal});
}
function select(id){
  if(!game?.team||paused)return;
  if(game instanceof FactoryRun)game.select(id);
  else game.team.select(id);
  updateHUD();
}
function restartChapter(){
  if(!restartButton||!confirm('Vols tornar a començar el capítol? Es reiniciarà la partida de prova.'))return;
  chapter=fresh();cityEntry=null;save();cover();
}
header.addEventListener('click',e=>{
  if(e.target.closest('[data-action="restart-chapter"]'))restartChapter();
});
view.addEventListener('click',e=>{
  const id=e.target.closest('[data-action]')?.dataset.action;
  if(!id)return;
  unlock();
  if(id.startsWith('select-'))select(id.slice(7));
  if(id==='restart-chapter')restartChapter();
  if(id==='start')startStory('intro');
  if(id==='continue')nextLine();
  if(id==='replay-final'){replayLine=0;story();}
  if(id==='factory')enter('sales');
  if(id==='pause')pause();
  if(id==='resume')resume();
  if(id==='retry')render();
  if(id==='sound')toggleSound();
  if(id==='fullscreen')fullscreen(true);
});
$('sound23').addEventListener('click',toggleSound);
window.addEventListener('keydown',e=>{
  if(!game||rotationBlocked()||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='Escape'){e.preventDefault();if(paused)resume();else pause();return;}
  if(paused||e.key===' '&&e.target.closest('button,a'))return;
  let key=keys[e.key.length===1?e.key.toLowerCase():e.key];
  if(game instanceof FactoryRun&&key==='up')key='jump';
  if(!key)return;
  e.preventDefault();unlock();held.add(key);if(!e.repeat)press(key);
});
window.addEventListener('keyup',e=>held.delete(keys[e.key.length===1?e.key.toLowerCase():e.key]));
window.addEventListener('blur',clear);
document.addEventListener('visibilitychange',()=>{if(!window.portal24&&document.hidden&&game&&!paused)pause();});
function tick(t){
  const dt=Math.min(.045,(t-(last||t))/1000);last=t;
  if(game&&!paused&&!rotationBlocked()){
    const current=game;
    const active=new Set([...held,...pointers.values()]);
    const input=Object.fromEntries([...continuous].map(key=>[key,active.has(key)]));
    if(edges.delete('swap')&&game.team){
      const ids=Object.keys(game.team.members);
      select(ids[(ids.indexOf(game.team.active)+1)%ids.length]);
    }
    if(game instanceof Street){
      if(edges.delete('interact'))interact();
      if(game===current&&game.update(dt,input)){notes('bad');pause('Un guardià us ha detectat. Podeu repetir aquest escenari.');}
    }else if(game instanceof FactoryRun){
      carry+=dt;
      while(carry>=1/120&&game===current){
        carry-=1/120;game.step(1/120,{...input,jump:edges.delete('jump'),attack:edges.delete('attack'),interact:edges.delete('interact')});
      }
    }else{
      if(viewMode==='cursa')game.change(Number(edges.delete('right'))-Number(edges.delete('left')));
      if(viewMode==='punteria'){
        const dx=Number(input.right)-Number(input.left),dy=Number(input.down)-Number(input.up);
        const shoot=edges.delete('attack'), interact=edges.delete('interact'), jump=edges.delete('jump');
        const fire=shoot||interact||jump;
        if(dx||dy||fire){
          game.cursor??={x:450,y:260};
          game.cursor.x=Math.min(865,Math.max(35,game.cursor.x+dx*dt*365));
          game.cursor.y=Math.min(450,Math.max(82,game.cursor.y+dy*dt*365));
          if(fire)notes(game.hit(game.cursor.x,game.cursor.y));
        }
      }
      const result=game.update(dt,input);
      if(game.flash==='attack'){game.flash=null;notice('T’han tocat amb un pols d’energia.',950);notes('bad');}
      if(window.portal24&&(result==='pass'||result==='fail'))return window.portal24.end(result==='pass');
      if(result==='pass')advance();
      if(result==='fail')pause(viewMode==='conduccio'?'El vehicle necessita una reparació.':'La prova s’ha acabat. Torna-ho a intentar.');
      if(result==='checkpoint'){chapter.drive=game.checkpoint;save();notice('Punt de control. Vehicle reparat.');notes('hit');}
    }
    if(game&&t-lastHUD>=83){updateHUD();lastHUD=t;}
  }
  if(game&&!rotationBlocked())renderGame();
  requestAnimationFrame(tick);
}
syncSound();
if(!opened){
  $('sound23').hidden=true;
  view.innerHTML='<article class="panel padded"><h1>Realitat 23</h1><p>El portal s’obre el 23 de desembre de 2026 a les 00.00 h, hora de Barcelona.</p></article>';
}else{
  const index=Math.max(0,Math.min(2,(parseInt(params.get('nivell'),10)||1)-1));
  if(window.portal24)enter('conduccio',0);
  else if(shortcut==='final'||shortcut==='caixa')startStory(shortcut);
  else if(shortcut)enter(shortcut,index);
  else render();
  requestAnimationFrame(tick);
}
