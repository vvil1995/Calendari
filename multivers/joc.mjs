import {OPENING,scenes,clues,worlds,rounds} from './capitol20.mjs?v=6';
import {createChapter,progressStore} from './progres.mjs?v=6';
import {mountRoom} from './menjador/exploracio.mjs';
import {circuits,rotate,energized} from './circuits.mjs?v=3';

const $=id=>document.getElementById(id);
const view=$('view');
const query=new URLSearchParams(location.search);
const privateHost=['localhost','127.0.0.1','[::1]'].includes(location.hostname)||location.hostname.endsWith('.preview.chatgpt.site');
const test=privateHost&&query.get('test')==='1';
const opened=test||Date.now()>=Date.parse(OPENING);
const store=progressStore(test);
const progress=store.load();
let chapter=progress.chapters[20];
let room=null,selected=null,feedback='',gesture=null,suppressDragClick=false;
let pulse=null,audio=null,ambient=null,ambientStep=0;
const save=()=>store.save(progress);
const art=name=>'multivers/art/'+name+'.webp?v=4';
const image=(name,alt='',cls='')=>`<img class="${cls}" src="${art(name)}" alt="${alt}" draggable="false">`;
const btn=(label,action,attrs='')=>`<button type="button" data-action="${action}" ${attrs}>${label}</button>`;
const primary='class="primary"';
const actors={Patri:'patri',Víctor:'victor',Jan:'jan',Hulk:'hulk'};
const theme={alert:[185,169,185],power:[220,330,440],win:[329,440,554,659],wrong:[175,135],portal:[130,180,233,196],click:[330]};
function playNotes(notes,volume=.05,gap=.11){
  if(!progress.sound||!audio||audio.state!=='running')return;
  notes.forEach((f,i)=>{
    const tone=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime+i*gap;
    tone.type='sine';tone.frequency.value=f;
    gain.gain.setValueAtTime(volume,at);gain.gain.exponentialRampToValueAtTime(.001,at+.42);
    tone.connect(gain);gain.connect(audio.destination);tone.start(at);tone.stop(at+.44);
  });
}
function unlockAudio(){
  if(!progress.sound)return;
  try {
    audio??=new AudioContext();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    if(!ambient)ambient=setInterval(()=>{
      if(document.hidden)return;
      const warm=[262,330,392,523],mystery=[147,175,220,294],hope=[196,247,294,392,440];
      const notes=['error','tonio','casa','explora','abansCircuit','circuit'].includes(chapter.scene)?warm:chapter.scene==='final'?hope:mystery;
      playNotes([notes[ambientStep++%notes.length]],.014);
    },1700);
  } catch { /* Audio is optional. */ }
}
function setSound(){
  $('sound').textContent=progress.sound?'So activat':'So silenciat';
  $('sound').setAttribute('aria-pressed',String(progress.sound));
}
function discover(text){if(!progress.knowledge.includes(text))progress.knowledge.push(text);}
function change(scene){
  if(room){room.destroy();room=null;}
  chapter.scene=scene;chapter.line=0;
 selected=null;feedback='';pulse=null;
  if(scene==='mapa')discover('Els jocs del calendari són realitats paral·leles.');
  if(scene==='presencia')discover('Hi ha portals oberts sense autorització.');
  if(scene==='silenci'){
    progress.family={patri:'casa',jan:'amb la Patri',victor:'desaparegut',hulk:'realitat 21'};
    progress.portals[21]='tancat';
  }
  if(scene==='rastre')discover('El senyal del Hulk ve de la realitat 21.');
  if(scene==='final'&&!progress.completed.includes(20))progress.completed.push(20);
  save();render();window.scrollTo(0,0);
  if(['crisi','error','diagnostic'].includes(scene))playNotes(theme.alert);
  if(['portal','silenci'].includes(scene))playNotes(theme.portal);
  if(scene==='final')playNotes(theme.win);
}
function advance(){
  const scene=scenes[chapter.scene];
  if(!scene)return;
  const line=chapter.scene+':'+chapter.line;
  if(!chapter.dialogues.includes(line))chapter.dialogues.push(line);
  if(chapter.line+1>=scene.lines.length){change(scene.next);return;}
  chapter.line++;save();render();
  if(chapter.scene==='error'||scene.lines[chapter.line][0]==='Alerta')playNotes(theme.alert);
}
function portrait(speaker,expression){
  const name=speaker==='Tonio'?'tonio-'+(expression??'alegre'):actors[speaker];
  return name?image(name,'','portrait'):'';
}
function story(){
  const scene=scenes[chapter.scene], [speaker,text,mood]=scene.lines[chapter.line];
  const alert=['Alerta','Diagnòstic'].includes(speaker);
  const sceneClass=chapter.scene==='portal'?'rift':chapter.scene==='error'?'glitch':'';
  const picture=art(scene.image);
  if(view.dataset.picture!==picture||!$('dialogue')){
    view.innerHTML=`<article class="panel story ${sceneClass}">
      ${btn(`<img src="${picture}" alt="" draggable="false">`,'next','class="scene-image" aria-label="Avança el diàleg"')}
      <section id="dialogue" class="dialogue" aria-live="polite"></section></article>`;
    view.dataset.picture=picture;
  }
  $('dialogue').classList.toggle('diagnostic',alert);
  $('dialogue').innerHTML=`<div class="speech">${portrait(speaker,mood)}<div><h1>${chapter.scene==='error'?'Capítol 1 · L’anomalia':speaker}</h1>
   <p>${text}</p></div></div><footer><small>${chapter.line+1} / ${scene.lines.length}</small>${btn('Continua','next',primary)}</footer>`;
  const next=scenes[scene.next];
  if(next){const preload=new Image();preload.src=art(next.image);}
}

