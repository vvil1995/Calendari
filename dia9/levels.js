export const titles = ['El poble de Nadal', 'El bosc encantat', 'La fàbrica de regals'];
export const FLOOR = 386;
const WATERLINE = FLOOR + 18;

const layouts = [
  {
    width:2440, finish:2290,
    // La plaça, el canal estret, els terrats i l'últim canal amb dues pedres.
    banks:[[0,460],[574,300],[1000,347],[1479,350],[2105,335]],
    water:[[460,574],[874,1000],[1347,1479],[1829,2105]],
    ledges:[[156,99,66],[659,74,60],[754,88,111],[1016,94,58],[1126,82,110],
      [1233,87,68],[1607,74,55],[1888,42,37],[1988,48,57]],
    foes:[['green',315,273,377],['snow',681,645,763],['green',1170,1144,1192,110],
      ['parcel',1680,1647,1790],['snow',2205,2154,2242]],
    hazards:[['diaper',790],['laundry',1267],['diaper',1740]],
    gifts:[[201,114],[1537,116]],
    pickups:[['heart',795,137],['star',1160,134],['coffee',1548,23]],
    trails:[[403,6,24,44],[824,6,27,42],[1310,6,28,44],[1854,10,26,68]],
    checkpoints:[625,1540],
    signs:[[160,'Salta sobre els rivals'],[397,'Atenció: aigua!'],[1765,'Dues pedres al canal']]
  },
  {
    width:2780, finish:2620,
    // El llac glaçat, la ruta alta pels avets i la cascada.
    banks:[[0,250],[250,205,'ice'],[605,157,'ice'],[901,312],[1454,281],[2013,327],[2490,290]],
    water:[[455,605],[762,901],[1213,1454],[1735,2013],[2340,2490]],
    ledges:[[662,107,82],[790,50,51],[948,74,77],[1035,71,134],[1131,67,81],
      [1272,51,59],[1368,53,85],[1517,96,55],[1804,43,44,'ice'],[1906,38,78],
      [2131,83,60],[2241,70,115],[2407,37,48]],
    foes:[['snow',359,311,416],['green',705,683,747,82],['parcel',1122,1067,1171],
      ['snow',1593,1549,1657],['green',2183,2149,2220],['parcel',2535,2508,2577]],
    hazards:[['diaper',1131],['laundry',1690],['diaper',2276]],
    gifts:[[966,118],[1489,115]],
    pickups:[['star',1070,158],['heart',1393,109],['heart',2272,141]],
    trails:[[421,7,30,44],[748,7,27,55],[1224,8,27,82],[1758,9,27,67],[2352,6,25,66]],
    checkpoints:[950,2075],
    signs:[[217,'El gel rellisca'],[1156,'Puja pels avets'],[1675,'Pedres estretes']]
  },
  {
    width:3070, finish:2860,
    // Cintes, passarel·les sobre els dipòsits i dues grues amb ritmes diferents.
    banks:[[0,174],[174,190,'belt',38],[364,116],[719,161,'belt',-45],
      [880,220],[1375,201],[1826,208,'belt',40],[2034,191],
      [2529,154,'belt',-34],[2683,387]],
    water:[[480,719],[1100,1375],[1576,1826],[2225,2529]],
    ledges:[[247,81,66],[654,51,31],[926,105,73],[1164,43,55],[1264,54,94],
      [1426,112,62],[1775,44,42],[1941,79,71],[2053,88,128],[2160,51,78],
      [2291,45,65],[2451,48,39]],
    lifts:[[536,83,46,24,18,0],[1621,90,62,27,35,1.3],[2364,61,83,22,32,2.1]],
    foes:[['parcel',300,228,332],['snow',818,763,852],['green',1004,954,1010,73],
      ['parcel',1455,1413,1530],['snow',1970,1941,2001,71],['green',2104,2062,2172],
      ['parcel',2611,2561,2650]],
    hazards:[['laundry',408],['diaper',1063],['laundry',2154]],
    gifts:[[273,121],[1472,121]],
    pickups:[['heart',1288,119],['star',2094,155],['heart',2471,65]],
    trails:[[466,9,27,77],[1122,9,27,82],[1581,8,27,76],[2240,10,25,89]],
    checkpoints:[939,2070],
    signs:[[390,'Espera la grua'],[1041,'Entre dipòsits'],[2163,'L’última grua'],[2750,'El Jan t’espera']]
  }
];

const remarks = [
  'Primer canal superat! Un cafè, Supermami?',
  'Tranquil·la, jo m’encarrego dels bolquers!',
  'Va, que el Jan t’està esperant!'
];

export function createLevel(id) {
  const map = layouts[id];
  const surface = (x, w, rise, kind = 'normal', h = 24) => ({
    x, base:x, y:FLOOR-rise, baseY:FLOOR-rise, w, h, kind
  });
  const platforms = [
    ...map.banks.map(([x,w,kind,belt]) => ({...surface(x,w,0,kind),belt})),
    ...map.ledges.map(([x,w,rise,kind]) => surface(x,w,rise,kind,19)),
    ...(map.lifts ?? []).map(([x,w,rise,travel,vertical,phase]) => ({
      ...surface(x,w,rise,'moving',19),travel,vertical,phase
    }))
  ];
  const pickups = map.pickups.map(([kind,x,rise]) => ({kind,x,y:FLOOR-rise}));
  for (const [x,count,spacing,rise] of map.trails) {
    for(let i=0;i<count;i++) pickups.push({
      kind:'coin',x:x+i*spacing,y:FLOOR-rise-Math.sin(i/(count-1)*Math.PI)*23
    });
  }
  return {
    id, width:map.width, finish:map.finish, title:titles[id], platforms, pickups,
    water:map.water.map(([x,end]) => ({x,w:end-x,y:WATERLINE})),
    enemies:map.foes.map(([kind,x,min,max,rise=0]) => ({kind,x,min,max,y:FLOOR-rise,dir:-1})),
    hazards:map.hazards.map(([kind,x]) => ({kind,x,y:FLOOR-8})),
    gifts:map.gifts.map(([x,rise]) => ({x,y:FLOOR-rise})),
    checkpoints:map.checkpoints.map((x,i) => ({x,text:remarks[(id+i)%remarks.length]})),
    signs:map.signs.map(([x,text]) => ({x,text}))
  };
}
