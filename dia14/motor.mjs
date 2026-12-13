export const intents = 4;
export const comodins = {aproximacio:1,tisora:1,trio:1,marge:1,repesca:1};
export const arrodoneix = cents => Math.floor((cents+25)/50)*50;
const randomIndex = (length,random) => Math.floor(random()*length);

export function alterna(products) {
  const patri=products.filter(p=>p.categoria==='Patri');
  const jan=products.filter(p=>p.categoria==='Jan');
  return patri.flatMap((p,i)=>jan[i]?[p,jan[i]]:[p]).concat(jan.slice(patri.length));
}

export function creaPartida(products) {
  return {version:1,cataleg:products,index:0,ronda:creaRonda(),resultats:{},
    usos:{...comodins},repesca:null,premi:null};
}

const creaRonda = () => ({provats:[],estat:'oberta',tisora:null,trio:null,marge:false,distancia:null});
export const producteActual = partida => partida.cataleg.find(p=>p.id===partida.repesca)
  ?? partida.cataleg[partida.index];

export function forquilla(ronda,correcte) {
  let [min,max]=ronda.tisora??[0,Infinity];
  for(const valor of ronda.provats){
    if(valor<correcte)min=Math.max(min,valor+50);
    if(valor>correcte)max=Math.min(max,valor-50);
  }
  return [min,max];
}

function opcionsTrio(ronda,correcte,random) {
  const [min,max]=forquilla(ronda,correcte);
  const altres=[];
  for(let pas=50;altres.length<4&&(correcte-pas>=min||correcte+pas<=max);pas+=50){
    for(const valor of [correcte-pas,correcte+pas]){
      if(valor>=min&&valor<=max&&valor!==correcte&&!ronda.provats.includes(valor))altres.push(valor);
    }
  }
  if(altres.length<2)return null;
  const opcions=[correcte];
  for(let i=0;i<2;i++)opcions.push(altres.splice(randomIndex(altres.length,random),1)[0]);
  for(let i=opcions.length-1;i>0;i--){
    const j=randomIndex(i+1,random);
    [opcions[i],opcions[j]]=[opcions[j],opcions[i]];
  }
  return opcions;
}

export function usa(partida,tipus,random=Math.random) {
  const ronda=partida.ronda, producte=producteActual(partida);
  if(!producte||!partida.usos[tipus]||ronda.estat!=='oberta')return false;
  const correcte=arrodoneix(producte.preu_centims);
  switch(tipus){
    case 'aproximacio':
      if(!ronda.provats.length||ronda.distancia?.intent===ronda.provats.length)return false;
      ronda.distancia={intent:ronda.provats.length,valor:Math.abs(ronda.provats.at(-1)-correcte)};
      break;
    case 'tisora': {
      if(ronda.provats.length||ronda.tisora)return false;
      const inferior=Math.max(0,correcte-500);
      const inici=inferior+50*randomIndex((correcte-inferior)/50+1,random);
      ronda.tisora=[inici,inici+500];
      break;
    }
    case 'trio':
      if(ronda.provats.length!==intents-1||ronda.trio)return false;
      ronda.trio=opcionsTrio(ronda,correcte,random);
      if(!ronda.trio)return false;
      break;
    case 'marge':
      if(ronda.marge)return false;
      ronda.marge=true;
      break;
    default:return false;
  }
  partida.usos[tipus]--;
  return true;
}

export function prova(partida,valor) {
  const ronda=partida.ronda, producte=producteActual(partida);
  if(!producte||ronda.estat!=='oberta')return 'tancada';
  if(!Number.isSafeInteger(valor)||valor<0||valor%50)return 'invalid';
  if(ronda.provats.includes(valor))return 'repetit';
  ronda.provats.push(valor);
  const correcte=arrodoneix(producte.preu_centims);
  const encert=Math.abs(valor-correcte)<=(ronda.marge?50:0);
  ronda.marge=false;
  if(encert||ronda.provats.length===intents){
    ronda.estat=encert?'encertat':'perdut';
    partida.resultats[producte.id]=ronda.estat;
    return ronda.estat;
  }
  return valor<correcte?'mes':'menys';
}

export function avanca(partida) {
  if(!producteActual(partida)||partida.ronda.estat==='oberta')return false;
  if(partida.repesca!==null)partida.repesca=null;
  else partida.index++;
  partida.ronda=creaRonda();
  return true;
}

export function repesca(partida,id) {
  if(producteActual(partida)||partida.premi!==null||!partida.usos.repesca||partida.resultats[id]!=='perdut')return false;
  partida.usos.repesca--;
  partida.repesca=id;
  partida.ronda=creaRonda();
  return true;
}

export function elegibles(partida) {
  return partida.cataleg.filter(p=>partida.resultats[p.id]==='encertat'&&p.preu_centims<=3000);
}

export function triaPremi(partida,id) {
  if(producteActual(partida)||partida.premi!==null||!elegibles(partida).some(p=>p.id===id))return false;
  partida.premi=id;
  return true;
}
