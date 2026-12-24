import {challenge,proves} from './proves.mjs?v=6';
import {arena} from './batalla.mjs?v=7';
import {progressStore} from '../progres.mjs';
import {portals} from './reptes.mjs?v=4';
import {mount} from './motor.mjs?v=4';
import {intro,lines,showdown,shield,golden} from './guio.mjs?v=9';
import {dedication,crystals,unlock} from './config.mjs?v=5';

const $=id=>document.getElementById(id),main=document.querySelector('main'),menu=$('menu');
const params=new URLSearchParams(location.search),test=params.get('test')==='1';
const victoryPreview=test&&params.get('victoria')==='1';
const finalPreview=test&&params.get('final')==='1';
const introPreview=test&&params.get('historia')==='1';
const preview=test&&params.get('supermami')==='1';
const open=test||Date.now()>=Date.parse('2026-12-24T00:00:00+01:00');
const store=progressStore(test);
const storageKey=test?'multivers-nadal-test':'multivers-nadal';
const backupKey=storageKey+'-copia24';
function readProgress(){
 const current=store.load();
 if(current.chapters[24])return current;
 try{
  // Recover a malformed save, but respect an intentional reset.
  if(localStorage.getItem(storageKey)!==null){
   const copy=JSON.parse(localStorage.getItem(backupKey));
   if(copy?.version===1&&copy.chapters?.[24]){
    try{if(JSON.parse(localStorage.getItem(storageKey))?.chapters?.[20])return current}catch{}
    return copy;
   }
  }
 }catch{}
 return current;
}
const shared=readProgress(),art='multivers/final/art/';
const fresh=(scene='cover',n=0)=>({scene,line:0,portals:n,energy:14-n,intro:n>0,battle:'pendent',found:[],epilogue:false});
let fight;
let state=shared.chapters[24]??fresh(),sound=shared.sound,frame,abort,audio,transition=false;
if(test){
 for(const [key,scene] of Object.entries({portal:'game',transicio:'rift',boss:'boss',cristalls:'gems',final:'ending',inici:'cover'})){
  const n=Number(params.get(key));
  if(!Number.isInteger(n)||n<1||n>14)continue;
  state=fresh(scene,['game','rift'].includes(scene)?n-1:key==='inici'?0:14);
  if(scene==='boss'&&['1','2','3'].includes(params.get('fase'))){
   state.scene='arena';state.checkpoint=Number(params.get('fase'));state.battle='arena';
  }
  if(scene==='ending')state.found=crystals.map(g=>g.id);
  if(scene==='game'||scene==='rift')state.intro=true;
 }
}
if(introPreview)state=fresh('intro');
if(preview)state=fresh('golden',14);
if(victoryPreview)state={...fresh('arena',14),checkpoint:3,battle:'arena'};
// Mostra les proves en l’ordre de la festa sense canviar els identificadors impresos.
const gems=Object.keys(proves).map(color=>crystals.find(g=>g.color===color));
state.found=gems.filter(g=>state.found?.includes(g.id)).map(g=>g.id);
state.trials=gems.filter(g=>state.found.includes(g.id)||state.trials?.includes(g.id)).map(g=>g.id);
const restored=()=>state.found.length===gems.length;
if(['ending','letter','movie','complete'].includes(state.scene)&&!restored())state.scene='gems';
const calendar='index.html'+(test?'?test=1':'');
menu.querySelector('a').href=calendar;
function save(){
 if(!open||preview||finalPreview||victoryPreview||introPreview)return;
 const p=readProgress();
 state.phasesCompleted??=Math.max(0,(state.checkpoint??1)-1);
 state.energy=14-state.portals;
 p.chapters[24]=state;p.chapter=24;p.sound=sound;
 p.portals[24]=restored()?'restaurat':'obert';
 if(restored()){
  if(!p.completed.includes(24))p.completed.push(24);
  try{localStorage.setItem(test?'opened-24-test':'opened-24','1')}catch{}
 }
 store.save(p);
 try{localStorage.setItem(backupKey,JSON.stringify(p))}catch{}
}
function notes(freqs,duration=.13){
 if(!sound)return;
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)();
  audio.resume();
  freqs.forEach((f,i)=>{
   const at=audio.currentTime+i*duration,o=audio.createOscillator(),gain=audio.createGain();
   o.type=f<180?'triangle':'sine';o.frequency.value=f;
   gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(.095,at+.025);
   gain.gain.exponentialRampToValueAtTime(.0001,at+duration*2);
   o.connect(gain);gain.connect(audio.destination);o.start(at);o.stop(at+duration*2);
  });
 }catch{}
}
const button=(text,action)=>'<button data-go="'+action+'">'+text+'</button>';
function go(scene){state.scene=scene;state.line=0;save();render()}
function talk(list){
 const [pic,who,line]=list[state.line];
 const sharedArt=pic==='mapa'||pic==='maquina';
 const special=pic==='nadal'||pic==='arena'||pic.startsWith('seq');
 if(pic==='seq3'&&state.line===3)notes([262,330,392,523,659,784,1047,1319],.19);
 main.innerHTML=`<article class="story ${pic}" data-go="next">
 <div class="picture"><img src="${sharedArt?'multivers/art/':special?art:'multivers/realitat23/art/'}${pic}.webp" alt="">
 ${pic==='arena'?'<img class="enemy" src="'+art+'s6.webp" alt=""><img class="hero" src="multivers/final/art/patri-idle.webp" alt="Patri">':''}</div>
 <div class="caption"><strong>${who}</strong><p></p>${button(preview&&state.line===list.length-1?'Torna a la prova':'Continua ›','next')}</div></article>`;
 main.querySelector('p').textContent=line;
}
const scenes={intro,boss:showdown,shield,golden,scattered:[
 ['retorn','Patri','Víctor? Hulk? Jan? Tots aquí?'],
 ['casa','Víctor','Quatre de quatre. I aquest cop em penso treure la jaqueta.'],
 ['casa','Patri','Ostres, Víctor, mira els regals! Cadascun porta mig cristall. On és l’altra meitat?'],
 ['casa','Tonio','Quan s’han tancat els portals, els deu cristalls s’han partit per la meitat. Les altres meitats han anat a parar a diferents racons de casa!'],
 ['casa','Patri','I com les trobem? Hulk, et necessito amb el nas ben despert!'],
 ['casa','Tonio','Tria un color a la màquina i feu la prova. Quan el Víctor la doni per bona, et revelaré una pista.'],
 ['casa','Tonio','Segueix la pista per casa. Trobaràs l’altra meitat del cristall i un codi de quatre xifres.'],
 ['casa','Tonio','Escriu el codi a la màquina. Quan s’il·lumini el cristall, ja podràs obrir el regal del mateix color!']
]};
function advance(){
 const list=scenes[state.scene];
 if(!list||transition)return;
 if(state.line+1<list.length){state.line++;save();talk(list);return}
 if(preview){location.replace('?test=1');return}
 if(state.scene==='intro'){state.intro=true;go('rift')}
 else if(['boss','shield','golden'].includes(state.scene)){state.battle='arena';state.checkpoint??=1;go('arena')}
 else if(state.scene==='scattered')go('gems');

}
function rift(){
 const i=state.portals,phase=i<4?0:i<8?1:i<11?2:3;
 const [speech,reply]=lines[i],poses=[[0,1,2],[4,3,2],[5,1,3],[6,5,6]][phase];
 notes([147,98,73,55],.16);
 main.innerHTML=`<article class="rift phase${phase}">
 <div class="field"><div class="swirl"></div>
 <div class="demon">${poses.map((n,k)=>`<img style="--step:${k}" src="${art}s${n}.webp" alt="">`).join('')}</div>
 <img class="runner" src="multivers/realitat21/art/patri-cursa-1.webp" alt="Patri">
 <div class="power">Devorador · ${['Poderós','Enfadat','Debilitat','Desesperat'][phase]} · ${state.energy}/14
 <div><i style="width:${100*Math.min(14,state.energy+1)/14}%"></i></div></div></div>
 <div class="caption"><strong>«${speech}»</strong>${reply?'<p>Patri · '+reply+'</p>':''}
 <h2>${i+1} · ${portals[i][1]}</h2><p>${portals[i][2]}</p>${button('Travessa el portal','enter')}</div></article>`;
 const bar=main.querySelector('.power i');
 requestAnimationFrame(()=>requestAnimationFrame(()=>bar.style.width=state.energy*100/14+'%'));
}
async function launch(){
 const i=state.portals;
 abort=new AbortController();
 main.classList.add('portal');
 main.innerHTML='<iframe title="'+portals[i][1]+'" allow="autoplay"></iframe><div class="cracks"></div>';
 frame=main.querySelector('iframe');
 const current=frame;
 current.addEventListener('load',()=>{
  if(current!==frame||!current.contentWindow.portal24)return;
  if(menu.open)current.contentWindow.portal24.pause(true);
  else current.focus({preventScroll:true});
  fitScreen();
 });
 try{await mount(frame,i,sound,abort.signal)}
 catch(e){if(e.name!=='AbortError')main.innerHTML='<p>No s’ha pogut obrir el portal.</p>'+button('Recarrega','retry')}
}
window.addEventListener('message',e=>{
 if(!frame||frame.contentWindow!==e.source||e.origin!==location.origin||typeof e.data?.result24!=='boolean')return;
 if(!e.data.result24){notes([220,146,98]);go('lost');return}
 state.portals++;notes([587,440,294,147]);
 go(state.portals===14?'boss':'rift');
});
let stopTrial;
function machine(last=0){
 stopTrial?.();stopTrial=null;
 const count=state.found.length,ready=count===10;
 const chosen=gems.find(g=>g.id===state.selected)??gems.find(g=>!state.found.includes(g.id))??gems[0];
 const lit=state.found.includes(chosen.id);
 const passed=state.trials.includes(chosen.id);
 main.innerHTML=`<article class="machine">
 <h1>La Màquina de Regals · ${count}/10</h1>
 <img class="device" src="multivers/art/maquina-asset.webp" alt="Màquina de Regals">
 <div class="gems">${gems.map(g=>`<button data-gem="${g.id}" aria-pressed="${g===chosen}" class="${state.found.includes(g.id)?'on':state.trials.includes(g.id)?'clue':''} ${last===g.id?'lit':''}"><img src="${g.asset}" alt=""><span>${g.color}</span>${state.found.includes(g.id)?'<b aria-label="recuperat">✓</b>':state.trials.includes(g.id)?'<b aria-label="pista disponible">?</b>':''}</button>`).join('')}</div>
 ${!passed?'<div class="trial"></div>':`<div class="voice"><img src="multivers/art/tonio-${lit?'alegre':'explicant'}.webp" alt="Tonio"><div><strong>${chosen.color}</strong><p role="status">${lit?chosen.message:chosen.hint}</p></div></div>
 ${ready?button('Restaura la màquina','restore'):lit?button('Cristall següent','another'):`<form><input inputmode="numeric" pattern="[0-9]{4}" aria-label="Codi de quatre dígits" placeholder="4 dígits" required autocomplete="off" maxlength="4"><button>Activa</button></form><p role="alert"></p>`}`}${!ready?'<small class="trial-count">Proves superades · '+state.trials.length+'/10</small>':''}
 </article>`;
 if(!passed){
  stopTrial=challenge(main.querySelector('.trial'),chosen.color,()=>{
   if(state.trials.includes(chosen.id))return;
   state.trials.push(chosen.id);state.selected=chosen.id;save();machine();
  });
  return;
 }
 const form=main.querySelector('form');
 if(form)form.onsubmit=e=>{
  e.preventDefault();
  const g=unlock([chosen],state.found,form.querySelector('input').value);
  if(typeof g==='string'){main.querySelector('[role=alert]').textContent=g;form.querySelector('input').select();return}
  state.found.push(g.id);state.selected=g.id;save();notes([523,659,784,1046]);machine(g.id);
 };
}
function reunion(){
 main.innerHTML=`<article class="reunion"><img src="${art}nadal.webp" alt="La família reunida al costat de la màquina restaurada">
 <div class="lights">${crystals.map((g,i)=>`<img style="--angle:${36*i}deg" src="${g.asset}" alt="">`).join('')}</div>
 <div><h1>ENCARA QUEDA UN ÚLTIM REGAL...</h1>${button('Obre el regal','letter')}</div></article>`;
}
const film='De_dos_a_quatre_comprimit.mp4';
async function letter(){
 main.innerHTML=`<article class="letter">${dedication.split('\n\n').map((p,i)=>`<p style="--delay:${i*1.35}s">${p}</p>`).join('')}
 <div><a href="${calendar}">Torna al calendari</a></div></article>`;
 const footer=main.querySelector('.letter div');
 try{
  const response=await fetch(film,{method:'HEAD',cache:'no-store'});
  if(response.ok&&footer.isConnected)footer.insertAdjacentHTML('afterbegin',button('De dos a quatre','movie'));
 }catch{ /* La carta també es pot llegir si el vídeo no està disponible. */ }
}
function movie(){
 audio?.suspend();
 main.innerHTML=`<article class="movie"><h1>De dos a quatre</h1>
 <video playsinline controls preload="metadata" poster="${art}nadal.webp" src="${film}"></video>
 <div class="watch"><button id="watch">Reprodueix el vídeo</button><button id="expand">Pantalla completa</button></div>
 <a class="download" href="${film}" download="De_dos_a_quatre.mp4">Descarrega el vídeo</a>
 <p role="status"></p>${button('Torna a llegir la dedicatòria','letter')}<a href="${calendar}">Torna al calendari</a></article>`;
 const video=main.querySelector('video'),msg=main.querySelector('[role=status]');
 video.onplay=()=>{audio?.suspend();$('watch').textContent='Pausa el vídeo'};
 video.onpause=()=>{$('watch').textContent=video.ended?'Torna a veure el vídeo':'Reprodueix el vídeo'};
 $('watch').onclick=()=>video.paused?video.play().catch(()=>msg.textContent='Prova de reproduir-lo amb els controls del vídeo.'):video.pause();
 $('expand').onclick=async()=>{
  try{
   if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();
   else await video.requestFullscreen();
  }catch{msg.textContent='Inicia el vídeo i toca la icona de pantalla completa.'}
 };
 video.onerror=()=>{
  msg.textContent='El vídeo no està disponible ara mateix. Torna-ho a provar més tard.';
  main.querySelector('.watch').hidden=true;
  main.querySelector('.download').hidden=true;
 };
}
function render(){
 stopTrial?.();stopTrial=null;
 fight?.dispose();fight=null;
 abort?.abort();frame?.remove();frame=null;main.classList.remove('portal');main.replaceChildren();main.scrollTop=main.scrollLeft=0;
 const scene=state.scene;
 $('label').textContent=['game','lost'].includes(scene)?(state.portals+1)+'/14 · '+portals[state.portals][1]:'El multivers de Nadal · 24'+(test?' · Prova':'');
 if(!open){$('pause').hidden=true;main.innerHTML='<section><h2>El portal s’obre el 24 de desembre.</h2><a href="index.html">Torna al calendari</a></section>';return}
 if(scenes[scene]){
  talk(scenes[scene]);
  if(scene==='boss'&&!state.line){
   const ring=document.createElement('div');
   ring.className='swirl collapse';
   main.querySelector('.picture').append(ring);
   notes([110,146,164,92,55],.22);
  }
  return;
 }
 switch(scene){
 case 'cover':main.innerHTML=`<article class="cover"><div><small>EL MULTIVERS DE NADAL</small><p>CAPÍTOL FINAL</p><h1>L’ÚLTIM<br>PORTAL</h1>${button('Jugar','start')}</div></article>`;break;
 case 'rift':rift();break;
 case 'game':launch();break;
 case 'lost':main.innerHTML=`<section><img src="${art}s4.webp" alt=""><h2>El portal encara resisteix</h2><p>${portals[state.portals][2]}</p>${button('Torna-ho a provar','retry')}</section>`;break;
 case 'arena':
  state.checkpoint??=1;
  fight=arena(main,{victoryPreview,phase:state.checkpoint,notes,pause,restart:()=>go('arena'),
   onStrike:()=>{
    state.battle='victòria';state.phasesCompleted=3;
    state.scene='scattered';state.line=0;save();
   },
   onClear:()=>{
    if(state.battle==='victòria'){go('scattered');return}
    state.phasesCompleted=state.checkpoint++;
    notes([392,494,587,784]);
    go(state.checkpoint===2?'shield':'golden');
   }
  });
  break;
 case 'gems':machine();break;
 case 'ending':case 'complete':reunion();break;
 case 'letter':letter();break;
 case 'movie':movie();break;
 }
}
main.onclick=async e=>{
 const pick=e.target.closest('[data-gem]');
 if(pick&&state.scene==='gems'){state.selected=Number(pick.dataset.gem);save();machine();return}
 const action=e.target.closest('[data-go]')?.dataset.go;
 if(transition||!action)return;
 if(action==='start'){notes([261,392,523]);go('intro')}
 if(action==='next')advance();
 if(action==='retry')go('game');
 if(action==='another'){state.selected=gems.find(g=>!state.found.includes(g.id))?.id;save();machine();return}
 if(action==='letter'&&restored()){state.epilogue=true;go('letter')}
 if(action==='movie'&&restored())go('movie');
 if(action==='restore'&&restored()){notes([262,330,392,523,659,784,1046],.2);go('ending')}
 if(action==='enter'){
  transition=true;notes([130,196,294,440,660,988]);
  const field=main.querySelector('.field');
  field.classList.add('transport');
  // Some mobile browsers leave animation.finished pending across a rotation.
  const once=field.getAnimations?.({subtree:true}).filter(a=>a.effect?.getTiming().iterations===1)??[];
  await Promise.race([Promise.allSettled(once.map(a=>a.finished)),new Promise(done=>setTimeout(done,1200))]);
  transition=false;go('game');
 }
};
// The top document owns fullscreen. A replacement game must measure the
// visible frame again after rotation, Safari chrome changes or restoration.
let resizeId;
function fitScreen(){
 cancelAnimationFrame(resizeId);
 resizeId=requestAnimationFrame(()=>{
  const v=window.visualViewport;
  const height=v&&v.scale===1?v.height:window.innerHeight;
  document.body.style.height=Math.round(height)+'px';
  $('full').textContent=document.fullscreenElement||document.webkitFullscreenElement?'Surt de pantalla completa':'Pantalla completa';
  const w=frame?.contentWindow;
  if(w?.portal24)requestAnimationFrame(()=>{
   if(w===frame?.contentWindow)w.dispatchEvent(new w.Event('resize'));
  });
 });
}
for(const event of ['resize','orientationchange','pageshow'])window.addEventListener(event,fitScreen);
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,fitScreen);
window.visualViewport?.addEventListener('resize',fitScreen);
fitScreen();
function pause(){
 if(fight&&state.battle==='victòria')return;
 if(menu.open||transition||!open)return;
 main.querySelector('video')?.pause();
 frame?.contentWindow.portal24?.pause(true);
 audio?.suspend();
 fight?.pause(true);
 $('retry').hidden=!frame&&!fight;
 $('retry').textContent=fight?'Reinicia la fase '+state.checkpoint:'Reinicia aquest portal';
 $('objective').textContent=fight?fight.tip()+' · Fletxes, Maj per córrer, espai per saltar, X per atacar, E per activar, 1–3 per canviar.':frame?portals[state.portals][2]:'Progrés · '+state.portals+' de 14 portals';
 $('sound').textContent=sound?'Silencia':'Activa el so';menu.showModal();
}
$('pause').onclick=pause;
$('resume').onclick=()=>menu.close();
$('retry').onclick=()=>{menu.close();go(fight?'arena':'game')};
menu.onclose=()=>{fight?.pause(false);frame?.contentWindow.portal24?.pause(false);if(sound&&state.scene!=='movie')audio?.resume();frame?.focus({preventScroll:true});fitScreen()};
$('sound').onclick=()=>{sound=!sound;save();if(window.session24)window.session24.sound=sound;frame?.contentWindow.portal24?.sound(sound);$('sound').textContent=sound?'Silencia':'Activa el so'};
$('full').onclick=async()=>{
 try{
  const root=document.documentElement;
  if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
  else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
  menu.close();fitScreen();
 }
 catch{$('ios').hidden=false}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(frame||fight))pause()});
if(open&&restored()&&!test)save();
if(test&&open&&!preview&&!finalPreview&&!victoryPreview&&!introPreview){
 save();
 if(params.size>1)history.replaceState(null,'','?test=1');
}
render();
