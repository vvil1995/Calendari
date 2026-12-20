import './geometry.js';
import {actors,positions,decor} from './escena.mjs';

const G=globalThis.RoomGeometry;
const root='multivers/menjador/art/';
const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
const validPosition=saved=>saved&&G.canWalk(saved.x,saved.y)&&!G.blockedByActor(saved.x,saved.y,actors)&&
  ['up','down','left','right'].includes(saved.facing);

// Moviment per eixos, escalat en profunditat i proximitat de la demo Casa del Víctor.
export function mountRoom(area,{clues,visited,initial,onSave,onInspect}) {
  const canvas=area.querySelector('canvas'),ctx=canvas.getContext('2d');
  const action=area.querySelector('[data-room-action]'),status=area.querySelector('[data-room-status]');
  const state={...(validPosition(initial)?initial:G.spawn)};
  const objects=clues.map(([id,name])=>({id,name,...positions[id]}));
  const held=new Set(),pointers=new Map(),lifetime=new AbortController();
  const {signal}=lifetime;
  const listen=(target,type,handler)=>target.addEventListener(type,handler,{signal});
  const load=(src)=>{
    const im=new Image();
    im.addEventListener('load',()=>dirty=true,{signal});
    im.src=src;
    im.decode().then(()=>{dirty=true;}).catch(()=>{});
    return im;
  };
  let dirty=true,raf=0,step=0,last=0,lastSave=0,paused=false,near=null;
  const sprites=Object.fromEntries(['up','down','left','right'].map(d=>[d,load(root+'patri-'+d+'.webp')]));
  const npcs=actors.map(p=>({...p,im:load(root+p.sprite+'.webp')}));
  const details=decor.map(p=>({...p,im:load(p.src??root+p.sprite+'.webp')}));
  const ready=im=>im.complete&&im.naturalWidth;
  function paintSprite(p,h,im,bob=0){
    if(!ready(im))return;
    const w=h*im.naturalWidth/im.naturalHeight;
    ctx.drawImage(im,p.x-w/2,p.y-h+bob,w,h);
  }
  function shadow(p,h){
    ctx.fillStyle='#24182960';ctx.beginPath();
    ctx.ellipse(p.x,p.y+2,h*.2,7,0,0,Math.PI*2);ctx.fill();
  }
  function paint(moving){
    ctx.clearRect(0,0,G.W,G.H);
    for(const d of details)paintSprite(d,d.height,d.im);
    for(const p of [...npcs,{...state,player:true}].sort((a,b)=>a.y-b.y)){
      const h=p.height??G.characterHeight(p.y);
      shadow(p,h);
      const flip=p.player&&state.facing==='left';
      if(flip){ctx.save();ctx.translate(p.x*2,0);ctx.scale(-1,1);}
      paintSprite(p,h,p.player?sprites[state.facing]:p.im,p.player&&moving?Math.sin(step*16)*3:0);
      if(flip)ctx.restore();
    }
    for(const marker of objects){
      const seen=visited.includes(marker.id);
      const close=near?.id===marker.id;
      const radius=close?30:19;
      ctx.fillStyle=seen?'#235645':'#352042';
      ctx.strokeStyle=close?'#ffe4a0':seen?'#9cf1bb':'#e6c6ff';
      ctx.lineWidth=close?5:3;
      ctx.beginPath();ctx.arc(marker.px,marker.py,radius,0,Math.PI*2);ctx.fill();ctx.stroke();
      if(close){
        ctx.fillStyle='#fff0cc';ctx.font='bold 30px system-ui';ctx.textAlign='center';
        ctx.fillText('A',marker.px,marker.py+11);
      }
    }
  }
  function refresh(){
    near=G.nearest(state,objects);
    const text=near?'A prop · '+near.name:'Apropa’t a una pista per investigar-la.';
    if(status.textContent!==text)status.textContent=text;
    action.disabled=!near||paused;
    action.textContent=near?'Investiga · '+near.name:'Investiga';
    dirty=true;
  }
  function save(){onSave({...state});}
  function clear(){
    held.clear();pointers.clear();
    area.querySelectorAll('.held').forEach(button=>button.classList.remove('held'));
    save();
  }
  function interact(){
    if(paused||!near)return;
    const item=near;
    paused=true;clear();refresh();onInspect(item.id);
  }
  function frame(t){
    const dt=Math.min(.05,Math.max(0,(t-(last||t))/1000));last=t;
    let moving=false;
    if(!paused&&(held.size||pointers.size)){
      const directions=new Set([...held,...pointers.values()]);
      const dx=Number(directions.has('right'))-Number(directions.has('left'));
      const dy=Number(directions.has('down'))-Number(directions.has('up'));
      const facing=state.facing;
      moving=G.move(state,dx,dy,dt,actors);
      if(moving){step+=dt;refresh();if(t-lastSave>=700){save();lastSave=t;}}
      if(facing!==state.facing)dirty=true;
    }
    if(dirty){paint(moving);dirty=false;}
    raf=requestAnimationFrame(frame);
  }
  for(const button of area.querySelectorAll('[data-dir]')){
    const dir=button.dataset.dir;
    listen(button,'pointerdown',event=>{
      if(paused||event.button!==0)return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId,dir);button.classList.add('held');
      const dx=Number(dir==='right')-Number(dir==='left'),dy=Number(dir==='down')-Number(dir==='up');
      G.move(state,dx,dy,24/230,actors);refresh();
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(button,type,event=>{
      if(pointers.delete(event.pointerId))save();
      if(![...pointers.values()].includes(dir))button.classList.remove('held');
      dirty=true;
    });
  }
  listen(window,'keydown',event=>{
    if(event.altKey||event.metaKey||event.ctrlKey||paused)return;
    const key=event.key.length===1?event.key.toLowerCase():event.key;
    if(keys[key]){event.preventDefault();held.add(keys[key]);}
    else if(!event.repeat&&['e',' ','Enter'].includes(key)&&!event.target.closest('button,a')){
      event.preventDefault();interact();
    }
  });
  listen(window,'keyup',event=>{
    const key=event.key.length===1?event.key.toLowerCase():event.key;
    if(held.delete(keys[key])){dirty=true;save();}
  });
  listen(window,'blur',clear);listen(window,'pagehide',clear);
  listen(document,'visibilitychange',()=>{if(document.hidden)clear();});
  listen(action,'click',interact);
  refresh();raf=requestAnimationFrame(frame);
  return {
    resume(){paused=false;refresh();},
    destroy(){clear();cancelAnimationFrame(raf);lifetime.abort();}
  };
}
