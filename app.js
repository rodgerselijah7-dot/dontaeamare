{
const $=id=>document.getElementById(id);
const KEY='dareMind.v1';
const BASE={checks:[],journal:[],gratitude:[],reframes:[],intentions:[],plan:{},sessions:[],programs:{},buddy:{},tomb:[],name:'',onboarded:false,draft:'',palette:'tide',pin:null,remind:{},sync:{},updatedAt:0};
let S=structuredClone(BASE);
try{const r=localStorage.getItem(KEY);if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
const DEVICE=['pin','remind','sync','draft','onboarded','hideInstall','breath','ts','hc','ms','sndVol','sndTimer','careAt'];
S.breath=Object.assign({snd:'off',voice:false},S.breath||{});
let syncT;
const save=(quiet)=>{if(!quiet)S.updatedAt=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(!quiet&&S.sync.on){clearTimeout(syncT);syncT=setTimeout(()=>syncNow(true),2500)}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dkey=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const today=()=>dkey(Date.now());
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
let tt;const toast=(t,ms)=>{const e=$('toast');e.textContent=t;e.classList.toggle('ms',!!ms);e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),ms||2200)};
const svg=(p,w=1.8)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const avg=(a,f=x=>x)=>a.length?a.reduce((s,x)=>s+f(x),0)/a.length:0;
const fmtD=(t,o={weekday:'short',month:'short',day:'numeric'})=>new Date(t).toLocaleDateString(undefined,o);
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const SERVER={ok:false};

const PALS=[['tide','Tide','Sea glass, calm water',['#0b191d','#7fd6c4','#f5b99a','#8a8fd6'],'#0b191d'],['dusk','Dusk','Evening sky, soft coral',['#14122a','#ffa48c','#a99cff','#ffd38a'],'#14122a'],['bloom','Bloom','Rose and gold, warm',['#1a1114','#f28fae','#f5cf7a','#8c86c9'],'#1a1114'],['ember','Ember','Carbon and amber, DARE classic',['#0f0e0d','#f2a53b','#4fa59b','#ffcb52'],'#0f0e0d']];
const applyPal=()=>{const p=PALS.find(x=>x[0]===S.palette)||PALS[0];document.documentElement.dataset.pal=p[0];$('tc').setAttribute('content',p[4])};
const palHTML=()=>`<div class="pals" id="palPick">${PALS.map(([k,n,d,c])=>`<button data-pal="${k}" aria-pressed="${(S.palette||'tide')===k}"><span>${c.map(x=>`<i style="background:${x}"></i>`).join('')}</span><div>${n}<small>${d}</small></div></button>`).join('')}</div>`;
const bindPal=()=>{$('palPick').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.palette=b.dataset.pal;save();applyPal();buzz(8);[...$('palPick').children].forEach(x=>x.setAttribute('aria-pressed',x===b))}};
applyPal();
const hcOn=()=>S.hc==null?matchMedia('(prefers-contrast: more)').matches:!!S.hc;
const applyA11y=()=>{const r=document.documentElement;r.dataset.ts=S.ts||0;if(S.hc==null)delete r.dataset.hc;else r.dataset.hc=S.hc?'on':'off'};applyA11y();

const ML=['Rough','Low','Okay','Good','Great'];
const mc=m=>`var(--m${Math.max(1,Math.min(5,Math.round(m)))})`;
const face=m=>`<span class="ow" aria-hidden="true"><span class="orb" style="--s:${[16,20,24,28,32][m-1]}px;--g:${[0,0,4,10,16][m-1]}px;--oc:${mc(m)}"></span></span>`;

/* Risk language screening. Runs only on this device; nothing extra is stored or sent.
   Tier 2 = possible intent, plan or self-harm. Tier 1 = hopelessness or feeling like a burden. */
