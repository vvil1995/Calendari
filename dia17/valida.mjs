import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {cells,clueText,culprits,placedCorrectly,solve} from './motor.mjs';

const cases=JSON.parse(readFileSync(new URL('./casos.json',import.meta.url)));
assert.equal(cases.length,50);
assert.equal(new Set(cases.map(m=>m.title)).size,50);
assert.equal(new Set(cases.map(m=>m.story)).size,50);
assert.equal(new Set(cases.map(m=>m.scene)).size,10);
const layouts=new Set();
for(const [i,m] of cases.entries()){
  assert.equal(m.id,i+1);
  assert.equal(m.rooms.length,m.w*m.h);
  assert(m.rooms.every(room=>room>=0&&room<m.names.length));
  assert.equal(new Set(m.objects.map(o=>o.at)).size,m.objects.length);
  assert(m.objects.every(o=>o.at>=0&&o.at<m.rooms.length));
  assert.equal(m.people[0].name,'Víctor');
  assert.equal(new Set(m.people.map(p=>p.name)).size,m.people.length);
  if(i<10)assert.equal(m.people.length,4+Math.floor(i/2));
  assert(cells(m).length>=m.people.length);
  for(const c of m.clues){
    assert(!['line','column','next'].includes(c.k));
    assert(c.a>=0&&c.a<m.people.length);
    if(c.b!==undefined)assert(c.b>=0&&c.b<m.people.length&&c.a!==c.b);
    assert(!clueText(m,c).includes('undefined'));
  }
  const layout=JSON.stringify([m.w,m.rooms,m.objects.map(o=>o.at).sort((a,b)=>a-b)]);
  assert(!layouts.has(layout));
  layouts.add(layout);
  const results=solve(m);
  assert.equal(results.length,1,'col·locació única del cas '+m.id);
  const [{positions,culprits:suspects}]=results;
  assert.equal(new Set(positions.map(p=>p%m.w)).size,m.people.length);
  assert.equal(new Set(positions.map(p=>Math.floor(p/m.w))).size,m.people.length);
  assert(placedCorrectly(m,positions));
  assert.equal(suspects.length,1,'culpable únic del cas '+m.id);
  assert.deepEqual(culprits(m,positions),suspects);
}
console.log('50 casos i 50 mapes diferents. Cada cas té una única col·locació i un únic culpable.');
