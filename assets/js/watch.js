/* Watch: where to watch each match, plus a player for OFFICIAL / licensed streams only */
const BC=[[/espn/i,'https://www.espn.com'],[/peacock|nbc/i,'https://www.peacocktv.com'],[/paramount|cbs/i,'https://www.paramountplus.com'],[/fox/i,'https://www.foxsports.com'],[/sky/i,'https://www.skysports.com'],[/tnt|bt sport/i,'https://www.tntsports.co.uk'],[/dazn/i,'https://www.dazn.com'],[/bein/i,'https://www.beinsports.com'],[/supersport/i,'https://supersport.com'],[/prime|amazon/i,'https://www.primevideo.com'],[/apple/i,'https://tv.apple.com'],[/fubo/i,'https://www.fubo.tv'],[/onefootball/i,'https://onefootball.com'],[/youtube/i,'https://www.youtube.com'],[/bbc/i,'https://www.bbc.co.uk/iplayer'],[/itv/i,'https://www.itv.com']];
const SOURCES=[
 ['FIFA+ and DAZN','Free FIFA content and selected live matches, now inside DAZN.','https://www.dazn.com'],
 ['UEFA','Official UEFA competitions and where each one is shown.','https://www.uefa.com'],
 ['CAF','African club and national-team competitions.','https://www.cafonline.com'],
 ['Premier League','Fixtures and broadcast listings by country.','https://www.premierleague.com'],
 ['OneFootball','Scores plus selected live matches in some countries.','https://onefootball.com'],
 ['SuperSport','Football across Africa (subscription).','https://supersport.com'],
 ['Official YouTube broadcasters','Some broadcasters stream matches free on YouTube. Rights vary by country.','https://www.youtube.com']];
let streams=[],curStream='';
const bcLink=n=>{const h=BC.find(([r])=>r.test(n));return h?`<a class="chip" href="${h[1]}" target="_blank" rel="noopener">📺 ${esc(n)}</a>`:`<span class="chip">📺 ${esc(n)}</span>`};
const wstat=m=>m.state==='in'?'● LIVE '+m.det:m.state==='pre'?m.date.toLocaleString([],{weekday:'short',hour:'2-digit',minute:'2-digit'}):m.det;
const wcard=m=>`<article class="card wc"><div><p class="meta">${esc(m.lg)} · <span class="${m.state==='in'?'live':''}">${esc(wstat(m))}</span></p><h3>${esc(m.h.n)} <span class="sc2">${m.state==='pre'?'vs':esc(m.h.s)+' : '+esc(m.a.s)}</span> ${esc(m.a.n)}</h3></div><div class="tools">${m.bc&&m.bc.length?m.bc.map(bcLink).join(''):'<span class="muted">No broadcaster listed in this feed. Check your national broadcaster.</span>'}<a class="chip" href="https://www.youtube.com/results?search_query=${encodeURIComponent(m.h.n+' vs '+m.a.n+' live')}" target="_blank" rel="noopener">🔎 Official stream on YouTube</a></div></article>`;
async function watchMatches(){
 const box=$('#watchList');
 try{
  await need('live');
  const{m,failed,total}=await getMatches(0,0,LEAGUES.slice(1));if(failed===total)throw 0;
  const list=[...new Map(m.map(x=>[x.id,x])).values()].filter(x=>x.state!=='post').sort((a,b)=>(b.state==='in')-(a.state==='in')||a.date-b.date);
  box.innerHTML=list.length?list.map(wcard).join(''):'<div class="empty">No live or upcoming matches today.</div>';
 }catch{if(!box.querySelector('.wc'))box.innerHTML=fail('Unable to load today’s matches.')}
}
function ytSrc(u){
 let m=u.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/);if(m)return'https://www.youtube-nocookie.com/embed/'+m[1]+'?autoplay=1';
 m=u.match(/channel\/(UC[\w-]{22})/);return m?'https://www.youtube-nocookie.com/embed/live_stream?channel='+m[1]+'&autoplay=1':'';
}
function playStream(src,title){
 $('#watchPlayer').innerHTML=src?`<div class="yt"><iframe src="${esc(src)}" title="${esc(title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><p class="muted">If the video says it is unavailable, the broadcaster does not allow embedding or the stream is not live in your country.</p>`:'<p class="bad">Paste a YouTube video link (watch, live or youtu.be) or a /channel/UC… link. @handle links cannot be embedded.</p>';
}
function streamChips(){
 if(!streams.length){$('#streamChips').innerHTML='<p class="muted">No official streams are set up yet. Paste an official YouTube live link below, or add channels in data/streams.json.</p>';return}
 chips($('#streamChips'),streams.map(s=>s.name),curStream,n=>{curStream=n;const s=streams.find(x=>x.name===n);playStream(s.type==='youtube-channel'?'https://www.youtube-nocookie.com/embed/live_stream?channel='+encodeURIComponent(s.id)+'&autoplay=1':'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(s.id)+'?autoplay=1',s.name);streamChips()});
}
$('#watchForm').onsubmit=e=>{e.preventDefault();playStream(ytSrc($('#watchQ').value),'Official stream')};
$('#sourceGrid').innerHTML=SOURCES.map(([n,d,u])=>`<a class="card tile" href="${u}" target="_blank" rel="noopener"><h3>${esc(n)} ↗</h3><p>${esc(d)}</p></a>`).join('');
HOOKS.watch=async()=>{
 watchMatches();
 if(!streams.length){try{streams=(await getJSON('data/streams.json')).streams||[]}catch{streams=[]}}
 streamChips();
};
setInterval(()=>{if(on('watch')&&!document.hidden)watchMatches()},6e4);
