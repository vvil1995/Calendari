export const portals=[
 [1,'Pluja de Lacasitos','Arriba a 150 punts. Esquiva els bolquers i els taronges.'],
 [2,'Memory','Guanya el Devorador. Hi ha vuit parelles. Si encertes, tornes a jugar. En cas d’empat, repetiu.'],
 [4,'Paraula a paraula','Endevina una paraula de cinc lletres en sis intents.'],
 [6,'La batalla de xocolata','Col·loca la teva flota i enfonsa dues peces rivals abans que el Devorador. Totes compten, també la de dues caselles.'],
 [15,'Flower Bubble','Apunta, deixa anar i buida el jardí violeta.'],
 [17,'Inspector Hulk','Situa tothom, un per fila i columna, i acusa el culpable.'],
 [18,'El penjat','Descobreix la paraula abans d’esgotar els intents.'],
 [12,'Royal Casino Nadalenc','Guanya una mà de blackjack contra el Devorador. Acosta’t a 21 sense passar-te.'],
 [11,'El Grinch','Recupera els ornaments del laberint. Evita el Grinch.'],
 [13,'Patri sota zero','Llisca fins als dos cristalls i arriba a la sortida.'],
 [19,'La torre de xocolata','Apila 100 rajoles sense perdre tota l’amplada.'],
 [21,'El món del Hulk','Recull les tres peces del bosc i activa la sortida.'],
 [22,'Neòpolis 3026','Connecta les parelles sense creuar línies. Omple tot el tauler.'],
 [23,'Voltombra','Condueix fins al portal dels 12 quilòmetres. Esquiva els cotxes.']
];
export const garden={id:1,name:'La corona violeta',scene:2,seed:24024,shots:18,
 rows:['0011223300','011.22.33','00..11..33','0.......3']};
export const ice={id:1,name:'L’estel partit',note:'Recull els dos cristalls i llisca fins a la porta.',width:12,height:12,start:132,exit:11,scene:1,mechanics:['ice'],
 items:[{at:4},{at:139}],tiles:['.....#......','..#......#..','.......#....','....#.......','.#.......#..','......#.....','...#......#.','........#...','..#.........','......#.....','.#.......#..','........#...']};
export const mystery={id:1,title:'El crim de la mitjanit',story:'Algú ha deixat el Víctor fora de joc just quan anava a tancar el portal. El Hulk ha trobat una pista sota el sofà.',scene:'Casa familiar',background:0,w:4,h:4,names:['Sala','Cuina','Menjador'],
 rooms:[0,0,0,1,0,0,1,1,2,2,1,1,2,2,2,1],
 objects:[{at:0,sprite:0,name:'Sofà'},{at:7,sprite:7,name:'Nevera'},{at:12,sprite:3,name:'Butaca'}],
 people:[{name:'Víctor',sprite:-1},{name:'Laura',sprite:4},{name:'Ferran',sprite:9},{name:'Clara',sprite:8}],
 clues:[{k:'object',a:0,v:0},{k:'room',a:1,v:2},{k:'object',a:2,v:1},{k:'above',a:3,b:1},{k:'col',a:3,v:0}]};
export const paths=[[0,1,6,5,10,15],[20,21,16,11,12,7,2,3],[4,9,8,13,14,19],[24,23,22,17,18]];
export const network={size:5,endpoints:paths.map(p=>[p[0],p.at(-1)])};
export const route=[[410,540],[690,435],[945,570],[1200,410],[1460,535],[1740,340],[1970,438],[2210,310],[2420,405],[2670,300],[2910,465],[3140,405],[3400,575]];
export const finishLine=12000;
for(let i=0,d=3650;d<finishLine-150;i++,d+=[260,230,245,275,225][i%5]){
 const middle=450+90*Math.sin(d/530)+25*Math.sin(d/173);
 route.push([d,Math.round(middle+[58,-49,17,-68,43,0,-40,70,-24][i%9])]);
}
export function forest(base){
 const ground=(x,w)=>({x,w,y:430,h:130,kind:'solid'});
 const perch=(x,y,w)=>({x,y,w,h:24,kind:'one'});
 return {...base,width:2650,npc:null,title:'La clariana trencada',goal:'Recull les tres peces i travessa el portal.',done:'El portal torna a vibrar!',
 platforms:[ground(0,600),ground(710,600),ground(1450,490),ground(2070,580),perch(315,335,175),perch(760,350,180),perch(1030,270,180),perch(1530,340,185),{...perch(1770,260,155),kind:'moving',dy:35,period:3},perch(2130,335,175)],
 items:[[390,300],[1110,235],[2210,295]].map(([x,y],i)=>({x,y,id:'b'+(i+1),required:true})),
 enemies:base.enemies.slice(0,3).map((e,i)=>({...e,x:[820,1640,1730][i],y:[430,430,200][i]})),
 points:[{kind:'check',id:'mig',x:1500,y:430},{kind:'exit',id:'sortida',name:'Travessa el portal',x:2550,y:430}]};
}
