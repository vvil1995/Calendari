import {hazardState} from '../realitat21/contacte.mjs?v=4';
import {Expedition,newStage} from '../realitat21/motor.mjs?v=neopolis1';
import {Team} from './equip.mjs';

export class NeopolisRun extends Expedition{
  constructor(map,record,emit,cooperative){
    super(map,record,emit);
    this.cooperative=cooperative;
    if(cooperative)this.team=new Team(this.player,{...this.player,x:128});
  }
  fieldState(field){
    if(field.constant)return 'active';
    return hazardState(field,this.time+(field.offset??0)*field.period);
  }
  hazard(field){return this.fieldState(field)==='active';}
  swap(){
    if(!this.team)return;
    this.player=this.team.swap();
    this.actor=this.team.active;
    this.emit('swap');
  }
  onPlate(plate,p){
    return Math.abs(p.x-plate.x)<34&&Math.abs(p.y-plate.y)<7;
  }
  platesReady(){
    const plates=this.map.points.filter(o=>o.kind==='plate');
    if(!plates.length)return !this.team||Math.abs(this.team.other.x-this.player.x)<145&&Math.abs(this.team.other.y-this.player.y)<56;
    const occupies=(plate,id)=>this.plateOccupied(plate,id);
    return occupies(plates[0],'patri')&&occupies(plates[1],'hulk')||
      occupies(plates[1],'patri')&&occupies(plates[0],'hulk');
  }
  plateOccupied(plate,id){
    const actor=this.team?.members[id];
    return Boolean(actor&&(!plate.actor||plate.actor===id)&&this.onPlate(plate,actor));
  }
  fulfilled(id){
    const contact=this.map.points.find(p=>p.kind==='hold'&&p.id===id);
    if(contact)return this.plateOccupied(contact,contact.actor);
    if(id==='obert')return this.eligible();
    return super.fulfilled(id);
  }
  near(){
    const p=this.player;
    return this.map.points.filter(o=>!['check','plate','hold'].includes(o.kind)&&Math.abs(o.x-p.x)<(o.kind==='exit'?80:64)&&Math.abs(o.y-p.y)<(o.kind==='exit'?38:43))
      .sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
  }
  interact(){
    const o=this.near();
    if(!o)return;
    if(o.actor&&o.actor!==this.actor){
      this.emit('notice',o.actor==='hulk'?'El conducte és massa estret. Canvia al Hulk.':'Aquest terminal l’ha d’activar la Patri.');
      return;
    }
    if(o.needs&&!this.fulfilled(o.needs)){this.emit('notice','Activa primer el mecanisme anterior.');return;}
    if(o.kind==='duct'){
      Object.assign(this.player,o.to,{vx:0,vy:0,ground:null,coyote:0,buffer:0,second:true});
      this.emit('portal');
      return;
    }
    if(o.kind==='exit'&&this.eligible()&&!this.platesReady()){
      this.emit('notice',this.map.points.some(p=>p.kind==='plate')?'Deixa un personatge a cada placa i prem Interactua.':'Porta la Patri i el Hulk fins a la sortida.');
      return;
    }
    super.interact();
  }
}

export const platformRecord=()=>newStage();
