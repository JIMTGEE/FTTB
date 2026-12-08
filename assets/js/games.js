/* Goalkeeper challenge + Guess the footballer */
const kc=$('#kcv'),kx=kc.getContext('2d'),KW=360,KH=480;
const KG={x:180,score:0,lives:3,lvl:1,shots:[],over:true,spawn:0,flash:0,best:store.get('best-keeper',0)};
const kClamp=v=>Math.max(45,Math.min(KW-45,v));
function kStart(){Object.assign(KG,{x:180,score:0,lives:3,lvl:1,shots:[],over:false,spawn:performance.now()+700});$('#kMsg').textContent='Drag left and right to save every shot!'}
const kSet=e=>{const r=kc.getBoundingClientRect();KG.x=kClamp((e.clientX-r.left)*KW/r.width)};
kc.onpointerdown=e=>{if(KG.over)kStart();kSet(e)};kc.onpointermove=e=>{if(!KG.over)kSet(e)};
function kKey(e){if(e.key===' '&&KG.over){e.preventDefault();return kStart()}const d={ArrowLeft:-30,ArrowRight:30}[e.key];if(d){KG.x=kClamp(KG.x+d);e.preventDefault()}}
function kLoop(t){
 if(on('keeper')){
  const g=kx.createLinearGradient(0,0,0,KH);g.addColorStop(0,'#0c3b1c');g.addColorStop(1,'#1b8a43');kx.fillStyle=g;kx.fillRect(0,0,KW,KH);
  kx.strokeStyle='#ffffff30';kx.lineWidth=1;kx.beginPath();for(let i=40;i<=320;i+=14){kx.moveTo(i,60);kx.lineTo(i,150)}for(let j=60;j<=150;j+=14){kx.moveTo(40,j);kx.lineTo(320,j)}kx.stroke();
  kx.strokeStyle='#fff';kx.lineWidth=5;kx.beginPath();kx.moveTo(40,150);kx.lineTo(40,60);kx.lineTo(320,60);kx.lineTo(320,150);kx.stroke();
  if(!KG.over){
   if(t>KG.spawn){const dur=Math.max(600,1500-KG.lvl*110);KG.shots.push({t0:t,dur,tx:60+Math.random()*240});KG.spawn=t+dur*.85+250}
   KG.shots=KG.shots.filter(s=>{
    if(t-s.t0<s.dur)return true;
    if(Math.abs(KG.x-s.tx)<44){KG.score++;KG.lvl=1+(KG.score/5|0);KG.flash=t+250;if(KG.score>KG.best){KG.best=KG.score;store.set('best-keeper',KG.best)}}
    else if(--KG.lives<=0){KG.over=true;$('#kMsg').textContent=`Game over! You saved ${KG.score}. Tap to play again.`}
    return false});
  }
  KG.shots.forEach(s=>{const p=(t-s.t0)/s.dur,x=180+(s.tx-180)*p,y=440-330*p,r=16-8*p;kx.fillStyle='#0005';kx.beginPath();kx.ellipse(x,y+r,r,r/3,0,0,7);kx.fill();kx.fillStyle='#fff';kx.beginPath();kx.arc(x,y,r,0,7);kx.fill();kx.fillStyle='#222';kx.beginPath();kx.arc(x+r*.2,y-r*.1,r*.35,0,7);kx.fill()});
  kx.save();kx.translate(KG.x,150);kx.fillStyle='#111';kx.fillRect(-12,-36,10,36);kx.fillRect(2,-36,10,36);kx.fillStyle=t<KG.flash?'#27c76f':'#f5c542';kx.fillRect(-15,-72,30,38);kx.fillRect(-40,-68,80,10);
  kx.fillStyle='#e8b98f';kx.beginPath();kx.arc(0,-84,10,0,7);kx.fill();kx.fillStyle='#7cff6b';[-42,42].forEach(d=>{kx.beginPath();kx.arc(d,-63,9,0,7);kx.fill()});kx.restore();
  kx.fillStyle='#000a';kx.fillRect(0,0,KW,34);kx.fillStyle='#fff';kx.font='bold 15px system-ui,sans-serif';kx.textAlign='left';kx.fillText('Saves '+KG.score+'  Level '+KG.lvl,10,22);kx.textAlign='right';kx.fillText('♥'.repeat(Math.max(0,KG.lives))+'  Best '+KG.best,KW-10,22);
 }
 requestAnimationFrame(kLoop);
}
const GS={pool:[],i:0,score:0,pts:5,hint:0,cur:null,opts:[],wrong:[],done:false,best:store.get('best-guess',0)};
const gx=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const gmask=(t,n)=>n.split(/\s+/).filter(w=>w.length>2).reduce((a,w)=>a.replace(new RegExp(gx(w),'gi'),'▮▮▮'),t);
async function gStart(){
 const box=$('#gBox');box.innerHTML='<p class="muted">Loading players…</p>';
 try{const p=(await loadPeople()).filter(x=>x.img&&x.bio);if(p.length<4)throw 0;Object.assign(GS,{pool:shuffle(p).slice(0,10),i:0,score:0});gNext()}
 catch{box.innerHTML=fail('Unable to load players.')}
}
function gNext(){
 if(GS.i>=GS.pool.length)return gEnd();
 const c=GS.cur=GS.pool[GS.i];
 Object.assign(GS,{pts:5,hint:0,done:false,wrong:[],opts:shuffle([c,...shuffle(people.filter(x=>x.n!==c.n)).slice(0,3)])});gView();
}
function gView(){
 const c=GS.cur,hints=[c.desc,gmask(c.bio.split('. ')[0],c.n),gmask(c.bio,c.n)].slice(0,GS.hint).filter(Boolean),blur=GS.done?0:[28,18,10,4][GS.hint];
 $('#gBox').innerHTML=`<p class="meta">Round ${GS.i+1} of ${GS.pool.length} · Score ${GS.score} · Best ${GS.best} · Worth ${GS.pts} pts</p><img class="gimg" src="${esc(c.img)}" alt="Mystery footballer" style="filter:blur(${blur}px)">${hints.map(h=>`<p>💡 ${esc(h)}</p>`).join('')}<div class="opts">${GS.opts.map((o,i)=>`<button data-o="${i}" ${GS.done||GS.wrong.includes(i)?'disabled':''}>${esc(o.n)}</button>`).join('')}</div>${GS.done?`<p><b>It’s ${esc(c.n)}!</b></p><button id="gNext">${GS.i+1===GS.pool.length?'See results':'Next player'}</button>`:`<button class="alt" id="gHint" ${GS.hint>=3?'disabled':''}>💡 Show a hint (−1 point)</button>`}`;
}
function gEnd(){
 const nb=GS.score>GS.best;if(nb){GS.best=GS.score;store.set('best-guess',GS.score)}
 $('#gBox').innerHTML=`<h2 class="center">🏆 Full time!</h2><p class="center" style="font-size:20px">You scored ${GS.score} points${nb?' — a new best!':'.'}</p><div class="center"><button id="gAgain">Play again</button></div>`;
}
$('#gBox').onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.id==='gHint'){GS.hint++;GS.pts=Math.max(1,GS.pts-1);return gView()}
 if(b.id==='gNext'){GS.i++;return gNext()}
 if(b.id==='gAgain')return gStart();
 if(b.dataset.o!==undefined&&!GS.done){const k=+b.dataset.o;
  if(GS.opts[k].n===GS.cur.n){GS.done=true;GS.score+=GS.pts;toast('Correct! +'+GS.pts)}
  else{GS.wrong.push(k);GS.pts=Math.max(0,GS.pts-1);if(GS.hint<3)GS.hint++}
  gView()}
};
HOOKS.keeper=()=>{if(!kLoop.on){kLoop.on=1;requestAnimationFrame(kLoop)}};
HOOKS.guess=()=>{if(!GS.pool.length||GS.i>=GS.pool.length)gStart()};
