import {alterna,arrodoneix,avanca,comodins,creaPartida,elegibles,forquilla,producteActual,prova,repesca,triaPremi,usa,intents} from './motor.mjs?v=3';
const query=new URLSearchParams(location.search);
const test=query.get('test')==='1';
const demo=test&&query.get('demo')==='1';
const preview=test&&query.get('premi')==='1';
const review=test&&query.get('cataleg')==='1';
const key=demo?'dia14-demo-v1':test?'dia14-test-v1':'dia14-v1';
const rewardKey=test?'opened-14-test':'opened-14';
const money=new Intl.NumberFormat('ca-ES',{style:'currency',currency:'EUR'});
const euros=cents=>money.format(cents/100);
const $=id=>document.getElementById(id);
const view=$('view');
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const art=(name,alt='',classes='')=>`<img class="${classes}" src="dia14/art/${name}.webp" alt="${alt}">`;
const cover=(name,alt)=>art(name,alt,'cover');
const button=(label,action,style='')=>`<button class="${style}" data-action="${action}">${label}</button>`;
const labels={aproximacio:['Aproximació','Descobreix a quina distància eres després d’un error.'],
  tisora:['La tisora','Abans del primer intent, acota el preu a una forquilla de 5 €.'],
  trio:['El trio del Hulk','A l’últim intent, el Hulk proposa tres preus possibles si encara en queden com a mínim tres.'],
  marge:['Marge de seguretat','Al pròxim intent s’accepta un error de fins a 0,50 €.'],
  repesca:['La repesca','Al final del concurs, recupera un producte perdut amb quatre intents nous.']};
let products=[], ready=[], photos=new Set(), partida=null, selected=null, audio, intro=true;
let sound=localStorage.getItem(key+'-so')!=='0';

