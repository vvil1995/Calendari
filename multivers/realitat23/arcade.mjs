const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const lanes=[-.58,0,.58];

// Fasia Rush: la posició del carril depèn de l’amplada de la carretera
// a la profunditat actual de l’obstacle.
export const laneX=(lane,z)=>450+lanes[lane]*(72+z*405);
const runnerWaves=[[0],[1],[2],[0,2],[0],[1,2],[1],[0,1],[2],[0,2],[1],[1,2],[0,1],[0,2],[0],[1,2]];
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
const circuit=globalThis.portal24?.route??[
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
  center(distance){if(globalThis.portal24)return 450+90*Math.sin(distance/530)+25*Math.sin(distance/173);return 450+88*Math.sin(distance/480)+45*Math.sin(distance/236);}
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
    if(this.distance>=(globalThis.portal24?.finishLine??5900))return 'pass';
  }
}
export {circuit};
