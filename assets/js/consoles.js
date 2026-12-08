const GAMES=[ // [name, description, url, link label, platform, Wikipedia title (for cover art)]
 ['EA SPORTS FC 27','The latest EA SPORTS FC game.','https://www.ea.com/games/ea-sports-fc','EA SPORTS FC website','Console & PC','EA Sports FC 27'],
 ['EA SPORTS FC 26','Football gameplay, clubs and competitions.','https://www.ea.com/games/ea-sports-fc','EA SPORTS FC website','Console & PC','EA Sports FC 26'],
 ['eFootball','The free-to-play football game.','https://www.konami.com/efootball/','eFootball website','Console & PC','EFootball'],
 ['Dream League Soccer','Build your team and compete in matches.','https://www.ftgames.com/','First Touch Games','Mobile','Dream League Soccer'],
 ['EA SPORTS FC Mobile','Football action on your phone.','https://www.ea.com/games/ea-sports-fc/fc-mobile','FC Mobile website','Mobile','EA Sports FC Mobile'],
 ['Football Manager','Manage a club and make the big decisions.','https://www.footballmanager.com/','Football Manager website','Console & PC','Football Manager (series)'],
 ['Rocket League','Fast-paced cars-meet-football action.','https://www.rocketleague.com/','Rocket League website','Console & PC','Rocket League'],
 ['New Star Soccer','Live a football career.','https://www.newstargames.com/','New Star Games','Mobile','New Star Soccer']];
/* ---------- Games (cover art loaded from Wikipedia) ---------- */
let gameTag='All',gameArt={};
function renderGames(){
 chips($('#gameChips'),['All',...new Set(GAMES.map(g=>g[4]))],gameTag,t=>{gameTag=t;renderGames()});
 $('#gameGrid').innerHTML=GAMES.filter(g=>gameTag==='All'||g[4]===gameTag).map(([n,d,u,l,t,w])=>{const a=gameArt[w];
  return `<article class="card game"><div class="pic">${a&&a.img?`<img loading="lazy" src="${esc(a.img)}" alt="${esc(n)} cover art">`:'<div class="ph">🎮</div>'}<span class="badge">${esc(t)}</span></div><h3 style="margin-top:12px">${esc(n)}</h3><p>${esc(d)}</p><a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${esc(l)} ↗</a></article>`}).join('');
}
async function loadGames(){const r=await Promise.allSettled(GAMES.map(g=>wiki(g[5])));r.forEach((x,i)=>{if(x.status==='fulfilled')gameArt[GAMES[i][5]]=x.value});renderGames()}

HOOKS.videogames=()=>{renderGames();if(!Object.keys(gameArt).length)loadGames()};
