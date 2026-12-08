/* ---------- Penalty shootout (canvas game vs CPU, touch + mouse + keyboard) ---------- */
const cv=$('#pitch'),cx=cv.getContext('2d'),VW=600,H=450,OX=100,W=800,GL=250,GR=550,GT=140,GB=250,SP=[400,385];
const TEAMS={Ghana:{c:'#f5c542',s:'#111111',k:'#c8102e',g:'#2dd4bf'},Brazil:{c:'#ffdf00',s:'#1b5fc4',k:'#ffffff',g:'#ff6a00'},Argentina:{c:'#75aadb',s:'#111111',k:'#ffffff',g:'#7c3aed',st:'#ffffff'},France:{c:'#1c3f94',s:'#ffffff',k:'#d8232a',g:'#22c55e'},Portugal:{c:'#c8102e',s:'#046a38',k:'#c8102e',g:'#facc15'},England:{c:'#f2f2f2',s:'#1c2c5b',k:'#f2f2f2',g:'#06b6d4'},Nigeria:{c:'#0a8f3c',s:'#ffffff',k:'#0a8f3c',g:'#f97316'},Egypt:{c:'#d4202c',s:'#ffffff',k:'#111111',g:'#3b82f6'}};
const LVL={ // g: keeper guesses your side, wob: aim shake, pw: power bar speed (lower = faster), t: ms to dive, reach: keeper dive, pc: power needed to beat him in a top corner, cc: their corner shots, cpu: their misses
 Easy:{g:.2,wob:0,pw:340,t:3800,reach:100,pc:.45,cc:.1,cpu:.2,info:'Steady aim, slow power bar, and the keeper often guesses wrong.'},
 Medium:{g:.4,wob:4,pw:240,t:2800,reach:115,pc:.6,cc:.3,cpu:.12,info:'A little shake in your aim, a quicker power bar and a keeper who reads you.'},
 Hard:{g:.6,wob:9,pw:165,t:1900,reach:130,pc:.78,cc:.5,cpu:.06,info:'Shaky aim, a very fast power bar, a sharp keeper and only 1.9 seconds to dive.'}};
