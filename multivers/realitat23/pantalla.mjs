import '../menjador/geometry.js?v=neopolis1';
import {Family} from './equip.mjs';
import {laneX,circuit} from './arcade.mjs?v=24b';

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
  function player(id,p,active,time,move,side=false,city=false){
    const h=city?(id==='hulk'?33:68):(id==='hulk'?44:86);
    if(active)halo(p.x,p.y+2,id==='hulk'?19:28,'#a7f1ff',.26);
    const dir=p.dir??(p.facing==='left'?-1:1);
    const patriPose=p.attack?'atac':side&&!p.ground?'salt':move?'corre':'repos';
    const vertical=city&&['up','down'].includes(p.facing);
    const source=vertical?art(id+'-'+p.facing):id==='victor'?art('victor'):id==='patri'?art('patri-'+patriPose):prior('hulk-'+(move?'corre':'repos'));
    sprite(source,p.x,p.y+(move&&(p.ground||city)?Math.sin(time*23)*2:0),h,vertical?1:dir);
  }
  function masonry(x,y,w,h,gate){
    box(x+3,y+6,w+1,h,'#171313af');
    box(x,y,w,h,gate?'#73504d':'#4c4542','#ae9170');
    box(x+2,y+2,w-4,9,gate?'#b9845a':'#777066');
    box(x+2,y+h-8,w-4,6,'#29282d');
    for(let j=12;j<h-9;j+=10){
      box(x+2,y+j,w-4,1,'#89716180');
      for(let i=12+(j%20);i<w-3;i+=19)box(x+i,y+j,1,10,'#89716180');
    }
    if(gate)for(let i=5;i<w-3;i+=10)box(x+i,y+7,2,h-15,'#2d272f');
  }
  function top(world){
    background(art(world.map.bg));
    const city=!!world.map.hint,maze=world.map.maze;
    if(city&&!maze&&world.map.goals){
      for(const [x,y,w,h] of world.map.walls)if(w<170)masonry(x,y,w,h,false);
      for(const g of world.map.gates??[])if(!world.flags.has(g.key))masonry(...g.box,true);
    }
    if(maze){
      const [l,r,t,b]=world.map.bounds;
      box(l-5,t-5,r-l+10,b-t+10,'#51433d','#bda180');
      const furniture=get(art('planta'));
      if(furniture){c.globalAlpha=.27;c.drawImage(furniture,l,t,r-l,b-t);c.globalAlpha=1;}
      for(let x=l;x<=r;x+=48)box(x,t,1,b-t,'#e1ba7e14');
      for(let y=t;y<=b;y+=45)box(l,y,r-l,1,'#e1ba7e14');
      for(const [x,y,w,h] of world.map.walls)masonry(x,y,w,h,false);
      for(const g of world.map.gates)if(!world.flags.has(g.key))masonry(...g.box,true);
    }else if(!city){
      for(const [x,y,w,h] of world.walls())box(x,y,w,h,'#342349aa','#a96bcf');
    }
    const nearest=world.near();
    for(const p of world.map.points){
      if((p.fragment||p.loot)&&world.flags.has(p.key))continue;
      if(p.fragment)sprite(prior('fragment'),p.x,p.y+Math.sin(world.time*5)*5,29);
      else if(p.loot){sprite(art('nota'),p.x,p.y+2,29);halo(p.x,p.y,16,'#ffe0a2',.36);}
      else if(p.prop==='sortida'){halo(p.x,p.y,22,'#bea17a',.28);if(!maze||nearest?.label===p.label)label(p.label,p.x,p.y+23);}
      else if(p.prop)sprite(art(p.prop),p.x,p.y,28);
      else if(p.to)sprite(maze?art(p.actor==='hulk'?'reixa':'pestell'):neop(p.actor==='hulk'?'conducte':'passarella'),p.x,p.y,maze?30:47);
      else if(p.next!=null&&!p.sprite)sprite(prior('portal'),p.x,p.y,65);
      else if(!p.sprite)sprite(maze?art('pestell'):neop('interruptor'),p.x,p.y,maze?25:47);
      if(nearest?.label===p.label)halo(p.x,p.y,20,'#fff291',.35);
      if(!maze&&!city&&p.next!=null)label(p.label,p.x,p.y+27);
    }
    const occluders=world.walls();
    for(const g of world.guards()){
      c.beginPath();c.moveTo(g.x,g.y);
      for(let angle=g.angle-.49;angle<=g.angle+.51;angle+=.035){
        const {x,y}=world.beamEnd(g.x,g.y,angle,occluders);c.lineTo(x,y);
      }
      c.closePath();c.fillStyle='#ffcf666b';c.fill();
      const pose=Math.floor(world.time*9)%3;
      sprite(art(pose?'vigilant-pas-'+pose:'vigilant'),g.x,g.y+8+Math.sin(world.time*16)*2,53,Math.cos(g.angle)<0?-1:1);
    }
    const layers=[
      ...Object.entries(world.team.members).map(([id,p])=>({id,p,y:p.y})),
      ...world.map.points.filter(p=>p.sprite).map(p=>({p,y:p.y})),
      ...(world.map.props??[]).map(([id,x,y,w,h])=>({prop:{id,x,y,w,h},y:y+h}))
    ];
    for(const entry of layers.sort((a,b)=>a.y-b.y)){
      if(entry.prop){
        const {id,x,y,w,h}=entry.prop;image(art(id),x,y-6,w,h+6);
      }else if(entry.id){
        player(entry.id,entry.p,world.team.active===entry.id,world.time,world.team.active===entry.id&&world.moving,false,city||maze);
      }else{
        const p=entry.p;sprite(art(p.sprite),p.x,p.y,68);
        if(nearest?.label===p.label)label(p.label,p.x,p.y-68);
      }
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
    background(art('enfrontament'));
    const drawOrder=[...run.items].sort((a,b)=>run.position(a).y-run.position(b).y);
    for(const o of drawOrder){
      const p=run.position(o);
      if(p.pop<=0)continue;
      const source=o.decoy?(o.variant?'botiguer':'civil'):(o.variant?'banda-2':'banda-1');
      c.save();c.beginPath();c.rect(p.x-p.height/2,80,p.height,p.y-p.cover-80);c.clip();
      sprite(art(source),p.x,p.foot,p.height);c.restore();
      if(p.visible){
        const y=p.y-p.cover;
        halo(p.x,y,23,o.decoy?'#8bf7ed':p.urgent?'#ffcd85':'#fd94d9',.28);
        label(o.decoy?'Civil':p.urgent?'A punt d’atacar':'Banda',p.x,y+21);
      }
    }
    for(const s of run.sparks){
      const a=(run.time-s.time)/.38;
      halo(s.x,s.y,12+a*48,s.bad?'#ffcf80':'#afffe9');
      halo(s.x,s.y,7+a*32,s.bad?'#ff9877':'#9aeefa',.8);
    }
    if(run.cursor){
      halo(run.cursor.x,run.cursor.y,13,'#fff0c7');
      box(run.cursor.x-4,run.cursor.y-1,8,2,'#fff0c7');
      box(run.cursor.x-1,run.cursor.y-4,2,8,'#fff0c7');
    }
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
    const shift=run.distance%H;
    box(0,0,W,H,'#15141c');
    image(art('carretera'),0,shift-H,W,H);
    image(art('carretera'),0,shift,W,H);
    const surface=c.createLinearGradient(255,0,660,0);
    surface.addColorStop(0,'#1a1b29');surface.addColorStop(.4,'#36323c');
    surface.addColorStop(.64,'#262531');surface.addColorStop(1,'#151722');
    c.fillStyle=surface;c.beginPath();
    for(let y=0;y<=500;y+=10){
      const x=run.center(run.distance+390-y)-155;
      if(!y)c.moveTo(x,y);else c.lineTo(x,y);
    }
    for(let y=500;y>=0;y-=10)c.lineTo(run.center(run.distance+390-y)+155,y);
    c.closePath();c.fill();
    c.strokeStyle='#c9a68c';c.lineWidth=4;c.stroke();
    c.save();c.clip();
    for(let d=Math.floor(run.distance/57)*57-130;d<run.distance+440;d+=57){
      const y=390-(d-run.distance),x=run.center(d);
      box(x-1,y,3,28,'#e5bf8f9c');
      box(x+150,y,6,25,'#d7ad8a85');
      box(x-156,y,6,25,'#d7ad8a85');
    }
    for(let d=1450;d<(globalThis.portal24?.finishLine??5900);d+=1450){
      const y=390-(d-run.distance);
      if(y<-25||y>525)continue;
      c.strokeStyle='#84f1e7';c.lineWidth=2;c.setLineDash([12,6]);
      c.beginPath();c.moveTo(run.center(d)-154,y);c.lineTo(run.center(d)+154,y);c.stroke();
      c.setLineDash([]);label('Punt de control',run.center(d),y-13);
    }
    c.restore();
    for(const [d,x] of circuit){
      const y=390-(d-run.distance);
      if(y<-45||y>550)continue;
      c.save();c.translate(x,y);c.rotate(Math.PI*.5);image(art('cotxe'),-15,-22,30,44);c.restore();
      box(x-12,y+16,4,3,'#ec737e');box(x+8,y+16,4,3,'#ec737e');
    }
    const guardY=Math.min(565,395+run.guardGap),guardX=run.center(run.distance-run.guardGap);
    sprite(art('patrulla'),guardX,guardY+40,72);
    if(guardY<520){
      c.save();c.shadowBlur=14;c.shadowColor=Math.floor(run.distance/33)%2?'#fb75a1':'#7e94ff';
      box(guardX-11,guardY,22,4,c.shadowColor);c.restore();
    }
    if(run.flash<=0||Math.floor(run.flash*15)%2){
      const beams=c.createLinearGradient(0,300,0,374);
      beams.addColorStop(0,'#ffdea500');beams.addColorStop(1,'#ffdea56b');
      c.fillStyle=beams;
      for(const x of [run.x-11,run.x+11]){
        c.beginPath();c.moveTo(x,373);c.lineTo(x-23,302);c.lineTo(x+23,302);c.fill();
      }
      sprite(art('vehicle'),run.x,427,80);
    }
  }

  return {top,platform,targets,rush,drive};
}

