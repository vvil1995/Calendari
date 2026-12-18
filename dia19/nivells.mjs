export const OPENING = '2026-12-19T00:00:00+01:00';
export const GIFT_CODE = '1900';

export const chocolate = ['Negra', 'Amb llet', 'Blanca'];
export const molds = ['Cor', 'Estrella', 'Quadrat', 'Cercle'];
export const fillings = ['Avellana', 'Caramel', 'Crema de vainilla', 'Galeta', 'Praliné'];
export const toppings = ['Encenalls de xocolata', 'Crocant', 'Coco', 'Boletes de colors', 'Ratlles de xocolata blanca'];
export const levels = [
  { title:'Primera fornada', time:65, sizes:[1,1,1], objective:'Aprèn a llegir una recepta. Mira la imatge emmarcada, tria la xocolata i després el motlle.' },
  { title:'Tres colors de xocolata', time:66, sizes:[1,1,1,1], objective:'Practica amb les tres xocolates. Compara la xocolata de la recepta amb les tauletes de l’estació.' },
  { title:'El secret és a dins', time:82, sizes:[1,1,1,1,1], objective:'La recepta ara també mostra què va dins del bombó. Tria el farciment quan quedi emmarcat.' },
  { title:'Acabats de festa', time:92, sizes:[1,1,1,1,1], objective:'Practica l’últim pas de la recepta: triar la decoració del bombó.' },
  { title:'La cinta no para', time:95, sizes:[1,1,1,1,1,1], slots:2, objective:'Comencen les comandes del Víctor i el temps corre. Tindràs dues comandes obertes. Toca una targeta per fabricar-hi el següent bombó. Envia’l per la cinta fins a la capsa.' },
  { title:'L’inspector té gana', time:98, sizes:[1,1,1,1,1,1], slots:2, objective:'El Hulk només apareix quan hi ha un bombó a la safata. Quan vegis l’avís amb el seu retrat, toca’l abans que acabi el compte enrere per salvar el bombó.' },
  { title:'Fred i xocolata', time:112, sizes:[1,1,1,1,1,1,1], slots:2, objective:'Deixa refredar cada bombó i reomple el dipòsit de xocolata quan s’esgoti.' },
  { title:'Enviament exprés', time:110, sizes:[1,1,1,1,1,1,1], slots:2, objective:'Les comandes urgents tenen un compte enrere. Si les envies a temps guanyes segons. Si el marge s’acaba, encara les pots servir.' },
  { title:'Capses assortides', time:125, sizes:[2,2,2,2], slots:2, objective:'Segueix l’ordre del patró de cada capsa. Només s’envia un cop està completa.' },
  { title:'La gran comanda de Nadal', time:150, sizes:[2,1,3,2,2,1], slots:3, objective:'Organitza les urgències, vigila els dipòsits i completa totes les capses abans del tancament.' }
];

export function rules(level) {
  return {
    filling:level >= 3, topping:level >= 4, belt:level >= 5,
    hulk:level >= 6, tanks:level >= 7, urgent:level >= 8,
    slots:level === 11 ? 3 : levels[level-1].slots ?? 1
  };
}

export function makeOrder(level, id) {
  const size = level === 11 ? (id % 4 === 3 ? 3 : id % 2 + 1) : levels[level-1].sizes[id];
  const recipe = Array.from({length:size}, (_,i) => {
    const n = id*3+i+level;
    return {
      chocolate:level === 1 ? 1 : (id+i+level)%3,
      mold:(id+i*2+level-1)%4,
      filling:level >= 3 ? (n+Math.floor(n/3))%5 : null,
      topping:level >= 4 ? (n*2+Math.floor(n/3))%5 : null
    };
  });
  return { id, recipe, done:0, priority:level >= 8 && id%3 === 1 };
}
