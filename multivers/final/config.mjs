// Ompliu les dades només quan s’hagin decidit. No poseu secrets personals en un web públic.
export const dedication='';
export const crystals=['Vermell','Blau','Verd','Groc','Taronja','Lila','Rosa','Turquesa','Platejat','Daurat']
 .map((color,i)=>({id:i+1,color,asset:'multivers/final/art/gem'+(i+1)+'.svg',
 code:null,hint:'',type:null,requires:[],message:'Ja pots obrir el regal amb el cristall '+color.toLowerCase()+'!'}));
export function unlock(list,found,input){
 const code=input.trim().toUpperCase();
 const gem=list.find(x=>x.code&&String(x.code).toUpperCase()===code);
 if(!gem)return 'Aquest codi no activa cap cristall.';
 if(found.includes(gem.id))return 'Aquest cristall ja brilla.';
 if(!gem.requires.every(id=>found.includes(id)))return 'Primer cal recuperar un altre cristall.';
 return gem;
}
