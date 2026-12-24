import assert from 'node:assert/strict';
import {garden,forest,paths,network,ice,mystery,route,finishLine} from './reptes.mjs';
import {solve} from '../../dia17/motor.mjs';
import {compile,solve as glide} from '../../dia13/motor.mjs';
import {flowSolved} from '../realitat22/arxiu.mjs';
import {start,shoot,advance,cleared} from '../../dia15/motor.mjs';
import {createMaze,distances,Round} from '../../dia11/laberint.js';
import {Expedition,newStage} from '../realitat21/motor.mjs';
import {maps} from '../realitat21/mapes.mjs';
import {createTower,move,movingX,place} from '../../torre-de-xocolata/motor.mjs';
import {crystals,unlock} from './config.mjs';

const solutions=solve(mystery);
assert.equal(solutions.length,1);
assert.equal(solutions[0].culprits.length,1);
assert(glide(compile(ice))?.length>0);
assert(flowSolved(network,paths));
assert.equal(typeof unlock(crystals,[],''),'string');
globalThis.portal24={route,finishLine};
const maze=createMaze(0);
assert.equal(distances(maze,maze.start).size,maze.open.size);
// Pilot de prova determinista. Deixa trepitjar les boles dels atzucacs abans de girar.
let seed=1;
const round=new Round(0,3,()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296));
for(let t=0;t<6000&&round.balls.size&&round.lives;t++){
 const queue=[[round.patri.next??round.patri.tile,null]],seen=new Set();
 for(const [at,startDir] of queue){
  if(seen.has(at))continue;
  seen.add(at);
  if(startDir&&round.balls.has(at)){
   if(!round.balls.has(round.patri.next))round.steer(startDir);
   break;
  }
  for(const [dir,cell] of Object.entries(round.maze.links.get(at)))queue.push([cell,startDir||dir]);
 }
 if(round.tick(1/60).includes('caught'))round.resetActors();
}
assert.equal(round.balls.size,0);
const tower=createTower();
for(let i=0;i<50000&&tower.floor<100;i++){
 move(tower,1/60);
 if(Math.abs(movingX(tower)-tower.blocks.at(-1).x)<3)place(tower);
}
assert.equal(tower.floor,100);
let flowers=start(garden);
while(flowers.shots&&!cleared(flowers.grid)){
 const moves=[];
 for(let a=-130;a<=130;a++){
  const result=shoot(flowers.grid,flowers.current,a/100);
  if(!result.failed)moves.push(advance(flowers,result));
 }
 flowers=moves.sort((a,b)=>a.grid.size-b.grid.size)[0];
}
console.log('Florals',flowers.shots,flowers.grid.size);
const {Drive}=await import('../realitat23/arcade.mjs');
const car=new Drive();
let result;
for(let t=0;t<6000&&result!=='pass'&&result!=='fail';t++){
 const x=car.center(car.distance+50);
 const hit=route.find(([d])=>d>car.distance-40&&d<car.distance+145);
 const dest=hit?x+(hit[1]>x?-64:64):x;
 result=car.update(1/60,{up:true,left:dest<car.x,right:dest>car.x});
}
assert.equal(result,'pass');assert(car.distance>=12000);
let won=false;
const run=new Expedition(forest(maps[0]),newStage(),k=>{if(k==='exit')won=true});
const jumps=[220,540,925,1000,1250,1900,1990];
for(let i=0;i<1900&&!won;i++){
 const jump=run.player.x>=jumps[0];
 if(jump)jumps.shift();
 run.step(1/120,{right:true,left:false,attack:true,jump,interact:true});
}
assert(won);
assert(cleared(flowers.grid));
console.log('Reptes verificats');

// Cada contrasenya només pot encendre el seu color una vegada.
assert.equal(new Set(crystals.map(g=>g.code)).size,10);
const recovered=[];
for(const gem of [...crystals].reverse()){
 assert.match(gem.code,/^[0-9]{4}$/);
 assert(gem.hint.length>0);
 const other=crystals.find(g=>g.id!==gem.id);
 assert.equal(typeof unlock([gem],recovered,other.code),'string');
 assert.equal(unlock([gem],recovered,gem.code).id,gem.id);
 recovered.push(gem.id);
 assert.equal(typeof unlock([gem],recovered,gem.code),'string');
}
assert.equal(recovered.length,10);
