// El motor definitiu cridarà onVictory només quan s'hagi guanyat el combat.
// El punt de control és opac per al motor narratiu.
export function arena(host,{calendar,checkpoint,onSave,onVictory}){
 const section=document.createElement('section');
 section.className='arena';
 section.innerHTML='<h2>L’últim portal · 0/14</h2><p>La batalla final encara no està disponible. La partida queda desada aquí.</p><a>Torna al calendari</a>';
 section.querySelector('a').href=calendar;
 host.replaceChildren(section);
}
