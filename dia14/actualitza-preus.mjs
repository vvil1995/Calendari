import {readFileSync,writeFileSync} from 'node:fs';
import {arrodoneix} from './motor.mjs';

const file=new URL('./productes.json',import.meta.url);
const products=JSON.parse(readFileSync(file,'utf8'));
for(const product of products){
  const price=product.preu_centims;
  if(price!==null&&(!Number.isSafeInteger(price)||price<=0)){
    throw Error('Preu en cèntims incorrecte al producte '+product.id);
  }
  product.preu_arrodonit_centims=price===null?null:arrodoneix(price);
}
writeFileSync(file,JSON.stringify(products,null,2)+'\n');
