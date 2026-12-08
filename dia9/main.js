import { hero,item,enemy,landscape,platform,sign,tableau,drawWater } from './art.js';
import { Game } from './engine.js';
import { FLOOR } from './levels.js';
import { pages } from './story.js';
import { Sound } from './sound.js';

const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const test=query.get('test')==='1';
const progressKey=test?'opened-9-test':'opened-9';
const canvas=$('world'),c=canvas.getContext('2d',{alpha:false});
const sound=new Sound();
const scene=document.createElement('canvas');
const pixels=scene.getContext('2d',{alpha:false});
const PIXEL_SIZE=2;
const screens=['home','help','play','modal','victory','reader'];
const arrows=new Map([
  ['ArrowLeft','left'],['KeyA','left'],['ArrowRight','right'],['KeyD','right'],
  ['Space','jump'],['ArrowUp','jump'],['KeyW','jump']
]);
const keyboard=new Set(),pointers=new Map();
const state={screen:'home',game:null,cam:0,jump:false,width:0,height:0,ratio:1,page:0,readerFrom:'home',noticeUntil:0};
const mobilePortrait=matchMedia('(pointer:coarse) and (orientation:portrait)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

function unlocked(){
  try{return localStorage.getItem(progressKey)==='1';}catch{return false;}
}
function unlock(){
  try{localStorage.setItem(progressKey,'1');}catch{ /* Storage can be disabled. */ }
}
function resize(){
  const {clientWidth:w,clientHeight:h}=$('stage');
  state.width=w;state.height=h;
  state.ratio=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(w*state.ratio);
  canvas.height=Math.round(h*state.ratio);
  scene.width=Math.ceil(w/PIXEL_SIZE);
  scene.height=Math.ceil(h/PIXEL_SIZE);
  orientation();
}
function orientation(){
  $('rotate').hidden=!(state.screen==='play'&&mobilePortrait.matches);
  if(!$('rotate').hidden) clearControls();
}
function clearControls(){
  keyboard.clear();pointers.clear();state.jump=false;
  for(const button of document.querySelectorAll('[data-control]'))button.classList.remove('active');
}
function screen(name){
  clearControls();
  state.screen=name;
  for(const s of screens)$(s).hidden=s!==name;
  document.body.classList.toggle('playing',name==='play');
  $('reopen').hidden=!unlocked();
  orientation();
  const focus={
    home:document.querySelector('[data-start="0"]'),help:document.querySelector('#help button'),
    play:$('stage'),modal:$('modal-action'),victory:$('gift'),reader:$('close-reader')
  };
  focus[name]?.focus({preventScroll:true});
}
function notice(text,duration=3.1){
  $('notice').textContent=text;
  $('notice').hidden=false;
  state.noticeUntil=state.game.time+duration;
}
function start(id,lives=3,coins=0){
  state.game=new Game(id,lives,coins,onEvent);
  state.cam=0;state.noticeUntil=0;
  screen('play');
  refreshHud();
  notice(id===0?'Salta per sobre dels enemics i colpeja els regals per sota.':id===1?'El gel rellisca. Pots passar per les plataformes de dalt.':'Espera que la plataforma mòbil s’acosti abans de saltar.',4.5);
}
function modal(label,title,text,action,callback){
  $('modal-label').textContent=label;$('modal-title').textContent=title;
  $('modal-text').textContent=text;$('modal-action').textContent=action;
  $('modal-action').onclick=callback;
  screen('modal');
}
function pause(){
  if(state.screen!=='play')return;
  modal(state.game.level.title,'En pausa','La teva aventura t’espera.','Continuar',()=>screen('play'));
}
function onEvent(name,message){
  const g=state.game;
  sound.play(name);
  if(name==='checkpoint')notice(message,4.2);
  if(name==='splash')notice('A l’aigua! Has perdut un cor.');
  if(name==='coffee')notice('Cafè! Vuit segons de velocitat extra.');
  if(name==='star')notice('Estrella! Set segons de protecció.');
  if(name==='lost')modal(g.level.title,'Tornem-hi, Supermami!','El Hulk ja està preparat per provar-ho de nou.','Repetir el nivell',()=>start(g.level.id,3,g.initialCoins));
  if(name==='finish'){
    if(g.level.id===2){
      unlock();
      $('final-score').textContent=g.coins+' monedes';
      screen('victory');
      sound.play('victory');
    }else{
      modal('Nivell '+(g.level.id+1)+' de 3','Nivell superat!',g.coins+' monedes recollides fins ara.','Següent nivell',()=>start(g.level.id+1,g.lives,g.coins));
    }
  }
}
function refreshHud(){
  const {level,lives,coins,player,time}=state.game;
  $('lives').textContent='♥'.repeat(lives)+'♡'.repeat(3-lives);
  $('lives').setAttribute('aria-label',lives+' vides');
  $('score').textContent='◉ '+coins;
  $('score').setAttribute('aria-label',coins+' monedes');
  const power=[player.coffee>0?'☕':'',player.shield>0?'✦':''].join('');
  $('level').textContent=(level.id+1)+'/3 · '+level.title+(power?' '+power:'');
  if(time>state.noticeUntil)$('notice').hidden=true;
}
function controls(){
  const down=new Set([...Array.from(keyboard,k=>arrows.get(k)),...pointers.values()]);
  const input={left:down.has('left'),right:down.has('right'),jump:down.has('jump'),pressed:state.jump};
  state.jump=false;
  return input;
}
function drawGame(c,g,w,h,t){
  const zoom=h/475,view=w/zoom;
  const p=g.player,l=g.level;
  const cameraGoal=Math.max(0,Math.min(l.width-view,p.x-view*.34));
  if(state.screen==='play')state.cam+=(cameraGoal-state.cam)*.12;
  c.scale(zoom,zoom);
  landscape(c,view,475,state.cam,t,l.id);
  const x0=state.cam-65,x1=state.cam+view+65;
  const visible=x=>x>=x0&&x<=x1;
  c.translate(-state.cam,0);
  for(const pool of l.water)drawWater(c,pool,t,l.id,x0,x1);
  for(const s of l.platforms)platform(c,s,l.id,x0,x1);
  for(const s of l.signs)if(visible(s.x))sign(c,s.x,FLOOR,s.text);
  for(const itemData of l.pickups){
    if(!itemData.used&&visible(itemData.x)){
      item(c,itemData.kind,itemData.x,itemData.y+Math.sin(g.time*4+itemData.x)*3,t);
    }
  }
  for(const gift of l.gifts)if(visible(gift.x))item(c,gift.open?'open':'gift',gift.x,gift.y,t);
  for(const hazard of l.hazards)if(visible(hazard.x))item(c,hazard.kind,hazard.x,hazard.y,t);
  for(const npc of l.checkpoints){
    if(!visible(npc.x))continue;
    sign(c,npc.x,FLOOR-21,npc.used?'Punt guardat':'Superpapi',npc.used);
    hero(c,npc.x,FLOOR,1,'victor',t);
  }
  for(const e of l.enemies)if(!e.dead&&visible(e.x))enemy(c,e.kind,e.x,e.feet??e.y,t,e.dir);
  if(l.id===2&&visible(l.finish)){
    sign(c,l.finish,FLOOR-40,'Benvinguda, mami!',true);
    item(c,'gift',l.finish+56,FLOOR-14,t,1.3);
    hero(c,l.finish+12,FLOOR,1.03,'jan',t);
    hero(c,l.finish+44,FLOOR,1.1,'victor',t,'idle',-1);
  }
  for(const q of g.particles){
    c.globalAlpha=Math.min(1,q.life*3);c.fillStyle=q.color;c.fillRect(q.x,q.y,3,3);
  }
  c.globalAlpha=1;
  const dog=g.dog;
  hero(c,dog.x,dog.y,.84,'hulk',t,p.ground?(Math.abs(dog.x-p.x)>34?'run':'idle'):'jump',dog.dir);
  if(p.shield>0){
    c.strokeStyle='#ffed9b';c.lineWidth=2;
    c.beginPath();c.ellipse(p.x,p.y-32,26+Math.sin(t*7)*2,39,0,0,Math.PI*2);c.stroke();
  }
  if(p.hurt<=0||Math.floor(g.time*13)%2===0){
    const pose=p.hurt>1.24?'hurt':p.ground?Math.abs(p.vx)>115?'run':Math.abs(p.vx)>10?'walk':'idle':p.vy<0?'jump':'fall';
    hero(c,p.x,p.y,.94,'patri',t,pose,p.dir);
  }
}

function showPage(){
  const page=pages[state.page];
  $('page-title').textContent=page.title;$('page-text').textContent=page.text;
  $('page').dataset.cover=String(state.page===0);
  const illustration=$('book-art');
  illustration.style.backgroundImage=page.image?'url('+JSON.stringify(page.image)+')':'';
  illustration.setAttribute('aria-hidden',String(!page.alt));
  if(page.alt){
    illustration.setAttribute('role','img');illustration.setAttribute('aria-label',page.alt);
  }else{
    illustration.removeAttribute('role');illustration.removeAttribute('aria-label');
  }
  $('page-number').textContent=(state.page+1)+' / '+pages.length;
  $('previous').disabled=state.page===0;$('next').disabled=state.page===pages.length-1;
}
function pageDelta(delta){
  state.page=Math.max(0,Math.min(pages.length-1,state.page+delta));showPage();
}
function openReader(){
  state.readerFrom=state.screen;state.page=0;showPage();screen('reader');
}

for(const button of document.querySelectorAll('[data-start]')){
  button.addEventListener('click',()=>start(Number(button.dataset.start)));
}
for(const button of document.querySelectorAll('[data-home]'))button.addEventListener('click',()=>screen('home'));
$('help-button').onclick=()=>screen('help');
$('pause').onclick=pause;
$('gift').onclick=openReader;
$('reopen').onclick=openReader;
$('test-links').hidden=!test;
if(test)document.querySelector('#home a').href='index.html?test=1&day=9';
$('test-gift').onclick=openReader;
$('close-reader').onclick=()=>screen(state.readerFrom);
$('previous').onclick=()=>pageDelta(-1);
$('next').onclick=()=>pageDelta(1);
$('sound').onclick=async()=>{
  const playing=await sound.toggle();
  $('sound').setAttribute('aria-pressed',String(playing));
  $('sound').textContent=playing?'♪ So activat':'♪ So desactivat';
};
let swipe=null;
$('page').addEventListener('pointerdown',e=>{
  if(!e.isPrimary)return;
  swipe={x:e.clientX,y:e.clientY};
  $('page').setPointerCapture(e.pointerId);
});
$('page').addEventListener('pointerup',e=>{
  if(!e.isPrimary||!swipe)return;
  const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5)pageDelta(dx<0?1:-1);
  swipe=null;
});
$('page').addEventListener('pointercancel',()=>{swipe=null;});

