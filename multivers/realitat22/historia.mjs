export const OPENING='2026-12-22T00:00:00+01:00';

export const story={
  intro:[
    ['casa','Tonio','Patri! Hulk! He detectat un nou senyal!','alegre'],
    ['casa','Patri','És el Víctor?'],
    ['casa','Tonio','La seva freqüència energètica coincideix. Prové de la realitat 22.','explicant'],
    ['casa','Patri','Doncs anem-hi.'],
    ['casa','Tonio','Espereu! Aquesta realitat presenta unes anomalies físiques molt estranyes.','preocupat'],
    ['casa','Patri','Més estranyes que un gos empresonat en una fortalesa interdimensional?'],
    ['casa','Tonio','Ja ho veureu. Us mantindré el portal obert des d’aquí. Endueu-vos el comunicador.','decidit'],
    ['ciutat','Patri','Neòpolis, any 3026. Hulk, si hi ha arbres flotants, on aixequen la pota els gossos?'],
    ['ciutat','Tonio','El senyal apunta a l’arxiu. Seguiu les passarel·les i parleu amb els habitants.','explicant']
  ],
  gravetat:[
    ['trobada-patri','Patri 3026','Jo també et trobo la cara familiar. Però estic força segura que a les fotos de petita no surto amb un gos.'],
    ['trobada-patri','Patri','Jo tampoc. El Hulk es va colar a les de família després. Busquem un estabilitzador per a l’arxiu.'],
    ['laboratori','Patri 3026','En tenim un al nucli. El sistema gravitatori falla, però encara podeu invertir la gravetat manualment.'],
    ['laboratori','Tonio','Prem Gravetat per caure cap al sostre. Allà pots caminar i saltar. Torna-la a invertir quan vulguis baixar. El Hulk esperarà aquí.','explicant']
  ],
  fabrica:[
    ['trobada-hulk','Hulk 3026','Escaneig complet. És un gos com jo. Però li falta el port USB.'],
    ['trobada-hulk','Patri','Té dues orelles. Comença per allà. Ens ajudes a recuperar el nucli energètic?'],
    ['factoria','Hulk 3026','El nucli és a l’última sala. El Hulk cap pels conductes, i tu pots activar les terminals. Les plaques de pressió també detecten potes.'],
    ['factoria','Tonio','Toca el retrat del company per prendre’n el control. L’altre es quedarà on l’has deixat. Si us encalleu, al menú de pausa podeu reiniciar la sala.','explicant']
  ],
  estabilitzador:[
    ['laboratori','Patri 3026','Estabilitzador recuperat. Ha tornat la gravetat! Per fi podré sopar sense cordar el plat a la taula.'],
    ['laboratori','Patri','Me l’enduc a l’arxiu. Gràcies, Patri. Dir-te això és més estrany del que em pensava.']
  ],
  nucli:[
    ['recupera-nucli','Patri','El nucli! Ben fet, Hulk. T’has guanyat un premi. Quan tornem en demanaré dos, per si de cas.'],
    ['recupera-nucli','Hulk 3026','He demanat a la màquina que us prepari un entrepà. Ho sento: crec que li he demanat que us empaqueti a vosaltres. Millor sortiu.']
  ],
  arxiu:[
    ['trobada-victor','Patri','Víctor!'],
    ['trobada-victor','Víctor 3026','Ens coneixem?'],
    ['trobada-victor','Patri','Com que si ens coneixem?!'],
    ['trobada-victor','Tonio','Espera, Patri. La seva freqüència és semblant, però no és el nostre Víctor.','preocupat'],
    ['trobada-victor','Víctor 3026','Una altra realitat? Això explicaria moltes coses. Com ara per què el meu lector de portes fa dos dies que creu que soc en dos llocs alhora.'],
    ['arxiu','Víctor 3026','L’estabilitzador i el nucli han tornat a engegar l’arxiu. Per consultar-lo encara cal guiar un robot, reconnectar la xarxa i refer el circuit.']
  ],
  final:[
    ['holograma','Víctor 3026','El senyal que buscàveu era un eco dimensional. El vostre Víctor mai no ha estat aquí.'],
    ['holograma','Patri','Llavors, on és?'],
    ['holograma','Víctor 3026','Realitat 23. El senyal és feble, però continua actiu.'],
    ['holograma','Tonio','Tenim les coordenades!','alegre'],
    ['holograma','Víctor 3026','Mireu els registres. Portals oberts, persones desaparegudes… Algú està recopilant energia de totes les realitats. No sembla que vulgui destruir-les.'],
    ['holograma','Patri','Doncs què vol?'],
    ['holograma','Víctor 3026','Controlar-les. I ara acaba d’aparèixer una freqüència daurada que l’arxiu no sap identificar.'],
    ['holograma','Patri','Jan… Oi que tu tampoc ho entens?'],
    ['holograma','Tonio','Patri, hem de tornar a casa. Necessito estudiar aquestes dades.','pensatiu'],
    ['retorn','Tonio','He preparat el portal de la realitat 23. Tenim les coordenades, però el portal encara és tancat.','decidit'],
    ['retorn','Patri','Demà tornem a buscar el Víctor. Tots junts.']
  ]
};

export const portraits={
  Patri:'multivers/art/patri.webp',
  'Patri 3026':'multivers/realitat22/art/patri-3026.webp',
  'Hulk 3026':'multivers/realitat22/art/hulk-3026.webp',
  'Víctor 3026':'multivers/realitat22/art/victor-3026.webp?v=2'
};
export const picture=id=>({
  casa:'multivers/realitat21/art/portal-casa.webp',
  retorn:'multivers/realitat21/art/retorn.webp'
})[id]??'multivers/realitat22/art/'+id+'.webp'+(id==='trobada-victor'?'?v=2':'');