function explore(){
  view.innerHTML=`<article class="panel exploration"><div class="padded room-heading"><h1>Investiga el menjador</h1>
    <p>Mou la Patri amb les fletxes i toca <strong>Investiga</strong> quan siguis a prop d’una pista.</p>
    <p id="room-count"></p></div>
    <div class="room-stage"><img src="multivers/menjador/art/menjador.webp" width="1672" height="941" alt=""><canvas width="1672" height="941" aria-label="Menjador familiar. Mou la Patri amb les fletxes i prem E per investigar." tabindex="0"></canvas></div>
    <div class="padded room-tools">
      <p data-room-status aria-live="polite"></p>
      <div class="room-controls"><div class="room-dpad" aria-label="Controls de moviment">
        <button type="button" data-dir="up" aria-label="Amunt">↑</button>
        <button type="button" data-dir="left" aria-label="Esquerra">←</button>
        <button type="button" data-dir="down" aria-label="Avall">↓</button>
        <button type="button" data-dir="right" aria-label="Dreta">→</button>
      </div><button type="button" data-room-action class="primary" disabled>Investiga</button></div>
      <section id="room-note" hidden aria-labelledby="room-note-title"><h2 id="room-note-title"></h2>
      <p id="room-note-text"></p>${btn('Continua investigant','close-note',primary)}</section>
      <div class="actions room-unlock">${btn('Repara el circuit','unlock',primary+' disabled')}</div>
    </div></article>`;
  function updateCount(){
    $('room-count').textContent=chapter.investigated.length+' de '+clues.length+' pistes trobades';
    view.querySelector('[data-action="unlock"]').disabled=chapter.investigated.length!==clues.length;
  }
  room=mountRoom(view,{
    clues,visited:chapter.investigated,initial:chapter.room,
    onSave(position){chapter.room=position;save();},
    onInspect(id){
      const item=clues.find(clue=>clue[0]===id);
      if(!chapter.investigated.includes(id)){chapter.investigated.push(id);discover(item[3]);}
      unlockAudio();playNotes(theme.click);save();updateCount();
      $('room-note-title').textContent=item[1];$('room-note-text').textContent=item[2];
      $('room-note').hidden=false;
      view.querySelector('[data-action="close-note"]').focus();
    }
  });
  updateCount();
}

