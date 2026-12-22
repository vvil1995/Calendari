export const OPENING='2026-12-23T00:00:00+01:00';
export const script={
  intro:[
    ['rasa','Tonio','Això és Voltombra. El senyal del Víctor s’ha perdut entre el trànsit i les parets del barri.'],
    ['rasa','Patri','D’acord. Busquem algú que hagi vist la furgoneta de les coordenades. Hulk, nas a terra.'],
    ['rasa','Tonio','I apunta les pistes abans de continuar. Un detall petit val més que el meu detector, que ara mateix està convençut que el Víctor és una cabina de telèfon.']
  ],
  conflicte:[
    ['conflicte','Sira','Aquest és el meu resguard. El Víctor va passar per aquí. L’ordre del trasllat la guarden a la fortalesa: és l’antiga sucursal de pedra, a l’altra banda del barri.'],
    ['conflicte','Patri','Ens hi pots acompanyar?'],
    ['conflicte','Banda del Moll','Sira! Ja t’havíem dit que els papers de l’arxiu no es comenten a la barra.'],
    ['conflicte','Sira','Patri, deixa’m el Jan al reservat. És darrere la paret interior, lluny del carrer. El Hulk es queda amb nosaltres.'],
    ['conflicte','Patri','D’acord. La banda vol recuperar el resguard abans que arribem al banc. Surto per apartar-los de la porta. Toca de pressa els qui amenacin amb energia violeta i deixa passar els veïns.']
  ],
  apuntar:[
    ['enfrontament','Tonio','Ja has apartat els que han sortit de cop. Encara en queden uns quants darrere els contenidors.'],
    ['enfrontament','Patri','Faré servir el visor del comunicador. Arrossega el dit per apuntar i, quan tinguis algú de la banda a la mira, prem Dispara.']
  ],
  entrada:[
    ['conflicte','Sira','Gràcies, Patri. Estem bé, tots dos. El Hulk volia sortir però l’he convençut amb una punta de pa.'],
    ['banc','Sira','El resguard és d’una fitxa de trasllat. L’antiga sucursal fa de banc i d’arxiu de la banda. A la caixa forta hi ha l’única còpia amb l’adreça on han portat el Víctor.'],
    ['banc','Tonio','Per arribar a la caixa forta hauràs de passar la seguretat del banc sense que et vegin. Amaga’t darrere les parets, recull les fitxes de pas i espera que el vigilant giri cua.'],
    ['banc','Patri','Tinc el Jan amb mi. Hulk, si hi ha un conducte petit, busca’n l’entrada.']
  ],
  alarma:[
    ['caixa','Patri','Ja és oberta. Aquí hi ha un paper amb el nom del Víctor.',true],
    ['dades','Tonio','Ja tinc l’adreça. Espera… han saltat les alarmes del banc. Ens han localitzat.'],
    ['rasa','Patri','Hem de sortir abans que ens tanquin el carrer. Primer esquivarem els obstacles de l’avinguda. La Sira ens ha deixat un cotxe a la rambla.']
  ],
  canviCotxe:[
    ['carretera','Patri','Hem passat l’avinguda. Aquí és el cotxe de la Sira. Tothom a dins!'],
    ['carretera','Tonio','La policia i la banda venen per darrere. Segueix la carretera cap a la zona industrial. Si el vehicle queda malmès, podràs reprendre la cursa des de l’últim punt de control.']
  ],
  caixa:[
    ['caixa','Patri','L’arxiu de trasllats és dins d’aquesta caixa forta. Aquí hi deu haver el nom del lloc on han portat el Víctor.'],
    ['caixa','Tonio','La caixa té tres circuits d’alarma. Desactiva’ls en ordre per obrir-la: primer el codi de colors, després la seqüència de llums i al final les marques gravades.'],
    ['caixa','Patri','Obrim els tres i busquem el registre del Víctor. Hulk, si sents passos, avisa’m fluixet.']
  ],
  fabrica:[
    ['andana','Patri','Hem despistat la policia i la banda. Aquesta és la fàbrica del paper. Si el registre diu la veritat, el Víctor és aquí dins.'],
    ['andana','Tonio','El senyal surt i entra amb els motors. Comença pel llibre de torns de recepció. Ens dirà a quina sala l’han portat.'],
    ['andana','Patri','El Hulk ha trobat una reixa oberta. Si pot aixecar la persiana des de dins, podré arribar al llibre.']
  ],
  veu:[
    ['bombes','Víctor','Patri? He sentit el Hulk! Soc darrere de la barrera.'],
    ['bombes','Patri','Et sento. Queda’t on ets. Primer obrirem pas.'],
    ['bombes','Tonio','Una alimentació passa pel conducte i l’altra pel quadre exterior. Hulk, tu a dins. Patri, espera que s’aturi el retorn abans de tocar el tall principal.']
  ],
  retrobament:[
    ['retrobament','Víctor','Patri? Hulk? Però què feu aquí?'],
    ['retrobament','Patri','Què fem aquí? Fa tres dies que vaig saltant entre dimensions per trobar-te!'],
    ['retrobament','Víctor','Tres dies? Doncs jo començava a pensar que t’havies oblidat de mi.'],
    ['retrobament','Patri','Encara sort que no m’has preguntat què hi ha per sopar.'],
    ['retrobament','Víctor','Jan… vine. I tu també, Hulk. On caben dos braços hi caben quatre potes.'],
    ['retrobament','Víctor','El Devorador no parava de buscar senyals daurats. Quan va parlar del Jan em vaig adonar que ja ens coneixia.'],
    ['forca','Tonio','Atenció, la fàbrica perd estabilitat!'],
    ['forca','Patri','Un bloc ens ha tallat la sortida. Víctor, espera que… Com l’has mogut?'],
    ['forca','Víctor','Tot el que he entrenat al gimnàs finalment ha servit d’alguna cosa.'],
    ['forca','Tonio','Sembla que cada realitat us desperta habilitats diferents. Víctor, em sembla que acabes de desbloquejar la superforça.']
  ],
  final:[
    ['fabrica','Tonio','El portal de retorn és inestable. Espereu! Jan…'],
    ['retorn','Patri','Mireu com torna a brillar. El portal s’aguanta! Ara, tots junts.'],
    ['menjador','Tonio','La família al complet! Ja era hora!'],
    ['casa','Víctor','Algú m’explica per què tenim un follet al menjador?'],
    ['casa','Patri','És una història llarga. Molt més llarga del que em pensava quan vam obrir la primera finestreta.'],
    ['casa','Tonio','Encara hem de reparar la màquina i recuperar els portals. Junts tenim més possibilitats.'],
    ['ombra','Devorador','Excel·lent. Totes les peces reunides en un mateix lloc.'],
    ['ombra','Patri','Què vols de nosaltres?'],
    ['ombra','Devorador','Gràcies per reunir-vos. Ara ja tinc tot el que necessito.'],
    ['casa','Tonio','No tenim gaire temps.']
  ]
};