export class Street{
  constructor(map,flags,stealth=false,entry){
    this.map=map;this.flags=flags;this.stealth=stealth;
    const [x,y]=entry&&this.canWalk(...entry)?entry:map.spawn;
    const [hx,hy]=map.companion??(this.canWalk(x-33,y+12)?[x-33,y+12]:[x+38,y+21]);
    this.team=new Family({x,y,facing:'right'},{x:hx,y:hy,facing:'right'});
    if(!this.canWalk(hx,hy))Object.assign(this.team.members.hulk,{x,y});
    this.time=0;this.moving=false;
  }
  walls(){return [...this.map.walls,...(this.map.gates??[]).filter(g=>!this.flags.has(g.key)).map(g=>g.box)];}
  canWalk(x,y){
    const [left,right,top,bottom]=this.map.bounds??[35,864,92,450];
    return x>=left&&x<=right&&y>=top&&y<=bottom&&!this.walls().some(([l,t,w,h])=>x>l-10&&x<l+w+10&&y>t-7&&y<t+h+7);
  }
  rayDistance(x,y,dx,dy,limit,walls=this.walls()){
    for(const [left,top,w,h] of walls){
      if(!dx&&(x<left||x>left+w)||!dy&&(y<top||y>top+h))continue;
      const a=dx?(left-x)/dx:-Infinity,b=dx?(left+w-x)/dx:Infinity;
      const c=dy?(top-y)/dy:-Infinity,d=dy?(top+h-y)/dy:Infinity;
      const entry=Math.max(0,Math.min(a,b),Math.min(c,d));
      const exit=Math.min(Math.max(a,b),Math.max(c,d));
      if(entry<=exit&&entry<limit)limit=entry;
    }
    return limit;
  }
  clearLine(x,y,tx,ty){
    const distance=Math.hypot(tx-x,ty-y);
    return distance===0||this.rayDistance(x,y,(tx-x)/distance,(ty-y)/distance,distance)>=distance;
  }
  near(){
    return globalThis.RoomGeometry.nearest(this.team.current,this.map.points
      .filter(p=>!p.key||!this.flags.has(p.key)||p.lines||p.text)
      .filter(p=>!(this.map.maze||this.map.hint)||this.clearLine(this.team.current.x,this.team.current.y,p.x,p.y))
      .map(p=>({...p,name:p.label,r:this.map.maze?31:61})));
  }
  guards(){
    return (this.map.guards??[]).map(([a,b,period])=>{
      const phase=this.time%period/period,frac=1-Math.abs(2*phase-1);
      const dir=phase<.5?1:-1;
      return {x:a[0]+(b[0]-a[0])*frac,y:a[1]+(b[1]-a[1])*frac,angle:Math.atan2((b[1]-a[1])*dir,(b[0]-a[0])*dir)};
    });
  }
  beamEnd(x,y,angle,walls){
    const dx=Math.cos(angle),dy=Math.sin(angle);
    const length=this.rayDistance(x,y,dx,dy,106,walls);
    return {x:x+dx*length,y:y+dy*length};
  }
  update(dt,input){
    this.time+=dt;
    const p=this.team.current;
    this.moving=globalThis.RoomGeometry.move(p,Number(input.right)-Number(input.left),Number(input.down)-Number(input.up),dt,[],
      this.team.active==='hulk'?233:191,(x,y)=>this.canWalk(x,y));
    if(!this.stealth)return false;
    const guards=this.guards();
    return Object.entries(this.team.members).some(([id,p])=>guards.some(g=>{
      const angle=Math.atan2(p.y-g.y,p.x-g.x),d=Math.hypot(p.x-g.x,p.y-g.y);
      return d<(id==='hulk'?86:106)&&Math.cos(angle-g.angle)>Math.cos(.49)&&this.clearLine(g.x,g.y,p.x,p.y);
    }));
  }
}
