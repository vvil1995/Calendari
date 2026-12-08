export const titles = ['El poble de Nadal', 'El bosc encantat', 'La fàbrica de regals'];
export const FLOOR = 386;
const LENGTH = 640;
const routes = [
  'intro gift green gap snow gift gap laundry green gap gift snow gap green gift gap laundry snow gift green gap gift snow',
  'intro ice snow fork gap ice green fork laundry gap snow ice fork parcel gap ice green fork snow gap green ice fork',
  'intro belt parcel lift green laundry snow belt gap lift parcel green ice lift snow belt gap parcel green gift belt snow lift'
];
const remarks = [
  'Un cafè, Supermami? El Hulk ja ha fet tres voltes al poble.',
  'Tranquil·la, jo m’encarrego dels bolquers!',
  'Va, que el Jan t’està esperant!'
];

export function createLevel(id) {
  const route=routes[id].split(' ');
  const width=route.length*LENGTH+800;
  const platforms=[], pickups=[], enemies=[], hazards=[], gifts=[], checkpoints=[], signs=[];
  const surface=(x,w,y=FLOOR,kind='normal',h=24)=>platforms.push({ x, base:x, y, baseY:y, w, h, kind });
  const coins=(x,y,n=5,step=34)=>{
    for(let i=0;i<n;i++) pickups.push({kind:'coin',x:x+i*step,y:y-Math.sin(i/(n-1)*Math.PI)*12});
  };

  route.forEach((type,i)=>{
    const x=i*LENGTH;
    const pit=type==='gap' ? 100+id*13 : type==='lift' ? 230 : 0;
    if(pit){
      surface(x,277);surface(x+277+pit,LENGTH-277-pit);
    }else{
      surface(x,LENGTH,FLOOR,type==='ice'?'ice':type==='belt'?'belt':'normal');
    }
    const isEnemy=['green','snow','parcel'].includes(type);
    if(type==='intro'){
      signs.push({x:165,text:'Mou-te →'},{x:373,text:'Salta ↑'});
      surface(x+355,130,FLOOR-73); coins(x+370,FLOOR-102,4);
      gifts.push({x:x+260,y:FLOOR-121});
      coins(x+130,FLOOR-27,3);
    }
    if(type==='gift' || isEnemy || type==='laundry'){
      surface(x+135,132,FLOOR-72);
      surface(x+325,150,FLOOR-126);
      coins(x+153,FLOOR-100,4);coins(x+345,FLOOR-156,4);
      if(type==='gift') gifts.push({x:x+530,y:FLOOR-121});
      if(isEnemy){
        enemies.push({kind:type,x:x+365,min:x+293,max:x+498,y:FLOOR,dir:-1});
        if(id && i%3===0)enemies.push({kind:'snow',x:x+385,min:x+346,max:x+454,y:FLOOR-126,dir:1});
      }
      if(type==='laundry') hazards.push({kind:'laundry',x:x+530,y:FLOOR-8});
    }
    if(type==='fork' || type==='ice' || type==='belt'){
      surface(x+130,155,FLOOR-70);
      surface(x+325,154,FLOOR-132);
      surface(x+490,85,FLOOR-80);
      coins(x+142,FLOOR-99,4);coins(x+344,FLOOR-160,5,27);
      if(type==='fork') pickups.push({kind:i%2?'star':'heart',x:x+524,y:FLOOR-104});
      if(i%2===0) hazards.push({kind:'diaper',x:x+453,y:FLOOR-8});
    }
    if(type==='gap'){
      surface(x+202,72,FLOOR-60);
      surface(x+400+id*13,110,FLOOR-67);
      coins(x+242,FLOOR-102,6);
      if(i%2===0) pickups.push({kind:'heart',x:x+568,y:FLOOR-22});
    }
    if(type==='lift'){
      surface(x+320,126,FLOOR-45,'moving',19);
      Object.assign(platforms.at(-1),{ phase:i*.9, travel:24, vertical:32 });
      surface(x+166,101,FLOOR-72);
      surface(x+515,105,FLOOR-72);
      coins(x+322,FLOOR-109,5);
    }
    if([5,10,15].includes(i)){
      checkpoints.push({x:x+66, text:remarks[Math.floor(i/5)-1]});
      if(i===10)pickups.push({kind:'coffee',x:x+103,y:FLOOR-23});
    }
    if(i>0 && i%4===0) coins(x+42,FLOOR-22,3,28);
  });
  const finish=width-190;
  surface(width-800,800);
  signs.push({x:width-635,text:id===2?'El Jan t’espera':'Sortida →'});
  coins(width-570,FLOOR-27,7,43);
  return {id,width,finish,platforms,pickups,enemies,hazards,gifts,checkpoints,signs,title:titles[id]};
}
