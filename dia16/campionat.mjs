import {create,play} from './taulers.mjs';
export function start(mode,difficulty,game=null,random=Math.random){
  return {mode,difficulty,game,position:create(game??0,random),round:0,score:[0,0],draws:0, tie:false,done:false};
}
export function move(match,action){
  const position=play(match.position,action);
  if(!position)return null;
  return {...match,position};
}
export function next(m,replay=false,random=Math.random){
  if(m.position.winner===null||m.done||(replay&&m.position.winner!==-1))return null;
  if(replay)return {...m,position:create(m.position.game,random)};
  if(m.game!==null)return {...m,done:true};
  if(m.tie)return {...m,done:true,champion:m.position.winner};
  const score=[...m.score],draws=m.draws+Number(m.position.winner===-1);
  if(m.position.winner>=0)score[m.position.winner]++;
  if(m.round<3)return {...m,score,draws,round:m.round+1,position:create(m.round+1,random)};
  if(score[0]===2&&score[1]===2)return {...m,score,draws,tie:true,position:create(0,random)};
  return {...m,score,draws,done:true,champion:score[0]===score[1]?-1:Number(score[1]>score[0])};
}
