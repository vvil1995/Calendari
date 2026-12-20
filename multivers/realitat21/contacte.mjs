export function overlaps(rect,x,y,w,h){
  return x+w>rect.x&&x<rect.x+rect.w&&y+h>rect.y&&y<rect.y+rect.h;
}

export const hitsPlayer=(p,rect)=>overlaps(rect,p.x-10,p.y-41,20,39);

export function enemyArea(e){
  const [w,h]={rabbit:[24,38],owl:[39,28],boar:[52,39]}[e.type];
  return {x:e.x-w/2,y:e.y-h,w,h};
}

export const guardianArea=b=>({x:b.x-34,y:b.y-85,w:68,h:85});
export function impactArea(b){
  const halfWidth=b.phase===2?46:58;
  return {x:b.mark-halfWidth,y:408,w:2*halfWidth,h:22};
}
export function projectileArea(shot){
  const [w,h]={wave:[31,15],orb:[25,28],creature:[23,25]}[shot.type];
  return {x:shot.x-w/2,y:shot.y-h/2,w,h};
}

export function hazardState(h,time){
  const part=(time%h.period)/h.period;
  return part>=.66?'active':part>=.49?'warning':'safe';
}

export function fragmentPosition(q,platforms,time){
  const ledge=q.follow?platforms.find(s=>s.kind==='moving'&&q.x>=s.baseX&&q.x<=s.baseX+s.w&&s.baseY-q.y>12&&s.baseY-q.y<52):null;
  return {
    x:q.x+(ledge?ledge.x-ledge.baseX:0),
    y:q.y+(ledge?ledge.y-ledge.baseY:0)+Math.sin(q.x*.021+time*3.1)*5
  };
}

export function canCollect(player,q){
  return overlaps({x:q.x-22,y:q.y-24,w:44,h:48},player.x-17,player.y-56,34,58);
}
