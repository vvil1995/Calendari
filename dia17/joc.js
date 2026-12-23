import {cells,distinctLines,clueText,culprits,placedCorrectly} from './motor.mjs?v=2';
import {OPENING,GIFT_CODE} from './config.mjs?v=5';
const $=id=>document.getElementById(id);
const view=$('view');
const query=new URLSearchParams(window.portal24?'?test=1':location.search);
const test=query.get('test')==='1';
const key=test?'inspector17-test':'inspector17';
const rewardKey=test?'opened-17-test':'opened-17';
const base=window.portal24?new URL('dia17/art/',document.baseURI).href:'dia17/art/';
const escape=value=>String(value??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const image=(name,alt='',cls='')=>`<img class="${cls}" src="${base}${name}.webp" alt="${escape(alt)}">`;
const button=(name,action,style='',disabled=false)=>`<button data-action="${action}" class="${style}" ${disabled?'disabled':''}>${name}</button>`;
const files={crew:['patri','hulk','jan'],victims:['victor-0','victor-1','victor-2']};
const hulkLines=[
 'Patri, el Víctor torna a ser la víctima. Comença a ser preocupant.',
 'Jo només he ensumat les proves. Que quedi clar a l’acta.',
 'Si trobes galetes al mapa, són proves. Guarda-me-les.',
 'L’aurèola és seva, però la lupa la porto jo.',
 'He interrogat el mobiliari. Cap cadira ha volgut declarar.',
 'La meva coartada és que portava aquesta gavardina. És oficial.',
 'No descartem ningú. Bé, el sofà pot marxar.',
 'Pren nota, Patri. Aquest fantasma té molt mala memòria.',
 'Investigar amb quatre potes té avantatges. Puc marcar quatre pistes alhora.',
 'He tornat a obrir l’arxiu del Víctor. Ja té pestanya pròpia.'
];
const ghostLines=[
 'Un altre cop? Però si acabava de ressuscitar!',
 'Ho veia tot. Llàstima que tenia els ulls tancats.',
 'En el proper cas demano un paper de menys risc.',
 'Si em poseu una aurèola més gran, potser recordaré alguna cosa.',
 'Quan acabis, em pots avisar? He de tornar a la meva escena.',
 'De moment l’avantatge és que no he de pagar abric.',
 'A l’acta hi podeu posar que he caigut amb molta dignitat.',
 'M’han dit que podia improvisar. M’he pres el paper massa al peu de la lletra.',
 'Són gajes de l’ofici. Al pròxim capítol torno a fitxar.',
 'A la tercera va la vençuda. Espera, quants casos portem?'
];
let data, current, page='home', selected=null, drag=null, suppressUntil=0, notice='', hinted=null, marking=false;
let progress=load();
const solved=new Set(progress.solved);

function load(){
  try{
    const p=JSON.parse(localStorage.getItem(key))??{};
    return {solved:Array.isArray(p.solved)?p.solved:[],active:Number.isInteger(p.active)?p.active:1,drafts:p.layout===2?p.drafts??{}:{}};
  }catch{return {solved:[],active:1,drafts:{}};}
}
function reward(){
  return Array.from({length:10},(_,i)=>i+1).every(i=>solved.has(i));
}
function save(){
  progress.solved=[...solved];
  try{
    localStorage.setItem(key,JSON.stringify({...progress,layout:2}));
    if(reward())localStorage.setItem(rewardKey,'1');
  }catch{ /* The current session remains available. */ }
}
function allowed(id){return test||solved.has(id)||id===1||(id<=10?solved.has(id-1):reward());}
function nextCase(){return data.find(m=>allowed(m.id)&&!solved.has(m.id))?.id??1;}
function draft(){
  return progress.drafts[current.id]??={positions:Array(current.people.length).fill(null),notes:[],undo:[]};
}
function write(html){view.innerHTML=html;}
function go(where){
  page=where;selected=null;notice='';hinted=null;marking=false;render();
  window.scrollTo(0,0);
}
function openCase(id){
  if(!allowed(id)||!data[id-1])return;
  current=data[id-1];progress.active=id;save();go('case');
}
function character(index){
  const p=current.people[index];
  return index===0?files.victims[(current.id-1)%3]:'sospitos-'+p.sprite;
}
function home(){
  write(`<section class="panel home">
  <h1>Inspector Hulk <span>Qui ha matat el Víctor?</span></h1>
  <img id="local-cover" class="cover" src="portada17.webp" alt="Portada d’Inspector Hulk" hidden>
  <div id="cover-fallback" class="cover-fallback">${files.crew.map(name=>image(name)).join('')}</div>
  <div class="body">
    <p>Resol els deu primers casos per convertir-te en Detectiu Suprema.</p>
    <button class="gold play" data-action="continue"><img id="local-play" src="jugar17.webp" alt="" hidden><span>Jugar</span></button>
    <div class="actions">${button(image('carpeta','','icon')+' Tria un cas','selector')}${reward()?button('Veure el regal','gift'):''}</div>
  </div></section>`);
  for(const [id,fallback] of [['local-cover','cover-fallback'],['local-play',null]]){
    const art=$(id);
    art.decode().then(()=>{
      if(!art.isConnected)return;
      art.hidden=false;
      if(fallback)$(fallback).hidden=true;
      else art.nextElementSibling.className='sr';
    }).catch(()=>{});
  }
}
function selector(){
  write(`<section class="panel body"><h1>Arxiu d’investigacions</h1><p>${solved.size}/50 casos resolts</p>
  <div class="actions">${button('Continua','continue','gold')}${reward()?button('Veure el regal','gift'):''}</div>
  ${Array.from({length:5},(_,i)=>{
    const start=i*10+1, end=start+9;
    return `<details ${progress.active>=start&&progress.active<=end?'open':''}><summary>Casos ${start}–${end}</summary>
    <div class="case-list">${data.slice(start-1,end).map(c=>button(`<strong>${c.id}.</strong> ${escape(c.title)}`,'case-'+c.id,solved.has(c.id)?'solved':'',!allowed(c.id))).join('')}</div></details>`;
  }).join('')}</section>`);
}
function boardAndRooms(){
  const m=current,d=draft(),free=new Set(cells(m));
  let content=`<span aria-hidden="true"></span>${Array.from({length:m.w},(_,i)=>`<span class="coord">${String.fromCharCode(65+i)}</span>`).join('')}`;
  for(const [i,room] of m.rooms.entries()){
    if(i%m.w===0)content+=`<span class="coord">${Math.floor(i/m.w)+1}</span>`;
    const object=m.objects.find(o=>o.at===i),person=d.positions.indexOf(i);
    const borders=[['north',i-m.w],['south',i+m.w],['west',i%m.w?i-1:-1],['east',i%m.w<m.w-1?i+1:-1]]
      .filter(([,other])=>m.rooms[other]!==room).map(([dir])=>dir).join(' ');
    const coord=String.fromCharCode(65+i%m.w)+(1+Math.floor(i/m.w));
    if(object)content+=`<div class="square room-${room} ${borders}" aria-label="${coord} · ${escape(object.name)}">${image('obj-'+object.sprite,object.name)}</div>`;
    else{
      const name=person===-1?'':m.people[person].name;
      const marks=d.marks?.[i]??[];
      const names=marks.map(index=>m.people[index].name);
      const thumbnails=marks.length?`<span class="candidates" style="--marks:${Math.min(4,Math.max(2,marks.length))}" aria-hidden="true">${marks.map(index=>image(character(index))).join('')}</span>`:'';
      content+=`<button class="square room-${room} ${borders} ${person===selected&&selected!==null?'selected':''}" data-cell="${i}" ${person>=0?`data-person="${person}"`:''}
      aria-label="${coord} · ${escape(m.names[room])}${name?' · '+escape(name):''}${names.length?' · Possibles: '+escape(names.join(', ')):''}" ${free.has(i)?'':'disabled'}>${person<0?'':image(character(person),name)}${thumbnails}</button>`;
    }
  }
  return `<div class="board-and-rooms"><div class="map" style="--cols:${m.w}">${content}</div><div class="rooms">${m.names.map((n,i)=>`<span class="room-${i}">${escape(n)}</span>`).join('')}</div></div>`;
}
function clueOrder(){
  const indices=current.clues.map((_,i)=>i);
  return [...indices.filter(i=>current.clues[i].guide),...indices.filter(i=>!current.clues[i].guide)];
}
function notebook(){
  const notes=draft().notes;
  return `<section id="notebook" class="paper body"><h2>${image('quadern','','icon')} Quadern d’investigació</h2>
  <p class="evidence">El culpable era a la mateixa habitació que el Víctor.${current.evidence?' '+escape(clueText(current,current.evidence)):''}</p>
  ${current.id<=7?`<p class="small">Comença per les pistes de dalt. Quan col·loquis un personatge, descarta la seva fila i columna per als altres.</p>`:''}
  <ol>${clueOrder().map(i=>`<li class="${hinted===i?'hinted':''}"><label><input type="checkbox" data-note="${i}" ${notes.includes(i)?'checked':''}><span>${escape(clueText(current,current.clues[i]))}</span></label></li>`).join('')}</ol>
  <details><summary>Com es llegeix el mapa</summary><p>Com a màxim hi ha un personatge per fila i per columna, inclòs el Víctor. Les caselles amb objectes estan ocupades. Les habitacions tenen colors diferents. Les files es llegeixen de dalt a baix i les columnes, d’esquerra a dreta. «Al costat» vol dir una casella horitzontal o vertical, encara que sigui en una altra habitació. Sense diagonals. La distància és la suma dels passos horitzontals i verticals.</p></details>
  </section>`;
}
function caseScreen(){
  const m=current,d=draft();
  const filled=d.positions.filter(p=>p!==null).length;
  write(`<section class="panel"><div class="body case-top" style="--scene:url('${base}escena-${m.background}.webp')">
  <div class="actions">${button('← Arxiu','selector')}${button('Quadern','notebook')}</div>
  <p>${escape(m.scene)} · Cas ${m.id}${solved.has(m.id)?' · Resolt':''}</p><h1>${escape(m.title)}</h1><p>${escape(m.story)}</p>
  <details class="dialogues"><summary>Què en diu l’equip?</summary>
  <p>${image('hulk','','portrait')} <strong>Hulk</strong> ${escape(hulkLines[(m.id-1)%10])}</p>
  <p>${image('fantasma','','portrait')} <strong>Víctor</strong> ${escape(ghostLines[(m.id-1)%10])}</p></details>
  </div><div class="body work">
  <p class="counter">${filled}/${m.people.length} personatges al mapa</p>
  <p class="small">Un personatge per fila i per columna, inclòs el Víctor.</p>
  <div class="actions"><button class="mark-mode" data-action="mark-mode" aria-pressed="${marking}">Marques de prova</button></div>
  <p id="mark-help" class="small" hidden>Selecciona un personatge i toca les caselles possibles. Torna a tocar una marca amb el mateix personatge per treure-la.</p>
  ${boardAndRooms()}<div class="people">${m.people.map((p,i)=>`<button data-person="${i}" data-tray="1" class="${selected===i?'selected':''}" aria-pressed="${selected===i}">
    ${image(character(i),'')}<span>${escape(p.name)}${i===0?'<small>Víctima</small>':''}</span></button>`).join('')}</div>
  <p class="small">Arrossega un personatge al mapa o selecciona’l i toca una casella.</p>
  <div class="actions">${button('Desfés','undo','',!d.undo.length)}${button('Treure del mapa','remove','',selected===null||d.positions[selected]===null)}
    ${button('Reinicia','reset')}${button(image('jan','','icon')+' Ajuda del Jan','hint')}${button(image('lupa','','icon')+' Acusa','accuse','gold',filled!==m.people.length)}</div>
  <p id="feedback" role="status">${escape(notice)}</p>
  ${notebook()}</div></section>`);
}
function result(){
  write(`<section class="panel body result">${image('fantasma','Víctor fantasma','result-art')}<h1>Cas resolt!</h1>
    <p>${escape(current.title)}</p><p>El Víctor ja està ressuscitant per al proper cas.</p>
    <p>${solved.size}/50 casos resolts</p>
    <div class="actions">${button('Següent cas','continue','gold')}${button('Torna a l’arxiu','selector')}${reward()?button('Veure el regal','gift'):''}</div></section>`);
}
function gift(){
  write(`<section class="panel">${image('celebracio','La família celebra el títol de la Patri','cover')}<div class="body">
  <h1>${image('medalla','','icon')} Detectiu Suprema!</h1><p>Has resolt els deu primers casos. El Hulk t’atorga la medalla i el Jan ja té quaranta expedients més preparats.</p>
  <div class="lock">${image('candau','','lock-art')}<span>Codi del candau</span><strong>${escape(GIFT_CODE)}</strong></div>
  <div class="actions">${button('Continua investigant','continue','gold')}${button(image('carpeta','','icon')+' Tria un cas','selector')}<a href="${test?'index.html?test=1':'index.html'}">Torna al calendari</a></div>
  </div></section>`);
}
function render(){
  ({home,selector,case:caseScreen,result,gift}[page])();
}
function updateBoard(){
  const old=view.querySelector('.board-and-rooms');
  if(old){old.outerHTML=boardAndRooms();}
  const d=draft();
  for(const el of view.querySelectorAll('[data-tray]')){
    const active=Number(el.dataset.person)===selected;
    el.classList.toggle('selected',active);el.setAttribute('aria-pressed',String(active));
  }
  const filled=d.positions.filter(p=>p!==null).length;
  view.querySelector('.counter').textContent=filled+'/'+current.people.length+' personatges al mapa';
  for(const [action,disabled] of [['undo',!d.undo.length],['remove',selected===null||d.positions[selected]===null],['accuse',filled!==current.people.length]])
    view.querySelector(`[data-action="${action}"]`).disabled=disabled;
  view.querySelector('[data-action="mark-mode"]').setAttribute('aria-pressed',String(marking));
  $('mark-help').hidden=!marking;
  $('feedback').textContent=notice;
}
function remember(d){
  d.undo.push({positions:d.positions,marks:d.marks});
  if(d.undo.length>80)d.undo.shift();
}
function mark(person,at){
  const d=draft();
  const previous=d.marks?.[at]??[];
  const next=previous.includes(person)?previous.filter(index=>index!==person):[...previous,person];
  remember(d);
  d.marks={...d.marks};
  if(next.length)d.marks[at]=next;
  else delete d.marks[at];
  notice='';save();updateBoard();
}
function place(person,at){
  if(marking&&at!==null){mark(person,at);return;}
  const d=draft();
  if(d.positions[person]===at)return;
  const next=[...d.positions];
  const old=next.indexOf(at);
  if(at!==null&&old>=0)next[old]=next[person];
  next[person]=at;
  if(!distinctLines(current,next)){
    notice='Aquesta jugada deixaria dos personatges a la mateixa fila o columna.';
    $('feedback').textContent=notice;
    return;
  }
  remember(d);
  d.positions=next;selected=null;notice='';
  save();updateBoard();
}
view.addEventListener('pointerdown',event=>{
  if(page!=='case'||event.button!==0)return;
  const piece=event.target.closest('[data-person]');
  if(piece)drag={id:event.pointerId,person:Number(piece.dataset.person),x:event.clientX,y:event.clientY};
});
window.addEventListener('pointermove',event=>{
  if(!drag||drag.id!==event.pointerId||Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<11)return;
  if(!drag.sprite){
    drag.sprite=new Image();
    drag.sprite.src=base+character(drag.person)+'.webp';
    drag.sprite.className='drag-sprite';drag.sprite.alt='';
    document.body.append(drag.sprite);
  }
  drag.sprite.style.left=event.clientX+'px';
  drag.sprite.style.top=event.clientY+'px';
});
window.addEventListener('pointerup',event=>{
  if(!drag||drag.id!==event.pointerId)return;
  const move=drag;drag=null;move.sprite?.remove();
  if(Math.hypot(event.clientX-move.x,event.clientY-move.y)<11)return;
  const target=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-cell]:not(:disabled)');
  suppressUntil=performance.now()+350;
  if(target)place(move.person,Number(target.dataset.cell));
});
window.addEventListener('pointercancel',()=>{drag?.sprite?.remove();drag=null;});
view.addEventListener('change',event=>{
  if(!event.target.matches('[data-note]'))return;
  const d=draft(),i=Number(event.target.dataset.note);
  d.notes=event.target.checked?[...new Set([...d.notes,i])]:d.notes.filter(n=>n!==i);
  save();
});
view.addEventListener('click',event=>{
  if(performance.now()<suppressUntil)return;
  const cell=event.target.closest('[data-cell]:not(:disabled)');
  if(cell){
    if(selected!==null){place(selected,Number(cell.dataset.cell));return;}
    if(cell.dataset.person!==undefined){selected=Number(cell.dataset.person);updateBoard();}
    return;
  }
  const person=event.target.closest('[data-tray]');
  if(person){
    const i=Number(person.dataset.person);selected=selected===i?null:i;updateBoard();return;
  }
  const action=event.target.closest('[data-action]')?.dataset.action;
  if(action?.startsWith('case-')){openCase(Number(action.slice(5)));return;}
  switch(action){
    case 'selector':go('selector');break;
    case 'continue':openCase(page==='home'&&allowed(progress.active)&&!solved.has(progress.active)?progress.active:nextCase());break;
    case 'gift':if(reward()||test)go('gift');break;
    case 'notebook':$('notebook').scrollIntoView();break;
    case 'mark-mode':marking=!marking;notice='';updateBoard();break;
    case 'remove':if(selected!==null)place(selected,null);break;
    case 'undo':{
      const d=draft();if(d.undo.length){
        const previous=d.undo.pop();
        d.positions=previous.positions??previous;
        d.marks=previous.marks;
        selected=null;notice='';save();updateBoard();
      }
      break;
    }
    case 'reset':$('reset-dialog').returnValue='cancel';$('reset-dialog').showModal();break;
    case 'hint':{
      const mark=draft().notes;
      const all=clueOrder();
      const unmarked=all.filter(i=>!mark.includes(i));
      const pool=unmarked.length?unmarked:all;
      const ordered=pool.filter(i=>['object','row','col','room','next','line','column'].includes(current.clues[i].k));
      const options=ordered.length?ordered:pool;
      hinted=options[(options.indexOf(hinted)+1)%options.length];
      notice='Jan: «Prova de creuar la pista '+(hinted+1)+' amb les altres pistes d’aquest personatge.»';
      const open=view.querySelector('.dialogues').open;caseScreen();view.querySelector('.dialogues').open=open;
      view.querySelector('.hinted')?.scrollIntoView({block:'nearest'});
      break;
    }
    case 'accuse':{
      $('accuse-form').elements.suspect.innerHTML='<option value="">Tria un sospitós</option>'+current.people.slice(1).map((p,i)=>`<option value="${i+1}">${escape(p.name)}</option>`).join('');
      $('accusation').returnValue='cancel';$('accusation').showModal();break;
    }
  }
});
$('reset-dialog').addEventListener('close',()=>{
  if($('reset-dialog').returnValue==='confirm'){delete progress.drafts[current.id];save();go('case');}
});
$('accusation').addEventListener('close',()=>{
  if($('accusation').returnValue!=='confirm')return;
  const accused=Number($('accuse-form').elements.suspect.value),positions=draft().positions;
  const guilty=culprits(current,positions);
  if(!placedCorrectly(current,positions)||guilty.length!==1||guilty[0]!==accused){
    notice='El mapa i l’acusació encara no encaixen amb totes les pistes.';updateBoard();return;
  }
  if(window.portal24)return window.portal24.end(true);
  const earned=reward();
  solved.add(current.id);delete progress.drafts[current.id];save();
  go(!earned&&reward()?'gift':'result');
});
async function init(){
  if(test)$('back').href='index.html?test=1';
  if(!test&&Date.now()<Date.parse(OPENING)){
    write('<section class="panel body"><h1>Inspector Hulk</h1><p>L’arxiu s’obre el 17 de desembre.</p></section>');return;
  }
  try{
    const response=await fetch('dia17/casos.json?v=6');
    if(!response.ok)throw Error('Casos');
    data=await response.json();
    if(data.length!==50)throw Error('Casos');
    if(window.portal24){data=[window.portal24.mystery];return openCase(1);}
    if(test&&query.get('premi')==='1')go('gift');
    else if(test&&query.has('cas')&&data[Number(query.get('cas'))-1])openCase(Number(query.get('cas')));
    else render();
  }catch{write('<section class="panel body"><p>No s’ha pogut obrir l’arxiu. Torna a carregar la pàgina.</p></section>');}
}
init();
