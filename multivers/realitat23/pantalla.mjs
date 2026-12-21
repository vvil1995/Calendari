import '../menjador/geometry.js?v=neopolis1';
import {Family} from './equip.mjs';
import {laneX,circuit} from './arcade.mjs';

export const art=id=>'multivers/realitat23/art/'+id+'.webp';
export const prior=id=>'multivers/realitat21/art/'+id+'.webp';
export const neop=id=>'multivers/realitat22/art/'+id+'.webp';
const W=900,H=500;
const images=new Map();
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
function get(src){
  if(!images.has(src)){const image=new Image();image.src=src;images.set(src,image);}
  const im=images.get(src);
  return im.complete&&im.naturalWidth?im:null;
}
export function artist(canvas){
  const c=canvas.getContext('2d',{alpha:false});
  const image=(src,x,y,w,h)=>{
    const im=get(src);if(im)c.drawImage(im,x,y,w,h);
  };
  function background(src){
    c.fillStyle='#192137';c.fillRect(0,0,W,H);
    const im=get(src);
    if(im){
      const scale=Math.max(W/im.width,H/im.height),w=im.width*scale,h=im.height*scale;
      c.drawImage(im,(W-w)/2,(H-h)/2,w,h);
    }
    c.fillStyle='#11122d34';c.fillRect(0,0,W,H);
  }
  function sprite(src,x,y,h,dir=1){
    const im=get(src);if(!im)return;
    const w=im.naturalWidth/im.naturalHeight*h;
    c.save();c.translate(x,y);c.scale(dir,1);c.drawImage(im,-w/2,-h,w,h);c.restore();
  }
  function box(x,y,w,h,color,edge){
    c.fillStyle=color;c.fillRect(x,y,w,h);if(edge){c.strokeStyle=edge;c.lineWidth=2;c.strokeRect(x,y,w,h);}
  }
  function label(text,x,y){
    c.font='600 17px system-ui';c.textAlign='center';
    const width=c.measureText(text).width+18;x=clamp(x,width/2+3,W-width/2-3);
    box(x-width/2,y-19,width,25,'#101526eb','#7d658d');
    c.fillStyle='#fff0c8';c.fillText(text,x,y-1);
  }
  function halo(x,y,r,colour,tall=1){
    c.strokeStyle=colour;c.lineWidth=3;c.beginPath();c.ellipse(x,y,r,r*tall,0,0,Math.PI*2);c.stroke();
  }
  function player(id,p,active,time,move,side=false){
    const h=id==='hulk'?44:86;
    if(active)halo(p.x,p.y+2,id==='hulk'?19:28,'#a7f1ff',.26);
    const dir=p.dir??(p.facing==='left'?-1:1);
    const patriPose=p.attack?'atac':side&&!p.ground?'salt':move?'corre':'repos';
    const source=id==='victor'?art('victor'):id==='patri'?art('patri-'+patriPose):prior('hulk-'+(move?'corre':'repos'));
    sprite(source,p.x,p.y+(move&&p.ground?Math.sin(time*23)*2:0),h,dir);
  }
  function top(world){
    background(art(world.map.bg));
    for(const [x,y,w,h] of world.walls())box(x,y,w,h,'#342349aa','#a96bcf');
    for(const p of world.map.points){
      if(p.fragment&&world.flags.has(p.key))continue;
      if(p.fragment)sprite(prior('fragment'),p.x,p.y+Math.sin(world.time*5)*6,41);
      else if(p.npc)sprite(art('nura'),p.x,p.y,77);
      else if(p.to)sprite(neop(p.actor==='hulk'?'conducte':'passarella'),p.x,p.y,47);
      else if(p.next!=null)sprite(prior('portal'),p.x,p.y,65);
      else sprite(neop('interruptor'),p.x,p.y,47);
      if(world.near()?.label===p.label)halo(p.x,p.y,23,'#fff291',.35);
      if(p.next!=null)label(p.label,p.x,p.y+27);
    }
    for(const g of world.guards()){
      c.beginPath();c.moveTo(g.x,g.y);
      for(let angle=g.angle-.49;angle<=g.angle+.51;angle+=.07){
        const {x,y}=world.beamEnd(g.x,g.y,angle);
        c.lineTo(x,y);
      }
      c.closePath();c.fillStyle='#ff629340';c.fill();
      sprite(art('robot'),g.x,g.y+14,58);
    }
    for(const id of Object.keys(world.team.members).sort((a,b)=>world.team.members[a].y-world.team.members[b].y)){
      player(id,world.team.members[id],world.team.active===id,world.time,world.team.active===id&&world.moving);
    }
  }
  function platform(run){
    background(art('fabrica'));
    const cam=clamp(run.player.x-W*.45,0,Math.max(0,run.map.width-W));
    c.save();c.translate(-cam,0);
    for(const p of run.platforms)if(p.active){
      if(p.kind==='solid')box(p.x,p.y,p.w,70,'#233047','#9e6d79');
      for(let x=0;x<p.w;x+=108)image(neop('passarella'),p.x+x,p.y-4,Math.min(108,p.w-x),25);
    }
    for(const gate of run.map.gates)if(gate.w===28&&!run.fulfilled(gate.requires))image(neop('porta'),gate.x,gate.y,34,gate.h);
    for(const b of run.blocks){
      const moved=run.fulfilled(b.id);
      b.drawX+=( (moved?b.to:b.x)-b.drawX)*.18;
      image(art('bloc'),b.drawX-29,moved?332:339,moved?106:57,moved?105:91);
    }
    for(const p of run.map.points){
      if(p.kind==='block')continue;
      if(p.kind==='exit')sprite(prior('portal'),p.x,p.y,85);
      else if(p.kind==='duct')sprite(neop('conducte'),p.x,p.y,55);
      else sprite(neop('interruptor'),p.x,p.y,43);
      if(run.fulfilled(p.id))halo(p.x,p.y,22,'#a1f3b4',.29);
    }
    for(const [id,p] of Object.entries(run.team.members))player(id,p,id===run.team.active,run.time,Math.abs(p.vx)>26&&id===run.team.active,true);
    for(const p of run.shots)sprite(prior('fragment'),p.x,p.y+8,25);
    c.restore();
  }
  function targets(run){
    background(art('baixos'));
    for(const o of run.items){
      const p=run.position(o);
      const color=o.decoy?'#ffcd76':o.robot?'#ff83b7':'#98efff';
      halo(p.x,p.y,o.robot?36:29,color);
      if(o.robot)sprite(art('robot'),p.x,p.y+28,57);
      else sprite(prior('fragment'),p.x,p.y+19,40);
      if(o.decoy)label('No tocar',p.x,p.y+50);
    }
    for(const s of run.sparks)halo(s.x,s.y,15+(run.time-s.time)*104,s.bad?'#ffcf80':'#afffe9');
  }
  function rush(run){
    background(art('ciutat'));
    c.fillStyle='#252536';c.beginPath();c.moveTo(361,128);c.lineTo(539,128);c.lineTo(899,500);c.lineTo(1,500);c.closePath();c.fill();
    c.strokeStyle='#d984ff';c.lineWidth=3;
    for(const dir of [-1,1]){
      c.beginPath();c.moveTo(450+dir*27,128);c.lineTo(450+dir*151,500);c.stroke();
    }
    for(let i=0;i<9;i++){
      const z=((i/9+run.distance*.42)%1),y=128+z*z*370;
      for(const dir of [-1,1])box(450+dir*(27+z*z*124)-2,y,4+z*2,4+z*18,'#ffdea8');
    }
    for(const o of run.cars){
      const z=clamp(o.z,0,1.15),y=128+z*z*383;
      sprite(o.car?art('patrulla'):neop('porta'),laneX(o.lane,z),y,23+z*83);
    }
    if(run.flash<=0||Math.floor(run.flash*17)%2)sprite(art('vehicle'),laneX(run.lane,.9),477,104);
  }
  function drive(run){
    background(art('ciutat'));
    c.fillStyle='#28283c';c.beginPath();
    for(let y=0;y<=500;y+=10){
      const x=run.center(run.distance+390-y)-155;
      if(!y)c.moveTo(x,y);else c.lineTo(x,y);
    }
    for(let y=500;y>=0;y-=10)c.lineTo(run.center(run.distance+390-y)+155,y);
    c.closePath();c.fill();c.strokeStyle='#b976e0';c.lineWidth=3;c.stroke();
    for(let d=Math.floor(run.distance/55)*55-130;d<run.distance+440;d+=55){
      const y=390-(d-run.distance);
      box(run.center(d)-2,y,4,26,'#ffdfa1');
    }
    for(const [d,x] of circuit){
      const y=390-(d-run.distance);
      if(y<-45||y>550)continue;
      sprite(art('bloc'),x,y+18,43);
    }
    sprite(art('patrulla'),run.center(run.distance-run.guardGap),Math.min(540,436+run.guardGap),77);
    if(run.flash<=0||Math.floor(run.flash*15)%2)sprite(art('vehicle'),run.x,427,80);
  }
  return {top,platform,targets,rush,drive};
}

