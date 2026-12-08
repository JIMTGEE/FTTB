/* News & Stories pages */
const STORIES=['History of association football','FIFA World Cup','Africa Cup of Nations','UEFA Champions League','Premier League','La Liga','Ballon d\'Or','Laws of the Game (association football)','Total Football','Tiki-taka','Catenaccio','El Clásico','Old Firm','Ultras','Vuvuzela','Bosman ruling','Christmas truce','Ghana national football team','Pelé','Diego Maradona','Copa Libertadores'];
let news=[],stories=[];
async function loadNews(){
 const g=$('#newsGrid');if(!news.length)g.innerHTML='<p class="muted">Loading the latest football news…</p>';
 try{news=await getNews()}catch{}
 g.innerHTML=news.length?news.map(newsCard).join(''):fail('Unable to refresh the news. Trying again…');
}
async function loadStories(titles=STORIES){
 const g=$('#storyGrid');g.innerHTML='<p class="muted">Loading stories…</p>';
 const r=await Promise.allSettled(titles.map(t=>wiki(t)));stories=r.filter(x=>x.status==='fulfilled').map(x=>x.value);
 g.innerHTML=stories.length?storyCards(stories):fail('Nothing found. Check your connection or try another search.');
}
$('#storyForm').onsubmit=async e=>{e.preventDefault();const q=$('#storyQ').value.trim();let t=STORIES;
 if(q){try{t=(await(await fetch('https://en.wikipedia.org/w/api.php?action=opensearch&format=json&origin=*&limit=9&search='+encodeURIComponent(q+' football'))).json())[1]}catch{t=[]}}
 loadStories(t)};
bindList($('#newsGrid'),()=>news,openNews);bindList($('#storyGrid'),()=>stories,readStory);
HOOKS.news=loadNews;HOOKS.stories=()=>{if(!stories.length)loadStories()};
setInterval(()=>{if(on('news')&&!document.hidden)loadNews()},3e5);