function hasRecordedPrice(product) {
  return ['verificat','preu_confirmat'].includes(product.estat)
    &&Number.isSafeInteger(product.preu_centims)&&product.preu_centims>0
    &&/^\d{4}-\d{2}-\d{2}$/.test(product.data_comprovacio);
}
function hasPhoto(p) {
  const img=new Image();
  img.src=p.fotografia;
  return img.decode().then(()=>true,()=>false);
}
function photo(p) {
  if(demo)return '<div class="sample" aria-label="Producte fictici">Mostra de prova</div>';
  if(!photos.has(p.id))return review?'':'<div class="sample">Fotografia pendent</div>';
  return `<img class="product-photo" src="${escape(p.fotografia)}" alt="${escape(p.nom)}">`;
}
function save() {
  localStorage.setItem(key,JSON.stringify(partida));
  if(partida.premi!==null&&!demo)localStorage.setItem(rewardKey,'1');
}
function beep(kind) {
  if(!sound)return;
  try {
    audio ??=new (window.AudioContext||window.webkitAudioContext)();
    audio.resume().catch(()=>{});
    const notes={encertat:[523,659,784,1047],perdut:[329,261],mes:[440,523],menys:[523,440],comodí:[660,880],premi:[523,659,784,1047,1319]}[kind];
    notes?.forEach((frequency,i)=>{
      const time=audio.currentTime+i*.09, oscillator=audio.createOscillator(), gain=audio.createGain();
      oscillator.frequency.value=frequency;
      gain.gain.setValueAtTime(.055,time);
      gain.gain.exponentialRampToValueAtTime(.001,time+.23);
      oscillator.connect(gain);gain.connect(audio.destination);
      oscillator.start(time);oscillator.stop(time+.24);
    });
  }catch{ /* El concurs també es pot jugar sense so. */ }
}
function layout(html,style='panel') {
  view.innerHTML=`<section class="${style}">${demo?'<p class="demo">Mode de prova · productes i imports ficticis</p>':''}${html}</section>`;
}
function home() {
  layout(`${cover('portada','El preu just · Especial Nadal')}<div class="body">
    <h1>El preu just</h1>
    <p>Endevina el preu de 20 productes de la Patri i el Jan. Tens quatre intents per producte i deu usos de comodí per a tot el concurs, dos de cada tipus.</p>
    <p>Al final podràs triar un regal dels que hagis encertat.</p>
    ${demo||ready.length===20?`<button class="play" data-action="play" aria-label="${partida?'Continua la partida':'Jugar'}">${partida?'Continua la partida':art('jugar')}</button>`:
    `<p role="status" class="message">El concurs s’obrirà quan estiguin verificats els preus dels 20 productes. ${ready.length}/20 preparats.</p>`}
    ${test?'<nav class="links"><a href="?test=1&cataleg=1">Revisa el catàleg</a><a href="?test=1&demo=1">Prova el concurs de mostra</a></nav>':''}</div>`);
}
function catalog() {
  const priced=products.filter(p=>Number.isSafeInteger(p.preu_centims)&&p.preu_centims>0).length;
  layout(`<div class="body"><h1>Revisió del catàleg</h1><p>${photos.size}/${products.length} fotografies · ${priced}/${products.length} preus registrats · ${ready.length}/${products.length} fitxes preparades.</p><div class="cards">${products.map(p=>{
    const checked=ready.some(r=>r.id===p.id);
    const link=p.amazon_url??p.font_url;
    const hasPrice=Number.isSafeInteger(p.preu_centims)&&p.preu_centims>0;
    return `<article>${photo(p)}<h2>${p.id}. ${escape(p.nom)}</h2><p>${escape(p.categoria)} · ${checked?'Preu confirmat':'Preu pendent'}</p>
    <p><strong>Preu d’Amazon</strong><br>${hasPrice?euros(p.preu_centims):'Pendent de verificar'}</p>
    <p><strong>Preu arrodonit</strong><br>${hasPrice?euros(arrodoneix(p.preu_centims)):'Pendent del preu d’Amazon'}</p>
    <p>${photos.has(p.id)?'Fotografia disponible':'Fotografia pendent'}${p.data_comprovacio?' · '+escape(p.data_comprovacio):''}</p>
    ${link?`<a href="${escape(link)}" target="_blank" rel="noopener noreferrer">${p.amazon_url?'Obre la fitxa d’Amazon':'Cerca el producte a Amazon'}</a>`:''}</article>`;
  }).join('')}</div></div>`);
}
function round() {
  const p=producteActual(partida), r=partida.ronda, closed=r.estat!=='oberta';
  const tries=intents-r.provats.length, target=arrodoneix(p.preu_centims);
  const last=r.provats.at(-1), direction=last<target?'més alt':'més baix';
  const [min,max]=forquilla(r,target);
  const trioPossible=max-min>=100;
  const reaction=closed?r.estat==='encertat'?'jan-content':'jan-trist':r.provats.length?'jan-sorpresa':'jan';
  const status=closed?(r.estat==='encertat'?'Producte desbloquejat!':'Producte perdut.'):
    r.provats.length?`El preu just és ${direction}.`:'Quin preu li posaries?';
  layout(`<div class="round-top"><strong>${partida.repesca!==null?'Repesca':`Ronda ${partida.index+1}/20`}</strong><span>Per a ${escape(p.categoria)}</span></div>
    <div class="display">${art('victor','','victor')}${photo(p)}${art(reaction,'','jan')}</div>
    <div class="body"><h1>${escape(p.nom)}</h1>
    <p id="feedback" aria-live="polite">${status}</p>
    <p>${r.provats.length?'Preus provats · '+r.provats.map(euros).join(' · '):''}</p>
    ${closed?`<p class="message">Preu real <strong>${euros(p.preu_centims)}</strong> · Preu just <strong>${euros(target)}</strong></p>
    ${button('Continua','next','gold')}`:`
    <p><strong>${tries} ${tries===1?'intent restant':'intents restants'}</strong></p>
    ${r.tisora?`<p class="message">La tisora · Entre ${euros(r.tisora[0])} i ${euros(r.tisora[1])}</p>`:''}
    ${r.distancia?`<p class="message">A l’intent ${r.distancia.intent} et faltaven ${euros(r.distancia.valor)} per encertar.</p>`:''}
    ${r.marge?'<p class="message">Marge actiu de ±0,50 € en aquest intent.</p>':''}
    ${r.trio?`<div class="trio">${art('trio','Hulk')}<div><strong>El trio del Hulk</strong><div class="actions">${r.trio.map(c=>button(euros(c),'guess-'+c)).join('')}</div></div></div>`:''}
    <form id="guess"><label for="price">Preu en euros</label><div class="actions">
    <input id="price" name="price" inputmode="decimal" autocomplete="off" placeholder="12,50" required aria-describedby="price-help">
    <button class="gold">Prova el preu</button></div><small id="price-help">Imports en salts de 0,50 €.</small></form>
    <p id="error" role="status"></p>
    <section class="wild"><h2>Comodins</h2><div class="wild-grid">${Object.entries(labels).filter(([id])=>id!=='repesca').map(([id,[label,desc]])=>{
      const availability={aproximacio:r.provats.length>0&&r.distancia?.intent!==r.provats.length,
        tisora:!r.provats.length&&!r.tisora,trio:tries===1&&!r.trio&&trioPossible,marge:!r.marge};
      return `<div><button data-action="use-${id}" ${!partida.usos[id]||!availability[id]?'disabled':''}>${art(id)}<span>${label} · ${partida.usos[id]}</span></button><small>${id==='trio'&&tries===1&&!trioPossible?'Queden menys de tres preus possibles. Conserves el comodí.':desc}</small></div>`;
    }).join('')}</div><small>${labels.repesca[0]} · ${partida.usos.repesca}. ${labels.repesca[1]}</small></section>`}</div>`,'panel stage');
}
function showcase() {
  const eligible=partida?elegibles(partida):[];
  const lost=partida?.cataleg.filter(p=>partida.resultats[p.id]==='perdut')??[];
  const retry=partida?.usos.repesca&&!preview&&lost.length>0;
  layout(`${cover('aparador','Hulk presenta l’aparador de premis')}<div class="body">
    <h1>${eligible.length?'Quin de tots aquests regals vols?':'L’aparador del Hulk'}</h1>
    <p>${eligible.length?'Pots escollir un dels productes que has encertat.':'Encara no tens cap regal desbloquejat.'}</p>
    ${eligible.length?`<div class="cards">${eligible.map(p=>`<article class="available">${photo(p)}
      <h2>${escape(p.nom)}</h2><p><strong>${euros(p.preu_centims)}</strong></p>
      ${preview?'':button('Escull aquest regal','gift-'+p.id)}</article>`).join('')}</div>`:''}
    ${retry?`<details class="body"><summary>Fes la repesca</summary>
      <p>${labels.repesca[1]}</p><div class="actions">${lost.map(p=>button(escape(p.nom),'retry-'+p.id)).join('')}</div>
    </details>`:''}
    ${!preview&&!eligible.length?button('Torna a començar','restart','gold'):''}</div>`);
}
function prize() {
  const p=partida.cataleg.find(p=>p.id===partida.premi);
  layout(`${cover('celebracio','La família celebra el premi al plató')}<div class="body"><h1>Enhorabona, Patri!</h1>
    <p>Has aconseguit el teu regal. El Víctor s’encarregarà de la resta!</p>
    <div class="reward">${photo(p)}<strong>${escape(p.nom)}</strong><p>${euros(p.preu_centims)}</p></div>
    <p><a href="${test?'index.html?test=1':'index.html'}">Torna al calendari</a></p>
    ${demo?button('Reinicia la prova','restart'):''}</div>`);
}
function render() {
  if(review)catalog();
  else if(preview)showcase();
  else if(partida?.premi!==null&&partida?.premi!==undefined)prize();
  else if(!partida||intro)home();
  else if(producteActual(partida))round();
  else showcase();
}
function guess(value) {
  const result=prova(partida,value);
  if(['repetit','invalid','tancada'].includes(result)){
    $('error').textContent=result==='repetit'?'Ja has provat aquest preu. Conserves l’intent.':'Introdueix un import en salts de 0,50 €.';
    return;
  }
  save();beep(result);render();
}
function amount(text) {
  const match=/^(\d+)(?:[.,](\d{1,2}))?$/.exec(text.trim());
  return match?Number(match[1])*100+Number((match[2]??'').padEnd(2,'0')):NaN;
}
view.addEventListener('submit',event=>{
  if(event.target.id!=='guess')return;
  event.preventDefault();
  guess(amount(new FormData(event.target).get('price')));
});
view.addEventListener('click',event=>{
  const action=event.target.closest('button[data-action]')?.dataset.action;
  if(!action)return;
  const [type,target]=action.split('-');
  switch(type){
    case 'play':
      partida ??=creaPartida(alterna(demo?demoProducts():ready));
      intro=false;save();break;
    case 'restart':
      if(!demo&&(producteActual(partida)||elegibles(partida).length||partida.premi!==null))return;
      partida=creaPartida(alterna(demo?demoProducts():ready));intro=false;save();break;
    case 'next':
      if(!avanca(partida))return;save();break;
    case 'guess':guess(Number(target));return;
    case 'retry':
      if(!repesca(partida,Number(target)))return;save();break;
    case 'gift':
      selected=Number(target);
      $('choice').textContent=elegibles(partida).find(p=>p.id===selected).nom;
      $('confirm').returnValue='cancel';
      $('confirm').showModal();return;
    case 'use':
      if(!usa(partida,target)){
        $('error').textContent='Ara no queden tres preus possibles. Conserves el comodí.';
        if(target==='trio')event.target.closest('button').disabled=true;
        return;
      }
      save();beep('comodí');break;
    default:return;
  }
  render();
});
$('confirm').addEventListener('close',()=>{
  if($('confirm').returnValue!=='accept'||!triaPremi(partida,selected))return;
  save();beep('premi');render();
});
$('sound').setAttribute('aria-pressed',String(sound));
$('sound').onclick=()=>{
  sound=!sound;localStorage.setItem(key+'-so',sound?'1':'0');
  $('sound').setAttribute('aria-pressed',String(sound));
};
function demoProducts() {
  return Array.from({length:20},(_,i)=>({id:i+1,nom:'Producte de mostra '+(i+1),
    categoria:i%2?'Jan':'Patri',preu_centims:499+i*109}));
}
async function init() {
  if(test)$('back').href='index.html?test=1';
  if(!test&&Date.now()<Date.parse('2026-12-13T00:00:00+01:00')){
    layout('<div class="body"><h1>El preu just</h1><p>El plató obre el 13 de desembre.</p></div>');return;
  }
  try{
    const response=await fetch('dia14/productes.json',{cache:'no-cache'});
    if(!response.ok)throw Error('catàleg');
    products=await response.json();
    if(products.length!==20||new Set(products.map(p=>p.id)).size!==20)throw Error('catàleg');
    const checks=await Promise.all(products.map(p=>
      p.font_fotografia&&/^dia14\/productes\/\d{2}\.webp$/.test(p.fotografia)?hasPhoto(p):false));
    photos=new Set(products.filter((_,i)=>checks[i]).map(p=>p.id));
    ready=products.filter(hasRecordedPrice);
    partida=JSON.parse(localStorage.getItem(key)??'null');
    if(partida?.version===1){
      partida.version=2;
      for(const tipus of Object.keys(comodins))partida.usos[tipus]++;
      if(!preview&&!review)save();
    }
    if(partida?.version!==2)partida=null;
    if(partida?.premi!=null&&!demo&&!preview&&!review)save();
    if(preview){
      partida=creaPartida(demo?demoProducts():ready);partida.index=partida.cataleg.length;
      partida.resultats=Object.fromEntries(partida.cataleg.map(p=>[p.id,'encertat']));
    }
    render();
  }catch{
    layout('<div class="body"><h1>El preu just</h1><p>No s’ha pogut obrir el concurs. Recarrega la pàgina.</p></div>');
  }
}

window.addEventListener('storage',event=>{
  if(event.key!==key||preview||review||!event.newValue)return;
  partida=JSON.parse(event.newValue);$('confirm').close();render();
});
init();
