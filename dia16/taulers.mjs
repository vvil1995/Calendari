export const JOCS=['4 en ratlla','Nim','Dòmino','Punts i caixes'];
export const COPES=['Copa de les quatre corones','Copa de l’estratègia','Copa del doble sis','Copa del territori'];
const pick=(a,random)=>a[Math.floor(random()*a.length)];
export const sampleMoves=Array.from({length:60},(_,i)=>i);
export function create(game,random=Math.random){
  const turn=Number(random()>=.5);
  const position={game,turn,winner:null};
  if(game===0) return {...position,board:Array(42).fill(-1),line:[]};
  if(game===1) return {...position,piles:[1,3,5,7]};
  if(game===2){
    const deck=[];
    for(let a=0;a<7;a++)for(let b=a;b<7;b++)deck.push(a*7+b);
    for(let i=deck.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];
    }
    return {...position,hands:[deck.slice(0,7),deck.slice(7,14)],pool:deck.slice(14),chain:[],passes:0};
  }
  return {...position,edges:Array(60).fill(-1),boxes:Array(25).fill(-1)};
}
export const tile=id=>[Math.floor(id/7),id%7];
const reverse=([a,b])=>[b,a];
function fits(p,id,side){
  if(!p.chain.length)return side==='right';
  const ends=side==='left'?p.chain[0][0]:p.chain.at(-1)[1];
  return tile(id).includes(ends);
}
function options(p){
  return p.hands[p.turn].flatMap(id=>['left','right'].filter(side=>fits(p,id,side)).map(side=>({id,side})));
}
export function legal(p) {
  if(p.winner!==null)return [];
  if(p.game===0)return Array.from({length:7},(_,i)=>i).filter(i=>p.board[i]===-1).map(col=>({col}));
  if(p.game===1)return p.piles.flatMap((n,pile)=>Array.from({length:n},(_,i)=>({pile,count:i+1})));
  if(p.game===2){
    const plays=options(p);
    return plays.length?plays:[{draw:Boolean(p.pool.length)}];
  }
  return sampleMoves.filter(edge=>p.edges[edge]===-1).map(edge=>({edge}));
}
export const squareEdges=Array.from({length:25},(_,i)=>{
  const y=Math.floor(i/5),x=i%5;
  return [5*y+x,5*(y+1)+x,30+6*y+x,31+6*y+x];
});
export const scoreBoxes=p=>[0,1].map(side=>p.boxes.filter(x=>x===side).length);
const winner=(a,b)=>a===b?-1:Number(b>a);
function makeFourLine(board,last,side) {
  const x=last%7,y=Math.floor(last/7);
  for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){
    const line=[last];
    for(const dir of [-1,1]){
      for(let step=1;step<7;step++){
        const a=x+dx*dir*step,b=y+dy*dir*step;
        if(a<0||a>=7||b<0||b>=6||board[b*7+a]!==side)break;
        if(dir<0)line.unshift(b*7+a);else line.push(b*7+a);
      }
    }
    if(line.length>=4)return line.slice(0,4);
  }
  return [];
}
export function play(p,m){
  if(!m||typeof m!=='object')return null;
  m=legal(p).find(x=>Object.keys(x).every(k=>x[k]===m[k]));
  if(!m)return null;
  const n=structuredClone(p), turn=p.turn, other=1-turn;
  n.turn=other;
  if(p.game===0){
    let cell=35+m.col;
    while(n.board[cell]!==-1)cell-=7;
    n.board[cell]=turn;n.last=cell;n.line=makeFourLine(n.board,cell,turn);
    if(n.line.length)n.winner=turn;
    else if(!n.board.includes(-1))n.winner=-1;
  }else if(p.game===1){
    n.piles[m.pile]-=m.count;n.last=m.pile;
    if(n.piles.every(x=>x===0))n.winner=turn;
  }else if(p.game===2){
    if(m.draw===true){
      n.hands[turn].push(n.pool.pop());n.turn=turn;n.passes=0;
    }else if(m.draw===false){
      n.passes++;
      if(n.passes===2){
        const points=n.hands.map(h=>h.reduce((sum,id)=>sum+tile(id)[0]+tile(id)[1],0));
        n.winner=winner(-points[0],-points[1]);
      }
    }else{
      const t=tile(m.id);
      if(!n.chain.length)n.chain.push(t);
      else if(m.side==='left')n.chain.unshift(t[1]===n.chain[0][0]?t:reverse(t));
      else n.chain.push(t[0]===n.chain.at(-1)[1]?t:reverse(t));
      n.hands[turn]=n.hands[turn].filter(id=>id!==m.id);n.passes=0;
      if(!n.hands[turn].length)n.winner=turn;
    }
  }else{
    n.edges[m.edge]=turn;n.last=m.edge;
    for(const [i,edges] of squareEdges.entries()){
      if(n.boxes[i]===-1&&edges.includes(m.edge)&&edges.every(e=>n.edges[e]!==-1)){
        n.boxes[i]=turn;n.turn=turn;
      }
    }
    if(!n.boxes.includes(-1))n.winner=winner(...scoreBoxes(n));
  }
  return n;
}
export function publicDomino(p,seat){
  const hand=p.hands[seat];
  return {...p,hands:p.hands.map((h,i)=>i===seat?h:h.map(()=>null)),pool:p.pool.map(()=>null),
    moves:p.turn===seat&&hand?legal(p):[]};
}
function fourHeuristic(p,who){
  let sum=0;
  for(let y=0;y<6;y++)for(let x=0;x<7;x++){
    if(x===3){if(p.board[y*7+x]===who)sum+=3;else if(p.board[y*7+x]===1-who)sum-=3;}
    for(const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]){
      const a=x+3*dx,b=y+3*dy;
      if(a<0||a>6||b>5)continue;
      let own=0,enemy=0;
      for(let i=0;i<4;i++){const c=p.board[(y+i*dy)*7+x+i*dx];own+=Number(c===who);enemy+=Number(c===1-who);}
      if(!enemy)sum+=[0,1,7,33,500][own];
      if(!own)sum-=[0,1,7,36,500][enemy];
    }
  }
  return sum;
}
function minimax(p,depth,who,lo=-Infinity,hi=Infinity){
  if(p.winner!==null)return p.winner===-1?0:(p.winner===who?1:-1)*(10000+depth);
  if(!depth)return fourHeuristic(p,who);
  const max=p.turn===who;
  let best=max?-Infinity:Infinity;
  for(const move of legal(p).sort((a,b)=>Math.abs(a.col-3)-Math.abs(b.col-3))){
    const value=minimax(play(p,move),depth-1,who,lo,hi);
    if(max){best=Math.max(best,value);lo=Math.max(lo,best);}
    else{best=Math.min(best,value);hi=Math.min(hi,best);}
    if(hi<=lo)break;
  }
  return best;
}
function boxValue(p,m,hard){
  const hit=squareEdges.filter(a=>a.includes(m.edge));
  const free=edges=>edges.filter(e=>p.edges[e]===-1).length;
  const gives=hit.filter(edges=>free(edges)===2);
  const captures=hit.filter(edges=>free(edges)===1).length;
  if(!hard||captures)return 12*captures-3*gives.length;
  // Follow the double-sided openings the opponent can collect in sequence.
  const unplayed=new Set(sampleMoves.filter(e=>p.edges[e]===-1&&e!==m.edge));
  let chain=0, advanced=true;
  while(advanced){
    advanced=false;
    for(const edges of squareEdges){
      const open=edges.filter(e=>unplayed.has(e));
      if(open.length===1){unplayed.delete(open[0]);chain++;advanced=true;}
    }
  }
  return -5*chain-gives.length;
}
export function cpu(p,difficulty,random=Math.random){
  const list=p.game===2?p.moves:legal(p);
  if(!list?.length)return null;
  if(difficulty==='easy'||list.length===1)return pick(list,random);
  const hard=difficulty==='hard';
  if(p.game===1){
    const good=list.filter(({pile,count})=>p.piles.reduce((xor,n,i)=>xor^(i===pile?n-count:n),0)===0);
    return good.length&&(hard||random()<.63)?pick(good,random):pick(list,random);
  }
  const scores=list.map(move=>{
    if(p.game===0)return minimax(play(p,move),hard?4:1,p.turn);
    if(p.game===3)return boxValue(p,move,hard);
    const [a,b]=tile(move.id);
    const end=move.side==='left'?p.chain[0]?.[0]:p.chain.at(-1)?.[1];
    const open=a===end?b:a;
    const support=p.hands[p.turn].filter(id=>id!==move.id&&tile(id).includes(open)).length;
    return a+b+Number(a===b)*2+(hard?3*support:0);
  });
  const max=Math.max(...scores);
  return pick(list.filter((_,i)=>scores[i]===max),random);
}
