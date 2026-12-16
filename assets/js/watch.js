/* Watch: licensed streams play inside FTTB (HLS or provider embeds); every match also shows who broadcasts it */
const BC=[[/espn/i,'https://www.espn.com'],[/peacock|nbc/i,'https://www.peacocktv.com'],[/paramount|cbs/i,'https://www.paramountplus.com'],[/fox/i,'https://www.foxsports.com'],[/sky/i,'https://www.skysports.com'],[/tnt|bt sport/i,'https://www.tntsports.co.uk'],[/dazn/i,'https://www.dazn.com'],[/bein/i,'https://www.beinsports.com'],[/supersport/i,'https://supersport.com'],[/prime|amazon/i,'https://www.primevideo.com'],[/apple/i,'https://tv.apple.com'],[/fubo/i,'https://www.fubo.tv'],[/onefootball/i,'https://onefootball.com'],[/youtube/i,'https://www.youtube.com'],[/bbc/i,'https://www.bbc.co.uk/iplayer'],[/itv/i,'https://www.itv.com']];
const SOURCES=[['FIFA+ and DAZN','Free FIFA content and selected live matches, now inside DAZN.','https://www.dazn.com'],['UEFA','Official UEFA competitions and where each one is shown.','https://www.uefa.com'],['CAF','African club and national-team competitions.','https://www.cafonline.com'],['Premier League','Fixtures and broadcast listings by country.','https://www.premierleague.com'],['OneFootball','Scores plus selected live matches in some countries.','https://onefootball.com'],['SuperSport','Football across Africa (subscription).','https://supersport.com']];
let streams=[],curHls=null,curEntry=null;
const nz=s=>String(s||'').toLowerCase().replace(/[^a-z0-9 ]/g,'');
function streamFor(m){ // a stream is attached to a match by team names (and optional league / time window) in data/streams.json
 if(m.state==='post')return null;
 const hn=nz(m.h.n),an=nz(m.a.n),now=Date.now();
 return streams.find(s=>{const k=s.match;if(!k||!(k.teams||k.league))return false;
  if(k.teams&&!k.teams.every(t=>{t=nz(t);return hn.includes(t)||an.includes(t)}))return false;
  if(k.league&&!nz(m.lg).includes(nz(k.league)))return false;
  if(k.from&&now<new Date(k.from))return false;if(k.to&&now>new Date(k.to))return false;return true})||null;
}
const bcLink=n=>{const h=BC.find(([r])=>r.test(n));return h?`<a class="chip" href="${h[1]}" target="_blank" rel="noopener">📺 ${esc(n)}</a>`:`<span class="chip">📺 ${esc(n)}</span>`};
const wstat=m=>m.state==='in'?'● LIVE '+m.det:m.state==='pre'?m.date.toLocaleString([],{weekday:'short',hour:'2-digit',minute:'2-digit'}):m.det;
const wcard=m=>{const s=streamFor(m),i=s?streams.indexOf(s):-1;
 return `<article class="card wc"><div><p class="meta">${esc(m.lg)} · <span class="${m.state==='in'?'live':''}">${esc(wstat(m))}</span></p><h3>${esc(m.h.n)} <span class="sc2">${m.state==='pre'?'vs':esc(m.h.s)+' : '+esc(m.a.s)}</span> ${esc(m.a.n)}</h3></div><div class="tools">${s?`<button data-si="${i}">▶ Watch on FTTB</button>`:'<span class="muted">Not streamed on FTTB.</span>'}${m.bc&&m.bc.length?m.bc.map(bcLink).join(''):''}</div></article>`};
