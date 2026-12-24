import {Battle,names,titles,clamp} from './combat.mjs';
import {loadArt,painter} from './arena.mjs';

const keyMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ShiftLeft:'run',ShiftRight:'run',Space:'jump',ArrowUp:'jump',KeyX:'attack',KeyE:'interact',Digit1:'patri',Digit2:'hulk',Digit3:'victor'};
const sounds={jump:[315],double:[459,590],swap:[380,520],pulse:[100,64],open:[490,622,740],warning:[113,130],attack:[740,340],hurt:[170,90],core:[390,520,660,780],jan:[440,660,880,1320],strike:[294,370,440],final:[220,330,440,554,660,880,1108,1320]};
const portrait={patri:'final/art/patri-idle',hulk:'realitat21/art/hulk-repos',victor:'realitat23/art/victor'};
const controls=(key,label)=>'<button data-control="'+key+'">'+label+'</button>';
export function arena(host,{phase,victoryPreview=false,onClear,onStrike,notes,pause,restart}){
 const controller=new AbortController(),signal=controller.signal;
 const el=document.createElement('div');el.className='fight';
 el.innerHTML=`<canvas aria-label="Arena del Devorador"></canvas>
 <div class="score"><b></b><progress max="19" aria-label="Vida del Devorador"></progress><span></span></div>
 <div class="tip" role="status"></div>
 <div class="switches">${Object.entries(names).map(([id,name])=>'<button data-control="'+id+'" aria-label="'+name+'"><img src="multivers/'+(phase===3&&id==='patri'?'final/art/s7':portrait[id])+'.webp" alt=""></button>').join('')}</div>
 <div class="pad">${controls('left','←')+controls('right','→')+controls('run','Corre')}</div>
 <div class="pad right">${controls('interact','Activa')+controls('attack','Ataca')+controls('jump','Salta')}</div>
 <div class="banner">Obrint l’arena…</div><div class="rotate">Gira el mòbil per jugar en horitzontal.</div>`;
 host.replaceChildren(el);
 const get=s=>el.querySelector(s),buttons=Object.fromEntries([...el.querySelectorAll('button')].map(b=>[b.dataset.control,b]));
 const banner=get('.banner'),tip=get('.tip'),health=get('progress'),bar=get('.score b'),hearts=get('.score span');
 const held=new Map(),edges=new Set();
 let paused=false,raf,last=0,carry=0,cam=0,draw,stopped=false,highlight=0;
 const b=new Battle(phase,event=>{
  if(sounds[event])notes(sounds[event],event==='final'?.21:.07);
  if(event==='final')onStrike();
  if(event==='core'||event==='jan'||event==='strike')highlight=b.time+1.15;
 });
 // Use the real projectile, finishing blow and victory callbacks in the preview.
 if(victoryPreview){
  b.select('patri');
  Object.assign(b,{mode:'duel',bossX:1423,hp:1,next:Infinity,window:Infinity});
  Object.assign(b.player,{x:1150,y:430,dir:1,ground:b.platforms[0],hurt:0});
  b.map.gates=[];
  b.platforms=b.platforms.filter(s=>!s.requires);
  cam=650;
  for(const [key,btn] of Object.entries(buttons))btn.hidden=key!=='attack';
 }
 function resetKeys(){held.clear();edges.clear()}
 function press(k,key){
  if(b.mode==='finish'||paused||stopped||!draw||!k||buttons[k].hidden||held.has(key))return;
  if(Object.hasOwn(names,k)){b.switchTo(k);resetKeys();return}
  held.set(key,k);edges.add(k);
 }
 for(const [k,btn] of Object.entries(buttons)){
  btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);press(k,e.pointerId)},{signal});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(name,e=>held.delete(e.pointerId),{signal});
  btn.addEventListener('click',e=>{if(!e.detail){press(k,'access');held.delete('access')}},{signal});
 }
 window.addEventListener('keydown',e=>{
  if(e.code==='Escape'&&!paused){e.preventDefault();pause();return}
  if(!keyMap[e.code]||paused)return;
  e.preventDefault();if(!e.repeat)press(keyMap[e.code],e.code);
 },{signal});
 window.addEventListener('keyup',e=>held.delete(e.code),{signal});
 window.addEventListener('blur',resetKeys,{signal});
 const rotate=matchMedia('(orientation:portrait) and (pointer:coarse)');
 function hud(){
  const coop=b.mode==='team';
  const sub=coop?' · '+b.count+'/'+(phase===2?3:2)+' '+(phase===2?'nuclis':'punts'):'';
  const text=phase+'/3 · '+names[b.actor]+sub;
  if(bar.textContent!==text)bar.textContent=text;
  if(health.value!==b.hp)health.value=b.hp;
  const lives='♥'.repeat(b.record.lives)+'♡'.repeat(3-b.record.lives);
  if(hearts.textContent!==lives)hearts.textContent=lives;
  const line=b.time<highlight?(coop?'Nucli desactivat!':b.stable>0?'El Jan estabilitza l’arena!':'Impacte directe!'):b.hint;
  if(tip.textContent!==line)tip.textContent=line;
  tip.classList.toggle('open',b.window>0);
  get('.switches').hidden=!coop;
  for(const id of Object.keys(names))buttons[id].setAttribute('aria-pressed',String(id===b.actor));
  buttons.interact.hidden=!coop;buttons.attack.hidden=coop;
  buttons.interact.disabled=!b.near();
  const next=b.target?.kind==='block'?'Empeny':'Activa';
  if(buttons.interact.textContent!==next)buttons.interact.textContent=next;
  if(b.hp===1&&buttons.attack.textContent!=='Cop final')buttons.attack.textContent='Cop final';
  buttons.attack.classList.toggle('ready',b.window>0);
  el.classList.toggle('finished',b.mode==='finish');
 }
 function loop(now){
  if(signal.aborted||stopped)return;
  if(paused||rotate.matches){last=0;resetKeys();raf=requestAnimationFrame(loop);return}
  const dt=Math.min(.05,(now-(last||now))/1000);last=now;
  const input=Object.fromEntries([...held.values()].map(k=>[k,true]));
  carry+=dt;
  while(carry>=1/120){
   const hit=edges.delete('attack');
   b.step(1/120,{...input,jump:edges.delete('jump'),attack:hit,interact:edges.delete('interact')});
   carry-=1/120;
  }
  const dest=b.mode==='team'?clamp(b.player.x-420,0,650):phase===3?650:0;
  cam+=(dest-cam)*(1-Math.exp(-dt*9));
  draw(b,cam);hud();
  if(b.failed){
   stopped=true;banner.hidden=false;banner.innerHTML='<h2>'+titles[phase-1]+'</h2><p>Les fases superades queden desades.</p><button>Repeteix la fase '+phase+'</button>';
   banner.querySelector('button').onclick=restart;return;
  }
  if(b.won){stopped=true;onClear();return}
  raf=requestAnimationFrame(loop);
 }
 loadArt().then(images=>{
  if(signal.aborted)return;
  draw=painter(get('canvas'),images);banner.hidden=true;hud();draw(b,cam);raf=requestAnimationFrame(loop);
 }).catch(()=>{banner.textContent='No s’ha carregat l’arena. Reintenta-ho des de Pausa.'});
 return {pause(v){paused=v;resetKeys();last=0},tip:()=>titles[phase-1]+' · '+b.hint,
  dispose(){controller.abort();cancelAnimationFrame(raf);resetKeys()}};
}
