import { detailedSprite,detailedStar,detailedBackground,detailedPlatform,detailedProp } from './realistic.js';
const ink = '#202b40';

function shape(c, color, path, outline) {
  c.beginPath();
  path(c);
  c.fillStyle = color;
  c.fill();
  if (outline) {
    c.strokeStyle = outline;
    c.lineWidth = 1.8;
    c.lineJoin = 'round';
    c.stroke();
  }
}
function oval(c, x, y, rx, ry, color, outline) {
  shape(c, color, p => p.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2), outline);
}
function box(c, x, y, w, h, color, r = 4) {
  shape(c, color, p => p.roundRect(x, y, w, h, r));
}
function poly(c, color, points, outline) {
  shape(c, color, p => {
    p.moveTo(...points[0]);
    for (const point of points.slice(1)) p.lineTo(...point);
    p.closePath();
  }, outline);
}
function stroke(c, color, width, path) {
  c.beginPath();
  path(c);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.stroke();
}
function star(c, x, y, r, color = '#ffdb83') {
  poly(c, color, Array.from({ length: 10 }, (_, i) => {
    const a = i * Math.PI / 5 - Math.PI / 2;
    const d = i % 2 ? r * .43 : r;
    return [x + Math.cos(a) * d, y + Math.sin(a) * d];
  }));
}