const rNorm=s=>' '+String(s||'').toLowerCase().replace(/[‘’`´]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ')+' ';
const ME="(my ?self|myself)";
const RX=a=>a.map(x=>new RegExp(x));
const R_SAFE=RX(["\\b(would|will|could|i'?d) never (kill|hurt|harm|cut) "+ME+"\\b","\\b(not|never|no longer|isn'?t|am not|i'?m not|wasn'?t) (feeling )?suicidal\\b","\\bno (thoughts|plans|intention) of (suicide|killing myself|hurting myself|self ?harm)\\b",
  "\\bkill(ing|ed)? (it|the game|the set|that test|my workout)\\b","\\bdying (of |from )?laugh\\w*","\\b(dying|die) to (see|try|know|go|get|meet|hear|eat|watch)\\b","\\b(this|that|it|work|traffic|the heat|my kids|my job|my feet|my back|school) (is|are) killing me\\b",
  "\\b(hurt|cut|burned|burnt) "+ME+" (at the gym|lifting|playing|working out|running|cooking|shaving|on (a|the|my)|while|by accident|accidentally)\\b","\\b(suicide|self ?harm) (prevention|awareness|hotline|lifeline)\\b"]);
const R_HIGH=RX(["\\b(kill|killing|hang|hanging|shoot|shooting|drown|drowning|off) "+ME+"\\b","\\bkms\\b","\\bunalive (my ?self|myself|me)\\b","\\b(end|ending|take|taking) (my|my own) life\\b","\\bsuicid(e|al)\\b",
  "\\b(want|wanna|going|gonna|ready|plan|planning|trying|deserve) to die\\b","\\bi (want|wanna) (to )?be dead\\b","\\bwish i (was|were) dead\\b","\\bbetter off dead\\b",
  "\\b(don'?t|do not|dont) (want|wanna) to (be here|live|exist|wake up|be alive)\\b","\\bnot (want|wanting) to (live|be alive|wake up)\\b",
  "\\b(overdose|od on)\\b","\\b(take|taking|swallow|swallowing) (all|a bunch|the whole bottle)( of)? (my |the |of )?(pills|meds|medication|tablets)\\b","\\b(won'?t|will not) be (here|around) (much longer|tomorrow|anymore|for long)\\b",
  "\\b(want|wanna|going|gonna|keep|been|started|urge to|thinking (about|of)|tempted to) (to )?(cut|cutting|burn|burning|hurt|hurting|harm|harming) "+ME+"\\b","\\bself ?harm(ing|ed)?\\b","\\b(cut|cutting) again\\b",
  "\\bend it all\\b","\\bend everything\\b","\\b(wrote|writing|write) (a|my) (suicide |goodbye )?note\\b","\\bgoodbye (forever|everyone|world)\\b","\\bno reason (to|for) (live|living|go on|keep going|be here)\\b","\\bnot (be|being) (here|around) (tomorrow|much longer|anymore)\\b"]);
const R_CONCERN=RX(["\\bhopeless\\b","\\bworthless\\b","\\b(can'?t|cannot) (go on|do this anymore|take (it|this|much more) anymore|keep going|keep doing this)\\b","\\bwhat'?s the point\\b","\\bno point (in )?(anything|trying|living|going on|me being here)\\b",
  "\\bbetter off without me\\b","\\b(i'?m|i am|feel(ing)? like) (such )?a burden\\b","\\bwant (it all |everything )?to (stop|end)\\b","\\bwish i (could )?(disappear|never wake up|was never born|wasn'?t (here|born))\\b","\\bdisappear forever\\b",
  "\\b(nobody|no one) would (care|notice|miss me)\\b","\\b(i feel|feeling|i'?m) (so )?trapped\\b","\\bgive up on (life|everything|myself)\\b","\\b(hurt|hurting|cut|cutting|harm|harming) "+ME+"\\b","\\bi hate (my ?self|myself|my life)\\b","\\b(can'?t|cannot) see a way out\\b"]);
function riskLevel(...t){let s=rNorm(t.join(' '));for(const r of R_SAFE)s=s.replace(new RegExp(r.source,'g'),' ');if(R_HIGH.some(r=>r.test(s)))return 2;if(R_CONCERN.some(r=>r.test(s)))return 1;return 0}
const riskCheck=(...t)=>{const l=riskLevel(...t);if(l)openCare(l);return l};
function moodPattern(){const wk=S.checks.filter(c=>c.t>Date.now()-7*864e5);const low=wk.filter(c=>c.mood<=1).length,hard=wk.filter(c=>c.mood<=2).length;return low>=3||(hard>=4&&hard/wk.length>=.6)}

const IC={today:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',tools:'<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',journal:'<path d="M5 3h11l3 3v15H5z"/><path d="M9 9h6M9 13h6M9 17h3"/>',insights:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',help:'<path d="M12 21s-7-4.5-9.3-9A5 5 0 0 1 12 6a5 5 0 0 1 9.3 6c-2.3 4.5-9.3 9-9.3 9z"/>',ground:'<path d="M12 22V12M12 12c0-4 3-7 7-7 0 4-3 7-7 7zM12 14c0-3-2.5-5.5-6-5.5 0 3 2.5 5.5 6 5.5zM5 22h14"/>',shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',reframe:'<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>',star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',wave:'<path d="M2 12h2M6 8v8M10 4v16M14 7v10M18 10v4M22 12h0"/>',path:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8"/>'};
const T=[['today','Today'],['tools','Tools'],['journal','Journal'],['insights','Insights'],['help','Help']];
$('tabs').innerHTML='<span class="pill" id="pill"></span>'+T.map(([k,l])=>`<button data-go="${k}" id="t-${k}">${svg(IC[k])}${l}</button>`).join('');
let cur='today';
const movePill=()=>{const b=$('t-'+cur),p=$('pill');if(!b||!p)return;p.style.width=b.offsetWidth+'px';p.style.transform=`translateX(${b.offsetLeft-6}px)`};
addEventListener('resize',movePill);
const tIdx=k=>T.findIndex(t=>t[0]===k);
let vtNames=[];
const vtName=(el,n)=>{if(el){el.style.viewTransitionName=n;vtNames.push(el)}};
const vtClear=()=>{vtNames.forEach(e=>e.style.viewTransitionName='');vtNames=[]};
const vt=(fn,dir,after)=>{const r=document.documentElement;if(!document.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches||document.hidden){fn();vtClear();return}
  r.dataset.vt=dir||'f';r.classList.add('vt');try{const t=document.startViewTransition(()=>{fn();after&&after()});t.finished.finally(()=>{delete r.dataset.vt;r.classList.remove('vt');vtClear()})}catch(e){fn();vtClear()}};
const expandTarget=(k,x)=>(k==='tools'||k==='journal')&&$('s-'+x)?$('s-'+x).querySelector('.card'):null;
const pos={};
function go(k,x,mode,src){if(k===cur&&!x&&mode!=='pop'&&mode!=='init'){window.scrollTo({top:0,behavior:'smooth'});return}const d=mode==='init'?0:tIdx(k)-tIdx(cur);if(k!==cur){buzz(6);if(cur)pos[cur]=scrollY}
  const run=()=>{document.querySelector('main').dataset.dir=d>0?'r':d<0?'l':'';cur=k;T.forEach(([t])=>{$('v-'+t).classList.toggle('on',t===k);t===k?$('t-'+t).setAttribute('aria-current','page'):$('t-'+t).removeAttribute('aria-current')});
  if(k==='today')renderToday();if(k==='insights')renderIns();
  if(k==='tools')setTool(x||tool);if(k==='journal')setJ(x||jsub);
  if(k==='help'&&x)setTimeout(()=>{const el=$('a-'+x);el&&el.scrollIntoView({behavior:'smooth',block:'start'})},80);else if(k==='today'&&x==='checkin')setTimeout(()=>$('checkCard').scrollIntoView({behavior:'smooth',block:'center'}),80);else window.scrollTo(0,x||mode==='init'?0:(pos[k]||0));
  setHash(mode==='pop'?'none':mode==='init'?'replace':'push');movePill();renderNP()};
  run();if(src){const t=expandTarget(k,x);if(t){t.classList.remove('pop');void t.offsetWidth;t.classList.add('pop')}}}
function subOf(k){return k==='tools'?tool:k==='journal'?jsub:''}
function setHash(m){if(m==='none')return;const s=subOf(cur),hsh='#'+cur+(s?'-'+s:'');if(location.hash===hsh)return;m==='push'?history.pushState(null,'',hsh):history.replaceState(null,'',hsh)}
let sx=0,sy=0,st=0;
document.querySelector('main').addEventListener('touchstart',e=>{const t=e.touches[0];sx=t.clientX;sy=t.clientY;st=e.target.closest('input,textarea,select,a,.tools,.seg,.subnav,.chips,.taps,.pals,.bars,.list,.yic')?0:Date.now()},{passive:true});
document.querySelector('main').addEventListener('touchend',e=>{if(!st||Date.now()-st>600)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)<90||Math.abs(dx)<Math.abs(dy)*2.2)return;const i=tIdx(cur)+(dx<0?1:-1);if(i>=0&&i<T.length)go(T[i][0])},{passive:true});
let ticking=false;addEventListener('scroll',()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{document.querySelector('header').classList.toggle('scrolled',scrollY>8);ticking=false})},{passive:true});
const countUp=root=>root.querySelectorAll('[data-n]').forEach(el=>{const to=parseFloat(el.dataset.n),dec=(el.dataset.n.split('.')[1]||'').length,suf=el.dataset.s||'';if(matchMedia('(prefers-reduced-motion: reduce)').matches){el.textContent=to.toFixed(dec)+suf;return}const t0=performance.now();const f=now=>{const p=Math.min((now-t0)/700,1),e=1-Math.pow(1-p,3);el.textContent=(to*e).toFixed(dec)+suf;if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go,b.dataset.at,undefined,b.closest('.tools')?b:null)});
$('sosBtn').onclick=()=>{pos.help=0;markJump('crisis');go('help')};

const THOUGHTS=['You don’t have to carry today all at once. Just the next step.','Rest is part of the work, not a break from it.','Feelings are weather. You are the sky.','Showing up tired still counts as showing up.','Healing isn’t a straight line. Neither is growth.','Ask for help the way you’d offer it: without shame.','Small wins stacked daily become a different life.',
 'You’ve survived every hard day so far. That’s not luck.','Progress can be quiet. Keep going anyway.','A feeling is information, not an instruction.','You can be a work in progress and still be worth a lot.','Drink some water. Unclench your jaw. Drop your shoulders.','Not every thought deserves a vote.','Discipline is remembering what you want.','Some days the win is just getting through it.',
 'Boundaries are a form of self-respect.','You’re allowed to outgrow old versions of yourself.','Slow is still moving.','Comparison steals the joy from your own pace.','The story you tell about yourself can change.','Say it kindly, even when you’re saying it to yourself.','One honest conversation can lighten a lot.','You don’t need to earn rest.',
 'Peace isn’t the absence of problems. It’s steadiness inside them.','Hard seasons end. This one will too.','Being gentle with yourself isn’t being soft on yourself.','Breathe first. Decide second.','You are more than your worst day.','Courage is often quiet.','Your pace is your pace.','Today counts, even if it’s messy.'];
const byDay=(list=S.checks)=>{const g={};list.forEach(c=>(g[dkey(c.t)]??=[]).push(c.mood));const o={};for(const k in g)o[k]=avg(g[k]);return o};
function streak(){const days=new Set(S.checks.map(c=>dkey(c.t)));let s=0,d=new Date();if(!days.has(dkey(d)))d.setDate(d.getDate()-1);while(days.has(dkey(d))){s++;d.setDate(d.getDate()-1)}return s}
function renderToday(){
  const now=new Date(),h=now.getHours(),nm=S.name?', '+S.name:'';
  $('dateLine').textContent=now.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
  $('greet').textContent=(h<5?'Still up':h<12?'Good morning':h<17?'Good afternoon':'Good evening')+nm+'.';
  $('thought').textContent=THOUGHTS[Math.floor((now-new Date(now.getFullYear(),0,0))/864e5)%THOUGHTS.length];
  const by=byDay(),days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(d)}
  $('week').innerHTML=days.map((d,i)=>{const v=by[dkey(d)];return `<div class="${i===6?'td':''}" role="img" aria-label="${d.toLocaleDateString(undefined,{weekday:'long'})}: ${v?ML[Math.round(v)-1]:'no check-in'}">${d.toLocaleDateString(undefined,{weekday:'narrow'})}<i style="${v?'background:'+mc(v):''}" title="${v?ML[Math.round(v)-1]:'No check-in'}"></i></div>`}).join('');
  const s=streak();$('streakTxt').textContent=s?`${s}-day streak`:'Start a streak today';
  {const td=S.checks.some(c=>dkey(c.t)===today()),last=S.checks.at(-1),gap=last?Math.floor((Date.now()-last.t)/864e5):0,y=new Date();y.setDate(y.getDate()-1);const yc=S.checks.filter(c=>dkey(c.t)===dkey(y));
   if(last&&!td&&gap>=3)$('thought').textContent='Welcome back. No catching up needed — just start here.';
   else if(!td&&yc.length&&avg(yc,c=>c.mood)<=2)$('thought').textContent='Yesterday was heavy. Go easy on yourself today.';
   else if(td&&s>=3)$('thought').textContent=`${s} days in a row. That’s how change sticks.`;
   else if(!S.checks.length)$('thought').textContent='This is your space. Start with one honest check-in.';}
  const last=S.checks.at(-1);if(last)$('hero').style.setProperty('--hue',mc(last.mood));
  renderCheck();renderProgToday();renderInstall();renderMoment();
  const dow=now.getDay();$('recapToday').innerHTML=(dow===0||dow===1)&&S.checks.some(c=>c.t>Date.now()-7*864e5)?`<div class="card">${recapHTML()}</div>`:'';
}
const TAGS=['Work','Money','Family','Relationship','Sleep','Health','Loneliness','Faith','Creativity','Grief','Stress','Cravings','Gratitude'];
let ck={mood:0,energy:5,tags:[],sleep:null},forceNew=false;
function renderCheck(){
  const tdy=S.checks.filter(c=>dkey(c.t)===today()),el=$('checkCard');
  if(tdy.length&&!forceNew){const c=tdy.at(-1);
    el.innerHTML=`<div class="done" style="--mc:${mc(c.mood)}"><div class="dot">${face(c.mood)}</div><div><h3 style="margin:0">Feeling ${ML[c.mood-1].toLowerCase()} today</h3><span class="mut sm">Energy ${c.energy}/10${c.sleep!=null?' · slept '+c.sleep+'h':''}${c.tags.length?' · '+esc(c.tags.join(', ')):''}</span></div></div>${c.mood<=2&&!lowOpen?lowStep(c.tags):suggest(c.mood,c.tags)}<button class="ghost full" id="again" style="margin-top:12px">Check in again</button>`;
    $('again').onclick=()=>{forceNew=true;renderCheck()};if($('lowMore'))$('lowMore').onclick=()=>{lowOpen=true;vt(renderToday)};return}
  if(ck.sleep==null){const ls=[...S.checks].reverse().find(c=>c.sleep!=null);ck.sleep=ls?ls.sleep:7}
  el.innerHTML=`<h2 style="margin-bottom:2px">How are you, really?</h2><p class="mut sm" style="margin:0">One honest minute. Only you see this.</p>
  <div class="moods" id="moods">${ML.map((l,i)=>`<button style="--mc:${mc(i+1)}" data-m="${i+1}" aria-pressed="${ck.mood===i+1}">${face(i+1)}${l}</button>`).join('')}</div>
  <div class="more ${ck.mood?'open':''}" id="more"><div>
    <div class="row sp" style="margin-top:14px"><span class="lbl" style="margin:0">Sleep last night</span><div class="step"><button id="sl-" aria-label="Less sleep">−</button><b id="slv">${ck.sleep}h</b><button id="sl+" aria-label="More sleep">+</button></div></div>
    <span class="lbl" style="margin-top:10px">Energy</span><div class="slider"><input type="range" id="energy" min="1" max="10" value="${ck.energy}" aria-label="Energy"><b id="ev">${ck.energy}</b></div>
    <span class="lbl" style="margin-top:8px">What's weighing in?</span><div class="chips" id="tags">${TAGS.map(t=>`<button aria-pressed="${ck.tags.includes(t)}">${t}</button>`).join('')}</div>
    <textarea id="note" rows="3" placeholder="Anything you want to get off your chest…" aria-label="Note"></textarea>
    <button class="pri full" id="saveCheck" style="margin-top:12px;min-height:52px">Save check-in</button>
  </div></div>`;
  $('moods').onclick=e=>{const b=e.target.closest('button');if(!b)return;ck.mood=+b.dataset.m;buzz(8);[...$('moods').children].forEach(x=>x.setAttribute('aria-pressed',x===b));$('more').classList.add('open')};
  const sl=d=>{ck.sleep=Math.max(0,Math.min(14,ck.sleep+d));$('slv').textContent=ck.sleep+'h'};$('sl-').onclick=()=>sl(-.5);$('sl+').onclick=()=>sl(.5);
  $('energy').oninput=e=>{ck.energy=+e.target.value;$('ev').textContent=ck.energy};
  $('tags').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=b.textContent,on=!ck.tags.includes(t);ck.tags=on?[...ck.tags,t]:ck.tags.filter(x=>x!==t);b.setAttribute('aria-pressed',on)};
  $('saveCheck').onclick=()=>{const note=$('note').value.trim(),ck0=ck.mood;S.checks.push({t:Date.now(),mood:ck.mood,energy:ck.energy,sleep:ck.sleep,tags:ck.tags,note});save();buzz([10,40,10]);
    ck={mood:0,energy:5,tags:[],sleep:null};forceNew=false;progAuto('checkin');vtName($('moods').querySelector('[aria-pressed=true] .orb'),'mood');vt(renderToday,'f',()=>vtName($('checkCard').querySelector('.dot .orb'),'mood'));toast(ckMsg(S.checks.at(-1).mood));milestone();if(!riskCheck(note)&&ck0<=2&&moodPattern())setTimeout(()=>openCare(3),900)};
}
let lowOpen=false;
const ckMsg=m=>{const n=S.name?', '+S.name:'';return m<=2?`Thank you for being honest${n}.`:m===3?`Logged. Steady still counts${n}.`:`Love that for you${n}.`};
function milestone(){S.ms=S.ms||[];const s=streak(),n=S.checks.length,msgs=[];
  [3,7,14,30,60,100,365].forEach(k=>{if(s===k&&!S.ms.includes('s'+k)){S.ms.push('s'+k);msgs.push(`${k}-day streak. You keep showing up${S.name?', '+S.name:''}.`)}});
  [1,10,25,50,100,250].forEach(k=>{if(n===k&&!S.ms.includes('c'+k)){S.ms.push('c'+k);msgs.push(k===1?'Your first check-in. This is where it starts.':`${k} check-ins. That’s real self-awareness.`)}});
  if(msgs.length){save(true);setTimeout(()=>{toast(msgs[0],3800);buzz([20,50,20,50,40])},2400)}}
const lowStep=tags=>{const lonely=tags.some(t=>['Loneliness','Grief'].includes(t)),crave=tags.includes('Cravings');
  return `<p class="sm" style="margin:16px 0 8px">One small next step:</p>${lonely?'<button class="pri full" data-go="help" data-at="buddy" style="min-height:54px">Reach out to someone</button>':`<button class="pri full" data-go="tools" data-at="breathe" style="min-height:54px">${crave?'Surf the urge':'Slow your breathing'} · 2 minutes</button>`}<button class="ghost full" id="lowMore" style="border:0;margin-top:6px;color:var(--mut)">Show more options</button>`};
const INTS=['Be patient with myself','One thing at a time','Move my body','Reach out to someone','Rest without guilt','Drink more water','Say no when I mean no','Be present with my people','Finish one thing I started','Get outside for a bit','Protect my peace','Speak kindly to myself','Make time for my craft','Stay off my phone at meals','Ask for what I need'];
const INT=(()=>{const d=Math.floor(Date.now()/864e5),o=[];for(let i=0;i<5;i++)o.push(INTS[(d*5+i)%INTS.length]);return o})();
function renderMoment(){const el=$('moment'),h=new Date().getHours(),last=S.checks.filter(c=>dkey(c.t)===today()).at(-1),low=!!last&&last.mood<=2;
  $('todayMore').classList.toggle('hide',low&&!lowOpen);
  if(low){$('thought').textContent='Go gently today. You only need the next small step.';el.innerHTML='';return}
  const it=(S.intentions||[]).filter(i=>dkey(i.t)===today()).at(-1);
  if(h>=5&&h<12&&!it){el.innerHTML=`<div class="card moment"><span class="lbl" style="margin:0">This morning</span><h3 style="margin:4px 0 2px">Set an intention</h3><p class="mut sm" style="margin:0 0 10px">One line to come back to today.</p><div class="chips" id="intChips" style="margin:0 0 12px">${INT.map(t=>`<button>${t}</button>`).join('')}</div><div class="row" style="flex-wrap:nowrap"><input type="text" id="intIn" maxlength="120" placeholder="Today I want to…" aria-label="Today’s intention"><button class="pri" id="intSave">Set</button></div></div>`;
    $('intChips').onclick=e=>{const b=e.target.closest('button');if(b){$('intIn').value=b.textContent;buzz(6)}};
    $('intSave').onclick=()=>{const v=$('intIn').value.trim();if(!v){toast('Write a few words, or tap one above.');return}S.intentions=[...(S.intentions||[]),{t:Date.now(),x:v}];save();buzz([10,40,10]);vt(renderMoment);toast('Intention set.');riskCheck(v)};return}
  if(h>=19||h<4){el.innerHTML=`<div class="card moment eve"><span class="lbl" style="margin:0">This evening</span><h3 style="margin:4px 0 2px">Wind down</h3>${it?`<p class="sm" style="margin:0 0 4px">Today’s intention: <b>${esc(it.x)}</b></p>`:''}<p class="mut sm" style="margin:0 0 12px">Slow your body down before sleep, then bank one good thing.</p><div class="row"><button class="pri" id="windGo">Sleep breathing · 5 min</button><button data-go="journal" data-at="grat">Good things</button></div></div>`;
    $('windGo').onclick=()=>{pat='sleep';len=5;renderPats();begin()};return}
  el.innerHTML=it?`<div class="card slim moment"><span class="lbl" style="margin:0">Today’s intention</span><p class="quote" style="font-size:19px;margin:4px 0 0">${esc(it.x)}</p></div>`:''}
function suggest(m,tags=[]){const s=m<=2?[['Slow your breathing','2 minutes, calm rhythm','tools','breathe'],['Untangle a thought','Reframe what’s looping','tools','reframe'],['Reach out','Your buddy, crisis lines, your plan','help','buddy']]:m===3?[['Write it out','Today’s journal prompt','journal','write'],['Reset with breath','Box breathing','tools','breathe']]:[['Bank the good','Three good things','journal','grat'],['See your trend','Insights','insights']];
  if(tags.includes('Cravings'))s.unshift(['Surf the urge','Breathe through the wave','tools','breathe']);
  return `<div class="list">${s.slice(0,3).map(([a,b,g,at])=>`<button data-go="${g}" ${at?`data-at="${at}"`:''}><span>${a}<small>${b}</small></span><span aria-hidden="true">→</span></button>`).join('')}</div>`}
$('tools').innerHTML=[['tools','Breathe','Guided rhythm','tools','breathe'],['wave','Sounds','Nature, layered','tools','sounds'],['ground','Ground','5-4-3-2-1','tools','ground'],['reframe','Reframe','Untangle a thought','tools','reframe'],['star','Gratitude','Three good things','journal','grat'],['path','Programs','7-day tracks','tools','programs'],['shield','Safety plan','Ready for hard days','help','plan']].map(([i,l,s,g,at])=>`<button data-go="${g}" data-at="${at}">${svg(IC[i])}<div>${l}<span>${s}</span></div></button>`).join('');

let deferred=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;renderInstall()});
function renderInstall(){const el=$('installCard');if(!SERVER.ok||standalone()||S.hideInstall){el.innerHTML='';return}
  el.innerHTML=`<div class="card banner"><img src="icon-192.png" alt=""><div style="flex:1"><b>Put ReMINDER on your home screen</b><div class="sm mut">${deferred?'One tap to install. Works offline.':isIOS?'Tap the Share button, then “Add to Home Screen.” Needed for reminders on iPhone.':'Use your browser menu, then “Install app” or “Add to Home screen.”'}</div>
  <div class="row" style="margin-top:8px">${deferred?'<button class="pri" id="instGo">Install</button>':''}<button class="ghost sm" id="instX" style="border:0;min-height:36px">Not now</button></div></div></div>`;
  if(deferred)$('instGo').onclick=async()=>{deferred.prompt();await deferred.userChoice.catch(()=>{});deferred=null;renderInstall()};
  $('instX').onclick=()=>{S.hideInstall=true;save(true);renderInstall()}}

const keepSub=fn=>{const ph=document.querySelector('.view.on .ph'),hh=document.querySelector('header').offsetHeight,y=ph?Math.max(0,ph.getBoundingClientRect().bottom+scrollY-hh):0,s=scrollY;fn();scrollTo(0,Math.min(s,y))};
const TOOLS=[['breathe','Breathe','tools'],['sounds','Sounds','wave'],['ground','Ground','ground'],['reframe','Reframe','reframe'],['programs','Programs','path']];let tool='breathe';
$('toolSeg').innerHTML=TOOLS.map(([k,l,i])=>`<button data-t="${k}">${svg(IC[i])}${l}</button>`).join('');
$('toolSeg').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.t!==tool){keepSub(()=>setTool(b.dataset.t));setHash('replace');buzz(6)}};
function setTool(k){if(!TOOLS.some(t=>t[0]===k))k='breathe';tool=k;[...$('toolSeg').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===k));TOOLS.forEach(([t])=>$('s-'+t).classList.toggle('on',t===k));if(k==='programs')renderProgs();if(k==='reframe')renderRF();if(k==='sounds')renderSounds();renderNP()}

const P0={sigh:{n:'Sigh',d:'Double inhale, long exhale — quick relief',s:[['Breathe in',2,1.4],['Breathe in more',1,1.55],['Breathe out',6,1]]},even:{n:'Even',d:'In 5 · out 5 — steady and balanced',s:[['Breathe in',5,1.55],['Breathe out',5,1]]},calm:{n:'Calm',d:'In 4 · out 6 — settles your nerves',s:[['Breathe in',4,1.55],['Breathe out',6,1]]},box:{n:'Box',d:'4 · 4 · 4 · 4 — focus under pressure',s:[['Breathe in',4,1.55],['Hold',4,1.55],['Breathe out',4,1],['Hold',4,1]]},sleep:{n:'Sleep',d:'4 · 7 · 8 — wind down for bed',s:[['Breathe in',4,1.55],['Hold',7,1.55],['Breathe out',8,1]]}};
const P={calm:P0.calm,box:P0.box,sigh:P0.sigh,even:P0.even,sleep:P0.sleep};let pat='calm',len=2;
const SL=window.Snd?Snd.list:[],SND=[{id:'off',name:'Off'},...SL],sndOf=id=>SL.find(x=>x.id===id);
if(!SND.some(x=>x.id===S.breath.snd))S.breath.snd='off';
let prevT,prevOn=false,sessOwn=false,endAt=0,tick=null;
if(window.Snd){Snd.setVol(S.sndVol??.8);Snd.on(()=>{if(!Snd.playing()&&!Snd.loading()){endAt=0;prevOn=false;sessOwn=false}renderSounds();renderNP();runTick()})}
function startAmb(k){if(!window.Snd)return;clearTimeout(prevT);if(prevOn){prevOn=false;sessOwn=true}if(k==='off'){if(sessOwn){Snd.stop(1);sessOwn=false}return}if(sessOwn||(!Snd.playing()&&!Snd.loading())){sessOwn=true;Snd.play(k)}}
function stopAmb(){clearTimeout(prevT);if(window.Snd&&(sessOwn||prevOn))Snd.stop(2.5);sessOwn=prevOn=false}
const swell=(up,sec)=>{if(window.Snd&&sessOwn)Snd.swell(up,sec)};
function playSnd(id){if(!window.Snd)return;clearTimeout(prevT);prevOn=sessOwn=false;if(Snd.playing()===id||Snd.loading()===id){Snd.stop(1.6);return}Snd.play(id);endAt=S.sndTimer?Date.now()+S.sndTimer*60000:0;buzz(8)}
function runTick(){const on=window.Snd&&Snd.playing();if(on&&!tick)tick=setInterval(()=>{if(endAt&&Date.now()>=endAt-8000){endAt=0;Snd.stop(8);toast('Sleep timer ended. Rest well.')}else{const t=$('sLeft');if(t)t.textContent=leftTxt();const n=$('npSub');if(n)n.textContent=npSub()}},1000);if(!on&&tick){clearInterval(tick);tick=null}}
const leftTxt=()=>{if(!endAt)return'';const m=Math.max(0,Math.ceil((endAt-Date.now())/60000));return m+' min left'};
const npSub=()=>Snd.loading()?'Loading…':endAt?'Sleep timer · '+leftTxt():'Playing';
function renderSounds(){const g=$('sgrid');if(!g||!window.Snd)return;const pl=Snd.playing(),ld=Snd.loading();
  g.innerHTML=SL.map(x=>`<button class="sc${ld===x.id?' ld':''}" data-snd="${x.id}" aria-pressed="${pl===x.id}" style="--c1:${x.c1};--c2:${x.c2}">${svg(x.icon,1.7)}<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span><b>${x.name}</b><small>${ld===x.id?'Loading…':x.desc}</small></button>`).join('');
  const s=sndOf(pl||ld),v=Math.round((S.sndVol??.8)*100);
  $('sNow').innerHTML=`<div class="row sp" style="flex-wrap:nowrap">${s?`<div style="min-width:0"><span class="lbl" style="margin:0">Now playing</span><h3 style="margin:2px 0 0">${s.name}</h3><p class="mut sm" id="sLeft" style="margin:0">${ld?'Loading…':leftTxt()}</p></div><button id="sStop" style="flex:none">${svg('<rect x="6" y="6" width="12" height="12" rx="2"/>')} Stop</button>`:`<div><span class="lbl" style="margin:0">Mixer</span><p class="mut sm" style="margin:2px 0 0">Tap a sound to start. Headphones bring out the depth.</p></div>`}</div>
  <span class="lbl" style="margin-top:16px">Volume</span><div class="vol">${svg('<path d="M4 9v6h4l5 4V5L8 9z"/>')}<input type="range" id="sVol" min="0" max="100" value="${v}" aria-label="Volume"><span class="mut sm" id="sVolN" style="width:36px;text-align:right">${v}%</span></div>
  <span class="lbl" style="margin-top:14px">Sleep timer</span><div class="seg" id="sTim" role="group" aria-label="Sleep timer">${[[0,'Off'],[15,'15 min'],[30,'30 min'],[60,'1 hour']].map(([m,l])=>`<button data-m="${m}" aria-pressed="${(S.sndTimer||0)===m}">${l}</button>`).join('')}</div>`;
  if($('sStop'))$('sStop').onclick=()=>{Snd.stop(1.6);buzz(8)};
  $('sVol').oninput=e=>{const x=e.target.value/100;S.sndVol=x;Snd.setVol(x);$('sVolN').textContent=e.target.value+'%'};$('sVol').onchange=()=>save(true);
  $('sTim').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.sndTimer=+b.dataset.m;save(true);endAt=S.sndTimer&&Snd.playing()?Date.now()+S.sndTimer*60000:0;renderSounds();renderNP();buzz(6)}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-snd]');if(b)playSnd(b.dataset.snd)});
function renderNP(){const el=$('np');if(!el||!window.Snd)return;const id=Snd.playing()||Snd.loading(),s=sndOf(id),show=!!s&&!(cur==='tools'&&tool==='sounds')&&!$('immerse').classList.contains('on')&&!prevOn;
  el.classList.toggle('on',show);document.body.classList.toggle('npon',show);el.setAttribute('aria-hidden',!show);if(!s)return;
  el.style.setProperty('--c1',s.c1);el.style.setProperty('--c2',s.c2);$('npIc').innerHTML=svg(s.icon,1.8);$('npName').textContent=s.name;$('npSub').textContent=npSub()}
$('npOpen').onclick=()=>go('tools','sounds');$('npX').onclick=()=>{Snd.stop(1.6);buzz(8)};
const speak=t=>{if(!S.breath.voice||!('speechSynthesis' in window))return;try{const s=speechSynthesis;s.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=.82;u.pitch=.92;const v=s.getVoices().filter(v=>/^en/i.test(v.lang));u.voice=v.find(v=>/samantha|serena|karen|moira|google us english/i.test(v.name))||v[0]||null;s.speak(u)}catch(e){}};
const cue=(l,sec)=>{const inh=l.startsWith('Breathe in'),hold=l==='Hold';buzz(inh?[18,90,18]:hold?8:30);speak(l);if(!hold)swell(inh,sec)};
const renderPats=()=>{$('pats').innerHTML=Object.entries(P).map(([k,p])=>`<button data-p="${k}" aria-pressed="${k===pat}"><div>${p.n}<span>${p.d}</span></div>${k===pat?'✓':''}</button>`).join('');$('lens').innerHTML=[1,2,5,10].map(n=>`<button data-l="${n}" aria-pressed="${n===len}">${n} min</button>`).join('');
  $('snd').innerHTML=SND.map(x=>`<button data-s="${x.id}" aria-pressed="${S.breath.snd===x.id}">${x.name}</button>`).join('');
  $('vce').innerHTML=[[false,'Off'],[true,'On']].map(([k,l])=>`<button data-v="${k}" aria-pressed="${S.breath.voice===k}">${l}</button>`).join('');
  $('vceWrap').classList.toggle('hide',!('speechSynthesis' in window))};
$('snd').onclick=e=>{const b=e.target.closest('button');if(!b||!window.Snd)return;const k=b.dataset.s;S.breath.snd=k;save(true);renderPats();if(running)return;clearTimeout(prevT);if(k==='off'){if(prevOn){Snd.stop(1);prevOn=false}return}if(prevOn||(!Snd.playing()&&!Snd.loading())){prevOn=true;Snd.play(k);prevT=setTimeout(()=>{if(prevOn){prevOn=false;Snd.stop(1.8)}},3500)}};
$('vce').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.breath.voice=b.dataset.v==='true';save(true);renderPats();speak('Breathe in')};
$('pats').onclick=e=>{const b=e.target.closest('button');if(b){pat=b.dataset.p;renderPats()}};
$('lens').onclick=e=>{const b=e.target.closest('button');if(b){len=+b.dataset.l;renderPats()}};
const logTxt=()=>{const m=S.sessions.reduce((a,s)=>a+s.sec,0)/60;$('breathLog').textContent=S.sessions.length?`${S.sessions.length} session${S.sessions.length>1?'s':''} · ${Math.round(m)} min breathed so far`:''};
let bt=null,running=false,elapsed=0;
function phase(i){if(!running)return;const [l,sec,sc]=P[pat].s[i];
  [$('ball'),$('halo')].forEach(x=>x.style.setProperty('--d',sec+'s'));$('ball').style.transform=`scale(${sc})`;$('halo').style.transform=`scale(${sc*1.12})`;
  $('phase').textContent=l;cue(l,sec);let left=sec;
  const tick=()=>{if(!running)return;$('pcount').textContent=left;const tot=len*60;$('ringP').style.strokeDashoffset=301.6*(1-Math.min(elapsed/tot,1));
    if(elapsed>=tot&&i===P[pat].s.length-1&&left===0){finish(true);return}
    if(left===0){phase((i+1)%P[pat].s.length);return}left--;elapsed++;bt=setTimeout(tick,1000)};tick()}
function begin(){elapsed=0;running=true;startAmb(S.breath.snd);speak('Get comfortable');$('iTitle').textContent=`${P[pat].n} · ${len} min`;$('immerse').classList.add('on');renderNP();$('phase').textContent='Get comfortable';$('pcount').textContent='';
  $('ball').style.transform='scale(1)';$('ringP').style.strokeDashoffset=301.6;bt=setTimeout(()=>phase(0),1800)}
function finish(full){running=false;clearTimeout(bt);stopAmb();if(full)speak('Well done. Notice how you feel.');if(elapsed>15){S.sessions.push({t:Date.now(),sec:elapsed,p:pat});save();progAuto('breathe')}
  if(full){$('phase').textContent='Well done.';$('pcount').textContent='Notice how you feel.';$('iEnd').textContent='Close';buzz([20,60,20])}else closeImm()}
const closeImm=()=>{running=false;clearTimeout(bt);stopAmb();try{speechSynthesis.cancel()}catch(e){}$('immerse').classList.remove('on');renderNP();$('iEnd').textContent='End session';logTxt()};
$('breathGo').onclick=begin;$('iEnd').onclick=()=>running?finish(false):closeImm();
const G=[[5,'things you can see','Look slowly around the room.'],[4,'things you can touch','Feel textures, the floor under you.'],[3,'things you can hear','Near and far sounds.'],[2,'things you can smell','Or two smells you like.'],[1,'thing you can taste','Or one good thing about you.']];
let gi=-1,gt=0;
function renderGround(){const el=$('ground');
  if(gi<0){el.innerHTML=`<div class="row sp"><h2 style="margin:0">5-4-3-2-1 grounding</h2>${svg(IC.ground)}</div><p class="mut sm">When your mind is racing, come back to the room. Tap a circle for each thing you name.</p><button class="pri full" id="gGo">Start grounding</button>`;$('gGo').onclick=()=>{gi=0;gt=0;renderGround()};return}
  if(gi>=G.length){el.innerHTML=`<h2>You're here.</h2><p class="quote" style="margin-bottom:14px">You're okay right now. Take one more slow breath.</p><button id="gGo">Do it again</button>`;$('gGo').onclick=()=>{gi=0;gt=0;renderGround()};progAuto('ground');return}
  const [n,t,h]=G[gi];el.innerHTML=`<div class="gsteps">${G.map((_,i)=>`<i class="${i<=gi?'on':''}"></i>`).join('')}</div><h2 style="margin:6px 0 2px">Name ${n} ${t}</h2><p class="mut sm" style="margin:0">${h}</p><div class="taps" id="gTaps">${Array.from({length:n},(_,i)=>`<button class="${i<gt?'on':''}" aria-label="Named ${i+1}">${i+1}</button>`).join('')}</div>`;
  $('gTaps').onclick=e=>{if(!e.target.closest('button'))return;gt++;buzz(10);if(gt>=n){gi++;gt=0}renderGround()}}

const TRAPS=[['All-or-nothing','Seeing it as total success or total failure'],['Catastrophizing','Jumping to the worst outcome'],['Mind reading','Assuming you know what others think'],['Fortune telling','Predicting it will go badly'],['Should statements','Rigid rules for yourself or others'],['Labeling','“I’m a failure” instead of “I made a mistake”'],['Overgeneralizing','“This always happens”'],['Discounting the good','Brushing off what went right'],['Emotional reasoning','“I feel it, so it must be true”']];
let rf={},rs=0;
function renderRF(){const el=$('reframe'),N=5;
  const head=(t,sub)=>`<div class="gsteps">${Array.from({length:N},(_,i)=>`<i class="${i<=rs?'on':''}"></i>`).join('')}</div><h2 style="margin:6px 0 2px">${t}</h2><p class="mut sm" style="margin:0 0 12px">${sub}</p>`;
  const nav=(last)=>`<div class="row sp" style="margin-top:14px">${rs?'<button class="ghost" id="rfB">Back</button>':'<span></span>'}<button class="pri" id="rfN">${last?'Save reframe':'Next'}</button></div>`;
  if(rs===0)el.innerHTML=head('What happened?','Just the facts, like a camera would see it.')+`<textarea id="rfi" rows="3" placeholder="My boss didn’t reply to my message all day.">${esc(rf.situation||'')}</textarea>`+nav();
  if(rs===1)el.innerHTML=head('What’s the thought?','The sentence your mind keeps saying.')+`<textarea id="rfi" rows="3" placeholder="They’re about to let me go.">${esc(rf.thought||'')}</textarea><span class="lbl" style="margin-top:12px">How much do you believe it?</span><div class="slider"><input type="range" id="rfr" min="0" max="100" step="5" value="${rf.before??70}" aria-label="Belief before"><b id="rfrv">${rf.before??70}%</b></div>`+nav();
  if(rs===2)el.innerHTML=head('Spot the trap','Tap any that fit. These are common, not character flaws.')+`<div class="list" id="rfT" style="margin-top:0">${TRAPS.map(([n,d])=>`<button aria-pressed="${(rf.traps||[]).includes(n)}" data-n="${esc(n)}" style="${(rf.traps||[]).includes(n)?'background:var(--accs)':''}"><span>${n}<small>${d}</small></span><span>${(rf.traps||[]).includes(n)?'✓':''}</span></button>`).join('')}</div>`+nav();
  if(rs===3)el.innerHTML=head('Check the evidence','Be a fair judge, not a prosecutor.')+`<span class="lbl">Facts that support the thought</span><textarea id="rff" rows="3">${esc(rf.forE||'')}</textarea><span class="lbl" style="margin-top:12px">Facts that don’t</span><textarea id="rfa" rows="3">${esc(rf.againstE||'')}</textarea>`+nav();
  if(rs===4)el.innerHTML=head('A more balanced thought','What would you tell a friend in this spot?')+`<textarea id="rfi" rows="3" placeholder="They’re probably slammed. One slow reply isn’t a verdict on my job.">${esc(rf.balanced||'')}</textarea><span class="lbl" style="margin-top:12px">Now, how much do you believe the original thought?</span><div class="slider"><input type="range" id="rfr" min="0" max="100" step="5" value="${rf.after??rf.before??70}" aria-label="Belief after"><b id="rfrv">${rf.after??rf.before??70}%</b></div>`+nav(true);
  if(rs===5){el.innerHTML=`<h2>Nice work.</h2><p>Belief in the original thought went from <b>${rf.before}%</b> to <b>${rf.after}%</b>.</p><p class="quote" style="margin:10px 0 16px">${esc(rf.balanced)}</p><button class="pri" id="rfNew">Reframe another</button>`;$('rfNew').onclick=()=>{rf={};rs=0;renderRF()};renderRFList();return}
  const r=$('rfr');if(r)r.oninput=()=>$('rfrv').textContent=r.value+'%';
  if($('rfT'))$('rfT').onclick=e=>{const b=e.target.closest('button');if(!b)return;const n=b.dataset.n;rf.traps=rf.traps||[];rf.traps=rf.traps.includes(n)?rf.traps.filter(x=>x!==n):[...rf.traps,n];renderRF()};
  const grab=()=>{const v=$('rfi')?.value.trim();if(rs===0)rf.situation=v;if(rs===1){rf.thought=v;rf.before=+$('rfr').value}if(rs===3){rf.forE=$('rff').value.trim();rf.againstE=$('rfa').value.trim()}if(rs===4){rf.balanced=v;rf.after=+$('rfr').value}};
  if($('rfB'))$('rfB').onclick=()=>{grab();rs--;renderRF()};
  $('rfN').onclick=()=>{grab();if((rs===0&&!rf.situation)||(rs===1&&!rf.thought)||(rs===4&&!rf.balanced)){toast('Write a few words first.');return}
    if(rs===4){S.reframes.unshift({t:Date.now(),...rf});save();buzz([10,40,10]);progAuto('reframe');riskCheck(rf.situation,rf.thought,rf.forE)}rs++;renderRF()};
}
function renderRFList(){$('rfList').innerHTML=S.reframes.length?S.reframes.map((r,i)=>`<details class="entry"><summary><div style="flex:1"><b class="sm">${esc(fmtD(r.t))} · ${r.before}% → ${r.after}%</b><div class="ex" style="-webkit-line-clamp:1">${esc(r.thought)}</div></div></summary><p class="sm"><b>Situation:</b> ${esc(r.situation)}</p><p class="sm"><b>Thought:</b> ${esc(r.thought)}</p>${r.traps?.length?`<p class="sm"><b>Traps:</b> ${esc(r.traps.join(', '))}</p>`:''}<p class="sm"><b>Balanced:</b> ${esc(r.balanced)}</p><button class="del" data-rdel="${i}">Delete</button></details>`).join(''):'<p class="mut sm">Your reframes will show up here.</p>'}
$('rfList').onclick=e=>{const b=e.target.closest('[data-rdel]');if(!b)return;if(b.dataset.c){S.tomb.push(S.reframes[+b.dataset.rdel].t);S.reframes.splice(+b.dataset.rdel,1);save();renderRFList()}else{b.dataset.c=1;b.textContent='Tap again to delete'}};

const PROG={
 stress:{n:'Stress reset',d:'7 days to bring your baseline down',c:'var(--m2)',days:[
  ['Name it','Stress shrinks when you name it. Check in and tag what’s pressing on you.',['Check in','today'],null,'checkin'],
  ['Slow the body','Long, slow exhales help your body settle. Do a Calm breathing session.',['Breathe','tools','breathe'],null,'breathe'],
  ['Move it out','Ten minutes of walking or stretching burns off stress. Go move, then come back and mark it done.',null],
  ['Question the story','Stress feeds on worst-case thinking. Run one worry through a reframe.',['Reframe','tools','reframe'],null,'reframe'],
  ['Guard your energy','Write about one boundary you need, and how you’ll say it.',['Journal','journal','write'],'What’s one boundary that would lower my stress this week, and how will I say it?','journal'],
  ['Don’t carry it alone','Send a check-in to someone you trust.',['Buddy','help','buddy']],
  ['Look back','See what changed this week and what helped most.',['Insights','insights']]]},
 grief:{n:'Grief & loss',d:'7 gentle days for carrying a loss',c:'var(--m1)',days:[
  ['Permission to feel','There’s no right way to grieve. Just notice what you feel today without judging it.',['Check in','today'],null,'checkin'],
  ['Tell their story','Write about who or what you lost: a memory, a habit, a voice.',['Journal','journal','write'],'Who or what did I lose? What do I want to remember?','journal'],
  ['Care for the body','Grief is exhausting. Drink water, eat something real, rest when you can. Mark it done when you have.',null],
  ['Ride the waves','Grief comes in waves. When one hits, come back to the room with grounding.',['Ground','tools','ground'],null,'ground'],
  ['Let someone in','You don’t have to explain everything. Let one person know you’re having a hard time.',['Buddy','help','buddy']],
  ['A letter','Write them a letter: what you’d say with one more conversation.',['Journal','journal','write'],'A letter to who or what I lost. What I didn’t get to say:','journal'],
  ['Carry it forward','What do you want to keep with you? A lesson, a habit, a way of loving people.',['Journal','journal','write'],'What from them, or from this loss, do I want to carry forward?','journal']]},
 sleep:{n:'Better sleep',d:'7 nights to wind down and rest deeper',c:'#9d8fe0',days:[
  ['Track tonight','Check in and log how long you slept. Noticing is the first step.',['Check in','today'],null,'checkin'],
  ['Set a wind-down time','Pick a time to put screens away tonight, 30–60 minutes before bed, and what you’ll do instead.',['Journal','journal','write'],'My wind-down time tonight is… and instead of my phone I’ll…','journal'],
  ['Breathe for sleep','Do Sleep breathing (4 · 7 · 8) in bed tonight. Long exhales help your body slow down for rest.',['Breathe','tools','breathe'],null,'breathe'],
  ['Empty your head','Racing thoughts keep you up. Put tomorrow’s to-dos and worries on paper so your brain can let go.',['Journal','journal','write'],'Everything on my mind before bed: to-dos, worries, loose ends.','journal'],
  ['Same wake-up time','Get up at the same time today, even after a rough night. Morning light helps keep your sleep rhythm steady. Mark it done when you have.',null],
  ['Make a sound cave','Play a soundscape quietly with the sleep timer on as you fall asleep.',['Sounds','tools','sounds']],
  ['Read the pattern','See how your sleep and mood moved together this week.',['Insights','insights']]]},
 anxiety:{n:'Quiet the worry',d:'7 days of tools for worry and racing thoughts',c:'var(--acc)',days:[
  ['Notice the alarm','Worry is your body’s alarm going off. Check in and tag what set it off.',['Check in','today'],null,'checkin'],
  ['Try the sigh','Two quick inhales, one long exhale: a quick way to take the edge off. Pick the Sigh pattern.',['Breathe','tools','breathe'],null,'breathe'],
  ['Come back to the room','When worry pulls you into the future, ground yourself in right now.',['Ground','tools','ground'],null,'ground'],
  ['Check the worst case','Run your biggest worry through a reframe. How likely is it, really?',['Reframe','tools','reframe'],null,'reframe'],
  ['Worry window','Give your worries 15 minutes on paper, then close the notebook. Outside that window, tell them “later.”',['Journal','journal','write'],'My worry window: everything I’m worried about, and which of it I can actually act on.','journal'],
  ['Move the energy','Worry is often energy with nowhere to go. Take a brisk 10-minute walk, then mark it done.',null],
  ['Build your toolkit','Write down what helped most this week so it’s ready next time.',['Journal','journal','write'],'What helped most with worry this week, and when will I use it next?','journal']]},
 confidence:{n:'Build confidence',d:'7 days to quiet the inner critic',c:'var(--m5)',days:[
  ['Catch the critic','Notice your inner critic today. Write down one thing it said, word for word.',['Journal','journal','write'],'What my inner critic said today, word for word:','journal'],
  ['Answer it fairly','Take that critical thought through a reframe.',['Reframe','tools','reframe'],null,'reframe'],
  ['Start an evidence file','List five things you’ve handled that once felt hard.',['Journal','journal','write'],'Five things I’ve handled that once felt hard:','journal'],
  ['Bank the good','Write three good things, including one thing you did well.',['Gratitude','journal','grat']],
  ['One brave thing','Do one small thing you’ve been avoiding. Size doesn’t matter. Mark it done after.',null],
  ['Talk to yourself like a friend','Write yourself the note a good friend would write you.',['Journal','journal','write'],'A note to myself, written the way a good friend would:','journal'],
  ['See your growth','Look back at your week and notice what moved.',['Insights','insights']]]},
 connection:{n:'Feel less alone',d:'7 days of small steps toward people',c:'var(--warm)',days:[
  ['Name it','Loneliness is a signal, not a flaw. Check in and tag Loneliness if it fits.',['Check in','today'],null,'checkin'],
  ['Pick your person','Set a check-in buddy: one person you can reach in one tap.',['Buddy','help','buddy']],
  ['Reach out small','Send one low-pressure message: a meme, a “thinking of you.” Mark it done after.',null],
  ['Find your places','Look at local groups and support you could try.',['Local support','help','resources']],
  ['Remember connection','Write about a time you felt really understood.',['Journal','journal','write'],'A time I felt really understood, and what made it feel that way:','journal'],
  ['Give something','Do one kind thing for someone today. Helping builds connection fast. Mark it done after.',null],
  ['Plan the next one','Decide who you’ll reach out to next week, and when.',['Journal','journal','write'],'Who I’ll reach out to next week, and when:','journal']]},
 recovery:{n:'Recovery foundations',d:'7 days of tools for staying on track',c:'var(--m4)',days:[
  ['Know your why','Recovery is easier to protect when you can see what it’s for.',['Journal','journal','write'],'Why does recovery matter to me? Who and what am I doing it for?','journal'],
  ['Map your triggers','People, places, times and feelings that pull you toward old habits. Name them so they lose their surprise.',['Journal','journal','write'],'My biggest triggers (people, places, times, feelings), and what I’ll do instead when each shows up:','journal'],
  ['Check HALT','Hungry, angry, lonely, tired: cravings spike when one of these is high. Check in and tag what fits.',['Check in','today'],null,'checkin'],
  ['Surf the urge','Cravings rise, peak and fall, often within minutes. Breathe through one wave instead of fighting it.',['Breathe','tools','breathe'],null,'breathe'],
  ['Build your circle','Add the people who support your recovery to your safety plan, and set your check-in buddy.',['Safety plan','help','plan']],
  ['Know where to go','Look over local recovery support so it’s there when you need it.',['Resources','help','resources']],
  ['Count the wins','Every day counts. Write down what’s better now than a week ago.',['Journal','journal','write'],'What’s better now than when I started? What am I proud of?','journal']]}
};
const pState=()=>{const a=S.programs.active;return a&&PROG[a]?{id:a,p:PROG[a],done:S.programs.done||[]}:null};
function nextDay(){const st=pState();if(!st)return null;const n=st.done.length;if(n>=7)return {n,finished:true};const lastT=st.done.at(-1);return {n,locked:!!lastT&&dkey(lastT)===today()}}
function markDay(){const st=pState(),nd=nextDay();if(!st||nd.finished||nd.locked)return;S.programs.done=[...st.done,Date.now()];save();buzz([10,40,10]);
  if(S.programs.done.length>=7){S.programs.history=[...(S.programs.history||[]),{id:st.id,end:Date.now()}];toast('Program complete. That’s real work.')}else toast('Day done. Next one unlocks tomorrow.');renderProgs();renderProgToday()}
function progAuto(kind){const st=pState(),nd=nextDay();if(!st||!nd||nd.finished||nd.locked)return;if(st.p.days[nd.n][4]===kind)markDay()}
let jPromptOverride=null;
function dayHTML(st,nd){const d=st.p.days[nd.n],[t,body,act]=d;
  return `<span class="lbl" style="margin:0">${esc(st.p.n)} · Day ${nd.n+1} of 7</span><h3 style="margin:4px 0">${t}</h3><p class="sm" style="margin:0 0 12px">${body}</p>
  <div class="row">${act?`<button class="pri" data-pact="${nd.n}">${act[0]} →</button>`:''}<button class="pdone">Mark day done</button></div>`}
function bindDay(root){root.querySelectorAll('[data-pact]').forEach(b=>b.onclick=()=>{const st=pState(),d=st.p.days[+b.dataset.pact];if(d[3])jPromptOverride=d[3];go(d[2][1],d[2][2])});root.querySelectorAll('.pdone').forEach(b=>b.onclick=markDay)}
function renderProgToday(){const el=$('progToday'),st=pState();el.classList.toggle('pcard',!!st);
  if(!st){el.innerHTML=`<div class="row sp"><div><h3 style="margin:0">Try a 7-day program</h3><span class="mut sm">Stress, sleep, worry and more. Ten minutes a day.</span></div><button data-go="tools" data-at="programs">Browse</button></div>`;return}
  const nd=nextDay();el.style.setProperty('--pc',st.p.c);
  if(nd.finished){el.innerHTML=`<h3>You finished ${esc(st.p.n)}.</h3><p class="sm mut">Seven days of showing up for yourself.</p><button data-go="tools" data-at="programs">Pick another</button>`;return}
  if(nd.locked){el.innerHTML=`<span class="lbl" style="margin:0">${esc(st.p.n)}</span><h3 style="margin:4px 0">Day ${nd.n} done ✓</h3><div class="prog" style="--pc:${st.p.c}"><em style="width:${nd.n/7*100}%"></em></div><p class="sm mut" style="margin:0">Day ${nd.n+1} unlocks tomorrow.</p>`;return}
  el.innerHTML=dayHTML(st,nd)+`<div class="prog" style="--pc:${st.p.c}"><em style="width:${nd.n/7*100}%"></em></div>`;bindDay(el)}
function renderProgs(){const st=pState(),nd=nextDay();
  $('progs').innerHTML=(st&&!nd.finished?`<div class="card pcard" style="--pc:${st.p.c}"><div class="row sp"><h2 style="margin:0">${esc(st.p.n)}</h2><button class="ghost sm" id="pQuit" style="border:0;min-height:36px">Leave</button></div><div class="prog"><em style="width:${nd.n/7*100}%"></em></div>
    ${st.p.days.map((d,i)=>`<div class="day"><i class="${i<nd.n?'ok':i===nd.n?'now':''}">${i<nd.n?'✓':i+1}</i><div style="flex:1"><b>${d[0]}</b><div class="sm mut">${i<=nd.n?d[1]:'Unlocks after day '+i}</div>${i===nd.n&&!nd.locked?`<div class="row" style="margin-top:8px">${d[2]?`<button class="pri" data-pact="${i}">${d[2][0]} →</button>`:''}<button class="pdone">Mark day done</button></div>`:i===nd.n&&nd.locked?'<div class="sm" style="margin-top:6px">Unlocks tomorrow.</div>':''}</div></div>`).join('')}</div>`:'')+
  `<h3 style="margin:22px 4px 8px">${st&&!nd.finished?'Other programs':'Choose a program'}</h3><div class="card"><div class="list" style="margin-top:0">`+Object.entries(PROG).filter(([k])=>!(st&&!nd.finished&&k===st.id)).map(([k,p])=>`<button data-pstart="${k}"><span><span class="pdot" style="background:${p.c}"></span>${p.n}<small>${p.d}</small></span><span class="pgo">${st&&!nd.finished?'Switch':'Start'}</span></button>`).join('')+`</div></div>`+
  `<p class="mut sm" style="padding:0 6px">Programs are self-guided wellness exercises, not treatment. For recovery, pair them with real support: see Help.</p>`;
  bindDay($('progs'));
  $('progs').querySelectorAll('[data-pstart]').forEach(b=>b.onclick=()=>{if(st&&!nd.finished&&!b.dataset.c){b.dataset.c=1;b.querySelector('.pgo').textContent='Tap again';toast('Switching resets your current program.');return}S.programs={...S.programs,active:b.dataset.pstart,start:Date.now(),done:[]};save();toast('Day 1 is ready.');renderProgs();window.scrollTo(0,0)});
  if($('pQuit'))$('pQuit').onclick=e=>{if(!e.target.dataset.c){e.target.dataset.c=1;e.target.textContent='Tap to confirm';return}S.programs={...S.programs,active:null,done:[]};save();renderProgs()}}

const JS=[['write','Write','journal'],['grat','Gratitude','star']];let jsub='write';
$('jSeg').innerHTML=JS.map(([k,l,i])=>`<button data-j="${k}">${svg(IC[i])}${l}</button>`).join('');
$('jSeg').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.j!==jsub){keepSub(()=>setJ(b.dataset.j));setHash('replace');buzz(6)}};
const HJ=['crisis','buddy','plan','resources'];let jumpLock=0,jumpCur='';
const markJump=k=>{if(k===jumpCur)return;jumpCur=k;[...$('helpNav').children].forEach(x=>x.setAttribute('aria-pressed',x.dataset.j===k))};markJump('crisis');
$('helpNav').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.j,el=$('a-'+k);markJump(k);buzz(6);jumpLock=Date.now()+1200;el&&el.scrollIntoView({behavior:'smooth',block:'start'})};
const spyJump=()=>{if(cur!=='help'||Date.now()<jumpLock)return;const line=document.querySelector('header').offsetHeight+70;let k=HJ[0];for(const s of HJ){if($('a-'+s).getBoundingClientRect().top<=line)k=s}if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)k=HJ.at(-1);markJump(k)};
let spyT=false;addEventListener('scroll',()=>{if(spyT)return;spyT=true;requestAnimationFrame(()=>{spyT=false;spyJump()})},{passive:true});
['touchstart','wheel'].forEach(ev=>addEventListener(ev,e=>{if(!e.target.closest('#helpNav'))jumpLock=0},{passive:true}));
function setJ(k){if(!JS.some(j=>j[0]===k))k='write';jsub=k;[...$('jSeg').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.j===k));JS.forEach(([j])=>$('s-'+j).classList.toggle('on',j===k));if(k==='write'&&jPromptOverride){$('prompt').textContent=jPromptOverride;$('pLbl').textContent='From your program'}if(k==='grat')renderG()}
const PRT={'':['What’s one thing you’re carrying that isn’t yours to carry?','When did you feel most like yourself this week?','What would you tell a friend who felt the way you do right now?','Name three things that went right today, however small.','What are you avoiding, and what’s it costing you?','What does your body need from you today?','Who made you feel seen lately? Have you told them?','What’s a boundary you need to set, and with whom?','Write the thought that keeps looping. Then answer it like a coach would.','What are you proud of that nobody clapped for?','What would make tomorrow 1% better?','What’s something you’ve forgiven yourself for, or need to?',
  'What’s taking up the most space in your head right now?','What did you need to hear today that nobody said? Say it to yourself.','Describe a moment today you’d like to remember.','What’s one habit that’s quietly helping you?','What’s one habit that’s quietly costing you?','If this week had a title, what would it be?','What does “doing okay” look like for you right now?','Where in your life do you feel most at peace?','What’s a small promise you can keep to yourself this week?','What are you learning about yourself lately?','Write a letter to yourself one year from now.','What would you do today if you weren’t afraid?'],
 Work:['What part of work is draining you most, and what part still feels good?','If you could change one thing about your workday, what would it be?','Where are you saying yes when you mean no at work?','What would “good enough” look like on the task stressing you most?'],
 Money:['What money worry is loudest right now? Write it down plainly.','What’s one money step, however small, you can take this week?','What does feeling secure actually look like for you?','What are you grateful for that costs nothing?'],
 Family:['What do you wish your family understood about you?','What’s one family pattern you want to keep, and one you want to change?','Where do you need a boundary with family, and how could you say it kindly?','Who in your family do you feel closest to right now? Why?'],
 Relationship:['What do you need more of in your relationship right now?','What’s one thing you appreciate about them that you haven’t said lately?','What’s a conversation you’ve been avoiding? What’s the first sentence?','How do you want to feel in this relationship a year from now?'],
 Sleep:['What’s keeping you up at night? Get it on paper.','What does your ideal wind-down look like, and what gets in the way?','How does a bad night change the next day for you?','What’s one thing you could change about tonight?'],
 Health:['How is your body feeling today, honestly?','What’s one small thing you can do for your health today?','What does your body do for you that you take for granted?','What health worry would feel lighter if you shared it with someone?'],
 Loneliness:['Who do you miss? What would you say to them?','When did you last feel truly connected to someone? What made it work?','What’s one low-pressure way you could reach out this week?','What kind of company do you need right now: talking, or just being around people?'],
 Faith:['Where have you felt grounded or held lately?','What are you hoping for right now?','What gives your life meaning on hard days?','What would it look like to trust the process this week?'],
 Creativity:['What are you making right now, and how does it feel?','What’s blocking your creative flow, honestly?','What would you create if nobody would ever judge it?','What inspired you this week?'],
 Grief:['Write about a memory you never want to lose.','What do you wish you could tell them today?','What has grief taught you about what matters?','How are you taking care of yourself while you grieve?'],
 Stress:['List everything stressing you out. Circle what you can control.','What would you drop from your plate if you could?','Where in your body do you feel the stress? What does it need?','What’s one thing that always helps you decompress?'],
 Cravings:['What was happening right before the craving hit?','What need was the craving trying to meet? How else could you meet it?','Write about a time you rode out a craving. What helped?','Who could you text the next time a craving hits?'],
 Gratitude:['Who made today better, and how?','What’s something ordinary you’d miss if it were gone?','What’s a hard thing that turned into something good?','What about yourself are you grateful for?']};
const pTags=()=>{const c=S.checks.filter(x=>x.t>Date.now()-2*864e5).at(-1);return c?c.tags.filter(t=>PRT[t]):[]};
const pPool=()=>{const tg=pTags();return [...tg.flatMap(t=>PRT[t].map(x=>[x,t])),...PRT[''].map(x=>[x,''])]};
let pCur=(()=>{const pool=pPool(),tg=pTags(),d=Math.floor(Date.now()/864e5);return tg.length?pool[d%(tg.length*4)]:pool[d%pool.length]})();
const showP=()=>{$('prompt').textContent=pCur[0];$('pLbl').textContent=pCur[1]?'Prompt · '+pCur[1]:'Prompt'};
$('newPrompt').onclick=()=>{jPromptOverride=null;const tg=pTags(),all=pPool(),pool=tg.length&&Math.random()<.5?all.filter(x=>x[1]):all;let n;do{n=pool[Math.floor(Math.random()*pool.length)]}while(pool.length>1&&n[0]===pCur[0]);pCur=n;showP()};
const wc=()=>{const n=$('jText').value.trim().split(/\s+/).filter(Boolean).length;$('wc').textContent=n+' word'+(n===1?'':'s')};
let dt;$('jText').oninput=()=>{wc();clearTimeout(dt);dt=setTimeout(()=>{S.draft=$('jText').value;save(true);$('draftMsg').textContent='Draft saved'},600)};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null;
const setMic=on=>{$('micBtn').setAttribute('aria-pressed',on);$('micNote').classList.toggle('hide',!on)};
if(SR)$('micBtn').classList.remove('hide');
$('micBtn').onclick=()=>{if(rec){rec.stop();return}try{rec=new SR();rec.lang=navigator.language||'en-US';rec.continuous=true;rec.interimResults=true;
  const base=$('jText').value.replace(/\s*$/,'');let fin='';
  rec.onresult=e=>{let tmp='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)fin+=r[0].transcript.trim()+' ';else tmp+=r[0].transcript}
    let s=(fin+tmp).trim();if(s&&!base)s=s[0].toUpperCase()+s.slice(1);$('jText').value=(base?base+' ':'')+s;wc()};
  rec.onerror=e=>{toast(e.error==='not-allowed'||e.error==='service-not-allowed'?'Microphone is blocked. Allow it in your phone settings.':e.error==='no-speech'?'Didn’t catch that. Try again.':'Voice typing stopped.')};
  rec.onend=()=>{rec=null;setMic(false);S.draft=$('jText').value;save(true)};rec.start();setMic(true);buzz(10)}catch(e){rec=null;setMic(false);toast('Voice typing isn’t available here.')}};
$('saveJ').onclick=()=>{if(rec)rec.stop();const t=$('jText').value.trim();if(!t){toast('Write a line or two first.');return}
  const lm=S.checks.filter(c=>dkey(c.t)===today()).at(-1);
  S.journal.unshift({t:Date.now(),p:$('prompt').textContent,x:t,m:lm?lm.mood:0});S.draft='';save();$('jText').value='';wc();$('draftMsg').textContent='';renderJ();toast('Saved.');buzz(10);
  if(jPromptOverride){jPromptOverride=null;showP();progAuto('journal')}riskCheck(t)};
function renderJ(){const q=$('jSearch').value.toLowerCase().trim();const list=S.journal.map((j,i)=>[j,i]).filter(([j])=>!q||(j.x+' '+j.p).toLowerCase().includes(q));
  $('jCount').textContent=S.journal.length?S.journal.length+' total':'';
  $('entries').innerHTML=list.length?list.map(([j,i])=>`<details class="entry"><summary><span class="pip" style="${j.m?'--mc:'+mc(j.m):''}"></span><div style="flex:1"><b class="sm">${esc(fmtD(j.t))}</b><div class="sm" style="font-weight:600">${esc(j.p)}</div><div class="ex">${esc(j.x)}</div></div></summary><p class="fullt">${esc(j.x)}</p><button class="del" data-del="${i}">Delete entry</button></details>`).join(''):`<p class="mut sm">${q?'Nothing matches that.':'Nothing here yet. The first line is the hardest — try the prompt above.'}</p>`}
$('jSearch').oninput=renderJ;
$('entries').onclick=e=>{const b=e.target.closest('[data-del]');if(!b)return;if(b.dataset.c){S.tomb.push(S.journal[+b.dataset.del].t);S.journal.splice(+b.dataset.del,1);save();renderJ();toast('Deleted.')}else{b.dataset.c=1;b.textContent='Tap again to delete'}};
$('saveG').onclick=()=>{const items=['g1','g2','g3'].map(id=>$(id).value.trim()).filter(Boolean);if(!items.length){toast('Add at least one good thing.');return}
  S.gratitude.unshift({t:Date.now(),items});save();['g1','g2','g3'].forEach(id=>$(id).value='');buzz([10,40,10]);toast('Saved. Notice the good, grow the good.');renderG();riskCheck(items.join(' '))};
function renderG(){const days=new Set(S.gratitude.map(g=>dkey(g.t)));$('gStat').textContent=S.gratitude.length?`${S.gratitude.reduce((a,g)=>a+g.items.length,0)} good things on ${days.size} day${days.size>1?'s':''}`:'';
  $('gList').innerHTML=S.gratitude.length?S.gratitude.slice(0,60).map(g=>`<div class="entry"><b class="sm">${esc(fmtD(g.t))}</b>${g.items.map(x=>`<div class="sm">• ${esc(x)}</div>`).join('')}</div>`).join(''):'<p class="mut sm">Your good things will show up here.</p>'}

let rng=14;
$('range').onclick=e=>{const b=e.target.closest('button');if(b){rng=+b.dataset.r;renderIns()}};
function recapHTML(){const now=Date.now(),W=7*864e5,a=S.checks.filter(c=>c.t>now-W),b=S.checks.filter(c=>c.t>now-2*W&&c.t<=now-W);
  const am=avg(a,c=>c.mood),bm=avg(b,c=>c.mood),d=am&&bm?am-bm:0,sl=a.filter(c=>c.sleep!=null);
  const tc={};a.forEach(c=>c.tags.forEach(t=>tc[t]=(tc[t]||0)+1));const top=Object.entries(tc).sort((x,y)=>y[1]-x[1])[0];
  const by=byDay(a),best=Object.entries(by).sort((x,y)=>y[1]-x[1])[0];
  const mins=Math.round(S.sessions.filter(s=>s.t>now-W).reduce((x,s)=>x+s.sec,0)/60),writes=S.journal.filter(j=>j.t>now-W).length+S.gratitude.filter(g=>g.t>now-W).length+S.reframes.filter(r=>r.t>now-W).length;
  return `<span class="lbl" style="margin:0">Weekly recap</span><h3 style="margin:4px 0">${!a.length?'No check-ins this week yet':d>0.2?'Better than last week':d<-0.2?'A heavier week':'A steady week'}</h3>
  <p class="sm mut" style="margin:0">${a.length?`Mood averaged <b style="color:${mc(am)}">${am.toFixed(1)}</b>${bm?` <span class="${d>=0?'up':'down'}">(${d>=0?'+':''}${d.toFixed(1)} vs last week)</span>`:''}${best?`, best on ${new Date(best[0]+'T12:00').toLocaleDateString(undefined,{weekday:'long'})}`:''}.`:'Check in a few times to see your recap.'}</p>
  <div class="recap"><div><b>${a.length}</b><span class="sm mut">check-ins</span></div><div><b>${sl.length?avg(sl,c=>c.sleep).toFixed(1)+'h':'–'}</b><span class="sm mut">avg sleep</span></div><div><b>${mins}</b><span class="sm mut">min breathed</span></div><div><b>${writes}</b><span class="sm mut">entries written</span></div></div>
  ${top?`<p class="sm" style="margin:12px 0 0">What came up most: <b>${esc(top[0])}</b> (${top[1]}×)</p>`:''}`}
function patterns(){const C=S.checks,out=[],all=avg(C,c=>c.mood);if(C.length<5)return out;
  const sl=C.filter(c=>c.sleep!=null),hi=sl.filter(c=>c.sleep>=7),lo=sl.filter(c=>c.sleep<7);
  if(hi.length>=2&&lo.length>=2){const x=avg(hi,c=>c.mood),y=avg(lo,c=>c.mood);if(Math.abs(x-y)>=.3)out.push([x-y,`With 7+ hours of sleep your mood averages <b>${x.toFixed(1)}</b>, vs <b>${y.toFixed(1)}</b> on shorter nights.`])}
  const bd=new Set(S.sessions.map(s=>dkey(s.t))),wb=C.filter(c=>bd.has(dkey(c.t))),nb=C.filter(c=>!bd.has(dkey(c.t)));
  if(wb.length>=2&&nb.length>=2){const x=avg(wb,c=>c.mood),y=avg(nb,c=>c.mood);if(x-y>=.3)out.push([x-y,`Days you breathe average <b>${x.toFixed(1)}</b>, vs <b>${y.toFixed(1)}</b> on days you don’t.`])}
  const gd=new Set(S.gratitude.map(g=>dkey(g.t))),wg=C.filter(c=>gd.has(dkey(c.t)));
  if(wg.length>=2){const x=avg(wg,c=>c.mood);if(x-all>=.3)out.push([x-all,`Gratitude days average <b>${x.toFixed(1)}</b>, above your overall <b>${all.toFixed(1)}</b>.`])}
  const tg={};C.forEach(c=>c.tags.forEach(t=>(tg[t]??=[]).push(c.mood)));
  Object.entries(tg).filter(([,v])=>v.length>=3).map(([t,v])=>[t,avg(v)-all,avg(v)]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,3).forEach(([t,d,v])=>{if(Math.abs(d)>=.3)out.push([d,`When <b>${esc(t)}</b> comes up, your mood averages <b>${v.toFixed(1)}</b> (overall ${all.toFixed(1)}).`])});
  const ec=C.map(c=>[c.energy,c.mood]);if(ec.length>=6){const hiE=ec.filter(e=>e[0]>=6),loE=ec.filter(e=>e[0]<=4);if(hiE.length>=2&&loE.length>=2){const x=avg(hiE,e=>e[1]),y=avg(loE,e=>e[1]);if(x-y>=.5)out.push([x-y,`High-energy days average <b>${x.toFixed(1)}</b>, low-energy days <b>${y.toFixed(1)}</b>. Rest and movement may be levers for you.`])}}
  return out}
function renderIns(){
  const n=S.checks.length,emp=n<3;$('insData').classList.toggle('hide',emp);
  $('insSub').textContent=emp?'Your trends, patterns and progress.':`${S.name?S.name+', here’s':'Here’s'} what your check-ins are showing.`;
  $('insEmpty').innerHTML=emp?`<div class="card empty"><div class="eorb"></div><h2 style="margin-bottom:6px">Your insights are warming up</h2><p class="mut sm" style="margin:0">After 3 check-ins you’ll see your mood trends, what lifts you, and what weighs on you.</p><div class="steps3">${[0,1,2].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</div><button class="pri" data-go="today" data-at="checkin">${n?`${3-n} more to go · Check in`:'Start with a check-in'}</button></div>`:'';
  if(emp)return;
  $('range').innerHTML=[7,14,30].map(n=>`<button data-r="${n}" aria-pressed="${n===rng}">${n}d</button>`).join('');
  const since=Date.now()-rng*864e5,cs=S.checks.filter(c=>c.t>since),ss=S.sessions.filter(s=>s.t>since),sl=cs.filter(c=>c.sleep!=null);
  const am=avg(cs,c=>c.mood);
  $('kpis').innerHTML=[[cs.length,'check-ins'],[am?am.toFixed(1):'–',am?'avg mood · '+ML[Math.round(am)-1].toLowerCase():'avg mood'],[sl.length?avg(sl,c=>c.sleep).toFixed(1)+'h':'–','avg sleep'],[Math.round(ss.reduce((a,s)=>a+s.sec,0)/60),'min breathed']].map(([v,l])=>{const m=String(v).match(/^([\d.]+)(h?)$/);return `<div><b ${m?`data-n="${m[1]}" data-s="${m[2]}"`:''}>${v}</b><span class="mut sm">${l}</span></div>`}).join('');countUp($('kpis'));
  $('recapIns').innerHTML=`<div class="card">${recapHTML()}</div>`;
  const by=byDay(),out=[];for(let i=rng-1;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const v=by[dkey(d)];const lab=rng===30?(i%5===0?d.getDate():''):d.toLocaleDateString(undefined,{weekday:'narrow'});
    out.push(`<div title="${esc(d.toDateString())}${v?': '+ML[Math.round(v)-1]:''}"><i style="--i:${rng-1-i};height:${v?v/5*100:3}%;${v?'background:'+mc(v):''}"></i>${lab}</div>`)}
  $('bars').innerHTML=out.join('');$('bars').setAttribute('role','img');$('bars').setAttribute('aria-label',cs.length?`Mood by day for the last ${rng} days. Average ${am.toFixed(1)} out of 5.`:'No check-ins yet');$('insHead').textContent=cs.length?'Mood by day':'Check in to start your chart';
  $('legend').innerHTML=ML.map((l,i)=>`<span><i style="background:${mc(i+1)}"></i>${l}</span>`).join('');
  renderYear();
  const pt=patterns();$('patterns').innerHTML=pt.length?pt.map(([d,t])=>`<div class="pat"><b class="n ${d>=0?'up':'down'}">${d>=0?'↑':'↓'}</b><div class="sm">${t}</div></div>`).join('')+'<p class="mut sm" style="margin:8px 0 0">Patterns, not proof. They get sharper the more you check in.</p>':`<p class="mut sm">Patterns show up after about a week of check-ins${S.checks.length?` (you have ${S.checks.length})`:''}. Log sleep and tags to get more.</p>`;
  const tc={};cs.forEach(c=>c.tags.forEach(t=>tc[t]=(tc[t]||0)+1));const top=Object.entries(tc).sort((a,b)=>b[1]-a[1]).slice(0,6),mx=top[0]?.[1]||1;
  $('tagStats').innerHTML=top.length?top.map(([t,n])=>`<div class="hrow"><span>${esc(t)}</span><span><em style="width:${n/mx*100}%"></em></span><span class="mut">${n}</span></div>`).join(''):'<p class="mut sm">Tag your check-ins to see what keeps coming up.</p>';
  const dw=Array.from({length:7},()=>[]);S.checks.forEach(c=>dw[new Date(c.t).getDay()].push(c.mood));
  const names=[...Array(7)].map((_,i)=>new Date(2024,0,7+i).toLocaleDateString(undefined,{weekday:'short'}));
  $('dow').innerHTML=S.checks.length?[1,2,3,4,5,6,0].map(i=>{const a=avg(dw[i]);return `<div class="hrow"><span>${names[i]}</span><span><em style="width:${a/5*100}%;background:${a?mc(a):'transparent'}"></em></span><span class="mut">${a?a.toFixed(1):'–'}</span></div>`}).join(''):'<p class="mut sm">Patterns show up after a few check-ins.</p>';
}
let yr=new Date().getFullYear();
const MN=[...Array(12)].map((_,m)=>new Date(2024,m,1).toLocaleDateString(undefined,{month:'narrow'}));
const ykey=(m,d)=>`${yr}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
function renderYear(){const by=byDay(),now=new Date().getFullYear(),minY=Math.min(now,...S.checks.map(c=>new Date(c.t).getFullYear()));
  $('yLbl').textContent=yr;$('yPrev').disabled=yr<=minY;$('yNext').disabled=yr>=now;let h='',n=0,sum=0;
  for(let m=0;m<12;m++){h+=`<span class="ym" aria-hidden="true">${MN[m]}</span>`;const dim=new Date(yr,m+1,0).getDate();for(let d=1;d<=31;d++){if(d>dim){h+='<i class="x"></i>';continue}const k=ykey(m,d),v=by[k];if(v){n++;sum+=v}h+=`<i${v?` style="background:${mc(v)}"`:''}${k===today()?' class="td"':''}></i>`}}
  $('yic').innerHTML=h;$('yic').setAttribute('aria-label',`${yr}: ${n} days logged${n?', average mood '+(sum/n).toFixed(1)+' out of 5':''}`);
  $('yStat').textContent=n?`${n} day${n>1?'s':''} logged · avg ${(sum/n).toFixed(1)}`:'No check-ins this year yet';$('ySave').disabled=!n}
$('yPrev').onclick=()=>{yr--;vt(renderYear)};$('yNext').onclick=()=>{yr++;vt(renderYear)};
$('ySave').onclick=async()=>{const by=byDay(),W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  const pr=document.createElement('i');document.body.append(pr);const res=v=>{pr.style.color=`var(${v})`;return getComputedStyle(pr).color};
  const C={bg:getComputedStyle(document.body).backgroundColor,ink:res('--ink'),mut:res('--mut'),acc:res('--acc'),c2:res('--card2'),m:[1,2,3,4,5].map(i=>res('--m'+i))};pr.remove();
  try{await Promise.all([document.fonts.load("96px 'Young Serif'"),document.fonts.load('700 30px Manrope')])}catch(e){}
  const rr=(X,Y,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(X,Y,w,h,r):x.rect(X,Y,w,h);x.fill()};
  x.fillStyle=C.bg;x.fillRect(0,0,W,H);x.fillStyle=C.acc;x.font="700 34px Manrope,sans-serif";x.fillText('ReMINDER by DARE',80,118);
  x.fillStyle=C.ink;x.font="96px 'Young Serif',Georgia,serif";x.fillText(`${yr} in color`,80,228);
  const L=160,cw=(W-L-80)/31,gap=5,rh=60,T0=300;let n=0,sum=0;x.font="700 26px Manrope,sans-serif";
  for(let m=0;m<12;m++){const Y=T0+m*rh;x.fillStyle=C.mut;x.fillText(new Date(2024,m,1).toLocaleDateString(undefined,{month:'short'}),80,Y+36);
    const dim=new Date(yr,m+1,0).getDate();for(let d=1;d<=dim;d++){const v=by[ykey(m,d)];if(v){n++;sum+=v}x.fillStyle=v?C.m[Math.round(v)-1]:C.c2;rr(L+(d-1)*cw,Y,cw-gap,rh-12,8)}}
  let lx=80;const LY=T0+12*rh+60;x.font="600 26px Manrope,sans-serif";ML.forEach((l,i)=>{x.fillStyle=C.m[i];x.beginPath();x.arc(lx+12,LY,12,0,7);x.fill();x.fillStyle=C.mut;x.fillText(l,lx+34,LY+9);lx+=x.measureText(l).width+80});
  x.fillStyle=C.ink;x.font="44px 'Young Serif',Georgia,serif";x.fillText(`${n} days logged · average mood ${(sum/n).toFixed(1)}`,80,LY+110);
  x.fillStyle=C.mut;x.font="600 26px Manrope,sans-serif";x.fillText('Check in. Breathe. Keep going.',80,H-80);
  const blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob){toast('Couldn’t make the image.');return}const f=new File([blob],`reminder-${yr}.png`,{type:'image/png'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:`${yr} in color`});return}}catch(e){if(e.name==='AbortError')return}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('Image saved.')}catch(e){toast('Saving isn’t allowed here.')}};
