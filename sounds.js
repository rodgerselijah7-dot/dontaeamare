/* ReMINDER soundscapes: layered, procedurally generated nature audio. */
(()=>{'use strict';
const TAU=Math.PI*2,R=Math.random,rnd=(a,b)=>a+R()*(b-a);
const LIST=[
 {id:'ocean',name:'Ocean',desc:'Slow waves on an open shore',c1:'#0f3d52',c2:'#3f9fb8',icon:'<path d="M2 8c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 13c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 18c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/>'},
 {id:'rain',name:'Rain',desc:'Steady rain on leaves',c1:'#26334a',c2:'#6f86ac',icon:'<path d="M7 14a4 4 0 1 1 .6-7.95A5 5 0 0 1 17 7a3.5 3.5 0 0 1 0 7z"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/>'},
 {id:'storm',name:'Thunderstorm',desc:'Heavy rain, distant thunder',c1:'#1d1d38',c2:'#5d539b',icon:'<path d="M7 13a4 4 0 1 1 .6-7.95A5 5 0 0 1 17 6a3.5 3.5 0 0 1 0 7"/><path d="M12.5 11l-2.5 5h4l-2.5 5"/>'},
 {id:'forest',name:'Forest',desc:'Birdsong and moving leaves',c1:'#173c2c',c2:'#4f9a69',icon:'<path d="M12 2l6 9h-4l5 7H5l5-7H6z"/><path d="M12 18v4"/>'},
 {id:'stream',name:'Stream',desc:'A creek running over stones',c1:'#124848',c2:'#4bb5a3',icon:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'},
 {id:'fire',name:'Fireplace',desc:'Crackling logs, warm and close',c1:'#4a1f0e',c2:'#d57a33',icon:'<path d="M12 22c4 0 7-2.8 7-7 0-5-5-7-4.5-12C11 5 8.5 8 9 11c-1.5-1-2-2.5-2-4-2 2-3 4.5-3 8 0 4.2 3.5 7 8 7z"/>'},
 {id:'night',name:'Night',desc:'Crickets and a far-off owl',c1:'#0f1430',c2:'#40468e',icon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M17 3v3M15.5 4.5h3"/>'},
 {id:'wind',name:'Wind',desc:'Soft gusts through open country',c1:'#33424f',c2:'#8ea6b5',icon:'<path d="M3 9h11a2.5 2.5 0 1 0-2.5-2.5M3 13h16a2.5 2.5 0 1 1-2.5 2.5M3 17h8"/>'}
];

/* ---------- sample-level building blocks (runs in a background worker) ---------- */
function factory(){
const TAU=Math.PI*2,R=Math.random,rnd=(a,b)=>a+R()*(b-a);
function Buf(sr,sec,xf=1.5){const n=Math.floor(sr*sec),m=n+Math.floor(sr*xf);return{sr,n,m,T:m/sr,L:new Float32Array(m),R:new Float32Array(m)}}
const white=m=>{const a=new Float32Array(m);for(let i=0;i<m;i++)a[i]=R()*2-1;return a};
const pink=m=>{const a=new Float32Array(m);let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;for(let i=0;i<m;i++){const w=R()*2-1;b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;a[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}return a};
const brown=m=>{const a=new Float32Array(m);let l=0;for(let i=0;i<m;i++){l=(l+.02*(R()*2-1))/1.02;a[i]=l*3.5}return a};
function lp(a,fc,sr){let y=0,k=0;const fn=typeof fc==='function';if(!fn)k=1-Math.exp(-TAU*fc/sr);for(let i=0;i<a.length;i++){if(fn&&!(i&31))k=1-Math.exp(-TAU*Math.max(20,fc(i))/sr);y+=k*(a[i]-y);a[i]=y}return a}
function hp(a,fc,sr){const b=Float32Array.from(a);lp(b,fc,sr);for(let i=0;i<a.length;i++)a[i]-=b[i];return a}
function bp(a,lo,hi,sr){lp(a,hi,sr);lp(a,hi,sr);return hp(a,lo,sr)}
const gains=p=>[Math.cos(p*Math.PI/2)*1.414,Math.sin(p*Math.PI/2)*1.414];
function add(o,a,g,pan=.5){const[gl,gr]=gains(pan);for(let i=0;i<o.m;i++){o.L[i]+=a[i]*g*gl;o.R[i]+=a[i]*g*gr}}
function ev(o,t0,len,f,amp,pan){const s=Math.floor(t0*o.sr),n=Math.floor(len*o.sr),[gl,gr]=gains(pan);for(let k=0;k<n;k++){const i=s+k;if(i>=o.m)break;if(i<0)continue;const v=f(k/o.sr)*amp;o.L[i]+=v*gl;o.R[i]+=v*gr}}
const slow=fr=>{const ph=fr.map(()=>R()*TAU),memo=new Map();return t=>{const q=Math.round(t*1500);let v=memo.get(q);if(v===undefined){let s=0;const tt=q/1500;for(let j=0;j<fr.length;j++)s+=Math.sin(TAU*fr[j]*tt+ph[j]);v=.5+.5*s/fr.length;memo.set(q,v)}return v}};
/* fast damped resonator: decaying sine with optional upward pitch glide (bubbles, drops) */
function ring(o,t0,f0,rise,dc,amp,pan,dur){const s=Math.floor(t0*o.sr),n=Math.floor((dur||dc*5)*o.sr),[gl,gr]=gains(pan),k=Math.exp(-1/(dc*o.sr));let e=amp,ph=0;for(let j=0;j<n;j++){const i=s+j;if(i>=o.m)break;ph+=TAU*f0*(1+rise*j/o.sr)/o.sr;const v=Math.sin(ph)*e;o.L[i]+=v*gl;o.R[i]+=v*gr;e*=k}}
function tone(o,t0,dur,f0,f1,amp,pan,vib=0,h2=.18){const n=Math.floor(dur*o.sr),s=Math.floor(t0*o.sr),[gl,gr]=gains(pan);let ph=0;for(let k=0;k<n;k++){const i=s+k;if(i>=o.m)break;const x=k/n,f=f0+(f1-f0)*x+(vib?Math.sin(TAU*26*k/o.sr)*vib:0);ph+=TAU*f/o.sr;const e=Math.pow(Math.sin(Math.PI*x),2),v=(Math.sin(ph)+h2*Math.sin(2*ph))*e*amp;o.L[i]+=v*gl;o.R[i]+=v*gr}}
/* seamless loop: blend the tail into the head with an equal-power crossfade */
function seal(o){const F=o.m-o.n;for(let i=0;i<F;i++){const w=i/F,a=Math.sqrt(w),b=Math.sqrt(1-w);o.L[i]=o.L[i]*a+o.L[o.n+i]*b;o.R[i]=o.R[i]*a+o.R[o.n+i]*b}o.L=o.L.subarray(0,o.n);o.R=o.R.subarray(0,o.n);return o}
const soft=x=>{const a=Math.abs(x);return a<.6?x:Math.sign(x)*(.6+.35*Math.tanh((a-.6)/.35))};
/* loudness-match every soundscape, then soft-limit peaks */
function finish(o,target){seal(o);let s=0;for(let i=0;i<o.n;i++)s+=o.L[i]*o.L[i]+o.R[i]*o.R[i];const g=target/(Math.sqrt(s/(2*o.n))||1);for(let i=0;i<o.n;i++){o.L[i]=soft(o.L[i]*g);o.R[i]=soft(o.R[i]*g)}return o}

/* ---------- soundscapes ---------- */
function rainLayer(o,heavy){const{m,sr,T}=o;
  for(const c of[o.L,o.R]){const a=pink(m);hp(a,450,sr);lp(a,8000,sr);lp(a,11000,sr);for(let i=0;i<m;i++)c[i]+=a[i]*(heavy?.7:.55)}
  add(o,lp(brown(m),260,sr),heavy?.4:.25);
  const N=Math.floor(T*(heavy?120:75));for(let j=0;j<N;j++)ring(o,R()*T,rnd(1800,6200),-3,rnd(.0012,.005),Math.pow(R(),2)*.22,R());
  const M=Math.floor(T*(heavy?6:4));for(let j=0;j<M;j++){const f=rnd(650,1900),dc=rnd(.008,.022);ev(o,R()*T,dc*6,t=>Math.sin(TAU*f*t)*Math.exp(-t/dc)+(R()*2-1)*Math.exp(-t/.0015)*.5,rnd(.04,.16),R())}}
const GEN={
 ocean(sr){const o=Buf(sr,41),{m}=o,env=[new Float32Array(m),new Float32Array(m)];
  for(let t=rnd(0,2);t<o.T;t+=rnd(6.5,11)){const D=rnd(7,10.5),A=rnd(.55,1),pk=rnd(.36,.5),[gl,gr]=gains(rnd(.3,.7)),s0=Math.floor(t*sr),n=Math.floor(D*sr);
   for(let k=0;k<n;k++){const i=s0+k;if(i>=m)break;const x=k/n,e=(x<pk?Math.pow(Math.sin(x/pk*Math.PI/2),2):Math.exp(-(x-pk)*4.2))*A;env[0][i]+=e*gl*.71;env[1][i]+=e*gr*.71}}
  [o.L,o.R].forEach((c,ch)=>{const e=env[ch],a=pink(m);lp(a,i=>220+2700*Math.pow(Math.min(e[i],1.3),1.6),sr);const h=hp(white(m),2600,sr);for(let i=0;i<m;i++)c[i]+=a[i]*(.1+e[i])+h[i]*Math.pow(e[i],3)*.16});
  const bL=lp(brown(m),320,sr),bR=lp(brown(m),320,sr);for(let i=0;i<m;i++){o.L[i]+=bL[i]*.45;o.R[i]+=bR[i]*.45}
  return[finish(o,.085),.16]},
 rain(sr){const o=Buf(sr,29);rainLayer(o,false);return[finish(o,.08),.24]},
 storm(sr){const o=Buf(sr,47),{sr:S}=o;rainLayer(o,true);
  const hits=[rnd(3,16),rnd(24,40)];hits.forEach((t0,j)=>{const D=rnd(7,11),n=Math.floor(D*S),a=lp(lp(brown(n),130,S),130,S),cr=hp(white(Math.floor(.4*S)),700,S),wob=rnd(.3,.7),[gl,gr]=gains(rnd(.3,.7)),A=rnd(1.6,2.4),s0=Math.floor(t0*S);
   for(let k=0;k<n;k++){const i=s0+k;if(i>=o.m)break;const t=k/S,e=Math.min(1,t/.35)*Math.exp(-t/(D/3.2))*(1+.6*Math.sin(TAU*wob*t)),v=a[k]*e*A*2.6+(j===1&&k<cr.length?cr[k]*Math.exp(-t/.08)*.35:0);o.L[i]+=v*gl;o.R[i]+=v*gr}});
  return[finish(o,.09),.3]},
 forest(sr){const o=Buf(sr,37),{m,T}=o,sw=slow([.05,.083,.021]);
  for(const c of[o.L,o.R]){const a=pink(m);bp(a,280,2600,sr);for(let i=0;i<m;i++)c[i]+=a[i]*(.12+.38*Math.pow(sw(i/sr),2))}
  for(let t=rnd(.4,1.6);t<T-2.5;t+=rnd(1.6,5)){const ty=R()*3|0,amp=rnd(.03,.11),pan=rnd(.12,.88);let x=t;
   if(ty===0){const f=rnd(2200,3600),k=2+(R()*3|0);for(let j=0;j<k;j++){const d=rnd(.12,.26);tone(o,x,d,f*rnd(.92,1.08),f*rnd(.8,1.35),amp,pan,f*.01);x+=d+rnd(.05,.12)}}
   else if(ty===1){const f=rnd(4200,6000),k=8+(R()*8|0);for(let j=0;j<k;j++){tone(o,x,.03,f,f*.72,amp*.8,pan);x+=.045}}
   else{const k=5+(R()*4|0);for(let j=0;j<k;j++){const d=rnd(.06,.13);tone(o,x,d,rnd(1800,3200),rnd(1800,3400),amp,pan,40);x+=d+rnd(.01,.05)}}}
  return[finish(o,.075),.38]},
 stream(sr){const o=Buf(sr,31),{m,T}=o,sw=slow([.07,.13]);
  for(const c of[o.L,o.R]){const a=white(m);bp(a,500,3400,sr);for(let i=0;i<m;i++)c[i]+=a[i]*.2*(.75+.5*sw(i/sr))}
  add(o,lp(brown(m),180,sr),.3);
  const N=Math.floor(T*90);for(let j=0;j<N;j++)ring(o,R()*T,rnd(320,1400)*(R()<.18?1.7:1),rnd(1.5,5),rnd(.004,.022),Math.pow(R(),1.5)*.09,rnd(.12,.88),.09);
  return[finish(o,.08),.22]},
 fire(sr){const o=Buf(sr,27),{m,T}=o,fl=slow([.13,.31,.07]);
  for(const c of[o.L,o.R]){const a=lp(brown(m),240,sr);for(let i=0;i<m;i++)c[i]+=a[i]*(.3+.3*fl(i/sr))}
  for(const c of[o.L,o.R]){const h=white(m);hp(h,2800,sr);lp(h,7000,sr);for(let i=0;i<m;i++)c[i]+=h[i]*.03}
  for(let t=0;t<T;){t+=-Math.log(1-R())/16;const n=rnd(.0006,.0035),A=Math.pow(R(),3)*.38+.015;ev(o,t,n+.004,x=>(R()*2-1)*Math.exp(-x/(n/3)),A,rnd(.25,.75))}
  for(let t=rnd(.5,2);t<T;t+=rnd(1,3.6)){const f=rnd(900,2300);ev(o,t,.05,x=>(R()*2-1)*Math.exp(-x/.0014)+Math.sin(TAU*f*x)*Math.exp(-x/.006)*.6,rnd(.2,.4),rnd(.3,.7))}
  return[finish(o,.075),.1]},
 night(sr){const o=Buf(sr,33),{m,T}=o;
  const bL=lp(brown(m),380,sr),bR=lp(brown(m),380,sr);for(let i=0;i<m;i++){o.L[i]+=bL[i]*.18;o.R[i]+=bR[i]*.18}
  for(let c=0;c<4;c++){const f=rnd(4300,5200),per=rnd(.55,1.1),P=3+(R()*2|0),pl=.013,gap=.021,amp=rnd(.012,.04),pan=rnd(.1,.9);let t=rnd(0,1),k=0;
   while(t<T){for(let p=0;p<P;p++)ev(o,t+p*gap,pl,x=>Math.sin(TAU*f*x)*Math.sin(Math.PI*x/pl),amp,pan);t+=per*rnd(.92,1.08);if(++k%rnd(9,16)<1)t+=rnd(1.5,4)}}
  for(let t=rnd(4,10);t<T-2;t+=rnd(11,18)){const pan=rnd(.2,.8),a=rnd(.035,.06);tone(o,t,.42,430,395,a,pan,0,.08);tone(o,t+.62,.75,425,380,a*.9,pan,0,.08)}
  return[finish(o,.05),.36]},
 wind(sr){const o=Buf(sr,43),{m}=o;
  for(const c of[o.L,o.R]){const g=slow([.031,.057,.11,.017]),a=pink(m),b=Float32Array.from(a);lp(a,i=>300+1500*Math.pow(g(i/sr),1.5),sr);lp(b,i=>110+420*g(i/sr),sr);for(let i=0;i<m;i++){const v=g(i/sr);c[i]+=(a[i]-b[i]*.8)*(.12+1.1*v*v)}}
  add(o,lp(brown(m),90,sr),.25);
  return[finish(o,.08),.2]}
};
return GEN}

/* ---------- background generation ---------- */
let W=null,GENm=null,wk=0;const waits=new Map();
function worker(){if(W!==null)return W;try{const src='const GEN=('+factory.toString()+')();onmessage=e=>{const{id,sr,k}=e.data;try{const[o,send]=GEN[id](sr);const L=o.L.slice(),R=o.R.slice();postMessage({k,L,R,send},[L.buffer,R.buffer])}catch(err){postMessage({k,err:String(err)})}}';W=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));W.onmessage=e=>{const w=waits.get(e.data.k);waits.delete(e.data.k);if(w)e.data.err?w[1](e.data.err):w[0](e.data)};W.onerror=()=>{W=false;waits.forEach(w=>w[1]('worker'));waits.clear()}}catch(e){W=false}return W}
function gen(id,sr){const w=worker();if(w)return new Promise((ok,no)=>{const k=++wk;waits.set(k,[ok,no]);w.postMessage({id,sr,k})}).catch(()=>local(id,sr));return Promise.resolve(local(id,sr))}
function local(id,sr){GENm=GENm||factory();const[o,send]=GENm[id](sr);return{L:o.L,R:o.R,send}}

/* ---------- playback ---------- */
function ir(c,sec){const n=Math.floor(c.sampleRate*sec),b=c.createBuffer(2,n,c.sampleRate),pre=Math.floor(c.sampleRate*.012);
  for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let y=0;for(let i=0;i<n;i++){const t=i/n;y+=((R()*2-1)-y)*(.55-.5*t);d[i]=y*Math.pow(1-t,3.2)*(i<pre?i/pre:1)}}return b}
function graph(c){const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=10;comp.ratio.value=2.5;comp.attack.value=.03;comp.release.value=.5;
  const tone=c.createBiquadFilter();tone.type='lowpass';tone.frequency.value=15500;tone.Q.value=.5;
  const lim=c.createDynamicsCompressor();lim.threshold.value=-4;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.12;
  const master=c.createGain();master.gain.value=vol;master.connect(tone);tone.connect(comp);comp.connect(lim);lim.connect(c.destination);
  const rev=c.createConvolver();rev.buffer=ir(c,3.4);rev.connect(master);return{master,rev}}
let AC=null,G=null,cur=null,loading=null,vol=.8,token=0;const cache=new Map();const subs=[];
const notify=()=>subs.forEach(f=>{try{f()}catch(e){}});
function ctx(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;AC=new C({latencyHint:'playback'});try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}G=graph(AC)}if(AC.state!=='running')AC.resume();return AC}
async function bufFor(c,id){const key=id+'@'+c.sampleRate;if(cache.has(key))return cache.get(key);const g=await gen(id,c.sampleRate),b=c.createBuffer(2,g.L.length,c.sampleRate);b.copyToChannel(g.L,0);b.copyToChannel(g.R,1);const v={b,send:g.send};cache.set(key,v);if(cache.size>3)cache.delete(cache.keys().next().value);return v}
function voice(c,g,id,fade,bs){const{b,send}=bs,src=c.createBufferSource();src.buffer=b;src.loop=true;
  const bus=c.createGain(),sg=c.createGain();sg.gain.value=send;const now=c.currentTime;bus.gain.setValueAtTime(0,now);bus.gain.linearRampToValueAtTime(1,now+fade);
  const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=rnd(.015,.03);lg.gain.value=.07;lfo.connect(lg);lg.connect(bus.gain);lfo.start();
  src.connect(bus);bus.connect(g.master);bus.connect(sg);sg.connect(g.rev);src.start(now,R()*b.duration);return{src,bus,lfo}}
