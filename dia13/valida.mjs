import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {compile,initial,signature,slide,solve} from './motor.mjs';

const levels=JSON.parse(readFileSync(new URL('./nivells.json',import.meta.url)));
assert.equal(levels.length,100);
assert.equal(new Set(levels.map(level=>level.tiles.join(''))).size,100);
const stats=[];
const introductions=[[],[],['snowmen'],['portals'],['keys','doors'],['switches','gates'],['movers']];

for (const [index,definition] of levels.entries()) {
  const {id,width,height,start,exit,tiles,items}=definition;
  const label='Nivell '+id;
  assert.equal(id,index+1);
  assert.equal(width,12);
  assert.equal(height,12);
  assert.equal(tiles.length,height);
  assert(tiles.every(row=>row.length===width&&/^[.TS#~^v<>]+$/.test(row)),label);
  const level=compile(definition);
  const inside=at=>Number.isInteger(at)&&at>=0&&at<width*height;
  const edge=at=>inside(at)&&(at<width||at>=width*(height-1)||at%width===0||at%width===width-1);
  assert(edge(start)&&edge(exit)&&start!==exit,label);
  assert(items.length<31&&level.fragile.size<31,label);
  assert(items.every(({at})=>inside(at)&&!'#T'.includes(level.tiles[at])),label);
  assert.equal(level.items.size,items.length,label);
  const special=[...level.portals.keys(),...level.keys.keys(),...level.doors.keys(),
    ...level.switches.keys(),...level.gates.keys(),...level.snowmen,...level.movers.flat()];
  assert.equal(special.length,new Set(special).size,label);
  assert(special.every(at=>inside(at)&&level.tiles[at]==='.'&&!level.items.has(at)&&at!==start&&at!==exit),label);
  for(const [a,b] of level.portals)assert(a!==b&&level.portals.get(b)===a,label);
  for(const bit of level.doors.values())assert([...level.keys.values()].includes(bit),label);
  for(const bit of level.gates.values())assert([...level.switches.values()].includes(bit),label);
  for(const track of level.movers){
    assert(track.length>=2,label);
    assert(track.every((at,i)=>{
      const next=track[(i+1)%track.length];
      return Math.abs(Math.floor(at/width)-Math.floor(next/width))+Math.abs(at%width-next%width)===1;
    }),label);
  }
  const route=solve(level);
  assert(route?.length,label+' sense solució');
  let state=initial(level), won=false, trackVisited=false;
  const used=new Set();
  for(const direction of route){
    const result=slide(level,state,direction);
    const repeated=slide(level,state,direction);
    assert.deepEqual(result,repeated,label+' moviment no determinista');
    assert(result.path.length&&!result.broken&&!won,label);
    const frames=result.path.map(step=>signature(step)+step.direction);
    assert.equal(new Set(frames).size,frames.length,label+' repetició durant el lliscament');
    trackVisited ||= result.path.some(step=>level.movers.some(track=>track.includes(step.at)));
    result.used.forEach(feature=>used.add(feature));
    ({state,won}=result);
  }
  assert(won&&state.at===exit&&state.collected===level.goal,label);
  const block=Math.floor(index/10);
  assert((introductions[block]??[]).every(feature=>used.has(feature)),label+' mecànica absent del recorregut');
  if(block===6)assert(trackVisited,label+' el recorregut evita la via del bloc');
  if(block>=7){
    const combined=['snowmen','portals','doors','gates','fragile','arrows'].filter(feature=>used.has(feature));
    assert(combined.length>=(id===100?4:2),label+' combinació insuficient de mecàniques');
  }
  stats.push(route.length);
  console.log(label+' · '+route.length+' moviments mínims');
}
assert(stats.slice(0,10).every((count,i)=>i===0||count>stats[i-1]));
let previous=0;
for(let start=0;start<stats.length;start+=10){
  const block=stats.slice(start,start+10);
  const average=block.reduce((total,count)=>total+count,0)/block.length;
  assert(average+0.75>=previous,'Dificultat del bloc '+(start/10+1));
  previous=average;
  console.log('Bloc '+(start/10+1)+' · '+Math.min(...block)+'–'+Math.max(...block)+' · mitjana '+average.toFixed(1));
}
