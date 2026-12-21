const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const lanes=[-.58,0,.58];

// Fasia Rush: la posició del carril depèn de l’amplada de la carretera
// a la profunditat actual de l’obstacle.
export const laneX=(lane,z)=>450+lanes[lane]*(72+z*405);
const runnerWaves=[[0],[1],[2],[0,2],[0],[1,2],[1],[0,1],[2],[0,2],[1],[1,2],[0,1],[0,2],[0],[1,2]];
export const targetRounds=[
  {name:'Punteria i precisió',target:10,seconds:40,spawn:1.55,life:2.55},
  {name:'Velocitat de reacció',target:13,seconds:41,spawn:1.24,life:1.6},
  {name:'Onada de robots',target:16,seconds:43,spawn:1.05,life:2.25}
];
export class Targets{
  constructor(index){
    this.config=targetRounds[index];this.index=index;this.time=0;this.next=.6;
    this.points=0;this.misses=0;this.serial=0;this.items=[];this.sparks=[];
  }
  update(dt){
    this.time+=dt;
    if(this.time>=this.next){
      const i=this.serial++,decoy=i%4===2,robot=this.index===2&&i%3!==0&&!decoy;
      this.items.push({id:i,baseX:118+(i*197)%650,baseY:108+(i*101)%265,
        start:this.time,life:this.config.life,decoy,robot,hits:robot?2:1});
      this.next+=this.config.spawn;
    }
    this.items=this.items.filter(o=>{
      if(this.time<o.start+o.life)return true;
      if(o.robot)this.misses++;
      return false;
    });
    this.sparks=this.sparks.filter(o=>this.time-o.time<.38);
    if(this.points>=this.config.target)return 'pass';
    if(this.time>=this.config.seconds||this.misses>=6)return 'fail';
  }
  position(o){
    const t=this.time-o.start;
    return {x:o.baseX+Math.sin(t*2.7+o.id)*({0:34,1:54,2:76}[this.index]),y:o.baseY+(o.robot?t*58:Math.cos(t*2.4)*20)};
  }
  hit(x,y){
    const o=[...this.items].reverse().find(item=>{
      const p=this.position(item);return Math.hypot(p.x-x,p.y-y)<(item.robot?37:30);
    });
    if(!o)return '';
    this.sparks.push({x,y,time:this.time,bad:o.decoy});
    if(--o.hits>0)return 'hit';
    this.items=this.items.filter(p=>p!==o);
    if(o.decoy){this.misses++;return 'bad';}
    this.points++;return 'hit';
  }
}
export class Rush{
  constructor(){
    this.distance=0;this.wave=0;this.lane=1;this.cars=[];this.lives=3;this.flash=0;
  }
  change(direction){this.lane=clamp(this.lane+direction,0,2);}
  update(dt){
    this.distance+=dt;
    const length=42;
    if(this.distance>=2.2*(this.wave+1)&&this.wave<runnerWaves.length){
      for(const lane of runnerWaves[this.wave])this.cars.push({lane,z:0,car:this.wave%3!==1});
      this.wave++;
    }
    for(const o of this.cars){
      o.z+=dt*(.31+this.distance*.0028);
      if(!o.passed&&o.z>.9){
        o.passed=true;
        if(o.lane===this.lane&&this.flash<=0){this.lives--;this.flash=.85;}
      }
    }
    if(this.flash>0)this.flash-=dt;
    this.cars=this.cars.filter(o=>o.z<1.17);
    if(!this.lives)return 'fail';
    if(this.distance>=length)return 'pass';
  }
}

// Distàncies en coordenades del circuit, no en temps. Es reprèn des
// de l’última marca si s’acaben els tres intents de carrosseria.
const circuit=[
  [480,400],[750,490],[990,340],[1260,545],[1510,460],[1770,560],
  [2030,360],[2310,470],[2560,355],[2810,461],[3110,550],[3360,405],
  [3580,528],[3830,335],[4050,415],[4330,526],[4560,366],[4790,513],
  [5070,370],[5280,450],[5490,533],[5670,365]
];
export class Drive{
  constructor(checkpoint=0){
    this.checkpoint=checkpoint;this.distance=checkpoint;this.x=this.center(checkpoint);this.speed=0;
    this.health=3;this.guardGap=200;this.flash=0;
  }
  center(distance){return 450+88*Math.sin(distance/480)+45*Math.sin(distance/236);}
  update(dt,input){
    this.speed=clamp(this.speed+(input.up?185:input.down?-280:-54)*dt,0,310);
    this.distance+=this.speed*dt;
    this.x=clamp(this.x+(Number(input.right)-Number(input.left))*dt*(100+this.speed*.48),105,795);
    const center=this.center(this.distance);
    this.guardGap=clamp(this.guardGap+(this.speed-95)*dt*.42,0,372);
    this.flash=Math.max(0,this.flash-dt);
    const hit=circuit.some(([d,x])=>Math.abs(d-this.distance)<27&&Math.abs(x-this.x)<38);
    if(this.flash===0&&(hit||this.guardGap<18||Math.abs(this.x-center)>154)){
      this.health--;this.speed*=.46;this.flash=1.1;
      if(this.guardGap<18)this.guardGap=132;
      if(this.health===0)return 'fail';
    }
    if(Math.floor(this.distance/1450)*1450>this.checkpoint){
      this.checkpoint=Math.floor(this.distance/1450)*1450;this.health=3;return 'checkpoint';
    }
    if(this.distance>=5900)return 'pass';
  }
}
export {circuit};