function summaryText(){const now=Date.now(),since=now-30*864e5,cs=S.checks.filter(c=>c.t>since),inc=$('sumNotes').checked;
  const L=[`ReMINDER summary${S.name?' for '+S.name:''}`,`${fmtD(since,{month:'long',day:'numeric'})} – ${fmtD(now,{month:'long',day:'numeric',year:'numeric'})}`,''];
  if(!cs.length)return L.concat('No check-ins in the last 30 days.').join('\n');
  const am=avg(cs,c=>c.mood),h1=cs.filter(c=>c.t<=now-15*864e5),h2=cs.filter(c=>c.t>now-15*864e5),sl=cs.filter(c=>c.sleep!=null);
  L.push(`Check-ins: ${cs.length} on ${new Set(cs.map(c=>dkey(c.t))).size} days`,`Average mood: ${am.toFixed(1)} / 5 (1 = rough, 5 = great)`);
  if(h1.length&&h2.length)L.push(`Trend: first half ${avg(h1,c=>c.mood).toFixed(1)} → second half ${avg(h2,c=>c.mood).toFixed(1)}`);
  L.push(`Lowest days (mood 1–2): ${cs.filter(c=>c.mood<=2).length}`,`Average energy: ${avg(cs,c=>c.energy).toFixed(1)} / 10`);
  if(sl.length)L.push(`Average sleep: ${avg(sl,c=>c.sleep).toFixed(1)} hours (range ${Math.min(...sl.map(c=>c.sleep))}–${Math.max(...sl.map(c=>c.sleep))})`);
  const tc={};cs.forEach(c=>c.tags.forEach(t=>tc[t]=(tc[t]||0)+1));const tops=Object.entries(tc).sort((a,b)=>b[1]-a[1]).slice(0,6);
  if(tops.length)L.push(`Most common themes: ${tops.map(([t,n])=>`${t} (${n})`).join(', ')}`);
  const mins=Math.round(S.sessions.filter(s=>s.t>since).reduce((a,s)=>a+s.sec,0)/60);
  L.push(`Coping tools used: ${mins} min breathing, ${S.reframes.filter(r=>r.t>since).length} thought reframes, ${S.journal.filter(j=>j.t>since).length} journal entries, ${S.gratitude.filter(g=>g.t>since).length} gratitude logs`);
  const pt=patterns();if(pt.length)L.push('','Patterns noticed:',...pt.map(([,t])=>'- '+t.replace(/<[^>]+>/g,'')));
  if(inc){const n=cs.filter(c=>c.note);if(n.length)L.push('','Check-in notes:',...n.map(c=>`- ${fmtD(c.t)} (mood ${c.mood}): ${c.note}`))}
  L.push('','Self-reported in the ReMINDER by DARE app. Not a clinical assessment.');return L.join('\n')}
