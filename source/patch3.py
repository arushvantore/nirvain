import re
j=open('nv2.js').read()
def r(a,b,n=1):
    global j
    assert j.count(a)==n,(j.count(a),a[:90]); j=j.replace(a,b)
ag=open('agents.js').read().replace('@@PERL@@',open('usage.pl').read().replace("next unless ref $x eq","next unless ref $x eq"))
assert '${' not in open('usage.pl').read() and '`' not in open('usage.pl').read()
r(",use=cap('sample');",";let claudeHere=false;const claudeFn=Promise.race([cap('sample'),new Promise(r=>setTimeout(r,20000,null))]).then(c=>{claudeHere=!!c;return c}),use=Promise.resolve().then(()=>smart);")
r("feat:'M12 3l2.4","agents:'M7 8h10v9H7zM12 8V4M4 11v3M20 11v3M10 12v1M14 12v1M9 20h6',team:'M8 11a3 3 0 100-6 3 3 0 000 6zM16 11a3 3 0 100-6 3 3 0 000 6zM3 19c0-3 2-5 5-5s5 2 5 5M14 14.500c4-1 7 1 7 4.500',watch:'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 9.500a2.500 2.500 0 100 5 2.500 2.500 0 000-5z',usage:'M4 20V11M9 20V5M14 20v-7M19 20V8',feat:'M12 3l2.4")
r("snap:{n:'Snap and ask'","agents:{n:'Agents',i:'agents',d:'Every AI on your Mac, run one or many at once',draw:agentsView},\nteam:{n:'Teams',i:'team',d:'Free, hybrid or paid AI teams that build whole projects',draw:teamView},\nwatch:{n:'Watch with me',i:'watch',d:'Any AI can look at your screen and help',draw:watchView},\nusage:{n:'Usage',i:'usage',d:'Tokens, value and activity for each AI',draw:usageView},\nsnap:{n:'Snap and ask'")
r("/* ---------- more features ---------- */",ag+"\n/* ---------- more features ---------- */")
r("const oops=(e,c)=>c?.signal.aborted","const oops=(e,c)=>e?.code==='local'||e?.code==='agent'?e.message:c?.signal.aborted")
r("none:'Claude is not connected in this view. Open the page in Claude, signed in.'","none:'Claude is not connected in this view. Open the page in Claude, signed in.',nobrain:'I need an AI to think with. Install Ollama from ollama.com and download a model, or add your server in Settings.',pic:'This AI cannot see pictures. Download a model that can, or use Claude.'")
# status
r("const s=$('#stat'),n=timer&&left();$('#pet').className=talk||job?.on?'busy':'';s.className=n&&!talk&&!job?.on?'num':'';s.textContent=answer?'Needs you':talk||job?.on?'Working':n?mmss(n):awake?'Awake':'Ready';","const s=$('#stat'),n=timer&&left(),w=talk||job?.on||tj?.on||wbusy||runs.some(r=>r.on);$('#pet').className=w?'busy':'';$('#isl').classList.toggle('busy',!!w);const c=n&&!w&&!tip?'num':w?'shim':'';if(s.className!==c)s.className=c;s.textContent=answer?'Needs you':w?'Working':tip?'Tip for you':n?mmss(n):watch?'Watching':awake?'Awake':'Ready';$('#head').classList.toggle('rec',!!watch);")
r("s.className=said.length>260?'long':said.length>50?'mid':'';","s.className=(said.length>260?'long':said.length>50?'mid':'')+(talk?' shim':'');if(!said&&!talk){s.setAttribute('aria-label',HELLO());s.innerHTML=HELLO().split(' ').map((w,i)=>`<span aria-hidden=\"true\" class=\"wd\" style=\"animation-delay:${i*55}ms\">${esc(w)}</span>`).join(' ')}else s.removeAttribute('aria-label');")
# detection
i=j.rindex("const r=await mac.childProcess.exec(\"/bin/zsh -lic 'for c in");k=j.index("watchClip()}",i)
j=j[:i]+"await findAI();chips0();"+j[k:]
r("async function arrange(){","const chips0=()=>{if(cur()==='home'&&!talk)askDraw()};\nasync function arrange(){")
R=open('reuse0.js').read();assert R.count("{name:'set_volume'")==1;_j=j;j=R;r("{name:'set_volume'","{name:'look_at_screen',description:'Read the text on the person\\'s screen right now, to help with what they are doing.',inputSchema:obj({}),ask:()=>true,title:'Read your screen?',show:()=>'I will read the text on your screen once and send it to the AI that is answering you.',say:()=>'Read your screen',run:async()=>{const s=await look();talk.read=true;if(!s.text)throw Error('I could not read any text');return{app:s.app,text:s.text.replace(new RegExp(LEAK.source,'g'),'[hidden key]')}}},\n{name:'set_volume'");open('reuse.js','w').write(j);j=_j
# settings
r("<h3>Colour</h3>","${mac?`<label style=\"display:grid;gap:6px;font-size:15px\">Who answers in Ask, Quiz and Add a feature<select class=\"in\" id=\"brain\"><option value=\"auto\">Choose for me${claudeHere?' (Claude first, then free models)':' (free models on this Mac)'}</option>${models.map(m=>`<option value=\"m:${esc(m.name)}\">${esc(m.name)}${m.cloud?'':' (free, on this Mac)'}</option>`).join('')}${srvOk?'<option value=\"server\">My server</option>':''}</select></label>`:''}${mac?.server?`<h3>My server</h3><form id=\"srv\" style=\"display:grid;gap:12px\"><label>Address<input class=\"in\" id=\"su\" type=\"url\" placeholder=\"https://nirvain.example.com\"></label><label>Token<input class=\"in\" id=\"st\" type=\"password\" autocomplete=\"off\" placeholder=\"Kept in your Mac's keychain\"></label><div class=\"row\"><button class=\"btn go\">Connect</button><button type=\"button\" class=\"btn\" data-off>Disconnect</button></div><p class=\"sm\" id=\"sm\" role=\"status\"></p></form>`:''}<h3>Colour</h3>")
r("b.onclick=async e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;","if($('#brain')){$('#brain').value=S().brain||'auto';b.onchange=e=>{if(e.target.id==='brain')put('set',{brain:e.target.value})}}if($('#srv')){mac.server.status().then(s=>{if(s&&$('#su')){$('#su').value=s.url;$('#sm').textContent='Connected.'+(s.chat?` It has used ${s.used.toLocaleString()} of ${s.limit.toLocaleString()} tokens today.`:' No AI is set up on it.')}}).catch(e=>{if($('#sm'))$('#sm').textContent=e.message});b.onsubmit=async e=>{e.preventDefault();try{await mac.server.set({url:$('#su').value.trim(),token:$('#st').value.trim()});location.reload()}catch(x){$('#sm').textContent=x.message}}}b.onclick=async e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;if('off' in d){await mac.server.set({});return location.reload()}")
r("There is no API key in this app. Notes, features and settings go to a cloud space only you can read. Copied text and files stay on this device. Questions you ask go to Claude.","There is no API key in this app. ${mac?.standalone?'Notes, features and settings stay on this Mac, or go to your own server if you connect one.':'Notes, features and settings go to a cloud space only you can read.'} Copied text and usage counts stay on this device. Questions go to the AI you choose. A free model on this Mac sends nothing out.")
r("const SY={local:'Saved on this device only'","const SY={local:'Saved on this device only'")
r("found.map(w=>WORK[w].n).join(', ')||'None yet'","engines().map(e=>e.n).join(', ')||'None yet'"); r("Coding AIs found","AIs found")
# view hook: count-up
r("info(id).draw(m)}\n$('#rail')","info(id).draw(m);if(!still)$$('[data-count]',m).forEach(countUp)}\nfunction countUp(e){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const to=+e.dataset.count,t0=performance.now(),f=n=>{if(!e.isConnected)return;const p=Math.min(1,(n-t0)/1100),k=1-Math.pow(1-p,4);e.textContent=big(to*k);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}\naddEventListener('pointermove',e=>{const c=e.target.closest?.('.list>li,.stats>li,.lay button');if(c){const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')}},{passive:true});\n$('#rail')")
r("104px)\">${big(T)}</div>","104px)\" data-count=\"${T}\">${big(T)}</div>")
r("aspect-ratio:1;border-radius:50%;background:${v?","aspect-ratio:1;border-radius:50%;animation-delay:${(i/7|0)*14}ms;background:${v?")
r("b.onkeydown=null;\n if(mac&&!ubusy","b.onkeydown=null;\n if(mac&&!ubusy")
j=j.replace('<strong style="color:var(--ac)">Working</strong>','<strong class="shim">Working</strong>').replace("""<strong style="${x.s==='Working'?'color:var(--ac)':''}">${x.s}</strong>""","""<strong class="${x.s==='Working'?'shim':''}">${x.s}</strong>""").replace('<article style="','<article class="${r.on?\'beam\':\'\'}" style="position:relative;')
r("if(sync!=='saving')setSync('cloud')","if(sync!=='saving')setSync('cloud')")
open('nv.js','w').write(j)
h=open('nv_head0.html').read()
css='''@property --a{syntax:"<angle>";inherits:false;initial-value:0deg}
@keyframes spin{to{--a:360deg}}@keyframes sweep{to{background-position:-200% 0}}@keyframes word{from{opacity:0;filter:blur(12px);transform:translateY(.35em)}}@keyframes pop{from{opacity:0;transform:scale(0)}}
#isl.busy::after,.beam::after{content:"";position:absolute;inset:0;border-radius:inherit;padding:2px;background:conic-gradient(from var(--a),#0000 0 62%,var(--ac) 82%,#fff 90%,#0000 96%);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);animation:spin 2.6s linear infinite;pointer-events:none}
.shim{color:#0000!important;background:linear-gradient(100deg,var(--ac) 35%,#fff 50%,var(--ac) 65%) 0 0/200% 100%;-webkit-background-clip:text;background-clip:text;animation:sweep 1.8s linear infinite!important}
.wd{display:inline-block;animation:word .7s cubic-bezier(.2,.9,.2,1) both}
#heat button{animation:pop .5s var(--spring) both}
.list>li,.stats>li,.lay button{position:relative}.list>li::before,.stats>li::before,.lay button::before{content:"";position:absolute;inset:0;border-radius:inherit;background:radial-gradient(220px circle at var(--mx,-300px) var(--my,-300px),#ffffff14,#0000);opacity:0;transition:opacity .3s;pointer-events:none}.list>li:hover::before,.stats>li:hover::before,.lay button:hover::before{opacity:1}
.btn{transition:transform .35s var(--spring),background .2s}.btn:active{transform:scale(.95)}
#head.rec #stat::before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;background:#ff4545;margin-right:8px}
'''
a="@media(max-width:700px){#panel{";assert h.count(a)==1
h=h.replace(a,css+a).replace("asks about a screenshot,","runs local and paid AI agents and teams, shows tokens used by each, asks about a screenshot,")
h=h.replace("clamp(28px,4vw,42px)","clamp(28px,4vw,46px)")
open('nv_head.html','w').write(h)