export class Street{
  constructor(map,flags,stealth=false){
    this.map=map;this.flags=flags;this.stealth=stealth;
    const [x,y]=map.spawn;
    this.team=new Family({x,y,facing:'right'},{x:x+38,y:y+21,facing:'right'});
    this.time=0;this.moving=false;
  }
  walls(){return [...this.map.walls,...(this.map.gates??[]).filter(g=>!this.flags.has(g.key)).map(g=>g.box)];}
  canWalk(x,y){
    return x>=35&&x<=864&&y>=92&&y<=450&&!this.walls().some(([l,t,w,h])=>x>l-11&&x<l+w+11&&y>t-8&&y<t+h+8);
  }
  near(){
    return globalThis.RoomGeometry.nearest(this.team.current,this.map.points
      .filter(p=>!p.fragment||!this.flags.has(p.key)).map(p=>({...p,name:p.label,r:61})));
  }
  guards(){
    return (this.map.guards??[]).map(([a,b,period])=>{
      const phase=this.time%period/period,frac=1-Math.abs(2*phase-1);
      const dir=phase<.5?1:-1;
      return {x:a[0]+(b[0]-a[0])*frac,y:a[1]+(b[1]-a[1])*frac,angle:Math.atan2((b[1]-a[1])*dir,(b[0]-a[0])*dir)};
    });
  }
  beamEnd(x,y,angle){
    for(let length=9;length<=106;length+=5){
      const nx=x+Math.cos(angle)*length,ny=y+Math.sin(angle)*length;
      if(!this.canWalk(nx,ny))return {x:nx,y:ny};
    }
    return {x:x+Math.cos(angle)*106,y:y+Math.sin(angle)*106};
  }
  update(dt,input){
    this.time+=dt;
    const p=this.team.current;
    this.moving=globalThis.RoomGeometry.move(p,Number(input.right)-Number(input.left),Number(input.down)-Number(input.up),dt,[],
      this.team.active==='hulk'?233:191,(x,y)=>this.canWalk(x,y));
    if(!this.stealth)return false;
    return Object.entries(this.team.members).some(([id,p])=>this.guards().some(g=>{
      const angle=Math.atan2(p.y-g.y,p.x-g.x),d=Math.hypot(p.x-g.x,p.y-g.y);
      const edge=this.beamEnd(g.x,g.y,angle);
      return d<(id==='hulk'?86:106)&&Math.cos(angle-g.angle)>Math.cos(.49)&&d<Math.hypot(edge.x-g.x,edge.y-g.y);
    }));
  }
}
