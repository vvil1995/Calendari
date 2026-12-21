import {fragmentPosition} from '../realitat21/contacte.mjs?v=4';
import {city} from './mapes.mjs?v=5';

export const art=name=>'multivers/realitat22/art/'+name+'.webp';
export const prior=name=>'multivers/realitat21/art/'+name+'.webp';
const images=new Map();
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));

export function createPainter(canvas,cityMode){
  const ctx=canvas.getContext('2d',{alpha:false});
  let camX=0,camY=0,first=true;
  const get=src=>{
    if(!images.has(src)){const image=new Image();image.src=src;images.set(src,image);}
    const im=images.get(src);
    return im.complete&&im.naturalWidth?im:null;
  };
  function picture(src,x,y,w,h){
    const im=get(src);
    if(im)ctx.drawImage(im,x,y,w,h);
  }
  function sprite(src,x,y,h,mirror=1,flip=1){
    const im=get(src);
    if(!im)return;
    const w=h*im.naturalWidth/im.naturalHeight;
    ctx.save();ctx.translate(x,y);ctx.scale(mirror,flip);ctx.drawImage(im,-w/2,-h,w,h);ctx.restore();
  }
  function label(name,x,y,current=false){
    ctx.font=(current?'bold ':'')+'22px system-ui';
    const width=ctx.measureText(name).width+26;
    ctx.fillStyle=current?'#204f70ef':'#172442d8';
    ctx.beginPath();ctx.roundRect(x-width/2,y-25,width,34,8);ctx.fill();
    ctx.fillStyle=current?'#fff5b4':'#e3f5ff';ctx.textAlign='center';ctx.fillText(name,x,y-2);
  }
  function highlight(x,y,r,color){
    ctx.strokeStyle=color;ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(x,y,r,r*.29,0,0,Math.PI*2);ctx.stroke();
  }
  function paintCity(data,W,H,move){
    const p=data.team.current;
    const x=clamp(p.x-W*.5,0,city.width-W),y=clamp(p.y-H*.58,0,city.height-H);
    camX+= (x-camX)*move;camY+=(y-camY)*move;
    camX=clamp(camX,0,city.width-W);camY=clamp(camY,0,city.height-H);
    ctx.translate(-camX,-camY);
    picture(art('ciutat'),0,0,city.width,city.height);
    if(data.inService){
      ctx.fillStyle='#13233dd9';ctx.fillRect(85,228,250,169);
      ctx.strokeStyle='#69e7fe';ctx.lineWidth=3;ctx.strokeRect(85,228,250,169);
      label('Dipòsit de servei',210,271);
    }
    for(const o of city.points){
      if(o.kind==='door')label(o.name,o.x,o.y-47,o.id===data.near?.id);
      if(o.kind==='duct'&&(o.id==='conducte'||data.inService))sprite(art('conducte'),o.x,o.y,48);
      if(o.kind==='portal')sprite(prior('portal'),o.x,o.y,160);
      if(o.kind==='npc')sprite(art('robot'),o.x,o.y,84);
      if(o.kind==='secret'&&!data.found.includes(o.id)&&(o.id!=='diposit'||data.inService))sprite(prior('fragment'),o.x,o.y-7+Math.sin(data.time*4)*6,51);
      if(data.near?.id===o.id)highlight(o.x,o.y,36,'#ffec92');
    }
    for(const [id,actor] of Object.entries(data.team.members).sort((a,b)=>a[1].y-b[1].y)){
      const active=id===data.team.active;
      if(active)highlight(actor.x,actor.y+2,id==='hulk'?26:37,'#a9f6ff');
      const bob=active&&data.moving?Math.sin(data.time*17)*3:0;
      if(id==='patri'){
        const pose=active&&data.moving?'camina-'+(Math.floor(data.time*10)%2+1):'repos';
        const height=91+clamp((actor.y-420)*.115,0,45);
        sprite(prior('patri-'+pose),actor.x,actor.y+bob,height,actor.facing==='left'?-1:1);
      }else sprite(prior(active&&data.moving?'hulk-corre':'hulk-repos'),actor.x,actor.y+bob,68,actor.facing==='left'?-1:1);
    }
  }
  function paintRun(game,W,H,move){
    const {map,player,gravity,time}=game, maxX=Math.max(0,map.width-W);
    const target=clamp(player.x-W*.48,0,maxX);
    if(Math.abs(camX-target)>W*.7)camX=target;
    else camX=clamp(camX+(target-camX)*move,0,maxX);
    const im=get(art(map.invertible?'laboratori':'factoria'));
    if(im){
      const scale=Math.max((W+170)/im.width,H/im.height);
      const w=im.width*scale,h=im.height*scale;
      ctx.drawImage(im,-(w-W)*(maxX?camX/maxX:.5),(H-h)*.56,w,h);
    }
    ctx.fillStyle='#11192b32';ctx.fillRect(0,0,W,H);
    ctx.translate(-camX,0);
    for(const s of game.platforms){
      if(s.invisible||s.x+s.w<camX||s.x>camX+W||!s.active)continue;
      if(s.kind==='solid'){
        const top=s.face===-1?0:s.y+12;
        ctx.fillStyle='#182742';ctx.fillRect(s.x,top,s.w,s.face===-1?s.y-7:H-top);
      }
      for(let x=0;x<s.w;x+=120)picture(art('passarella'),s.x+x,s.y-(s.face===-1?17:5),Math.min(s.w-x,120),27);
    }
    for(const gate of map.gates??[]){
      if(game.fulfilled(gate.requires))continue;
      picture(art('porta'),gate.x-2,gate.y,gate.w+4,gate.h);
    }
    for(const h of map.hazards??[]){
      const state=game.fieldState(h);
      ctx.fillStyle=state==='active'?'#ff536de1':state==='warning'?'#ffb156b0':'#70dafa39';
      ctx.fillRect(h.x,h.y,h.w,h.h);
      ctx.strokeStyle='#fff0c8aa';ctx.strokeRect(h.x,h.y,h.w,h.h);
      if(state!=='safe')label(h.constant?'Corrent continu':state==='active'?'Descàrrega':'Avís',h.x+h.w/2,h.y+(h.y<200?60:-11),false);
    }
    for(const o of map.points){
      if(o.kind==='exit'){
        if(map.id==='f10')sprite(art('nucli'),o.x,o.y-78+Math.sin(time*3)*4,58);
        sprite(prior('portal'),o.x,o.y,85);
        if(['g3','g10'].includes(map.id))sprite(art('estabilitzador'),o.x,o.y-78+Math.sin(time*3)*4,58);
      }
      if(o.kind==='check')sprite(prior('llanterna'),o.x,o.y,52);
      if(o.kind==='switch'){
        const h=o.id==='nucli'?67:47,key=o.id==='nucli'?'nucli':o.actor==='patri'?'terminal':'interruptor';
        sprite(art(key),o.x,o.y,h,1,o.y<100?-1:1);
        if(game.fulfilled(o.id))highlight(o.x,o.y,22,'#90ffc9');
      }
      if(o.kind==='duct')sprite(o.actor==='hulk'?art('conducte'):prior('portal'),o.x,o.y,55,1,o.y<100?-1:1);
      if(o.kind==='plate'||o.kind==='hold'){
        picture(art('placa'),o.x-34,o.y-8,68,13);
        if(o.actor)label(o.actor==='hulk'?'Hulk':'Patri',o.x,o.y-23);
        if(Object.keys(game.team.members).some(id=>game.plateOccupied(o,id)))highlight(o.x,o.y,32,'#7bfbd1');
      }
    }
    for(const q of map.items){
      if(game.fulfilled(q.id))continue;
      const p=fragmentPosition(q,game.platforms,time);
      sprite(prior('fragment'),p.x,p.y+15,35);
    }
    const actors=game.team?.members??{patri:player};
    for(const [id,p] of Object.entries(actors)){
      const active=p===player;
      if(active)highlight(p.x,p.y,21,'#acf3ff');
      let pose='repos';
      if(id==='patri'){
        if(p.attack)pose='atac';
        else if(p.hurt>.8)pose='cop';
        else if(!p.ground)pose=p.vy*gravity>35?'cau':!p.second?'doble':'salt';
        else if(active&&Math.abs(p.vx)>25)pose=(Math.abs(p.vx)>230?'cursa-':'camina-')+(Math.floor(time*10)%2+1);
      }else if(active&&!p.ground)pose='salt';
      else if(active&&Math.abs(p.vx)>25)pose='corre';
      sprite(prior(id+'-'+pose),p.x,p.y,id==='patri'?77:38,p.dir,gravity);
    }
    for(const shot of game.shots)sprite(prior('fragment'),shot.x,shot.y+9,21,Math.sign(shot.vx));
    for(const a of game.particles){
      ctx.fillStyle=a.color;ctx.globalAlpha=Math.min(1,a.life*3);
      ctx.beginPath();ctx.arc(a.x,a.y,3,0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  return (data,dt)=>{
    const ratio=canvas.clientWidth/canvas.clientHeight;
    if(!Number.isFinite(ratio)||ratio<=0)return;
    const H=cityMode?Math.min(city.height,city.width/ratio):507,W=Math.round(H*ratio);
    if(canvas.width!==W||canvas.height!==Math.round(H)){canvas.width=W;canvas.height=Math.round(H);}
    ctx.resetTransform();ctx.fillStyle='#1b2440';ctx.fillRect(0,0,W,H);
    const move=first?1:Math.min(1,dt*8);
    if(cityMode)paintCity(data,W,H,move);
    else paintRun(data,W,H,move);
    first=false;
  };
}
