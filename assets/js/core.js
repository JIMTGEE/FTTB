/* FTTB core: config, helpers, shared data, router, PWA hooks. Feature scripts load on demand (see MODS). */
'use strict';
const CONFIG={siteUrl:'https://fttb-zuag.onrender.com',music:'Lamine Ballon DOR Vini Jr.m4a',quizLength:20,contactEmail:'',desc:'FTTB – Football To The Best: live football scores, news, stories, player profiles, quizzes and games.'};
/* ---------- Helpers ---------- */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem('fttb-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('fttb-'+k,JSON.stringify(v))}catch{}}};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const fmtDate=d=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
const age=d=>{const n=new Date(),b=new Date(d);let a=n.getUTCFullYear()-b.getUTCFullYear();if(n.getUTCMonth()<b.getUTCMonth()||(n.getUTCMonth()===b.getUTCMonth()&&n.getUTCDate()<b.getUTCDate()))a--;return a};
const chips=(el,items,cur,cb)=>{el.innerHTML=items.map(i=>`<button class="chip" aria-pressed="${i===cur}">${esc(i)}</button>`).join('');el.onclick=e=>{const b=e.target.closest('.chip');if(b)cb(b.textContent)}};

/* Broken images become initials instead of a broken icon */
document.addEventListener('error',e=>{const i=e.target;if(i.tagName!=='IMG'||!i.getAttribute('src'))return;
 const fb=i.getAttribute('data-fb');if(fb&&i.getAttribute('src')!==fb){i.setAttribute('src',fb);i.removeAttribute('data-fb');return}
 if(!i.alt)return i.remove();
 const d=document.createElement('div');d.className='ph '+i.className;d.setAttribute('role','img');d.setAttribute('aria-label',i.alt);d.textContent=i.closest('.wide')?'⚽':i.alt.split(' ').map(w=>w[0]).join('').slice(0,2);i.replaceWith(d)},true);


/* ---------- Shared data & UI pieces ---------- */
const ESPN='https://site.api.espn.com/apis/site/v2/sports/soccer/',NEWS_FEEDS=['uefa.champions','eng.1','esp.1','ita.1','ger.1','fra.1','caf.nations'];
const HOOKS={},loaded={};
const dlg=$('#reader');
const ago=d=>{const m=(Date.now()-new Date(d))/6e4|0;return isNaN(m)?'':m<60?m+' min ago':m<1440?(m/60|0)+' h ago':new Date(d).toLocaleDateString()};
$('#rdClose').onclick=()=>dlg.close();dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
function openReader(o){
 $('#rdTitle').textContent=o.t;$('#rdMeta').textContent=o.meta||'';$('#rdPic').innerHTML=o.img?`<img src="${esc(o.img)}" alt="${esc(o.t)}">`:'';
 $('#rdBody').innerHTML=o.html;$('#rdLink').innerHTML=o.link?`<a href="${esc(o.link)}" target="_blank" rel="noopener">${esc(o.label)}</a>`:'';
 dlg.showModal();dlg.scrollTop=0;
}
async function readStory(p){
 openReader({t:p.n,meta:p.desc,img:p.img,html:'<p class="muted">Loading the full article…</p>',link:p.url,label:'Open on Wikipedia ↗'});
 try{
  const j=await(await fetch('https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&redirects=1&format=json&origin=*&titles='+encodeURIComponent(p.t||p.n))).json();
  let out='',n=0;
  for(const line of (Object.values(j.query.pages)[0].extract||'').split('\n')){
   const h=line.match(/^=+\s*(.+?)\s*=+$/);
   if(h){if(/^(See also|References|External links|Notes|Further reading|Bibliography|Sources|Footnotes)$/i.test(h[1]))break;out+=`<h3>${esc(h[1])}</h3>`}
   else if(line.trim()){out+=`<p>${esc(line)}</p>`;n+=line.length}
   if(n>24000){out+='<p class="muted">Article shortened here. Use the link below for the rest.</p>';break}
  }
  $('#rdBody').innerHTML=out||'<p>No text available.</p>';
 }catch{$('#rdBody').innerHTML='<p class="bad">Could not load the article. Check your internet connection.</p>'}
}

const WIKI='https://en.wikipedia.org/api/rest_v1/page/summary/';
let people=[],favs=store.get('favs',[]),onlyFav=false;
async function wiki(t){
 const r=await fetch(WIKI+encodeURIComponent(t.replace(/ /g,'_')));if(!r.ok)throw 0;const d=await r.json();if(d.type==='disambiguation')throw 0;
 const o=d.originalimage,th=d.thumbnail,small=th&&th.source,mid=o&&o.width<=900?o.source:small&&small.replace(/\/\d+px-/,'/500px-');
 return{n:d.title.replace(/\s*\(.*?\)\s*$/,''),t:d.title,desc:d.description||'',img:mid,img2:small,big:o&&o.width>=1400&&small?small.replace(/\/\d+px-/,'/960px-'):(o&&o.source),bio:(d.extract||'').split('. ').slice(0,2).join('. ').replace(/\.?$/,'.'),url:d.content_urls&&d.content_urls.desktop.page};
}
async function getJSON(u){const r=await fetch(u);if(!r.ok)throw new Error(u);return r.json()}
let PL=null;const byGroup={};
async function loadGroup(g){ // groups come from data/players.json and load on demand
 if((byGroup[g]||[]).length)return byGroup[g];
 PL=PL||await getJSON('data/players.json');
 const r=await Promise.allSettled((PL[g]||[]).map(t=>wiki(t)));
 byGroup[g]=r.filter(x=>x.status==='fulfilled').map(x=>x.value);
 byGroup[g].forEach(p=>{if(!people.some(x=>x.n===p.n))people.push(p)});
 return byGroup[g];
}
async function loadPeople(){await Promise.all([loadGroup('Current stars'),loadGroup('Legends')]);return people}
let newsCache={t:0,d:[]};
async function getNews(){ // refreshed every 5 minutes
 if(Date.now()-newsCache.t<3e5&&newsCache.d.length)return newsCache.d;
 const r=await Promise.allSettled(NEWS_FEEDS.map(l=>fetch(`${ESPN}${l}/news?limit=12`).then(x=>x.json()))),seen=new Set();
 const d=r.flatMap(x=>x.status==='fulfilled'?x.value.articles||[]:[]).filter(a=>a.headline&&!seen.has(a.headline)&&seen.add(a.headline)).sort((a,b)=>new Date(b.published)-new Date(a.published)).slice(0,30);
 if(d.length)newsCache={t:Date.now(),d};return newsCache.d;
}
const fail=m=>`<p class="bad">${esc(m)}</p><button data-retry>Try again</button>`;
const newsCard=(a,i)=>`<article class="card media"><div class="pic wide">${a.images&&a.images[0]?`<img loading="lazy" src="${esc(a.images[0].url)}" alt="${esc(a.headline)}">`:'<div class="ph">⚽</div>'}</div><div class="body"><p class="meta">${esc(ago(a.published))}</p><h3>${esc(a.headline)}</h3><p>${esc(a.description||'')}</p><button data-i="${i}">Read here</button></div></article>`;
const storyCards=a=>a.map((s,i)=>`<article class="card media"><div class="pic wide">${s.img?`<img loading="lazy" src="${esc(s.img)}" data-fb="${esc(s.img2||'')}" alt="${esc(s.n)}">`:'<div class="ph">⚽</div>'}</div><div class="body"><h3>${esc(s.n)}</h3><p class="meta">${esc(s.desc)}</p><p>${esc(s.bio)}</p><button data-i="${i}">Read the full article</button></div></article>`).join('');
const openNews=a=>openReader({t:a.headline,meta:ago(a.published)+' · ESPN',img:a.images&&a.images[0]&&a.images[0].url,html:`<p>${esc(a.description||'')}</p>`,link:a.links&&a.links.web&&a.links.web.href,label:'Continue to the full story on ESPN ↗'});
const bindList=(el,get,fn)=>{el.onclick=e=>{const b=e.target.closest('button[data-i]');if(b){const x=get()[+b.dataset.i];if(x)fn(x)}}};
const toast=(m,ms=3000)=>{const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),ms)};

