/* Profile: scores and favourites saved on this device */
HOOKS.profile=()=>{
 const st=[['Quiz best',(store.get('best-quiz',0))+' / 20'],['Shootouts won',store.get('best-pk',0)],['Keeper best',store.get('best-keeper',0)+' saves'],['Guess best',store.get('best-guess',0)+' pts']];
 $('#pfStats').innerHTML=st.map(([a,b])=>`<div class="card"><p class="meta">${a}</p><h3>${b}</h3></div>`).join('');
 const f=store.get('favs',[]);
 $('#pfFavs').innerHTML=f.length?f.map(n=>`<a class="chip" href="#stars" style="text-decoration:none">♥ ${esc(n)}</a>`).join(''):'<p class="muted">No favourites yet. Tap ♡ on a player in Stars.</p>';
};
$('#pfClear').onclick=()=>{if(confirm('Clear all scores and favourites saved on this device?')){Object.keys(localStorage).filter(k=>k.startsWith('fttb-')).forEach(k=>localStorage.removeItem(k));favs=[];toast('Saved data cleared.');HOOKS.profile()}};
