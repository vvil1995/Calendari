import {colours,paint,codes,lightSequences,dimensions,compare} from './logica.mjs';

const names={colors:'Codi de colors',memory:'Seqüència de memòria',symbols:'Símbols dimensionals'};
const context={
  colors:'Primer pany. Troba la combinació de colors per desbloquejar el pany de llums.',
  memory:'Segon pany. Repeteix la seqüència que encén la caixa per recuperar-ne les marques.',
  symbols:'Últim pany. Ordena les marques gravades a la porta per obrir la caixa i recuperar el registre del Víctor.'
};
const marks=['◆','●','▲','■','✦'];
const button=(text,action,attrs='')=>`<button type="button" data-puzzle="${action}" ${attrs}>${text}</button>`;
export function mountPuzzle(host,kind,index,advance,sound){
  let guess=[],history=[],info='',shown=-1,start=performance.now(),playing=kind==='memory',timer,solved=false;
  const sequence=lightSequences[index],order=dimensions[index],code=codes[index];
  const answer=kind==='colors'?code:kind==='memory'?sequence:order.answer;
  const choices=kind==='symbols'?order.names:colours.slice(0,kind==='memory'?4:5);
  host.innerHTML=`<article class="panel padded puzzle23"><p class="kicker23">Caixa forta · prova ${index+1} de 3</p>
  <h1>${names[kind]}</h1>
  <p>${context[kind]}</p>
  <p>${kind==='colors'?'Tria colors diferents. Després de cada intent sabràs quants són al lloc correcte i quants cal moure.':
   kind==='memory'?'Mira les llums i toca-les en el mateix ordre. Pots tornar a veure la seqüència les vegades que calgui.':'Toca els símbols en l’ordre que marquen les pistes.'}</p>
  ${kind==='symbols'?'<ul>'+order.clues.map(clue=>'<li>'+clue+'</li>').join('')+'</ul>':''}
  <div class="slots23" id="slots23" aria-label="Resposta"></div>
  <div class="palette23">${choices.map((name,i)=>button(kind==='symbols'?name:marks[i]+' '+name,'pick-'+i,kind==='symbols'?'':`style="--piece:${paint[i]}"`)).join('')}</div>
  <p role="status" id="puzzle-info23"></p>
  <div id="history23"></div>
  <div class="actions puzzle-actions23">${button('Desfés','undo')}${button('Reinicia','reset')}
  ${kind==='memory'?button('Torna a veure la seqüència','demo'):button('Comprova','check','class="primary"')}</div>
  </article>`;
  const slots=host.querySelector('#slots23'),feedback=host.querySelector('#puzzle-info23'),recap=host.querySelector('#history23');
  const picks=[...host.querySelectorAll('.palette23 button')];
  function render(){
    slots.innerHTML=Array.from({length:answer.length},(_,i)=>`<span>${guess[i]!=null?choices[guess[i]]:'·'}</span>`).join('');
    for(const [i,p] of picks.entries()){
      p.disabled=solved||playing||kind!=='memory'&&guess.includes(i);
      p.classList.toggle('lit23',shown===i);
    }
    feedback.textContent=info;
    recap.innerHTML=history.slice(-6).reverse().map(({try:attempt,exact,other})=>
      `<p>${attempt.map(c=>choices[c]).join(' · ')} <strong>${exact} al lloc · ${other} per moure</strong></p>`).join('');
  }
  function finish(){
    solved=true;info=index===2?(kind==='symbols'?'Caixa oberta. Recupera el registre.':'Pany desbloquejat. Continua amb el següent.'):'Pas confirmat.';sound('win');
    host.querySelector('.puzzle-actions23').innerHTML=button('Continua','next','class="primary"');
    render();
  }
  function autoplay(){
    const t=performance.now()-start;
    const i=Math.floor((t-540)/650),on=t>=540&&i<sequence.length&&(t-540)%650<400;
    const current=on?sequence[i]:-1;
    if(current!==shown){
      shown=current;if(on)sound('note',current);render();
    }
    if(t>=sequence.length*650+540){
      playing=false;shown=-1;info='Ara et toca.';render();return;
    }
    timer=requestAnimationFrame(autoplay);
  }
  function demo(){
    cancelAnimationFrame(timer);guess=[];shown=-1;start=performance.now();playing=true;info='Mira la seqüència…';
    render();autoplay();
  }
  function click(event){
    const action=event.target.closest('[data-puzzle]')?.dataset.puzzle;
    if(!action)return;
    if(action==='next'){advance();return;}
    if(solved)return;
    if(action==='demo'||action==='reset'&&kind==='memory'){demo();return;}
    if(playing)return;
    if(action==='undo'){guess.pop();info='';render();return;}
    if(action==='reset'){guess=[];history=[];info='';render();return;}
    if(action.startsWith('pick-')){
      if(guess.length===answer.length)return;
      const n=Number(action.slice(5));guess.push(n);sound('note',n);
      if(kind==='memory'){
        if(n!==answer[guess.length-1]){
          guess=[];info='Aquesta llum no tocava. Torna a començar o mira la seqüència.';
          sound('bad');
        }else if(guess.length===answer.length){finish();return;}
      }
      render();return;
    }
    if(action==='check'){
      if(guess.length!==answer.length){info='Omple totes les posicions.';render();return;}
      if(answer.every((n,i)=>n===guess[i])){finish();return;}
      if(kind==='colors')history.push({try:guess,...compare(guess,answer)});
      guess=[];info=kind==='colors'?'Tens una pista nova.':'Revisa les pistes i torna-ho a provar.';
      sound('bad');render();
    }
  }
  host.addEventListener('click',click);
  if(playing)demo();else render();
  return ()=>{cancelAnimationFrame(timer);host.removeEventListener('click',click);};
}
