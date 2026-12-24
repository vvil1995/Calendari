export const dedication=`Hem passat 24 dies obrint portals, superant reptes i descobrint universos diferents.

Però la nostra aventura més important va començar fa deu anys.

Hem crescut, hem viatjat, hem rigut, hem superat moments difícils i hem construït una vida junts.

Primer érem dos, després va arribar el Hulk i aquest any ha arribat el nostre millor regal: el Jan.

I ara, de tots els universos possibles, sempre escolliria aquest.

El nostre.

T'estimo, Patri.

Bon Nadal 2026.`;

// L'ordre conserva els identificadors dels adhesius i dels desaments.
export const crystals=[
 ["Vermell","2609","Allò que vam comprar amb l'arribada del Jan i que, des de llavors, encara no hem estrenat. A aquest pas, ens caducarà!"],
 ["Blau","1492","Busca on dorm el rei de la casa, aquell que, sense saber parlar, ja ens dona ordres a tots."],
 ["Verd","5496","No té arrels, però cada Nadal creix al nostre menjador. Entre llums i decoracions, hi trobaràs la següent sorpresa."],
 ["Groc","1936","El Jan és tot un fashion victim. Encara no sap caminar, però ja té més estil que molts adults. Busca on guarda els seus millors outfits."],
 ["Taronja","2315","Hem recorregut molts quilòmetres junts i encara ens queden molts llocs per descobrir. Busca on guardem els petits records de les nostres grans aventures."],
 ["Lila","8708","Busca en aquell calaix tan desordenat que gairebé no fas servir. I és que, quan ets tan guapa al natural, tampoc et cal gaire maquillatge."],
 ["Rosa","1111","Abans de sortir de casa, no n'hi ha prou amb anar ben guapa. També és important fer bona olor!"],
 ["Turquesa","1905","Té quatre potes com el Hulk, però no necessita sortir a passejar. Al seu voltant compartim àpats i converses."],
 ["Platejat","9876","Quan tens gana però no saps què menjar, acostumes a obrir aquesta porta unes quantes vegades, esperant que aparegui alguna cosa nova."],
 ["Daurat","1919","Ja saps quina ha estat sempre una de les grans passions del papi. Últimament està agafant una mica de pols... Busca al lloc de treball de la mami!"]
].map(([color,code,hint],i)=>({id:i+1,color,code,hint,asset:'multivers/final/art/gem'+(i+1)+'.svg',
 message:'Ja pots obrir el regal amb el cristall '+color.toLowerCase()+'!'}));

export function unlock(list,found,input){
 const gem=list.find(x=>x.code===input.trim());
 if(!gem)return 'Aquest codi no correspon al cristall. Torna-ho a provar.';
 if(found.includes(gem.id))return 'Aquest cristall ja brilla.';
 return gem;
}
