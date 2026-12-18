export const OPENING='2026-12-18T00:00:00+01:00';
export const GIFT_CODE='1616';
export const MILESTONE=50;
export const landscapes=[
  ['Fàbrica de xocolata','fabrica'],
  ['Barcelona','barcelona'],
  ['Muntanyes nevades','muntanyes'],
  ['Cel i núvols','nuvols'],
  ['Capvespre','capvespre'],
  ['Espai exterior','espai'],
  ['La Lluna','lluna'],
  ['Mart','mart']
];
const beyond=['Anells de Saturn','Planeta de gel','Nebulosa violeta','Galàxia espiral'];
export function landscape(floor) {
  const band=Math.floor(floor/MILESTONE);
  const [baseName,art]=landscapes[band]??[beyond[(band-8)%4],'univers-'+((band-8)%4)];
  const name=band>=12?baseName+' · sector '+(Math.floor((band-8)/4)+1):baseName;
  return {band,name,art,wardrobe:band>=5?'espai':band>=1?'hivern':'fabrica'};
}
