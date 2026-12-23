import {compile,initial,slide} from './motor.mjs?v=3';
const $=id=>document.getElementById(id);
const query=new URLSearchParams(window.portal24?'?test=1':location.search);
const test=query.get('test')==='1';
const prefix=test?'test-':'';
const saveKey=prefix+'dia13-nivells';
const rewardKey=test?'opened-13-test':'opened-13';
const gear=['Gorro','Guants','Bufanda','Mitjons'];
const directions={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};
const terrain={'#':'roca','T':'arbre','S':'neu','~':'fragil','^':'fletxa','v':'fletxa','<':'fletxa','>':'fletxa'};
const angles={'^':0,'>':90,v:180,'<':270};
const blockNames=['Barcelona nevada','Domini del gel','Ninots de neu','Portals congelats','Claus i portes',
  'Interruptors','Obstacles mòbils','Combinacions avançades','Experta del gel','Gran repte polar'];
let nextIndex=0, features=[];
let levels, level, state, cells, actor, face='down', busy=false, won=false, pointer, sequence=0, audio;
let completed=new Set(read(saveKey,[]));
let sound=read(prefix+'dia13-so',true);

function read(key,fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function write(key,value) {
  try { localStorage.setItem(key,JSON.stringify(value)); } catch { /* Continue in this session. */ }
}
function beep(kind) {
  if(!sound)return;
  try {
    audio ??= new (window.AudioContext||window.webkitAudioContext)();
    audio.resume().catch(()=>{});
    const freq={slide:[190,245],gear:[523,659,784],break:[230,115,67],win:[392,523,659,784]}[kind];
    freq.forEach((f,i)=>{
      const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.07;
      o.type=kind==='break'?'triangle':'sine';
      o.frequency.value=f;
      gain.gain.setValueAtTime(.055,t);
      gain.gain.exponentialRampToValueAtTime(.001,t+.16);
      o.connect(gain);gain.connect(audio.destination);o.start(t);o.stop(t+.18);
    });
  } catch { /* Sound is optional. */ }
}
function screen(id) {
  if(id!=='game'&&$('legend').open)$('legend').close();
  for(const name of ['intro','selector','game','ending','milestone'])$(name).hidden=name!==id;
  document.body.classList.toggle('playing',id==='game');
  window.scrollTo(0,0);
}
function unlocked(i) { return test || i===0 || completed.has(levels[i-1].id) || completed.has(levels[i].id); }
function reward() { return read(rewardKey,0)===1 || levels.slice(0,10).every(l=>completed.has(l.id)); }
function menu() {
  sequence++;
  const first=levels.findIndex((l,i)=>unlocked(i)&&!completed.has(l.id));
  nextIndex=first<0?0:first;
  $('levels').replaceChildren();
  for(let offset=0;offset<levels.length;offset+=10){
    const block=document.createElement('details');
    block.open=nextIndex>=offset&&nextIndex<offset+10;
    const summary=document.createElement('summary');
    const group=levels.slice(offset,offset+10);
    const title=document.createElement('span');
    title.textContent=blockNames[offset/10]??'Nous laberints';
    const count=document.createElement('small');
    count.textContent='Nivells '+group[0].id+'–'+group.at(-1).id+' · '+group.filter(l=>completed.has(l.id)).length+'/'+group.length;
    summary.append(title,count);
    const buttons=document.createElement('div');buttons.className='level-grid';
    for(const [j,l] of group.entries()){
      const i=offset+j,button=document.createElement('button');
      button.textContent=l.id;button.disabled=!unlocked(i);
      if(completed.has(l.id))button.classList.add('done');
      if(i===nextIndex&&first>=0)button.classList.add('current');
      button.setAttribute('aria-label','Nivell '+l.id+' · '+l.name+(completed.has(l.id)?' · superat':button.disabled?' · bloquejat':''));
      button.addEventListener('click',()=>start(i));buttons.append(button);
    }
    block.append(summary,buttons);$('levels').append(block);
  }
  $('continue').textContent=first<0?'Torna a jugar':'Continuar · nivell '+levels[nextIndex].id;
  $('progress').textContent=levels.filter(l=>completed.has(l.id)).length+'/'+levels.length+' nivells superats';
  $('saved').hidden=!(reward()||test);
  screen('selector');
}
function sprite(at,direction) {
  face=direction;
  actor.style.setProperty('--x',at%level.width);
  actor.style.setProperty('--y',Math.floor(at/level.width));
  let outfit=levels.filter(l=>l.id<level.id).reduce((n,l)=>n+l.gearAt.size,0);
  for(const bit of level.gearAt.values())if(state.collected&bit)outfit++;
  actor.src='dia13/patri-'+direction+'-'+Math.min(4,outfit)+'.webp';
}
function inventory() {
  if(window.portal24){$("inventory").textContent="Cristalls · "+Number(Boolean(state.collected&1)+Boolean(state.collected&2))+" / 2";return;}
  const count=levels.filter(l=>l.id<level.id).reduce((n,l)=>n+l.gearAt.size,0);
  $('inventory').replaceChildren(...gear.map((name,i)=>{
    const found=i<count||level.gearAt.get(i)&&Boolean(state.collected&level.gearAt.get(i));
    const badge=document.createElement('span');
    badge.className=found?'found':'';
    const img=new Image();
    img.src='dia13/roba-'+i+'.webp?v=2';img.alt='';
    badge.append(img,name);
    badge.setAttribute('aria-label',name+(found?' aconseguit':' pendent'));
    return badge;
  }));
}
function addFeature(at,asset,label){
  const img=new Image();
  img.className='feature';img.src='dia13/'+asset+'.webp';img.alt=label;
  cells[at].append(img);
  return img;
}
function setupFeatures(){
  features=[];
  for(const at of level.portals.keys()){
    const color=level.portalColors.get(at);
    addFeature(at,'portal-'+color,'Portal '+(color?'violeta':'blau'));
  }
  for(const [at,bit] of level.keys){
    const color=Math.log2(bit);
    features.push({img:addFeature(at,'clau-'+color,'Clau '+(color?'violeta':'blava')),update:img=>img.hidden=Boolean(state.keys&bit)});
  }
  for(const [map,mask] of [[level.doors,'keys'],[level.gates,'switches']]){
    for(const [at,bit] of map){
      const color=mask==='keys'?Math.log2(bit):2;
      features.push({img:addFeature(at,'porta-'+color,'Porta'),update:img=>{
        const open=Boolean(state[mask]&bit);
        const src='dia13/'+(open?'porta-oberta':'porta-'+color)+'.webp';
        if(img.getAttribute('src')!==src)img.src=src;
        img.alt=open?'Porta oberta':'Porta tancada';
      }});
    }
  }
  for(const [at,bit] of level.switches){
    features.push({img:addFeature(at,'interruptor-off','Interruptor'),update:img=>{
      const active=Boolean(state.switches&bit);
      const src='dia13/interruptor-'+(active?'on':'off')+'.webp';
      if(img.getAttribute('src')!==src)img.src=src;
      img.alt=active?'Interruptor activat':'Interruptor desactivat';
    }});
  }
  for(const [i,at] of state.snowmen.entries()){
    features.push({img:addFeature(at,'ninot','Ninot de neu desplaçable'),update:img=>place(img,state.snowmen[i])});
  }
  for(const [i,track] of level.movers.entries()){
    for(const at of track)cells[at].classList.add('track');
    features.push({img:addFeature(track[0],'bloc','Bloc de gel mòbil'),update:img=>place(img,track[state.movers[i]])});
  }
}
function place(img,at){if(img.parentNode!==cells[at])cells[at].append(img);}
function refreshFeatures(){for(const {img,update} of features)update(img);}
function start(i) {
  if(!levels[i]||!unlocked(i))return;
  sequence++;level=levels[i];state=initial(level);won=busy=false;
  $('level').textContent='Nivell '+level.id;
  $('level').title=level.name;
  $('notice').textContent=level.note;
  $('next').hidden=true;
  boardTheme();
  const board=$('board');
  board.style.setProperty('--cols',level.width);
  board.style.setProperty('--rows',level.height);
  $('game').style.backgroundImage='url("dia13/fons-'+level.scene+'.webp")';
  cells=Array.from(level.tiles,(tile,at)=>{
    const cell=document.createElement('div');
    cell.className='cell '+(terrain[tile]??'');
    if(tile in angles)cell.style.setProperty('--angle',angles[tile]+'deg');
    if(at===level.start||at===level.exit) {
      cell.classList.add(at===level.start?'entrada':'sortida');
      cell.setAttribute('aria-label',at===level.start?'Entrada':'Sortida');
    }
    const item=level.itemAt.get(at);
    if(item){const img=new Image();img.className='objective';img.src=item.gear===undefined?'dia13/cristall.webp':'dia13/roba-'+item.gear+'.webp?v=2';img.alt=gear[item.gear]??'Cristall polar';cell.append(img);}
    return cell;
  });
  actor=new Image();actor.className='patri';actor.alt='Patri';
  board.replaceChildren(...cells,actor);
  setupFeatures();refreshFeatures();
  sprite(level.start,'down');
  inventory();screen('game');
}
function boardTheme(){
  $('board').classList.toggle('polar',level.id>10);
}
function ending(){
  sequence++;
  screen('ending');
  confetti('snow');
}
function confetti(id){
  $(id).replaceChildren(...Array.from({length:28},(_,i)=>{
    const dot=document.createElement('i');
    dot.style.left=(i*37%100)+'%';
    dot.style.animationDelay=(i%9*.23)+'s';
    return dot;
  }));
}
function milestone(){
  const final=level.id===100;
  $('milestone-art').src='dia13/'+(final?'reina':'celebracio-'+(level.id/10-2))+'.webp';
  $('milestone-title').textContent=final?'Ets la reina del gel!':'Bloc '+level.id/10+' superat!';
  $('milestone-text').textContent=final?'100 nivells superats. Ni el fred, ni la neu, ni els laberints poden amb tu!':'Has completat el nivell '+level.id+'.';
  $('milestone-continue').hidden=final||levels.indexOf(level)===levels.length-1;
  screen('milestone');
  confetti('milestone-snow');
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function move(dir) {
  if(busy||won||$('game').hidden||$('legend').open)return;
  const result=slide(level,state,dir);
  if(!result.path.length)return;
  const token=sequence;
  busy=true;beep('slide');
  for(const step of result.path){
    const was=state.collected;
    state=step;
    actor.classList.toggle('teleport',step.teleport);
    sprite(step.at,step.direction);
    refreshFeatures();
    await wait(matchMedia('(prefers-reduced-motion: reduce)').matches?12:62);
    if(token!==sequence)return;
    if(level.fragile.has(step.at))cells[step.at].classList.add(step.broken?'broken':'cracked');
    if(step.collected!==was){
      cells[step.at].querySelector('.objective')?.remove();
      inventory();beep('gear');
      actor.classList.add('celebrate');
      $('notice').textContent='Has recuperat '+(gear[level.itemAt.get(step.at)?.gear]?.toLowerCase()??'un cristall polar')+'!';
      setTimeout(()=>{if(token===sequence)actor.classList.remove('celebrate');},440);
    }
    if(step.broken){
      beep('break');actor.classList.add('fall');
      $('notice').textContent='Xof! El gel s’ha trencat.';
      await wait(660);
      if(token===sequence)start(levels.indexOf(level));
      return;
    }
  }
  state=result.state;refreshFeatures();busy=false;
  if(!result.won){
    if(state.at===level.exit)$('notice').textContent='Encara et queden objectes per recollir.';
    return;
  }
  if(window.portal24)return window.portal24.end(true);
  won=true;completed.add(level.id);write(saveKey,[...completed]);
  if(reward())write(rewardKey,1);
  beep('win');
  $('notice').textContent='Nivell superat!';
  const showGift=level.id===10&&reward();
  $('next').textContent=showGift?'Veure el premi':levels.indexOf(level)+1<levels.length?'Següent nivell':'Torna als nivells';
  $('next').hidden=false;
  if(showGift)ending();
  else if(level.id>10&&level.id%10===0)milestone();
}
$('board').addEventListener('pointerdown',e=>{
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
  $('board').setPointerCapture(e.pointerId);
});
$('board').addEventListener('pointercancel',()=>pointer=null);
$('board').addEventListener('pointerup',e=>{
  if(!pointer||e.pointerId!==pointer.id)return;
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer=null;
  if(Math.max(Math.abs(dx),Math.abs(dy))<14)return;
  move(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));
});
document.addEventListener('keydown',e=>{
  if(e.repeat||$('game').hidden||$('legend').open||!(e.key in directions))return;
  e.preventDefault();move(directions[e.key]);
});
$('legend-button').onclick=()=>$('legend').showModal();
$('start').onclick=menu;
$('continue').onclick=()=>start(nextIndex);
$('reward-continue').onclick=()=>start(10);
$('milestone-continue').onclick=()=>start(levels.indexOf(level)+1);
$('reset').onclick=()=>start(levels.indexOf(level));
$('return').onclick=$('replay').onclick=menu;
$('saved').onclick=ending;
$('next').onclick=()=>{
  const i=levels.indexOf(level);
  if(level.id===10&&reward())ending();
  else if(i+1<levels.length)start(i+1);
  else menu();
};
$('sound').onclick=()=>{
  sound=!sound;write(prefix+'dia13-so',sound);
  $('sound').setAttribute('aria-pressed',String(sound));
};
async function init(){
  if(test)$('back').href=$('reward-back').href='index.html?test=1';
  if(!test&&Date.now()<Date.parse('2026-12-12T00:00:00+01:00'))return;
  try{
    const response=await fetch('dia13/nivells.json?v=3');
    if(!response.ok)throw Error('nivells');
    levels=(window.portal24?[window.portal24.ice]:await response.json()).map(l=>({...compile(l),itemAt:new Map(l.items.map(x=>[x.at,x])),gearAt:new Map(l.items.flatMap((x,i)=>x.gear===undefined?[]:[[x.gear,1<<i]])),portalColors:new Map((l.portals??[]).flatMap(({a,b,color})=>[[a,color],[b,color]]))}));
    if(read(rewardKey,0)===1){
      for(const {id} of levels.slice(0,10))completed.add(id);
      write(saveKey,[...completed]);
    }
    $('menu').hidden=$('sound').hidden=false;
    $('locked').hidden=true;
    $('sound').setAttribute('aria-pressed',String(sound));
    if(window.portal24)return start(0);
    if(test&&query.get('premi')==='1')ending();
  }catch{$('locked').textContent='No s’han pogut carregar els nivells. Recarrega la pàgina.';}
}
init();