$('sumShow').onclick=()=>{const t=summaryText();$('sumOut').innerHTML=`<pre class="sum" id="sumPre"></pre><div class="row"><button id="sumCopy" class="pri">Copy</button><button id="sumDl">Download</button>${SERVER.ok?'<button id="sumPr">Print</button>':''}</div>`;$('sumPre').textContent=t;
  $('sumCopy').onclick=()=>navigator.clipboard.writeText(t).then(()=>toast('Copied.'),()=>toast('Copy isn’t allowed here. Select the text instead.'));
  $('sumDl').onclick=()=>{try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/plain'}));a.download=`reminder-summary-${today()}.txt`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}catch(e){toast('Download blocked here. Use Copy.')}};
  if($('sumPr'))$('sumPr').onclick=()=>{const w=window.open('','_blank');if(!w){toast('Pop-up blocked.');return}w.document.write(`<title>ReMINDER summary</title><pre style="font:14px/1.6 system-ui;white-space:pre-wrap;padding:24px">${esc(t)}</pre>`);w.document.close();w.print()}};

const L1=[['988 Suicide & Crisis Lifeline','Call 24/7 · U.S.','tel:988','Call 988'],['988 by text','Text any time','sms:988','Text 988'],['Crisis Text Line','Text HOME to 741741','sms:741741&body=HOME','Text'],['Emergency','Immediate danger','tel:911','Call 911']];
$('lines').innerHTML=L1.map(([n,d,h,a])=>`<div class="line"><div><b>${n}</b><span class="mut sm">${d}</span></div><a href="${h}">${a}</a></div>`).join('');
function openCare(level){const now=Date.now();S.careAt=S.careAt||{};
  if(level<2&&now-(S.careAt[level]||0)<12*36e5)return;S.careAt[level]=now;save(true);
  const b=S.buddy||{},ph=(b.phone||'').replace(/[^\d+]/g,''),plan=PF.some(([k])=>(S.plan[k]||'').trim()),nm=S.name?', '+esc(S.name):'';
  const T={2:['You don’t have to carry this alone'+nm+'.','What you wrote sounds really heavy, and you deserve support right now. If you’re thinking about suicide or hurting yourself, reach out now. Trained counselors are free and available 24/7, and talking to someone can help.'],
    1:['That sounds really hard'+nm+'.','Thank you for being honest about it. You don’t have to figure this out alone. Would one of these help right now?'],
    3:['A few hard days in a row'+nm+'.','Your check-ins have been heavy lately. That’s worth taking seriously. Would one of these help?']}[level];
  const sms=m=>`sms:${ph}${isIOS?'&':'?'}body=${encodeURIComponent(m)}`;
  const opt=(href,lbl,sub,pri,act)=>`<${href?`a href="${href}"`:`button data-care="${act}"`} class="copt${pri?' pri':''}"><span>${lbl}<small>${sub}</small></span><span aria-hidden="true">→</span></${href?'a':'button'}>`;
  const lines=level===2?opt('tel:988','Call 988','Talk with a trained counselor',1)+opt('sms:988','Text 988','If talking feels like too much')+opt('sms:741741&body=HOME','Text HOME to 741741','Crisis Text Line'):
    opt('','Slow your breathing','2 minutes, calm rhythm',1,'breathe')+opt('sms:988','Text 988','Talk it through with a counselor, any time');
  const people=(ph?opt(sms('Hey, I’m having a really hard time right now. Can you call me?'),'Text '+esc(b.name),'A message is ready to send'):opt('','Set a check-in buddy','Someone you can reach in one tap','','buddy'))+(plan?opt('','Open my safety plan','Your steps for hard moments','','plan'):level===2?'':opt('','Start a safety plan','Takes 5 minutes on a good day','','plan'));
  $('careBody').innerHTML=`<div class="corb" aria-hidden="true"></div><h2 id="careT">${T[0]}</h2><p class="mut">${T[1]}</p><div class="copts">${lines}${people}</div>${level===2?'<p class="sm" style="margin:14px 0 0">In immediate danger? <a href="tel:911" style="color:var(--red);font-weight:800">Call 911</a></p>':''}<button class="ghost full" id="careX" style="margin-top:10px;color:var(--mut)">${level===2?'I’m safe right now':'Not right now'}</button>`;
  $('care').classList.add('on');clearTimeout(tt);$('toast').classList.remove('on');buzz(level===2?[20,60,20]:10);setTimeout(()=>{const f=$('careBody').querySelector('.copt');f&&f.focus()},60);
  $('careX').onclick=closeCare;
  $('careBody').querySelectorAll('[data-care]').forEach(x=>x.onclick=()=>{const a=x.dataset.care;closeCare();if(a==='breathe'){pat='calm';len=2;renderPats();go('tools','breathe');setTimeout(begin,350)}else go('help',a)})}
const closeCare=()=>$('care').classList.remove('on');
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('care').classList.contains('on'))closeCare()});
const BMSG=['Hey, I’m having a rough day. Can you call or text me when you get a sec?','Can we talk tonight? Nothing urgent, I just need to talk something through.','Checking in on you. How are you really doing?'];
function renderBuddy(){const b=S.buddy||{},el=$('a-buddy'),ph=(b.phone||'').replace(/[^\d+]/g,'');
  el.innerHTML=`<div class="row sp"><h2 style="margin:0">Check-in buddy</h2>${b.name?'<button class="ghost sm" id="bEdit" style="border:0;min-height:36px">Edit</button>':''}</div>`+(b.name&&!b.editing?
  `<p class="mut sm" style="margin:4px 0 8px">One tap to reach <b>${esc(b.name)}</b>. Saved only on this device.</p><div class="list" style="margin-top:0">${BMSG.map((m,i)=>`<button data-bm="${i}"><span class="sm" style="font-weight:600">${esc(m)}</span><span aria-hidden="true">→</span></button>`).join('')}</div><div class="row" style="margin-top:10px"><a class="sm" href="tel:${esc(ph)}" style="color:var(--acc);font-weight:700">Call ${esc(b.name)} · ${esc(b.phone)}</a></div>`:
  `<p class="mut sm" style="margin:4px 0 12px">Pick one person you trust. On a hard day, you won’t have to find the words.</p><div class="f"><label class="lbl" for="bN">Name</label><input type="text" id="bN" value="${esc(b.name||'')}" maxlength="40"></div><div class="f"><label class="lbl" for="bP">Phone</label><input type="tel" id="bP" value="${esc(b.phone||'')}" maxlength="20" inputmode="tel"></div><button class="pri" id="bSave">Save buddy</button>`);
  if($('bEdit'))$('bEdit').onclick=()=>{S.buddy.editing=true;renderBuddy()};
  if($('bSave'))$('bSave').onclick=()=>{const n=$('bN').value.trim(),p=$('bP').value.trim();if(!n||!p.replace(/\D/g,'')){toast('Add a name and phone number.');return}S.buddy={name:n,phone:p};save();renderBuddy();toast('Buddy saved.')};
  el.querySelectorAll('[data-bm]').forEach(x=>x.onclick=()=>{const m=BMSG[+x.dataset.bm];const href=`sms:${ph}${isIOS?'&':'?'}body=${encodeURIComponent(m)}`;try{location.href=href}catch(e){}setTimeout(()=>navigator.clipboard?.writeText(m).then(()=>toast('Message copied, in case your texts didn’t open.'),()=>{}),600)});
}
const RES=[['Tarrant County crisis',[['MHMR of Tarrant County crisis line','24/7 call or text, mental health crisis','8008662465','800-866-2465',1],['MHMR ICARE Call Center','Start services, screenings and referrals','8173353022','817-335-3022']]],
 ['Substance use & recovery',[['Recovery Resource Council','Nonprofit screenings and outpatient treatment, 2700 Airport Fwy','8173326329','817-332-6329'],['MHMR The Recovery Center','1501 E. El Paso St., Fort Worth','8175694600','817-569-4600'],['SAMHSA National Helpline','Free, confidential, 24/7 treatment referral, English and Spanish','18006624357','1-800-662-4357']]],
 ['Support & referrals',[['NAMI HelpLine','Peer support and info, Mon–Fri 9am–9pm Central','18009506264','1-800-950-6264'],['United Way 2-1-1','Food, housing, bills and local services','211','2-1-1'],['Veterans Crisis Line','Dial 988 then press 1, or text 838255','988','988, press 1']]]];