async function watchMatches(){
 const box=$('#watchList');
 try{
  await need('live');
  const{m,failed,total}=await getMatches(0,0,LEAGUES.slice(1));if(failed===total)throw 0;
  const list=[...new Map(m.map(x=>[x.id,x])).values()].filter(x=>x.state!=='post').sort((a,b)=>(!!streamFor(b))-(!!streamFor(a))||(b.state==='in')-(a.state==='in')||a.date-b.date);
  box.innerHTML=list.length?list.map(wcard).join(''):'<div class="empty">No live or upcoming matches today.</div>';
 }catch{if(!box.querySelector('.wc'))box.innerHTML=fail('Unable to load today’s matches.')}
}
const embedSrc=s=>s.kind==='youtube-channel'?'https://www.youtube-nocookie.com/embed/live_stream?channel='+encodeURIComponent(s.id)+'&autoplay=1':s.kind==='youtube-video'?'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(s.id)+'?autoplay=1':/^https:\/\//.test(s.src||'')&&s.kind!=='hls'?s.src:'';
function ytSrc(u){
 let m=u.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/);if(m)return'https://www.youtube-nocookie.com/embed/'+m[1]+'?autoplay=1';
 m=u.match(/channel\/(UC[\w-]{22})/);return m?'https://www.youtube-nocookie.com/embed/live_stream?channel='+m[1]+'&autoplay=1':'';
}
function stopStream(){if(curHls){curHls.destroy();curHls=null}curEntry=null;$('#watchPlayer').innerHTML=''}
async function playEntry(s){
 if(!s)return;stopStream();curEntry=s;const box=$('#watchPlayer'),bar=`<div class="pbar"><b>${esc(s.name)}</b><button class="alt" data-close>✕ Close</button></div>`;
 if(s.kind==='hls'){
  box.innerHTML=bar+'<div class="vid"><video id="vid" controls playsinline autoplay></video></div><p class="muted" id="vmsg">Connecting…</p>';
  const v=$('#vid'),msg=$('#vmsg'),bad=()=>{msg.innerHTML='<span class="bad">This stream is not available right now.</span> <button class="alt" data-again>Try again</button>'};
  try{
   if(v.canPlayType('application/vnd.apple.mpegurl'))v.src=s.src;
   else{await need('vendor/hls.light.min');if(!Hls.isSupported())throw 0;
    curHls=new Hls({lowLatencyMode:true});curHls.loadSource(s.src);curHls.attachMedia(v);
    curHls.on(Hls.Events.MANIFEST_PARSED,()=>{msg.textContent='Playing '+s.name;v.play().catch(()=>{})});
    curHls.on(Hls.Events.ERROR,(e,d)=>{if(d.fatal)bad()});
   }
  }catch{bad()}
 }else{
  const src=embedSrc(s);
  box.innerHTML=bar+(src?`<div class="vid"><iframe src="${esc(src)}" title="${esc(s.name)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><p class="muted">If the video says it is unavailable, the broadcaster does not allow embedding or the stream is not live in your country.</p>`:'<p class="bad">That link cannot be played here. Paste a YouTube video link (watch, live or youtu.be) or a /channel/UC… link.</p>');
 }
 if(box.scrollIntoView)box.scrollIntoView({behavior:'smooth',block:'center'});
}
function streamChips(){
 const ch=streams.map((s,i)=>[s,i]).filter(([s])=>!s.match);
 $('#streamChips').innerHTML=ch.length?ch.map(([s,i])=>`<button class="chip" data-si="${i}">▶ ${esc(s.name)}</button>`).join(''):'<p class="muted">No always-on channels are set up yet. Licensed streams are listed in data/streams.json.</p>';
}
$('#watch').addEventListener('click',e=>{
 const p=e.target.closest('[data-si]');if(p)return playEntry(streams[+p.dataset.si]);
 if(e.target.closest('[data-close]'))return stopStream();
 if(e.target.closest('[data-again]'))playEntry(curEntry);
});
$('#watchForm').onsubmit=e=>{e.preventDefault();playEntry({name:'Official stream',kind:'iframe',src:ytSrc($('#watchQ').value)})};
$('#sourceGrid').innerHTML=SOURCES.map(([n,d,u])=>`<a class="card tile" href="${u}" target="_blank" rel="noopener"><h3>${esc(n)} ↗</h3><p>${esc(d)}</p></a>`).join('');
HOOKS.watch=async()=>{
 if(!streams.length){try{streams=(await getJSON('data/streams.json')).streams||[]}catch{streams=[]}}
 streamChips();watchMatches();
};
setInterval(()=>{if(on('watch')&&!document.hidden)watchMatches()},6e4);
