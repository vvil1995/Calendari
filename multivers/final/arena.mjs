const root='multivers/',here=root+'final/art/';
const files={ice:'dia13/gel.webp',rose:'dia15/art/flor-0.webp',sweet:'torre-de-xocolata/art/rajola-0.webp'};
for(const id of ['arena','s0','s2','s3','s4','s5','s6','s8','super','patri','combat','seq2'])files[id]=here+id+'.webp';
for(const [day,list] of [
 [21,'hulk-repos hulk-corre hulk-salt hulk-conducte hulk-alegre conill conill-2 fragment terra-0'],
 [22,'conducte placa interruptor passarella'],
 [23,'victor cotxe']
])for(const id of list.split(' '))files[id]=root+'realitat'+day+'/art/'+id+'.webp';
export async function loadArt(){
 const images={};
 await Promise.all(Object.entries(files).map(async([name,path])=>{
  const im=new Image();im.src=path;await im.decode();images[name]=im;
 }));
 return images;
}
const violet='#d77aff',gold='#ffda65',mint='#78fff1';
export function painter(canvas,images){
 const c=canvas.getContext('2d'),dpr=Math.min(2,window.devicePixelRatio||1);
 canvas.width=900*dpr;canvas.height=535*dpr;c.scale(dpr,dpr);
 const img=(id,x,y,w,h=w)=>c.drawImage(images[id],x,y,w,h);
 const sprite=(id,h,dy=2)=>{
  const w=h*images[id].naturalWidth/images[id].naturalHeight;
  img(id,-w/2,-h+dy,w,h);
 };
 const tile=(set,i,x,y,w,h=w)=>c.drawImage(images[set],418*(i%3)+3,418*Math.floor(i/3)+3,412,412,x,y,w,h);
 function glow(x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 function edge(x,y,u,v,col,width=3){
  c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
 }
 function ring(x,y,r,col,w=2){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();
 }
 function label(x,y,msg,col=gold,size=18){
  c.font='bold '+size+'px system-ui';c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#1b0c30';c.textAlign='center';c.strokeText(msg,x,y);c.fillStyle=col;c.fillText(msg,x,y);
 }
 function vortex(x,y,r,t){
  c.save();c.translate(x,y);c.rotate(t);img('s8',-r,-r,r*2);c.restore();
 }
 function character(b,id,p){
  const win=b.mode==='finish',puppy=id==='hulk',running=Math.abs(p.vx)>25,hit=p.hurt>1.68;
  const size=puppy?47:85;
  c.save();c.translate(p.x,p.y);c.scale(p.dir,1);
  if(b.actor!==id&&!win)c.globalAlpha=.73;
  if(p.hurt>.8&&Math.sin(b.time*21)>0)c.globalAlpha=.55;
  if(id==='patri'&&b.phase===3){
   glow(0,-38,55+Math.sin(b.time*6)*6,'#ffb82a');
   const i=win?7:hit?6:p.attack>0?5:!p.ground?p.second?3:4:running?1+Math.floor(b.time*8)%2:b.stable>0?8:0;
   tile('super',i,-46,-90,91,97);
  }else if(puppy){
   const low=p.x<475;
   sprite('hulk-'+(win?'alegre':low?'conducte':!p.ground?'salt':running?'corre':'repos'),low?23:39,running?2+2*Math.sin(b.time*17):2);
  }else if(id==='victor'){
   if(p.action>0||!p.ground||running&&Math.sin(b.time*18)>0)tile('combat',p.action>0?4:!p.ground?5:3,-41,-81,83,86);
   else sprite('victor',80);
  }else{
   const pose=hit?6:p.action>0?7:p.attack>0?5:!p.ground?p.second?3:4:running?1+Math.floor(b.time*8)%2:0;
   tile('patri',pose,-40,-78,80,82);
  }
  if(b.mode==='team'&&id===b.actor)label(0,-size-4,'▼',mint,15);
  c.restore();
 }
 function demon(b,cam){
  const t=b.time,team=b.mode==='team',x=team?cam+730:b.bossX,y=team?178:338+Math.sin(t*2.7)*7;
  const dying=b.mode==='finish',fade=dying?Math.max(0,1-(b.finale-1.25)/1.4):1;
  const casting=b.schedule.some(a=>!a.fired),size=team?154:b.window>0?150:185;
  c.save();c.globalAlpha=fade;
  glow(x,y,size*.8,b.flash>0||b.window>0?gold:violet);
  c.translate(x,y);c.scale(-1,1);
  if(b.phase===3&&!team)c.rotate(.048*Math.sin(t*10));
  if(team)tile('combat',1,-size/2,-size/2,size);
  else if(b.window>0||dying)img('s6',-78,-53,156);
  else if(b.phase===3&&!casting)tile('combat',2,-98,-95,196);
  else if(casting)img('s3',-96,-92,192);
  else if(b.schedule.some(a=>t-a.at>=0&&t-a.at<.55))tile('combat',0,-95,-95,190);
  else img(b.flash>0?'s5':'s4',-94,-94,188);
  if(!team&&!dying&&!b.window){
   ring(0,0,93+Math.sin(t*7)*4,violet,3);
   if(b.phase===3)for(let i=0;i<9;i++){
    c.rotate(.698);edge(0,70,10,90,gold);edge(10,90,-7,109,violet);
   }
  }
  c.restore();
  if(team){
   for(const q of b.map.points.filter(q=>['patri','hulk','victor'].includes(q.id)&&!b.fulfilled(q.id))){
    c.save();c.setLineDash([9,13]);c.lineDashOffset=-t*40;edge(x,y,q.x,q.y-28,violet);c.restore();
   }
  }else if(b.window>0&&!dying){
   label(x,235,b.hp===1?'COP FINAL':'ATACA!',gold,23);
   edge(x-48,245,x-48+96*b.window/3.35,245,gold,5);
  }
 }
 function mechanics(b){
  const t=b.time;
  for(const s of b.platforms){
   if(s.kind==='solid'||!s.active||s.requires?.startsWith('pes'))continue;
   if(s.kind==='blink'&&t%s.period>s.period*.69-1){
    c.globalAlpha=.55+.35*Math.cos(t*18);label(s.x+s.w/2,s.y-10,'!',gold);
   }
   if(s.x<400&&b.mode==='team')img('passarella',s.x,s.y-7,s.w,26);
   else tile('combat',6,s.x,s.y-16,s.w,61);
   edge(s.x+6,s.y,s.x+s.w-6,s.y,s.kind==='moving'?mint:gold,2);
   c.globalAlpha=1;
  }
  if(b.mode!=='team')return;
  for(const [x,w,h] of [[0,125,394],[125,243,346],[368,110,394]]){
   img('passarella',x,h-22,w,25);
   c.fillStyle='#100c24a8';c.fillRect(x,h,w,430-h);
   edge(x,h,x+w,h,mint,2);
  }
  img('conducte',441,383,51,51);
  if(!b.fulfilled('clau'))edge(230,345,230,430,'#ff5c99',13);
  const a=b.beam;
  if(a.active||a.warning){
   glow(a.x+10,418,a.active?30:14,violet);
   if(a.active)edge(a.x+10,410,a.x+10,430,'#ff53ee',20);
   else label(a.x+10,422,'!',violet);
  }
  for(const block of b.blocks){
   img('placa',block.to-43,413,86,24);
   edge(block.x,424,block.to,424,gold,2);
   tile('combat',7,block.drawX-51,329,102,107);
  }
  for(const q of b.map.points){
   if(q.kind!=='block'){
    const on=b.fulfilled(q.id);
    c.globalAlpha=on?.45:1;
    if(q.id==='pont'||q.id==='clau'||q.id==='valvula')img('interruptor',q.x-18,q.y-33,36,36);
    else tile('combat',8,q.x-29,q.y-54,58);
    c.globalAlpha=1;
    if(on)label(q.x,q.y-51,'✓',mint);
   }
   if(q===b.target){
    const pin=Math.max(0,q.x);
    label(pin,q.y-(q.kind==='block'?108:62)+Math.sin(t*6)*4,'◆',gold,22);
   }
  }
 }
 function attacks(b){
  for(const a of b.schedule){
   if(a.fired)continue;
   if(a.kind==='rain')for(const x of a.marks){
    c.fillStyle='#ff39863b';c.fillRect(x-25,65,50,365);
    for(const d of [-24,24])edge(x+d,70,x+d,430,'#fb89e5',2);
    label(x,120,'!',gold,30);
   }else if(a.kind==='wave')edge(b.face+14,425,b.bossX,425,'#ff6fbe',4);
   else if(a.kind==='creature')vortex(b.bossX-50,385,46,b.time*2);
   else for(let x=b.face+40;x<b.bossX;x+=32)edge(x,388,x+9,388,violet,2);
  }
  for(const h of b.hazards){
   if(h.delay>0||h.x>b.bossX&&h.kind!=='rain')continue;
   glow(h.x,h.y,34,violet);
   if(h.kind==='creature')img(Math.sin(b.time*12)>0?'conill':'conill-2',h.x-20,h.y-26,40,44);
   else if(h.kind==='wave'){img('s8',h.x-28,h.y-14,56,28);edge(h.x-15,h.y,h.x+15,h.y,'#ffabff',6)}
   else if(h.kind==='rain'){edge(h.x,h.y-46,h.x,h.y,'#d66cff',41);edge(h.x,h.y-45,h.x,h.y,'white',5)}
   else vortex(h.x,h.y,19,b.time*5);
  }
  for(const s of b.shots){
   const col=b.phase===3?gold:mint;
   glow(s.x,s.y,27,col);edge(s.x,s.y,s.x-Math.sign(s.vx)*32,s.y,col,5);ring(s.x,s.y,8,'white',4);
  }
 }
 return (b,cam)=>{
  const t=b.time,win=b.mode==='finish',f=b.finale;
  img('arena',-cam*.09-55+Math.sin(t*.3)*10,-18,1050,535);
  c.fillStyle=b.phase===2?'#08093999':b.phase===3?'#3f05279a':'#14073577';c.fillRect(0,0,900,535);
  for(let i=0;i<3;i++){
   const r=(40+i*18)*(win?Math.max(0,1-f/2):b.phase===3?.6+.39*Math.sin(i+t):.9);
   if(r>0)vortex(112+i*319-cam*.1,127+i*23,r,t*(i-1.5));
  }
  for(let i=0;i<6;i++){
   const id=['sweet','fragment','rose','cotxe','ice','sweet'][i];
   const x=(1000+i*161-cam*.21+t*6)%1000-60;
   c.save();c.translate(x,169+Math.sin(i*8+t)*45);c.rotate(.3*Math.sin(i+t));c.globalAlpha=win?1:.73;
   img(id,-25,-18,win?74:48,win?59:36);c.restore();
  }
  c.save();c.translate(-cam,0);
  for(let i=0;i<b.map.width;i+=180)img('terra-0',i,422,182,89);
  edge(0,430,b.map.width,430,b.stable>0?gold:mint,3);
  if(b.phase===3){
   for(let i=0;i<8;i++){const x=i*210;edge(x,430,x+30,462,violet);edge(x+30,462,x+21,498,violet)}
   if(b.stable>0){glow(1040,365,136,gold);edge(930,428,1150,428,gold,6)}
  }
  mechanics(b);demon(b,cam);attacks(b);
  for(const [id,p] of Object.entries(b.team.members)){
   if(b.mode==='team'||id==='patri')character(b,id,p);
   else if(win&&f>2)character(b,id,{x:b.player.x+(id==='hulk'?-45:73),y:430,ground:true,dir:-1});
  }
  for(const p of b.particles){c.fillStyle=p.color;c.fillRect(p.x,p.y,5,5)}
  if(b.mode==='duel'&&b.stable>0){
   c.save();c.beginPath();c.arc(740,122,36,0,Math.PI*2);c.clip();img('seq2',695,80,89);c.restore();
   ring(740,122,36,gold,3);edge(740,155,1040,425,gold,1);
  }
  if(win){
   const x=b.player.x,y=b.player.y-40,k=Math.min(1,f/1.3);
   edge(x,y,x+(b.bossX-x)*k,y+(336-y)*k,gold,22*k);glow(b.bossX,337,140*k,gold);
   for(let i=0;i<90;i++)glow(b.bossX+Math.cos(i)*f*i,337+Math.sin(i)*f*i,6,i%2?gold:violet);
   if(f>2.5)label(cam+450,245,'Tots quatre. A casa.',gold,38);
  }
  c.restore();
  const g=c.createLinearGradient(0,430,0,535);g.addColorStop(0,'#11072900');g.addColorStop(1,'#090920');c.fillStyle=g;c.fillRect(0,430,900,105);
 };
}