function paintHero(c, x, y, size, kind, t, pose = 'idle', facing = 1, holding = false) {
  c.save();
  c.translate(x, y);
  c.scale(size * facing, size);
  const stride = pose === 'run' || pose === 'walk' ? Math.sin(t * (pose === 'run' ? 16 : 11)) : 0;
  const airborne = pose === 'jump' || pose === 'fall';
  const bob = pose === 'idle' ? Math.sin(t * 3) : Math.abs(stride) * -2;
  c.translate(0, bob);
  if (pose === 'hurt') c.rotate(-.16);
  if (kind === 'hulk') {
    poly(c, '#bd344c', [[5,-17],[-12,-18],[-29,-11 + 3 * Math.sin(t * 15)],[-20,-23],[5,-24]], ink);
    oval(c, -7, -13, 16, 8, '#252831', ink);
    for (const [i, dx] of [-14,-5,6].entries()) {
      stroke(c, i === 1 ? '#925337' : '#c1814f', 4, p => {
        p.moveTo(dx,-11); p.lineTo(dx + (airborne ? -5 : stride * (i % 2 ? -6 : 6)),airborne ? -5 : -1);
      });
    }
    poly(c, '#282730', [[4,-24],[2,-43],[12,-34],[18,-35],[26,-42],[24,-22]], ink);
    poly(c, '#ae715b', [[6,-28],[5,-39],[12,-32]]);
    poly(c, '#ae715b', [[19,-32],[24,-38],[22,-28]]);
    oval(c, 15, -23, 12, 9, '#242731', ink);
    oval(c, 23, -19, 9, 5, '#b57445');
    oval(c, 29, -21, 3.5, 2.8, '#151c28');
    oval(c, 17, -27, 3.3, 1.5, '#b57445');
    oval(c, 17, -24, 2.4, 2.8, '#100f17');
    oval(c, 18, -25, .8, .8, '#fff3d8');
    stroke(c,'#e1ba63',2.5,p=>{p.moveTo(6,-16);p.lineTo(9,-10);});
    c.restore();
    return;
  }
  if (kind === 'jan') {
    oval(c,0,-13,15,12,'#a64150',ink);
    box(c,-15,-9,12,9,'#eac571'); box(c,3,-9,12,9,'#eac571');
    oval(c,0,-32,15,14,'#f3ba94',ink);
    stroke(c,'#a77459',1.8,p=>{p.moveTo(-2,-44);p.quadraticCurveTo(6,-45,6,-40);});
    for (const i of [-1,1]) {
      oval(c,i*5,-33,1.35,1.7,'#322634');
      oval(c,i*8,-29,2.4,1.45,'#e99180');
    }
    oval(c,0,-27,2.6,1.4,'#a45356');
    if (!holding) {
      poly(c,'#f3cb7c',[[-12,-21],[0,-18],[11,-21],[11,-9],[0,-6],[-12,-9]],ink);
      stroke(c,'#a85045',1.6,p=>{p.moveTo(0,-18);p.lineTo(0,-7);});
      oval(c,-11,-13,3,3,'#f3ba94'); oval(c,11,-13,3,3,'#f3ba94');
    }
    c.restore();
    return;
  }
  const patri = kind === 'patri';
  const skin = patri ? '#dba081' : '#d79a77';
  const suit = patri ? '#247b65' : '#3675a5';
  const boot = patri ? '#a92c46' : '#234c77';
  const wave = Math.sin(t * 9) * (pose === 'idle' ? 2 : 5);
  shape(c, patri ? '#c8354c' : '#315680', p => {
    p.moveTo(-9,-42);
    p.quadraticCurveTo(-21,-37,-20 - Math.abs(stride)*8,-22+wave);
    p.quadraticCurveTo(-31,-10+wave,-28,-8+wave);
    p.quadraticCurveTo(-10,-5,-3,-23);
    p.lineTo(6,-41); p.closePath();
  }, ink);
  for (const side of [-1,1]) {
    const dx = stride * side * 8 + (airborne ? side * 5 : 0);
    const lift = airborne ? (side === 1 ? -5 : -3) : Math.min(0, stride * side * 4);
    stroke(c,suit,8,p=>{p.moveTo(side*5,-23);p.lineTo(side*6+dx,-10+lift);});
    box(c,side*6+dx-4,-12+lift,8,11,boot);
    box(c,side*6+dx-4,-6+lift,12,6,boot);
    const bootX=side*6+dx-4;
    box(c,bootX,-11+lift,8,2,'#efbf6d',0);
    box(c,bootX+4,-8+lift,2,4,patri?'#db5864':'#528ab9',0);
    box(c,bootX+5,-4+lift,6,2,patri?'#cb425a':'#3b6b9b',0);
  }
  shape(c,suit,p=>{p.moveTo(-13,-40);p.quadraticCurveTo(0,-48,13,-39);p.lineTo(11,-22);p.quadraticCurveTo(0,-17,-10,-22);p.closePath();},ink);
  poly(c,patri?'#3e9678':'#5a91b5',[[-12,-39],[-8,-41],[-6,-35],[-9,-29],[-11,-30]]);
  poly(c,patri?'#1a594f':'#285777',[[9,-39],[13,-38],[11,-24],[7,-24],[10,-31]]);
  box(c,-10,-25,21,4,'#eac571',2);
  box(c,-2,-25,5,4,'#fff0ae',0);
  poly(c,patri ? '#ad364b' : '#244d75',[[0,-42],[9,-37],[6,-30],[0,-27],[-7,-31],[-9,-37]]);
  c.fillStyle='#ffdc86';
  c.font='900 9px system-ui'; c.textAlign='center';
  if(!patri)c.fillText('✦',0,-32);
  for (const side of [-1,1]) {
    const armX = side * (pose === 'win' ? 22 : 15) - stride * side * 4;
    const armY = pose === 'win' ? -49 : airborne ? -38 : -25 + stride * side * 4;
    stroke(c,suit,7,p=>{p.moveTo(side*11,-38);p.lineTo(armX,armY);});
    oval(c,armX,armY,3.8,4,boot);
  }
  if (patri) {
    shape(c,'#50342e',p=>{
      p.moveTo(-14,-63);p.bezierCurveTo(-23,-53,-14,-44,-20,-35);
      p.bezierCurveTo(-23,-27,-13,-23,-10,-28);
      p.bezierCurveTo(-2,-35,19,-37,19,-50);
      p.bezierCurveTo(22,-66,2,-77,-14,-63);p.closePath();
    },ink);
    stroke(c,'#c08c5f',3,p=>{p.moveTo(-13,-55);p.bezierCurveTo(-19,-46,-9,-41,-16,-33);});
  }
  oval(c,1,-52,14,14,skin,ink);
  poly(c,patri?'#eab692':'#e6ae87',[[-8,-58],[1,-63],[11,-59],[13,-52],[9,-45],[2,-43],[-5,-47]]);
  poly(c,'#b77965',[[-10,-56],[-7,-51],[-7,-47],[-2,-44],[2,-40],[-6,-42],[-12,-49]]);
  poly(c,'#f1c09a',[[0,-59],[6,-61],[10,-57],[6,-57],[6,-55],[1,-55]]);
  oval(c,-6,-49,3.7,1.8,'#ce8577');
  oval(c,-12,-50,3,4,skin); oval(c,14,-50,2.7,4,skin);
  if (patri) {
    shape(c,'#5d3b32',p=>{
      p.moveTo(-14,-54);p.bezierCurveTo(-20,-69,-2,-76,10,-67);
      p.bezierCurveTo(19,-63,19,-51,14,-43);p.bezierCurveTo(14,-56,9,-60,2,-64);
      p.bezierCurveTo(-3,-58,-9,-58,-14,-54);p.closePath();
    });
    stroke(c,'#ad7959',2,p=>{p.moveTo(1,-68);p.bezierCurveTo(12,-67,17,-56,15,-47);});
  } else {
    shape(c,'#382a2a',p=>{
      p.moveTo(-13,-52);p.lineTo(-15,-60);p.bezierCurveTo(-18,-68,-9,-71,-4,-68);
      p.bezierCurveTo(1,-76,9,-71,10,-68);p.bezierCurveTo(19,-69,20,-60,14,-55);
      p.quadraticCurveTo(8,-61,3,-60);p.quadraticCurveTo(-2,-54,-6,-61);p.closePath();
    });
    shape(c,'#4b3430',p=>{p.moveTo(-12,-50);p.quadraticCurveTo(-7,-44,-4,-48);p.quadraticCurveTo(1,-51,8,-47);p.lineTo(14,-50);p.quadraticCurveTo(11,-33,0,-38);p.quadraticCurveTo(-11,-37,-12,-50);});
  }
  for (const dx of [-5,7]) {
    stroke(c,'#653e37',1.3,p=>{p.moveTo(dx-2,-56);p.quadraticCurveTo(dx,-57,dx+2,-56);});
    oval(c,dx,-53,1.5,pose === 'idle' && t%4>3.85 ? .4 : 1.9,'#342935');
  }
  oval(c,3,-49,2,1.4,'#d58c71');
  shape(c,'#fff2dc',p=>{p.moveTo(-3,-46);p.quadraticCurveTo(3,-44,8,-46);p.quadraticCurveTo(3,-39,-3,-46);});
  if (patri) {
    stroke(c,'#996849',1.8,p=>{p.moveTo(-12,-54);p.bezierCurveTo(-15,-45,-6,-43,-13,-33);});
    stroke(c,'#d79865',1.5,p=>{p.moveTo(-16,-43);p.quadraticCurveTo(-14,-38,-18,-34);});
    oval(c,-11,-47,1.5,1.5,'#ffde87');
    oval(c,4,-31,6.6,6.1,'#a7304b');
    c.fillStyle='#ffdc86';
    for(const [x,y] of [[0,0],[6,0],[0,2],[2,2],[4,2],[6,2],[0,4],[6,4]]){
      c.fillRect(x,y-34,2,2);
    }
  }
  c.restore();
}

