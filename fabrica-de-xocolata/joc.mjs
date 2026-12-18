import {OPENING,GIFT_CODE,levels,rules,chocolate,molds,fillings,toppings} from './nivells.mjs?v=4';
import {createRun,target,choose,refill,dispatch,discard,catchHulk,tick,tankCapacity} from './motor.mjs?v=4';

const $ = id => document.getElementById(id);
const view = $('view');
const query = new URLSearchParams(location.search);
const test = query.get('test') === '1';
const key = test ? 'xocolata19-test' : 'xocolata19';
const rewardKey = test ? 'opened-19-test' : 'opened-19';
const preview = test && query.get('premi') === '1';
const opened = test || Date.now() >= Date.parse(OPENING);
const art = (name,alt='',cls='') => `<img class="${cls}" src="art/${name}.webp?v=2" alt="${alt}" draggable="false">`;
const button = (label, action, attrs='') => `<button type="button" data-action="${action}" ${attrs}>${label}</button>`;
const primary = 'class="primary"';
const types = {chocolate,mold:molds,filling:fillings,topping:toppings};
const station = {chocolate:['Dipòsits','diposit'],mold:['Motlles','maquina'],filling:['Farciments','food-0'],topping:['Decoració','food-8'],
  cool:['Refredament','fred'],belt:['Cinta transportadora','cinta'],transit:['Cinta transportadora','cinta'],pack:['Empaquetatge','capsa']};
const janLines = [
  'Sóc el director, però encara em cal un tamboret per veure les comandes.',
  'Tres xocolates. El Víctor ha promès que aquesta vegada no les confondrà.',
  'Els farciments són secrets. Sobretot per al control de qualitat del Hulk.',
  'El crocant és per decorar. El soroll també ens estalvia el timbre.',
  'Dues comandes! El Víctor ja ha posat cara de repartidor professional.',
  'El Hulk diu que olorar la safata és part del protocol.',
  'Si el bombó encara és calent, el Víctor només hi embalarà un bassal.',
  'El Víctor ha dit «urgent». Ara fins i tot corre la cinta.',
  'Seguiu el patró de la capsa. He fet el plànol amb llapis de colors.',
  'Avui tanquem per Nadal. Quan surti l’última capsa, jo apagaré la fàbrica.'
];

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.version === 1) return saved;
  } catch { /* Start with a new shift. */ }
  return {version:1,unlocked:1,complete:false,best:0,sound:true,run:null};
}
const state = preview ? {version:1,unlocked:1,complete:false,best:0,sound:true,run:null} : load();
let run = state.run;
let page = '';
let active = false;
let last = performance.now();
let lastSave = last;
let audio;
let gesture;

function save() {
  if (preview || !opened) return;
  state.run = run;
  try {
    localStorage.setItem(key,JSON.stringify(state));
    if (state.complete) localStorage.setItem(rewardKey,'1');
  } catch { /* The shift can still be played in this tab. */ }
}

function sound(kind) {
  if (!state.sound) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(()=>{});
    const tunes = {tap:[330],send:[470,630],wrong:[195,145],hulk:[270,500],win:[392,523,659,784]};
    tunes[kind].forEach((frequency,i)=>{
      const oscillator = audio.createOscillator(), gain = audio.createGain(), start=audio.currentTime+i*.09;
      oscillator.type='sine'; oscillator.frequency.value=frequency;
      gain.gain.setValueAtTime(.055,start);
      gain.gain.exponentialRampToValueAtTime(.001,start+.16);
      oscillator.connect(gain);gain.connect(audio.destination);
      oscillator.start(start);oscillator.stop(start+.17);
    });
  } catch { /* The game is also playable without audio. */ }
}
function setSound() {
  $('sound').textContent = state.sound ? 'So activat' : 'So silenciat';
  $('sound').setAttribute('aria-pressed',String(state.sound));
}
function go(next) {
  gesture?.ghost?.remove();
  gesture=null;
  page=next;
  active=next==='play';
  last=performance.now();
  ({home,levels:selector,brief,recipe:recipePreview,pause,play,result,gift}[next])();
  if (next!=='play') window.scrollTo(0,0);
}

