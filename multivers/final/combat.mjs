import {FactoryRun} from '../realitat23/equip.mjs';
import {hitsPlayer,projectileArea,overlaps} from '../realitat21/contacte.mjs';

export const names={patri:'Patri',hulk:'Hulk',victor:'Víctor'};
export const titles=['La fúria del Devorador','La fortalesa dimensional','L’última esperança'];
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const ledge=(x,y,w,kind='one',extra={})=>({x,y,w,h:24,kind,...extra});
const point=(id,actor,x,y,requires,kind='switch')=>({id,actor,x,y,kind,requires,name:id});
const unlock=(requires)=>({requires,hideUntil:true});
export function layout(phase){
 const team=phase!==1, fortress=phase===2;
 const width=team?1550:900;
 const blocks=team?[{id:'pes',x:700,to:870}]:[];
 const platforms=[ledge(0,430,width,'solid')];
 const gates=[],points=[];
 if(team){
  // The left duct has a lower passage and a raised service walk.
  platforms.push(ledge(260,403,105),ledge(140,403,75));
  gates.push({x:222,y:290,w:16,h:140,requires:'clau'});
  points.push(point('clau','hulk',310,403));
  if(!fortress)points.push(point('valvula','hulk',175,403,'clau'));
  points.push(point('hulk','hulk',52,430,fortress?'clau':'valvula'),
   point('pes','victor',660,430,'hulk','block'));
  if(fortress){
   blocks.push({id:'pes2',x:1080,to:1210});
   points.push(point('pont','patri',870,340,'pes'),point('pes2','victor',1040,430,'pont','block'),
    point('victor','victor',1325,430,'pes2'),point('patri','patri',1400,130,'victor'));
   platforms.push(ledge(980,226,137,'moving',{...unlock('victor'),dx:60,period:4.7}),
    ledge(1230,130,220,'one',unlock('victor')));
  }else points.push(point('victor','victor',1000,430,'pes'));
  for(const b of blocks)platforms.push(ledge(b.to-45,340,90,'one',unlock(b.id)));
 }
 if(!fortress){
  const shift=team?650:0;
  platforms.push(ledge(shift+140,332,135,team?'blink':'one',{period:5}),
   ledge(shift+365,255,140,'moving',{dy:32,period:4}),
   ledge(shift+545,332,115,team?'blink':'one',{period:6.5}));
 }
 return {id:'ultim',width,platforms,points,blocks,gates,enemies:[],items:[],goals:[]};
}
const patterns=[['orb'],['wave'],['rain'],['creature']];
const surge=[['wave','rain'],['creature','orb'],['rain','orb'],['wave','creature']];
const tips={orb:'Salta les esferes',wave:'Salta l’ona baixa',rain:'Surt de les marques',creature:'Dispara a les criatures o salta'};
export class Battle extends FactoryRun{
 constructor(phase,emit=()=>{}){
  super(layout(phase),emit);
  this.phase=phase;
  this.mode=phase===1?'duel':'team';
  this.hp=phase===1?19:phase===2?11:8;
  this.bossX=phase===1?773:1423;
  this.volley=0;this.hazards=[];this.schedule=[];this.window=0;this.next=2;
  this.switchDelay=0;this.signal=0;this.stable=0;this.flash=0;this.won=false;
  this.finale=0;
  this.select('patri');
  if(phase!==1){
   for(const [id,x] of Object.entries({hulk:494,patri:547,victor:604}))this.team.members[id].x=x;
   this.select('hulk');this.bossX=1080;
  }else this.player.x=310;
 }
 get count(){return Object.keys(names).filter(id=>this.fulfilled(id)).length}
 get target(){
  return this.map.points.find(q=>!this.fulfilled(q.id)&&(!q.requires||this.fulfilled(q.requires)));
 }
 get hint(){
  if(this.mode==='finish')return 'Quatre veus. Una sola llum.';
  if(this.mode==='team'&&this.target&&this.target.actor!==this.actor)return 'Tria el retrat '+({patri:'de la Patri',victor:'del Víctor',hulk:'del Hulk'})[this.target.actor]+'.';
  if(this.mode==='team'&&this.schedule.some(a=>a.at>this.time&&Math.abs(a.marks[0]-this.player.x)<40))return 'Aparta’t de la marca violeta!';
  if(this.mode==='team')return ({
   clau:'Hulk · Entra a l’esquerra i salta al polsador blau.',
   valvula:'Hulk · Salta al segon replà i activa la vàlvula.',
   hulk:'Hulk · Evita el raig i activa el nucli de l’esquerra.',
   pes:'Víctor · A la dreta, empeny el bloc fins a la placa.',
   pont:'Patri · Salta sobre el bloc i activa el relé.',
   pes2:'Víctor · Passa el primer bloc i empeny el segon.',
   victor:'Víctor · Activa el nucli a la dreta del bloc.',
   patri:'Patri · Fes un doble salt des del bloc al pont mòbil. Puja al nucli.'
  })[this.target?.id]??'Escut desactivat';
  if(this.window>0)return this.hp===1?'Ara! Toca Cop final!':this.player.x<this.bossX-412?'Acosta’t a la dreta i ataca!':'Sense escut! Mira a la dreta i ataca!';
  return this.schedule.filter(a=>a.end>this.time).map(a=>tips[a.kind]).join(' · ')||'Esquiva i espera que l’escut caigui.';
 }
 get face(){return this.phase===3&&this.mode!=='team'?650:0}
 switchTo(id){
  if(this.mode!=='team'||this.actor===id||this.switchDelay>0||!Object.hasOwn(names,id))return;
  this.select(id);this.switchDelay=.25;this.emit('swap');
 }
 near(){
  const q=this.target,p=this.player;
  if(!q||this.mode!=='team'||q.actor!==this.actor||!p.ground)return;
  if(Math.abs(p.x-q.x)>54||Math.abs(p.y-q.y)>(['clau','valvula'].includes(q.id)?6:31))return;
  if(q.kind==='block'&&p.x>=q.x+40)return;
  return q;
 }
 interact(){
  const q=this.near();
  if(!q)return;
  super.interact();
  if(!this.fulfilled(q.id))return;
  this.signal=1;this.sparkle(q.x,q.y-30,'#ffcb59');
  if(q.id in names){
   if(this.phase===2)this.hp--;
   this.flash=.7;
   this.record.lives=Math.min(3,this.record.lives+1);
   this.emit('core');
  }
  if(q.id==='patri'){this.won=true;return}
  if(q.id==='victor'&&this.phase===3){
   this.mode='duel';this.select('patri');this.stable=8;this.bossX=1423;
   Object.assign(this.player,{x:960,y:430,vx:0,vy:0,dir:1,ground:this.platforms[0],hurt:2});
   this.map.gates=[];this.platforms=this.platforms.filter(s=>!s.requires);this.hazards=[];this.schedule=[];this.next=this.time+2.7;
   this.emit('jan');
  }
 }
 damage(x,fall,reason='Energia dimensional'){
  if(this.failed||this.won||this.mode==='finish'||this.player.hurt>0)return;
  if(this.stable>0&&this.player.x>=930&&this.player.x<=1150&&this.player.y>=335)return;
  if(this.record.lives===1){this.record.lives=0;this.failed=true;this.emit('hurt');return}
  super.damage(x,false,reason);
  this.player.hurt=2.1;
  if(this.mode==='team')this.player.vx=this.player.vy=0;
 }
 get beam(){
  const t=this.time%4.6;
  return {x:this.phase===2?171:123,y:410,w:20,h:20,warning:t>=2.2&&t<3.6,active:t>=3.6};
 }
 plan(){
  const team=this.mode==='team',late=this.phase===3;
  const list=team?['rain']:(late?surge:patterns)[this.volley%4];
  this.volley++;
  this.schedule=list.map((kind,i)=>{
   const at=this.time+(team?2.1:1.8)+i*1.65;
   const x=this.player.x;
   const marks=team?[x]:[x, x>this.face+340?x-210:x+215,this.face+95]
    .filter((v,k,all)=>v>=this.face&&v<this.bossX&&all.slice(0,k).every(z=>Math.abs(z-v)>100));
   return {kind,at,marks,end:at+(kind==='rain'?.55:3.3),fired:false};
  });
  this.next=this.time+(team?8:late?11.2:9.5);
  this.openAt=team?Infinity:this.time+(late?6.6:5.35);
  this.emit('warning');
 }
 release(a){
  const {kind}=a;
  if(kind==='rain'){
   for(const x of a.marks)this.hazards.push({kind,x,y:55,vy:810,vx:0});
  }else{
   const count=kind==='wave'?1:2;
   for(let i=0;i<count;i++)this.hazards.push({kind,x:this.bossX-36+i*238,y:kind==='wave'?421:kind==='orb'?388:412,
    vx:kind==='wave'?-315:kind==='orb'?-255:-183,vy:0,delay:i*.16});
  }
  this.emit('pulse');
 }
 strike(){
  this.hp--;this.window=0;this.flash=.55;this.sparkle(this.bossX,350,'#ffda67');this.emit('strike');
  if(this.hp===11&&this.phase===1)this.won=true;
  if(this.hp===0){
   this.mode='finish';this.finale=0;this.hazards=[];this.shots=[];this.emit('final');return;
  }
  if(this.hp%3===0)this.record.lives=Math.min(3,this.record.lives+1);
  if(this.phase===3)this.stable=2.2;
 }
 combat(dt,oldY){
  if(this.won||this.failed||this.mode==='finish')return;
  for(const s of this.shots)s.armed??=this.window>0;
  super.combat(dt,oldY);
  if(this.time>=this.next)this.plan();
  for(const a of this.schedule)if(!a.fired&&this.time>=a.at){a.fired=true;this.release(a)}
  if(this.time>=this.openAt){
   this.openAt=Infinity;this.window=3.35;this.emit('open');
  }
  for(const h of this.hazards){
   if(h.delay>0){h.delay-=dt;continue}
   h.x+=h.vx*dt;h.y+=h.vy*dt;
   if(h.x>this.bossX&&h.kind!=='rain')continue;
   if(h.kind==='creature'){
    const shot=this.shots.find(s=>s.life>0&&Math.abs(s.x-h.x)<28&&Math.abs(s.y-h.y)<30);
    if(shot){shot.life=0;h.gone=true;this.sparkle(h.x,h.y);continue}
   }
   const area=h.kind==='rain'?{x:h.x-21,y:h.y-45,w:42,h:48}:projectileArea({...h,type:h.kind});
   const p=this.player;
   if(this.actor==='hulk'?overlaps(area,p.x-10,p.y-21,20,20):hitsPlayer(p,area)){
    this.damage(h.x);h.gone=true;
   }
  }
  this.hazards=this.hazards.filter(h=>!h.gone&&h.y<480&&h.x>this.face-15);
  for(const shot of this.shots){
   if(this.failed||shot.x<this.bossX-60||shot.vx<=0||shot.y<270||shot.life<=0)continue;
   shot.life=0;
   if(this.window>0&&shot.armed)this.strike();
   else this.sparkle(this.bossX-60,shot.y,'#ba74ff');
  }
 }
 step(dt,input={}){
  if(this.failed||this.won)return;
  if(this.mode==='finish'){this.time+=dt*.15;this.finale+=dt;if(this.finale>=4.2)this.won=true;return}
  for(const k of ['window','switchDelay','signal','stable','flash'])this[k]=Math.max(0,this[k]-dt);
  const p=this.player,oldX=p.x,team=this.mode==='team',dog=this.actor==='hulk';
  // A shot must be launched during the exposed window, not charged behind the shield.
  const attack=!team&&!!input.attack;
  for(const b of this.blocks){
   if(this.fulfilled(b.id))b.drawX=Math.min(b.to,b.drawX+dt*155);
   const top=this.platforms.find(s=>s.requires===b.id);
   if(top)top.x=b.drawX-45;
  }
  super.step(dt,{left:false,right:false,...input,jump:!!input.jump&&(this.actor==='patri'||!!p.ground),
    run:!!input.run,attack,interact:team&&!!input.interact});
  if(team){
   p.x=dog?clamp(p.x,22,510):Math.max(525,p.x);
   if(!dog){
    for(const block of this.blocks){
     if(this.mode!=='team'||!this.fulfilled(block.id)||p.y<=340||Math.abs(p.x-block.drawX)>=60)continue;
     p.x=block.drawX+(oldX<block.drawX?-60:60);p.vx=0;
    }
   }
   if(dog){
    // Low lintels and a separate raised service walk. Only the dog fits.
    if(p.x>368||p.x<125){
     if(p.y<423){p.y=423;p.vy=Math.max(0,p.vy);p.ground=null}
    }
    if(this.beam.active&&overlaps(this.beam,p.x-10,p.y-22,20,21))this.damage(this.beam.x);
   }
  }else p.x=clamp(p.x,this.face+18,this.bossX-85);
 }
}
