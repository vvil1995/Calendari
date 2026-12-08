const asset = name => {
  const img = new Image();
  img.src = new URL('./grafics/'+name+'.webp',import.meta.url).href;
  return img;
};
const sprites = Object.fromEntries(
  ['patri','victor','jan','hulk','green','snow','parcel','star'].map(name=>[name,asset(name)])
);
const patriRun = [1,2,3,4].map(frame=>asset('patri-run-'+frame));
const patriPoses = Object.fromEntries(
  ['jump','fall','hurt','win'].map(pose=>[pose,asset('patri-'+pose)])
);
const backgrounds = ['poble','bosc','fabrica'].map(asset);
const props = {
  stone:{img:asset('pedres'),w:32,bottom:8},
  cup:{img:asset('tassa'),w:28,bottom:8},
  gift:{img:asset('regal'),w:32,bottom:14},
  open:{img:asset('regal-obert'),w:38,bottom:14}
};

const heights = {patri:68,victor:69,jan:39,hulk:35,green:36,snow:43,parcel:32};
const ready=img=>img?.complete&&img.naturalWidth>0;

export function detailedSprite(c,kind,x,y,size,t,pose,facing){
  const walking=pose==='run'||pose==='walk';
  const airborne=pose==='jump'||pose==='fall';
  const pace=pose==='run'?12:7;
  const frame=kind==='patri'?(walking?patriRun[Math.floor(t*pace)%4]:patriPoses[pose]):null;
  const animated=ready(frame);
  const img=animated?frame:sprites[kind];
  if(!ready(img))return false;
  const step=Math.sin(Math.floor(t*15)/15*pace);
  const poseScale=animated&&pose==='hurt'?.84:animated&&pose==='win'?1.13:1;
  const height=heights[kind]*size*poseScale;
  const width=height*img.naturalWidth/img.naturalHeight;
  const bob=walking&&!animated?-Math.abs(step)*2.1:airborne?-2:0;
  const lean=walking&&!animated?.025+step*.055:0;
  const anchor=kind==='patri'||kind==='victor'?.59:.50;
  c.save();
  c.translate(Math.round(x),Math.round(y+bob*size));
  c.scale(facing,1);
  c.rotate(lean);
  c.imageSmoothingEnabled=false;
  c.drawImage(img,-width*anchor,-height,width,height);
  c.restore();
  return true;
}

export function detailedStar(c,x,y,size){
  const img=sprites.star;
  if(!ready(img))return false;
  const w=30*size,h=w*img.naturalHeight/img.naturalWidth;
  c.save();
  c.imageSmoothingEnabled=false;
  c.drawImage(img,x-w/2,y-h/2,w,h);
  c.restore();
  return true;
}

export function detailedProp(c,kind,x,y,size){
  const prop=props[kind];
  if(!ready(prop?.img))return false;
  const {img,w,bottom}=prop;
  const width=w*size,height=width*img.naturalHeight/img.naturalWidth;
  c.save();
  c.imageSmoothingEnabled=false;
  c.drawImage(img,Math.round(x-width/2),Math.round(y+bottom*size-height),width,height);
  c.restore();
  return true;
}

export function detailedBackground(c,w,h,cam,t,theme){
  const img=backgrounds[theme];
  if(!ready(img))return false;
  const span=Math.max(w*.83,h*img.naturalWidth/img.naturalHeight);
  const offset=w*.13-cam*.38;
  const start=Math.floor(-offset/span);
  const end=Math.ceil((w-offset)/span);
  c.save();
  c.imageSmoothingEnabled=false;
  for(let i=start;i<end;i++){
    const x=Math.floor(offset+i*span),next=Math.ceil(offset+(i+1)*span);
    c.save();
    c.translate(i%2?next:x,0);
    if(i%2)c.scale(-1,1);
    c.drawImage(img,0,0,next-x,h);
    c.restore();
  }
  c.fillStyle=theme===2?'#160f2354':'#0a1c3654';
  c.fillRect(0,0,w,h);
  for(let i=0;i<42;i++){
    const x=((i*173+t*(5+i%13)-cam*.64)%w+w)%w;
    const y=(i*67+t*(12+i%18))%h;
    c.fillStyle=i%3?'#e1ece89c':'#f9f0cf';
    c.fillRect(Math.floor(x),Math.floor(y),i%3+1,i%3+1);
  }
  c.restore();
  return true;
}