function home() {
  view.innerHTML = `<article class="panel">
  <img id="cover19" class="hero" hidden src="portada19.webp" alt="La fàbrica de xocolata del Jan">
  ${art('fabrica','La Patri, el Jan, el Víctor i el Hulk dins de la fàbrica','hero fallback-cover')}
  <div class="padded"><h1>La fàbrica de xocolata del Jan</h1>
  <p>Aprèn les receptes de la fàbrica i després prepara les comandes de Nadal.</p>
  <div class="actions">${button('<img id="play19" class="play-art" src="jugar19.webp" alt="" hidden><span>Jugar</span>','start',primary)}
  ${button('Nivells','levels')}${state.complete?button('Veure el regal','gift')+button('Mode infinit','endless'):''}</div></div></article>`;
  $('cover19').decode().then(()=>{
    if (!$('cover19')) return;
    $('cover19').hidden=false;
    view.querySelector('.fallback-cover').hidden=true;
  }).catch(()=>{});
  $('play19').decode().then(()=>{if($('play19'))$('play19').hidden=false;}).catch(()=>{});
}

function selector() {
  view.innerHTML = `<article class="panel padded"><h1>Nivells</h1>
  <p>${state.complete?10:state.unlocked-1} de 10 nivells superats</p>
  <div class="levels">${levels.map((level,i)=>button(i+1,'level-'+(i+1),`aria-label="Nivell ${i+1}: ${level.title}" ${!test&&i+1>state.unlocked?'disabled':''}`)).join('')}</div>
  <div class="actions">${button('Torna a la fàbrica','home')}${state.complete?button('Mode infinit','endless',primary):''}</div></article>`;
}

function dialogue(name,image,text) {
  return `<div class="dialogue">${art(image)}<p><strong>${name}</strong> · ${text}</p></div>`;
}

function brief() {
  const level=levels[run.level-1];
  view.innerHTML=`<article class="panel padded">
  <p>${level?'Nivell '+run.level:'Mode infinit'}</p><h1>${level?.title??'La fàbrica no tanca'}</h1>
  ${dialogue('Jan','jan',level?janLines[run.level-1]:'Fem capses fins que s’acabi el torn. Cada enviament et dona deu segons més!')}
  ${run.level===6?dialogue('Hulk','hulk','Aquesta safata està sota la meva vigilància. Sobretot la part de sobre.'):''}
  <p>${level?.objective??'Completa comandes per allargar el torn i batre el teu rècord.'}</p>
  <p>${run.level<=4?'Pràctica sense temps · '+level.sizes.length+' receptes':Math.ceil(run.time)+' segons '+(level?'· '+level.sizes.length+' comandes':'· Rècord de '+state.best+' comandes')}</p>
  <div class="actions">${button(run.level<=4?'Veure la recepta':'Comença el torn','resume',primary)}${button('Nivells','levels')}</div></article>`;
}

function pause() {
  view.innerHTML=`<article class="panel padded"><h1>Torn en pausa</h1>
  <p>${run.level<=4?run.served+' receptes completades':Math.ceil(run.time)+' segons · '+run.served+' comandes enviades'}</p>
  <div class="actions">${button('Continua','resume',primary)}${button('Nivells','levels')}${button('Reinicia el torn','restart')}</div></article>`;
}