const PK={kit:'Ghana',lvl:'Medium',oppN:'Brazil',phase:'idle',turn:0,ps:0,cs:0,pr:[],cr:[],aim:[400,195],p0:0,ball:null,mine:true,ban:null,dl:0,wins:store.get('best-pk',0)},KP={z:1,d:false,t0:0};
const me=()=>TEAMS[PK.kit],opp=()=>TEAMS[PK.oppN],LV=()=>LVL[PK.lvl];
const rnd=n=>Math.random()*n|0,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),zoneOf=x=>x<350?0:x>450?2:1,pkMsg=t=>$('#shotMsg').textContent=t;
const newOpp=()=>{const o=Object.keys(TEAMS).filter(n=>n!==PK.kit);PK.oppN=o[rnd(o.length)]};
const crowd=Array.from({length:320},()=>[Math.random()*W,6+Math.random()*104,2+Math.random()*3,Math.random()<.5]);
const snd=(f,d)=>{try{const a=snd.a||(snd.a=new AudioContext),o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.value=.07;o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d)}catch{}};
const power=t=>(Math.sin((t-PK.p0)/LV().pw)+1)/2;
const aimAt=t=>{const w=LV().wob;return[PK.aim[0]+Math.sin(t/83)*w,PK.aim[1]+Math.cos(t/67)*w]};
const LABEL={idle:'Start shootout',over:'Play again',aim:'🎯 Lock aim',power:'⚽ SHOOT!',defend:'Tap a side to dive',fly0:'…',fly:'…'};
function ph(p){PK.phase=p;const b=$('#pStart');b.textContent=LABEL[p];b.disabled=!/^(idle|over|aim|power)$/.test(p)}
const banner=(t,c)=>PK.ban={t,c,u:performance.now()+1500};
function person(x,y,t,s,gk){
 const sh=gk?t.g:t.c,sw=gk?'#1b1b1b':t.s,so=gk?t.g:t.k;
 cx.fillStyle=so;cx.fillRect(x-8*s,y-12*s,6*s,12*s);cx.fillRect(x+2*s,y-12*s,6*s,12*s);
 cx.fillStyle=sw;cx.fillRect(x-9*s,y-24*s,18*s,12*s);
 cx.fillStyle=sh;cx.fillRect(x-10*s,y-46*s,20*s,22*s);cx.fillRect(x-14*s,y-45*s,4*s,14*s);cx.fillRect(x+10*s,y-45*s,4*s,14*s);
 if(!gk&&t.st){cx.fillStyle=t.st;[-6,0,6].forEach(d=>cx.fillRect(x+(d-1.5)*s,y-46*s,3*s,22*s))}
 cx.fillStyle='#e8b98f';cx.beginPath();cx.arc(x,y-54*s,8*s,0,7);cx.fill();
}
function keeper(x,rot,t){cx.save();cx.translate(x,GB);cx.rotate(rot);person(0,0,t,1.4,true);cx.fillStyle='#7cff6b';[-27,27].forEach(dx=>{cx.beginPath();cx.arc(dx,-58,7,0,7);cx.fill()});cx.restore()}
function hud(t){
 cx.setTransform(1,0,0,1,0,0);
 const A=me(),B=opp(),tag=n=>n.slice(0,3).toUpperCase(),sw=(x,q)=>[q.c,q.s,q.k].forEach((c,i)=>{cx.fillStyle=c;cx.fillRect(x+i*9,9,9,18)});
 cx.fillStyle='#000b';cx.fillRect(0,0,VW,34);cx.font='bold 16px system-ui,sans-serif';cx.fillStyle='#fff';
 cx.textAlign='left';cx.fillText(tag(PK.kit)+'  '+PK.ps,44,23);cx.textAlign='right';cx.fillText(PK.cs+'  '+tag(PK.oppN),VW-44,23);
 cx.textAlign='center';cx.fillStyle='#f5c542';cx.font='bold 12px system-ui,sans-serif';cx.fillText(PK.lvl.toUpperCase(),VW/2,21);
 sw(8,A);sw(VW-35,B);
 const dots=(a,x,d)=>{for(let i=0;i<Math.max(5,a.length);i++){cx.beginPath();cx.arc(x+d*i*16,48,6,0,7);cx.fillStyle=a[i]===undefined?'#ffffff40':a[i]?'#27c76f':'#ff5b5b';cx.fill()}};
 dots(PK.pr,16,1);dots(PK.cr,VW-16,-1);
 if(PK.phase==='power'){const p=power(t);cx.fillStyle='#000a';cx.fillRect(150,H-24,300,14);cx.fillStyle='#27c76f';cx.fillRect(315,H-24,105,14);cx.fillStyle='#fff';cx.fillRect(150+300*p-3,H-28,6,22)}
 if(PK.phase==='defend'){cx.fillStyle='#000a';cx.fillRect(150,H-22,300,10);cx.fillStyle='#f5c542';cx.fillRect(150,H-22,300*Math.max(0,(PK.dl-t)/LV().t),10)}
 if(PK.phase==='idle'){cx.fillStyle='#000a';cx.fillRect(0,H-40,VW,40);cx.fillStyle='#fff';cx.font='bold 15px system-ui,sans-serif';cx.textAlign='center';cx.fillText('Pick your team and level, then press Start',VW/2,H-15)}
 if(PK.ban&&PK.ban.u>t){cx.globalAlpha=Math.min(1,(PK.ban.u-t)/400);cx.font='900 54px system-ui,sans-serif';cx.textAlign='center';cx.lineWidth=7;cx.strokeStyle='#000';cx.strokeText(PK.ban.t,VW/2,235);cx.fillStyle=PK.ban.c;cx.fillText(PK.ban.t,VW/2,235);cx.globalAlpha=1}
}
function draw(t){
 cx.setTransform(1,0,0,1,-OX,0);
 const A=me(),B=opp();
 cx.fillStyle='#0a0e18';cx.fillRect(0,0,W,H);
 cx.globalAlpha=.85;crowd.forEach(([x,y,r,a])=>{const q=x<400?A:B;cx.fillStyle=a?q.k:q.c;cx.beginPath();cx.arc(x,y+Math.sin(t/260+x)*(PK.cheer>t?4:1),r,0,7);cx.fill()});cx.globalAlpha=1;
 const g=cx.createLinearGradient(0,115,0,H);g.addColorStop(0,'#1f9a47');g.addColorStop(1,'#0a5226');cx.fillStyle=g;cx.fillRect(0,115,W,H-115);
 cx.strokeStyle='#ffffffb0';cx.lineWidth=3;cx.beginPath();cx.moveTo(0,GB);cx.lineTo(W,GB);cx.moveTo(130,GB);cx.lineTo(60,H-25);cx.lineTo(740,H-25);cx.lineTo(670,GB);cx.stroke();
 cx.fillStyle='#fff';cx.beginPath();cx.arc(SP[0],SP[1]+16,3,0,7);cx.fill();
 cx.fillStyle='#ffffff10';cx.fillRect(GL,GT,GR-GL,GB-GT);cx.strokeStyle='#ffffff30';cx.lineWidth=1;cx.beginPath();for(let i=GL;i<=GR;i+=12){cx.moveTo(i,GT);cx.lineTo(i,GB)}for(let j=GT;j<=GB;j+=12){cx.moveTo(GL,j);cx.lineTo(GR,j)}cx.stroke();
 const e=Math.min(1,(t-KP.t0)/320),k=KP.d?e*e*(3-2*e):0,kz=KP.z-1;
 keeper(400+kz*LV().reach*k,kz*.95*k,PK.mine?B:A);
 cx.strokeStyle='#fff';cx.lineWidth=6;cx.beginPath();cx.moveTo(GL,GB);cx.lineTo(GL,GT);cx.lineTo(GR,GT);cx.lineTo(GR,GB);cx.stroke();
 person(SP[0]-36,SP[1]+8,PK.mine?A:B,1.2);
 let x=SP[0],y=SP[1],r=13;const b=PK.ball;
 if(b){const p=Math.min(1,(t-b.t0)/b.dur);x+=(b.to[0]-x)*p;y+=(b.to[1]-y)*p-Math.sin(p*Math.PI)*40;r=13-6*p}
 cx.fillStyle='#0006';cx.beginPath();cx.ellipse(x,y+r+2,r,r/3,0,0,7);cx.fill();
 cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();cx.fillStyle='#222';cx.beginPath();cx.arc(x+r*.2,y-r*.1,r*.35,0,7);cx.fill();
 if(/^(idle|aim|power)$/.test(PK.phase)){const[ax,ay]=aimAt(t);cx.strokeStyle=PK.phase==='power'?'#f5c542':'#fff';cx.lineWidth=2;cx.beginPath();cx.arc(ax,ay,16,0,7);cx.moveTo(ax-24,ay);cx.lineTo(ax+24,ay);cx.moveTo(ax,ay-24);cx.lineTo(ax,ay+24);cx.stroke()}
 hud(t);
}
const pkHud=()=>{$('#pBest').textContent=PK.wins};
function pkNext(){
 PK.mine=PK.turn%2===0;PK.ball=null;KP.d=false;KP.z=1;clearTimeout(PK.tm);ph(PK.mine?'aim':'defend');
 pkMsg(PK.mine?'Your kick: aim, lock, then stop the bar in the green zone.':'Their kick: tap a side to dive!');
 if(!PK.mine){PK.dl=performance.now()+LV().t;PK.tm=setTimeout(()=>dive(1),LV().t)}
}
function fire(to,res){ph('fly');PK.ball={t0:performance.now(),dur:650,to};snd(180,.12);setTimeout(()=>finish(res),780)}
function finish(res){
 const g=res==='goal',m=PK.mine;(m?PK.pr:PK.cr).push(g);if(g)m?PK.ps++:PK.cs++;
 const txt={goal:'GOAL!',save:'SAVED!',over:'OVER!',wide:'WIDE!',post:'POST!'}[res];banner(txt,g?'#27c76f':'#ff7b7b');pkMsg((m?'You: ':'Them: ')+txt);
 snd(g?700:150,.3);if(g)PK.cheer=performance.now()+1200;PK.turn++;
 const n=PK.pr.length,k=PK.cr.length;
 if(n===k&&n>=5&&PK.ps!==PK.cs){
  const w=PK.ps>PK.cs;if(w){PK.wins++;store.set('best-pk',PK.wins)}pkHud();
  setTimeout(()=>{ph('over');banner(w?'YOU WIN!':'YOU LOSE',w?'#f5c542':'#ff7b7b');pkMsg((w?'🏆 You win ':'You lose ')+PK.ps+'–'+PK.cs+(n>5?' in sudden death':'')+'. Press Play again.')},900);return;
 }
 setTimeout(pkNext,1500);
}
function shoot(pw){ // your kick
 const[x,y]=aimAt(performance.now()),z=zoneOf(x),to=[x,y],L=LV();let res;
 KP.z=Math.random()<L.g?z:rnd(3);KP.d=true;KP.t0=performance.now();
 const corner=(x<GL+45||x>GR-45)&&y<GT+45;
 if(pw>.93||y<GT-9){res='over';to[1]=Math.min(y,GT-30)}
 else if(x<GL-9||x>GR+9)res='wide';
 else if(Math.abs(x-GL)<9||Math.abs(x-GR)<9||Math.abs(y-GT)<9)res='post';
 else if(pw<.25){res='save';KP.z=z}
 else res=(KP.z===z&&!(corner&&pw>L.pc))?'save':'goal';
 fire(to,res);
}
function dive(z){ // their kick
 if(PK.phase!=='defend')return;clearTimeout(PK.tm);ph('fly0');KP.z=z;KP.d=true;KP.t0=performance.now();
 const L=LV(),top=Math.random()<L.cc,cz=top?[0,2][rnd(2)]:rnd(3),miss=Math.random()<L.cpu;
 const to=[[300,400,500][cz]+rnd(50)-25,top?GT+14+rnd(16):GT+30+rnd(GB-GT-60)];
 if(top)to[0]=cz?GR-20-rnd(20):GL+20+rnd(20);
 if(miss)to[0]=Math.random()<.5?GL-40:GR+40;
 setTimeout(()=>fire(to,miss?'wide':(z===cz&&!(top&&Math.random()<.65))?'save':'goal'),250);
}
function lock(){
 if(PK.phase==='aim'){PK.p0=performance.now();ph('power');pkMsg('Stop the bar in the green zone!')}
 else if(PK.phase==='power'){ph('fly0');shoot(power(performance.now()))}
}
const px=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*VW/r.width+OX,(e.clientY-r.top)*H/r.height]};
const setAim=e=>{const[x,y]=px(e);PK.aim=[clamp(x,GL-40,GR+40),clamp(y,GT-40,GB)]};
let drag=false;
cv.onpointerdown=e=>{
 if(PK.phase==='defend')dive(zoneOf(px(e)[0]));
 else if(PK.phase==='aim'){setAim(e);if(e.pointerType==='mouse')lock();else drag=true}
 else if(PK.phase==='power')lock();
};
cv.onpointermove=e=>{if(PK.phase==='aim'&&(drag||e.pointerType==='mouse'))setAim(e)};
cv.onpointerup=()=>{if(drag){drag=false;if(PK.phase==='aim')lock()}};
cv.onpointercancel=()=>{drag=false};
function pkKey(e){
 const k=e.key,d={ArrowLeft:0,ArrowDown:1,ArrowRight:2}[k];
 if(PK.phase==='defend'&&d!==undefined){dive(d);return true}
 if(PK.phase==='aim'){const m={ArrowLeft:[-14,0],ArrowRight:[14,0],ArrowUp:[0,-14],ArrowDown:[0,14]}[k];if(m){PK.aim=[clamp(PK.aim[0]+m[0],GL-40,GR+40),clamp(PK.aim[1]+m[1],GT-40,GB)];return true}}
 if(k===' '&&!e.target.closest('button')&&(PK.phase==='aim'||PK.phase==='power')){lock();return true}
 return false;
}
$('#pkAct').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;b.blur();
 if(b.id==='pStart'){if(/^(idle|over)$/.test(PK.phase)){if(PK.phase==='over')newOpp();clearTimeout(PK.tm);Object.assign(PK,{turn:0,ps:0,cs:0,pr:[],cr:[]});pkNext()}else lock()}
 else{const d=+b.dataset.d;if(PK.phase==='defend')dive(d);else if(PK.phase==='aim')PK.aim=[[300,400,500][d],PK.aim[1]]}
};
function pkInit(){
 newOpp();const idle=()=>/^(idle|over)$/.test(PK.phase);
 const opts=()=>{
  $('#pkTeam').innerHTML=Object.entries(TEAMS).map(([n,t])=>`<button class="chip" aria-pressed="${n===PK.kit}"><i class="sw" style="background:linear-gradient(90deg,${t.c} 33%,${t.s} 33% 66%,${t.k} 66%)"></i>${n}</button>`).join('');
  chips($('#pkLvl'),Object.keys(LVL),PK.lvl,l=>{if(idle()){PK.lvl=l;opts()}else pkMsg('Finish this shootout before changing the level.')});
  $('#pkInfo').textContent=LV().info;
 };
 $('#pkTeam').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;if(!idle())return pkMsg('Finish this shootout before changing team.');PK.kit=b.textContent.trim();if(PK.oppN===PK.kit)newOpp();opts()};
 opts();pkHud();ph('idle');requestAnimationFrame(function f(t){if(on('penalty'))draw(t);requestAnimationFrame(f)});
}


HOOKS.penalty=()=>{if(!pkInit.done){pkInit.done=1;pkInit()}};
