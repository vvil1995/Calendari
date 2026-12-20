import {vulnerable} from './guardia.mjs?v=2';
import {fragmentPosition,hazardState,impactArea,projectileArea} from './contacte.mjs';

const H=507;
export const art=name=>'multivers/realitat21/art/'+name+'.webp';
export const shared=name=>'multivers/art/'+name+'.webp?v=4';
const known={squirrel:'esquirol',beaver:'castor',mole:'talp',deer:'cervol',rabbit:'conill',owl:'mussol',boar:'senglar'};
export const actorArt=name=>art(known[name]??name);
const images=new Map();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const options=[0,1,2,3,4,5];
export function createScreen(canvas){
  const c=canvas.getContext('2d',{alpha:false});
  let W=canvas.width,camera=0,scene='',maximum=0;
  const resize=new ResizeObserver(([{contentRect:{width,height}}])=>{
    if(height>0&&width>0)W=Math.max(1,Math.round(H*width/height));
  });
  resize.observe(canvas);
  function get(source){
    if(!images.has(source)){
      const image=new Image();image.src=source;images.set(source,image);
    }
    const image=images.get(source);
    return image.complete&&image.naturalWidth?image:null;
  }
  function draw(source,x,y,w,h){
    const im=get(source);if(im)c.drawImage(im,x,y,w,h);
  }
  function sprite(source,x,y,h,dir=1,opacity=1){
    const im=get(source);if(!im)return;
    const w=im.naturalWidth/im.naturalHeight*h;
    c.save();c.globalAlpha=opacity;c.translate(x,y);c.scale(dir,1);
    c.drawImage(im,-w/2,-h,w,h);c.restore();
  }
  function background(stage){
    const source=art('mon-'+stage), im=get(source);
    c.fillStyle='#192439';c.fillRect(0,0,W,H);
    if(!im)return;
    const scale=Math.max((W+235)/im.naturalWidth,H/im.naturalHeight);
    const w=im.naturalWidth*scale,h=im.naturalHeight*scale;
    c.drawImage(im,-clamp(camera/Math.max(1,maximum),0,1)*(w-W),-(h-H)*.5,w,h);
    c.fillStyle='#15223b18';c.fillRect(0,0,W,H);
  }
  function landscape(game){
    const {map,time}=game,theme=map.theme;
    const stage=game.guard?5:options[theme];
    background(stage);
    const dirt=['#173f36','#4a332d','#24274b','#242039','#282438'][theme];
    for(let i=0;i<=Math.ceil(W/200);i++){
      const anchor=Math.floor((camera*.38)/200)*200+i*200;
      const x=anchor-camera*.38;
      const type=theme===2||theme===4?'fragment':'llanterna';
      sprite(art(type),x,445,theme===2?47:38,1,.43);
    }
    for(const s of game.platforms){
      const x=s.x-camera;
      if(x+s.w<0||x>W)continue;
      if(s.kind==='solid'){
        c.fillStyle=dirt;c.fillRect(x,s.y+8,s.w,Math.max(0,H-s.y));
        for(let l=0;l<s.w;l+=160){
          const width=Math.min(160,s.w-l);
          if(x+l+width>=0&&x+l<=W)draw(art('terra-'+theme),x+l,s.y-4,width,36);
        }
      } else {
        c.save();c.globalAlpha=s.active?s.kind==='fall'&&s.fall>.16?.67:1:.22;
        draw(art('terra-'+theme),x,s.y-4,s.w,28);c.restore();
      }
    }
    for(const g of map.gates??[])if(!game.fulfilled(g.requires))draw(art('porta'),g.x-camera-8,g.y,52,g.h);
    for(const h of map.hazards??[]){
      const state=hazardState(h,time);
      const x=h.x-camera;
      const style={safe:'#78b5cd48',warning:'#ffbe59c0',active:'#ff5375ed'}[state];
      c.save();c.fillStyle=style;c.fillRect(x,h.y,h.w,h.h);
      c.strokeStyle=style;c.lineWidth=2;c.strokeRect(x,h.y,h.w,h.h);
      if(state!=='safe'){
        c.beginPath();c.rect(x,h.y,h.w,h.h);c.clip();
        for(let l=x-h.h;l<x+h.w;l+=13){
          c.beginPath();c.moveTo(l,h.y+h.h);c.lineTo(l+h.h,h.y);c.strokeStyle='#ffecdd93';c.stroke();
        }
      }
      c.restore();
    }
    if(map.id==='corromput'){
      sprite('torre-de-xocolata/art/rajola-0.webp',505-camera,417,34,1,.8);
      sprite('dia12/moneda.webp',540-camera,430,18,1,.7);
    }
  }
  function signals(game){
    const {time,player:p,record,map}=game;
    for(const o of map.points){
      const x=o.x-camera;
      if(x<-100||x>W+100)continue;
      if(o.kind==='npc')sprite(actorArt(o.actor),x,o.y,78);
      if(o.kind==='check')sprite(art('llanterna'),x,o.y,67,1,record.checkpoint===o.id?1:.72);
      if(o.kind==='switch'||o.kind==='shield'||o.kind==='puzzle'){
        if(o.kind==='shield'&&game.guard?.phase!==1)continue;
        sprite(art('interruptor'),x,o.y,45,1,game.fulfilled(o.id)||game.guard?.anchors.includes(o.id)?.55:1);
      }
      if(o.kind==='exit'||o.kind==='teleport')sprite(art('portal'),x,o.y,100,1,o.kind==='exit'&&!game.eligible()?.55:.94);
      if(o.kind==='crystal'){
        const lit=game.fulfilled(o.id)||Math.abs(o.x-p.x)<115;
        sprite(art('fragment'),x,o.y,71,1,lit?1:.28);
      }
      if(o.kind==='rescue'){
        sprite(actorArt(o.actor),x,o.y,64);
        if(!game.fulfilled(o.id))sprite(art('portal'),x,o.y,86,1,.6);
      }
      if(o.kind==='cage'){
        if(game.guard?.defeated)sprite(art('hulk-repos'),x,o.y,70);
        else sprite(art('gabia'),x,o.y,109);
      }
    }
    for(const q of map.items){
      if(record[q.required?'required':'optional'].includes(q.id))continue;
      const {x:worldX,y}=fragmentPosition(q,game.platforms,time);
      const x=worldX-camera;
      if(x<-30||x>W+30)continue;
      if(q.required){
        c.save();c.shadowColor='#ffe4a8';c.shadowBlur=15;
        sprite(art('fragment'),x,y+16,34);c.restore();
      }else sprite(art('fragment'),x,y+14,29,1,.78);
    }
    for(const box of game.crates)sprite(art('caixa'),box.x-camera,box.y,42);
  }
  function actors(game){
    const {time,player:p}=game;
    for(const e of game.enemies){
      if(Math.abs(e.x-camera-W/2)>W/2+85)continue;
      const h=e.type==='boar'?72:e.type==='owl'?56:49;
      c.save();
      if(!e.safe){c.shadowColor='#ce72ff';c.shadowBlur=11;}
      const spriteName=known[e.type]+(e.safe?'-lliure':Math.floor(time*6)%2?'-2':'');
      sprite(art(spriteName),e.x-camera,e.y,h,e.safe?1:Math.cos(time*1.12+e.baseX*.003)<0?-1:1,e.safe ? .76 : 1);
      c.restore();
    }
    const b=game.guard;
    if(b&&!b.defeated){
      if(b.phase>=1){
        const edge=b.turn%2?5090:4100;
        sprite(art('portal'),edge-camera,428,118,1,b.clock<1.6?.7:.32);
        if(b.phase===2)sprite(art('portal'),9200-edge-camera,420,135,1,b.clock<2.1?.58:.25);
      }
      if(b.phase!==1&&b.clock<1.38&&b.mark!=null){
        const {x,y,w,h}=impactArea(b);
        c.fillStyle=b.clock>=1.17?'#ff558dd9':'#ffb65c75';
        c.fillRect(x-camera,y,w,h);
        c.strokeStyle='#ffe2ab';c.strokeRect(x-camera,y,w,h);
      }
      c.save();c.shadowColor=vulnerable(b)?'#fff399':'#c56fff';c.shadowBlur=18;
      sprite(art(b.y<419?'guardia-salt':'guardia'),b.x-camera,b.y,167,p.x<b.x?1:-1,b.hit>0&&Math.floor(time*23)%2?.58:1);
      c.restore();
      for(const q of b.projectiles){
        if(q.life<=0)continue;
        const {x,y,w,h}=projectileArea(q);
        if(q.type==='wave'){c.fillStyle='#ff96e0aa';c.fillRect(x-camera,y,w,h);}
        draw(art(q.type==='creature'?'conill':'fragment'),x-camera-3,y-3,w+6,h+6);
      }
    }
    let pose='repos';
    if(p.hurt>.75)pose='cop';
    else if(p.attack)pose='atac';
    else if(p.action)pose='interactua';
    else if(p.land)pose='aterratge';
    else if(!p.ground)pose=p.vy>55?'cau':!p.second?'doble':'salt';
    else if(Math.abs(p.vx)>30)pose=(Math.abs(p.vx)>235?'cursa-':'camina-')+(Math.floor(time*10)%2+1);
    sprite(art('patri-'+pose),p.x-camera,p.y,77,p.dir,p.hurt>0&&Math.floor(time*18)%2?.58:1);
    if(p.glow>0||game.record.missions.includes('cristall')) {
      for(let i=0;i<3;i++){
        c.fillStyle='#ffde8a';
        c.beginPath();c.arc(p.x-camera-3+p.dir*12+Math.sin(time*3+i*2)*16,p.y-48+Math.cos(time*3+i*2)*10,1.8,0,Math.PI*2);c.fill();
      }
    }
    for(const q of game.shots)sprite(art('fragment'),q.x-camera,q.y+12,23,q.vx<0?-1:1);
    for(const a of game.particles){
      c.globalAlpha=Math.min(1,a.life*3);c.fillStyle=a.color;
      c.beginPath();c.arc(a.x-camera,a.y,3,0,Math.PI*2);c.fill();
    }
    c.globalAlpha=1;
  }
  return function paint(game,dt){
    if(canvas.width!==W)canvas.width=W;
    if(scene!==game.map.id){scene=game.map.id;camera=0;}
    maximum=Math.max(0,game.map.width-W);
    camera=Math.min(camera,maximum);
    const target=clamp(game.player.x-W*.43,0,maximum);
    if(Math.abs(target-camera)>850)camera=target;
    else camera+= (target-camera)*Math.min(1,dt*7.5);
    landscape(game);signals(game);actors(game);
  };
}
