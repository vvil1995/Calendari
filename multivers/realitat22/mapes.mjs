const FLOOR=430,CEILING=82;
const solid=(x,y,w,extra={})=>({kind:'solid',x,y,w,...extra});
const shelf=(x,y,w,extra={})=>({kind:'ledge',x,y,w,...extra});
const point=(id,kind,x,y,name,extra={})=>({id,kind,x,y,name,...extra});
const gate=(x,requires)=>({x,y:CEILING,w:26,h:FLOOR-CEILING,requires});
const barrier=(x,y,w,h)=>({x,y,w,h,always:true});
const exit=(x,y=FLOOR)=>point('exit','exit',x,y,'Sortida');
const check=(x)=>point('checkpoint','check',x,FLOOR,'Punt segur');
const sw=(id,x,y,name)=>point(id,'switch',x,y,name);
const terminal=(id,x,y,needs)=>point(id,'switch',x,y,'Terminal de la Patri',{actor:'patri',needs});
const duct=(id,x,to,needs)=>point(id,'duct',x,FLOOR,'Conducte del Hulk',{actor:'hulk',to:{x:to,y:FLOOR},needs});
const plate=(id,x,y)=>point(id,'plate',x,y,'Placa de pressió');
const field=(x,y,w,h,period)=>({x,y,w,h,period});
const pickup=(id,x,y)=>({id,x,y,required:true});
const stage=(id,title,goal,width,platforms,points,goals,extra={})=>({
  id,title,goal,width,platforms:[solid(0,FLOOR,width,{face:1}),...platforms],
  points,goals,items:[],enemies:[],...extra
});
const gravity=(...args)=>{
  const data=stage(...args);
  data.invertible=true;
  data.platforms.push(solid(0,CEILING,data.width,{face:-1}));
  for(const barrier of data.gates.filter(g=>g.always)){
    data.platforms.push(shelf(barrier.x,barrier.y,barrier.w,{face:1,invisible:true}),
      shelf(barrier.x,barrier.y+barrier.h,barrier.w,{face:-1,invisible:true}));
  }
  return data;
};

export const gravityMaps=[
  gravity('g1','Amunt és avall','Inverteix la gravetat per creuar la barrera. Torna a terra a la sortida.',1170,[
    shelf(820,287,145)
  ],[check(760),exit(1090)],[],{gates:[barrier(495,240,74,190)]}),
  gravity('g2','Dues cares','Activa l’interruptor del sostre i el de la plataforma.',1500,[
    shelf(800,305,260),shelf(680,360,120)
  ],[sw('alt',360,CEILING,'Interruptor del sostre'),check(717),
    sw('baix',935,305,'Interruptor de la passarel·la'),exit(1420)
  ],['alt','baix'],{gates:[barrier(240,265,54,165),barrier(600,82,72,177),gate(1260,'obert')]}),
  gravity('g3','El nucli gravitatori','Recull dos fragments i sincronitza els tres interruptors.',1860,[
    shelf(805,290,215,{kind:'moving',dy:66,period:4.6}),
    shelf(1050,275,145),shelf(1285,312,130)
  ],[sw('cim',325,CEILING,'Regulador superior'),check(713),
    sw('pont',1120,275,'Regulador del pont'),sw('terra',1450,FLOOR,'Regulador inferior'),
    exit(1770)
  ],['cim','pont','terra','f1','f2'],{
    gates:[barrier(225,234,50,195),barrier(610,82,65,161),gate(1620,'obert')],
    hazards:[field(473,82,82,31,3.8),field(1200,408,80,22,4.4)],
    items:[pickup('f1',430,110),pickup('f2',958,262)]
  })
];

export const coopMaps=[
  stage('f1','Els conductes','Passa pel conducte amb el Hulk, obre la porta i porta tothom a la sortida.',960,[],[
    duct('pas-a',253,530),duct('pas-b',530,253),sw('porta',642,FLOOR,'Interruptor de la porta'),
    exit(865)
  ],['porta'],{gates:[gate(398,'porta')]}),
  stage('f2','Dues rutes, un objectiu','Hulk pel conducte, Patri per dalt. Acabeu a les dues plaques.',1190,[
    shelf(365,343,148,{requires:'passera',hideUntil:true}),
    shelf(510,255,167,{requires:'passera',hideUntil:true})
  ],[
    duct('tub-a',235,383),duct('tub-b',383,235),point('passera','switch',445,FLOOR,'Comandament de la passarel·la',{actor:'hulk'}),
    terminal('terminal',614,255,'passera'),plate('placa-a',880,FLOOR),plate('placa-b',1015,FLOOR),exit(952)
  ],['terminal'],{gates:[gate(310,'passera'),gate(735,'terminal')]}),
  stage('f3','El nucli energètic','El Hulk habilita els accessos. La Patri recupera el nucli i tots dos arriben a les plaques.',1370,[
    shelf(375,344,155,{requires:'pont-1',hideUntil:true}),
    shelf(515,255,150,{requires:'pont-1',hideUntil:true}),
    shelf(795,344,154,{requires:'pont-2',hideUntil:true}),
    shelf(934,255,178,{requires:'pont-2',hideUntil:true})
  ],[
    duct('tub-a',220,390),duct('tub-b',390,220),
    point('pont-1','switch',447,FLOOR,'Passarel·la del terminal',{actor:'hulk'}),terminal('terminal',600,255,'pont-1'),
    point('pont-2','switch',827,FLOOR,'Elevador del nucli',{actor:'hulk'}),terminal('nucli',1035,255,'pont-2'),
    plate('placa-a',1144,FLOOR),plate('placa-b',1240,FLOOR),exit(1200)
  ],['terminal','nucli'],{gates:[gate(310,'pont-1'),gate(713,'terminal')],core:true})
];

export const city={
  width:1600,height:900,
  spawn:{patri:{x:780,y:725,facing:'up'},hulk:{x:855,y:735,facing:'up'}},
  points:[
    {id:'gravetat',kind:'door',x:323,y:506,r:91,name:'Centre gravitatori'},
    {id:'fabrica',kind:'door',x:849,y:514,r:92,name:'Fàbrica de robots'},
    {id:'arxiu',kind:'door',x:1344,y:514,r:95,name:'Arxiu central'},
    {id:'portal',kind:'portal',x:790,y:820,r:80,name:'Portal de retorn'},
    {id:'robot',kind:'npc',x:1015,y:648,r:100,name:'Robot de repartiment'},
    {id:'amagat',kind:'npc',x:126,y:718,r:65,name:'Robot de manteniment'},
    {id:'fragment',kind:'secret',x:1460,y:627,r:65,name:'Fragment quàntic'},
    {id:'conducte',kind:'duct',x:91,y:522,r:66,name:'Conducte de servei'},
    {id:'cambra',kind:'duct',x:160,y:347,r:74,name:'Sortida del conducte'},
    {id:'diposit',kind:'secret',x:266,y:343,r:58,name:'Dipòsit ocult'}
  ],
  walk(x,y){return x>=58&&x<=1548&&y>=470&&y<=852||x>=105&&x<=313&&y>=302&&y<=385;}
};
