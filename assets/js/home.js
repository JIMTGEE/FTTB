/* Home: hero image, featured match, live cards, trending news, stars, stories */
const HERO_PICS=['Santiago Bernabéu Stadium','Old Trafford','Camp Nou','Wembley Stadium','Maracanã Stadium','Allianz Arena','Anfield','San Siro'];
const HOME_STORIES=['FIFA World Cup','Pelé','Diego Maradona','Maracanã Stadium','UEFA Champions League','Africa Cup of Nations'];
let homeN=[],homeS=[],homeStarsDone=false,heroDone=false;
const tl=t=>t.l?`<img class="tl" src="${esc(t.l)}" alt="${esc(t.n)}" loading="lazy">`:'<span class="tl ph">⚽</span>';
const stat=m=>m.state==='in'?'● LIVE '+m.det:m.state==='pre'?m.date.toLocaleString([],{weekday:'short',hour:'2-digit',minute:'2-digit'}):m.det;
const teams=m=>`<div class="mt"><div class="tm">${tl(m.h)}<span>${esc(m.h.n)}</span></div><div class="sc">${m.state==='pre'?'<small>vs</small>':esc(m.h.s)+'<i>:</i>'+esc(m.a.s)}</div><div class="tm">${tl(m.a)}<span>${esc(m.a.n)}</span></div></div>`;
const mini=m=>`<a class="mc" href="#live"><span class="lgn">${esc(m.lg)}</span>${teams(m)}<span class="st${m.state==='in'?' live':''}">${esc(stat(m))}</span></a>`;
async function homeScores(){
 const box=$('#homeScores'),f=$('#featured'),note=$('#homeScoresNote');
 try{
  await need('live');
  const{m,failed,total}=await getMatches(0,1,LEAGUES.slice(1));if(failed===total)throw 0;
  const all=[...new Map(m.map(x=>[x.id,x])).values()],day=new Date().toDateString();
  const today=all.filter(x=>x.date.toDateString()===day).sort((a,b)=>(b.state==='in')-(a.state==='in')||a.date-b.date);
  const next=all.filter(x=>x.state==='pre').sort((a,b)=>a.date-b.date).slice(0,4),list=today.length?today.slice(0,8):next;
  box.innerHTML=list.length?list.map(mini).join(''):'<div class="empty">No matches to show right now.</div>';
  note.textContent=today.length?(today.some(x=>x.state==='in')?'Live now and later today':'Today’s matches'):list.length?'No matches today. Here is what is next.':'';
  const fm=all.find(x=>x.state==='in')||next[0];
  f.innerHTML=fm?`<p class="meta">⚽ ${fm.state==='in'?'Live now':'Featured match'} · ${esc(fm.lg)}</p>${teams(fm)}<p class="stl${fm.state==='in'?' live':''}">${esc(stat(fm))}</p><a class="btn" href="#live">Open live scores</a>`:'<p class="meta">⚽ Featured match</p><p class="muted">No match to feature right now.</p><a class="btn alt" href="#live">See fixtures</a>';
 }catch{if(!box.querySelector('.mc'))box.innerHTML='<div class="empty">Unable to refresh scores. Trying again…</div>'}
}
async function homeNews(){
 try{homeN=await getNews();if(!homeN.length)throw 0;
  $('#homeNews').innerHTML=homeN.slice(0,4).map(newsCard).join('');$('#heroNews span').textContent=homeN[0].headline;
 }catch{if(!homeN.length)$('#homeNews').innerHTML=fail('Unable to load the news.')}
}
async function heroImage(){
 for(const t of shuffle(HERO_PICS).slice(0,3)){
  try{const p=await wiki(t),u=p.big||p.img;if(!u)continue;
   await new Promise((ok,no)=>{const im=new Image();im.onload=ok;im.onerror=no;im.src=u});
   $('#hero').style.setProperty('--hero-img','url("'+u.replace(/"/g,'%22')+'")');
   const cap=$('#heroCap');cap.textContent='📷 '+p.n;cap.href=p.url||'#';cap.hidden=false;heroDone=true;return;
  }catch{}
 }
}
async function homeStars(){
 const b=$('#homeStars');
 try{const p=(await loadGroup('Featured')).filter(x=>x.img);if(!p.length)throw 0;
  b.innerHTML=p.map(x=>`<a class="pc" href="#stars"><img src="${esc(x.img)}" data-fb="${esc(x.img2||'')}" alt="${esc(x.n)}" loading="lazy"><span>${esc(x.n)}</span></a>`).join('');homeStarsDone=true}
 catch{b.innerHTML=fail('Unable to load player photos.')}
}
async function homeStories(){
 const r=await Promise.allSettled(HOME_STORIES.map(t=>wiki(t)));homeS=r.filter(x=>x.status==='fulfilled').map(x=>x.value);
 $('#homeStories').innerHTML=homeS.length?storyCards(homeS):fail('Unable to load stories.');
}
bindList($('#homeNews'),()=>homeN,openNews);bindList($('#homeStories'),()=>homeS,readStory);
HOOKS.home=()=>{homeScores();homeNews();if(!heroDone)heroImage();if(!homeStarsDone)homeStars();if(!homeS.length)homeStories()};
setInterval(()=>{if(on('home')&&!document.hidden)homeScores()},15e3);
setInterval(()=>{if(on('home')&&!document.hidden)homeNews()},3e5);
