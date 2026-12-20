import {hitsPlayer,impactArea,projectileArea} from './contacte.mjs?v=4';

export const phaseNames=['El guardià','Les esquerdes','La sobrecàrrega'];
const arena={left:4090,right:5100};
export const arenaBounds=()=>arena;
export function createGuardian(){return {phase:0,hp:3,max:3,x:4640,y:430,clock:0,turn:0,anchors:[],hit:0,projectiles:[],defeated:false};}
const timings=[
  {period:3.9,opens:2.3,impact:1.17,portal:null},
  {period:4.4,opens:2.8,impact:null,portal:1.17},
  {period:4.65,opens:2.22,impact:1.45,portal:1.95}
];
const impactDuration=.21;

export function impactState(b){
  const {impact}=timings[b.phase];
  if(impact===null||b.mark==null||b.clock>=impact+impactDuration)return null;
  return b.clock<impact?'warning':'active';
}
export function portalGlowing(b){
  const {portal}=timings[b.phase];
  return portal!==null&&b.clock<portal+.43;
}
export const vulnerable=b=>(b.phase!==1||b.anchors.length>=2)&&b.clock>=timings[b.phase].opens;

export function guardStatus(b){
  if(b.phase===1&&b.anchors.length<2)return 'Escut actiu · toca les dues àncores';
  if(vulnerable(b))return 'Armadura oberta';
  const {impact,portal}=timings[b.phase];
  if(impact!==null&&b.clock<impact)return 'Atac marcat · salta';
  if(portal!==null&&b.clock<portal)return 'Portal a punt d’obrir-se';
  return 'Esquiva l’atac';
}
export function strike(b,emit){
  if(!vulnerable(b)||b.hit>0||b.defeated)return false;
  b.hit=.65;b.hp--;emit('enemy');
  if(b.hp>0)return true;
  if(b.phase===2){b.defeated=true;b.projectiles=[];emit('boss-won');return true;}
  b.phase++;b.hp=3;b.clock=0;b.turn=0;b.mark=null;b.projectiles=[];emit('phase');
  return true;
}
export function updateGuardian(b,dt,player,damage,emit){
  if(b.defeated)return;
  b.hit=Math.max(0,b.hit-dt);
  const old=b.clock,{period,impact,portal}=timings[b.phase];
  const overload=b.phase===2;
  b.clock+=dt;
  if(b.clock>=period){b.clock-=period;b.turn++;b.mark=Math.max(arena.left+50,Math.min(arena.right-50,player.x));}
  b.mark??=player.x;
  const jump=impact===null?0:(b.clock-(impact-.55))/.58;
  b.y=jump>0&&jump<1?430-Math.sin(jump*Math.PI)*115:430;
  if(impact!==null&&old<impact&&b.clock>=impact){
    const speed=overload?240:290;
    for(const dir of [-1,1])b.projectiles.push({x:b.mark,y:412,vx:dir*speed,life:2.6,type:'wave'});
    emit('slam');
  }
  if(portal!==null&&old<portal&&b.clock>=portal){
    const side=b.turn%2?1:-1,x=side>0?arena.right:arena.left;
    b.projectiles.push({x,y:380,vx:-side*(overload?205:260),life:overload?2.45:4,type:'orb'});
    if(b.phase===1)b.projectiles.push({x,y:401,vx:-side*140,life:5,type:'creature'});
    emit('portal');
  }
  if(impactState(b)==='active'&&hitsPlayer(player,impactArea(b)))damage(b.mark,'T’ha tocat l’impacte marcat al terra.');
  for(const s of b.projectiles){
    if(s.life<=0)continue;
    s.x+=s.vx*dt;s.life-=dt;
    if(s.life>0&&hitsPlayer(player,projectileArea(s))){
      damage(s.x,s.type==='creature'?'T’ha tocat una criatura del portal.':'T’ha tocat un projectil del Guardià.');
      s.life=0;
    }
  }
  b.projectiles=b.projectiles.filter(s=>s.life>0&&s.x>arena.left-70&&s.x<arena.right+70);
}