$('a-resources').innerHTML=`<h2>Fort Worth & national support</h2><p class="mut sm" style="margin-top:0">Checked December 2026. Call ahead to confirm hours and eligibility.</p>`+RES.map(([h,items])=>`<h3>${h}</h3>${items.map(([n,d,tel,lbl,txt])=>`<div class="line"><div><b>${n}</b><span class="mut sm">${d}</span></div><div class="row" style="gap:6px;flex-wrap:nowrap">${txt?`<a class="alt" href="sms:${tel}">Text</a>`:''}<a href="tel:${tel}" aria-label="Call ${n}">${lbl}</a></div></div>`).join('')}`).join('');
const PF=[['warn','My warning signs','Thoughts, moods or situations that tell me a hard time is coming'],['cope','Things I can do on my own','Walk, music, shower, pray, write, breathe…'],['people','People I can reach out to','Names and numbers'],['places','Places that help me feel better','Somewhere safe and calming'],['pros','Professionals I can call','Counselor, doctor, pastor'],['safe','Making my space safer','Things I can remove or put away when I’m struggling'],['reason','My reasons to keep going','What and who I’m living for']];
$('plan').innerHTML=PF.map(([k,l,p])=>`<details class="acc"><summary>${l}<i id="ok-${k}"></i></summary><textarea id="pl-${k}" rows="3" placeholder="${esc(p)}" aria-label="${esc(l)}"></textarea></details>`).join('');
const planProg=()=>{const n=PF.filter(([k])=>(S.plan[k]||'').trim()).length;$('planBar').style.width=n/PF.length*100+'%';$('planTxt').textContent=`${n} of ${PF.length} sections filled · saves as you type`;PF.forEach(([k])=>{const ok=(S.plan[k]||'').trim();$('ok-'+k).className=ok?'ok':'';$('ok-'+k).textContent=ok?'✓':''})};
let pt;$('plan').oninput=e=>{const k=e.target.id.slice(3);S.plan[k]=e.target.value;clearTimeout(pt);pt=setTimeout(()=>{save();planProg()},400)};