function circuit(){
  const data=chapter.circuit, config=circuits[data.index];
  data.turns??=[...config.initial];
  const {lit,solved}=energized(config,data.turns);
  const tiles=config.masks.map((mask,i)=>{
    if(!mask)return '<span class="empty"></span>';
    const ports=rotate(mask,data.turns[i]);
    const tile=`<svg viewBox="0 0 42 42" aria-hidden="true">${['M21 21V0','M21 21H42','M21 21V42','M21 21H0'].map((path,d)=>ports&(1<<d)?`<path d="${path}"/>`:'').join('')}<circle cx="21" cy="21" r="4"/></svg>`;
    return btn(tile,'turn-'+i,`class="circuit-tile ${lit.has(i)?'lit':''} ${i===config.start?'source':i===config.end?'terminal':''}" aria-label="Peça ${Math.floor(i/config.size)+1}, ${i%config.size+1}${i===config.start?', font':i===config.end?', màquina':''}" ${solved?'disabled':''}`);
  }).join('');
  view.innerHTML=`<article class="panel padded machine"><h1>Restableix l’energia</h1>
    <p>Circuit ${data.index+1} de ${circuits.length}. Gira les peces per connectar l’entrada daurada amb la sortida violeta.</p>
    <div class="circuit ${solved?'live':''}" style="--size:${config.size}">${tiles}</div>
    <p class="feedback" aria-live="polite">${solved?'Circuit connectat. L’energia ja hi circula!':feedback}</p>
    <div class="actions">${solved?btn('Continua','circuit-next',primary):btn('Pista','hint')+btn('Reinicia el circuit','reset-circuit')}</div></article>`;
}
function turn(i){
  const data=chapter.circuit,config=circuits[data.index];
  if(!config.masks[i]||energized(config,data.turns).solved)return;
  data.turns[i]=(data.turns[i]+1)%4;feedback='';
  if(energized(config,data.turns).solved)playNotes(theme.power);
  save();render();
  view.querySelector('[data-action="turn-'+i+'"]:not(:disabled)')?.focus({preventScroll:true});
}
function hint(){
  const data=chapter.circuit,config=circuits[data.index];
  if(energized(config,data.turns).solved)return;
  const i=config.masks.findIndex((mask,i)=>mask&&rotate(mask,data.turns[i])!==mask);
  if(i>=0){data.turns[i]=0;feedback='El Tonio ha orientat una peça.';save();render();}
}

function sorting(){
  const data=chapter.sort, items=rounds[data.index];
  const targets=[...new Set(items.map(item=>item[2]))].sort();
  const finished=data.returned.length===items.length;
  view.innerHTML=`<article class="panel padded machine"><h1>Realitats barrejades</h1>
  <p>Ronda ${data.index+1} de 3. Arrossega cada objecte al seu portal, o selecciona’l i toca el portal.</p>
  <div class="sort-items">${items.map(([name,src],i)=>btn(`<img src="${src}" alt="" draggable="false"><span>${name}</span>`,
  'item-'+i,`data-piece="${i}" aria-pressed="${selected===i}" ${data.returned.includes(i)?'disabled':''}`)).join('')}</div>
  <div class="portals">${targets.map(id=>btn(image('portal','','portal-art')+'<span>'+worlds[id]+'</span>','portal-'+id,`data-portal="${id}" ${finished?'disabled':''}`)).join('')}</div>
  <p class="feedback" aria-live="polite">${finished?'Ronda completada. Tots els objectes han tornat al seu món.':feedback||data.returned.length+' / '+items.length+' retornats'}</p>
  ${finished?btn('Continua','sort-next',primary):''}</article>`;
}
function sendObject(index,destination){
  const data=chapter.sort,item=rounds[data.index][index];
  if(!item||data.returned.includes(index))return;
  if(item[2]!==destination){
    feedback='Aquest objecte ve d’un altre món. Torna-ho a provar.';
    selected=index;
    playNotes(theme.wrong);
  } else {
    data.returned.push(index);selected=null;feedback='Objecte retornat al seu univers.';
    playNotes(theme.power);save();
  }
  render();
}

