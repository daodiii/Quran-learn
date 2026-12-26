// Mockups D and E. ?view= start (first visit), day1, mid, today (nothing due) or all (finished). &stage=5 opens that stage.
// The learners are samples.
const V=document.body.dataset.v, Q=new URLSearchParams(location.search), view=Q.get('view')||'mid', mid=view!=='start';
const [DONE,PART]={start:[0,0],day1:[0,8],mid:[12,11],today:[12,11],all:[50,0]}[view];
const STAGES=[[1,5],[6,10],[11,20],[21,30],[31,40],[41,50]];
const sum=(a,b)=>SHARE.slice(a-1,b).reduce((x,y)=>x+y,0), f=x=>x.toFixed(1);
const known=n=>n<=DONE?20:n===DONE+1?PART:0, state=n=>known(n)===20?'done':known(n)?'now':'next';
const LABEL={done:'Done',now:'In progress',next:'Not started'};
const share=sum(1,DONE)+(SHARE[DONE]||0)*PART/20, words=(DONE*20+PART).toLocaleString('en-US');
const st=STAGES.map(([a,b],i)=>{const k=[...Array(b-a+1)].reduce((t,_,j)=>t+known(a+j),0),all=(b-a+1)*20;
  return{n:i+1,a,b,k,all,s:sum(a,b),upto:sum(1,b),c:k===all?'done':k||(!mid&&!i)?'now':'next'}});
const cur=st[Q.get('stage')-1]||st.find(x=>x.c==='now')||st[5];
const strip=st.map(x=>`<div class="${x.c} ${x.k/x.all>.15?'lit':''}" style="width:${x.s}%;--k:${x.k/x.all*100}%"><span>Stage ${x.n} · ${f(x.s)}%</span></div>`).join('');
const head=`<h1 class="h1">Flashcards</h1><p class="dek">1,000 words make up ${f(sum(1,50))}% of the Quran’s words. Learn them 20 at a time, most common first.</p>
<section class="fc-meter"><div class="fc-meter-k"><p>${mid?`You know <b>${words} words</b>, about <b>${f(share)}%</b> of the Quran’s words.`:`Set 1 alone is <b>${f(SHARE[0])}% of the Quran’s words</b>.`}</p><small>Bar = all 77,429 words of the Quran</small></div>
<div class="fc-strip" role="img" aria-label="Six stages: ${st.map(x=>`stage ${x.n}, ${f(x.s)}%, ${x.k} of ${x.all} words known`).join('; ')}">${strip}</div>
<div class="fc-axis" aria-hidden="true" style="--at:${sum(1,50)}%"><span>0%</span><span class="mid">All 50 sets: ${f(sum(1,50))}%</span></div>
<p class="fc-legend"><span><i style="background:var(--accent)"></i>Known</span><span><i style="background:var(--amber-tint);border:1px solid var(--accent-2)"></i>Stage you are in</span><span><i style="background:var(--teal-tint)"></i>Not started</span><span><i style="background:repeating-linear-gradient(135deg,var(--soft) 0 3px,var(--surface) 3px 6px);border:1px solid var(--line-2)"></i>Rarer words, not in the sets</span></p></section>`;
const box=(h,p,btn,quiet)=>`<section class="fc-today"><h2>${h}</h2><p>${p}</p>${btn?`<a class="fc-btn ${quiet?'quiet':''}" href="#">${btn}</a>`:''}</section>`;
const today=mid?{day1:box('10 words due today','10 words to go over, then 10 new words from Set 1. About 8 minutes.','Start review'),
  mid:box('18 words due today','18 words to go over, then 9 new words from Set 13. About 11 minutes.','Start review'),
  today:box('Done for today','Nothing is due. Your next review is tomorrow.','Look at Set 13',1),
  all:box('24 words due today','You have started every set. 24 words to go over. About 8 minutes.','Start review')}[view]
:`<section class="fc-today"><h2>Start with Set 1</h2><p>About 5 minutes. No account needed, your progress stays on this device.</p><a class="fc-btn" href="#">Start Set 1</a>
<form class="fc-start" onsubmit="return false"><label for="ss">Start at</label><select id="ss">${st.map(x=>`<optgroup label="Stage ${x.n}">${[...Array(x.b-x.a+1)].map((_,j)=>`<option>Set ${x.a+j}</option>`).join('')}</optgroup>`).join('')}</select><button class="fc-btn">Start</button><p class="fc-start-help">Used flashcards on another device? Pick the set you were on. The sets before it go into light review.</p></form></section>`;
const say=x=>x.n===1?`${f(x.s)}% of the Quran’s words, more than half`:`Brings you to ${f(x.upto)}% of the Quran’s words`;
const status=x=>x.c==='done'?'Done':`${x.k} / ${x.all}`;
const main=document.querySelector('main');
if(V==='d'){
  main.innerHTML=head+`<div class="fc-row">${today}<section class="fc-sets"><h2>Sets</h2>${st.map(x=>`<details name="stage" class="stage ${x.c}" ${x===cur?'open':''}><summary><b>Stage ${x.n} · Sets ${x.a} to ${x.b}</b><small>${say(x)}</small><span class="s">${status(x)}</span><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg></summary>
<table><thead><tr><th scope="col">Set</th><th scope="col" class="r">Known</th><th scope="col" class="r share">Share of words</th><th scope="col" class="r">Status</th></tr></thead><tbody>${[...Array(x.b-x.a+1)].map((_,j)=>{const n=x.a+j;return`<tr class="${state(n)}"><td><a href="#">Set ${n}</a></td><td class="r">${known(n)} / 20</td><td class="r share">${f(SHARE[n-1])}%</td><td class="r st">${LABEL[state(n)]}</td></tr>`}).join('')}</tbody></table></details>`).join('')}</section></div>`;
}else{
  main.classList.add('fc-wide');
  const paint=x=>{
    main.innerHTML=head+today+`<div class="tabs" role="tablist" aria-label="Stages">${st.map(y=>`<button role="tab" id="t${y.n}" aria-controls="p" aria-selected="${y===x}" tabindex="${y===x?0:-1}" class="${y.c}"><b>Stage ${y.n}</b><small>${status(y)}</small></button>`).join('')}</div>
<section class="panel" id="p" role="tabpanel" aria-labelledby="t${x.n}"><h2>Sets ${x.a} to ${x.b}</h2><p>${say(x)}.</p><ul class="tiles">${[...Array(x.b-x.a+1)].map((_,j)=>{const n=x.a+j;return`<li><a href="#" class="${state(n)}" style="--k:${known(n)*5}%"><b>Set ${n}</b><i></i><small>${state(n)==='done'?'Done':known(n)?known(n)+' of 20 known':'Not started'}</small></a></li>`}).join('')}</ul></section>`;
    main.querySelectorAll('[role=tab]').forEach((b,i,all)=>{b.onclick=()=>{paint(st[i]);main.querySelector('#t'+(i+1)).focus({preventScroll:true})};
      b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();all[(i+d+6)%6].click()}}});
  };paint(cur);
}
document.querySelector('.mk').innerHTML=`<span>Mockup</span>`+[['d50-stages','D: list that opens','d'],['e50-tiles','E: one stage at a time','e']].map(([p,t,k])=>`<a href="${p}.html?view=${view}" ${k===V?'aria-current="page"':''}>${t}</a>`).join('')+`<span>Shown as</span>`+[['start','First visit'],['day1','After a few days'],['mid','In Set 13'],['today','Done for today'],['all','All 50 sets done']].map(([v,t])=>`<a href="?view=${v}" ${v===view?'aria-current="true"':''}>${t}</a>`).join('');
