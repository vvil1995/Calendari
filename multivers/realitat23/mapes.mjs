// Coordenades en un espai lògic de 900 × 500.
const door=(x,y,label,next,requires)=>({x,y,label,next,requires});
const tunnel=(x,y,to)=>({x,y,label:'Conducte del Hulk',actor:'hulk',to});
const relay=(x,y,key,actor)=>({x,y,label:'Relé dimensional',actor,key});
export const rescue=[
  {name:'Recepció de mercaderies',bg:'andana',spawn:[102,375],hint:'El registre del torn pot dir on han portat el Víctor.',
   walls:[[32,78,834,107],[301,180,48,107],[301,381,48,70],[445,254,113,62]],
   props:[['contenidor',445,254,113,62]],
   gates:[{box:[301,287,48,94],key:'llum'}],goals:['llum','registre'],
   points:[tunnel(247,402,[398,404]),tunnel(398,404,[247,402]),
    relay(439,400,'llum','hulk'),
    {x:644,y:288,label:'Llibre de torns',key:'registre',actor:'patri',prop:'nota',
     text:'Torn de nit. El Víctor és a la sala de bombes. «No desconnecteu les dues alimentacions alhora.»'},
    door(813,375,'Sala de bombes','next','registre')]},
  {name:'Sala de bombes',bg:'bombes',spawn:[103,380],hint:'La barrera té dues alimentacions. Treu-les i arriba al Víctor.',
   walls:[[34,78,832,102],[403,179,114,22],[402,247,118,22],[499,198,20,71],[612,216,44,100],[612,389,44,62]],
   props:[['contenidor',402,247,118,22]],
   gates:[{box:[612,316,44,73],key:'lliure'}],goals:['retorn','lliure'],
   points:[tunnel(238,396,[444,212]),tunnel(444,212,[238,396]),
    relay(477,220,'retorn','hulk'),
    {x:542,y:363,label:'Tall principal',actor:'patri',key:'lliure',requires:'retorn'},
    {x:754,y:349,label:'Víctor',sprite:'victor',actor:'patri',requires:'lliure',next:'next'}]}
];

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