export function item(c, kind, x, y, t = 0, size = 1) {
  if((kind==='star'&&detailedStar(c,x,y,size))||detailedProp(c,kind,x,y,size))return;
  c.save(); c.translate(x,y); c.scale(size,size);
  if(kind==='stone'){
    poly(c,'#7c8e9b',[[-16,8],[-14,-3],[-4,-8],[8,-7],[16,8]],ink);
  } else if (kind === 'coin') {
    const w=5+4*Math.abs(Math.cos(t*5));
    oval(c,0,0,w,10,'#ed9a42','#713943');
    oval(c,0,-1,w*.76,8,'#ffdb7b');
    if(w>6) star(c,0,-1,5,'#fff1ad');
  } else if (kind === 'heart') {
    shape(c,'#f3677b',p=>{p.moveTo(0,10);p.bezierCurveTo(-23,-4,-7,-17,0,-7);p.bezierCurveTo(7,-17,23,-4,0,10);},'#732c49');
    oval(c,-5,-5,2.3,1.6,'#ffd3cb');
  } else if (kind === 'coffee') {
    oval(c,8,0,5,4,'#ffe5b6','#754454');
    poly(c,'#f9dfae',[[-9,-8],[9,-8],[6,9],[-6,9]],'#754454');
    box(c,-7,-4,14,7,'#b34752',2);
    stroke(c,'#fff1c8',1.7,p=>{p.moveTo(-2,-11);p.quadraticCurveTo(-6,-14,0,-17);});
  } else if (kind === 'star') {
    star(c,0,0,14,'#f5ac51'); star(c,0,-1,10,'#fff1a3');
  } else if (kind === 'laundry' || kind === 'diaper' || kind === 'cup') {
    if (kind === 'laundry') {
      box(c,-16,-4,33,12,'#765582',5); box(c,-13,-10,28,8,'#c07283',4); box(c,-8,-15,21,7,'#97a9d2');
    } else {
      poly(c,'#fff0c8',[[-13,-5],[-5,-2],[5,-2],[13,-6],[10,9],[-8,9]],'#6b5b65');
      oval(c,0,2,5,3,'#9b683c');
    }
  } else {
    const open=kind==='open';
    box(c,-14,-9,28,23,open ? '#966e69' : '#b83b52'); box(c,-3,-9,6,23,'#efbc6f',1);
    c.save(); c.translate(open ? -6 : 0,open ? -12 : -7); c.rotate(open ? -.3 : 0);
    box(c,-16,-5,32,8,open ? '#c18e78' : '#ed6971',3); box(c,-3,-5,6,8,'#ffe3a2',1);
    stroke(c,'#ffdc87',2.5,p=>{p.moveTo(0,-5);p.bezierCurveTo(-15,-7,-10,-17,0,-5);p.bezierCurveTo(10,-17,15,-7,0,-5);});
    c.restore();
  }
  c.restore();
}

