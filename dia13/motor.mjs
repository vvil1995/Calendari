export const directions = {up:[0,-1], down:[0,1], left:[-1,0], right:[1,0]};
const arrows = {'^':'up', v:'down', '<':'left', '>':'right'};

export function compile(level) {
  const tiles = level.tiles.join('');
  const items = new Map(level.items.map((item,i)=>[item.at,1 << i]));
  const fragile = new Map();
  for (let at=0; at<tiles.length; at++) {
    if (tiles[at]==='~') fragile.set(at,1 << fragile.size);
  }
  const portals = new Map();
  for (const {a,b} of level.portals ?? []) { portals.set(a,b); portals.set(b,a); }
  return {...level,tiles,items,fragile,portals,goal:(1<<items.size)-1,
    keys:new Map((level.keys??[]).map(p=>[p.at,1<<p.color])),
    doors:new Map((level.doors??[]).map(p=>[p.at,1<<p.color])),
    switches:new Map((level.switches??[]).map(p=>[p.at,1<<p.group])),
    gates:new Map((level.gates??[]).map(p=>[p.at,1<<p.group])),
    snowmen:level.snowmen??[], movers:level.movers??[]};
}

export const initial = level => ({at:level.start,collected:0,cracked:0,keys:0,switches:0,
  snowmen:[...level.snowmen],movers:level.movers.map(()=>0)});

function neighbor(level,at,direction) {
  const [dx,dy]=directions[direction];
  const x=at%level.width+dx,y=Math.floor(at/level.width)+dy;
  return x<0||y<0||x>=level.width||y>=level.height ? -1 : y*level.width+x;
}

export function signature(s) {
  return [s.at,s.collected,s.cracked,s.keys,s.switches,s.snowmen.join(','),s.movers.join(',')].join('/');
}

export function slide(level, state, direction) {
  const next={...state,snowmen:[...state.snowmen],movers:[...state.movers]};
  const path=[];
  const visited=new Set();
  const used=new Set();
  const moving=level.movers.map((track,i)=>track[state.movers[i]]);
  function blocked(at) {
    return at===-1 || '#T'.includes(level.tiles[at]) || moving.includes(at)
      || (level.doors.has(at) && !(next.keys & level.doors.get(at)))
      || (level.gates.has(at) && !(next.switches & level.gates.get(at)));
  }
  function visit(at,teleport=false) {
    next.at=at;
    const fragile=level.fragile.get(at)??0;
    const broken=Boolean(next.cracked&fragile);
    next.cracked|=fragile;
    next.collected|=level.items.get(at)??0;
    next.keys|=level.keys.get(at)??0;
    next.switches^=level.switches.get(at)??0;
    if(fragile)used.add('fragile');
    if(level.keys.has(at))used.add('keys');
    if(level.doors.has(at))used.add('doors');
    if(level.switches.has(at))used.add('switches');
    if(level.gates.has(at))used.add('gates');
    path.push({...next,snowmen:[...next.snowmen],direction,broken,teleport});
    return broken;
  }
  const won=()=>next.at===level.exit&&next.collected===level.goal;
  while (true) {
    const key=signature(next)+direction;
    if(visited.has(key))break;
    visited.add(key);
    const target=neighbor(level,next.at,direction);
    if(blocked(target))break;
    const snowman=next.snowmen.indexOf(target);
    if(snowman>=0) {
      const beyond=neighbor(level,target,direction);
      if(blocked(beyond)||next.snowmen.includes(beyond)||!'.S'.includes(level.tiles[beyond])
        || beyond===level.exit||beyond===level.start||level.items.has(beyond)
        || level.portals.has(beyond)||level.keys.has(beyond)||level.switches.has(beyond)
        || level.gates.has(beyond)||level.doors.has(beyond))break;
      next.snowmen[snowman]=beyond;
      used.add('snowmen');
      visit(target);
      break;
    }
    const tile=level.tiles[target];
    if(visit(target))return {path,state:initial(level),broken:true,used};
    if(won())break;
    if(level.portals.has(target)) {
      const other=level.portals.get(target);
      if(!blocked(other)&&!next.snowmen.includes(other)){
        used.add('portals');
        if(visit(other,true))return {path,state:initial(level),broken:true,used};
        if(won())break;
      }
    }
    if(tile==='S') {used.add('snow');break;}
    if(tile in arrows)used.add('arrows');
    direction=arrows[tile]??direction;
  }
  if(path.length&&!won()) {
    for(const [i,track] of level.movers.entries()){
      const step=(next.movers[i]+1)%track.length, at=track[step];
      if(at!==next.at&&!next.snowmen.includes(at)&&!moving.includes(at)){
        next.movers[i]=step;moving[i]=at;used.add('movers');
      }
    }
  }
  return {path,state:next,won:won(),used};
}

export function solve(level) {
  const start=initial(level);
  const queue=[{state:start,moves:[]}];
  const seen=new Set([signature(start)]);
  for (const {state,moves} of queue) {
    for (const direction of Object.keys(directions)) {
      const result=slide(level,state,direction);
      if(result.won)return [...moves,direction];
      if (!result.path.length || result.broken)continue;
      const key=signature(result.state);
      if(seen.has(key))continue;
      seen.add(key);
      queue.push({state:result.state,moves:[...moves,direction]});
    }
  }
  return null;
}
