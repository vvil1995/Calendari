export const OPENING='2026-12-20T00:00:00+01:00';

export const scenes = {
  error:{image:'maquina',lines:[
    ['Alerta','ERROR CRÍTIC\nMÀQUINA DE REGALS FORA DE SERVEI\nORIGEN DE L’ERROR: DESCONEGUT'],
    ['Diagnòstic','Intentant establir connexió…\nCONNEXIÓ FALLIDA']
  ],next:'tonio'},
  tonio:{image:'tonio',lines:[
    ['Tonio','Patri! Patri! Sort que ets aquí!','preocupat'],
    ['Tonio','Tenim un petit problema amb el calendari. Bé… petit, petit… potser no tant.','preocupat'],
    ['Patri','Què ha passat? I tu qui ets?'],
    ['Tonio','Soc el follet Tonio, l’enginyer responsable de la Màquina de Regals.','explicant'],
    ['Tonio','Normalment treballo entre bastidors, però avui necessito ajuda.','preocupat']
  ],next:'casa'},
  casa:{image:'familia',lines:[
    ['Víctor','Jo no he tocat res, eh!'],
    ['Tonio','Això és exactament el que diu tothom abans que jo hagi d’arreglar alguna cosa.','alegre'],
    ['Patri','I què li passa?'],
    ['Tonio','No ho sé. Des d’aquest matí, l’energia arriba de manera irregular.','pensatiu'],
    ['Tonio','Hem d’investigar abans que l’avaria vagi a més.','decidit']
  ],next:'explora'},
  abansCircuit:{image:'investiga',lines:[['Tonio','Començarem pel més fàcil. Hem de restablir el circuit d’energia.','explicant'],['Patri','Jo connecto les peces. Tu avisa’m si alguna torna a fer fum.']],next:'circuit'},
  diagnostic:{image:'diagnostic',lines:[
    ['Tonio','Perfecte! Ja tenim energia.','alegre'],['Tonio','O no… Això no té cap sentit.','pensatiu'],
    ['Diagnòstic','FONT D’ENERGIA: DETECTADA\nFLUX INTERDIMENSIONAL: INESTABLE\nPORTALS NO AUTORITZATS: DETECTATS'],
    ['Patri','Interdimensional?']
  ],next:'mapa'},
  mapa:{image:'mapa',lines:[
    ['Tonio','D’acord. Suposo que ha arribat el moment d’explicar-t’ho.','explicant'],
    ['Tonio','Durant aquests dies has estat viatjant entre diferents realitats.','explicant'],
    ['Patri','Però si només estava jugant!'],
    ['Tonio','Això és el que semblava. Cada joc és un món diferent, amb altres versions de vosaltres.','explicant'],
    ['Tonio','La Supermami, l’Inspector Hulk, el casino, els mons de gel, la torre de xocolata… Tots existeixen alhora.','explicant'],
    ['Tonio','La màquina aprofita petites quantitats d’energia dels portals i les transforma en regals.','explicant'],
    ['Tonio','Però els portals només s’haurien d’obrir quan els toca.','preocupat'],
    ['Patri','I ara què està passant?'],
    ['Tonio','Algú, o alguna cosa, els està obrint tots alhora. Retornem aquests objectes abans que aparegui res més.','decidit']
  ],next:'objectes'},
  presencia:{image:'silueta',lines:[
    ['Tonio','Molt bé. Els objectes han tornat al seu món, però l’origen de l’anomalia continua actiu.','pensatiu'],
    ['Tonio','No pot ser…','espantat'],['Patri','En saps alguna cosa?'],
    ['Tonio','Fa temps vaig llegir històries sobre una entitat capaç d’obrir portals entre realitats.','pensatiu'],
    ['Tonio','Una criatura que no respectava les fronteres entre mons. El Devorador de Portals.','preocupat'],
    ['Patri','I què vol?'],
    ['Tonio','Encara no ho sé. Estabilitzem el nucli abans que sigui massa tard.','decidit']
  ],next:'nucli'},
  calma:{image:'nucli',lines:[['Tonio','Ho tenim!','alegre'],['Víctor','Veus? Si ja sabia jo que no seria res.'],['Narració','Per un instant només se sent el motor, amb un brunzit suau.']],next:'crisi'},
  crisi:{image:'jan-plora',lines:[
    ['Narració','El Jan comença a plorar. El Hulk borda cap a un racó del menjador i les llums s’apaguen.'],
    ['Alerta','ANOMALIA DETECTADA\nPORTAL NO AUTORITZAT\nNIVELL D’ENERGIA CRÍTIC'],
    ['Tonio','Patri! Allunya’t de la màquina!','espantat']
  ],next:'portal'},
  portal:{image:'absorcio',lines:[
    ['Narració','S’obre un portal violeta. La Patri agafa el Jan i el manté ben protegit.'],
    ['Narració','El vent alça els papers. Enmig d’un flaix, el portal absorbeix el Víctor i el Hulk.']
  ],next:'silenci'},
  silenci:{image:'silenci',lines:[
    ['Narració','El portal es tanca. Silenci.'],
    ['Patri','Víctor?! Hulk?!'],
    ['Tonio','Tranquil·la, Patri. Els trobarem. Deixa’m buscar-los amb el detector.','decidit'],
    ['Tonio','He detectat el rastre del Hulk. Està atrapat en una altra realitat.','pensatiu']
  ],next:'rastre'},
  rastre:{image:'mapa',lines:[
    ['Diagnòstic','REALITAT 21\nSENYAL DETECTAT: HULK\nESTAT DEL PORTAL: TANCAT'],
    ['Patri','Doncs obre’l! Hem d’anar a buscar-lo!'],
    ['Tonio','Ara mateix el portal no té prou energia. Hem d’esperar que arribi el dia 21.','preocupat']
  ],next:'tancat'},
  tancat:{image:'tancat',lines:[
    ['Patri','I el Víctor?'],
    ['Tonio','Encara no l’he pogut localitzar. Però seguirem buscant.','decidit'],
    ['Tonio','Ara mateix el més important és que tu i el Jan estigueu bé.','preocupat'],
    ['Tonio','Descansa, Patri. Demà ens espera una aventura molt més gran del que ens imaginàvem.','decidit']
  ],next:'final'}
};