const tileColors = {
  stone:['#202c41','#465268','#657080','#8d9198','#e6e9e9','#acbfcf'],
  wood:['#2a2435','#534050','#70575b','#9c7770','#e8ebea','#9bb9c7'],
  brick:['#2b2232','#594052','#79545c','#95666b','#f2ca89','#a77957'],
  ice:['#16455d','#287c9e','#54a3bb','#88c9d4','#daf4ec','#95dce1'],
  belt:['#1e2133','#393745','#525260','#7a7477','#d7ad72','#a57b58'],
  moving:['#211c2c','#544249','#735452','#a97d5e','#f6ca7d','#bd9264']
};
const tiles=new Map();

function terrainTile(kind){
  if(tiles.has(kind))return tiles.get(kind);
  const canvas=document.createElement('canvas');
  canvas.width=96;
  canvas.height=42;
  const tile=canvas.getContext('2d');
  const [ink,shade,base,light,rim,snow]=tileColors[kind];
  const rect=(color,x,y,w,h)=>{tile.fillStyle=color;tile.fillRect(x,y,w,h);};
  rect(ink,0,0,96,42);
  for(let row=0;row<3;row++){
    const y=8+row*11;
    for(let i=-1;i<6;i++){
      const x=i*24+(row%2)*12;
      const seed=(i+1)*11+row*17;
      rect(base,x+1,y,22,10);
      rect(light,x+2,y,18,2);
      rect(shade,x+2,y+7,20,3);
      rect(shade,x+18,y+3,4,4);
      for(let j=0;j<7;j++){
        const dx=(seed+j*13)%19,dy=(seed+j*3)%6;
        rect(j%2?light:shade,x+2+dx,y+2+dy,j%3+1,1);
      }
    }
  }
  for(let j=0;j<19;j++){
    const x=j*5;
    rect(snow,x,4,6,3+(j*7)%4);
    rect(rim,x,0,6,4+(j*11)%4);
  }
  if(kind==='ice'){
    rect('#bde9e9',7,9,13,1);rect('#347693',41,16,24,1);rect('#bde9e9',68,22,19,1);
  }
  if(kind==='belt'||kind==='moving'){
    rect(ink,0,5,96,2);
    for(let x=14;x<96;x+=24){rect(ink,x,17,5,5);rect(rim,x+1,18,2,2);}
  }
  tiles.set(kind,canvas);
  return canvas;
}

export function detailedPlatform(c,p,theme,x,end){
  const kind=['ice','belt','moving'].includes(p.kind)?p.kind:['stone','wood','brick'][theme];
  const tile=terrainTile(kind);
  const depth=p.h===24?90:p.h;
  c.save();
  c.beginPath();c.rect(x,p.y,end-x,depth);c.clip();
  c.imageSmoothingEnabled=false;
  c.fillStyle=tileColors[kind][0];
  c.fillRect(x,p.y,end-x,depth);
  const first=p.x+Math.floor((x-p.x)/96)*96;
  for(let dx=first;dx<end;dx+=96){
    c.drawImage(tile,Math.round(dx),Math.round(p.y));
    for(let dy=42;dy<depth;dy+=33)c.drawImage(tile,0,9,96,33,Math.round(dx),Math.round(p.y+dy),96,33);
  }
  if(kind==='belt'){
    c.fillStyle='#ffcb74';
    const dir=Math.sign(p.belt);
    for(let dx=first+12;dx<end;dx+=24){
      for(let i=0;i<4;i++){
        c.fillRect(dx+i*dir,p.y+10+i,2,1);
        c.fillRect(dx+i*dir,p.y+18-i,2,1);
      }
    }
  }
  c.restore();
}
