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
  chips($('#viewChips'),['Live & today','Upcoming','Results','Calendar'],view,v=>{view=v;loadScores()});
  renderControls();
  box.innerHTML='<p class="muted">Loading matches…</p>';
 }
 if(view==='Calendar')return loadCalendar(quiet);
 const ids=lg==='All leagues'?LEAGUES.slice(1):ALL.filter(l=>l[0]===lg),[a,b]={'Live & today':[0,0],Upcoming:[0,6],Results:[-3,0]}[view];
 const{m,failed,total}=await getMatches(a,b,ids);
 const list=[...new Map(m.map(x=>[x.id,x])).values()].filter(x=>view==='Upcoming'?x.state==='pre':view==='Results'?x.state==='post':true)
  .sort((p,q)=>view==='Results'?q.date-p.date:view==='Live & today'?(q.state==='in')-(p.state==='in')||p.date-q.date:p.date-q.date);
 const by={};list.forEach(x=>(by[x.lg]??=[]).push(x));
 box.innerHTML=Object.entries(by).map(([n,ms])=>`<h3 style="color:var(--gold);margin-top:16px">${esc(n)}</h3>`+ms.map(row).join('')).join('')
  ||`<p class="muted">${failed===total?'Unable to refresh. Trying again…':'No '+(view==='Upcoming'?'upcoming games':'matches')+' found for this selection.'}</p>`;
 if(failed===total)setTimeout(()=>on('live')&&loadScores(true),6000);
 $('#scoreNote').textContent='Updated '+new Date().toLocaleTimeString()+(failed?` · ${failed} league feed(s) unavailable`:'')+' · Data: ESPN public feeds. Live view refreshes every 15 seconds.';
}
HOOKS.live=async()=>{await loadAll();loadScores()};
setInterval(()=>{if(on('live')&&view==='Live & today'&&!document.hidden)loadScores(true)},15000);


/* ---------- All competitions (data/leagues.json) and the calendar view ---------- */
let ALL=LEAGUES.slice(1).map(l=>[l[0],l[1],'International']),REGIONS=[],allLoaded=false,calDate=new Date().toLocaleDateString('en-CA'),calRegion='All';
async function loadAll(){
 if(allLoaded)return;allLoaded=true;
 try{const j=await getJSON('data/leagues.json');if(j.leagues&&j.leagues.length){ALL=j.leagues;REGIONS=j.regions||[]}}catch{allLoaded=false}
}
const shiftDay=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA')};
function renderControls(){
 const cal=view==='Calendar',sel=$('#lgSel');
 $('#lgRow').hidden=cal;$('#calBar').hidden=!cal;
 if(!cal){
  const opt=l=>`<option value="${esc(l[0])}">${esc(l[0])}</option>`;
  sel.innerHTML='<option value="All leagues">All top competitions</option>'+(REGIONS.length?REGIONS.map(r=>`<optgroup label="${esc(r)}">${ALL.filter(l=>l[2]===r).map(opt).join('')}</optgroup>`).join(''):ALL.map(opt).join(''));
  sel.value=lg;sel.onchange=()=>{lg=sel.value;loadScores()};return;
 }
 const b=$('#calBar');
 b.innerHTML=`<button class="alt" data-d="-1" aria-label="Previous day">◀</button><input type="date" id="calDate" value="${calDate}" aria-label="Choose a date"><button class="alt" data-d="1" aria-label="Next day">▶</button><button class="alt" data-d="0">Today</button><div class="tools" id="calRegions" role="group" aria-label="Region"></div>`;
 chips($('#calRegions'),['All',...REGIONS],calRegion,r=>{calRegion=r;loadScores()});
 b.onclick=e=>{const x=e.target.closest('button[data-d]');if(!x)return;const d=+x.dataset.d;calDate=d?shiftDay(calDate,d):new Date().toLocaleDateString('en-CA');loadScores()};
 $('#calDate').onchange=e=>{if(e.target.value){calDate=e.target.value;loadScores()}};
}
async function loadCalendar(quiet){
 const box=$('#scores'),d=calDate.replace(/-/g,'');
 if(quiet&&calDate!==new Date().toLocaleDateString('en-CA'))return;
 const ids=ALL.filter(l=>calRegion==='All'||l[2]===calRegion);let done=0,ok=0;const found=[];
 const render=()=>{
  const list=[...new Map(found.map(x=>[x.id,x])).values()].sort((p,q)=>(q.state==='in')-(p.state==='in')||p.date-q.date),by={};list.forEach(x=>(by[x.lg]??=[]).push(x));
  const day=new Date(calDate+'T12:00:00').toLocaleDateString([],{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  box.innerHTML=(done<ids.length?`<p class="muted">Loading competitions… ${done}/${ids.length}</p>`:`<p class="muted">${list.length} matches on ${esc(day)}</p>`)
   +Object.entries(by).map(([n,ms])=>`<h3 style="color:var(--gold);margin-top:16px">${esc(n)}</h3>`+ms.map(row).join('')).join('')
   +(done===ids.length&&!list.length?`<p class="muted">${ok?'No matches found for this day.':'Unable to refresh. Trying again…'}</p>`:'');
 };
 if(!quiet)render();
 await Promise.allSettled(ids.map(([n,id])=>fetchLeague(id,d).then(ev=>{ok++;found.push(...ev.map(e=>norm(e,n)))}).catch(()=>{}).finally(()=>{done++;if((!quiet&&done%8===0)||done===ids.length)render()})));
 $('#scoreNote').textContent='Updated '+new Date().toLocaleTimeString()+` · ${ok} of ${ids.length} competitions answered · Data: ESPN public feeds`;
 if(!ok)setTimeout(()=>on('live')&&view==='Calendar'&&loadScores(true),6000);
}
setInterval(()=>{if(on('live')&&view==='Calendar'&&!document.hidden)loadScores(true)},6e4);
