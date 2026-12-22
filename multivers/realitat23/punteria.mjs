// Cada posició està ancorada a la façana, a un contenidor o a la vorera.
export const spots=[
  {x:142,y:289,height:119,cover:18},{x:330,y:315,height:132,cover:26},
  {x:565,y:318,height:132,cover:24},{x:738,y:286,height:117,cover:16},
  {x:229,y:424,height:149,cover:6},{x:685,y:426,height:149,cover:6}
];
export const rounds=[
  {name:'Reflexos al carrer',step:1.55,life:1.4,waves:[[0],[3,-5],[1],[2,-1],[4,-4],[5]]},
  {name:'Apunta i dispara',aim:true,step:2.9,life:2.65,waves:[[1],[3,-5],[0,2],[5,-2],[4]]}
];
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
export class Targets{
  constructor(index){
    this.config=rounds[index];this.cursor=this.config.aim?{x:450,y:245}:null;this.time=0;this.next=.75;this.wave=0;this.serial=0;
    this.lives=3;this.points=0;this.items=[];this.sparks=[];
    this.total=this.config.waves.flat().filter(n=>n>=0).length;
  }
  update(dt){
    this.time+=dt;
    const wave=this.config.waves[this.wave];
    if(wave&&this.time>=this.next){
      wave.forEach((value,i)=>{
        const id=this.serial++,decoy=value<0,slot=decoy?-value-1:value;
        this.items.push({id,decoy,slot,start:this.time+i*(this.wave%2?.13:.07),variant:(id+slot)%2});
      });
      this.wave++;this.next+=this.config.step;
    }
    for(const o of this.items){
      if(this.time-o.start>=this.config.life&&!o.decoy){this.lives--;this.flash='attack';}
    }
    this.items=this.items.filter(o=>this.time-o.start<this.config.life);
    this.sparks=this.sparks.filter(o=>this.time-o.time<.38);
    if(this.lives<=0)return 'fail';
    if(this.wave===this.config.waves.length&&!this.items.length&&!this.sparks.length)return 'pass';
  }
  position(o){
    const spot=spots[o.slot],age=this.time-o.start;
    const pop=clamp(age/.19,0,1)*clamp((this.config.life-age)/.13,0,1);
    return {...spot,pop,foot:spot.y+(1-pop)*spot.height*.75,urgent:age>this.config.life-.5,
      visible:age>=.1&&age<this.config.life-.07};
  }
  hit(x,y){
    const visited=[...this.items].sort((a,b)=>spots[b.slot].y-spots[a.slot].y);
    const o=visited.find(item=>{
      const s=this.position(item);
      return s.visible&&Math.abs(s.x-x)<s.height*.28&&y>s.foot-s.height&&y<s.y-s.cover+4;
    });
    if(!o)return '';
    this.sparks.push({x,y,time:this.time,bad:o.decoy});
    this.items=this.items.filter(p=>p!==o);
    if(o.decoy){this.lives--;return 'bad';}
    this.points++;return 'hit';
  }
}
