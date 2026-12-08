/* ---------- Music (your song + full-length free tracks from Audius) ---------- */
const AUD='https://api.audius.co/v1/tracks',APP='app_name=FTTB',MOODS=['Football','Soccer','World Cup','Stadium','Goal','Champions','Afrobeats','Hype'];
let tracks=[{t:'FTTB anthem',a:'Your own song file',src:encodeURI(CONFIG.music),art:''}],cur=0,aq='Football',aoff=0;const au=$('#audio');
const mmss=s=>s?(s/60|0)+':'+String(s%60|0).padStart(2,'0'):'';
async function audius(q,off){
 const j=await(await fetch(`${AUD}/search?${APP}&limit=30&offset=${off}&query=${encodeURIComponent(q)}`)).json();
 return(j.data||[]).filter(x=>x.is_streamable!==false).map(x=>({t:x.title,a:(x.user&&x.user.name)||'',src:`${AUD}/${x.id}/stream?${APP}`,art:(x.artwork&&(x.artwork['150x150']||x.artwork['480x480']))||'',d:x.duration}));
}
function renderSongs(){
 $('#songs').innerHTML=tracks.map((s,i)=>`<li><button class="song" data-i="${i}" aria-current="${i===cur}">${s.art?`<img src="${esc(s.art)}" alt="">`:'🎵'}<span><b>${esc(s.t)}</b><br><small>${esc(s.a)} ${mmss(s.d)}</small></span></button></li>`).join('');
 chips($('#songChips'),MOODS,aq,m=>loadSongs(m));
}
async function loadSongs(q=aq,more){
 const note=$('#musicNote');note.textContent='Loading songs…';
 if(!more){tracks=tracks.slice(0,1);aoff=0;cur=0}aq=q;
 try{
  const r=await audius(q,aoff),have=new Set(tracks.map(x=>x.src));tracks.push(...r.filter(x=>!have.has(x.src)));aoff+=30;$('#songMore').hidden=r.length<30;
  note.textContent=tracks.length>1?`${tracks.length-1} free full-length tracks for “${q}”. Tap one to play.`:'No tracks found. Try another search.';
 }catch{note.textContent='Could not reach the music service. Check your internet connection.'}
 renderSongs();
}
function play(i){cur=i;au.src=tracks[i].src;au.play().catch(()=>{});renderSongs()}
$('#songs').onclick=e=>{const b=e.target.closest('.song');if(b)play(+b.dataset.i)};
$('#songMore').onclick=()=>loadSongs(aq,true);
$('#songForm').onsubmit=e=>{e.preventDefault();loadSongs($('#songQ').value.trim())};
au.onended=()=>play((cur+1)%tracks.length);
au.onerror=()=>{if(au.getAttribute('src'))$('#musicNote').textContent=cur?'That track could not be played. Try another one.':'Song not found. Put "'+CONFIG.music+'" in the same folder as this page.'};
$('#ytForm').onsubmit=e=>{e.preventDefault();const m=$('#ytQ').value.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
 $('#ytBox').innerHTML=m?`<div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/${m[1]}" title="YouTube player" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`:'<p class="bad">That does not look like a YouTube link.</p>';if(m)au.pause()};


HOOKS.music=()=>{renderSongs();if(tracks.length<2)loadSongs()};
