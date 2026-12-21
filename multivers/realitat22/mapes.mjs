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

const lock=(id,x,y,name,needs)=>point(id,'switch',x,y,name,{needs});
const pulse=(x,y,w,period)=>field(x,y,w,24,period);
const rails=(x,w,period,offset=0)=>[
  {...pulse(x,406,w,period),offset},
  {...pulse(x,82,w,period),offset:offset+.5}
];
// Un tram amb les dues cares energitzades deixa el corredor central lliure.
const liveRails=(x,w)=>[82,406].map(y=>({...pulse(x,y,w,1),constant:true}));
const lift=(x,y,w,dx,dy,period)=>shelf(x,y,w,{kind:'moving',dx,dy,period});
const blink=(x,y,w,period)=>shelf(x,y,w,{kind:'blink',period});
const link=(id,x,y,toX,toY,needs)=>point(id,'duct',x,y,'Portal de calibratge',{needs,to:{x:toX,y:toY}});
const trial=(n,title,tip,w,platforms,points,goals,extra={})=>gravity(
  'g'+n,title,tip,w,platforms,[...points,exit(w-80)],goals,{
    ...extra,gates:[...(extra.gates??[]),gate(w-160,'obert')]
  }
);

gravityMaps.push(
  trial(4,'El sostre trencat','Travessa el sostre, baixa a la passarel·la i activa el relé.',1090,
    [shelf(529,275,166)],
    [lock('pont',606,275,'Relé de la passarel·la','sostre'),sw('sostre',389,82,'Relé superior')],
    ['sostre','pont'],{gates:[barrier(245,254,45,176)]}),
  trial(5,'Ascensor de prova','Puja al relé per l’ascensor o baixa-hi invertint la gravetat.',1120,
    [lift(332,316,132,0,66,4.4),shelf(492,211,162)],
    [sw('alt',567,211,'Relé elevat'),check(714)],['alt'],
    {gates:[barrier(222,82,50,203)],items:[]}),
  trial(6,'Sota tensió','Les dues cares del tram vermell tenen corrent. Inverteix la gravetat a mig aire i recull els fragments.',1300,
    [shelf(619,262,95),shelf(729,278,155)],
    [check(897),sw('sortida-baixa',981,430,'Relé de retorn')],['lliure','aeri','sortida-baixa'],
    {hazards:[pulse(270,406,174,3.8),...liveRails(563,142),...rails(922,139,2.9)],
      items:[pickup('lliure',405,117),pickup('aeri',798,250)],
      gates:[barrier(190,229,48,201),barrier(520,82,42,164)]}),
  trial(7,'El portal partit','Obre el portal superior i troba el relé a l’altra banda.',1310,
    [shelf(798,306,124)],
    [sw('calibratge',324,82,'Calibrador del portal'),link('salt',514,82,773,137,'calibratge'),link('retorn',764,82,521,130),
      check(910),lock('receptor',865,306,'Receptor','calibratge')],
    ['calibratge','receptor'],{gates:[barrier(234,268,47,162),barrier(606,82,80,348)]}),
  trial(8,'Passarel·les intermitents','Les descàrregues salten del terra al sostre. Aprofita els replans intermitents i inverteix a mig aire.',1430,
    [blink(467,343,133,2.7),blink(595,255,140,3.8),shelf(732,176,145)],
    [sw('control',802,176,'Control de fase'),check(960),lock('inferior',1083,430,'Relé inferior','control')],
    ['control','inferior'],{hazards:[...rails(409,288,2.9),...rails(698,207,2.6,.25),...liveRails(1114,98)]}),
  trial(9,'Relés en cascada','Activa en ordre el relé superior, el del pont i el de terra.',1540,
    [lift(420,277,168,45,49,4.9),shelf(744,249,153),blink(977,208,122,3.1)],
    [sw('superior',303,82,'Primer relé'),lock('mig',825,249,'Segon relé','superior'),check(1024),
      lock('baix',1244,430,'Tercer relé','mig')],['superior','mig','baix'],
    {gates:[barrier(195,253,45,177),barrier(609,82,49,153)],hazards:[pulse(879,406,103,3.7),pulse(1115,82,104,4.1)]}),
  trial(10,'Sincronització de Neòpolis','Recull els tres fragments i activa el relé. Quan terra i sostre estiguin carregats, travessa pel mig.',1590,
    [shelf(347,299,157),lift(698,268,144,0,61,4.4),shelf(966,234,160),blink(1169,332,137,3.5)],
    [sw('calibratge',290,82,'Calibrador'),link('salt',514,82,746,137,'calibratge'),link('retorn',742,82,523,135),
      check(917),lock('receptor',1049,234,'Relé final','calibratge')],
    ['calibratge','receptor','f-a','f-b','f-c'],
    {gates:[barrier(188,240,41,190),barrier(580,82,69,348)],
      items:[pickup('f-a',421,269),pickup('f-b',900,111),pickup('f-c',1252,402)],
      hazards:[...rails(789,94,2.8),...rails(1122,85,2.35,.2),...liveRails(1309,105)]})
);

