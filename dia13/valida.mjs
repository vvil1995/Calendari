import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {compile,solve} from './motor.mjs';
const levels=JSON.parse(readFileSync(new URL('./nivells.json',import.meta.url)));
let previous=0;
for (const level of levels) {
  assert.equal(level.tiles.length,12);
  assert(level.tiles.every(row=>row.length===12));
  assert.notEqual(level.start,level.exit);
  const perimeter=p=>p<12||p>=132||p%12===0||p%12===11;
  assert(perimeter(level.start)&&perimeter(level.exit));
  assert(!level.items.some(({at})=>'#T'.includes(level.tiles[Math.floor(at/12)][at%12])));
  const moves=solve(compile(level));
  assert(moves?.length>previous,'Nivell '+level.id);
  console.log(level.id, moves.length);
  previous=moves.length;
}
