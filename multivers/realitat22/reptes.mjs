export const challengeCount=10;

// Cada fila de separació té una porta. Els nivells llargs obliguen a passar
// per portes alternes i a tornar enrere si el robot es deixa el xip.
export const extraRobots=[
  [6,[4,1],14],[6,[1,4],17],[7,[5,1,5],32],[7,[1,5,1],30],
  [8,[6,2,6],36],[8,[1,6,1],52],[9,[7,1,7,1],42]
].map(([size,doors,chip],level)=>{
  const wall=doors.flatMap((door,i)=>Array.from({length:size},(_,x)=>(2*i+1)*size+x).filter(cell=>cell%size!==door));
  return {size,start:size*(size-1)+(level%2?size-1:0),dir:0,end:level%2?0:size-1,chip,wall};
});

export const extraFlows=[
  [6,[5,7,6,8,10],17],
  [6,[7,4,8,5,7,5],29],
  [7,[6,10,7,9,8,9],45],
  [7,[5,8,6,7,7,9,7],89],
  [7,[8,5,7,6,7,9,7],114],
  [8,[9,8,8,10,9,8,12],127],
  [8,[7,10,6,11,8,7,9,6],171]
].map(([size,lengths,seed])=>{
  let route=Array.from({length:size*size},(_,i)=>{
    const row=Math.floor(i/size), col=i%size;
    return row*size+(row%2?size-1-col:col);
  });
  // Reconnecta un extrem amb una casella veïna i gira el tram intermedi.
  // El recorregut continua passant exactament una vegada per cada casella.
  for(let i=0;i<100;i++){
    if(i%2)route.reverse();
    const start=route[0];
    const candidates=route.map((cell,j)=>[cell,j]).filter(([cell,j])=>j>1&&
      Math.abs(cell%size-start%size)+Math.abs(Math.floor(cell/size)-Math.floor(start/size))===1);
    seed=(seed*48271)%2147483647;
    if(candidates.length){
      const [,j]=candidates[seed%candidates.length];
      route=[...route.slice(0,j).reverse(),...route.slice(j)];
    }
  }
  let offset=0;
  return [size,lengths.map(length=>{const path=route.slice(offset,offset+length);offset+=length;return path;})];
});

export const extraCircuits=[
  [5,[0,2,4],1],[6,[0,2,4,5],2],[6,[0,1,3,5],3],
  [7,[0,2,4,6],2],[7,[0,1,3,5,6],3],[8,[0,2,3,5,7],4],[8,[0,1,2,4,5,7],3]
].map(([size,rows,spine])=>{
  const start=Math.floor(size/2)*size;
  const entry=Array.from({length:spine+1},(_,x)=>start+x);
  const branches=[entry],terminals=[];
  for(const [index,row] of rows.entries()){
    const step=Math.sign(row-Math.floor(size/2));
    const stem=step?Array.from({length:Math.abs(row-Math.floor(size/2))+1},(_,i)=>entry.at(-1)+i*step*size):[entry.at(-1)];
    const left=index%2===1&&row!==Math.floor(size/2);
    const arm=Array.from({length:left?spine:size-1-spine},(_,i)=>row*size+spine+(left?-1:1)*(i+1));
    branches.push([...stem,...arm]);
    terminals.push([arm.at(-1),left?8:2]);
  }
  return [size,start,branches,terminals];
});
