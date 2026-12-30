/* ================= Who is good at what: a score for every AI, per skill =================
   Starts from public benchmark knowledge, adds points for the plugins each AI has,
   then learns from your own jobs (speed, success) and from the quick test. Teams use it to pick. */
const SKL=[['code','Code'],['ui','Design'],['research','Research'],['write','Writing'],['think','Reasoning'],['speed','Speed'],['cost','Saves money'],['private','Private']];
const KIND2SK={research:'research',plan:'think',ui:'ui',film:'ui',back:'code',cloud:'code',sec:'code',test:'code',deploy:'code','':'think'};
const PROF={claude:[9,9,8,9,9,6,3,3],nirvain:[8,8,7,9,9,7,4,3],codex:[9,7,7,7,9,6,3,3],gemini:[8,8,9,8,8,8,6,3],qwen:[8,6,6,7,7,7,8,4],opencode:[8,7,6,7,7,7,6,5],hermes:[7,6,7,7,7,7,6,5],server:[7,6,6,8,8,7,5,6]};
function prof(e){const id=e.id||'',mk=e.mark||'',name=(e.n||id).toLowerCase();let p=PROF[mk]||PROF[id];
 if(!p&&(mk==='ollama'||/^(m|lc):/.test(id))){p=/coder|codestral|devstral|starcoder/.test(name)?[8,6,3,5,6,6,10,10]:/deepseek-r1|qwq|reason|gpt-oss|magistral/.test(name)?[7,5,4,6,8,4,10,10]:[6,5,4,7,6,7,10,10];const b=+(name.match(/(\d+(?:\.\d+)?)b\b/)||[])[1];p=[...p];if(b>=30){p[0]++;p[4]++;p[5]-=2}else if(b&&b<=4){p[0]-=2;p[3]-=1;p[4]-=2;p[5]+=2}
  if(id.startsWith('lc:')){p[0]=Math.min(10,p[0]+1);p[1]=Math.min(10,p[1]+1)}if(/cloud/.test(name)||e.tier==='own'){p[6]=6;p[7]=4}}
 return Object.fromEntries(SKL.map(([k],i)=>[k,Math.max(1,Math.min(10,(p||[6,6,6,6,6,6,5,5])[i]))]))}
const PERF=()=>L.perf??={};
function score(e){const s=prof(e),P=PERF()[e.id||e.mark]||{};
 if(e.files&&mac){for(const [k,sk] of Object.entries(KIND2SK)){if(!k)continue;const n=plugOf(e,k).length;if(n)s[sk]=Math.min(10,s[sk]+Math.min(2,n))}}
 if(P.n>=2){const ms=P.ms/P.n;s.speed=Math.round((s.speed+(ms<8e3?10:ms<2e4?8:ms<6e4?6:ms<12e4?4:2))/2)}
 if(P.tn){const t=P.tt/P.tn;s.think=Math.round(s.think*.6+t*10*.4);s.code=Math.round(s.code*.7+t*10*.3)}
 s.ok=P.n?Math.round(P.ok/P.n*100):null;s.runs=P.n||0;s.test=P.tn?Math.round(P.tt/P.tn*100):null;return s}
function skillOf(e,k){try{return score(e)[KIND2SK[k||'']||'think']||0}catch{return 0}}
/* every real job teaches the scores (and the token saver can send small questions to a free AI) */
let saved=0;{const _re=runEngine;runEngine=async function(id,job,o={}){
 if(S().saver&&mac&&typeof job==='string'&&!o.write&&!o.kind&&!o.shot&&job.length<1500){const e=engine(id),fr=engines().find(x=>x.tier==='free'&&x.id.startsWith('m:'));if(e&&e.tier==='paid'&&fr){id=fr.id;saved+=tok(job)*3;L.saved=(L.saved||0)+tok(job)*3}}
 const t0=performance.now(),P=PERF(),k=id.startsWith('h:')?(S().heng?.[id.slice(2)]||id):id,x=P[k]??={n:0,ok:0,ms:0};try{const r=await _re(id,job,o);x.n++;x.ok++;x.ms+=performance.now()-t0;local();return r}catch(err){if(err?.name!=='AbortError'){x.n++;x.ms+=performance.now()-t0;local()}throw err}}}
