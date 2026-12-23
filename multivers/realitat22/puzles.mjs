import {challengeCount,adjacent,robotBoards,runRobot,flowBoards,flowSolved,extendFlow,circuitBoards,rotate,energized,tasks} from './arxiu.mjs?v=3';
import {art} from './pantalla.mjs?v=3';

const commands={forward:'Avança',left:'Gira a l’esquerra',right:'Gira a la dreta'};
const commandSymbol={forward:'↑',left:'↶',right:'↷'};
const symbols=['●','◆','▲','■','✚','⬟','✦','⬢'];
const colours=['#ffba67','#69e3ff','#f397de','#a7f68e','#cfb0ff','#ff7775','#fcf58c','#eaf8ff'];
const button=(text,action,attrs='')=>`<button type="button" data-puzzle="${action}" ${attrs}>${text}</button>`;
const icon=(name)=>`<img alt="" src="${art(name)}" draggable="false">`;

export function mountPuzzle(host,kind,index,{onSolved,onNext,onBack,onSound}){
  const board=window.portal24?.network??{robot:robotBoards,xarxa:flowBoards,circuit:circuitBoards}[kind][index];
  const {size}=board, life=new AbortController(), {signal}=life;
  let queue=[],frame,previousCell,paths=[],active=-1,turns=[],done=false,busy=false,timer,drag=null,feedback='';
  host.innerHTML=`<article class="panel archive-puzzle"><header><div><p class="eyebrow">Arxiu central · ${window.portal24?'Enllaç dimensional':'Prova '+(index+1)+' de '+challengeCount}</p>
  <h1>${tasks[kind].title}</h1></div><div class="puzzle-tools"><button type="button" data-action="sound" id="pause-sound" aria-pressed="true">So activat</button>${button('Torna a l’arxiu','back')}</div></header>
  <p>${tasks[kind].subtitle} ${kind==='robot'&&board.chip!=null?'Recull primer el xip.':''}</p>
  <div class="puzzle-layout"><div id="grid22" class="puzzle-grid ${kind}" style="--cells:${size}" aria-label="Tauler de ${size} per ${size}"></div>
  <div><p id="feedback22" class="puzzle-feedback" role="status"></p><div id="puzzle-actions"></div></div></div></article>`;
  const grid=host.querySelector('#grid22'), status=host.querySelector('#feedback22'), actions=host.querySelector('#puzzle-actions');
  const cellName=i=>`fila ${Math.floor(i/size)+1}, columna ${i%size+1}`;
  function reset(){
    frame={cell:board.start,dir:board.dir,chip:false};
    previousCell=frame.cell;queue=[];paths=board.endpoints?.map(()=>[])??[];active=-1;
    turns=[...(board.initial??[])];feedback='';render();
  }
  function solve(){
    if(done)return;
    done=true;busy=false;onSound('win');onSolved();
    feedback='Terminal operativa. Prova superada!';
  }
  function repaintGrid(){
    if(kind==='robot'){
      const dx=((previousCell??frame.cell)%size-frame.cell%size)*100;
      const dy=(Math.floor((previousCell??frame.cell)/size)-Math.floor(frame.cell/size))*100;
      grid.innerHTML=Array.from({length:size*size},(_,i)=>
        `<div class="tile ${board.wall.includes(i)?'wall':''}" aria-label="${cellName(i)}${i===frame.cell?', robot':''}${i===board.end?', terminal':''}">
          ${i===frame.cell?`<span class="robot-token" style="--dx:${dx}%;--dy:${dy}%">${icon('robot')}<b style="transform:rotate(${frame.dir*90}deg)">↑</b></span>`:
            i===board.end?icon('terminal'):i===board.chip&&!frame.chip?icon('nucli'):''}</div>`).join('');
      return;
    }
    const focused=document.activeElement?.dataset?.cell;
    if(kind==='xarxa'){
      grid.innerHTML=Array.from({length:size*size},(_,i)=>{
        const endpoint=board.endpoints.findIndex(pair=>pair.includes(i));
        const owner=paths.findIndex(path=>path.includes(i)),color=colours[owner<0?endpoint:owner];
        const path=paths[owner]??[],j=path.indexOf(i);
        const arms=[path[j-1],path[j+1]].filter(n=>j>=0&&n!=null&&adjacent(size,n,i))
          .map(n=>n===i-1?'left':n===i+1?'right':n===i-size?'up':'down');
        return `<button type="button" class="tile ${owner===active&&owner>=0?'picked':''}" data-cell="${i}" style="--wire:${color??'transparent'}"
          aria-label="${cellName(i)}${endpoint>=0?', terminal '+symbols[endpoint]:''}" ${done?'disabled':''}>
          ${arms.map(d=>`<i class="wire ${d}"></i>`).join('')}${endpoint>=0?`<b>${symbols[endpoint]}</b>`:owner>=0?'<i class="node"></i>':''}</button>`;
      }).join('');
    }else{
      const {lit}=energized(board,turns);
      grid.innerHTML=board.masks.map((mask,i)=>{
        if(!mask)return '<span class="tile void"></span>';
        const now=rotate(mask,turns[i]),label=i===board.start?'Font':board.terminals.some(([n])=>n===i)?'Terminal':'Peça';
        return `<button type="button" class="tile ${lit.has(i)?'lit':''}" data-cell="${i}" aria-label="${label}, ${cellName(i)}" ${done?'disabled':''}>
          ${['up','right','down','left'].map((dir,j)=>now&(1<<j)?`<i class="wire ${dir}"></i>`:'').join('')}
          <b>${label==='Font'?'✚':label==='Terminal'?'◆':''}</b><i class="node"></i></button>`;
      }).join('');
    }
    if(focused!=null)grid.querySelector(`[data-cell="${focused}"]`)?.focus({preventScroll:true});
  }
  function render(){
    repaintGrid();status.textContent=feedback;
    if(done){actions.innerHTML=button(index+1===challengeCount?'Torna a l’arxiu':'Següent prova','next','class="primary"');return;}
    if(kind==='robot'){
      actions.innerHTML=`<div class="command-queue" aria-label="Seqüència d’instruccions">${queue.map(c=>`<span title="${commands[c]}">${commandSymbol[c]}</span>`).join('')||'<span>Afegeix instruccions</span>'}</div>
        <div class="puzzle-buttons">${Object.entries(commands).map(([id,name])=>button(commandSymbol[id]+' '+name,id,busy?'disabled':'')).join('')}
        ${button('Treu l’última','undo',busy||!queue.length?'disabled':'')}${button('Esborra la seqüència','clear',busy||!queue.length?'disabled':'')}
        ${button('Executa','run',busy||!queue.length?'class="primary" disabled':'class="primary"')}${button('Reinicia','reset')}</div>`;
    }else actions.innerHTML=button('Reinicia','reset');
  }
  function execute(){
    if(!queue.length||busy)return;
    busy=true;feedback='Executant…';
    const result=runRobot(board,queue);
    let step=0;
    frame=result.frames[0];render();
    const tick=()=>{
      if(++step<result.frames.length){previousCell=frame.cell;frame=result.frames[step];repaintGrid();timer=setTimeout(tick,160);return;}
      busy=false;feedback=result.error;
      if(result.complete)solve();
      else onSound('error');
      render();
    };
    timer=setTimeout(tick,170);
  }
  function flowCell(cell,select){
    if(done)return;
    const endpoint=board.endpoints.findIndex(pair=>pair.includes(cell));
    const owner=paths.findIndex(p=>p.includes(cell));
    let changed=false;
    if(select&&active>=0)changed=extendFlow(board,paths,active,cell);
    if(!changed&&select&&endpoint>=0){active=endpoint;paths[active]=[cell];changed=true;}
    if(!changed&&select&&owner>=0){active=owner;paths[active].splice(paths[active].indexOf(cell)+1);changed=true;}
    if(!select&&active>=0)changed=extendFlow(board,paths,active,cell);
    if(changed){
      const size=paths.reduce((sum,p)=>sum+p.length,0);
      feedback=size+' de '+board.size**2+' caselles';
      if(flowSolved(board,paths))solve();
      render();
    }
  }
  host.addEventListener('click',event=>{
    const action=event.target.closest('[data-puzzle]')?.dataset.puzzle;
    if(action==='back'){onBack();return;}
    if(action==='next'){onNext();return;}
    if(action==='reset'){clearTimeout(timer);busy=false;reset();return;}
    if(done||busy)return;
    if(action==='run'){execute();return;}
    if(action&&kind==='robot'){
      if(action==='undo')queue.pop();
      else if(action==='clear')queue=[];
      else if(commands[action]&&queue.length<100)queue.push(action);
      feedback='';render();host.querySelector(`[data-puzzle="${action}"]:not(:disabled)`)?.focus({preventScroll:true});return;
    }
    const cell=event.target.closest('[data-cell]')?.dataset.cell;
    if(cell==null)return;
    if(kind==='xarxa'&&event.detail===0)flowCell(Number(cell),true);
    if(kind==='circuit'){
      turns[cell]=(turns[cell]+1)%4;onSound('switch');
      if(energized(board,turns).solved)solve();
      render();
    }
  },{signal});
  grid.addEventListener('pointerdown',event=>{
    if(kind!=='xarxa'||event.button!==0||done)return;
    const cell=event.target.closest('[data-cell]');
    if(!cell)return;
    event.preventDefault();drag=event.pointerId;grid.setPointerCapture(drag);
    flowCell(Number(cell.dataset.cell),true);
  },{signal});
  grid.addEventListener('pointermove',event=>{
    if(event.pointerId!==drag)return;
    const cell=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-cell]');
    if(cell&&grid.contains(cell))flowCell(Number(cell.dataset.cell),false);
  },{signal});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])grid.addEventListener(name,()=>{drag=null;},{signal});
  reset();
  return ()=>{clearTimeout(timer);life.abort();};
}
