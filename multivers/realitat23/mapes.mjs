// Coordenades en un espai lògic de 900 × 500.
const door=(x,y,label,next,requires)=>({x,y,label,next,requires});
const npc=(x,y,label,text,key)=>({x,y,label,text,key,npc:true});
const fragment=(x,y,key)=>({x,y,label:'Fragment quàntic',key,fragment:true});
export const city=[
  {name:'Plaça dels Fanals',bg:'ciutat',spawn:[105,390],walls:[[295,235,140,75],[580,210,110,95]],points:[
    npc(254,365,'Quim, el vigilant','La Nura treballa al mercat. Jo vigilo aquell fanal des de fa quinze anys. Deu ser important.',null),
    fragment(410,180,'fanals'),door(808,350,'Mercat del Cable',1)]},
  {name:'Mercat del Cable',bg:'baixos',spawn:[100,352],walls:[[420,245,126,65]],points:[
    npc(307,347,'Nura','La fortalesa guarda un arxiu de trasllats. Pregunta al Bruc pels relés de la volta. Després et deixaré el meu vehicle.', 'nura'),
    door(88,350,'Plaça dels Fanals',0),door(804,340,'Passatge dels Tallers',2,'nura')]},
  {name:'Passatge dels Tallers',bg:'fabrica',spawn:[110,350],walls:[[337,225,182,70]],points:[
    npc(593,340,'Bruc','Les peces de ressonància les tenim a la pista del subsòl. Si passes les tres proves, seran teves.', 'bruc'),
    fragment(340,180,'tallers'),door(85,350,'Mercat del Cable',1),door(810,350,'Rambla del Subsòl',3,'bruc')]},
  {name:'Rambla del Subsòl',bg:'baixos',spawn:[110,350],walls:[[361,230,135,90]],points:[
    npc(270,355,'Mina','Els robots petits aquí es pensen que són estrelles. Deixa estar els llums ambre, que són meus.',null),
    fragment(610,176,'rambla'),door(86,350,'Passatge dels Tallers',2),door(814,352,'Pista d’energia','punteria')]}
];

const tunnel=(x,y,to)=>({x,y,label:'Conducte del Hulk',actor:'hulk',to});
const relay=(x,y,key,actor)=>({x,y,label:'Relé dimensional',actor,key});
export const stealth=[
  {name:'Pati dels reflexos',bg:'volta',spawn:[75,390],walls:[[240,127,82,230],[505,240,94,152]],
   guards:[[[328,334],[750,334],3.7],[[408,151],[745,151],4.7]],points:[door(818,130,'Vestíbul','next')]},
  {name:'Vestíbul dels guardians',bg:'volta',spawn:[80,401],walls:[[330,95,52,365],[555,226,109,91]],
   gates:[{box:[693,85,36,370],key:'relé'}],guards:[[[423,194],[657,194],3.7],[[421,375],[655,375],4.2]],
   points:[tunnel(270,399,[454,413]),tunnel(454,413,[270,399]),relay(604,415,'relé','hulk'),
    {x:273,y:151,label:'Passarel·la del vestíbul',actor:'patri',requires:'relé',to:[753,150]},door(820,129,'Dipòsit','next','relé')]},
  {name:'Dipòsit d’ecos',bg:'volta',spawn:[81,401],
   walls:[[308,81,56,375],[566,200,100,98]],
   gates:[{box:[706,82,38,372],key:'console'}],
   guards:[[[383,165],[684,165],4.45],[[455,334],[678,334],4.8],[[768,260],[834,406],3.4]],
   points:[tunnel(252,407,[401,427]),tunnel(401,427,[252,407]),relay(632,411,'relé','hulk'),
    {x:257,y:138,label:'Pont al dipòsit',actor:'patri',requires:'relé',to:[411,140]},
    relay(634,118,'console','patri'),door(816,137,'Cambra secreta','next','console')]}
];
export const rescue={name:'La fàbrica dels ecos',bg:'fabrica',spawn:[87,385],walls:[[330,88,37,363]],guards:[],
  gates:[{box:[690,87,37,362],key:'llum'}],
  points:[tunnel(280,388,[426,403]),tunnel(426,403,[281,388]),relay(579,400,'llum','hulk'),
    {x:270,y:149,label:'Passarel·la de manteniment',actor:'patri',requires:'llum',to:[770,150]},
    door(812,153,'Allibera el Víctor','next','llum')]};

const block=(x,key)=>({x,y:430,kind:'block',id:key,name:'Mou el bloc',actor:'victor'});
const platform=(x,y,w,requires)=>({x,y,w,kind:'ledge',requires,hideUntil:!!requires});
const element=(x,y,id,name,actor,requires)=>({x,y,id,name,actor,requires,kind:'switch'});
const duct=(x,to,id,requires)=>({x,y:430,id,name:'Conducte del Hulk',actor:'hulk',requires,to,kind:'duct'});
const gate=(x,requires)=>({x,y:65,w:28,h:365,requires});
const room=(id,title,sections)=>{
  const points=[],platforms=[],gates=[],blocks=[],goals=[];
  let x=0;
  for(const [style,index] of sections.map((style,index)=>[style,index])){
    const moved='bloc-'+index, linked='pont-'+index, open='porta-'+index;
    const blockX=x+300, destination=x+388;
    blocks.push({x:blockX,to:destination,id:moved});
    points.push(block(blockX,moved));
    platforms.push(platform(destination,335,106,moved),platform(x+497,style?214:246,126,moved));
    points.push(element(x+551,style?214:246,linked,'Terminal de la Patri','patri',moved));
    gates.push(gate(x+675,open));
    points.push(duct(x+626,x+766,'conducte-'+index,linked),duct(x+766,x+626,'retorn-'+index,linked),
      element(x+842,430,open,'Polsador del Hulk','hulk',linked));
    goals.push(open);
    x+=930;
  }
  points.push({x:x-10,y:430,id:'exit',name:'Sortida',kind:'exit'});
  return {id,title,blocks,gates,goals,points,width:x+65,
    platforms:[{x:0,y:430,w:x+65,kind:'solid'},...platforms],items:[],enemies:[]};
};
export const rooms=[
  room('combinacio','La primera combinació',[0]),
  room('tres','Tres camins',[1,0]),
  room('sortida','L’última sortida',[1,0,1])
];