const hulkSwitch=(id,x,name,needs)=>point(id,'switch',x,FLOOR,name,{actor:'hulk',needs});
const heldPlate=(id,x,y,actor)=>point(id,'hold',x,y,'Placa de '+(actor==='hulk'?'Hulk':'la Patri'),{actor});
const typedPlate=(id,x,y,actor)=>({...plate(id,x,y),actor});
const raisedDuct=(id,x,y,to,needs)=>point(id,'duct',x,y,'Conducte del Hulk',{actor:'hulk',to:{x:to,y:FLOOR},needs});
const teamTrial=(n,title,tip,w,platforms,points,goals,extra={})=>stage(
  'f'+n,title,tip,w,platforms,points,goals,extra
);
coopMaps.push(
  teamTrial(4,'Mantén el pont','Deixa el Hulk sobre la placa. Activa la terminal amb la Patri i retrobeu-vos a la sortida.',1030,
    [shelf(408,344,180,{requires:'pressio',hideUntil:true})],
    [duct('tub',230,390),duct('retorn',390,230),heldPlate('pressio',335,430,'hulk'),
      terminal('obrir',530,344,'pressio'),exit(946)],['obrir'],{gates:[gate(301,'pressio'),gate(734,'obrir')]}),
  teamTrial(5,'La Patri dona pas','La Patri obre el conducte des de dalt. El Hulk acciona el relé a l’altre costat.',1140,
    [shelf(204,348,154),shelf(349,259,155)],
    [terminal('segell',425,259),duct('tub',491,713,'segell'),duct('retorn',713,491,'segell'),
      hulkSwitch('pas',776,'Obre el passatge','segell'),exit(1050)],['segell','pas'],
    {gates:[gate(607,'pas')]}),
  teamTrial(6,'Plaques a doble altura','Deixa el Hulk a la placa inferior. La sortida s’activa des de la placa elevada de la Patri.',1120,
    [shelf(419,345,151),shelf(555,258,177,{requires:'pas',hideUntil:true}),shelf(720,258,223)],
    [duct('tub',204,400),duct('retorn',400,204),hulkSwitch('pas',484,'Connecta el segon replà'),
      typedPlate('a',870,258,'patri'),typedPlate('b',805,430,'hulk'),exit(929,258)],['pas'],
    {gates:[gate(300,'pas')]}),
  teamTrial(7,'El conducte elevat','El Hulk ha de pujar amb l’ascensor abans de passar pel conducte. La Patri obre l’última porta.',1270,
    [lift(269,337,134,0,69,4.2),shelf(388,293,115),shelf(709,343,177)],
    [raisedDuct('tub',452,293,665,'enllac'),duct('retorn',665,230),terminal('enllac',184,430),
      hulkSwitch('pont',752,'Allibera el vestíbul','enllac'),terminal('fi',812,343,'pont'),exit(1182)],
    ['pont','fi'],{gates:[gate(538,'pont'),gate(1002,'fi')]}),
  teamTrial(8,'Relleu de pressió','Primer la Patri manté la placa. Després el Hulk manté la segona mentre la Patri puja a la terminal.',1300,
    [shelf(725,347,172,{requires:'segona',hideUntil:true}),shelf(879,263,176,{requires:'segona',hideUntil:true})],
    [heldPlate('primera',325,430,'patri'),duct('tub',238,523,'primera'),duct('retorn',523,238),
      hulkSwitch('pas',612,'Obre el vestíbul','primera'),heldPlate('segona',693,430,'hulk'),
      terminal('cel',956,263,'segona'),exit(1210)],['pas','cel'],{gates:[gate(425,'pas'),gate(1111,'cel')]}),
  teamTrial(9,'Túnels entrellaçats','El Hulk necessita dues rutes. La Patri ha de sintonitzar el segon conducte des del replà.',1470,
    [shelf(425,343,153),blink(554,257,129,4),shelf(670,237,154)],
    [duct('tub-a',210,399),duct('retorn-a',399,210),hulkSwitch('pas-a',465,'Relé de l’andana'),
      terminal('sintonia',735,237,'pas-a'),duct('tub-b',826,1121,'sintonia'),duct('retorn-b',1121,826),
      hulkSwitch('pas-b',1215,'Relé de sortida','sintonia'),exit(1388)],['pas-a','sintonia','pas-b'],
    {gates:[gate(305,'pas-a'),gate(959,'pas-b')]}),
  teamTrial(10,'Reactor de Neòpolis','Coordina plaques, conductes i una terminal elevada. Acabeu a les dues plaques de sortida.',1560,
    [shelf(698,345,178,{requires:'suport',hideUntil:true}),lift(841,322,118,0,51,4.5),shelf(940,253,170)],
    [heldPlate('primera',338,430,'patri'),duct('tub-a',249,510,'primera'),duct('retorn-a',510,249),
      hulkSwitch('pas-a',596,'Obre el reactor','primera'),heldPlate('suport',675,430,'hulk'),
      terminal('terminal-final',1023,253,'suport'),duct('tub-b',1089,1310,'terminal-final'),duct('retorn-b',1310,1089),
      hulkSwitch('reunio',1341,'Obre l’accés final','terminal-final'),
      typedPlate('a',1412,430,'patri'),typedPlate('b',1510,430,'hulk'),exit(1460)],['pas-a','terminal-final','reunio'],
    {gates:[gate(425,'pas-a'),gate(1215,'reunio')],core:true})
);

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