function paintEnemy(c, kind, x, y, t, direction) {
  c.save(); c.translate(x,y); c.scale(direction,1);
  if(kind==='parcel') {
    item(c,'gift',0,-15,t,1.1);
    box(c,-13,-18,4,14,'#92364e',0);
    box(c,6,-6,8,4,'#8e304a',0);
    box(c,-12,-23,8,2,'#ffaa8e',0);
  } else if(kind==='snow') {
    oval(c,0,-11,15,11,'#ccedf1',ink);
    oval(c,0,-26,12,11,'#e9eee1',ink);
    box(c,-7,-33,8,2,'#fcf8d7',0);
    box(c,-9,-30,4,2,'#fcf8d7',0);
    box(c,-2,-12,4,4,'#597b85',0);
    box(c,0,-6,4,2,'#597b85',0);
    box(c,-13,-37,26,4,'#354861');box(c,-8,-45,16,10,'#354861');
    box(c,-12,-20,24,5,'#b74059'); box(c,6,-18,5,9,'#b74059');
    poly(c,'#ed9860',[[3,-25],[16,-22],[3,-22]]);
  } else {
    oval(c,0,-13,15,12,'#41856c',ink);
    oval(c,1,-22,14,11,'#8eb467',ink);
    box(c,-8,-25,4,4,'#a8c67a',0);
    box(c,6,-25,4,4,'#a8c67a',0);
    box(c,-7,-18,4,2,'#6a8e55',0);
    box(c,6,-20,4,2,'#6a8e55',0);
    box(c,-4,-15,10,2,'#36574b',0);
    box(c,2,-17,2,2,'#f7dfa6',0);
    poly(c,'#c14454',[[-13,-28],[0,-43],[13,-33],[14,-28]],ink);
    box(c,-13,-32,28,6,'#f5e3bc');
    oval(c,1,-42,4,4,'#fff4d8');
  }
  const eyeY=kind==='parcel'?-12:-27;
  for(const dx of [-5,5]){
    oval(c,dx,eyeY,1.6,2.1,ink);
    stroke(c,ink,1.2,p=>{p.moveTo(dx-2,eyeY-4);p.lineTo(dx+2,eyeY-2);});
  }
  oval(c,-8+Math.sin(t*12)*3,-1,5,2,'#273b50');
  oval(c,8-Math.sin(t*12)*3,-1,5,2,'#273b50');
  c.restore();
}