for(const button of document.querySelectorAll('[data-control]')){
  button.addEventListener('pointerdown',e=>{
    if(state.screen!=='play'||!$('rotate').hidden)return;
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,button.dataset.control);
    button.classList.add('active');
    if(button.dataset.control==='jump')state.jump=true;
  });
  const release=e=>{
    pointers.delete(e.pointerId);
    if(![...pointers.values()].includes(button.dataset.control))button.classList.remove('active');
  };
  for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,release);
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(state.screen==='reader'){
    if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();pageDelta(e.code==='ArrowRight'?1:-1);}
    if(e.code==='Escape')screen(state.readerFrom);
    return;
  }
  if(state.screen==='modal'&&$('modal-action').textContent==='Continuar'&&!e.repeat&&['Escape','KeyP'].includes(e.code)){
    screen('play');return;
  }
  if(state.screen!=='play'||!$('rotate').hidden)return;
  if(['Escape','KeyP'].includes(e.code)&&!e.repeat){pause();return;}
  if(!arrows.has(e.code))return;
  e.preventDefault();
  if(arrows.get(e.code)==='jump'&&!keyboard.has(e.code))state.jump=true;
  keyboard.add(e.code);
});
window.addEventListener('keyup',e=>keyboard.delete(e.code));
window.addEventListener('blur',clearControls);
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
if(mobilePortrait.addEventListener)mobilePortrait.addEventListener('change',orientation);
else mobilePortrait.addListener(orientation);
resize();
screen('home');

if(test){
  const target=query.get('level');
  if(['1','2','3'].includes(target))start(Number(target)-1);
  if(query.get('reward')==='1')openReader();
}

const tick=1/120;
let previous=performance.now(),accumulator=0,hudAt=0;
function frame(now){
  const dt=Math.min(.05,(now-previous)/1000);
  previous=now;
  const active=state.screen==='play'&&$('rotate').hidden;
  if(active){
    accumulator+=dt;
    while(accumulator>=tick&&state.screen==='play'){
      state.game.step(tick,controls());accumulator-=tick;
    }
    if(now>hudAt){refreshHud();hudAt=now+100;}
  }else accumulator=0;
  sound.tick(active||state.screen==='home');
  pixels.setTransform(scene.width/state.width,0,0,scene.height/state.height,0,0);
  const t=reduced.matches?0:now/1000;
  if(state.game&&['play','modal'].includes(state.screen))drawGame(pixels,state.game,state.width,state.height,reduced.matches?0:state.game.time);
  else tableau(pixels,state.width,state.height,t,state.screen==='victory');
  c.imageSmoothingEnabled=false;
  c.drawImage(scene,0,0,canvas.width,canvas.height);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
