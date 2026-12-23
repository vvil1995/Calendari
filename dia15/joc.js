import {advance,aim,center,cleared,exchange,flowers,height,launcher,radius,rowStep,shoot,start,trace,width} from './motor.mjs?v=2';
const $=id=>document.getElementById(id);
const query=new URLSearchParams(window.portal24?'?test=1':location.search);
const test=query.get('test')==='1';
const saveKey=test?'flower15-test':'flower15';
const rewardKey=test?'opened-15-test':'opened-15';
const scenes=['home','selector','game','result','gift'];
const specials={w:'multicolor',b:'abella',h:'papallona',c:'cactus',t:'branques'};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const ctx=$('board').getContext('2d');
const sprites=new Map();
let levels,state,level,audio,pointer,frame,busy=false,angle=0;
let saved=read(saveKey,{wins:[],active:null,sound:true});
let wins=new Set(saved.wins);

function read(key,fallback){
  try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}
}
function persist(){
  saved.wins=[...wins];
  try{
    localStorage.setItem(saveKey,JSON.stringify(saved));
    if(wins.has(10))localStorage.setItem(rewardKey,'1');
  }catch{ /* The current session still works. */ }
}
function checkpoint(){
  saved.active={id:level.id,shots:state.shots,rng:state.rng,current:state.current,next:state.next,
    turn:state.turn,depth:state.depth,phase:state.grid.phase??0,grid:[...state.grid]};
  persist();
}
function screen(id){
  cancelAnimationFrame(frame);pointer=null;busy=false;
  for(const name of scenes)$(name).hidden=name!==id;
  document.body.classList.toggle('playing',id==='game');
  window.scrollTo(0,0);
}
function available(id){return test||id===1||wins.has(id)||wins.has(id-1);}
function following(){return levels.find(l=>!wins.has(l.id)&&available(l.id))?.id??1;}
function giftOpen(){return wins.has(10)||read(rewardKey,0)===1;}
function openSelector(){
  const next=following();
  $('progress').textContent=wins.size+'/'+levels.length+' nivells superats';
  $('selector-gift').hidden=!giftOpen();
  $('play-next').textContent='Continua · nivell '+next;
  $('blocks').replaceChildren();
  for(let offset=0;offset<levels.length;offset+=10){
    const detail=document.createElement('details'), summary=document.createElement('summary'),grid=document.createElement('div');
    detail.open=next>offset&&next<=offset+10;
    const block=levels.slice(offset,offset+10);
    summary.textContent='Nivells '+block[0].id+'–'+block.at(-1).id+' · '+block.filter(l=>wins.has(l.id)).length+'/'+block.length;
    grid.className='level-grid';
    for(const l of block){
      const button=document.createElement('button');
      button.textContent=l.id;button.disabled=!available(l.id);
      if(wins.has(l.id))button.classList.add('done');
      if(l.id===next)button.classList.add('current');
      button.setAttribute('aria-label','Nivell '+l.id+' · '+l.name);
      button.onclick=()=>begin(l.id);
      grid.append(button);
    }
    detail.append(summary,grid);$('blocks').append(detail);
  }
  screen('selector');
}
function begin(id,reset=false){
  if(!available(id)||!levels[id-1])return;
  level=levels[id-1];
  const active=saved.active;
  state=start(level);
  if(!reset&&active?.id===id){
    const grid=new Map(active.grid);
    grid.phase=active.phase??0;
    state={...state,...active,grid};
  }
  angle=0;$('level').textContent='Nivell '+id;
  $('level').title=level.name;
  $('stage').style.backgroundImage='url("dia15/art/jardi-'+level.scene+'.webp")';
  $('notice').textContent='';
  screen('game');checkpoint();updateTray();paint();
}
function updateTray(){
  $('shots').textContent=state.shots;
  const until=state.interval-state.turn%state.interval;
  $('incoming').textContent='Fila nova en '+until+(until===1?' tir':' tirs');
  for(const [id,index] of [['current',state.current],['next',state.next]]){
    const el=$(id);el.hidden=index===null;
    if(index!==null){el.src='dia15/art/flor-'+index+'.webp';el.alt=flowers[index];}
  }
  $('swap').disabled=busy||state.current===state.next;
}
function draw(name,x,y,w,h=w){
  const img=sprites.get(name);if(img?.complete&&img.naturalWidth)ctx.drawImage(img,x,y,w,h);
}
function renderPiece(piece,x,y){
  const name=piece.kind?specials[piece.kind]:'flor-'+piece.color;
  draw(name,x-radius,y-radius,radius*2);
  if(piece.ice)draw('gel',x-radius,y-radius,radius*2);
}
function paint(projectile=null,particles=[],age=0,offset=0){
  if(!state||$('game').hidden)return;
  ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,width,height);
  for(const [cell,piece] of state.grid){
    const p=center(cell,state.grid.phase);renderPiece(piece,p.x,p.y+offset);
  }
  draw('patri',1,height-79,67,78);
  draw('victor',71,height-61,49,60);
  draw('jan',width-59,height-73,58,66);
  draw('hulk',width-110,height-47,49,46);
  if(!busy&&pointer!==null){
    const ray=trace(state.grid,angle);
    for(const [i,p] of ray.path.entries()){
      if(i===0)continue;
      const prev=ray.path[i-1], length=Math.hypot(p.x-prev.x,p.y-prev.y);
      for(let d=11;d<length;d+=10){
        ctx.fillStyle='#ffefd6d9';
        ctx.beginPath();ctx.arc(prev.x+(p.x-prev.x)*d/length,prev.y+(p.y-prev.y)*d/length,1.8,0,Math.PI*2);ctx.fill();
      }
    }
  }
  if(projectile)renderPiece({color:state.current},projectile.x,projectile.y);
  else if(!busy&&state.current!==null)renderPiece({color:state.current},launcher.x,launcher.y);
  for(const [i,{cell,piece,fall,phase}] of particles.entries()){
    const p=center(cell,phase),t=age/320;
    ctx.globalAlpha=Math.max(0,1-t);
    renderPiece(piece,p.x+((i%3)-1)*t*28,p.y+(fall?t*t*130:-t*22));
    ctx.globalAlpha=1;
  }
}
function sound(kind){
  if(!saved.sound)return;
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    audio.resume().catch(()=>{});
    const tones={shot:[264],pop:[408,616,802],win:[523,659,784,1047],fail:[290,220]}[kind];
    tones.forEach((value,i)=>{
      const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.07;
      o.frequency.value=value;gain.gain.setValueAtTime(.043,t);gain.gain.exponentialRampToValueAtTime(.001,t+.16);
      o.connect(gain);gain.connect(audio.destination);o.start(t);o.stop(t+.18);
    });
  }catch{ /* Sound is optional. */ }
}
function animate(path,end){
  const lengths=path.slice(1).map((p,i)=>Math.hypot(p.x-path[i].x,p.y-path[i].y));
  const duration=lengths.reduce((sum,n)=>sum+n,0);
  const started=performance.now();
  function drawFrame(now){
    let travel=(now-started)*1.05;
    if(travel>=duration){end();return;}
    let i=0;
    while(travel>=lengths[i]&&i<lengths.length-1)travel-=lengths[i++];
    const a=path[i],b=path[i+1],fraction=travel/lengths[i];
    paint({x:a.x+(b.x-a.x)*fraction,y:a.y+(b.y-a.y)*fraction});
    frame=requestAnimationFrame(drawFrame);
  }
  frame=requestAnimationFrame(drawFrame);
}
function fire(){
  if(busy||state?.current==null||$('game').hidden)return;
  busy=true;updateTray();sound('shot');
  const result=shoot(state.grid,state.current,angle);
  const finish=()=>{
    if(result.failed){conclude(false);return;}
    const previous=state;
    state=advance(state,result);updateTray();
    const lowered=state.depth!==previous.depth;
    const won=cleared(state.grid), lost=!won&&(state.shots===0||state.overflow);
    if(!won&&!lost)checkpoint();
    const fallen=result.dropped.length+state.extraDrops.length;
    $('notice').textContent=lowered?'Ha baixat una fila nova.':fallen?'El Hulk ha recollit '+fallen+(fallen===1?' flor caiguda.':' flors caigudes.'):result.popped.length?'Flors alliberades!':'';
    if(result.popped.length)sound('pop');
    const particles=[
      ...result.popped.map(x=>({...x,phase:previous.grid.phase})),
      ...result.dropped.map(x=>({...x,fall:true,phase:previous.grid.phase})),
      ...state.extraDrops.map(x=>({...x,fall:true,phase:state.grid.phase}))
    ];
    function complete(){
      busy=false;updateTray();paint();
      if(won||lost)conclude(won);
    }
    if((!particles.length&&!lowered)||reduced.matches){complete();return;}
    const started=performance.now();
    function scatter(now){
      if(now-started>=320){complete();return;}
      const elapsed=now-started;
      paint(null,particles,elapsed,lowered&&elapsed<220?-rowStep*(1-elapsed/220)**2:0);
      frame=requestAnimationFrame(scatter);
    }
    frame=requestAnimationFrame(scatter);
  };
  if(reduced.matches)finish();else animate(result.path,finish);
}
function openGift(){screen('gift');}
function conclude(won){
  saved.active=null;
  if(window.portal24)return window.portal24.end(won);
  if(won)wins.add(level.id);
  persist();sound(won?'win':'fail');
  if(won&&level.id===10){openGift();return;}
  const final=won&&level.id===100;
  $('result-title').textContent=final?'Cent jardins florits!':won?'Nivell '+level.id+' superat!':state.overflow?'Les flors han arribat a baix':'S’han acabat els tirs';
  const firstTenCleared=[...wins].filter(id=>id<=10).length;
  $('result-text').textContent=final?'Has fet florir tots els jardins de Flower Bubble.':
    won?(level.id<10?'Has superat '+firstTenCleared+' de 10 nivells.':''):
    'Pots tornar-ho a provar tantes vegades com vulguis.';
  $('result-art').hidden=!final;
  if(final){
    $('result-art').src='dia15/art/final100.webp';
    $('result-art').alt='La família celebra els cent nivells al jardí';
  }
  $('action').textContent=final?'Torna als nivells':won?'Següent nivell':'Torna-ho a provar';
  $('action').onclick=final?openSelector:()=>begin(level.id+(won?1:0),true);
  screen('result');
}
function updateAim(event){
  const box=$('board').getBoundingClientRect();
  angle=aim((event.clientX-box.x)*width/box.width,(event.clientY-box.y)*height/box.height);
}
const board=$('board');
board.addEventListener('pointerdown',event=>{
  if(busy||pointer!==null||(event.pointerType==='mouse'&&event.button!==0))return;
  pointer=event.pointerId;board.setPointerCapture(pointer);updateAim(event);paint();
});
board.addEventListener('pointermove',event=>{
  if(event.pointerId!==pointer||busy)return;
  updateAim(event);paint();
});
board.addEventListener('pointerup',event=>{
  if(event.pointerId!==pointer)return;
  updateAim(event);pointer=null;fire();
});
board.addEventListener('pointercancel',event=>{
  if(event.pointerId===pointer){pointer=null;paint();}
});
board.addEventListener('keydown',event=>{
  if(busy)return;
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
    event.preventDefault();
    angle=Math.max(-1.32,Math.min(1.32,angle+(event.key==='ArrowLeft'?-.04:.04)));
    pointer=-1;paint();
  }else if(event.key===' '||event.key==='Enter'){event.preventDefault();pointer=null;fire();}
});
board.addEventListener('blur',()=>{if(pointer===-1){pointer=null;paint();}});
$('swap').onclick=()=>{
  if(busy)return;
  state=exchange(state);checkpoint();updateTray();paint();
};
$('play').onclick=()=>begin(saved.active?.id??following());
$('play-next').onclick=()=>begin(following());
$('home-levels').onclick=$('levels').onclick=$('result-levels').onclick=openSelector;
$('home-gift').onclick=$('selector-gift').onclick=openGift;
$('gift-next').onclick=()=>begin(11);
$('reset').onclick=()=>begin(level.id,true);
$('sound').onclick=()=>{
  saved.sound=!saved.sound;persist();$('sound').setAttribute('aria-pressed',String(saved.sound));
};
async function init(){
  if(test)$('back').href=$('gift-back').href='index.html?test=1';
  if(!test&&Date.now()<Date.parse('2026-12-14T00:00:00+01:00')){
    $('status').textContent='El jardí s’obre el 14 de desembre.';return;
  }
  try{
    const response=await fetch('dia15/nivells.json?v=2');
    if(!response.ok)throw Error('Nivells');
    levels=await response.json();
    if(levels.length!==100)throw Error('Nivells');
    const art=[...flowers.map((_,i)=>'flor-'+i),...Object.values(specials),'gel','patri','jan','hulk','victor'];
    await Promise.all(art.map(async name=>{
      const img=new Image();img.src='dia15/art/'+name+'.webp';sprites.set(name,img);await img.decode();
    }));
    $('petals').replaceChildren(...Array.from({length:12},(_,i)=>{
      const petal=document.createElement('i');petal.style.setProperty('--left',i*29%100+'%');petal.style.setProperty('--delay',-i*.57+'s');return petal;
    }));
    $('status').hidden=true;$('play').hidden=$('home-levels').hidden=$('sound').hidden=false;
    $('home-gift').hidden=!giftOpen();$('sound').setAttribute('aria-pressed',String(saved.sound));
    if(window.portal24){levels=[window.portal24.garden];return begin(1,true);}
    if(test&&query.get('premi')==='1')openGift();
  }catch{$('status').textContent='No s’ha pogut obrir el jardí. Torna a carregar la pàgina.';}
}
init();