let spriteBuffer;
function pixelSprite(c,x,y,size,paint){
  // The animation is rasterized to a shared transparent 34×42 sprite grid.
  spriteBuffer ??= document.createElement('canvas');
  if(spriteBuffer.width!==34||spriteBuffer.height!==42){
    spriteBuffer.width=34;spriteBuffer.height=42;
  }
  const pixels=spriteBuffer.getContext('2d');
  pixels.setTransform(1,0,0,1,0,0);
  pixels.clearRect(0,0,34,42);
  pixels.scale(.5,.5);
  paint(pixels);
  c.save();
  c.imageSmoothingEnabled=false;
  c.drawImage(spriteBuffer,Math.round(x-34*size),Math.round(y-78*size),68*size,84*size);
  c.restore();
}

export function hero(c,x,y,size,kind,t,pose='idle',facing=1,holding=false){
  if(detailedSprite(c,kind,x,y,size,t,pose,facing))return true;
  pixelSprite(c,x,y,size,pixels=>paintHero(pixels,34,78,1,kind,t,pose,facing,holding));
}
export function enemy(c,kind,x,y,t,direction){
  if(detailedSprite(c,kind,x,y,1,t,'walk',direction))return;
  pixelSprite(c,x,y,1,pixels=>paintEnemy(pixels,34,78,t,direction));
}

export function drawWater(c,pool,t,theme,left,right){
  const x=Math.max(left,pool.x),end=Math.min(right,pool.x+pool.w);
  if(end<=x)return;
  const y=pool.y;
  c.save();
  c.beginPath();c.rect(x,y,end-x,100);c.clip();
  const colors=theme===2?['#172c45','#265873','#3891a6','#9bd7d1']:['#142f4d','#1b557f','#3a94a9','#a8e8e8'];
  const depth=c.createLinearGradient(0,y,0,y+77);
  depth.addColorStop(0,colors[1]);depth.addColorStop(1,colors[0]);
  c.fillStyle=depth;
  c.fillRect(x,y,end-x,100);
  const phase=Math.floor(t*13);
  for(let row=0;row<11;row++){
    const shift=(phase*(row%2?1:2))%27;
    const start=pool.x+Math.floor((x-pool.x)/27)*27-27;
    for(let i=start;i<end+27;i+=27){
      const seed=Math.abs(Math.round(i*13+row*79));
      const px=i+shift+(seed%7);
      const py=y+1+row*7+(row===0?0:seed%4);
      const len=7+seed%11;
      c.fillStyle=row===0?colors[3]:colors[2];
      c.globalAlpha=row===0?.85:Math.max(.15,.55-row*.04);
      c.fillRect(px,py,len,1);
      c.fillRect(px+len-3,py+1,5,1);
      c.fillRect(px-2,py+2,3,1);
    }
  }
  c.restore();
}