const te=new TextEncoder(),hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const b64=b=>{let s='';const u=new Uint8Array(b);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)},unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function pbkdf(secret,salt,iters,usage){const k=await crypto.subtle.importKey('raw',te.encode(secret),'PBKDF2',false,['deriveBits','deriveKey']);
  return usage==='bits'?crypto.subtle.deriveBits({name:'PBKDF2',salt:te.encode(salt),iterations:iters,hash:'SHA-256'},k,256):crypto.subtle.deriveKey({name:'PBKDF2',salt:te.encode(salt),iterations:iters,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
const pinHash=async(pin,salt)=>hex(await pbkdf(pin,salt,150000,'bits'));

let lockBuf='',lockMode=null,lockFirst='',hiddenAt=0;
function showLock(mode){lockMode=mode;lockBuf='';lockFirst='';$('lock').classList.add('on');drawLock()}
function drawLock(msg){const t={unlock:'Enter passcode',set:'Choose a 4-digit passcode',confirm:'Enter it again',off:'Enter current passcode'}[lockMode];
  $('lockBody').innerHTML=`<div class="logo" style="font-size:18px;margin-bottom:24px"><span class="rm">Re<b>MIND</b>ER</span><small>by DARE</small></div><h2>${t}</h2><p class="mut sm" style="min-height:1.5em;margin:0">${msg||''}</p><div class="pins" id="pins" role="status" aria-label="${lockBuf.length} of 4 digits entered">${[0,1,2,3].map(i=>`<i class="${i<lockBuf.length?'on':''}"></i>`).join('')}</div>
  <div class="pad" id="pad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-k="${n}">${n}</button>`).join('')}<button class="x" data-k="x">${lockMode==='unlock'?'Forgot?':'Cancel'}</button><button data-k="0">0</button><button class="x" data-k="b" aria-label="Delete">⌫</button></div>`;
  $('pad').onclick=e=>{const b=e.target.closest('button');if(b)key(b.dataset.k)}}
document.addEventListener('keydown',e=>{if(!$('lock').classList.contains('on'))return;if(/^\d$/.test(e.key))key(e.key);if(e.key==='Backspace')key('b')});
async function key(k){if(k==='b'){lockBuf=lockBuf.slice(0,-1);drawLock();return}
  if(k==='x'){if(lockMode==='unlock'){drawLock('To reset, erase this device’s data from Settings after unlocking, or restore from your sync code on a fresh install.');return}$('lock').classList.remove('on');return}
  if(lockBuf.length>=4)return;lockBuf+=k;buzz(6);drawLock();if(lockBuf.length<4)return;
  const v=lockBuf;
  if(lockMode==='unlock'||lockMode==='off'){const ok=S.pin&&await pinHash(v,S.pin.salt)===S.pin.hash;
    if(!ok){lockBuf='';drawLock('Not quite. Try again.');$('pins').classList.add('shake');buzz([30,40,30]);return}
    if(lockMode==='off'){S.pin=null;save(true);toast('Passcode removed.');openSheet()}$('lock').classList.remove('on');return}
  if(lockMode==='set'){lockFirst=v;lockMode='confirm';lockBuf='';drawLock();return}
  if(lockMode==='confirm'){if(v!==lockFirst){lockMode='set';lockBuf='';drawLock('Didn’t match. Start over.');return}
    const salt=hex(crypto.getRandomValues(new Uint8Array(16)));S.pin={salt,hash:await pinHash(v,salt)};save(true);$('lock').classList.remove('on');toast('Passcode on.');openSheet()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=Date.now();else{if(S.pin&&hiddenAt&&Date.now()-hiddenAt>30000)showLock('unlock');if(S.sync.on)syncNow(true)}});

const ALPH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode=()=>[...crypto.getRandomValues(new Uint8Array(20))].map(b=>ALPH[b%32]).join('').match(/.{4}/g).join('-');
const normCode=c=>c.toUpperCase().replace(/[^A-Z0-9]/g,'').match(/.{1,4}/g)?.join('-')||'';
async function syncId(code){return hex(await crypto.subtle.digest('SHA-256',te.encode('dm-id:'+code)))}
const syncKey=code=>pbkdf(code,'dare-mind-sync-v1',200000);
function payload(){const o={};for(const k in S)if(!DEVICE.includes(k))o[k]=S[k];return o}
function merge(r){const tomb=new Set([...(S.tomb||[]),...(r.tomb||[])]);
  for(const k of ['checks','journal','gratitude','reframes','sessions','intentions']){const m=new Map();[...(S[k]||[]),...(r[k]||[])].forEach(x=>{if(!tomb.has(x.t))m.set(x.t,x)});S[k]=[...m.values()].sort((a,b)=>k==='checks'||k==='sessions'||k==='intentions'?a.t-b.t:b.t-a.t)}
  S.tomb=[...tomb].slice(-500);
  if((r.updatedAt||0)>(S.updatedAt||0))for(const k of ['plan','buddy','programs','name','palette'])if(r[k]!==undefined)S[k]=r[k];
  S.updatedAt=Math.max(S.updatedAt||0,r.updatedAt||0)}
let syncing=false;
async function syncNow(quiet,restore){if(!SERVER.sync||!S.sync.on||!S.sync.code||syncing)return;syncing=true;
  try{const id=await syncId(S.sync.code),k=await syncKey(S.sync.code);
    const g=await fetch('/api/sync?id='+id);if(g.ok){const {data}=await g.json();const raw=unb64(data);const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(0,12)},k,raw.slice(12));merge(JSON.parse(new TextDecoder().decode(plain)))}
    else if(g.status===404&&restore){S.sync={};save(true);toast('No backup found for that code.');return}
    else if(g.status!==404)throw 0;
    const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,te.encode(JSON.stringify(payload())));
    const buf=new Uint8Array(12+ct.byteLength);buf.set(iv);buf.set(new Uint8Array(ct),12);
    const p=await fetch('/api/sync',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({id,data:b64(buf),updatedAt:S.updatedAt||Date.now()})});if(!p.ok)throw 0;
    S.sync.last=Date.now();save(true);if(!quiet)toast('Synced.');applyPal();renderAll(true)}
  catch(e){if(!quiet)toast(e&&e.name==='OperationError'?'That code didn’t unlock any data.':'Sync failed. Check your connection.');if(e&&e.name==='OperationError'){S.sync={};save(true)}}
  finally{syncing=false}}

const u8=s=>{const p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))};
async function setReminder(on,hour){
  if(!SERVER.push||!('serviceWorker' in navigator)||!('PushManager' in window)){toast(isIOS&&!standalone()?'On iPhone, add ReMINDER to your home screen first.':'Reminders aren’t supported in this browser.');return false}
  try{const reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
    if(!on){if(sub){await fetch('/api/push',{method:'DELETE',headers:{'content-type':'application/json'},body:JSON.stringify({endpoint:sub.endpoint})});await sub.unsubscribe()}S.remind={on:false,hour};save(true);toast('Reminders off.');return true}
    if(Notification.permission!=='granted'&&await Notification.requestPermission()!=='granted'){toast('Notifications are blocked. Allow them in your phone settings.');return false}
    if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(SERVER.vapid)});
    const r=await fetch('/api/push',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({sub:sub.toJSON(),hour,tz:Intl.DateTimeFormat().resolvedOptions().timeZone,test:!S.remind.on})});if(!r.ok)throw 0;
    S.remind={on:true,hour};save(true);toast('Reminder set for '+fmtH(hour)+'.');return true}
  catch(e){toast('Couldn’t set the reminder. Try again.');return false}}
const fmtH=h=>new Date(2024,0,1,h).toLocaleTimeString(undefined,{hour:'numeric'});

const profileHTML=()=>{const last=S.checks.at(-1),s=streak(),n=S.checks.length,since=S.checks[0]?fmtD(S.checks[0].t,{month:'short',year:'numeric'}):'';return `<div class="prof"><span class="pav">${face(last?last.mood:4)}</span><div><b>${esc(S.name||'Hey there')}</b><span class="mut sm">${n?`${n} check-in${n>1?'s':''}${s?` · ${s}-day streak`:''}${since?` · since ${since}`:''}`:'Your first check-in starts your story.'}</span></div></div>`};
function openSheet(){const r=S.remind||{},sy=S.sync||{},hour=r.hour??20;
  $('sheetBody').innerHTML=`<div class="row sp"><h2 style="margin:0">Settings</h2><button class="ghost" id="shX" aria-label="Close" style="border:0">✕</button></div>
  ${profileHTML()}<h3 class="grp">Appearance</h3><span class="lbl">Theme</span>${palHTML()}
  <div class="sec"><span class="lbl">Text size</span><div class="seg" id="shTs" role="group" aria-label="Text size">${['Default','Large','Larger'].map((l,i)=>`<button data-ts="${i}" aria-pressed="${(S.ts||0)===i}">${l}</button>`).join('')}</div>
  <div class="row sp" style="margin-top:14px;flex-wrap:nowrap"><span class="sm"><b>High contrast</b><br><span class="mut">Stronger text and borders</span></span><div class="seg" id="shHc" role="group" aria-label="High contrast"><button data-hc="0" aria-pressed="${!hcOn()}">Off</button><button data-hc="1" aria-pressed="${hcOn()}">On</button></div></div></div>
  <h3 class="grp">You</h3><div class="sec"><label class="lbl" for="shName">What should we call you?</label><input type="text" id="shName" value="${esc(S.name)}" placeholder="What should we call you?" maxlength="40"></div>
  <h3 class="grp">Reminders</h3><div class="sec"><span class="lbl">Daily check-in nudge</span>${SERVER.push?`<div class="row sp"><select id="shHour" style="width:auto;flex:1">${Array.from({length:24},(_,h)=>`<option value="${h}" ${h===hour?'selected':''}>${fmtH(h)}</option>`).join('')}</select><button id="shRem" class="${r.on?'':'pri'}">${r.on?'Turn off':'Turn on'}</button></div><p class="mut sm" style="margin:8px 0 0">${r.on?'On: a nudge to check in at '+fmtH(hour)+' each day.':isIOS&&!standalone()?'On iPhone, add the app to your home screen first.':'A gentle nudge to check in once a day.'}</p>`:'<p class="mut sm" style="margin:0">Available in the installed app.</p>'}</div>
  <h3 class="grp">Privacy &amp; security</h3><div class="sec"><span class="lbl">Passcode lock</span><div class="row sp"><span class="sm">${S.pin?'On. Locks when you open the app or come back after 30 seconds.':'Hide the app behind a 4-digit code.'}</span><button id="shPin">${S.pin?'Turn off':'Set passcode'}</button></div></div>
  <div class="sec"><span class="lbl">Backup & sync</span>${!SERVER.sync?'<p class="mut sm" style="margin:0">Available in the installed app.</p>':sy.on?`<p class="sm" style="margin:0 0 8px">On. Your data is encrypted on this device before it’s backed up. Use this code to restore on another phone:</p><div class="code" id="shCode">${esc(sy.code)}</div><p class="mut sm">Keep it somewhere safe, like a password manager. Without it, nobody (including DARE) can recover your data.</p><div class="row"><button id="shCopyC">Copy code</button><button id="shSync" class="pri">Sync now</button><button id="shSyncOff" class="ghost" style="color:var(--red)">Turn off</button></div><p class="mut sm" style="margin:8px 0 0">${sy.last?'Last synced '+new Date(sy.last).toLocaleString():''}</p>`:
    `<p class="sm" style="margin:0 0 10px">Keep a private, encrypted backup and use ReMINDER on more than one device. No account or email needed.</p><div class="row"><button class="pri" id="shSyncOn">Turn on sync</button><button id="shRestore">I have a code</button></div><div id="shRest"></div>`}</div>
  <h3 class="grp">Feedback</h3><div class="sec">${SERVER.requests?`<p class="sm" style="margin:0 0 10px">How\u2019s ReMINDER working for you? Ideas, bugs and wishes all help.</p><div class="chips" id="fbRate" style="margin:0 0 10px">${['Love it','It\u2019s okay','Needs work'].map(x=>`<button aria-pressed="false">${x}</button>`).join('')}</div><textarea id="fbNote" rows="3" maxlength="1500" placeholder="What should we keep, change or add?" aria-label="Feedback"></textarea><input type="text" id="fbHp" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px"><input type="email" id="fbContact" maxlength="120" placeholder="Email (optional, if you want a reply)" aria-label="Email, optional" style="margin-top:8px"><button class="pri" id="fbGo" style="margin-top:10px">Send feedback</button><p class="mut sm" style="margin:8px 0 0">Feedback goes to the DARE team and isn\u2019t monitored for emergencies. If you\u2019re in crisis, call or text 988.</p>`:'<p class="mut sm" style="margin:0">Available in the installed app.</p>'}</div>
  <h3 class="grp">Your data</h3><div class="sec"><span class="lbl">On this device</span><p class="mut sm" style="margin-top:0">Stored on this device. <a href="privacy.html" style="color:var(--acc)">How we handle privacy</a></p><div class="row"><button id="shCopy">Copy backup</button><button id="shWipe" style="color:var(--red)">Erase this device</button></div></div><p class="foot"><a href="privacy.html">Privacy</a> · <a href="terms.html">Terms</a><br>ReMINDER by DARE · Made in Fort Worth</p>`;
  if(!$('sheet').classList.contains('on')&&!(history.state&&history.state.sheet))history.pushState({sheet:1},'',location.hash);
  $('sheet').classList.remove('out');$('sheet').classList.add('on');bindPal();
  if($('fbRate'))$('fbRate').onclick=e=>{const b=e.target.closest('button');if(!b)return;[...$('fbRate').children].forEach(x=>x.setAttribute('aria-pressed',x===b&&x.getAttribute('aria-pressed')!=='true'?'true':'false'))};
  if($('fbGo'))$('fbGo').onclick=async()=>{const note=$('fbNote').value.trim(),rating=[...$('fbRate').children].find(x=>x.getAttribute('aria-pressed')==='true')?.textContent||'';if(!note&&!rating){toast('Pick a rating or write a few words.');return}
    if(riskLevel(note)){openCare(2);return}
    const b=$('fbGo');b.disabled=true;b.textContent='Sending\u2026';
    try{const r=await fetch('/api/request',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({note,rating,contact:$('fbContact').value.trim(),website:$('fbHp').value})});if(!r.ok)throw 0;
      $('fbNote').value='';$('fbContact').value='';[...$('fbRate').children].forEach(x=>x.setAttribute('aria-pressed','false'));toast('Thank you. Feedback sent.');buzz([10,40,10])}
    catch(_){toast('Couldn\u2019t send. Check your connection and try again.')}b.disabled=false;b.textContent='Send feedback'};
  $('shTs').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.ts=+b.dataset.ts;save(true);applyA11y();[...$('shTs').children].forEach(x=>x.setAttribute('aria-pressed',x===b));movePill()};
  $('shHc').onclick=e=>{const b=e.target.closest('button');if(!b)return;S.hc=b.dataset.hc==='1';save(true);applyA11y();[...$('shHc').children].forEach(x=>x.setAttribute('aria-pressed',x===b))};
  $('shX').onclick=closeSheet;$('shName').oninput=e=>{S.name=e.target.value.trim();save();renderToday();const b=document.querySelector('.prof b');if(b)b.textContent=S.name||'Hey there'};
  if($('shRem'))$('shRem').onclick=async()=>{const b=$('shRem');b.disabled=true;await setReminder(!S.remind.on,+$('shHour').value);openSheet()};
  if($('shHour'))$('shHour').onchange=async e=>{if(S.remind.on){await setReminder(true,+e.target.value);openSheet()}};
  $('shPin').onclick=()=>{closeSheet();showLock(S.pin?'off':'set')};
  if($('shSyncOn'))$('shSyncOn').onclick=async()=>{S.sync={on:true,code:newCode()};save(true);await syncNow();openSheet()};
  if($('shRestore'))$('shRestore').onclick=()=>{$('shRest').innerHTML=`<div class="f"><input type="text" id="shRC" placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Sync code"></div><button class="pri" id="shRGo">Restore</button>`;
    $('shRGo').onclick=async()=>{const c=normCode($('shRC').value);if(c.length!==24){toast('That code looks incomplete.');return}S.sync={on:true,code:c};save(true);$('shRGo').disabled=true;$('shRGo').textContent='Restoring…';await syncNow(false,true);openSheet()}};
  if($('shCopyC'))$('shCopyC').onclick=()=>navigator.clipboard.writeText(S.sync.code).then(()=>toast('Code copied.'),()=>toast('Copy blocked. Write it down.'));
  if($('shSync'))$('shSync').onclick=()=>syncNow().then(openSheet);
  if($('shSyncOff'))$('shSyncOff').onclick=async e=>{if(!e.target.dataset.c){e.target.dataset.c=1;e.target.textContent='Tap again: deletes cloud copy';return}
    try{await fetch('/api/sync?id='+await syncId(S.sync.code),{method:'DELETE'})}catch(_){}S.sync={};save(true);toast('Sync off. Cloud copy deleted.');openSheet()};
  $('shCopy').onclick=()=>navigator.clipboard.writeText(JSON.stringify(payload(),null,2)).then(()=>toast('Backup copied.'),()=>toast('Copy isn’t allowed here.'));
  $('shWipe').onclick=e=>{const b=e.target;if(b.dataset.c){if(S.remind.on)setReminder(false,0);S={...structuredClone(BASE),onboarded:true,palette:S.palette};save(true);closeSheet();renderAll();toast('This device was erased.')}else{b.dataset.c=1;b.textContent='Tap again to erase everything here'}}}
