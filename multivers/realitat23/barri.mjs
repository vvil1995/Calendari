const door=(x,y,label,next,requires)=>({x,y,label,next,requires,prop:'sortida'});
const clue=(x,y,label,key,text,requires)=>({x,y,label,key,text,requires,prop:'nota'});
const npc=(x,y,label,sprite,key,lines,requires,missing,scene)=>({x,y,label,sprite,key,lines,requires,missing,scene});
const fragment=(x,y,key)=>({x,y,key,label:'Fragment quàntic',fragment:true});
export const city=[
  {name:'Carrer de la Rasa',bg:'rasa',spawn:[104,386],walls:[[30,78,839,79],[178,214,124,62],[541,203,104,57]],
    props:[['cotxe',178,214,124,62],['contenidor',541,203,104,57]],
    hint:'Inspecciona la nota que ha deixat la furgoneta.',
    points:[
      npc(355,322,'Quim, el veí','quim',null,[
        ['Quim','El carrer té dues coses bones: el cafè i que tothom se’n va aviat. La furgoneta d’anit va fer exactament el contrari.'],
        ['Patri','Has vist qui hi anava?'],
        ['Quim','Només vaig veure que els que conduïen van perdre un paper a la vorera. Busca’l al costat dels contenidors.']
      ]),
      clue(649,280,'Nota de càrrega','carrega','Tres lliuraments. El darrer porta un símbol de peix blau i la paraula «arxiu».'),
      fragment(332,181,'fanals'),door(820,369,'Plaça dels Safareigs',1,'carrega')
    ]},
  {name:'Plaça dels Safareigs',bg:'safareigs',spawn:[104,369],walls:[[28,78,836,91],[406,202,99,53]],
    props:[['contenidor',406,202,99,53]],
    hint:'Ensenya la nota a la comerciant i contrasta el segell amb el mecànic.',
    points:[
      door(76,369,'Carrer de la Rasa',0),
      npc(292,264,'Remei, la botiguera','civil', 'peix',[
        ['Remei','Aquest peix és el segell del Vell Moll. Abans era un magatzem, ara és un bar. El Víctor? El vaig veure pel reflex de l’aparador.'],
        ['Patri','Estava bé?'],
        ['Remei','Caminava sol, però algú el seguia. Aquest matí el Bruc ha trobat un tiquet enganxat a la furgoneta. Si li ensenyes això, el reconeixerà.']
      ],'carrega'),
      npc(624,350,'Bruc, el mecànic','bruc','comanda',[
        ['Bruc','El peix blau. Amb raó em van demanar que arreglés la furgoneta sense mirar el maleter. Aquí tens el tiquet.'],
        ['Tonio','Hi diu «comanda 17, sense olives». Potser és un codi. O una comanda terrible.'],
        ['Bruc','La Sira és l’única que encara anota comandes al darrere dels tiquets. L’hi pots tornar?']
      ],'peix','Pregunta abans a la Remei. Ella té més memòria que jo i menys peces de recanvi.'),
      npc(533,192,'Agent Mar','policia',null,[['Mar','Si preguntes per les garlandes del carrer, aquest any tenen permís per parpellejar. La resta del barri en tenim el dret per cansament.']]),
      door(824,369,'Carreró del Filferro',2,'comanda')
    ]},
  {name:'Carreró del Filferro',bg:'filferro',spawn:[108,367],walls:[[31,80,838,79],[285,198,168,67],[582,307,102,57]],
    props:[['contenidor',285,198,168,67],['cotxe',582,307,102,57]],
    hint:'Recupera el resguard i contrasta la comanda amb el vigilant del carreró.',
    points:[
      door(80,367,'Plaça dels Safareigs',1),
      clue(323,287,'Resguard d’arxiu','resguard','El número del resguard coincideix amb la comanda 17. Porta la signatura de la Sira.','comanda'),
      npc(711,279,'Dídac, el porter','didac','confiança',[
        ['Dídac','El local està tancat.'],
        ['Patri','Vinc a tornar un resguard signat per la Sira. Comanda 17, sense olives.'],
        ['Dídac','Ah, la seva comanda habitual. Entra i parla-hi baixet. A la taula del fons hi ha gent que voldrà saber qui t’ha enviat.']
      ],'resguard','Sense cita amb la Sira no passo ningú. I el gos tampoc és a la llista.'),
      fragment(533,197,'tallers'),door(825,370,'El Vell Moll',3,'confiança')
    ]},
  {name:'El Vell Moll',bg:'moll',spawn:[104,365],walls:[[35,84,830,85],[278,202,122,55],[587,219,136,68]],
    props:[['taula',278,202,122,55],['taula',587,219,136,68]],
    hint:'Ensenya el resguard a la Sira.',
    points:[
      door(79,365,'Carreró del Filferro',2),
      npc(459,288,'Sira, la informadora','informant','sira',[], 'confiança',null,'conflicte'),
      npc(757,352,'Client de la barra','civil',null,[['Client','Aquí el cafè és tan fort que l’última cullereta va demanar la baixa.']]),
      fragment(776,197,'rambla')
    ]}
];