const palettes = [
  ['#152941','#586781','#a0a5b4','#52738a','#315268'],
  ['#102638','#286772','#71918c','#3e807e','#225a61'],
  ['#211f39','#633e58','#ae6b69','#6e485e','#4c344e']
];
function tree(c,x,y,s,lit,t) {
  c.save();c.translate(x,y);c.scale(s,s);
  box(c,-5,-29,10,30,'#74525d');
  for(let i=0;i<3;i++){
    const dy=i*18, w=19+i*7;
    poly(c,i%2 ? '#23756b' : '#286759',[[-w,-55+dy],[0,-86+dy],[w,-55+dy],[w*.67,-48+dy],[-w*.72,-49+dy]]);
    poly(c,'#b9ded5',[[0,-86+dy],[-w*.77,-58+dy],[-4,-64+dy],[4,-61+dy],[w*.53,-63+dy]]);
  }
  if(lit){
    star(c,0,-91,7);
    for(let i=0;i<9;i++) oval(c,Math.sin(i*2.9)*(9+i*2),-76+i*6,2.7,2.7,Math.sin(t*3+i)>0?'#ffe199':'#ee827c');
  }
  c.restore();
}
export function landscape(c,w,h,cam,t,theme) {
  if(detailedBackground(c,w,h,cam,t,theme))return;
  const [top,mid,light,far,near]=palettes[theme];
  const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,top);grad.addColorStop(.72,mid);grad.addColorStop(1,light);
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  const moonX=w*.77-cam*.012%(w*.5),moonY=h*.24;
  if(theme!==2){
    const glow=c.createRadialGradient(moonX,moonY,20,moonX,moonY,105);
    glow.addColorStop(0,'#ffedb75c');glow.addColorStop(1,'#ffedb700');
    c.fillStyle=glow;c.fillRect(moonX-110,moonY-110,220,220);
    oval(c,moonX,moonY,33,33,'#f9e3b4');
  }
  for(let i=0;i<39;i++){
    const x=((i*173-cam*.05)%w+w)%w, y=(i*67)%(h*.62);
    if(i%7===0) star(c,x,y,3,'#fff4cb');else oval(c,x,y,1,1,'#eedfbd9c');
  }
  const base=h*.84;
  for(let i=-1;i<w/180+2;i++){
    const x=i*180-cam*.14%180;
    if(theme===2){
      box(c,x+10,h*.04,12,h*.8,far,2);
      box(c,x+52,h*.27,94,h*.49,far,35);
      box(c,x+62,h*.30,74,h*.39,'#a96a63',30);
      for(let j=0;j<3;j++) box(c,x+72+j*20,h*.39,4,h*.26,'#e9ad78',2);
    }else{
      poly(c,far,[[x-80,base],[x+65,h*.33],[x+191,base]]);
      poly(c,'#a9c2c185',[[x+65,h*.33],[x+14,h*.51],[x+62,h*.46],[x+96,h*.49]]);
    }
  }
  for(let i=-1;i<w/154+2;i++){
    const x=i*154-cam*.34%154;
    if(theme===0){
      const y=base+Math.cos(i+Math.floor(cam*.34/154))*10;
      box(c,x+12,y-89,84,89,near,5);
      poly(c,'#603d55',[[x,y-81],[x+55,y-140],[x+109,y-82]]);
      poly(c,'#e1e9de',[[x,y-84],[x+55,y-142],[x+109,y-84],[x+86,y-92],[x+58,y-125],[x+21,y-86]]);
      box(c,x+24,y-62,21,28,'#ffd78b',6); box(c,x+60,y-62,21,28,'#f4b77a',6);
      box(c,x+32,y-62,3,28,near,1);box(c,x+68,y-62,3,28,near,1);
      box(c,x+49,y-29,18,29,'#253d53',5);
      tree(c,x+122,y+5,.67,true,t);
      box(c,x+143,y-54,3,58,'#273c51'); box(c,x+138,y-62,13,15,'#ffdb8d',4);
    }else if(theme===1){
      tree(c,x+30,base,1.6,true,t);
      tree(c,x+104,base+8,1.07,false,t);
    }else{
      box(c,x,base-64,153,9,near);
      for(let j=0;j<3;j++){
        const dx=x+27+43*j;
        if(j===1){
          box(c,dx-16,base-79,31,9,'#51677a',3);
          box(c,dx-7,base-91,16,14,'#5b7d86',3);
          box(c,dx-4,base-88,9,6,'#a4a194',2);
          oval(c,dx-10,base-68,5,5,'#2d384e');
          oval(c,dx+10,base-68,5,5,'#2d384e');
        }else{
          box(c,dx-12,base-80,25,15,'#866074',2);
          box(c,dx-2,base-80,4,15,'#a78786',1);
          box(c,dx-14,base-81,29,5,'#a47782',2);
        }
      }
    }
  }
  if(theme!==0){
    for(let i=-1;i<w/140+2;i++){
      const x=i*140-cam*.23%140,y=h*.15;
      stroke(c,'#263746',2,p=>{p.moveTo(x,y);p.quadraticCurveTo(x+70,y+39,x+140,y);});
      for(let j=1;j<7;j++) oval(c,x+j*20,y+4+j*(7-j)*1.6,3,4,j%2?'#f7bf76':'#b4e6d1');
    }
  }
  poly(c,near,[[0,base],[w*.24,base-16],[w*.54,base+4],[w*.81,base-12],[w,base],[w,h],[0,h]]);
  if(theme!==2){
    for(let i=0;i<48;i++){
      const x=((i*127+t*(9+i%8)-cam*.48)%w+w)%w;
      const y=(i*53+t*(17+i%18))%h;
      oval(c,x,y,i%3+1,i%3+1,'#f1f8e9a1');
    }
  }
}

