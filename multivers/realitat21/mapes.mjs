export const FLOOR=430;
const floor=(x,w,kind='solid')=>({x,y:FLOOR,w,h:130,kind});
const ledge=(x,y,w,kind='one',extra={})=>({x,y,w,h:24,kind,...extra});
const foe=(id,x,y,type,range=65)=>({id,x,y,type,range});
const item=(id,x,y,required=false,follow=false)=>({id,x,y,required,follow});
const point=(id,x,y,kind,options={})=>({id,x,y,kind,...options});
const check=(id,x)=>point(id,x,FLOOR,'check');
const npc=(id,x,name,actor,line)=>point(id,x,FLOOR,'npc',{name,actor,line});
const mechanic=(id,x,y,name,options)=>point(id,x,y,'switch',{name,...options});

export const maps=[
{
 id:'bosc',title:'El bosc dels portals',width:4250,theme:0,npc:'esquirol',goals:['b1','b2','b3'],
 goal:'Recupera les tres peces del detector de l’esquirol.',
 done:'El detector torna a funcionar. El rastre del Hulk es dirigeix al poble.',
 platforms:[floor(0,760),floor(875,685),floor(1675,735),floor(2530,720),floor(3380,870),
  ledge(185,350,120),ledge(575,330,145),ledge(1000,318,165),ledge(1310,257,148),ledge(1840,347,148),
  ledge(2125,265,185,'moving',{dy:46,period:3.4}),ledge(2660,350,185),ledge(2910,277,145),ledge(3600,330,160),ledge(3750,248,175)],
 enemies:[foe('ba',1000,FLOOR,'rabbit'),foe('bb',1420,257,'rabbit',33),foe('bc',1960,285,'owl',125),foe('bd',2750,FLOOR,'rabbit'),foe('be',3670,FLOOR,'rabbit')],
 items:[item('b1',1090,285,true),item('b2',2230,238,true,true),item('b3',3680,295,true),item('b-extra1',1365,220),item('b-extra2',2960,242),item('b-extra3',3870,210)],
 points:[npc('esquirol',340,'Biel, esquirol explorador','squirrel','He vist passar un gos petit, més valent que tot el meu equip. Recupera les tres peces del detector i podré seguir el seu rastre.'),
  check('bc1',950),check('bc2',2580),point('sortida',4140,FLOOR,'exit',{name:'Travessa el portal'})]
},
{
 id:'poble',title:'El poble dels animals',width:4650,theme:1,npc:'castor',goals:['p1','p2','p3'],
 goal:'Restaura la placa, el mecanisme de la teulada i l’ascensor.',
 done:'El Hulk ens va defensar. Els servidors se’l van endur. Agafa la clau de les mines!',
 platforms:[floor(0,1120),floor(1230,1000),floor(2360,700),floor(3190,1460),
  ledge(525,350,190),ledge(820,296,210),ledge(1330,340,185),ledge(1530,260,190),ledge(1730,182,175),ledge(1905,245,170),
  ledge(2530,332,200),ledge(2790,255,170),ledge(3050,330,140,'moving',{dy:75,period:4,requires:'p2'}),
  ledge(3350,345,200),ledge(3540,268,203,'moving',{dy:70,period:4}),ledge(3890,306,210),ledge(4220,264,195)],
 crates:[{id:'p-caixa',x:745,y:FLOOR}],
 gates:[{x:1128,y:290,w:34,h:150,requires:'p1'},{x:2080,y:285,w:34,h:145,requires:'p2'},{x:4165,y:280,w:34,h:150,requires:'p3'}],
 enemies:[foe('pa',1370,FLOOR,'rabbit'),foe('pb',2110,FLOOR,'boar',38),foe('pc',2660,332,'rabbit',45),foe('pd',3710,FLOOR,'boar'),foe('pe',4380,264,'owl')],
 items:[item('p-extra1',930,257),item('p-extra2',1810,146),item('p-extra3',4000,263)],
 points:[npc('castor',320,'Bruna, castora mecànica','beaver','Mou la caixa sobre la placa. Després, busca un comandament a les teulades i un al carrer dels ascensors. El Hulk es va plantar davant dels guàrdies per protegir-nos.'),
  mechanic('p1',970,FLOOR,'Placa de la caixa',{weight:'p-caixa'}),mechanic('p2',1820,182,'Interruptor de la teulada'),
  mechanic('p3',3760,FLOOR,'Comandament de l’ascensor'),check('pc1',1265),check('pc2',3250),point('sortida',4540,FLOOR,'exit',{name:'Bruna · Clau de les mines'})]
},
{
 id:'mines',title:'Les mines quàntiques',width:4910,theme:2,npc:'talp',goals:['m1','m2','m3','cristall'],
 goal:'Activa el rail, el contrapes i el comandament de l’ascensor principal.',
 done:'L’ascensor torna a funcionar. El cristall del Jan segueix brillant.',
 platforms:[floor(0,885),floor(1020,760),floor(1915,860),floor(2980,850),floor(3950,960),
  ledge(615,346,175,'moving',{dx:105,dy:38,period:4.7}),ledge(925,335,126,'blink',{period:3.8}),
  ledge(1160,340,188),ledge(1370,260,177,'moving',{dy:47,period:3.4}),ledge(1570,260,170),
  ledge(1790,349,155,'moving',{dx:52,period:4.8,requires:'m1'}),ledge(2250,340,180,'ice'),ledge(2580,280,160,'blink',{period:4.2}),
  ledge(2810,329,145,'moving',{dx:60,period:3.9,requires:'m2'}),ledge(3220,350,160),ledge(3450,270,163),
  ledge(3650,204,154),ledge(3945,340,150),ledge(4160,320,158,'moving',{dy:104,period:4.4,requires:'m3'}),ledge(4430,184,470)],
 crates:[{id:'m-caixa',x:2170,y:FLOOR}],
 gates:[{x:1760,y:276,w:34,h:154,requires:'m1'},{x:2745,y:275,w:34,h:155,requires:'m2'}],
 hazards:[{x:1110,y:414,w:130,h:16,period:3.6},{x:3450,y:413,w:145,h:17,period:3.1}],
 enemies:[foe('ma',1050,FLOOR,'rabbit',29),foe('mb',1510,FLOOR,'boar'),foe('mc',2420,302,'owl',100),foe('md',3360,FLOOR,'rabbit',60)],
 items:[item('m-extra1',1450,220,false,true),item('m-extra2',2650,243),item('m-extra3',4500,145)],
 points:[npc('talp',294,'Roc, talp miner','mole','Pots obrir el rail a dalt, empènyer una caixa cap a la placa i activar l’ascensor més endavant. Els cristalls tenen els seus propis ritmes.'),
  mechanic('m1',1630,260,'Senyal del rail'),mechanic('m2',2530,FLOOR,'Placa del contrapes',{weight:'m-caixa'}),
  mechanic('m3',3710,204,'Control de l’ascensor'),point('cristall',3200,FLOOR,'crystal',{name:'Cristall apagat'}),
  point('portal-mina',2050,FLOOR,'teleport',{name:'Portal curt',to:{x:2220,y:FLOOR}}),
  check('mc1',1045),check('mc2',3050),check('mc3',4030),point('sortida',4750,184,'exit',{name:'Travessa el portal'})]
},
{
 id:'corromput',title:'El bosc corromput',width:4790,theme:3,npc:'cervol',goals:['c1','c2','c3'],
 goal:'Allibera els tres animals i recupera els fragments que custodien.',
 done:'Els fragments assenyalen la fortalesa. El senyal del Hulk és molt a prop.',
 platforms:[floor(0,825),floor(970,775),floor(1885,800),floor(2835,780),floor(3755,1035),
  ledge(690,327,165,'fall'),ledge(1105,337,185),ledge(1460,265,150,'fall'),ledge(2030,325,174),
  ledge(2320,250,169),ledge(2680,332,128,'blink',{period:3.7}),ledge(2940,340,150,'fall'),
  ledge(3310,280,167),ledge(3650,341,145,'moving',{dx:52,period:4.2}),ledge(4000,333,200),ledge(4290,252,159,'fall')],
 enemies:[foe('ca',1100,FLOOR,'boar'),foe('cb',1450,284,'owl'),foe('cc',2075,FLOOR,'boar',82),foe('cd',2550,292,'owl'),
  foe('ce',3190,FLOOR,'boar',81),foe('cf',3930,FLOOR,'boar'),foe('cg',4260,285,'owl')],
 items:[item('c-extra1',1510,229),item('c-extra2',2400,215),item('c-extra3',4370,219)],
 hazards:[{x:1300,y:414,w:100,h:16,period:3.4},{x:2500,y:413,w:124,h:17,period:3.6},{x:3400,y:413,w:148,h:17,period:3}],
 points:[npc('cervol',280,'Aina, cérvola del bosc','deer','Els animals són dins de presons de llum. Allibera’ls després de dissipar la corrupció del guàrdia. Mira allà: una rajola de la torre de xocolata ha caigut dins del bosc!'),
  point('c1',1245,FLOOR,'rescue',{name:'Esquirol atrapat',actor:'squirrel',enemy:'ca'}),
  point('c2',2240,FLOOR,'rescue',{name:'Talp atrapat',actor:'mole',enemy:'cc'}),
  point('c3',3320,FLOOR,'rescue',{name:'Castora atrapada',actor:'beaver',enemy:'ce'}),
  point('portal-bosc',2910,FLOOR,'teleport',{name:'Esquerda de pas',to:{x:3025,y:FLOOR}}),
  check('cc1',1005),check('cc2',1940),check('cc3',2870),check('cc4',3820),point('sortida',4680,FLOOR,'exit',{name:'Travessa el portal'})]
},
{
 id:'fortalesa',title:'La fortalesa del Devorador',width:5400,theme:4,npc:null,goals:['f1','f2','f3','seq'],
 goal:'Activa els tres segells i ordena’ls al terminal. Busca la gàbia del Hulk.',
 done:'Els segells han obert la sala principal.',
 platforms:[floor(0,925),floor(1055,1110),floor(2300,1115),floor(3555,1845),
  ledge(510,346,185),ledge(745,260,166),ledge(1180,346,195),ledge(1540,275,181,'fall'),ledge(1860,318,170),
  ledge(2180,345,145,'moving',{dx:55,period:4.4}),ledge(2440,344,185),ledge(2660,262,182),ledge(2880,192,185),
  ledge(3110,285,175,'blink',{period:3.7}),ledge(3480,340,170),ledge(4140,342,160,'arena',{dx:65,dy:30,period:3.3}),
  ledge(4500,300,155,'arena',{dx:52,dy:48,period:3.9}),ledge(4815,342,165,'arena',{dx:42,dy:28,period:3.2})],
 enemies:[foe('fa',665,FLOOR,'boar'),foe('fb',1250,FLOOR,'boar'),foe('fc',1830,263,'owl'),
  foe('fd',2410,FLOOR,'boar',70),foe('fe',2960,192,'rabbit',48),foe('ff',3300,FLOOR,'boar',57)],
 hazards:[{x:1380,y:414,w:124,h:16,period:3.6},{x:2680,y:413,w:132,h:17,period:3.4}],
 items:[item('f-extra1',821,221),item('f-extra2',1600,240),item('f-extra3',3180,246)],
 gates:[{x:3460,y:230,w:35,h:210,requires:'seq'}],
 points:[mechanic('f1',795,260,'Segell d’arrel'),mechanic('f2',1950,318,'Segell de lluna'),mechanic('f3',2950,192,'Segell de roca'),
  point('seq',3300,FLOOR,'puzzle',{name:'Terminal dels segells'}),check('fc1',1110),check('fc2',2335),
  check('arena',3970),point('guarda',4050,FLOOR,'guardian',{name:'Entra a la sala del Guardià'}),
  point('escut-a',4240,FLOOR,'shield',{name:'Àncora esquerra'}),point('escut-b',4940,FLOOR,'shield',{name:'Àncora dreta'}),
  point('hulk',5170,FLOOR,'cage',{name:'Allibera el Hulk'})]
}];
