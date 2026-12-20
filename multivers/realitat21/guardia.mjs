import {hitsPlayer,impactArea,projectileArea} from './contacte.mjs';

export const phaseNames=['El guardià','Les esquerdes','La sobrecàrrega'];
const arena={left:4090,right:5100};
export const arenaBounds=()=>arena;
export function createGuardian(){return {phase:0,hp:3,max:3,x:4640,y:430,clock:0,turn:0,anchors:[],hit:0,projectiles:[],defeated:false};}
export function guardStatus(b){
  if(b.phase===1&&b.anchors.length<2)return 'Escut actiu · toca les dues àncores';
  const period=[3.9,4.4,3.8][b.phase],t=b.clock;
  if(t>period-1.6)return 'Armadura oberta';
  if(t<.95)return b.phase===1?'Portals a punt d’obrir-se':'Atac marcat · salta';
  return 'Esquiva l’atac';
}
export const vulnerable=b=>guardStatus(b)==='Armadura oberta';
export function strike(b,emit){
  if(!vulnerable(b)||b.hit>0||b.defeated)return false;
  b.hit=.65;b.hp--;emit('enemy');
  if(b.hp>0)return true;
  if(b.phase===2){b.defeated=true;b.projectiles=[];emit('boss-won');return true;}
  b.phase++;b.hp=3;b.clock=0;b.turn=0;b.projectiles=[];emit('phase');
  return true;
}
export function updateGuardian(b,dt,player,damage,emit){
  if(b.defeated)return;
  b.hit=Math.max(0,b.hit-dt);
  const old=b.clock,period=[3.9,4.4,3.8][b.phase];
  b.clock+=dt;
  if(b.clock>=period){b.clock-=period;b.turn++;b.mark=Math.max(arena.left+50,Math.min(arena.right-50,player.x));}
  b.mark??=player.x;
  b.y=b.phase!==1&&b.clock>=.62&&b.clock<=1.2?430-Math.sin((b.clock-.62)/.58*Math.PI)*115:430;
  if(old<1.17&&b.clock>=1.17){
    if(b.phase!==1){
      for(const dir of [-1,1])b.projectiles.push({x:b.mark,y:412,vx:dir*290,life:2.6,type:'wave'});
      emit('slam');
    }
    if(b.phase!==0){
      const side=b.turn%2?1:-1;
      b.projectiles.push({x:side>0?arena.right:arena.left,y:380,vx:-side*260,life:4,type:'orb'});
      if(b.phase===2)b.projectiles.push({x:side>0?arena.left:arena.right,y:315,vx:side*270,life:4,type:'orb'});
      if(b.phase===1)b.projectiles.push({x:side>0?arena.right:arena.left,y:401,vx:-side*140,life:5,type:'creature'});
      emit('portal');
    }
  }
  if(b.phase!==1&&b.clock>=1.17&&b.clock<1.38&&hitsPlayer(player,impactArea(b)))damage(b.mark,'T’ha tocat l’impacte marcat al terra.');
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
