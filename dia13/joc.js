import {compile,initial,slide} from './motor.mjs';
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const test=query.get('test')==='1';
const prefix=test?'test-':'';
const saveKey=prefix+'dia13-nivells';
const rewardKey=test?'opened-13-test':'opened-13';
const gear=['Gorro','Guants','Bufanda','Mitjons'];
const directions={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};
const terrain={'#':'roca','T':'arbre','S':'neu','~':'fragil','^':'fletxa','v':'fletxa','<':'fletxa','>':'fletxa'};
const angles={'^':0,'>':90,v:180,'<':270};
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
  for(const name of ['intro','game','ending'])$(name).hidden=name!==id;
  document.body.classList.toggle('playing',id==='game');
  window.scrollTo(0,0);
}
function unlocked(i) { return test || i===0 || completed.has(levels[i-1].id) || completed.has(levels[i].id); }
function reward() { return levels.slice(0,10).every(l=>completed.has(l.id)); }
function menu() {
  sequence++;
  $('levels').replaceChildren(...levels.map((l,i)=>{
    const option=new Option(l.id+' · '+l.name+(completed.has(l.id)?' ✓':''),i);
    option.disabled=!unlocked(i);
    return option;
  }));
  const next=levels.findIndex((l,i)=>unlocked(i)&&!completed.has(l.id));
  $('levels').value=String(next<0?0:next);
  $('progress').textContent=levels.filter(l=>completed.has(l.id)).length+'/'+levels.length+' nivells superats';
  $('saved').hidden=!(reward()||test);
  screen('intro');
}
function sprite(at,direction) {
  face=direction;
  actor.style.setProperty('--x',at%level.width);
  actor.style.setProperty('--y',Math.floor(at/level.width));
  let outfit=levels.filter(l=>l.id<level.id).reduce((n,l)=>n+l.items.size,0);
  outfit+=level.items.size&&state.collected?level.items.size:0;
  actor.src='dia13/patri-'+direction+'-'+Math.min(4,outfit)+'.webp';
}
function inventory() {
  const count=levels.filter(l=>l.id<level.id).reduce((n,l)=>n+l.items.size,0);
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
function start(i) {
  if(!unlocked(i))return;
  sequence++;level=levels[i];state=initial(level);won=busy=false;
  $('level').textContent='Nivell '+level.id;
  $('notice').textContent=level.note;
  $('next').hidden=true;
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
    if(item!==undefined){const img=new Image();img.src='dia13/roba-'+item+'.webp?v=2';img.alt=gear[item];cell.append(img);}
    return cell;
  });
  actor=new Image();actor.className='patri';actor.alt='Patri';
  board.replaceChildren(...cells,actor);
  sprite(level.start,'down');
  inventory();screen('game');
}
function ending() {
  sequence++;
  screen('ending');
  $('snow').replaceChildren(...Array.from({length:28},(_,i)=>{
    const dot=document.createElement('i');
    dot.style.left=(i*37%100)+'%';
    dot.style.animationDelay=(i%9*.23)+'s';
    return dot;
  }));
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function move(dir) {
  if(busy||won||$('game').hidden)return;
  const result=slide(level,state,dir);
  if(!result.path.length)return;
  const token=sequence;
  busy=true;beep('slide');
  for(const step of result.path){
    const was=state.collected;
    state=step;
    sprite(step.at,step.direction);
    await wait(matchMedia('(prefers-reduced-motion: reduce)').matches?12:62);
    if(token!==sequence)return;
    if(level.fragile.has(step.at))cells[step.at].classList.add(step.broken?'broken':'cracked');
    if(step.collected!==was){
      cells[step.at].querySelector('img')?.remove();
      inventory();beep('gear');
      actor.classList.add('celebrate');
      $('notice').textContent='Has recuperat '+gear[level.itemAt.get(step.at)].toLowerCase()+'!';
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
  state=result.state;busy=false;
  if(!result.won){
    if(state.at===level.exit)$('notice').textContent='Encara et queda roba per recollir.';
    return;
  }
  won=true;completed.add(level.id);write(saveKey,[...completed]);
  if(reward())write(rewardKey,1);
  beep('win');
  $('notice').textContent='Nivell superat!';
  const showGift=level.id===10&&reward();
  $('next').textContent=showGift?'Veure el premi':levels.indexOf(level)+1<levels.length?'Següent nivell':'Torna als nivells';
  $('next').hidden=false;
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
  if(e.repeat||$('game').hidden||!(e.key in directions))return;
  e.preventDefault();move(directions[e.key]);
});
$('start').onclick=()=>start(Number($('levels').value));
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
  if(test)$('back').href='index.html?test=1';
  if(!test&&Date.now()<Date.parse('2026-12-13T00:00:00+01:00'))return;
  try{
    const response=await fetch('dia13/nivells.json');
    if(!response.ok)throw Error('nivells');
    levels=(await response.json()).map(l=>({...compile(l),itemAt:new Map(l.items.map(x=>[x.at,x.gear])),gearAt:new Map(l.items.map((x,i)=>[x.gear,1<<i]))}));
    $('menu').hidden=$('sound').hidden=false;
    $('locked').hidden=true;
    $('sound').setAttribute('aria-pressed',String(sound));
    menu();
    if(test&&query.get('premi')==='1')ending();
  }catch{$('locked').textContent='No s’han pogut carregar els nivells. Recarrega la pàgina.';}
}
init();