const phases=[
  {left:34,right:67,speed:30,color:'#7be2ad',name:'Energia verda'},
  {left:54,right:77,speed:42,color:'#74cfff',name:'Energia blava'},
  {left:22,right:38,speed:54,color:'#dfa0ff',name:'Energia violeta'},
  {left:64,right:83,speed:55,color:'#ffca77',name:'Energia ambre'},
  {left:12,right:30,speed:56,color:'#85e3dd',name:'Energia turquesa'},
  {left:42,right:59,speed:58,color:'#ff9ec2',name:'Energia rosa'},
  {left:70,right:86,speed:60,color:'#c4b8ff',name:'Energia lila'},
  {left:26,right:41,speed:62,color:'#c3e58d',name:'Energia llima'},
  {left:50,right:64,speed:65,color:'#ffae91',name:'Energia corall'},
  {left:76,right:89,speed:67,color:'#f9dcff',name:'Energia del portal'}
];
function core(){
  const phase=phases[chapter.core];
  view.innerHTML=`<article class="panel padded machine"><h1>Estabilitza el nucli</h1>
    ${image('maquina-asset','Màquina de Regals','core-machine')}
    <p>Fase ${chapter.core+1} de ${phases.length} · ${phase.name}</p>
    <p>Atura l’indicador quan entri a la zona marcada.</p>
    <div class="gauge" style="--left:${phase.left}%;--width:${phase.right-phase.left}%;--energy:${phase.color}"><span class="safe"></span><span id="needle"></span></div>
    <p class="feedback" aria-live="polite">${feedback}</p>
    ${pulse?btn('Atura l’energia','stop',primary):btn(feedback?'Torna-ho a provar':'Activa el nucli','pulse',primary)}
  </article>`;
}
function position(now){
  const phase=phases[chapter.core];
  const path=(now-pulse)/1000*phase.speed%200;
  return path<=100?path:200-path;
}
function stop(){
  if(pulse===null)return;
  const phase=phases[chapter.core],x=position(performance.now());
  pulse=null;
  if(x>=phase.left&&x<=phase.right){
    chapter.core++;save();playNotes(theme.win);
    if(chapter.core===phases.length){chapter.minigames.push('nucli');change('calma');return;}
    feedback='Fase estabilitzada. Activa la següent quan estiguis a punt.';
  } else {
    feedback='L’indicador ha quedat fora de la zona. Prova aquesta fase de nou.';
    playNotes(theme.wrong);
  }
  render();
}
function frame(now){
  if(pulse!==null&&$('needle'))$('needle').style.left=position(now)+'%';
  requestAnimationFrame(frame);
}