# ---- second pass: glass, groups, swipe ----
j=open('nv.js').read();h=open('nv_head.html').read()
def r(a,b,n=1):
    global j
    assert j.count(a)==n,(j.count(a),a[:90]); j=j.replace(a,b)
r("$('#rail').innerHTML='<div id=\"pill\"></div>'+[...on,...all('feat').map(x=>x[0])].map(b).join('')+'<div class=\"sp\"></div>'","order=[];$('#rail').innerHTML='<div id=\"pill\"></div>'+[...GROUP,['Mine',all('feat').map(x=>x[0])]].map(([n,l])=>{l=l.filter(k=>!F[k]||on.includes(k));order.push(...l);return l.length?`<p class=\"gh\">${n}</p>`+l.map(b).join(''):''}).join('')+'<div class=\"sp\"></div>'")
r("function rail(){","let order=[];const GROUP=[['AI',['home','agents','team','watch','usage','snap']],['Work',['mode','git','note','quiz','timer','shelf','clip']],['Mac',['sys','win','launch','tidy','music','awake']]];\nfunction rail(){")
r("m.className='';m.innerHTML='';","m.className='';m.innerHTML='';const A=[...order,'add','set'];m.style.setProperty('--dx',still||was===id?'0px':(A.indexOf(id)>A.indexOf(was)?70:-70)+'px');m.classList.toggle('quiet',!!still);")
r("$('#rail').onclick=","""let sw=0,swT=0;$('#isl').addEventListener('wheel',e=>{if(!isOpen()||Math.abs(e.deltaX)<Math.abs(e.deltaY)*1.4||e.target.closest('#rail,pre,textarea,#heat'))return;e.preventDefault();const n=Date.now();if(n-swT<650){sw=0;return}sw+=e.deltaX;if(Math.abs(sw)<90)return;const A=[...order,'add','set'],k=A.indexOf(cur())+Math.sign(sw);sw=0;swT=n;if(A[k])view(A[k])},{passive:false});
let tx0=null;$('#main').addEventListener('touchstart',e=>{tx0=e.target.closest('pre,textarea,input,#heat')?null:[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});$('#main').addEventListener('touchend',e=>{if(!tx0)return;const x=e.changedTouches[0].clientX-tx0[0],y=e.changedTouches[0].clientY-tx0[1];tx0=null;if(Math.abs(x)<70||Math.abs(x)<Math.abs(y)*2)return;const A=[...order,'add','set'],k=A.indexOf(cur())-Math.sign(x);if(A[k])view(A[k])},{passive:true});
$('#rail').onclick=""")
open('nv.js','w').write(j)
css='''#isl.open{background:#09090bb8;backdrop-filter:blur(38px) saturate(1.5);-webkit-backdrop-filter:blur(38px) saturate(1.5)}#isl.open::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;box-shadow:inset 0 -1px 0 #ffffff26,inset 0 0 0 1px #ffffff12;background:linear-gradient(180deg,#000 0 42px,#0000 130px),radial-gradient(70% 50% at 85% 100%,color-mix(in srgb,var(--ac) 13%,#0000),#0000)}
#head{position:relative}#main{background:#08090ab0;box-shadow:inset 0 1px 0 #ffffff26,inset 0 0 0 1px #ffffff14}#rail .end{background:#0d0d10;border-radius:14px}
.gh{font-size:13px;color:#a0a2a8;padding:12px 13px 4px;flex:none}.gh:first-of-type{padding-top:2px}
#main>*{animation:slide .55s cubic-bezier(.16,1,.3,1) both}@keyframes slide{from{opacity:0;filter:blur(7px);transform:translateX(var(--dx,0px))}}#main.quiet>*{animation:none}
@supports (animation-timeline:view()){@media (prefers-reduced-motion:no-preference){.list>li,.stats>li{animation:rise linear both;animation-timeline:view(block);animation-range:entry 0% entry 70%}@keyframes rise{from{opacity:.25;transform:translateY(16px) scale(.97)}}}}
#rail{padding-bottom:0;margin-bottom:12px}@media(max-width:700px){#rail{margin-bottom:0;padding-bottom:8px}.stats>li{padding:14px}.stats b{font-size:30px!important}}
#rail{scrollbar-width:none}#rail::-webkit-scrollbar{display:none}#main{overflow:hidden auto;scrollbar-width:thin;scrollbar-color:#ffffff3a #0000}#rail button{scroll-margin:36px 0 80px}
.app #isl.open{background:#09090bd6;backdrop-filter:none}
'''
a="@media(max-width:700px){#panel{";h=h.replace(a,css+a).replace("#rail .sp{display:none}#rail .end","#rail .sp,.gh{display:none}#rail .end")
h=h.replace("#main>*{animation:up .5s cubic-bezier(.2,.9,.2,1) both}","").replace("@keyframes up{from{opacity:0;transform:translateY(14px)}}","")
open('nv_head.html','w').write(h)
