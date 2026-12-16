/* ---------- Live scores & fixtures (ESPN public feeds, no API key) ---------- */
const LEAGUES=[['All leagues',''],['Champions League','uefa.champions'],['Europa League','uefa.europa'],['Premier League','eng.1'],['La Liga','esp.1'],['Serie A','ita.1'],['Bundesliga','ger.1'],['Ligue 1','fra.1'],['Saudi Pro League','ksa.1'],['MLS (USA)','usa.1'],['AFCON','caf.nations'],['World Cup','fifa.world']];
let view='Live & today',lg='All leagues';const cache={};
const loc=d=>d.toLocaleDateString('en-CA').replace(/-/g,''),addDays=n=>new Date(Date.now()+n*864e5);
async function fetchLeague(id,d){
 const k=id+d,c=cache[k];if(c&&Date.now()-c.t<(d===loc(new Date())?14e3:36e5))return c.d;
 const r=await fetch(`${ESPN}${id}/scoreboard?limit=100&dates=${d}`);if(!r.ok)throw 0;
 const ev=(await r.json()).events||[];cache[k]={t:Date.now(),d:ev};return ev;
}
const norm=(e,l)=>{const c=e.competitions[0],[h,a]=['home','away'].map(s=>c.competitors.find(x=>x.homeAway===s)),t=x=>({n:x.team.displayName,s:x.score??'-',l:x.team.logo});return{id:e.id,lg:l,date:new Date(e.date),state:e.status.type.state,det:e.status.type.shortDetail,h:t(h),a:t(a),bc:[...new Set([...(c.broadcasts||[]).flatMap(b=>b.names||[]),...(c.geoBroadcasts||[]).map(b=>b.media&&b.media.shortName).filter(Boolean)])]}};
async function getMatches(a,b,ids){ // a, b = day offsets from today
 const days=[];for(let i=a;i<=b;i++)days.push(loc(addDays(i)));
 const r=await Promise.allSettled(ids.flatMap(([n,id])=>days.map(d=>fetchLeague(id,d).then(ev=>ev.map(e=>norm(e,n))))));
 return{m:r.flatMap(x=>x.status==='fulfilled'?x.value:[]),failed:r.filter(x=>x.status==='rejected').length,total:r.length};
}
const logo=t=>t.l?`<img class="lg" src="${esc(t.l)}" alt="" loading="lazy">`:'';
function row(m){
 const live=m.state==='in',t=m.date.toLocaleString([],{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
 return `<div class="match"><span>${logo(m.h)}${esc(m.h.n)}</span><b>${m.state==='pre'?'vs':esc(m.h.s)+' : '+esc(m.a.s)}</b><span>${esc(m.a.n)}${logo(m.a)}</span><small class="${live?'live':''}">${live?'● LIVE · '+esc(m.det):m.state==='pre'?t:esc(m.det)+' · '+t}</small>${m.bc&&m.bc.length?`<small class="bc">📺 ${esc(m.bc.join(', '))}</small>`:''}</div>`;
}
async function loadScores(quiet){
 const box=$('#scores');
 if(!quiet){
  chips($('#viewChips'),['Live & today','Upcoming','Results'],view,v=>{view=v;loadScores()});
  chips($('#lgChips'),LEAGUES.map(l=>l[0]),lg,l=>{lg=l;loadScores()});
  box.innerHTML='<p class="muted">Loading matches…</p>';
 }
 const ids=lg==='All leagues'?LEAGUES.slice(1):LEAGUES.filter(l=>l[0]===lg),[a,b]={'Live & today':[0,0],Upcoming:[0,6],Results:[-3,0]}[view];
 const{m,failed,total}=await getMatches(a,b,ids);
 const list=[...new Map(m.map(x=>[x.id,x])).values()].filter(x=>view==='Upcoming'?x.state==='pre':view==='Results'?x.state==='post':true)
  .sort((p,q)=>view==='Results'?q.date-p.date:view==='Live & today'?(q.state==='in')-(p.state==='in')||p.date-q.date:p.date-q.date);
 const by={};list.forEach(x=>(by[x.lg]??=[]).push(x));
 box.innerHTML=Object.entries(by).map(([n,ms])=>`<h3 style="color:var(--gold);margin-top:16px">${esc(n)}</h3>`+ms.map(row).join('')).join('')
  ||`<p class="muted">${failed===total?'Unable to refresh. Trying again…':'No '+(view==='Upcoming'?'upcoming games':'matches')+' found for this selection.'}</p>`;
 if(failed===total)setTimeout(()=>on('live')&&loadScores(true),6000);
 $('#scoreNote').textContent='Updated '+new Date().toLocaleTimeString()+(failed?` · ${failed} league feed(s) unavailable`:'')+' · Data: ESPN public feeds. Live view refreshes every 15 seconds.';
}
HOOKS.live=()=>loadScores();
setInterval(()=>{if(on('live')&&view==='Live & today'&&!document.hidden)loadScores(true)},15000);