function final(){
  view.innerHTML=`<article class="panel finale">${image('tancat','La Patri protegeix el Jan mentre el Tonio vigila el portal tancat','banner')}
  <div class="padded"><p>Capítol 1 completat</p><h1>Continuarà…</h1><h2>Capítol 2 · Realitat 21</h2>
  <p>Objectiu: recuperar el Hulk</p><p class="closed">Portal tancat · Disponible el 21 de desembre</p>
  <div class="actions"><a class="button primary" href="index.html">Torna al calendari</a>${btn('Repeteix el capítol','replay')}</div></div></article>`;
}
function render(){
  if(scenes[chapter.scene]){story();return;}
  delete view.dataset.picture;
  ({explora:explore,circuit,objectes:sorting,nucli:core,final}[chapter.scene]??story)();
}
view.addEventListener('click',event=>{
  const action=event.target.closest('[data-action]')?.dataset.action;
  if(!action||suppressDragClick&&event.detail!==0)return;
  unlockAudio();
  if(action.startsWith('turn-')&&chapter.scene==='circuit'){turn(Number(action.slice(5)));return;}
  if(action.startsWith('item-')&&chapter.scene==='objectes'){if(event.detail===0)selectObject(Number(action.slice(5)));return;}
  if(action.startsWith('portal-')&&chapter.scene==='objectes'){
    if(selected!==null)sendObject(selected,action.slice(7));
    else{feedback='Selecciona primer un objecte.';render();}
    return;
  }
  switch(action){
    case 'next':advance();break;
    case 'close-note':
      $('room-note').hidden=true;room.resume();view.querySelector('[data-room-action]').focus({preventScroll:true});break;
    case 'unlock':if(chapter.investigated.length===clues.length)change('abansCircuit');break;
    case 'hint':hint();break;
    case 'reset-circuit':chapter.circuit.turns=[...circuits[chapter.circuit.index].initial];feedback='';save();render();break;
    case 'circuit-next':
      if(!energized(circuits[chapter.circuit.index],chapter.circuit.turns).solved)break;
      if(chapter.circuit.index===circuits.length-1){chapter.minigames.push('circuit');change('diagnostic');}
      else{chapter.circuit.index++;chapter.circuit.turns=null;save();render();}
      break;
    case 'sort-next':
      if(chapter.sort.returned.length!==rounds[chapter.sort.index].length)break;
      if(chapter.sort.index===rounds.length-1){chapter.minigames.push('objectes');change('presencia');}
      else{chapter.sort.index++;chapter.sort.returned=[];feedback='';save();render();}
      break;
    case 'pulse':pulse=performance.now();feedback='';render();break;
    case 'stop':stop();break;
    case 'replay':
      restartChapter();break;
  }
});

view.addEventListener('pointerdown',event=>{
  suppressDragClick=false;
  const item=event.target.closest('[data-piece]:not(:disabled)');
  if(item&&event.button===0)gesture={id:event.pointerId,index:Number(item.dataset.piece),x:event.clientX,y:event.clientY,item};
});
window.addEventListener('pointermove',event=>{
  if(gesture?.id!==event.pointerId||Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)<9)return;
  if(!gesture.ghost){
    gesture.ghost=gesture.item.querySelector('img').cloneNode();
    gesture.ghost.className='ghost';document.body.append(gesture.ghost);
  }
  gesture.ghost.style.left=event.clientX+'px';gesture.ghost.style.top=event.clientY+'px';
});
function selectObject(index){
  selected=index;feedback='';render();
}
function endDrag(event){
  if(gesture?.id!==event.pointerId)return;
  const move=gesture;gesture=null;
  if(!move.ghost){
    if(event.type==='pointerup'&&chapter.scene==='objectes'&&move.item.contains(event.target))selectObject(move.index);
    return;
  }
  move.ghost.remove();
  suppressDragClick=true;
  const portal=event.type==='pointerup'&&document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-portal]');
  if(portal){unlockAudio();sendObject(move.index,portal.dataset.portal);}
}
window.addEventListener('pointerup',endDrag);
window.addEventListener('pointercancel',endDrag);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&pulse!==null){pulse=null;feedback='El nucli és en pausa. Activa’l quan estiguis a punt.';render();}
});
$('sound').addEventListener('click',()=>{
  progress.sound=!progress.sound;setSound();save();
  if(progress.sound){unlockAudio();playNotes(theme.click);}
  else if(audio)audio.suspend().catch(()=>{});
});
function restartChapter(){
  if(room){room.destroy();room=null;}
  chapter=createChapter();progress.chapters[20]=chapter;
  change('error');
}
$('restart-chapter').addEventListener('click',()=>{
  const started=performance.now();
  if(window.confirm('Vols tornar al principi? Es reiniciarà el progrés d’aquest capítol.')){
    unlockAudio();
    restartChapter();
  } else if(pulse!==null) pulse+=performance.now()-started;
});
if(!opened){
  $('sound').hidden=true;
  view.innerHTML='<article class="panel padded"><h1>Dia 20</h1><p>La finestreta s’obre el 20 de desembre.</p></article>';
} else {
  $('restart-chapter').hidden=false;
  setSound();render();requestAnimationFrame(frame);
}