const tileW=48,tileH=45,left=90,top=69;
function square([x,y]){return [left+x*tileW+tileW/2,top+y*tileH+tileH/2];}
const layouts=[
  {
    name:'El vestíbul',tiles:[
      '###############',
      '#.....#.......#',
      '#.###.#.#####.#',
      '#.#.........#.#',
      '#.#.###.###.#.#',
      '#.....#.......#',
      '#.....#.......#',
      '###############'
    ],spawn:[1,6],exit:[13,1],loot:[[3,3]],patrols:[[[5,3],[11,3],6],[[8,5],[12,5],5]]
  },
  {
    name:'Arxiu i passadissos',tiles:[
      '###############',
      '#......#......#',
      '#.####...####.#',
      '#.#....#....#.#',
      '#.#.###.##..#.#',
      '#...#.........#',
      '#.....#.......#',
      '###############'
    ],spawn:[1,6],exit:[13,1],loot:[[4,1],[9,5]],patrols:[[[1,1],[6,1],6.1],[[5,5],[9,5],4.7],[[8,6],[12,6],5.3]]
  },
  {
    name:'La zona restringida',tiles:[
      '###############',
      '#...#.....#...#',
      '#.#.#.##..#.###',
      '#.#...#.......#',
      '#.###.#.##....#',
      '#.....#...D...#',
      '#.....#####...#',
      '###############'
    ],spawn:[1,6],exit:[13,6],loot:[[8,2],[11,3]],patrols:[[[4,5],[5,5],4.7],[[5,1],[9,1],5.2],[[12,3],[12,6],5.6]],
    tube:{from:[3,1],to:[8,5],switch:[9,5]},
    // El portal de manteniment obre un accés a l’arxiu des del vestíbul.
    link:{from:[5,5],to:[11,5]}
  }
];
function marker(cell,data){const [x,y]=square(cell);return {x,y,...data};}
function maze(data){
  const walls=[],gates=[];
  data.tiles.forEach((row,y)=>[...row].forEach((tile,x)=>{
    const box=[left+x*tileW,top+y*tileH,tileW,tileH];
    if(tile==='#')walls.push(box);
    if(tile==='D')gates.push({key:'pestell',box});
  }));
  const items=data.loot.map((p,i)=>marker(p,{key:'missio-'+i,label:i?'Segell d’arxiu':'Fitxa de trasllat',loot:true}));
  const points=[...items,marker(data.exit,{label:'Sortida',next:'next',prop:'sortida'})];
  const goals=items.map(p=>p.key);
  if(data.tube){
    const tunnel=(from,to)=>marker(from,{label:'Conducte del Hulk',actor:'hulk',to:square(to)});
    points.push(tunnel(data.tube.from,data.tube.to),tunnel(data.tube.to,data.tube.from),
      marker(data.tube.switch,{key:'pestell',actor:'hulk',label:'Pestell de servei'}));
    for(const [from,to] of [[data.link.from,data.link.to],[data.link.to,data.link.from]]){
      points.push(marker(from,{label:'Porta de servei',requires:'pestell',to:square(to)}));
    }
    goals.push('pestell');
  }
  return {...data,bg:'planta',maze:true,spawn:square(data.spawn),companion:square([2,6]),
    bounds:[left,left+tileW*15,top,top+tileH*8],walls,gates,points,goals,
    guards:data.patrols.map(([a,b,period])=>[square(a),square(b),period])};
}
export const stealth=layouts.map(maze);
