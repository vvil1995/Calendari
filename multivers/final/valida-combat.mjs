import assert from 'node:assert/strict';
import {Battle} from './combat.mjs';

// Pilots de prova a 120 Hz. El recorregut no assigna coordenades ni altera la vida.
export function pilot(b){
 const events=new Set(),attacks=new Set();
 const emit=b.emit;
 b.emit=(event,...args)=>{events.add(event);emit(event,...args)};
 function run(n,input={}){
  for(let i=0;i<n&&!b.failed&&!b.won;i++){
   b.step(1/120,input);
   for(const a of b.schedule)if(a.fired)attacks.add(a.kind);
  }
 }
 function walk(x){
  for(let i=0;i<500&&Math.abs(b.player.x-x)>4;i++)run(1,{left:b.player.x>x,right:b.player.x<x});
  run(30);
 }
 function use(){assert(b.near(),b.target?.id);run(1,{interact:true});run(40)}
 function jump(){run(1,{jump:true})}
 if(b.phase!==1){
  assert.equal(b.actor,'hulk');
  walk(333);jump();run(54);use();
  if(b.phase===3){walk(196);if(!b.near())jump();run(75);use()}
  walk(50);use();
  const x=b.player.x;
  b.switchTo('victor');walk(646);use();
  assert.equal(b.team.members.hulk.x,x);
  if(b.phase===2){
   b.switchTo('patri');walk(710);jump();run(100,{right:true});run(58);use();
   b.switchTo('victor');walk(745);jump();run(126,{right:true});walk(1025);use();
   run(100);walk(1140);jump();run(147,{right:true});walk(1305);use();
   b.switchTo('patri');jump();run(48,{right:true});jump();run(38,{right:true});run(100);
   assert.equal(b.player.ground?.kind,'moving');
   run(118);jump();run(40,{right:true});jump();run(99,{right:true});run(65);walk(1395);use();
   assert.equal(b.count,3);assert(b.won);return;
  }
  run(135);walk(799);jump();run(133,{right:true});run(40);use();
  assert.equal(b.count,2);assert(events.has('jan'));
 }
 let target=b.face+485,waiting=0;
 for(let f=0;f<25000&&!b.failed&&!b.won;f++){
  const p=b.player;
  for(const a of b.schedule)if(a.kind==='rain'&&!a.fired&&a.marks.some(m=>Math.abs(target-m)<62))target=target>b.face+500?b.face+450:b.face+600;
  if(b.window>0)target=b.face+628;
  const danger=b.hazards.some(h=>h.kind!=='rain'&&h.x>p.x&&h.x-p.x<88);
  const x=target-p.x;
  if(b.hp===1&&b.window>0)waiting++;
  const shoot=(b.window>0&&p.dir===1)||b.hazards.some(h=>h.kind==='creature');
  run(1,{right:x>14,left:x<-14,jump:danger&&!!p.ground,attack:shoot&&(b.hp!==1||waiting>75)});
 }
 assert.equal(attacks.size,4);
 assert(b.won);
 assert.equal(b.hp,b.phase===1?11:0);
 if(b.phase===3){assert(waiting>75);assert(events.has('final'))}
}
for(const phase of [1,2,3]){
 const b=new Battle(phase);
 const initial=b.hp;
 for(let i=0;i<200;i++)b.step(1/120,{right:true,attack:true,interact:true});
 assert.equal(b.hp,initial);
 if(phase!==1){
  assert(!b.fulfilled('hulk'));
  b.switchTo('patri');
  for(let i=0;i<340;i++)b.step(1/120,{left:true,interact:true});
  assert(b.player.x>=525);assert.equal(b.count,0);
  b.switchTo('victor');
  for(let i=0;i<300;i++)b.step(1/120,{right:true,interact:true});
  assert(b.player.x<=658);assert(!b.fulfilled('pes'));
 }
 for(let i=0;i<24000&&!b.failed;i++)b.step(1/120);
 assert(b.failed);assert.equal(b.record.lives,0);
 const next=new Battle(phase);
 assert.equal(next.record.lives,3);assert.equal(next.hp,initial);
 assert(!next.record.missions.length&&!next.shots.length&&!next.hazards.length);
 pilot(next);
 console.log('Fase',phase,'superada',Math.round(next.time),'s');
}