function bonbon(piece,empty=false) {
  const shapes=['M32 55C7 37 2 24 11 15c7-8 17-6 21 3 6-9 15-11 22-3 9 10 3 23-22 40Z',
    'M32 5l8 17 19 3-14 14 4 20-17-10-17 10 4-20L5 25l19-3Z','M12 8h40q5 0 5 5v38q0 5-5 5H12q-5 0-5-5V13q0-5 5-5Z',
    'M32 6a26 26 0 1 1 0 52 26 26 0 0 1 0-52Z'];
  const colors=['#47251d','#92552f','#f3d9a1'];
  const color=empty?'#714d30':colors[piece.chocolate]??'#a46942';
  const decor=[
    '<path d="M22 24l4-3m11 1l4 4m-9 8l5-3m-12 8l5 2" stroke="#43221a" stroke-width="3"/>',
    '<path d="M22 24h1m8-5h1m7 7h1m-15 8h1m11-1h1m-6 8h1" stroke="#ffce80" stroke-width="4"/>',
    '<path d="M23 23l3 2m4-6l3 3m5 4l3 1m-16 7l4 1m6 3l3 2" stroke="#fff4dd" stroke-width="3"/>',
    '<circle cx="23" cy="27" r="3" fill="#ff718b"/><circle cx="39" cy="25" r="3" fill="#79d3c4"/><circle cx="33" cy="38" r="3" fill="#f3bb5b"/><circle cx="25" cy="37" r="2" fill="#91bcec"/>',
    '<path d="M20 27l20-8M19 37l27-11M25 43l18-7" stroke="#fff4d8" stroke-width="3"/>'
  ];
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="${shapes[piece.mold??3]}" fill="${color}" stroke="#c89562" stroke-width="2"/><path d="M21 19q8-5 16-3" stroke="#ffdeb4" stroke-opacity=".48" stroke-width="3" fill="none" stroke-linecap="round"/>${piece.filling!=null&&piece.topping==null?'<circle cx="32" cy="33" r="7" fill="#deb285" stroke="#ffe2a8" stroke-width="2"/>':''}${decor[piece.topping]??''}</svg>`;
}

function ingredientArt(stage,i) {
  return stage==='mold'?bonbon({mold:i},true):art('food-'+(i+{chocolate:10,filling:0,topping:5}[stage]));
}

function finishedChocolate(item,alt='') {
  return `<span class="finished-chocolate">${art('bombo-'+item.chocolate+'-'+item.mold,alt)}
    ${item.topping!==null?art('food-'+(item.topping+5),'','finished-decoration'):''}</span>`;
}

function recipePreview() {
  const order=target(run);
  const item=order.recipe[order.done];
  const name='Bombó de xocolata '+chocolate[item.chocolate].toLowerCase()+' amb forma de '+molds[item.mold].toLowerCase();
  const ingredients=Object.entries(types).filter(([stage])=>item[stage]!==null);
  const terms=ingredients.map(([stage,names])=>
    `<span class="recipe-term">${ingredientArt(stage,item[stage])}<small>${names[item[stage]]}</small></span>`);
  view.innerHTML=`<article class="panel padded recipe-preview">
  <p>Nivell ${run.level} · Recepta ${run.served+1} de ${levels[run.level-1].sizes.length}</p>
  <h1>Fem un bombó?</h1><h2>${name}</h2>
  <div class="recipe-result">${finishedChocolate(item,name)}</div>
  <div class="recipe-equation">${terms.join('<span class="recipe-sign">+</span>')}
    <span class="recipe-sign">=</span><span class="recipe-term recipe-final">${finishedChocolate(item)}<small>Bombó acabat</small></span>
  </div>
  <div class="actions">${button('Fem-lo!','prepare',primary)}${button('Nivells','levels')}</div>
  </article>`;
}

function ticket(order) {
  const item=order.recipe[order.done];
  const ingredients=Object.entries(types).filter(([stage])=>item[stage]!==null);
  const description=ingredients.map(([stage,names])=>names[item[stage]]).join(', ');
  const name=run.level<=4?'Recepta':order.recipe.length>1?'Capsa':'Comanda';
  const picture=ingredients.map(([stage,names])=>
    `<span class="${run.level<=4&&stage===run.stage?'recipe-step':''}" title="${names[item[stage]]}">${ingredientArt(stage,item[stage])}</span>`).join('');
  const pattern=order.recipe.length>1?`<span class="pattern" aria-hidden="true">${order.recipe.map((piece,i)=>
    `<span class="${i<order.done?'done':i===order.done?'current':''}">${bonbon(piece)}</span>`).join('')}</span>`:'';
  return button(`<strong>${name} ${order.id+1}${order.recipe.length>1?' · '+(order.done+1)+'/'+order.recipe.length:''}</strong>
    <span class="recipe-art" aria-hidden="true">${picture}</span>${pattern}${order.priority?`<small class="urgent" data-urgent="${order.id}"></small>`:''}`,
    'order-'+order.id,`class="ticket" aria-pressed="${order.id===run.selected}" aria-label="${name} ${order.id+1}. ${description}"`);
}

function choices() {
  if (types[run.stage]) {
    const stage=run.stage;
    return `<div class="choices">${types[stage].map((name,i)=>{
      if(stage==='chocolate'&&run.level===1&&i!==target(run).recipe[0].chocolate)return '';
      const image=ingredientArt(stage,i);
      if(stage==='chocolate'&&rules(run.level).tanks){
        const units=run.tanks[i];
        return button(image+name+`<small>${units?units+'/'+tankCapacity:'Reomple'}</small>`,(units?'pick-':'refill-')+i,'class="tile"');
      }
      return button(image+name,'pick-'+i,'class="tile"');
    }).join('')}</div>`;
  }
  if (run.stage==='cool') return `<div>Refredant… <strong id="stage-time"></strong><progress id="cold-progress" max="2.6" aria-label="Refredament"></progress></div>`;
  if (run.stage==='transit') return '<div>El bombó es mou per la cinta<div class="belt"></div></div>';
  if (run.stage==='belt') return button(art('cinta','','station-art')+'Envia per la cinta','ship','class="station-action drop-target" id="drop"');
  return button(art('capsa','','station-art')+(run.level<=4?'Acaba el bombó':'Empaqueta'),'ship','class="station-action drop-target" id="drop"');
}

function play() {
  view.innerHTML = `<section class="desk">
    <div class="meter"><strong>${run.level===11?'Infinit':'Nivell '+run.level}</strong><strong id="clock" ${run.level<=4?'hidden':''}></strong>
    <span>${run.served}${run.level===11?'': '/'+levels[run.level-1].sizes.length} ${run.level<=4?'receptes':'comandes'}</span>${button('Pausa','pause')}</div>
    <progress id="timer" ${run.level<=4?'hidden':''} max="${run.level===11?115:levels[run.level-1].time}" aria-label="Temps restant"></progress>
    <div class="orders" aria-label="Comandes actives">${run.orders.map(ticket).join('')}</div></section>
  <section class="bench">
    <div class="bench-head">${art(station[run.stage][1])}<h2>${station[run.stage][0]}</h2>${art('patri','Patri','worker')}</div>
    ${run.hulkUntil!==null?button(art('hulk-furtiu')+'<span><strong>El Hulk vol endur-se el bombó!</strong><small>Toca’l ara · <span id="hulk-time"></span></small></span>','hulk','class="hulk" id="hulk-alert"'):''}
    <div class="production">
      <div id="tray" class="tray ${['belt','pack'].includes(run.stage)?'drag-ready':''}">
      ${run.piece?(run.level<=4&&run.stage==='pack'?finishedChocolate(run.piece):bonbon(run.piece)):'<span>Safata buida</span>'}</div>
      ${choices()}
    </div>
  </section>
  <div class="meter"><span>${run.level<=4?'Pràctica · sense temps':'Ratxa perfecta: '+run.combo}</span>${button('Descarta el bombó','discard',run.piece?'':'disabled')}</div>
  ${['belt','pack'].includes(run.stage)?'<p class="drag-help">Toca l’estació o arrossega-hi el bombó.</p>':''}
  <p class="feedback" role="status">${run.notice.startsWith('Hulk,')?art('hulk-enxampat','','caught'):''}${run.notice}</p>`;
  clocks();
}

function clocks() {
  if (!$('clock')) return;
  $('clock').textContent = Math.ceil(run.time)+' s';
  $('timer').value = run.time;
  if ($('hulk-time')) $('hulk-time').textContent=Math.max(0,Math.ceil(run.hulkUntil-run.elapsed))+' s';
  if ($('stage-time')) {
    const remaining = Math.max(0,run.readyAt-run.elapsed);
    $('stage-time').textContent = remaining.toFixed(1)+' s';
    $('cold-progress').value = 2.6-remaining;
  }
  for(const node of view.querySelectorAll('[data-urgent]')) {
    const order=run.orders.find(order=>order.id===Number(node.dataset.urgent));
    const remaining=Math.ceil(order.deadline-run.elapsed);
    node.textContent=remaining>0?'Urgent · '+remaining+' s':'Marge exprés esgotat';
  }
}

function result() {
  const win=run.outcome==='won';
  const infinite=run.level===11;
  view.innerHTML=`<article class="panel padded"><h1>${win?(run.level<=4?'Pràctica completada!':'Torn completat!'):'Fi del torn'}</h1>
  ${dialogue('Víctor','victor',win&&run.level<=4?'Ja tens la recepta dominada. Anem a la següent!':win?'L’última capsa ja és a la furgoneta. Enviament fet!':
  infinite?'Apuntem el resultat al llibre de rècords. La cinta encara té corda!':'Se’ns ha fet tard. Preparem una altra fornada, que sabem per on començar.')}
  <p>${run.served} ${run.level<=4?'receptes completades':'comandes enviades · '+run.pieces+' bombons empaquetats'}${infinite?' · Rècord: '+state.best:''}</p>
  <div class="actions">${win?button(run.level===10?'Veure el regal':'Nivell següent',run.level===10?'gift':'next',primary):
  button(infinite?'Torna-ho a provar':'Repeteix el nivell','restart',primary)}${button('Nivells','levels')}</div></article>`;
}

function gift() {
  view.innerHTML=`<article class="panel">${art('celebracio','La família celebra el títol de la Patri dins la fàbrica','hero')}
  <div class="padded"><h1>Mestra Xocolatera!</h1>
  <p>Patri, has completat els deu nivells. T’has guanyat una capsa dels teus bombons preferits.</p>
  <p>Codi del candau</p><p class="code">${GIFT_CODE}</p>
  <div class="actions">${button('Mode infinit','endless',primary)}${button('Nivells','levels')}<a href="../index.html">Torna al calendari</a></div>
  <p>Rècord personal: ${state.best} comandes</p></div></article>`;
}

function finish() {
  if (run.outcome==='won') {
    state.unlocked=Math.max(state.unlocked,Math.min(10,run.level+1));
    if(run.level===10) state.complete=true;
    sound('win');
  }
  if (run.level===11) state.best=Math.max(state.best,run.served);
  save();
  go('result');
}

function changeLevel(level) {
  if (level===11 ? !(state.complete||preview) : !Number.isInteger(level)||level<1||level>10||(!test&&level>state.unlocked)) return;
  run=createRun(level);
  save();
  go('brief');
}

function act(action) {
  if (action.startsWith('level-')) {changeLevel(Number(action.slice(6)));return;}
  if (page==='play') {
    const served=run.served;
    let changed=false, note='tap';
    if (action.startsWith('order-')) {
      const id=Number(action.slice(6));
      if (run.piece && id!==run.selected) {run.notice='Acaba o descarta el bombó abans de canviar de comanda.';changed=true;}
      else if (run.orders.some(o=>o.id===id)) {run.selected=id;run.notice='';changed=true;}
    } else if (action.startsWith('pick-')) changed=choose(run,Number(action.slice(5)));
    else if (action.startsWith('refill-')) changed=refill(run,Number(action.slice(7)));
    else if (action==='discard') {changed=discard(run);note='wrong';}
    else if (action==='hulk') {changed=catchHulk(run);note='hulk';}
    else if (action==='ship') {
      changed=dispatch(run);
      if (run.served>served) note='send';
      else if (run.notice.includes('no coincideix')) note='wrong';
    }
    if (changed) {
      sound(note);
      if(run.level===11)state.best=Math.max(state.best,run.served);
      if(run.outcome)finish();
      else {
        save();
        if(run.level<=4&&run.served>served)go('recipe');
        else play();
      }
      return;
    }
  }
  switch(action) {
    case 'start':
      if (run&&!run.outcome)go('pause');
      else changeLevel(state.unlocked);
      break;
    case 'home':go('home');break;
    case 'levels':go('levels');break;
    case 'endless':changeLevel(11);break;
    case 'gift':if(state.complete||preview)go('gift');break;
    case 'pause':save();go('pause');break;
    case 'resume':go(run.level<=4&&!run.piece?'recipe':'play');break;
    case 'prepare':if(page==='recipe')go('play');break;
    case 'restart':changeLevel(run.level);break;
    case 'next':changeLevel(run.level+1);break;
  }
}

view.addEventListener('click',event=>{
  const action=event.target.closest('[data-action]')?.dataset.action;
  if(action)act(action);
});
view.addEventListener('pointerdown',event=>{
  if (!event.target.closest('.drag-ready')||event.button!==0) return;
  gesture={id:event.pointerId,x:event.clientX,y:event.clientY};
});
window.addEventListener('pointermove',event=>{
  if (gesture?.id!==event.pointerId||Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)<8) return;
  if(!gesture.ghost){
    gesture.ghost=document.createElement('div');
    gesture.ghost.className='drag-ghost';
    gesture.ghost.innerHTML=bonbon(run.piece);
    document.body.append(gesture.ghost);
  }
  gesture.ghost.style.left=event.clientX+'px';
  gesture.ghost.style.top=event.clientY+'px';
});
function endGesture(event) {
  if(gesture?.id!==event.pointerId)return;
  const moved=Boolean(gesture.ghost);
  gesture.ghost?.remove();
  gesture=null;
  if(moved&&event.type==='pointerup'&&document.elementFromPoint(event.clientX,event.clientY)?.closest('#drop')){
    event.preventDefault();
    act('ship');
  }
}
window.addEventListener('pointerup',endGesture);
window.addEventListener('pointercancel',endGesture);
$('sound').addEventListener('click',()=>{
  state.sound=!state.sound;
  setSound();save();
  if(state.sound)sound('tap');
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&active){save();go('pause');}
});
setInterval(()=>{
  const now=performance.now();
  const elapsed=(now-last)/1000;
  last=now;
  if(!active)return;
  const changed=tick(run,elapsed);
  if(run.outcome){finish();return;}
  if(changed){
    if(gesture){gesture.ghost?.remove();gesture=null;}
    play();
  } else clocks();
  if(now-lastSave>=1000){save();lastSave=now;}
},100);

setSound();
if(test)$('back').href='../index.html?test=1';
if(!opened){
  $('sound').hidden=true;
  view.innerHTML='<article class="panel padded"><h1>La fàbrica de xocolata del Jan</h1><p>La finestreta s’obre el 19 de desembre.</p></article>';
} else if(preview)go('gift');
else if(test&&query.has('nivell'))changeLevel(Number(query.get('nivell')));
else go('home');