/* the quick test: the same small task for each AI, checked automatically, timed */
const ARENA='Reply with only one line of JSON and nothing else: {"sum": the number 17 times 23, "rev": the word nirvain written backwards, "max": a JavaScript arrow function, as a string, that returns the larger of two numbers a and b, "cap": the capital city of Australia}';
let arena=null;
async function runArena(){if(arena?.on)return;const E=mac?[...new Set([...engines().filter(e=>picked.has(e.id)),...engines()])].slice(0,4):SAMPLE_E.slice(0,4).map((e,i)=>({...e,id:e.mark+i}));arena={on:true,rows:E.map(e=>({e,st:'wait'}))};redraw();
 for(const r of arena.rows){r.st='run';redraw();const t0=performance.now();try{let out,ok=0;if(mac){out=await runEngine(r.e.id,ARENA,{});const j=JSON.parse((out.match(/\{[\s\S]*\}/)||['{}'])[0]);ok=(+j.sum===391)+(String(j.rev).toLowerCase().trim()==='niavrin')+(/=>/.test(j.max||'')&&/(Math\.max|\?|>)/.test(j.max||''))+(/canberra/i.test(j.cap||''))}else{await new Promise(z=>setTimeout(z,500+Math.random()*900));ok=[4,4,3,4][arena.rows.indexOf(r)]??3}
  r.pts=ok;r.ms=performance.now()-t0;r.st='done';if(mac){const P=PERF(),x=P[r.e.id]??={n:0,ok:0,ms:0};x.tn=(x.tn||0)+1;x.tt=(x.tt||0)+ok/4;local()}}catch(x){r.st='fail';r.ms=performance.now()-t0}redraw()}
 arena.on=false;redraw();done('Quick test finished','')}
