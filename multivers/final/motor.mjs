import {portals,ice,garden,mystery,forest,network,route,finishLine} from './reptes.mjs?v=4';

// Each challenge owns one short-lived browsing context. Install isolation
// before the original game's first script, including its module imports.
function setup(){
 const values=new Map();
 Object.defineProperty(window,'localStorage',{value:{
  getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),
  removeItem:k=>values.delete(k),clear:()=>values.clear()
 }});
 const contexts=new Set(),pending=new Map();
 const repeat=setInterval.bind(window);
 window.setInterval=(fn,delay,...args)=>repeat(()=>{if(!paused&&!ended)fn(...args)},delay);
 const audio=window.AudioContext||window.webkitAudioContext;
 let paused=false,muted=!parent.session24.sound,ended=false;
 if(audio){
  window.AudioContext=window.webkitAudioContext=class extends audio{
   constructor(...args){super(...args);contexts.add(this);if(muted||paused)this.suspend()}
   resume(){return muted||paused?Promise.resolve():super.resume()}
  };
 }
 function sync(){for(const ctx of contexts)if(ctx.state!=='closed')(muted||paused?ctx.suspend():ctx.resume()).catch(()=>{})}
 const raf=window.requestAnimationFrame.bind(window),cancel=window.cancelAnimationFrame.bind(window);
 window.requestAnimationFrame=fn=>{
  const id=raf(t=>{if(paused)pending.set(id,fn);else if(!ended)fn(t)});
  return id;
 };
 window.cancelAnimationFrame=id=>{pending.delete(id);cancel(id)};
 const later=setTimeout.bind(window);
 window.setTimeout=(fn,delay,...args)=>later(function check(){
  if(ended)return;
  if(paused)return later(check,60);
  fn(...args);
 },delay);
 window.portal24={...parent.session24,
  pause(v){paused=v;sync();if(!v){for(const f of pending.values())window.requestAnimationFrame(f);pending.clear()}},
  sound(v){muted=!v;sync()},
  end(win){if(ended)return;ended=true;for(const c of contexts)c.close().catch(()=>{});
   parent.postMessage({result24:!!win},location.origin==='null'?parent.location.origin:location.origin)}
 };
 addEventListener('pointerdown',sync,{once:true});
 addEventListener('pagehide',()=>{ended=true;for(const c of contexts)if(c.state!=='closed')c.close().catch(()=>{})});
}
const fit={
 1:'main{padding:3px}#board{display:block;width:min(100%,calc(72vh - 38px));margin:auto}',
 2:'main{padding:4px}#status{margin:4px;font-size:clamp(12px,4vw,16px)}#grid{width:min(100%,calc(100vh - 60px));margin:auto;grid-template-columns:repeat(4,minmax(0,1fr))}.card{min-width:0;width:100%}',
 6:`h1{display:none}.cell.sunk:after{content:"";position:absolute;inset:0;border:3px solid #fff4ad;background:#5e241b44;z-index:4}
 .cell.sunk{background:#562616}#err{margin:4px;font-size:15px}.panel,.board{margin:5px auto}.panel p{margin:4px}
 @media(orientation:landscape){main{max-width:none;padding:4px}#app{padding-right:49%;position:relative}#app .board{position:absolute;left:52%;top:0;width:min(47vw,96vh);margin:0}#err{width:48%}button{padding:7px;margin:2px}p{margin:4px}}`
};
const hidden={
 6:'[onclick="home()"]',11:'#pause-levels',12:'#loan,.hud,[data-do="hub"],[data-do="back"]',
 13:'#return',15:'#levels',17:'[data-action="selector"]',19:'#play-gift',
 21:'#pause-sound,[data-action="levels"]',22:'#pause-sound,[data-puzzle="back"],[data-action="back"]',
 23:'#pause-sound23'
};
export async function mount(frame,index,sound,signal){
 const day=portals[index][0];
 const res=await fetch('dia'+day+'.html?marato=24b',{signal});
 if(!res.ok)throw Error('Portal '+day);
 let doc=await res.text();
 if(signal.aborted)return;
 window.session24={garden,ice,mystery,forest,network,route,finishLine,sound};
 doc=doc.replace(/<script src="https:[^"]+"><\/script>/g,'')
  .replaceAll('location.search',"'?test=1'")
  .replace(/(<script type="module" src="[^"?]+)(?:\?[^"]*)?"/g,'$1?marato=24b"');
 const bootstrap='<script>('+setup.toString()+')()</script>';
 const css='<style>a[href*="index.html"],#sound,#sound23,#test-tools,#pause,[data-action="pause"],header>span:first-of-type,#fullscreen21,#fullscreen23,'+(hidden[day]||'#unused')+'{display:none!important}body{overscroll-behavior:none}'+(fit[day]||'')+'</style>';
 const at=doc.indexOf('<script');
 frame.srcdoc=doc.slice(0,at)+css+bootstrap+doc.slice(at);
}
