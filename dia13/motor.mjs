export const directions = {up:[0,-1], down:[0,1], left:[-1,0], right:[1,0]};
const arrows = {'^':'up', v:'down', '<':'left', '>':'right'};

export function compile(level) {
  const tiles = level.tiles.join('');
  const items = new Map(level.items.map((item,i)=>[item.at,1 << i]));
  const fragile = new Map();
  for (let at=0; at<tiles.length; at++) {
    if (tiles[at]==='~') fragile.set(at,1 << fragile.size);
  }
  return {...level,tiles,items,fragile,goal:(1<<items.size)-1};
}

export const initial = level => ({at:level.start, collected:0, cracked:0});

export function slide(level, state, direction) {
  let {at,collected,cracked} = state;
  const path = [];
  const visited = new Set();
  while (!visited.has(at+direction)) {
    visited.add(at+direction);
    const [dx,dy] = directions[direction];
    const x=at%level.width+dx, y=Math.floor(at/level.width)+dy;
    if (x<0 || y<0 || x>=level.width || y>=level.height) break;
    const target=y*level.width+x;
    const tile=level.tiles[target];
    if (tile==='#' || tile==='T') break;
    at=target;
    const fragile=level.fragile.get(at) ?? 0;
    const broken=Boolean(cracked & fragile);
    cracked |= fragile;
    collected |= level.items.get(at) ?? 0;
    path.push({at,collected,cracked,direction,broken});
    if (broken) return {path,state:initial(level),broken:true};
    if (at===level.exit && collected===level.goal) {
      return {path,state:{at,collected,cracked},won:true};
    }
    if (tile==='S') break;
    direction=arrows[tile] ?? direction;
  }
  return {path,state:{at,collected,cracked}};
}

export function solve(level) {
  const start=initial(level);
  const queue=[{state:start,moves:[]}];
  const seen=new Set([signature(start)]);
  for (const {state,moves} of queue) {
    for (const direction of Object.keys(directions)) {
      const result=slide(level,state,direction);
      if (result.won) return [...moves,direction];
      if (!result.path.length || result.broken) continue;
      const key=signature(result.state);
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push({state:result.state,moves:[...moves,direction]});
    }
  }
  return null;
}

function signature({at,collected,cracked}) { return [at,collected,cracked].join('/'); }