const redraw=()=>{if(cur()==='agents')view('agents',1)};
function skillHTML(){const E=mac?engines().slice(0,7):SAMPLE_E.map((e,i)=>({...e,id:e.mark+i}));if(!E.length)return'';const S2=E.map(e=>[e,score(e)]),top=SKL.map(([k,n])=>{const b=S2.reduce((a,c)=>c[1][k]>a[1][k]?c:a);return[k,n,b]}),mx=Object.fromEntries(SKL.map(([k])=>[k,Math.max(...S2.map(x=>x[1][k]))]));
 return`<section class="skl" aria-labelledby="sklh"><div class="row between"><h3 id="sklh">Who is good at what</h3><button class="btn" data-arena ${arena?.on?'disabled':''}>${arena?.on?'Testing…':'Run a quick test'}</button></div>
 <p class="dim sm">Each score starts from public tests of these AIs${mac?', gets points for the plugins each one has,':''} and then learns from your own jobs: how fast, how often it worked, and the quick test. Teams use these scores to give every job to the best AI.${mac?'':' These are sample AIs.'}</p>
 <div class="bestrow">${top.slice(0,5).map(([k,n,[e]])=>`<span class="bchip"><em>${n}</em><b>${esc(e.n)}</b></span>`).join('')}</div>
 <div class="mtx" tabindex="0" role="table" aria-label="Skill scores out of 10"><div class="mr mh" role="row"><span role="columnheader">AI</span>${SKL.map(([,n])=>`<span role="columnheader">${n}</span>`).join('')}<span role="columnheader">Worked</span></div>
 ${S2.map(([e,s])=>`<div class="mr" role="row"><span role="rowheader" class="an">${badge(e.mark,22)}<b>${esc(e.n)}</b></span>${SKL.map(([k])=>`<span role="cell" class="cl${s[k]===mx[k]?' top':''}" style="--v:${s[k]/10}" aria-label="${s[k]} of 10"><i></i><b>${s[k]}</b></span>`).join('')}<span role="cell" class="dim sm">${s.ok==null?'–':s.ok+'%'}${s.runs?` <small>(${s.runs})</small>`:''}</span></div>`).join('')}</div>
 ${arena?`<div class="arena"><span class="tlab">Quick test: 4 small checks (maths, words, code, facts), timed</span>${arena.rows.map(r=>`<div class="arow ${r.st}">${badge(r.e.mark,20)}<span>${esc(r.e.n)}</span><span class="dots">${[0,1,2,3].map(i=>`<i class="${r.st==='done'&&i<r.pts?'on':''}"></i>`).join('')}</span><span class="dim sm">${r.st==='run'?'<b class="shim">Thinking</b>':r.st==='done'?(r.ms/1000).toFixed(1)+' s':r.st==='fail'?'No answer':'Waiting'}</span></div>`).join('')}</div>`:''}
 <div class="saver"><div><b>Token saver</b><span class="dim sm">Short questions go to a free AI on your computer instead of a paid one.${(L.saved||saved)?` About ${big(L.saved||saved)} paid tokens saved so far.`:''}</span></div><button class="sw" role="switch" aria-label="Token saver" aria-checked="${!!S().saver}" data-saver></button></div></section>`}
{const d=F.agents.draw;F.agents.draw=b=>{const r=d(b);b.insertAdjacentHTML('beforeend',skillHTML());return r}}
document.addEventListener('click',e=>{if(e.target.closest('[data-arena]'))runArena();if(e.target.closest('[data-saver]')){put('set',{saver:!S().saver});redraw()}});

/* ================= Travel: compare every way to go, ranked by what matters to you ================= */
const MODEI={flight:'✈',train:'🚆',bus:'🚌',car:'🚗',cab:'🚕'};let tw=null,tsort='pick';
const hm=m=>m?`${m/60|0}h ${String(m%60).padStart(2,'0')}m`:'–';
function rankOpts(O){tw=tw||S().tw||{p:50,t:30,c:20};const P=O.filter(o=>o.cost),T=O.filter(o=>o.mins),minP=Math.min(...P.map(o=>o.cost)),maxP=Math.max(...P.map(o=>o.cost)),minT=Math.min(...T.map(o=>o.mins)),maxT=Math.max(...T.map(o=>o.mins)),n=(v,a,b)=>b>a?(v-a)/(b-a):0,W=tw.p+tw.t+tw.c||1;
 return O.map(o=>({...o,sc:Math.round(100*((o.cost?1-n(o.cost,minP,maxP):.5)*tw.p+(o.mins?1-n(o.mins,minT,maxT):.5)*tw.t+((o.comfort||3)/5)*tw.c)/W)}))}
