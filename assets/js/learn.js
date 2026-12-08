/* Learn Football: lessons are full Wikipedia articles read inside FTTB */
const LEARN=[
 ['History','🏛️',['History of association football','FIFA World Cup','Africa Cup of Nations','UEFA Champions League']],
 ['World Cups','🏆',['1930 FIFA World Cup','1970 FIFA World Cup','1986 FIFA World Cup','2010 FIFA World Cup','2022 FIFA World Cup']],
 ['Legends','⭐',['Pelé','Diego Maradona','Johan Cruyff','Lionel Messi','Abedi Pele','George Weah']],
 ['Rules','📋',['Laws of the Game (association football)','Offside (association football)','Penalty kick (association football)','Video assistant referee']],
 ['Tactics','🧠',['Formation (association football)','Total Football','Tiki-taka','Catenaccio','Gegenpressing']],
 ['Rivalries','🔥',['El Clásico','Old Firm','Superclásico','Derby della Madonnina']],
 ['Upsets','😲',['Miracle of Bern','UEFA Euro 2004','2015–16 Leicester City F.C. season']]];
let learnTab='History';const learnItems={},LK=g=>g[1]+' '+g[0];
async function loadLearn(){
 chips($('#learnTabs'),LEARN.map(LK),LK(LEARN.find(g=>g[0]===learnTab)),l=>{learnTab=LEARN.find(g=>LK(g)===l)[0];loadLearn()});
 const g=LEARN.find(x=>x[0]===learnTab),el=$('#learnGrid');
 if(!(learnItems[g[0]]||[]).length){el.innerHTML='<p class="muted">Loading lessons…</p>';const r=await Promise.allSettled(g[2].map(t=>wiki(t)));learnItems[g[0]]=r.filter(x=>x.status==='fulfilled').map(x=>x.value)}
 const it=learnItems[g[0]];el.innerHTML=it.length?storyCards(it):fail('Unable to load these lessons.');
}
bindList($('#learnGrid'),()=>learnItems[learnTab]||[],readStory);
HOOKS.learn=loadLearn;
