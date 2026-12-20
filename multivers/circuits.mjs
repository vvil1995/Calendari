export const directions=[[-1,0],[0,1],[1,0],[0,-1]];
const layouts=[
  {size:3,path:[3,4,1,2,5]},
  {size:4,path:[4,5,1,2,6,10,9,13,14,15,11]},
  {size:5,path:[5,6,1,2,3,8,7,12,11,16,17,18,13,14]},
  {size:4,path:[8,9,10,6,5,1,2,3]},
  {size:4,path:[0,1,5,4,8,12,13,9,10,14,15]},
  {size:5,path:[10,11,6,5,0,1,2,7,12,17,18,13,8,9]},
  {size:5,path:[15,16,21,22,17,12,11,6,7,2,3,8,13,14]},
  {size:6,path:[12,13,7,1,2,8,14,15,9,3,4,10,16,22,23]},
  {size:6,path:[18,19,25,31,32,26,20,14,8,9,15,21,27,28,34,35]},
  {size:6,path:[6,7,1,2,3,9,8,14,13,19,20,26,25,31,32,33,27,28,22,23]}
];
export const rotate=(mask,turns)=>((mask<<turns)|(mask>>(4-turns)))&15;
export const circuits=layouts.map(({size,path},index)=>{
  const masks=Array(size*size).fill(0);
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i];
    const d=directions.findIndex(([y,x])=>Math.floor(a/size)+y===Math.floor(b/size)&&a%size+x===b%size);
    if(d<0)throw Error('Traçat de circuit invàlid');
    masks[a]|=1<<d;masks[b]|=1<<((d+2)%4);
  }
  masks[path[0]]|=8;
  masks[path.at(-1)]|=2;
  const initial=masks.map((mask,i)=>mask?(i*7+index*2+1)%4:0);
  return {size,masks,initial,start:path[0],end:path.at(-1),length:path.length};
});
export function energized(config,turns){
  const {size,masks,start,end,length,terminals=[[end,2]]}=config;
  const masksNow=masks.map((mask,i)=>rotate(mask,turns[i]));
  const lit=new Set(),pending=masksNow[start]&8?[start]:[];
  while(pending.length){
    const i=pending.pop();
    if(lit.has(i))continue;
    lit.add(i);
    for(const [d,[dy,dx]] of directions.entries()){
      if(!(masksNow[i]&(1<<d)))continue;
      const x=i%size+dx,y=Math.floor(i/size)+dy;
      if(x<0||y<0||x>=size||y>=size)continue;
      const j=y*size+x;
      if(masksNow[j]&(1<<((d+2)%4)))pending.push(j);
    }
  }
  return {lit,solved:lit.size===length&&terminals.every(([index,port])=>lit.has(index)&&Boolean(masksNow[index]&port))};
}
