import {Team} from '../realitat22/equip.mjs';
import {Expedition,newStage} from '../realitat21/motor.mjs?v=neopolis1';

export class Family extends Team{
  constructor(patri,hulk,victor){
    super(patri,hulk);
    if(victor)this.members.victor=victor;
  }
  select(actor){
    if(Object.hasOwn(this.members,actor))this.active=actor;
    return this.current;
  }
  swap(){
    const names=Object.keys(this.members);
    return this.select(names[(names.indexOf(this.active)+1)%names.length]);
  }
}
export class FactoryRun extends Expedition{
  constructor(map,emit){
    super(map,newStage(),emit);
    this.team=new Family(this.player,{...this.player,x:128},{...this.player,x:170});
    // El bloc és un obstacle fins que el Víctor el desplaça a la guia.
    this.blocks=map.blocks.map(b=>({...b,drawX:b.x}));
    this.map={...map,gates:[...map.gates,...this.blocks.map(b=>({x:b.x-27,y:340,w:54,h:90,requires:b.id}))]};
  }
  select(actor){
    this.player=this.team.select(actor);
    this.actor=this.team.active;
  }
  near(){
    const p=this.player;
    return this.map.points.filter(o=>Math.abs(p.x-o.x)<(o.kind==='exit'?85:67)&&Math.abs(p.y-o.y)<43&&
      (o.kind==='duct'||!this.fulfilled(o.id))).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
  }
  interact(){
    const p=this.near();
    if(!p)return;
    if(p.actor&&p.actor!==this.actor){this.emit('notice','Aquest mecanisme necessita '+({patri:'la Patri',hulk:'el Hulk',victor:'el Víctor'}[p.actor])+'.');return;}
    if(p.requires&&!this.fulfilled(p.requires)){this.emit('notice','Activa primer el mecanisme anterior.');return;}
    if(p.kind==='duct'){
      Object.assign(this.player,{x:p.to,y:430,ground:null,vx:0,vy:0,coyote:0});
      this.emit('portal');return;
    }
    if(p.kind==='block'){
      this.add('missions',p.id);
      this.emit('notice','Bloc desplaçat. La Patri ja el pot fer servir de plataforma.');
      return;
    }
    if(p.kind==='exit'){
      if(!this.eligible()||Object.values(this.team.members).some(a=>Math.abs(a.x-p.x)>150||Math.abs(a.y-430)>50)){
        this.emit('notice','Completa els mecanismes i porta els tres personatges a la sortida.');
      }else this.emit('exit');
      return;
    }
    super.interact();
  }
}
