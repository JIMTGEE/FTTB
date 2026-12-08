/* Stars: groups load on demand from data/players.json */
const GROUPS=['Current stars','Legends','Africa','Ghana','Women’s football'];let grp=GROUPS[0];
const starCard=s=>{const f=favs.includes(s.n);return `<article class="card media star"><div class="pic">${s.img?`<img loading="lazy" src="${esc(s.img)}" data-fb="${esc(s.img2||'')}" alt="${esc(s.n)}">`:`<div class="ph">${esc(s.n[0])}</div>`}<button class="fav" data-n="${esc(s.n)}" aria-pressed="${f}" aria-label="Favourite ${esc(s.n)}">${f?'♥':'♡'}</button></div><div class="body"><h3>${esc(s.n)}</h3><p class="meta">${esc(s.desc)}</p><p>${esc(s.bio)}</p><button data-story="${esc(s.t)}">Read the story</button></div></article>`};
function renderStars(){
 const q=$('#starSearch').value.trim().toLowerCase();
 let list=onlyFav?people.filter(s=>favs.includes(s.n)):byGroup[grp]||[];
 if(q)list=people.filter(s=>(s.n+' '+s.desc+' '+s.bio).toLowerCase().includes(q));
 $('#starGrid').innerHTML=list.map(starCard).join('')||`<p class="muted">${q?'No players match. Press Enter to search the web for this player.':onlyFav?'No favourites yet. Tap ♡ on a player.':'Unable to load players. Check your internet connection.'}</p>`;
 $('#starCount').textContent=list.length?list.length+' players':'';
}
async function findStar(q){
 const n=$('#starNote');n.textContent='Searching Wikipedia…';
 try{const r=await(await fetch('https://en.wikipedia.org/w/api.php?action=opensearch&format=json&origin=*&limit=1&search='+encodeURIComponent(q+' footballer'))).json();
  const p=await wiki(r[1][0]);if(!people.some(x=>x.n===p.n))people.unshift(p);$('#starSearch').value=p.n;n.textContent='Found '+p.n+'.';renderStars();
 }catch{n.textContent='No player found. Try the full name.'}
}
async function loadStars(){
 chips($('#starGroups'),GROUPS,grp,g=>{grp=g;onlyFav=false;$('#favOnly').setAttribute('aria-pressed',false);$('#starSearch').value='';loadStars()});
 if(!(byGroup[grp]||[]).length){$('#starGrid').innerHTML='<p class="muted">Loading players…</p>';try{await loadGroup(grp)}catch{}}
 renderStars();
}
$('#starSearch').oninput=renderStars;
$('#starSearch').onchange=()=>{const q=$('#starSearch').value.trim();if(q.length>2&&!$$('#starGrid article').length)findStar(q)};
$('#favOnly').onclick=e=>{onlyFav=!onlyFav;e.currentTarget.setAttribute('aria-pressed',onlyFav);renderStars()};
$('#starGrid').onclick=e=>{
 const sb=e.target.closest('[data-story]');if(sb)return readStory(people.find(p=>p.t===sb.dataset.story));
 const b=e.target.closest('.fav');if(!b)return;const n=b.dataset.n;favs=favs.includes(n)?favs.filter(x=>x!==n):[...favs,n];store.set('favs',favs);renderStars();
};
HOOKS.stars=loadStars;
