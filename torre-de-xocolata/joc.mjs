import {createTower,move,movingX,place,WIDTH} from './motor.mjs';
import {OPENING,GIFT_CODE,MILESTONE,landscape} from './config.mjs?v=19';

const $=id=>document.getElementById(id);
const query=new URLSearchParams(window.portal24?'?test=1':location.search);
const test=query.get('test')==='1';
const preview=test&&query.get('premi')==='1';
const seedFloor=test?Number(query.get('planta')):0;
const sandbox=preview||seedFloor>0;
const opened=test||Date.now()>=Date.parse(OPENING);
const storage=test?'torre-xocolata-test':'torre-xocolata';
const rewardKey=test?'opened-16-torre-test':'opened-16-torre';
const base='torre-de-xocolata/art/';
const barHeight=19;
const step=20;
const canvas=$('board');
const ctx=canvas.getContext('2d',{alpha:true});
const backgrounds=[...document.querySelectorAll('.scenery')];
const people=['patri','jan','victor','hulk'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const picture=name=>base+name+'.webp';

function read() {
  try {
    const saved=JSON.parse(localStorage.getItem(storage));
    if(saved?.version===1)return saved;
  } catch { /* Start with an empty tower. */ }
  return {version:1,best:0,gift:false,sound:true,run:null};
}
const state=sandbox?{version:1,best:0,gift:preview,sound:true,run:null}:read();
let run=state.run;
let page='home';
let running=false;
let last=0;
let savedAt=0;
let cam=0;
let logicalHeight=600;
let fragments=[];
let particles=[];
let toastUntil=0;
let sceneBand=-1;
let sceneRequest=0;
let backgroundIndex=1;
let wardrobe='';
let audio;
const images=new Map();

function getImage(name) {
  if(!images.has(name)){
    const img=new Image();
    img.src=picture(name);
    images.set(name,img);
  }
  return images.get(name);
}

function save() {
  if(sandbox||!opened)return;
  state.run=run;
  try {
    localStorage.setItem(storage,JSON.stringify(state));
    if(state.gift)localStorage.setItem(rewardKey,'1');
  } catch { /* Continue in the current tab. */ }
}

function sound(kind) {
  if(!state.sound)return;
  try {
    audio??=new AudioContext();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    const notes={start:[262,392],place:[330],perfect:[523,660,784],fail:[255,190],milestone:[392,523,659,784,1047]};
    notes[kind].forEach((frequency,i)=>{
      const osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+i*.08;
      osc.type=kind==='fail'?'triangle':'sine';
      osc.frequency.value=frequency;
      gain.gain.setValueAtTime(.055,start);
      gain.gain.exponentialRampToValueAtTime(.001,start+.18);
      osc.connect(gain);gain.connect(audio.destination);
      osc.start(start);osc.stop(start+.19);
    });
  } catch { /* Silent devices still show the feedback. */ }
}

function setSound() {
  $('sound').textContent=state.sound?'So activat':'So silenciat';
  $('sound').setAttribute('aria-pressed',String(state.sound));
}

function show(next) {
  page=next;
  for(const name of ['home','play','gift','locked'])$(name).hidden=name!==next;
  if(next==='home'){
    $('home-best').textContent=state.best?'Rècord personal: '+state.best+' plantes':'';
    $('start').querySelector('span').textContent=run&&!run.failed?'Continua la torre':'Jugar';
    $('play-art').hidden=!$('play-art').naturalWidth||Boolean(run&&!run.failed);
  }
  $('home-gift').hidden=!state.gift;
  $('play-gift').hidden=!state.gift;
  if(next!=='play')running=false;
}

function hud() {
  $('floor').textContent=run.floor;
  $('best').textContent=state.best;
  $('streak').textContent=run.streak;
  $('next').textContent=window.portal24?100:(Math.floor(run.floor/MILESTONE)+1)*MILESTONE;
  $('play-gift').hidden=!state.gift;
}

function setLandscape() {
  const {band,name,art,wardrobe:clothes}=landscape(run.floor);
  if(band===sceneBand)return;
  sceneBand=band;
  const token=++sceneRequest;
  $('scene-name').textContent=name;
  if(clothes!==wardrobe){
    people.forEach(person=>{$(person).src=picture(clothes+'-'+person);});
    wardrobe=clothes;
  }
  const image=getImage(art);
  image.decode().then(()=>{
    if(token!==sceneRequest)return;
    const next=1-backgroundIndex;
    backgrounds[next].style.backgroundImage='url("'+image.src+'")';
    backgrounds[next].style.filter=band>=12?'hue-rotate('+((band-11)*31%360)+'deg)':'';
    backgrounds[next].classList.add('visible');
    backgrounds[backgroundIndex].classList.remove('visible');
    backgroundIndex=next;
  }).catch(()=>{});
}

function size() {
  if(page!=='play')return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  logicalHeight=h*WIDTH/w;
  const ratio=Math.min(devicePixelRatio||1,2);
  const dw=Math.round(w*ratio),dh=Math.round(h*ratio);
  if(canvas.width!==dw||canvas.height!==dh){canvas.width=dw;canvas.height=dh;}
}

const cameraTarget=()=>Math.max(0,run.floor*step-logicalHeight*.43);
const screenY=floor=>logicalHeight*.87-floor*step+cam;

function enterPlay(starting=false) {
  if(!run||run.failed){
    run=createTower();
    starting=true;
  }
  show('play');
  size();
  if(starting) {
    fragments=[];particles=[];
    $('toast').hidden=true;
    cam=cameraTarget();
  }
  $('overlay').hidden=true;
  $('drop').disabled=false;
  $('pause').disabled=false;
  running=true;
  last=performance.now();
  setLandscape();
  hud();
  save();
}

function pause(failed=false) {
  running=false;
  $('overlay-title').textContent=failed?'La torre s’ha aturat':'Partida en pausa';
  $('overlay-text').textContent=failed?
    'Has construït '+run.floor+(run.floor===1?' planta.':' plantes.')+' Rècord: '+state.best+'.':
    'Continua des de la planta '+run.floor+'.';
  $('resume').hidden=failed;
  $('drop').disabled=true;
  $('pause').disabled=true;
  $('overlay').hidden=false;
  save();
}

function toast(text,ms) {
  $('toast').textContent=text;
  $('toast').hidden=false;
  toastUntil=performance.now()+ms;
}

function celebration(block,milestone) {
  const count=reduced?0:milestone?36:14;
  for(let i=0;i<count;i++){
    particles.push({x:block.x+block.width/2,y:block.floor*step,vx:(Math.random()-.5)*140,
      vy:40+Math.random()*65,life:.45+Math.random()*.55,color:['#ffce67','#e77768','#f8f2d5','#74be98'][i%4]});
  }
}

function drop() {
  if(page!=='play'||!running)return;
  const result=place(run);
  if(!result)return;
  if(result.cut?.width>0){
    fragments.push({...result.cut,y:result.cut.floor*step,
      vx:result.cut.x<run.blocks.at(-1).x?-38:38,vy:10,angle:0,life:1.55});
    const dog=$('hulk');
    dog.classList.remove('catch');
    requestAnimationFrame(()=>dog.classList.add('catch'));
  }
  if(window.portal24&&(result.failed||run.floor>=100))return window.portal24.end(!result.failed);
  if(result.failed){sound('fail');pause(true);return;}
  state.best=Math.max(state.best,run.floor);
  const milestone=run.floor%MILESTONE===0;
  if(milestone){
    const scene=landscape(run.floor);
    setLandscape();
    celebration(run.blocks.at(-1),true);
    toast(run.floor+' plantes · '+scene.name,2600);
    sound('milestone');
  } else if(result.perfect){
    celebration(run.blocks.at(-1),false);
    toast(result.restored?'Amplada recuperada!':'Perfecta!',900);
    sound('perfect');
  } else sound('place');
  if(result.perfect&&typeof navigator.vibrate==='function')navigator.vibrate(24);
  hud();
  if(!window.portal24&&run.floor===MILESTONE&&!state.gift){
    state.gift=true;
    save();
    show('gift');
  } else save();
}

function drawBar(block,y) {
  const img=getImage('rajola-'+block.texture);
  if(img.complete&&img.naturalWidth){
    ctx.drawImage(img,block.x,y,block.width,barHeight);
  } else {
    ctx.fillStyle=['#a66339','#5a2920','#eed29f','#bb8050'][block.texture];
    ctx.fillRect(block.x,y,block.width,barHeight);
    ctx.strokeStyle='#ffdcad';ctx.strokeRect(block.x+.5,y+.5,Math.max(0,block.width-1),barHeight-1);
  }
}

function paint(dt,now) {
  if(page!=='play'||!run)return;
  size();
  ctx.setTransform(canvas.width/WIDTH,0,0,canvas.height/logicalHeight,0,0);
  ctx.clearRect(0,0,WIDTH,logicalHeight);
  if(running||run.failed)cam+=(cameraTarget()-cam)*Math.min(1,dt*9);
  for(const block of run.blocks){
    const y=screenY(block.floor);
    if(y>=-barHeight&&y<logicalHeight)drawBar(block,y);
  }
  if(!run.failed){
    const y=screenY(run.floor+1)-9;
    drawBar({...run.moving,x:movingX(run)},y);
  }
  if(running||run.failed){
    for(const f of fragments){
      f.vy+=315*dt; f.y-=f.vy*dt; f.x+=f.vx*dt; f.angle+=dt*2; f.life-=dt;
    }
    fragments=fragments.filter(f=>f.life>0);
    for(const p of particles){p.y+=p.vy*dt;p.x+=p.vx*dt;p.vy-=150*dt;p.life-=dt;}
    particles=particles.filter(p=>p.life>0);
  }
  for(const f of fragments){
    ctx.save();
    ctx.globalAlpha=Math.min(1,f.life*2);
    ctx.translate(f.x+f.width/2,logicalHeight*.87-f.y+cam+barHeight/2);
    ctx.rotate(f.angle);
    drawBar({...f,x:-f.width/2},-barHeight/2);
    ctx.restore();
  }
  for(const p of particles){
    ctx.fillStyle=p.color;
    ctx.globalAlpha=Math.min(1,p.life*3);
    ctx.fillRect(p.x,logicalHeight*.87-p.y+cam,3.8,3.8);
  }
  ctx.globalAlpha=1;
  if(now>=toastUntil)$('toast').hidden=true;
}

function frame(now) {
  const dt=Math.max(0,Math.min(.045,(now-last)/1000));
  last=now;
  if(running){
    move(run,dt);
    if(now-savedAt>=900){save();savedAt=now;}
  }
  paint(dt,now);
  requestAnimationFrame(frame);
}

function optionalArtwork(file,img) {
  const attempt=new Image();
  attempt.src=file;
  attempt.decode().then(()=>{
    $(img).src=file;
    $(img).hidden=img==='play-art'&&Boolean(run&&!run.failed);
  }).catch(()=>{});
}

$('sound').addEventListener('click',()=>{state.sound=!state.sound;setSound();save();if(state.sound)sound('start');});
$('start').addEventListener('click',()=>{sound('start');enterPlay(!run||run.failed||page==='home');});
$('drop').addEventListener('click',drop);
canvas.addEventListener('pointerdown',event=>{if(event.isPrimary&&event.button===0){event.preventDefault();drop();}});
canvas.addEventListener('keydown',event=>{if(!event.repeat&&[' ','Enter'].includes(event.key)){event.preventDefault();drop();}});
$('pause').addEventListener('click',()=>{if(running)pause();});
$('resume').addEventListener('click',()=>enterPlay());
$('restart').addEventListener('click',()=>{run=createTower();sound('start');enterPlay(true);});
$('exit').addEventListener('click',()=>{save();show('home');});
$('home-gift').addEventListener('click',()=>show('gift'));
$('play-gift').addEventListener('click',()=>{save();show('gift');});
$('gift-continue').addEventListener('click',()=>enterPlay(!run||run.failed));
$('gift-exit').addEventListener('click',()=>show('home'));
document.addEventListener('visibilitychange',()=>{if(!window.portal24&&document.hidden&&running)pause();});
window.addEventListener('pagehide',save);
window.addEventListener('resize',size);

if(test)$('back').href='index.html?test=1';
$('code').textContent=GIFT_CODE;
setSound();
if(window.portal24)enterPlay(true);
else if(!opened){
  $('sound').hidden=true;show('locked');
} else if(preview)show('gift');
else if(seedFloor>0){
  run=createTower();
  while(run.floor<Math.min(999,Math.floor(seedFloor))){
    const top=run.blocks.at(-1);
    const left=-run.moving.width*.35;
    const right=WIDTH-run.moving.width*.65;
    run.moving.phase=(top.x-left)/(right-left);
    place(run);
  }
  state.best=run.floor;
  enterPlay(true);
} else {
  show('home');
  optionalArtwork('portada19.webp','cover');
  optionalArtwork('jugar19.webp','play-art');
}
requestAnimationFrame(frame);
