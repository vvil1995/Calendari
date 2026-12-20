import {FLOOR} from './mapes.mjs?v=2';
import {arenaBounds,createGuardian,strike,updateGuardian} from './guardia.mjs?v=4';

import {canCollect,enemyArea,fragmentPosition,guardianArea,hazardState,hitsPlayer,overlaps} from './contacte.mjs?v=4';

const H=53,W=15,G=1040,J=450;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

const overlap=(a,b,c,d)=>b>c&&a<d;
const ranges={rabbit:1,owl:1,boar:2};
const tile=p=>({...p,baseX:p.x,baseY:p.y,baseKind:p.kind,fall:0,active:true});

export function newStage(){return {checkpoint:null,missions:[],required:[],optional:[],talked:[],freed:[],lives:3,boss:false};}

export class Expedition{
  constructor(map,record,emit=()=>{}){
    this.map=map;this.record=record;this.gravity=1;this.actor='patri';this.emit=emit;this.time=0;this.particles=[];
    this.platforms=map.platforms.map(tile);
    this.crates=(map.crates??[]).map(c=>({...c,base:c.x,vy:0}));
    this.enemies=map.enemies.map(e=>({...e,baseX:e.x,baseY:e.y,hp:ranges[e.type],safe:record.freed.includes(e.id)}));
    this.shots=[];this.guard=record.boss?createGuardian():null;
    if(this.guard&&record.boss==='won')this.guard.defeated=true;
    this.spawn();
  }
  invertGravity(){
    if(!this.map.invertible)return;
    const p=this.player;
    p.y-=H*this.gravity;
    this.gravity*=-1;
    Object.assign(p,{vy:0,ground:null,coyote:0,buffer:0,second:true});
    this.emit('gravity');
  }
  spawn(){
    this.gravity=1;
    const checkpoint=this.map.points.find(p=>p.id===this.record.checkpoint);
    const x=this.guard&&!this.guard.defeated?4115:checkpoint?.x??84;
    this.player={x,y:checkpoint?.y??FLOOR,vx:0,vy:0,dir:1,ground:null,coyote:0,buffer:0,second:true,hurt:.68,cool:0,attack:0,land:0,action:0,glow:0};
    this.player.ground=this.platforms.find(s=>s.y===this.player.y&&x>s.x&&x<s.x+s.w)??null;
    this.shots=[];
    for(const c of this.crates){c.x=c.base;c.y=FLOOR;c.vy=0;}
    for(const p of this.platforms){p.fall=0;}
  }
  damage(from,fall=false,reason='Contacte amb un enemic corromput.'){
    const p=this.player;
    if(p.hurt>0&&!fall)return;
    this.record.lives--;this.emit('hurt',reason);
    if(this.record.lives<=0){
      this.record.lives=3;
      if(this.guard&&!this.guard.defeated)this.guard=createGuardian();
      this.spawn();this.emit('checkpoint','Tornes a l’últim punt segur amb tres vides.');
    }else if(fall){
      this.spawn();
    }else{
      p.hurt=1.35;p.vx=p.x<from?-180:180;p.vy=-210*this.gravity;p.ground=null;p.coyote=0;
    }
  }
  add(kind,id,x,y){
    if(this.record[kind].includes(id))return false;
    this.record[kind].push(id);
    if(kind==='required'||kind==='optional')this.player.glow=1.5;
    if(Number.isFinite(x))this.sparkle(x,y,kind==='required'?'#ffde81':'#93f1ff');
    this.emit(kind,id);return true;
  }
  sparkle(x,y,color='#9feaff'){
    for(let i=0;i<9;i++){
      const a=i/9*Math.PI*2;
      this.particles.push({x,y,vx:Math.cos(a)*86,vy:Math.sin(a)*86,life:.5,color});
    }
  }
  fulfilled(id){return this.record.missions.includes(id)||this.record.required.includes(id);}
  eligible(){return (!this.map.npc||this.record.talked.includes(this.map.npc))&&this.map.goals.every(id=>this.fulfilled(id));}
  near(){
    const p=this.player;
    return this.map.points.filter(o=>{
      if(o.kind==='check'||o.kind==='crystal')return false;
      if(o.kind==='shield')return this.guard?.phase===1&&!this.guard.anchors.includes(o.id);
      if(o.kind==='cage')return this.guard?.defeated;
      if(o.kind==='guardian')return !this.guard;
      return true;
    }).map(o=>({...o,d:Math.hypot(o.x-p.x,(o.y-p.y)*1.3)})).filter(o=>o.d<96).sort((a,b)=>a.d-b.d)[0];
  }
  interact(){
    const o=this.near();
    if(!o)return;
    this.player.action=.35;
    if(o.kind==='npc'){this.add('talked',o.id);this.emit('npc',o);return;}
    if(o.kind==='exit'){
      if(this.eligible())this.emit('exit');
      else this.emit('notice',this.map.npc&&!this.record.talked.includes(this.map.npc)?'Parla amb l’animal que t’espera al començament.':'Completa primer l’objectiu d’aquest lloc.');
      return;
    }
    if(o.kind==='switch'){
      if(o.weight&&!this.crates.some(c=>c.id===o.weight&&Math.abs(c.x-o.x)<54&&Math.abs(c.y-o.y)<30)){
        this.emit('notice','Empeny la caixa fins a la placa.');return;
      }
      if(this.add('missions',o.id,o.x,o.y-24))this.emit('notice',o.name+' activat.');
      return;
    }
    if(o.kind==='rescue'){
      if(!this.record.freed.includes(o.enemy)){this.emit('notice','Dissipa la corrupció del guàrdia que protegeix la presó.');return;}
      if(this.add('required',o.id,o.x,o.y-35))this.emit('rescue',o);
      return;
    }
    if(o.kind==='teleport'){
      Object.assign(this.player,o.to,{vx:0,vy:0,ground:null,buffer:0,second:true});
      this.emit('portal');return;
    }
    if(o.kind==='puzzle'){
      if(this.fulfilled('seq'))return;
      if(!['f1','f2','f3'].every(id=>this.fulfilled(id))){this.emit('notice','Activa abans els tres segells.');return;}
      this.emit('puzzle');return;
    }
    if(o.kind==='guardian'){
      if(!this.eligible()){this.emit('notice','La sala només s’obre amb el terminal resolt.');return;}
      this.guard=createGuardian();this.record.boss=true;this.record.checkpoint='arena';this.spawn();this.emit('guardian');return;
    }
    if(o.kind==='shield'){
      this.guard.anchors.push(o.id);this.sparkle(o.x,o.y-25);this.emit('switch');
      this.emit('notice',this.guard.anchors.length===2?'Escut desestabilitzat. Espera que s’obri l’armadura.':'Una àncora desactivada. Toca l’altra.');
      return;
    }
    if(o.kind==='cage')this.emit('cage');
  }
  step(dt,input){
    const p=this.player, gravity=this.gravity;
    const isHulk=this.actor==='hulk', halfWidth=isHulk?12:W, height=isHulk?27:H;
    this.time+=dt;
    for(const k of ['hurt','cool','attack','land','action','glow'])p[k]=Math.max(0,(p[k]??0)-dt);
    p.buffer=input.jump ? .14:Math.max(0,p.buffer-dt);
    p.coyote=p.ground?.active ? .11:Math.max(0,p.coyote-dt);
    for(const s of this.platforms){
      const beforeX=s.x,beforeY=s.y;
      const enabled=!s.requires||this.fulfilled(s.requires), arenaMoving=s.kind==='arena'&&this.guard?.phase>=1;
      if(s.kind==='moving'&&enabled||arenaMoving){
        const f=Math.sin(this.time*Math.PI*2/(s.period??4));
        s.x=s.baseX+f*(s.dx??0);s.y=s.baseY+f*(s.dy??0);
      }
      s.active=(!s.hideUntil||enabled)&&(s.kind!=='blink'||this.time%(s.period??4)<(s.period??4)*.69);
      if(s.kind==='fall'){
        if(p.ground===s||s.fall>0)s.fall+=dt;
        if(s.fall>.48)s.y=s.baseY+(s.fall-.48)**2*550;
        if(s.fall>2){s.y=s.baseY;s.fall=0;}
      }
      if(p.ground===s&&s.active){p.x+=s.x-beforeX;p.y+=s.y-beforeY;}
    }
    const direction=Number(input.right)-Number(input.left),sled=p.ground?.kind==='ice';
    const target=direction*(isHulk?(input.run?400:265):(input.run?335:210));
    const acceleration=sled?430:p.ground?1420:1020;
    p.vx+=clamp(target-p.vx,-acceleration*dt,acceleration*dt);
    if(direction)p.dir=direction;
    if(p.buffer>0&&p.coyote>0){
      p.vy=-(isHulk?265:J)*gravity;p.ground=null;p.coyote=0;p.buffer=0;this.emit('jump');
    }else if(!isHulk&&input.jump&&!p.ground&&p.second){
      p.vy=-414*gravity;p.second=false;p.buffer=0;
      this.sparkle(p.x,p.y-18);this.emit('double');
    }
    if(!isHulk&&input.attack&&p.cool===0){
      p.cool=.47;p.attack=.2;this.shots.push({x:p.x+p.dir*26,y:p.y-32,vx:p.dir*550,life:.67});this.emit('attack');
    }
    const oldY=p.y,oldX=p.x;
    const arena=this.guard&&!this.guard.defeated?arenaBounds():{left:18,right:this.map.width-18};
    p.x=clamp(p.x+p.vx*dt,arena.left,arena.right);
    for(const g of this.map.gates??[]){
      const top=gravity===1?p.y-height:p.y;
      if(this.fulfilled(g.requires)||!overlaps(g,p.x-halfWidth,top,2*halfWidth,height))continue;
      if(oldX<=g.x)p.x=g.x-halfWidth;
      else if(oldX>=g.x+g.w)p.x=g.x+g.w+halfWidth;
      else p.x=oldX;
      p.vx=0;
    }
    for(const c of this.crates){
      if(Math.abs(p.x-c.x)>34||p.y<c.y-35||p.y-H>c.y)continue;
      if(direction&&p.ground){
        const move=direction*117*dt, next=c.x+move;
        const safe=this.platforms.some(s=>s.kind==='solid'&&next>s.x+14&&next<s.x+s.w-14);
        if(safe)c.x=next;
      }
      p.x=c.x+(oldX<c.x?-34:34);p.vx=0;
    }
    p.vy+=G*dt*gravity;p.y+=p.vy*dt;
    const beforeGround=p.ground;p.ground=null;
    if(p.vy*gravity>=0){
      let landing=null;
      for(const s of this.platforms){
        if(!s.active||(s.face&&s.face!==gravity)||!overlap(p.x-halfWidth,p.x+halfWidth,s.x,s.x+s.w))continue;
        if((oldY-s.y)*gravity<=9&&(p.y-s.y)*gravity>=0&&(!landing||(s.y-landing.y)*gravity<0))landing=s;
      }
      for(const c of gravity===1?this.crates:[]){
        const top=c.y-36;
        if(overlap(p.x-W,p.x+W,c.x-19,c.x+19)&&oldY<=top+3&&p.y>=top&&(!landing||top<landing.y))landing={y:top,active:true};
      }
      if(landing){
        if(!beforeGround&&p.vy*gravity>125)p.land=.13;
        p.y=landing.y;p.vy=0;p.ground=landing;p.second=true;
      }
    }
    if(p.y>630||p.y<-130){this.damage(p.x,true,'Caiguda al buit.');return;}
    for(const h of this.map.hazards??[])if(this.hazard(h)&&(gravity===1?hitsPlayer(p,h):overlaps(h,p.x-10,p.y+2,20,39)))this.damage(h.x+h.w/2,false,'Has tocat una esquerda activa.');
    for(const q of this.map.items){
      const point=fragmentPosition(q,this.platforms,this.time);
      if(canCollect(gravity===1?p:{x:p.x,y:p.y+H},point))this.add(q.required?'required':'optional',q.id,point.x,point.y);
    }
    for(const marker of this.map.points){
      if(marker.kind==='check'&&p.ground&&Math.abs(p.x-marker.x)<30&&Math.abs(p.y-marker.y)<24&&this.record.checkpoint!==marker.id){
        this.record.checkpoint=marker.id;this.record.lives=3;this.emit('checkpoint','Punt segur activat.');
      }
      if(marker.kind==='crystal'&&Math.abs(p.x-marker.x)<66&&Math.abs(p.y-marker.y)<72&&this.add('missions',marker.id,marker.x,marker.y-34)){
        this.emit('crystal');return;
      }
    }
    this.combat(dt,oldY);
    if(input.interact)this.interact();
    for(const a of this.particles){a.x+=a.vx*dt;a.y+=a.vy*dt;a.life-=dt;}
    this.particles=this.particles.filter(a=>a.life>0);
  }
  hazard(h){return hazardState(h,this.time)==='active';}
  combat(dt,oldY){
    const p=this.player;
    for(const e of this.enemies){
      if(e.safe)continue;
      e.x=e.baseX+Math.sin(this.time*(e.type==='owl'?1.5:1.12)+e.baseX*.003)*e.range;
      e.y=e.baseY+(e.type==='owl'?Math.sin(this.time*2.7)*29:0);
      const area=enemyArea(e);
      if(e.type==='rabbit'&&p.vy>0&&oldY<=area.y+6&&p.y>=area.y&&overlaps(area,p.x-11,p.y-10,22,10)){
        this.purify(e);p.vy=-296;p.ground=null;p.second=true;
      }else if(hitsPlayer(p,area))this.damage(e.x);
    }
    if(this.guard&&!this.guard.defeated){
      const b=this.guard;
      updateGuardian(b,dt,p,(x,reason)=>this.damage(x,false,reason),this.emit);
      const area=guardianArea(b);
      if(b.phase!==1&&p.vy>0&&oldY<=area.y+6&&p.y>=area.y&&overlaps(area,p.x-11,p.y-10,22,10)&&strike(b,this.emit)){
        p.vy=-325;p.ground=null;p.second=true;
      }else if(hitsPlayer(p,area))this.damage(b.x,false,'Has tocat el Guardià.');
    }
    for(const s of this.shots){
      s.x+=s.vx*dt;s.life-=dt;
      for(const e of this.enemies){
        if(e.safe||Math.abs(s.x-e.x)>25||s.y<e.y-52||s.y>e.y)continue;
        e.hp--;s.life=0;
        if(e.hp<=0)this.purify(e);
        else{this.sparkle(e.x,e.y-26,'#dca4ff');this.emit('enemy');}
        break;
      }
      const b=this.guard;
      const creature=b?.projectiles.find(q=>q.type==='creature'&&Math.abs(q.x-s.x)<27&&Math.abs(q.y-s.y)<35);
      if(s.life>0&&creature){s.life=0;creature.life=0;this.sparkle(creature.x,creature.y);}
      if(s.life>0&&b&&!b.defeated&&Math.abs(s.x-b.x)<57&&s.y>b.y-113&&s.y<b.y){strike(b,this.emit);s.life=0;}
    }
    this.shots=this.shots.filter(s=>s.life>0);
  }
  purify(e){
    e.safe=true;this.add('freed',e.id,e.x,e.y-25);this.emit('enemy');
    if(e.type==='boar'&&e.id.endsWith('d'))this.add('optional','purificat-'+e.id,e.x,e.y-35);
  }
}
