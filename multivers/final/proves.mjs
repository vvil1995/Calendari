// Les proves fan servir els colors per mantenir els identificadors dels adhesius.
export const proves={
 Groc:{title:'Una nadala sense lletra',rule:'Patri, taral·leja la nadala sense dir-ne cap paraula. Víctor, quina cançó és?',secret:'El noi de la mare'},
 Blau:{title:'Qui soc?',rule:'Patri, imita aquest personatge sense dir-ne el nom. El Víctor ha d’endevinar qui és.',secret:'Jack Sparrow'},
 Rosa:{title:'Pictionary de Nadal',rule:'Agafa paper i llapis. Tens 45 segons per dibuixar l’escena i el Víctor l’ha d’endevinar.',secret:'Un pingüí fent surf',seconds:45},
 Daurat:{title:'La pista de ball',rule:'Poseu «La Macarena» i balleu-la junts durant 30 segons. Que el Hulk vigili els passos!',seconds:30},
 Taronja:{title:'Tres cops seguits',rule:'Patri, repeteix aquest embarbussament tres vegades seguides.',quote:'Setze jutges d’un jutjat mengen fetge d’un penjat.'},
 Platejat:{title:'Quin animal soc?',rule:'Patri, imita aquest animal sense dir-ne el nom. El Víctor l’ha d’endevinar.',secret:'Un flamenc'},
 Verd:{title:'Tabú',rule:'Patri, aconsegueix que el Víctor endevini la paraula sense fer servir cap dels quatre mots prohibits.',secret:'Creuer',forbidden:'Vaixell · mar · vacances · viatge'},
 Vermell:{title:'Dos viatges, dues fotos',rule:'Recreeu junts una foto de Tailàndia i una altra d’Indonèsia. Fixeu-vos en la postura, les mirades i les mans!',photos:true},
 Turquesa:{title:'Petó de pel·lícula',rule:'Recreeu el petó de Spider-Man i Mary Jane. Seieu ben còmodes, amb els peus a terra, i inclineu una mica el cap en sentits oposats. Sense penjar-vos ni posar-vos cap per avall!'},
 Lila:{title:'Una declaració inesperada',rule:'Patri, improvisa una declaració d’amor al Víctor. Hi han de sortir aquestes tres paraules.',quote:'Croqueta · dinosaure · mitjó'}
};

export function challenge(host,color,confirm){
 const task=proves[color];
 host.innerHTML=`<div class="trial-title"><img src="multivers/art/tonio-alegre.webp" alt="Tonio"><div><small>PROVA · ${color.toUpperCase()}</small><h2>${task.title}</h2></div></div>
 <p>${task.rule}</p>
 ${task.quote?`<blockquote>«${task.quote}»</blockquote>`:''}
 ${task.secret?'<button class="reveal" aria-expanded="false"></button><div class="secret" hidden></div>':''}
 ${task.seconds?'<div class="timer"><output></output><button>Comença</button></div>':''}
 ${task.photos?`<div class="photos">
   <figure><img class="memory-photo" src="memory07.webp" alt="Un petó a la platja"><figcaption>Tailàndia</figcaption></figure>
   <figure><img class="memory-photo" src="memory08.webp" alt="Una abraçada sota la cascada"><figcaption>Indonèsia</figcaption></figure>
  </div>`:''}
 <footer>Víctor, quan ho donis per bo, toca aquí.</footer>
 <button class="passed">Prova superada</button>`;
 const get=selector=>host.querySelector(selector);
 let interval;
 function conceal(){
  if(!task.secret)return;
  get('.secret').hidden=true;get('.secret').replaceChildren();
  get('.reveal').textContent='Només la Patri pot mirar';
  get('.reveal').setAttribute('aria-expanded','false');
 }
 if(task.secret){
  conceal();
  get('.reveal').onclick=()=>{
   if(!get('.secret').hidden)return conceal();
   get('.secret').hidden=false;
   get('.secret').innerHTML=`<strong>${task.secret}</strong>${task.forbidden?'<p>Paraules prohibides</p>'+task.forbidden:''}`;
   get('.reveal').textContent='Amaga el secret';
   get('.reveal').setAttribute('aria-expanded','true');
  };
 }
 if(task.seconds){
  const out=get('output'),start=get('.timer button');
  out.value=task.seconds+' s';
  start.onclick=()=>{
   conceal();clearInterval(interval);
   const end=Date.now()+task.seconds*1000;
   start.textContent='Reinicia';
   out.value=task.seconds+' s';
   interval=setInterval(()=>{
    const left=Math.ceil((end-Date.now())/1000);
    out.value=left>0?left+' s':'Temps!';
    if(left<=0){clearInterval(interval);start.textContent='Torna-hi'}
   },200);
  };
 }
 get('.passed').onclick=confirm;
 document.addEventListener('visibilitychange',conceal);
 window.addEventListener('pagehide',conceal);
 return ()=>{
  clearInterval(interval);
  document.removeEventListener('visibilitychange',conceal);
  window.removeEventListener('pagehide',conceal);
 };
}
