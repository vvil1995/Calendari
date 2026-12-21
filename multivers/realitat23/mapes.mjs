// Coordenades en un espai lògic de 900 × 500.
const door=(x,y,label,next,requires)=>({x,y,label,next,requires});
const tunnel=(x,y,to)=>({x,y,label:'Conducte del Hulk',actor:'hulk',to});
const relay=(x,y,key,actor)=>({x,y,label:'Relé dimensional',actor,key});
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