export function platform(c,p,theme,left,right) {
  const x=Math.max(left,p.x), end=Math.min(right,p.x+p.w);
  if(end<=x)return;
  detailedPlatform(c,p,theme,x,end);
}

export function sign(c,x,y,label,active=false) {
  box(c,x-3,y-53,6,53,'#754956',2);
  box(c,x-62,y-72,124,27,active?'#236156':'#193347',5);
  c.fillStyle='#fff4d8';
  c.font='bold 13px system-ui';
  c.textAlign='center';
  c.fillText(label,x,y-54,114);
}

export function tableau(c,w,h,t,victory) {
  landscape(c,w,h,0,t,victory ? 2 : 0);
  const portrait=w/h<1;
  const unit=Math.min(w/(portrait?355:660),h/(portrait?470:365));
  const x=w*(portrait?.53:.75), y=h*(portrait?.89:.86);
  c.save();c.translate(x,y);c.scale(unit,unit);
  const shadow=c.createRadialGradient(0,-6,25,0,-6,150);
  shadow.addColorStop(0,'#090d18db');shadow.addColorStop(1,'#090d1800');
  c.save();
  c.scale(1,.17);
  oval(c,0,-18,151,108,shadow);
  c.restore();
  for(const [dx,dy,size] of [[-111,-133,.59],[103,-161,.7],[120,-87,.37],[-138,-47,.36]]){
    item(c,'star',dx,dy+Math.sin(t*2+dx)*3,t,size);
  }
  hero(c,54,-8,2.47,'victor',t,'idle',-1);
  if(victory){
    hero(c,8,-6,1.95,'jan',t);
    hero(c,-52,-12,2.64,'patri',t,'win');
  }else{
    if(!hero(c,40,-63,1.48,'jan',t,'idle',1,true)){
      stroke(c,'#386e99',13,p=>{p.moveTo(78,-66);p.quadraticCurveTo(64,-53,47,-62);});
      oval(c,43,-63,6,6,'#e7b66e');
    }
    hero(c,-48,-11,2.9,'patri',t,'win');
  }
  hero(c,-98,-5,1.55,'hulk',t);
  if(!victory)enemy(c,'green',125,-8,t,-1);
  for(let i=0;i<12;i++){
    const dx=Math.cos(i*2.4)*145, dy=-50-(i*29%175);
    if(i%3===0)star(c,dx,dy+Math.sin(t*2+i)*6,4+(i%2)*2);
    else oval(c,dx,dy,1.5,1.5,'#ffe7a7');
  }
  c.restore();
}