/* ---------- Navigation & router ---------- */
const NAV=[['home','🏠','Home'],['live','⚽','Live'],['watch','📺','Watch'],['news','📰','News'],['games','🎮','Games'],['stars','⭐','Stars'],['stories','📖','Stories'],['learn','🎓','Learn'],['music','🎵','Music'],['qr','📱','QR'],['about','ℹ️','About']];
const BOTTOM=[['home','🏠','Home'],['live','⚽','Live'],['news','📰','News'],['games','🎮','Games'],['profile','👤','Profile']];
const links=(a,f)=>a.map(([id,i,l])=>`<a href="#${id}" data-nav="${id}">${f(i,l)}</a>`).join('');
$('#topnav').innerHTML=links(NAV.filter(x=>!/^(learn|music|about)$/.test(x[0])),(i,l)=>i+' '+l);
$('#drawer').innerHTML=links([...NAV,['profile','👤','Profile']],(i,l)=>i+' '+l);
$('#bottomnav').innerHTML=links(BOTTOM,(i,l)=>`<b>${i}</b>${l}`);
const MODS={home:'home',live:'live',watch:'watch',news:'news',stories:'news',stars:'stars',penalty:'penalty',quiz:'quiz',keeper:'games',guess:'games',videogames:'consoles',music:'music',learn:'learn',qr:'qr',profile:'profile'};
const pages=$$('.page');
const need=n=>loaded[n]||(loaded[n]=new Promise((ok,no)=>{const s=document.createElement('script');s.src='assets/js/'+n+'.js';s.onload=ok;s.onerror=()=>{delete loaded[n];no(new Error(n))};document.head.appendChild(s)}));
const on=id=>{const e=document.getElementById(id);return !!e&&!e.hidden};
const curId=()=>{const e=document.getElementById(location.hash.slice(1));return e&&e.classList.contains('page')?e.id:'home'};
async function run(id){
 try{if(MODS[id])await need(MODS[id]);if(HOOKS[id])await HOOKS[id]()}
 catch{const el=document.getElementById(id);if(el&&!el.querySelector('.err'))el.insertAdjacentHTML('beforeend','<div class="err">'+fail('Unable to load this page. Check your connection.')+'</div>')}
}
const setNav=o=>{$('#drawer').classList.toggle('open',o);$('#scrim').classList.toggle('show',o);$('#menuBtn').setAttribute('aria-expanded',o)};
$('#menuBtn').onclick=()=>setNav(!$('#drawer').classList.contains('open'));$('#scrim').onclick=()=>setNav(false);
function route(){
 const id=curId(),cur=document.getElementById(id);
 pages.forEach(p=>p.hidden=p!==cur);
 const g=cur.dataset.group||id;
 $$('[data-nav]').forEach(a=>a.dataset.nav===g?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 document.title=id==='home'?'FTTB | Football To The Best':cur.dataset.label+' | FTTB';
 $('meta[name=description]').content=cur.dataset.desc||CONFIG.desc;
 setNav(false);scrollTo(0,0);run(id);
}
HOOKS.games=()=>$$('[data-best]').forEach(e=>{const v=store.get(e.dataset.best,0);e.textContent=v?'Your best: '+v:'Not played yet'});
document.addEventListener('click',e=>{if(e.target.closest('[data-retry]')){$$('.err').forEach(x=>x.remove());run(curId())}});
addEventListener('hashchange',route);
addEventListener('keydown',e=>{
 if(e.key==='Escape')return setNav(false);
 if(e.target.matches('input,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(on('penalty')&&typeof pkKey==='function'){if(pkKey(e))e.preventDefault()}
 else if(on('quiz')&&typeof answer==='function'){const b=$$('#qOpts button')[+e.key-1];if(b)answer(b)}
 else if(on('keeper')&&typeof kKey==='function')kKey(e);
});

/* ---------- Offline notices, install prompt, service worker ---------- */
addEventListener('offline',()=>toast('You are offline. Saved content still works.',5000));
addEventListener('online',()=>{toast('Back online.');run(curId())});
let deferred;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$$('.installBtn').forEach(b=>b.hidden=false)});
addEventListener('appinstalled',()=>{toast('FTTB installed!');$$('.installBtn').forEach(b=>b.hidden=true)});
document.addEventListener('click',e=>{if(e.target.closest('.installBtn')&&deferred){deferred.prompt();deferred=null}});
$$('.iosHint').forEach(x=>x.hidden=!(/iphone|ipad|ipod/i.test(navigator.userAgent)&&!navigator.standalone));
if(CONFIG.contactEmail)$('#contact').innerHTML=`<a href="mailto:${esc(CONFIG.contactEmail)}">${esc(CONFIG.contactEmail)}</a>`;else $('#contactBox').hidden=true;
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
route();
