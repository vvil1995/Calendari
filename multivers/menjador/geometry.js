// Geometria original de l'Àlex: escena 17, Casa del Víctor, dia 11.
(function(root){
'use strict';
const rect=(x,y,l,t,r,b)=>x>=l&&x<=r&&y>=t&&y<=b;
const poly=(x,y,p)=>{let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;}return inside;};
const W=1672,H=941,spawn={x:600,y:820,facing:'down'};
function canWalk(x,y){
 if(!Number.isFinite(x)||!Number.isFinite(y))return false;
 return poly(x,y,[[140,490],[720,490],[735,525],[1410,525],[1410,565],[1215,600],[1450,700],[1450,925],[60,925],[60,790],[140,790]])&&!rect(x,y,280,350,480,600)&&!rect(x,y,730,345,915,520)&&!rect(x,y,915,405,1295,515)&&!rect(x,y,850,535,1140,685)&&!poly(x,y,[[1235,565],[1415,565],[1545,600],[1465,680],[1415,885],[890,885],[875,720],[1215,720]])&&!rect(x,y,1430,610,1605,885);
}
// Perfil original model.js: altura segons la profunditat.
function characterHeight(y){return 210+80*Math.max(0,Math.min(1,(y-550)/350));}
// Col·lisions amb actors: fitting.js, adaptat a aquesta escena.
function blockedByActor(x,y,actors=[]){return actors.some(p=>Math.pow((x-p.x)/(p.rx||52),2)+Math.pow((y-p.y)/(p.ry||28),2)<1);}
function move(s,dx,dy,dt,actors=[],speed=230,walk=canWalk){
 const l=Math.hypot(dx,dy); if(!l)return false;
 s.facing=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');
 dt=Math.max(0,dt); const steps=Math.max(1,Math.ceil(speed*dt/8));
 dx=dx/l*speed*dt/steps;dy=dy/l*speed*dt/steps;
 const before={x:s.x,y:s.y};
 for(let i=0;i<steps;i++){
  if(walk(s.x+dx,s.y)&&!blockedByActor(s.x+dx,s.y,actors))s.x+=dx;
  if(walk(s.x,s.y+dy)&&!blockedByActor(s.x,s.y+dy,actors))s.y+=dy;
 }
 return s.x!==before.x||s.y!==before.y;
}
function nearest(s,objects){return objects.filter(o=>o.enabled!==false).map(o=>({...o,d:Math.hypot(s.x-o.x,s.y-o.y)})).filter(o=>o.d<=(o.r??125)).sort((a,b)=>a.d-b.d)[0];}
const api={W,H,spawn,canWalk,characterHeight,blockedByActor,move,nearest};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
root.RoomGeometry=api;
})(typeof globalThis!=='undefined'?globalThis:this);
