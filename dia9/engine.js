import { createLevel,FLOOR } from './levels.js';

const PLAYER_W=25, PLAYER_H=56;
const GRAVITY=880, JUMP=490;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const touch=(p,x,y,w,h)=>p.x+PLAYER_W/2>x && p.x-PLAYER_W/2<x+w && p.y>y && p.y-PLAYER_H<y+h;
const intersects=(a,b,c,d)=>b>c&&a<d;

export class Game {
  constructor(id=0,lives=3,coins=0,emit=()=>{}){
    this.level=createLevel(id);
    this.emit=emit;
    this.lives=lives;
    this.coins=coins;
    this.initialCoins=coins;
    this.time=0;
    this.player={x:75,y:FLOOR,vx:0,vy:0,dir:1,ground:null,coyote:0,buffer:0,shield:0,coffee:0,hurt:0};
    this.dog={x:40,y:FLOOR,dir:1};
    this.trail=[];
    this.particles=[];
    this.checkpoint=null;
    this.done=false;
  }

  sparkle(x,y,color='#ffe099',count=10){
    for(let i=0;i<count;i++){
      const angle=Math.random()*Math.PI*2;
      const speed=35+Math.random()*110;
      this.particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-34,life:.35+Math.random()*.43,color});
    }
  }

  take(kind,x,y){
    if(kind==='coin')this.coins++;
    if(kind==='heart')this.lives=Math.min(3,this.lives+1);
    if(kind==='coffee')this.player.coffee=8;
    if(kind==='star')this.player.shield=7;
    this.sparkle(x,y,kind==='heart'?'#ff8b95':kind==='star'?'#fff5b0':'#ffce77');
    this.emit(kind);
  }

  damage(fall=false,from=this.player.x){
    const p=this.player;
    if(this.done || (!fall&&(p.hurt>0||p.shield>0)))return;
    this.lives--;
    this.emit('hurt');
    this.sparkle(p.x,p.y-25,'#fd8c9c');
    if(this.lives===0){
      this.done=true;
      this.emit('lost');
      return;
    }
    if(fall){
      this.spawn();
    }else{
      p.vx=p.x<from?-155:155;
      p.vy=-225;
      p.ground=null;
      p.coyote=0;
      p.hurt=1.5;
    }
  }

  spawn(){
    const x=this.checkpoint ? this.checkpoint.x+16 : 75;
    Object.assign(this.player,{x,y:FLOOR,vx:0,vy:0,ground:null,coyote:0,buffer:0,hurt:1.55});
    Object.assign(this.dog,{x:x-28,y:FLOOR});
    this.trail.length=0;
  }

  step(dt,input){
    if(this.done)return;
    const p=this.player,l=this.level;
    this.time+=dt;
    p.coffee=Math.max(0,p.coffee-dt);
    p.shield=Math.max(0,p.shield-dt);
    p.hurt=Math.max(0,p.hurt-dt);
    p.buffer=input.pressed ? .13 : Math.max(0,p.buffer-dt);
    for(const platform of l.platforms){
      if(platform.kind!=='moving')continue;
      const x=platform.x,y=platform.y;
      platform.x=platform.base+Math.sin(this.time*1.35+platform.phase)*platform.travel;
      platform.y=platform.baseY+Math.sin(this.time*1.65+platform.phase)*platform.vertical;
      if(p.ground===platform){p.x+=platform.x-x;p.y+=platform.y-y;}
    }
    const direction=Number(input.right)-Number(input.left);
    const ice=p.ground?.kind==='ice';
    const speed=p.coffee>0?208:145;
    const acceleration=ice ? (direction?410:108) : (direction?1100:960);
    const target=direction*speed;
    p.vx+=clamp(target-p.vx,-acceleration*dt,acceleration*dt);
    if(direction)p.dir=direction;
    p.coyote=p.ground?.kind ? .105 : Math.max(0,p.coyote-dt);
    if(p.buffer>0&&p.coyote>0){
      p.vy=-JUMP;p.ground=null;p.buffer=0;p.coyote=0;
      this.emit('jump');
    }
    if(!input.jump && p.vy < -235)p.vy+=960*dt;
    const oldY=p.y,oldX=p.x;
    p.vy+=GRAVITY*dt;
    const belt=p.ground?.belt ?? 0;
    p.x=clamp(p.x+(p.vx+belt)*dt,PLAYER_W/2,l.width-PLAYER_W/2);
    p.y+=p.vy*dt;
    p.ground=null;
    if(p.vy>=0){
      let landing=null;
      for(const s of l.platforms){
        if(!intersects(p.x-PLAYER_W/2,p.x+PLAYER_W/2,s.x,s.x+s.w))continue;
        if(oldY<=s.y+3&&p.y>=s.y&&(!landing||s.y<landing.y))landing=s;
      }
      if(landing){
        p.y=landing.y;p.vy=0;p.ground=landing;
        if(p.buffer>0)p.coyote=.105;
      }
    }else{
      for(const g of l.gifts){
        const bottom=g.y+14;
        const near=intersects(Math.min(oldX,p.x)-PLAYER_W/2,Math.max(oldX,p.x)+PLAYER_W/2,g.x-16,g.x+16);
        const reached=oldY-PLAYER_H>=bottom-9&&p.y-PLAYER_H<=bottom;
        if(!g.open&&near&&reached){
          g.open=true;
          p.y=bottom+PLAYER_H;p.vy=35;
          for(let i=0;i<3;i++)this.take('coin',g.x+(i-1)*8,g.y-13);
          this.emit('gift');
          break;
        }
      }
    }
    const water=l.water.find(pool=>p.y>=pool.y&&touch(p,pool.x,pool.y-1,pool.w,120));
    if(water){
      this.sparkle(p.x,water.y,'#8fe9f3',20);
      this.emit('splash');
      this.damage(true);
      return;
    }
    if(p.y>FLOOR+118){this.damage(true);return;}

    const oldDogX=this.dog.x;
    this.trail.push({x:p.x,y:p.y});
    const trailLength=22;
    const delayed=this.trail.length>trailLength ? this.trail.shift() : {x:p.x-p.dir*32,y:p.y};
    this.dog.x+=(delayed.x-this.dog.x)*Math.min(1,dt*13);
    this.dog.y+=(delayed.y-this.dog.y)*Math.min(1,dt*16);
    if(Math.abs(this.dog.x-p.x)>155||this.dog.y>FLOOR+60){
      this.dog.x=p.x-p.dir*28;this.dog.y=p.y;
    }
    if(Math.abs(oldDogX-this.dog.x)>.2)this.dog.dir=Math.sign(this.dog.x-oldDogX);

    for(const npc of l.checkpoints){
      if(!npc.used&&Math.abs(p.x-npc.x)<25&&p.y>FLOOR-70&&p.y<=FLOOR+1){
        npc.used=true;this.checkpoint=npc;
        this.take(this.lives<3?'heart':'coffee',npc.x,FLOOR-65);
        this.emit('checkpoint',npc.text);
      }
    }
    for(const item of l.pickups){
      if(item.used)continue;
      const y=item.y+Math.sin(this.time*4+item.x)*3;
      const dogCaught=item.kind==='coin'&&Math.abs(this.dog.x-item.x)<24&&Math.abs(this.dog.y-17-y)<19;
      if(dogCaught||touch(p,item.x-10,y-10,20,20)){
        item.used=true;this.take(item.kind,item.x,y);
      }
    }
    for(const e of l.enemies){
      if(e.dead||Math.abs(e.x-p.x)>825)continue;
      e.x+=e.dir*(e.kind==='parcel'?46:52)*dt;
      if(e.x<e.min||e.x>e.max){e.dir*=-1;e.x=clamp(e.x,e.min,e.max);}
      e.feet=e.y-(e.kind==='parcel'?Math.abs(Math.sin(this.time*4+e.min))*27:0);
      const top=e.feet-(e.kind==='snow'?35:29);
      if(!touch(p,e.x-15,top,30,e.feet-top))continue;
      if(p.shield>0||(p.vy>0&&oldY<=top+9)){
        e.dead=true;
        if(p.vy>0){p.y=top;p.vy=-290;}
        this.sparkle(e.x,top,'#b7efce');this.emit('stomp');
      }else this.damage(false,e.x);
    }
    for(const h of l.hazards){
      if(touch(p,h.x-13,h.y-7,26,15))this.damage(false,h.x);
    }
    for(const speck of this.particles){
      speck.x+=speck.vx*dt;speck.y+=speck.vy*dt;speck.vy+=200*dt;speck.life-=dt;
    }
    this.particles=this.particles.filter(speck=>speck.life>0);
    if(!this.done&&p.x>=l.finish&&p.y<=FLOOR+1){
      this.done=true;this.emit('finish');
    }
  }
}