export const clues=[
  ['maquina','Màquina de Regals',73,54,'El nucli s’encén i s’apaga. Un dels conductes està buit.','Circuit d’energia interromput'],
  ['diagnostic','Pantalla de diagnòstic',89,35,'La pantalla marca dos pics d’energia just abans de l’avaria.','Dos pics d’energia'],
  ['xocolata','Rajola de xocolata',73,84,'Patri: «Per què hi ha una rajola aquí?» Tonio: «No hauria d’haver sortit del portal.»','Rajola fora del seu món'],
  ['casino','Fitxa de casino',52,80,'El Hulk ensuma la fitxa. Té pols brillant, igual que el cable de la màquina.','Rastre de pols als objectes'],
  ['llibre','Llibre antic',20,73,'En una pàgina hi diu que cada realitat té una signatura pròpia. La resta està ratllada.','Cada realitat té una signatura'],
  ['victor','Víctor',43,56,'«He sentit un clac abans del fum. Això ja compta com a declaració oficial?»','El Víctor ha sentit un clac'],
  ['hulk','Hulk',33,83,'El Hulk torna a ensumar els cables i recula amb les orelles dretes.','El Hulk detecta l’anomalia'],
  ['tonio','Tonio',62,52,'«El detector només fa pampallugues quan l’energia va en el sentit contrari.»','Flux d’energia invertit']
];

export const worlds={
  dolcos:'Pluja de Lacasitos',cine:'CineQuiz',casino:'Royal Casino Nadalenc',gel:'Patri sota zero',
  detectiu:'Inspector Hulk',torre:'Torre de Xocolata',flors:'Flower Bubble',musica:'Deu anys de música junts'
};
export const rounds=[
  [['Lacasitos','lacasitos.png','dolcos'],['Entrada de cinema','ticket3.webp','cine'],['Rajola amb llet','torre-de-xocolata/art/rajola-0.webp','torre']],
  [['Moneda daurada','dia12/moneda.webp','casino'],['Cristall de gel','dia13/cristall.webp','gel'],['Lupa','dia17/art/lupa.webp','detectiu'],['Rosa floral','dia15/art/flor-0.webp','flors']],
  [['Entrada del concert','ticket5.webp','musica'],['Campana de la màquina','dia12/simbol-campana.webp','casino'],['Quadern d’investigació','dia17/art/quadern.webp','detectiu'],['Rajola blanca','torre-de-xocolata/art/rajola-2.webp','torre'],['Bombolla de flors','dia15/art/flor-2.webp','flors']]
];
