let QUIZ=[];
/* ---------- Quiz ---------- */
const Q={cat:'All',best:store.get('best-quiz',0)};
function startQuiz(){
 Object.assign(Q,{list:shuffle(QUIZ.filter(q=>Q.cat==='All'||q[0]===Q.cat)).slice(0,CONFIG.quizLength),i:0,score:0,missed:[],answered:false});
 chips($('#quizCats'),['All',...new Set(QUIZ.map(q=>q[0]))],Q.cat,c=>{Q.cat=c;startQuiz()});
 $('#quizPanel').hidden=false;$('#result').hidden=true;renderQ();
}
function renderQ(){
 const [,q,ok,...w]=Q.list[Q.i];Q.ok=ok;Q.answered=false;
 $('#qNum').textContent=Q.i+1;$('#qTotal').textContent=Q.list.length;$('#qScore').textContent=Q.score;$('#qBest').textContent=Q.best;
 $('#bar').style.width=Q.i/Q.list.length*100+'%';$('#question').textContent=q;$('#qFeed').textContent='';$('#qNext').hidden=true;
 $('#qOpts').innerHTML=shuffle([ok,...w]).map((o,i)=>`<button data-o="${esc(o)}"><kbd>${i+1}</kbd>${esc(o)}</button>`).join('');
}
function answer(b){
 if(Q.answered||!b)return;Q.answered=true;const good=b.dataset.o===Q.ok,f=$('#qFeed');
 $$('#qOpts button').forEach(x=>{x.disabled=true;if(x.dataset.o===Q.ok)x.classList.add('right')});
 if(good){Q.score++;f.textContent='Correct! Great job.';f.style.color='var(--ok)'}
 else{b.classList.add('wrong');Q.missed.push(Q.list[Q.i]);f.textContent='Not quite. The answer is '+Q.ok+'.';f.style.color='var(--bad)'}
 $('#qScore').textContent=Q.score;
 const nx=$('#qNext');nx.textContent=Q.i+1===Q.list.length?'See results':'Next question';nx.hidden=false;nx.focus();
}
function nextQ(){
 if(!Q.answered)return;
 if(++Q.i<Q.list.length)return renderQ();
 const t=Q.list.length,s=Q.score,nb=s>Q.best;if(nb){Q.best=s;store.set('best-quiz',s)}
 $('#quizPanel').hidden=true;$('#result').hidden=false;
 $('#rTitle').textContent=s/t>=.8?'🏆 World class!':s/t>=.5?'🎉 Solid performance!':'💪 Keep training!';
 $('#rScore').textContent=`You scored ${s} out of ${t}.${nb?' That is a new best!':''}`;
 $('#rMissed').innerHTML=Q.missed.length?`<p>Worth revising:</p><ul>${Q.missed.map(m=>`<li>${esc(m[1])} <b>${esc(m[2])}</b></li>`).join('')}</ul>`:'<p>Perfect round, no misses!</p>';
 $('#qAgain').focus();
}
$('#qOpts').onclick=e=>answer(e.target.closest('button'));$('#qNext').onclick=nextQ;$('#qAgain').onclick=startQuiz;HOOKS.quiz=async()=>{try{if(!QUIZ.length)QUIZ=await getJSON('data/quiz.json');if(!Q.list)startQuiz()}catch{$('#question').innerHTML=fail('Unable to load the questions.')}};

