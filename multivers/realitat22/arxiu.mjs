import {challengeCount,extraRobots,extraFlows,extraCircuits} from './reptes.mjs';
export {challengeCount};
import {directions,energized,rotate} from '../circuits.mjs?v=neopolis1';

export const tasks={
  robot:{title:'Programació de robots',subtitle:'Guia el robot fins a la terminal.'},
  xarxa:{title:'Connexions neuronals',subtitle:'Uneix cada parella i omple totes les caselles.'},
  circuit:{title:'Circuit elèctric',subtitle:'Gira les peces per portar energia a totes les terminals.'}
};

export const robotBoards=[
  {size:4,start:12,dir:1,end:3,wall:[]},
  {size:5,start:20,dir:0,end:4,wall:[5,6,8,11,13,14,16,18]},
  {size:6,start:30,dir:0,end:5,chip:22,wall:[2,7,8,10,13,16,19,20,25,26,29]},
  ...extraRobots
];
export function adjacent(size,a,b){
  return Math.abs(a%size-b%size)+Math.abs(Math.floor(a/size)-Math.floor(b/size))===1;
}
export function runRobot(board,commands){
  const frames=[{cell:board.start,dir:board.dir,chip:false}], {size}=board;
  for(const command of commands){
    const previous=frames.at(-1),state={...previous};
    if(command==='forward'){
      const [dy,dx]=directions[state.dir];
      const x=state.cell%size+dx,y=Math.floor(state.cell/size)+dy;
      if(x<0||x>=size||y<0||y>=size||board.wall.includes(y*size+x))return {frames,error:'El robot ha topat. Revisa les instruccions.'};
      state.cell=y*size+x;
      if(state.cell===board.chip)state.chip=true;
    }else state.dir=(state.dir+(command==='left'?3:1))%4;
    frames.push(state);
  }
  const last=frames.at(-1),complete=last.cell===board.end&&(board.chip==null||last.chip);
  return {frames,complete,error:complete?'':last.cell===board.end?'Et falta recollir el xip de dades.':'El robot encara no és a la terminal.'};
}

const flows=[
  [4,[[0,1,5,4],[8,12,13,9,10,6,2,3],[7,11,15,14]]],
  [5,[[0,1,2,7,6,5],[10,11,12,17,16,15,20,21,22],[23,18,13,8,3,4],[9,14,19,24]]],
  [6,[[0,6,7,1,2,8],[14,15,9,3,4,5,11,10],[16,17,23,22,21,20,19,18],[12,13],[24,25,26,27,28,29,35,34,33,32,31,30]]],
  ...extraFlows
];
export const flowBoards=flows.map(([size,paths])=>({
  size,endpoints:paths.map(p=>[p[0],p.at(-1)])
}));
export function flowSolved(board,paths){
  const used=new Set(), {size}=board;
  return paths.length===board.endpoints.length&&paths.every((path,i)=>{
    const endpoints=board.endpoints[i];
    if(path.length<2||!endpoints.includes(path[0])||!endpoints.includes(path.at(-1))||path[0]===path.at(-1))return false;
    return path.every((cell,j)=>{
      if(cell<0||cell>=size*size||used.has(cell)||(j>0&&!adjacent(size,path[j-1],cell)))return false;
      used.add(cell);
      return true;
    });
  })&&used.size===size*size;
}
export function extendFlow(board,paths,active,cell){
  const path=paths[active];
  if(!path?.length||!adjacent(board.size,path.at(-1),cell))return false;
  const previous=path.indexOf(cell);
  if(previous>=0){path.splice(previous+1);return true;}
  if(path.length>1&&board.endpoints[active].includes(path.at(-1)))return false;
  if(paths.some((other,i)=>i!==active&&other.includes(cell))||board.endpoints.some((p,i)=>i!==active&&p.includes(cell)))return false;
  path.push(cell);
  return true;
}

const networks=[
  [3,3,[[3,4,1,2,5]],[[5,2]]],
  [4,4,[[4,5,6,7],[6,10,14,15]],[[7,2],[15,2]]],
  [5,10,[[10,11,12,13,14],[12,7,2,1,0],[12,17,22,23,24]],[[14,2],[0,8],[24,2]]],
  ...extraCircuits
];
export const circuitBoards=networks.map(([size,start,branches,terminals],index)=>{
  const masks=Array(size*size).fill(0);
  for(const path of branches)for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i];
    const dir=directions.findIndex(([y,x])=>Math.floor(a/size)+y===Math.floor(b/size)&&a%size+x===b%size);
    if(dir<0)throw new Error('Circuit de Neòpolis invàlid');
    masks[a]|=1<<dir;masks[b]|=1<<((dir+2)%4);
  }
  masks[start]|=8;
  for(const [cell,port] of terminals)masks[cell]|=port;
  const initial=masks.map((mask,i)=>mask?(1+i*3+index*2)%4:0);
  return {size,start,masks,terminals,length:masks.filter(Boolean).length,initial};
});
export {energized,rotate};

// Les rutes es guarden com a proves de les connexions, sense mostrar-les durant el joc.
export function validateArchive(){
  return flows.every(([,paths],i)=>flowSolved(flowBoards[i],paths))&&
    circuitBoards.every(board=>energized(board,board.masks.map(()=>0)).solved&&!energized(board,board.initial).solved);
}
