export const colours=['Cian','Fúcsia','Ambre','Violeta','Llima'];
export const paint=['#77f1ff','#fc85bc','#ffd88a','#bf9cff','#b7ed8e'];
export const codes=[[1,3,0],[4,2,0],[2,4,1,3]];
export const lightSequences=[[0,2,1,3],[2,1,0,2,3,1],[3,0,1,3,2,0,2,1]];
export const dimensions=[
  {names:['Lluna','Clau','Espurna','Estel'],clues:['La Clau va just després de la Lluna.','L’Estel és l’últim.','L’Espurna va després de la Clau.'],answer:[0,1,2,3]},
  {names:['Arc','Ona','Romb','Anell','Flama'],clues:['L’Anell és el primer.','L’Arc va just abans de l’Ona.','La Flama va just abans del Romb.','El Romb és després de l’Ona.'],answer:[3,0,1,4,2]},
  {names:['Flama','Pont','Roca','Estel','Ona','Espurna'],clues:['L’Estel és el primer.','La Roca va just davant de la Flama.','L’Espurna és l’última.','L’Ona va just després del Pont.','La Flama és abans del Pont.'],answer:[3,2,0,1,4,5]}
];
export function compare(guess,answer){
  const exact=guess.filter((n,i)=>n===answer[i]).length;
  return {exact,other:guess.filter(n=>answer.includes(n)).length-exact};
}
