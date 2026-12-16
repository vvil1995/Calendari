export const adjacent=(map,a,b)=>Math.abs(a%map.w-b%map.w)+Math.abs(Math.floor(a/map.w)-Math.floor(b/map.w))===1;
export const cells=map=>map.rooms.flatMap((room,i)=>room>=0&&!map.objects.some(o=>o.at===i)?[i]:[]);
const col=(m,a)=>a%m.w;
const row=(m,a)=>Math.floor(a/m.w);
export function distinctLines(m,positions){
  const placed=positions.filter(p=>p!==null);
  return new Set(placed.map(p=>row(m,p))).size===placed.length&&
    new Set(placed.map(p=>col(m,p))).size===placed.length;
}
const dist=(m,a,b)=>Math.abs(col(m,a)-col(m,b))+Math.abs(row(m,a)-row(m,b));
export function holds(m,c,a,b){
  switch(c.k){
    case 'room':return m.rooms[a]===c.v;
    case 'noRoom':return m.rooms[a]!==c.v;
    case 'same':return m.rooms[a]===m.rooms[b];
    case 'different':return m.rooms[a]!==m.rooms[b];
    case 'next':return adjacent(m,a,b);
    case 'apart':return !adjacent(m,a,b);
    case 'left':return col(m,a)<col(m,b);
    case 'above':return row(m,a)<row(m,b);
    case 'line':return row(m,a)===row(m,b);
    case 'column':return col(m,a)===col(m,b);
    case 'object':return adjacent(m,a,m.objects[c.v].at);
    case 'noObject':return !adjacent(m,a,m.objects[c.v].at);
    case 'row':return row(m,a)===c.v;
    case 'col':return col(m,a)===c.v;
    case 'distance':return dist(m,a,b)===c.v;
    default:throw Error('Pista desconeguda: '+c.k);
  }
}
export function culprits(m,positions){
  return m.people.slice(1).flatMap((_,i)=>{
    const a=positions[i+1],b=positions[0];
    return m.rooms[a]===m.rooms[b]&&(!m.evidence||holds(m,m.evidence,a,b))?[i+1]:[];
  });
}
export function placedCorrectly(m,positions){
  const valid=new Set(cells(m));
  return positions.length===m.people.length&&positions.every(p=>valid.has(p))&&
    distinctLines(m,positions)&&m.clues.every(c=>holds(m,c,positions[c.a],positions[c.b]));
}
export function solve(m,limit=2){
  const positions=Array(m.people.length).fill(null),results=[];
  const base=cells(m);
  const links=positions.map((_,i)=>m.clues.filter(c=>c.b!==undefined&&(c.a===i||c.b===i)));
  const domains=positions.map((_,i)=>base.filter(a=>m.clues.every(c=>c.a!==i||c.b!==undefined||holds(m,c,a))));
  const usedRows=new Set(),usedCols=new Set();
  function candidates(i){
    return domains[i].filter(a=>!usedRows.has(row(m,a))&&!usedCols.has(col(m,a))&&links[i].every(c=>{
      const j=c.a===i?c.b:c.a, b=positions[j];
      return b===null||(c.a===i?holds(m,c,a,b):holds(m,c,b,a));
    }));
  }
  function visit(){
    let i=-1,list=null;
    for(const [j,value] of positions.entries()){
      if(value!==null)continue;
      const available=candidates(j);
      if(!available.length)return;
      if(list===null||available.length<list.length){i=j;list=available;}
    }
    if(i===-1){
      results.push({positions:[...positions],culprits:culprits(m,positions)});
      return;
    }
    for(const a of list){
      const y=row(m,a),x=col(m,a);
      positions[i]=a;usedRows.add(y);usedCols.add(x);
      visit();
      usedRows.delete(y);usedCols.delete(x);positions[i]=null;
      if(results.length>=limit)return;
    }
  }
  visit();
  return results;
}
export function clueText(m,c){
  const a=m.people[c.a]?.name??'El culpable',b=m.people[c.b]?.name??'el Víctor';
  const place=m.names[c.v], obj=m.objects[c.v]?.name;
  switch(c.k){
    case 'room':return `${a} era a l’espai «${place}».`;
    case 'noRoom':return `${a} era fora de l’espai «${place}».`;
    case 'same':return `${a} i ${b} eren a la mateixa habitació.`;
    case 'different':return `${a} i ${b} eren en habitacions diferents.`;
    case 'next':return `${a} era en una casella just al costat de ${b}.`;
    case 'apart':return `${a} i ${b} no ocupaven caselles contigües.`;
    case 'left':return `${a} era més a l’esquerra que ${b}.`;
    case 'above':return `${a} era més amunt que ${b}.`;
    case 'line':return `${a} era a la mateixa fila que ${b}.`;
    case 'column':return `${a} era a la mateixa columna que ${b}.`;
    case 'object':return `${a} era just al costat de l’objecte «${obj}».`;
    case 'noObject':return `${a} no era al costat de l’objecte «${obj}».`;
    case 'row':return `${a} era a la fila ${c.v+1}.`;
    case 'col':return `${a} era a la columna ${String.fromCharCode(65+c.v)}.`;
    case 'distance':return `${a} i ${b} eren a ${c.v} passos de distància, en horitzontal i vertical.`;
  }
}
