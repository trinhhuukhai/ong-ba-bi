// Âm thanh quê: mọi tiếng động đều tổng hợp bằng toán, chỉ lồng tiếng là tệp mp3
import {VOICES} from './voices.js';import {LINES} from './lines.js';import {clamp,lerp,rng} from './util.js';
const SR=24000,TAU=Math.PI*2;
const syn=(d,f)=>{const n=Math.floor(d*SR),o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=f(i/SR,i);return o};
const nz=()=>Math.random()*2-1;
const bp=(f,q)=>{let a=0,b=0;const w=2*Math.sin(Math.PI*Math.min(f,SR*.24)/SR),r=1/q;return(x,nf)=>{const g=nf?2*Math.sin(Math.PI*Math.min(nf,SR*.24)/SR):w;const h=x-a-r*b;b+=g*h;a+=g*b;return b}};
const lp=f=>{let a=0;const k=1-Math.exp(-TAU*f/SR);return(x,nf)=>a+=(x-a)*(nf?1-Math.exp(-TAU*nf/SR):k)};
const env=(t,a,d)=>t<a?t/a:Math.exp(-(t-a)/d);
const loopFade=(o,s=.5)=>{const n=Math.floor(s*SR),m=o.length-n,r=o.slice(0,m);for(let i=0;i<n;i++){const k=i/n;r[i]=o[i]*Math.sqrt(k)+o[m+i]*Math.sqrt(1-k)}return r};
const norm=(o,p=.9)=>{let m=0;for(const v of o)m=Math.max(m,Math.abs(v));if(m)for(let i=0;i<o.length;i++)o[i]*=p/m;return o};
const BANK={
  // ---- nền lặp
  ve:()=>{const f=[4150,4680,5230].map(q=>bp(q,14)),r=[47,53,61];return loopFade(syn(8,t=>{let s=0;for(let k=0;k<3;k++){const sw=.45+.55*Math.pow(Math.sin(t*TAU/8*(k+1)+k*2)*.5+.5,1.4);s+=f[k](nz())*sw*(.35+.65*Math.max(0,Math.sin(TAU*r[k]*t)))}return s}))},
  de:()=>{const v=[[4300,1.9,0],[3900,2.35,.3],[4750,1.45,.7],[3500,1.1,.2]];return loopFade(syn(8,t=>{let s=0;for(const[f,r,o]of v){const p=(t*r+o)%1;if(p<.34){const q=(p/.34*4)%1;s+=Math.sin(TAU*f*t)*Math.sin(Math.PI*q)*.25}}return s+nz()*.004}))},
  ech:()=>{const r=rng(4),ev=[];for(let i=0;i<34;i++)ev.push([r()*7.2,150+r()*190,.09+r()*.13,.3+r()*.7]);const f1=bp(620,5),f2=bp(1250,6);return loopFade(syn(8,t=>{let s=0;for(const[a,f,d,v]of ev){const u=t-a;if(u>0&&u<d*2.4){const p=(u*f)%1;s+=(p<.22?1:-.28)*Math.sin(Math.PI*Math.min(1,u/(d*2.4)))*v*(.5+.5*Math.sin(TAU*34*u))}}return f1(s)*.8+f2(s)*.55}))},
  gio:()=>{const a=lp(420),b=bp(520,2.5);return loopFade(syn(10,t=>{const g=.5+.3*Math.sin(t*TAU/10*2)+.2*Math.sin(t*TAU/10*5+1);const n=nz();return a(n,180+520*g)*2.6*g+b(n,420+500*g)*.35*g*g}),1.2)},
  mua:()=>{const a=lp(5200),b=bp(2600,.8);let d=0;return loopFade(syn(6,()=>{const n=nz();if(Math.random()<.0016)d=1;d*=.985;return a(n)*.28+b(n)*.2+d*nz()*.22}))},
  song:()=>{const a=lp(700),b=bp(900,2);return loopFade(syn(8,t=>{const n=nz();return a(n,300+240*Math.sin(t*TAU/8*3))*1.2+b(n,700+300*Math.sin(t*TAU/8*7))*.18}))},
  lu:()=>{const a=lp(200),b=lp(1400);return loopFade(syn(8,t=>{const n=nz();return a(n)*3.4*(.8+.2*Math.sin(t*TAU/8*3))+b(n)*.3}))},
  may:()=>{const f=bp(1800,3),g=bp(420,3);return loopFade(syn(4,t=>{const p=(t*24)%1,q=(t*12)%1;return f(p<.16?nz():0)*1.1+g(q<.1?nz():0)*1.6+Math.sin(TAU*100*t)*.05+nz()*.02}),.25)},
  dam:()=>{const fs=[bp(500,4),bp(1100,5),bp(2300,6)];const r=rng(9),v=[...Array(7)].map(()=>[110+r()*150,2.5+r()*3,r()*9]);return loopFade(syn(8,t=>{let s=0;for(const[f,q,o]of v)s+=(((t*f)%1)*2-1)*Math.max(0,Math.sin(t*q+o))*Math.max(0,Math.sin(t*q*2.7+o*3));return(fs[0](s)+fs[1](s)*.7+fs[2](s+nz()*.4)*.3)*.4}))},
  lua:()=>{let d=0;const a=lp(900);return loopFade(syn(5,()=>{if(Math.random()<.0007)d=.9;d*=.992;return a(nz())*.5+d*nz()}))},
  rung:()=>loopFade(syn(8,t=>{let s=0;for(const[f,v]of[[41.2,1],[43.6,.7],[61.7,.45],[82.6,.3],[87.4,.25]])s+=Math.sin(TAU*f*t+Math.sin(t*TAU/8*2+f))*v*(.7+.3*Math.sin(t*TAU/8+f));return s*.4}),1),
  // ---- tiếng đơn
  buocDat:()=>{const a=bp(260,1.4),b=lp(2400);return syn(.16,t=>(a(nz())*1.8+b(nz())*.25)*env(t,.004,.03))},
  buocCo:()=>{const a=bp(2100,1.1);return syn(.22,t=>a(nz())*env(t,.03,.05)*.9)},
  buocGach:()=>{const a=bp(900,2);return syn(.12,t=>(a(nz())*1.5+Math.sin(TAU*170*t)*.5)*env(t,.002,.018))},
  buocNuoc:()=>{const a=bp(1100,1.4);return syn(.42,t=>a(nz(),600+1700*Math.exp(-t*7))*env(t,.02,.1)*1.3+Math.sin(TAU*(380+700*t)*t)*.18*env(t,.05,.05))},
  gay:()=>{const a=bp(1050,7),b=bp(430,6);return syn(.34,t=>{const n=t<.004?nz()*7:0;return a(n)+b(n)*1.4+Math.sin(TAU*190*t)*.3*env(t,.001,.03)})},
  mo:()=>syn(.55,t=>{let s=0;for(const[a,f]of[[0,520],[.17,470]]){const u=t-a;if(u>0)s+=(Math.sin(TAU*f*u)+.5*Math.sin(TAU*f*2.42*u))*Math.exp(-u*26)}return s}),
  trong:()=>{const a=lp(1300);return syn(1.3,t=>Math.sin(TAU*(62*t+16*(1-Math.exp(-t*22))/22*4))*env(t,.002,.34)*1.2+a(nz())*env(t,.001,.03)*.9)},
  chuong:()=>syn(6.5,t=>{let s=0;for(const[r,v,d]of[[1,1,2.6],[2.02,.55,1.9],[2.76,.5,1.4],[4.07,.3,.8],[5.43,.2,.5]])s+=Math.sin(TAU*118*r*t+Math.sin(TAU*1.1*t)*.1)*v*Math.exp(-t/d);return s*.5*Math.min(1,t*200)}),
  keng:()=>syn(1.1,t=>{let s=0;for(let k=0;k<5;k++){const u=t-k*.13;if(u>0)for(const[f,v]of[[2350,1],[3870,.6],[5480,.35]])s+=Math.sin(TAU*f*(k%2?1.06:1)*u)*v*Math.exp(-u*17)}return s*.4}),
  ga:()=>{const f1=bp(1250,5),f2=bp(2500,6);let ph=0;const P=[[0,480],[.1,690],[.24,650],[.3,860],[.52,820],[.58,980],[.78,960],[1.15,820],[1.75,560],[1.9,420]];return syn(2,t=>{let f=420;for(let i=0;i<P.length-1;i++)if(t>=P[i][0]&&t<P[i+1][0])f=lerp(P[i][1],P[i+1][1],(t-P[i][0])/(P[i+1][0]-P[i][0]));ph+=f/SR;const s=((ph%1)*2-1)+nz()*.16;const g=t<.1?t*8:(t>.2&&t<.27)||(t>.5&&t<.55)?.15:t>1.7?Math.max(0,1-(t-1.7)*4):1;return(f1(s)*.9+f2(s)*.7)*g})},
  cho:()=>{const f1=bp(700,4),f2=bp(1500,4);let ph=0;return syn(.95,t=>{const u=t<.42?t:t-.48;if(u<0)return 0;const f=lerp(430,250,clamp(u*5));ph+=f/SR;const s=((ph%1)*2-1)+nz()*.5;return(f1(s)+f2(s)*.6)*env(u,.012,.07)*1.3})},
  trau:()=>{const f1=bp(320,4),f2=bp(760,5);let ph=0;return syn(2.2,t=>{const f=118+34*Math.sin(Math.PI*clamp(t/2.2))+Math.sin(t*38)*3;ph+=f/SR;const s=((ph%1)*2-1)+nz()*.1;return(f1(s,280+240*Math.sin(Math.PI*t/2.2))+f2(s)*.35)*Math.sin(Math.PI*clamp(t/2.2))})},
  chim:()=>{const r=rng(3),e=[];for(let i=0;i<6;i++)e.push([i*.16+r()*.05,2300+r()*1500,600*(r()-.3)]);return syn(1.2,t=>{let s=0;for(const[a,f,d]of e){const u=t-a;if(u>0&&u<.12)s+=Math.sin(TAU*(f+d*u*8)*u)*Math.sin(Math.PI*u/.12)}return s*.5})},
  cu:()=>syn(1.6,t=>{let s=0;for(const a of[0,.55]){const u=t-a;if(u>0&&u<.42)s+=Math.sin(TAU*(395-26*u)*u)*Math.sin(Math.PI*u/.42)}return s*.7}),
  sam:()=>{const a=lp(170),b=lp(1100);const r=[...Array(9)].map(()=>[Math.random()*2.2,.3+Math.random()]);return syn(5,t=>{let g=0;for(const[o,v]of r){const u=t-o;if(u>0)g+=v*Math.exp(-u*2.6)}return a(nz())*3.6*g*Math.exp(-t*.5)+b(nz())*Math.exp(-t*9)*1.2})},
  cua:()=>{const f=bp(640,16),g=bp(1150,14);let ph=0;return syn(1.3,t=>{ph+=(24+34*Math.sin(t*3)+nz()*2)/SR;const s=(ph%1)<.12?1:0;return(f(s,480+360*t)*1.7+g(s,900+500*t))*Math.sin(Math.PI*clamp(t/1.3))})},
  nhat:()=>{const a=bp(1700,2);return syn(.22,t=>a(nz())*env(t,.012,.04)+Math.sin(TAU*(620+900*t)*t)*.25*env(t,.004,.05))},
  giay:()=>{const a=bp(3400,1.2);return syn(.5,t=>a(nz())*Math.abs(Math.sin(t*31)*Math.sin(t*13.7))*env(t,.02,.2)*1.5)},
  xeLich:()=>{const a=bp(2500,.9);return syn(.75,t=>a(nz(),1300+3600*t)*(t<.5?.25+t*1.4:Math.max(0,1-(t-.5)*5))*1.4*(.55+.45*Math.random()))},
  bi:()=>syn(.5,t=>{let s=0;for(const[a,v]of[[0,1],[.07,.6],[.12,.35]]){const u=t-a;if(u>0)s+=(Math.sin(TAU*3100*u)+.6*Math.sin(TAU*5230*u))*v*Math.exp(-u*46)}return s*.5}),
  tim:()=>syn(.8,t=>{const h=u=>u<0?0:Math.sin(TAU*52*u)*Math.exp(-u*22);return h(t)*1.1+h(t-.2)*.8}),
  tho:()=>{const a=bp(1500,1.5);return syn(1.5,t=>a(nz(),t<.7?1700:1100)*(t<.7?Math.sin(Math.PI*t/.7):.7*Math.sin(Math.PI*(t-.75)/.75)))},
  rot:()=>{const a=lp(3000);return syn(1.6,t=>{const g=Math.pow(clamp(t/1.45),3)*(t>1.45?Math.max(0,1-(t-1.45)*9):1);return(a(nz())*.8+Math.sin(TAU*(80+700*t*t)*t)*.25)*g})},
  dung:()=>{const a=lp(240);return syn(2.2,t=>(Math.sin(TAU*(38*t+7*(1-Math.exp(-t*12))))*1.2+a(nz())*1.6)*env(t,.004,.5))},
  xuoc:()=>{const f=bp(900,8);return syn(2.4,t=>{const k=clamp(t/2.4);let s=0;for(const q of[311,329,349,370,466,493])s+=Math.sin(TAU*(q*(1+k*.4)+Math.sin(t*47+q)*9)*t);return(s*.14+f(nz(),800+2600*k)*.8)*Math.pow(k,1.6)*(t>2.3?0:1)})},
  thoc:()=>{const a=bp(4200,1);return syn(.55,t=>a(nz())*Math.sin(Math.PI*t/.55)*(.6+.4*Math.random()))},
  vai:()=>{const a=bp(2700,1);return syn(.3,t=>a(nz())*Math.sin(Math.PI*t/.3)*.7)},
  dut:()=>{const a=bp(1500,3);return syn(.3,t=>a(nz())*env(t,.001,.022)*3+Math.sin(TAU*(240-300*t)*t)*env(t,.002,.05)*.8)},
  coiXe:()=>syn(1.1,t=>{let s=0;for(const f of[311,392])s+=((t*f)%1)*2-1;return s*.3*Math.min(1,t*30)*(t>1?Math.max(0,1-(t-1)*10):1)}),
  loaRe:()=>{const a=bp(2000,1);return syn(.6,t=>a(nz())*.5*(t<.05?t*20:1)+Math.sin(TAU*1850*t)*.18*env(t,.15,.1))},
  vodE:()=>{const a=lp(130),b=lp(2200);return syn(7,t=>{const g=Math.min(1,t*.8)*Math.min(1,(7-t)*.6);return a(nz())*5*g+b(nz())*.5*g+Math.sin(TAU*31*t)*.5*g})},
};
// ---------- nhạc: ngũ cung, chủ đề ru của trò chơi
const N=n=>440*Math.pow(2,(n-69)/12);
const RU=[[69,1],[72,1],[74,2],[72,1],[69,1],[67,2],[69,1],[74,1],[72,1],[69,1],[67,1],[64,1],[62,3],[0,1],[62,1],[64,1],[67,2],[69,1],[67,1],[64,2],[62,1],[60,1],[62,1],[64,1],[62,4],[0,2]];
export class Audio{
  constructor(){this.vol={master:.9,voice:1,music:.7,sfx:1};this.buf={};this.loops={};this.vb={};this.mood=null}
  async init(prog){if(this.ctx)return;const C=this.ctx=new(window.AudioContext||window.webkitAudioContext)();const g=(v,to)=>{const n=C.createGain();n.gain.value=v;n.connect(to);return n};
    const cmp=C.createDynamicsCompressor();cmp.threshold.value=-14;cmp.ratio.value=5;cmp.connect(C.destination);this.master=g(this.vol.master,cmp);this.duck=g(1,this.master);this.sfx=g(this.vol.sfx,this.duck);this.amb=g(this.vol.sfx,this.duck);this.music=g(this.vol.music,this.duck);this.voice=g(this.vol.voice,this.master);
    const L=C.sampleRate*2.4|0,ir=C.createBuffer(2,L,C.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<L;i++)d[i]=nz()*Math.pow(1-i/L,3.2)}this.rev=C.createConvolver();this.rev.buffer=ir;const rg=g(.32,this.duck);this.rev.connect(rg);this.vrev=C.createConvolver();this.vrev.buffer=ir;this.vrev.connect(g(.3,this.master));
    let i=0;const ks=Object.keys(BANK);for(const k of ks){const a=norm(BANK[k](),.85),b=C.createBuffer(1,a.length,SR);b.copyToChannel(a,0);this.buf[k]=b;if(++i%5==0){prog?.(i/ks.length);await new Promise(r=>setTimeout(r))}}
    this.tick=setInterval(()=>this.sched(),120)}
  setVol(k,v){this.vol[k]=v;const n={master:this.master,voice:this.voice,music:this.music,sfx:this.sfx}[k];if(n)n.gain.value=v;if(k==='sfx'&&this.amb)this.amb.gain.value=v}
  resume(){return this.ctx?.state==='suspended'?this.ctx.resume():0}
  listen(p,yaw){if(!this.ctx)return;const l=this.ctx.listener,fx=-Math.sin(yaw),fz=-Math.cos(yaw),t=this.ctx.currentTime;if(l.positionX){l.positionX.setTargetAtTime(p.x,t,.03);l.positionY.setTargetAtTime(p.y,t,.03);l.positionZ.setTargetAtTime(p.z,t,.03);l.forwardX.setTargetAtTime(fx,t,.03);l.forwardZ.setTargetAtTime(fz,t,.03);l.forwardY.value=0}else{l.setPosition(p.x,p.y,p.z);l.setOrientation(fx,0,fz,0,1,0)}}
  play(k,{x,y=1,z,vol=1,rate=1,ref=5,roll=1.3,rev=.25,delay=0,loop=false,bus}={}){if(!this.ctx||!this.buf[k])return{stop(){}};const C=this.ctx,s=C.createBufferSource();s.buffer=this.buf[k];s.playbackRate.value=rate;s.loop=loop;const g=C.createGain();g.gain.value=vol;s.connect(g);let o=g,p;if(x!==undefined){p=C.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=ref;p.rolloffFactor=roll;p.maxDistance=400;const set=(a,b,c)=>{if(p.positionX){p.positionX.value=a;p.positionY.value=b;p.positionZ.value=c}else p.setPosition(a,b,c)};set(x,y,z);g.connect(p);o=p;p.move=set}
    o.connect(bus||this.sfx);if(rev){const r=C.createGain();r.gain.value=rev;o.connect(r);r.connect(this.rev)}s.start(C.currentTime+delay);return{g,p,move:(a,b,c)=>p?.move(a,b,c),vol:(v,t=.2)=>g.gain.setTargetAtTime(v,C.currentTime,t),stop:(t=.15)=>{g.gain.setTargetAtTime(0,C.currentTime,t/3);try{s.stop(C.currentTime+t*2)}catch{}}}}
  ambience(o,sec=2){if(!this.ctx)return;for(const k of['ve','de','ech','gio','mua','song','lu','may','dam','lua','rung']){const v=o[k]||0;let l=this.loops[k];if(!l&&v>0){l=this.loops[k]=this.play(k,{vol:0,loop:true,rev:0,bus:this.amb,rate:1})}if(l)l.g.gain.setTargetAtTime(v,this.ctx.currentTime,sec/3)}this.ambNow=o}
  ambAdd(o,sec=1){this.ambience({...this.ambNow,...o},sec)}
  // ---- giọng nói
  async load(g){if(this.vb[g])return this.vb[g];return this.vb[g]=fetch(`voice/${g}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>this.ctx.decodeAudioData(b)).catch(()=>null)}
  dur(id){const v=VOICES[id];return v?v[2]:1.2+LINES[id][1].length*.062}
  async say(id,{x,y,z,vol=1}={}){const v=VOICES[id];if(!v||!this.ctx)return{dur:this.dur(id),stop(){}};const b=await this.load(v[0]);if(!b)return{dur:this.dur(id),stop(){}};this.cur?.stop();const C=this.ctx,s=C.createBufferSource(),g=C.createGain();s.buffer=b;g.gain.value=vol;s.connect(g);let o=g;if(x!==undefined){const p=C.createPanner();p.panningModel='equalpower';p.refDistance=7;p.rolloffFactor=.8;if(p.positionX){p.positionX.value=x;p.positionY.value=y??1.4;p.positionZ.value=z}else p.setPosition(x,y??1.4,z);g.connect(p);o=p}
    o.connect(this.voice);const w=LINES[id][0],rv={babi:.55,co:.8,loa:.5,co45:.3,ba45:.25}[w]??.08;const r=C.createGain();r.gain.value=rv;o.connect(r);r.connect(this.vrev);s.start(0,v[1],v[2]+.1);this.duck.gain.setTargetAtTime(.5,C.currentTime,.12);const end=()=>{if(this.cur===h){this.cur=null;this.duck.gain.setTargetAtTime(1,C.currentTime,.4)}};s.onended=end;const t0=C.currentTime+(C.outputLatency||C.baseLatency||0),h={dur:v[2],now:()=>C.currentTime-t0,stop:()=>{try{s.stop()}catch{}end()}};this.cur=h;return h}
  // ---- nhạc cụ
  bau(n,t,d=2.4,v=.3,from=0){const C=this.ctx,g=C.createGain(),f=N(n);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);g.connect(this.music);const r=C.createGain();r.gain.value=.6;g.connect(r);r.connect(this.rev);const lfo=C.createOscillator(),lg=C.createGain();lfo.frequency.value=5.3;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.011,t+d*.35);lfo.connect(lg);lfo.start(t);lfo.stop(t+d);for(const[h,a,ty]of[[1,1,'sine'],[2,.42,'sine'],[3,.2,'triangle'],[4,.08,'sine']]){const o=C.createOscillator(),q=C.createGain();o.type=ty;q.gain.value=a;const F=f*h;o.frequency.setValueAtTime(F*Math.pow(2,from/12),t);o.frequency.exponentialRampToValueAtTime(F,t+.13);lg.connect(o.frequency);o.connect(q);q.connect(g);o.start(t);o.stop(t+d)}}
  sao(n,t,d=1,v=.14){const C=this.ctx,f=N(n),g=C.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.07);g.gain.setValueAtTime(v,t+d*.75);g.gain.linearRampToValueAtTime(0,t+d+.12);g.connect(this.music);const r=C.createGain();r.gain.value=.8;g.connect(r);r.connect(this.rev);const o=C.createOscillator(),o2=C.createOscillator(),q=C.createGain(),l=C.createOscillator(),lg=C.createGain();o.type='sine';o2.type='triangle';q.gain.value=.18;o.frequency.setValueAtTime(f*.985,t);o.frequency.linearRampToValueAtTime(f,t+.07);o2.frequency.value=f*2;l.frequency.value=5.1;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.009,t+.4);l.connect(lg);lg.connect(o.frequency);o.connect(g);o2.connect(q);q.connect(g);const b=C.createBufferSource();b.buffer=this.buf.gio;const bf=C.createBiquadFilter(),bg=C.createGain();bf.type='bandpass';bf.frequency.value=f*2;bf.Q.value=2;bg.gain.value=.35;b.connect(bf);bf.connect(bg);bg.connect(g);for(const x of[o,o2,l,b]){x.start(t);x.stop(t+d+.2)}}
  hum(n,t,d=1,v=.16,pos){const C=this.ctx,f=N(n),g=C.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.12);g.gain.setValueAtTime(v,t+d*.8);g.gain.linearRampToValueAtTime(0,t+d+.1);let out=g;if(pos){const p=C.createPanner();p.refDistance=5;p.rolloffFactor=1.1;p.panningModel='HRTF';if(p.positionX){p.positionX.value=pos.x;p.positionY.value=1.6;p.positionZ.value=pos.z}g.connect(p);out=p}out.connect(this.sfx);const r=C.createGain();r.gain.value=.7;out.connect(r);r.connect(this.rev);const o=C.createOscillator(),l=C.createOscillator(),lg=C.createGain(),f1=C.createBiquadFilter(),f2=C.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(f*.96,t);o.frequency.linearRampToValueAtTime(f,t+.15);l.frequency.value=4.6;lg.gain.value=f*.012;l.connect(lg);lg.connect(o.frequency);f1.type='lowpass';f1.frequency.value=430;f1.Q.value=3;f2.type='peaking';f2.frequency.value=280;f2.gain.value=8;o.connect(f1);f1.connect(f2);f2.connect(g);for(const x of[o,l]){x.start(t);x.stop(t+d+.2)}}
  pad(ns,t,d,v=.05){const C=this.ctx;for(const n of ns){const g=C.createGain(),o=C.createOscillator(),o2=C.createOscillator(),f=C.createBiquadFilter();o.type='sawtooth';o2.type='sawtooth';o.frequency.value=N(n);o2.frequency.value=N(n)*1.004;f.type='lowpass';f.frequency.value=700;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.35);g.gain.linearRampToValueAtTime(0,t+d*1.15);o.connect(f);o2.connect(f);f.connect(g);g.connect(this.music);const r=C.createGain();r.gain.value=.6;g.connect(r);r.connect(this.rev);for(const x of[o,o2]){x.start(t);x.stop(t+d*1.2)}}}
  // ông Ba Bị ngân bài ru (cùng giai điệu với nhạc nền)
  humRu(pos,len=8,v=.16,beat=.62){if(!this.ctx)return;let t=this.ctx.currentTime+.05;for(const[n,d]of RU.slice(0,len)){if(n)this.hum(n-24,t,d*beat,v,pos);t+=d*beat}return t-this.ctx.currentTime}
  setMusic(m){if(m===this.mood)return;this.mood=m;this.nt=0;this.bi=0}
  sched(){const C=this.ctx;if(!C||C.state!=='running'||!this.mood)return;const now=C.currentTime;if(!this.nt||this.nt<now-.5)this.nt=now+.25;while(this.nt<now+.5){const t=this.nt,i=this.bi++,R=Math.random;switch(this.mood){
    case'que':{const S=[62,64,67,69,72,74,76];const B=.62;if(i%16===0)this.pad([50,57],t,B*16,.022);if(R()<.42||i%8===0)this.bau(S[(R()*S.length)|0]-(R()<.25?12:0),t,2.6,.2,R()<.4?-2:0);if(i%16===4&&R()<.8){let u=t;for(const n of[74,72,69,67].slice(0,2+R()*3|0)){this.sao(n,u,B*.9,.09);u+=B}}this.nt+=B;break}
    case'ru':case'ket':{const k=i%RU.length,[n,d]=RU[k],B=this.mood==='ket'?.6:.7;if(n){this.bau(n,t,2.8,.3,k%5==0?-2:0);if(this.mood==='ket'){this.sao(n+12,t,d*B,.085)}}if(k%6===0)this.pad(this.mood==='ket'?[50,57,62,66-1]:[50,57],t,B*9,this.mood==='ket'?.04:.024);if(this.mood==='ket'&&k%6===0)this.play('trong',{vol:.22,bus:this.music});this.nt+=d*B;break}
    case'buon':{const S=[57,60,62,64,67,69];if(i%4===0)this.pad([45+(i%8?0:-2),52,57],t,6,.034);if(R()<.7)this.bau(S[R()*S.length|0]+(R()<.3?12:0),t,3.4,.24,-3);this.nt+=1.5;break}
    case'so':{if(i%3===0)this.pad([33,34+(R()<.5?0:6)],t,8,.06);if(R()<.35)this.bau(38+(R()*7|0),t,4,.22,R()<.5?4:-5);if(R()<.12)this.sao(86+(R()*3|0),t,2.2,.022);this.nt+=1.9;break}
    case'duoi':{const s=i%8;if(s===0||s===3||s===4||s===6)this.play('trong',{vol:s===0?.75:.42,rate:s===0?1:1.22,bus:this.music,rev:.15});if(s%2===0)this.pad([31+(i%16<8?0:1)],t,.32,.09);if(i%16===14)this.bau(50,t,1.2,.35,7);this.nt+=.2;break}
    case'huyen':{if(i%4===0)this.pad([45,51,58],t,8,.028);if(R()<.4)this.bau([69,70,74,75,81][R()*5|0],t,3.5,.13,-1);this.nt+=1.6;break}
    default:this.nt+=1}}}
}