const closeSheet=fromPop=>{const s=$('sheet');if(!s.classList.contains('on')||s.classList.contains('out'))return;if(fromPop!==true&&history.state&&history.state.sheet)history.back();s.classList.add('out');setTimeout(()=>{s.classList.remove('on','out');s.querySelector('.card').style.transform=''},260)};
{let y0=null,dy=0;const card=$('sheet').querySelector('.card');
 card.addEventListener('touchstart',e=>{if(card.scrollTop>0&&!e.target.closest('.grab'))return;y0=e.touches[0].clientY;dy=0;card.style.transition='none'},{passive:true});
 card.addEventListener('touchmove',e=>{if(y0==null)return;dy=Math.max(0,e.touches[0].clientY-y0);card.style.transform=`translateY(${dy}px)`},{passive:true});
 card.addEventListener('touchend',()=>{if(y0==null)return;y0=null;card.style.transition='transform .3s cubic-bezier(.2,.8,.2,1)';if(dy>110)closeSheet();else card.style.transform=''})}
$('meBtn').onclick=openSheet;$('sheet').onclick=e=>{if(e.target.id==='sheet')closeSheet()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeSheet();if($('immerse').classList.contains('on'))running?finish(false):closeImm()}});

const OB=[['Welcome to ReMINDER','A quiet place to check in with yourself, breathe, and get things off your chest.'],['Built for real life','Daily check-ins, guided breathing, a private journal, 7-day programs and a plan for the hard days. Your data stays on your device.'],['Pick your vibe','pal'],['What should we call you?','']];
let ob=0;
function renderOb(){const [h,p]=OB[ob],last=ob===OB.length-1;
  $('obBody').innerHTML=`<div class="logo" style="font-size:18px;margin-bottom:28px"><span class="rm">Re<b>MIND</b>ER</span><small>by DARE</small></div><h1>${h}</h1>${p==='pal'?palHTML():p?`<p class="mut" style="font-size:17px">${p}</p>`:`<input type="text" id="obName" placeholder="Your first name" style="margin-top:10px;text-align:center" value="${esc(S.name)}" maxlength="40">`}
  <div class="obdots">${OB.map((_,i)=>`<i class="${i===ob?'on':''}"></i>`).join('')}</div>
  <button class="pri full" id="obNext" style="min-height:54px;font-size:17px">${last?'Let’s begin':'Continue'}</button>${last?'<p class="mut sm" style="margin:12px 0 0">By continuing you agree to the <a href="terms.html" style="color:var(--acc)">Terms</a> and <a href="privacy.html" style="color:var(--acc)">Privacy</a>. ReMINDER is a wellness tool, not medical care.</p>':'<button class="ghost" id="obSkip" style="border:0;margin-top:8px;color:var(--mut)">Skip</button>'}`;
  $('obNext').onclick=()=>{if(last){S.name=($('obName').value||'').trim();finishOb()}else{ob++;renderOb()}};
  if(!last)$('obSkip').onclick=finishOb;if(p==='pal')bindPal()}
