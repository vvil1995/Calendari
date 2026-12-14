export const width=320, height=440, radius=15, pitch=30, rowStep=Math.sqrt(3)*radius;
export const launcher={x:width/2,y:height-27};
export const lastRow=13;
export const flowers=['Rosa vermella','Tulipa rosa','Gira-sol groc','Margarida blanca','Violeta lila','Hortènsia blava','Gerbera taronja','Crisantem verd'];
const key=(r,c)=>r*10+c;
const valid=(r,c,phase)=>r>=0&&r<=lastRow&&c>=0&&c<10-((r+phase)%2);
export function center(cell,phase=0) {
  const r=Math.floor(cell/10),c=cell%10;
  return {x:25+c*pitch+((r+phase)%2)*radius,y:radius+5+r*rowStep};
}
function adjacent(cell,phase=0) {
  const r=Math.floor(cell/10),c=cell%10,side=(r+phase)%2?1:-1;
  return [[r,c-1],[r,c+1],[r-1,c],[r-1,c+side],[r+1,c],[r+1,c+side]]
    .filter(([a,b])=>valid(a,b,phase)).map(([a,b])=>key(a,b));
}
export function boardFrom(rows){
  const grid=new Map();
  for(const [r,row] of rows.entries()){
    if(r>lastRow||row.length!==10-r%2)throw Error('Amplada de fila incorrecta');
    for(const [c,ch] of [...row].entries()){
      if(ch==='.')continue;
      if(/^[0-7]$/.test(ch))grid.set(key(r,c),{color:Number(ch)});
      else if(/^[A-H]$/.test(ch))grid.set(key(r,c),{color:ch.charCodeAt(0)-65,ice:true});
      else if('wbhct'.includes(ch))grid.set(key(r,c),{kind:ch});
      else throw Error('Peça incorrecta: '+ch);
    }
  }
  return grid;
}
export function palette(grid){return [...new Set([...grid.values()].filter(p=>p.color!==undefined).map(p=>p.color))].sort((a,b)=>a-b);}
export const cleared=grid=>![...grid.values()].some(p=>p.color!==undefined);
export function aim(x,y){return Math.max(-1.32,Math.min(1.32,Math.atan2(x-launcher.x,Math.max(1,launcher.y-y))));}

export function trace(grid,angle){
  let x=launcher.x,y=launcher.y,dx=Math.sin(angle),dy=-Math.cos(angle);
  const path=[{x,y}];
  const hitRadius=pitch-.025;
  for(let bounce=0;bounce<24;bounce++){
    const wall=dx>0?(width-radius-x)/dx:dx<0?(radius-x)/dx:Infinity;
    const top=(radius+5-y)/dy;
    let distance=Math.min(wall,top), hit=null;
    for(const cell of grid.keys()){
      const pos=center(cell,grid.phase), ax=pos.x-x, ay=pos.y-y;
      const forward=ax*dx+ay*dy;
      const cross=ax*dy-ay*dx;
      if(forward<=0||Math.abs(cross)>=hitRadius)continue;
      const entry=Math.max(.0001,forward-Math.sqrt(hitRadius**2-cross**2));
      if(entry<distance){distance=entry;hit=cell;}
    }
    x+=dx*distance;y+=dy*distance;
    path.push({x,y});
    if(hit!==null||top<=wall)return {path,hit};
    dx=-dx;
  }
  throw Error('Trajectòria sense sostre');
}
function flood(grid,starts,accept){
  const seen=new Set(starts.filter(c=>accept(grid.get(c))));
  for(const c of seen)for(const n of adjacent(c,grid.phase))if(accept(grid.get(n)))seen.add(n);
  return seen;
}
function snap(grid,{path,hit}){
  const pos=path.at(-1);
  const candidates=hit===null?Array.from({length:10-(grid.phase??0)},(_,i)=>i):adjacent(hit,grid.phase);
  return candidates.filter(c=>!grid.has(c)).sort((a,b)=>distance(a,pos,grid.phase)-distance(b,pos,grid.phase))[0];
}
function distance(c,p,phase){const a=center(c,phase);return (a.x-p.x)**2+(a.y-p.y)**2;}
export function shoot(grid,color,angle){
  const ray=trace(grid,angle);
  const next=new Map(grid), popped=[], dropped=[];
  next.phase=grid.phase??0;
  const hit=ray.hit===null?null:next.get(ray.hit);
  const pop=c=>{if(next.has(c)){popped.push({cell:c,piece:next.get(c)});next.delete(c);}};
  if(hit?.ice){
    next.set(ray.hit,{color:hit.color});
  }else if(hit?.kind==='b'){
    const pos=center(ray.hit,grid.phase);
    for(const c of next.keys())if(distance(c,pos,grid.phase)<(pitch*2.15)**2)pop(c);
  }else if(hit?.kind==='h'){
    pop(ray.hit);
    for(const [c,p] of next)if(p.color===color)pop(c);
  }else{
    const cell=snap(next,ray);
    if(cell===undefined||Math.floor(cell/10)===lastRow)return {...ray,grid,failed:true,popped,dropped};
    next.set(cell,{color});
    const group=flood(next,[cell],p=>p&&(p.kind==='w'||(!p.ice&&p.color===color)));
    if(group.size>=3)for(const c of group)pop(c);
  }
  if(popped.length){
    const connected=flood(next,[...next.keys()].filter(c=>c<10),p=>Boolean(p));
    for(const [c,p] of next)if(!connected.has(c)){dropped.push({cell:c,piece:p});next.delete(c);}
  }
  return {...ray,grid:next,popped,dropped,failed:false};
}
export function start(level){
  const state={grid:boardFrom(level.rows),rng:level.seed,shots:level.shots,current:null,next:null,
    interval:level.id<31?3:2,turn:0,depth:0};
  state.current=draw(state);state.next=draw(state);
  return state;
}
function draw(state){
  const colors=palette(state.grid);
  state.rng=(Math.imul(state.rng,1664525)+1013904223)>>>0;
  return colors.length?colors[Math.floor((state.rng/4294967296)*colors.length)]:null;
}
function lower(grid,turn){
  const next=new Map();
  next.phase=1-(grid.phase??0);
  for(const [cell,piece] of grid)next.set(cell+10,piece);
  const colors=palette(grid), count=10-next.phase;
  const span=turn<10?5:6;
  const start=turn%(count-span+1);
  for(let c=start;c<start+span;c++){
    const color=colors[(turn+Math.floor((c-start)/3))%colors.length];
    next.set(c,{color});
  }
  const connected=flood(next,[...next.keys()].filter(c=>c<10),p=>Boolean(p));
  const drops=[];
  for(const [cell,piece] of next)if(!connected.has(cell)){drops.push({cell,piece});next.delete(cell);}
  return {grid:next,drops};
}
export function advance(state,result){
  const next={...state,grid:result.grid,shots:state.shots-1,turn:state.turn+1,extraDrops:[]};
  if(!cleared(next.grid)&&next.turn%next.interval===0){
    const lowerRow=lower(next.grid,next.turn/next.interval);
    next.grid=lowerRow.grid;next.extraDrops=lowerRow.drops;next.depth++;
  }
  next.overflow=[...next.grid.keys()].some(c=>Math.floor(c/10)>=lastRow);
  const colors=palette(next.grid);
  next.current=colors.includes(state.next)?state.next:draw(next);
  next.next=draw(next);
  return next;
}
export function exchange(state){return {...state,current:state.next,next:state.current};}
