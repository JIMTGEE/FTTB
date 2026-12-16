/* FTTB service worker: offline app shell + cached Wikipedia/ESPN content. Bump V when you deploy changes. */
const V='fttb-v5',SHELL=["./", "assets/css/style.css", "assets/icons/favicon.svg", "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/js/consoles.js", "assets/js/core.js", "assets/js/games.js", "assets/js/home.js", "assets/js/learn.js", "assets/js/live.js", "assets/js/music.js", "assets/js/news.js", "assets/js/penalty.js", "assets/js/profile.js", "assets/js/qr.js", "assets/js/quiz.js", "assets/js/stars.js", "assets/js/vendor/qrcode.js", "assets/js/watch.js", "data/leagues.json", "data/players.json", "data/quiz.json", "data/streams.json", "index.html", "manifest.json"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const put=async(r,res)=>{if(res&&(res.ok||res.type==='opaque')){const c=await caches.open(V);c.put(r,res.clone())}return res};
const netFirst=async r=>{try{return await put(r,await fetch(r))}catch{return (await caches.match(r))||(r.mode==='navigate'?caches.match('index.html'):Response.error())}};
const swr=async r=>{const hit=await caches.match(r),net=fetch(r).then(x=>put(r,x)).catch(()=>hit);return hit||net};
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;
 const u=new URL(r.url);if(/audius|youtube|\.mp3|\.m4a|\/stream|\.m3u8|\.m4s|\.ts(\?|$)/.test(u.href))return;
 const same=u.origin===location.origin,ext=/(^|\.)(wikipedia\.org|wikimedia\.org|espn\.com|espncdn\.com)$/.test(u.hostname);
 if(!same&&!ext)return;
 e.respondWith(r.mode==='navigate'||/espn\.com$/.test(u.hostname)||/\.json$/.test(u.pathname)?netFirst(r):swr(r));
});