const finishOb=()=>{S.onboarded=true;save();$('onboard').classList.remove('on');renderToday()};

function renderAll(keepInputs){applyA11y();if(!(keepInputs&&$('checkCard').contains(document.activeElement)))renderToday();renderPats();logTxt();renderGround();if(!keepInputs){showP();$('jText').value=S.draft||'';wc()}renderJ();renderG();renderRFList();if(!(keepInputs&&$('a-buddy').contains(document.activeElement)))renderBuddy();PF.forEach(([k])=>{const el=$('pl-'+k);if(document.activeElement!==el)el.value=S.plan[k]||''});planProg();if(cur==='insights')renderIns();if(tool==='programs'&&cur==='tools')renderProgs()}
renderAll();
if(S.pin)showLock('unlock');
if(!S.onboarded&&!S.checks.length){$('onboard').classList.add('on');renderOb()}else if(!S.onboarded){S.onboarded=true;save(true)}
const [h0,x0]=location.hash.slice(1).split('-');cur='';go(T.some(([k])=>k===h0)?h0:'today',x0,'init');
requestAnimationFrame(movePill);document.fonts&&document.fonts.ready.then(movePill);
addEventListener('popstate',()=>{if($('sheet').classList.contains('on')){closeSheet(true);return}const [h,x]=location.hash.slice(1).split('-');go(T.some(([k])=>k===h)?h:'today',x,'pop')});
fetch('api/config',{cache:'no-store'}).then(r=>r.ok&&(r.headers.get('content-type')||'').includes('json')?r.json():null).then(c=>{if(!c||!c.ok)return;Object.assign(SERVER,c);
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
  renderInstall();if(S.sync.on)syncNow(true)}).catch(()=>{});
}