function meta(id){try{const s=LIST.find(x=>x.id===id);if('mediaSession' in navigator&&s){navigator.mediaSession.metadata=new MediaMetadata({title:s.name,artist:'ReMINDER by DARE',album:'Soundscapes'});navigator.mediaSession.setActionHandler('pause',()=>Snd.stop());navigator.mediaSession.setActionHandler('stop',()=>Snd.stop())}}catch(e){}}
const Snd={list:LIST,
 playing:()=>cur?cur.id:null,loading:()=>loading,
 on(f){subs.push(f)},
 async play(id){if(!LIST.some(s=>s.id===id))return;const c=ctx();if(cur&&cur.id===id)return;const my=++token;loading=id;notify();
  let bs;try{bs=await bufFor(c,id)}catch(e){if(my===token){loading=null;notify()}return}if(my!==token)return;
  let v;try{if(cur)this.stop(1.2,true);v=voice(c,G,id,2.5,bs)}catch(e){loading=null;notify();return}
  if(my!==token){v.src.stop();return}cur={id,...v};loading=null;meta(id);notify()},
 stop(fade=1.5,quiet){token+=quiet?0:1;loading=null;if(!cur){if(!quiet)notify();return}const{src,bus,lfo}=cur,now=AC.currentTime;bus.gain.cancelScheduledValues(now);bus.gain.setValueAtTime(bus.gain.value,now);bus.gain.linearRampToValueAtTime(0,now+fade);src.stop(now+fade+.05);lfo.stop(now+fade+.05);cur=null;if(!quiet)notify()},
 setVol(v){vol=Math.max(0,Math.min(1,v));if(G)G.master.gain.setTargetAtTime(vol,AC.currentTime,.08)},
 swell(up,sec){if(!cur)return;const g=cur.bus.gain,now=AC.currentTime;g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(up?1.12:.86,now+sec)},
 /* offline render, used for quality checks */
 async render(id,sec=20,sr=44100){const c=new OfflineAudioContext(2,Math.floor(sec*sr),sr),g=graph(c);const t0=performance.now();const bs=await bufFor(c,id);const gen=performance.now()-t0;voice(c,g,id,.01,bs);return{b:await c.startRendering(),gen,raw:bs.b}}
};
window.Snd=Snd;
})();