function bookUrl(T,o){const q=enc,f=T.from,to=T.to,d=T.a;return{flight:`https://www.google.com/travel/flights?q=${q(`flights from ${f} to ${to} on ${d}`)}`,train:/india|bengaluru|bangalore|delhi|mumbai|chennai|kolkata|hyderabad|pune|goa|jaipur/i.test(f+to)?'https://www.irctc.co.in/nget/train-search':`https://www.thetrainline.com/`,bus:`https://www.redbus.in/`,car:`https://www.google.com/maps/dir/${q(f)}/${q(to)}`,cab:`https://www.google.com/maps/dir/${q(f)}/${q(to)}`}[o.mode]||`https://www.google.com/search?q=${q(o.how+' '+f+' to '+to+' '+d)}`}
function compareHTML(T){tw=tw||S().tw||{p:50,t:30,c:20};const p=T.plan,rs=n=>money(n,'INR');let O=rankOpts(p.options);const best=[...O].sort((a,b)=>b.sc-a.sc)[0],cheap=[...O].filter(o=>o.cost).sort((a,b)=>a.cost-b.cost)[0],fast=[...O].filter(o=>o.mins).sort((a,b)=>a.mins-b.mins)[0],comfy=[...O].sort((a,b)=>(b.comfort||0)-(a.comfort||0))[0];
 O=O.sort(tsort==='cheap'?(a,b)=>(a.cost||9e9)-(b.cost||9e9):tsort==='fast'?(a,b)=>(a.mins||9e9)-(b.mins||9e9):tsort==='comfy'?(a,b)=>(b.comfort||0)-(a.comfort||0):(a,b)=>b.sc-a.sc);
 const tag=o=>[o===best&&'Our pick',o===cheap&&'Cheapest',o===fast&&'Fastest',o===comfy&&o.comfort>=4&&'Most comfortable'].filter(Boolean);
 return`<section class="cmp"><div class="row between"><h3>Every way to get there</h3><div class="seg" role="group" aria-label="Sort by">${[['pick','Best for you'],['cheap','Cheapest'],['fast','Fastest'],['comfy','Comfort']].map(([k,n])=>`<button data-ts="${k}" aria-pressed="${tsort===k}">${n}</button>`).join('')}</div></div>
 <div class="wts"><span class="tlab">What matters to you</span>${[['p','Price'],['t','Time'],['c','Comfort']].map(([k,n])=>`<label>${n}<input type="range" min="0" max="100" step="5" value="${tw[k]}" data-tw="${k}" aria-label="${n} importance"></label>`).join('')}</div>
 <ul class="olist">${O.map(o=>`<li class="orow${o===best?' pick':''}"><span class="om" aria-hidden="true">${MODEI[o.mode]||'•'}</span><div class="ob"><span class="otags">${tag(o).map(t=>`<em>${t}</em>`).join('')}</span><strong>${esc(o.how||o.name)}</strong><span class="dim sm">${o.depart?esc(o.depart)+' → '+esc(o.arrive||'?')+' · ':''}${hm(o.mins)} door to door${o.comfort?' · comfort '+'●'.repeat(o.comfort)+'○'.repeat(5-o.comfort):''}</span>${o.why?`<span class="dim sm">${esc(o.why)}</span>`:''}</div><div class="op"><b>${o.cost?rs(o.cost):'–'}</b>${o.cost&&T.n>1?`<span class="dim sm">${rs(Math.round(o.cost/T.n))} each</span>`:''}<span class="score" title="Match for what you care about">${o.sc}% match</span><a class="btn" href="${bookUrl(T,o)}" target="_blank" rel="noopener noreferrer">Check live price</a></div></li>`).join('')}</ul>
 ${p.market?`<div class="mkt"><span class="tlab">Market right now</span><p>${esc(p.market)}</p></div>`:''}${p.tips?.length?`<div class="mkt"><span class="tlab">Save money</span><ul>${p.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`:''}
 <p class="dim sm">Prices and times are the AI's estimate${p.links?.length?' from the pages it read':''}. The live price is on the booking site: press Check live price.</p></section>`}
{const d=F.trip.draw;F.trip.draw=b=>{const r=d(b);const T=td&&I[td]&&!I[td].del?I[td]:null,o=$('.opts',b);if(T?.plan?.options?.length&&o){o.outerHTML=compareHTML(T)}return r}}
document.addEventListener('click',e=>{const k=e.target.closest('[data-ts]')?.dataset.ts;if(k){tsort=k;view('trip',1)}});
document.addEventListener('change',e=>{const k=e.target.dataset?.tw;if(k){tw={...tw,[k]:+e.target.value};put('set',{tw});const y=$('#main')?.scrollTop;view('trip',1);if(y!=null)$('#main').scrollTop=y}});
window.NV&&Object.assign(window.NV,{score,skillOf,rankOpts});
