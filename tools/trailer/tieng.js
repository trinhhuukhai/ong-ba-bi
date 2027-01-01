// Nhạc và tiếng động của trailer, viết bằng chính nhạc cụ, tiếng động trong game. Chạy trong trang web rỗng, trả về WAV. Xem thu.js
const DAI=114,SR=48000;
window.LAM=async()=>{
  let sd=19890809;Math.random=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296};
  const C=new OfflineAudioContext(2,SR*DAI,SR);window.AudioContext=function(){return C};window.webkitAudioContext=window.AudioContext;
  const{Audio}=await import('/js/audio.js');const a=new Audio();a.vol.master=1;a.vol.music=1;await a.init();clearInterval(a.tick);a.master.disconnect();a.master.connect(C.destination);
  const RU=[[69,1],[72,1],[74,2],[72,1],[69,1],[67,2],[69,1],[74,1],[72,1],[69,1],[67,1],[64,1],[62,3]];
  const pan=(x,to=a.sfx)=>{const p=C.createStereoPanner();p.pan.value=x;p.connect(to);return p};
  // trong chum: tiếng ngoài bị bịt, chỉ còn phần trầm
  const chum=C.createBiquadFilter();chum.type='lowpass';chum.frequency.value=950;chum.Q.value=2.2;chum.connect(a.sfx);
  const P=(k,t,vol=1,rate=1,o={})=>a.play(k,{delay:t,vol,rate,rev:o.rev??.25,bus:o.bus||(o.pan?pan(o.pan):undefined)});
  const L=(k,pts,rate=1,o={})=>{const t0=pts[0][0],t1=pts.at(-1)[0],h=a.play(k,{delay:t0,vol:0,rate,loop:true,rev:o.rev??0,bus:o.bus||(o.pan?pan(o.pan,a.amb):a.amb)}),g=h.g.gain;g.setValueAtTime(pts[0][1],t0);for(const[t,v]of pts.slice(1))g.linearRampToValueAtTime(v,Math.max(t,t0+.001));g.setValueAtTime(0,t1+.01);return h};
  const giai=(ns,t,b,f)=>{for(const[n,d]of ns){if(n)f(n,t,d*b);t+=d*b}return t};
  const dap=(t,v=1)=>{P('dung',t,v,1,{rev:.5});P('trong',t,v*.8,.62,{rev:.5})};        // cú đập nặng
  const rot=(t,v=.5,r=1)=>P('rot',t-1.45/r,v,r,{rev:.3});                                  // dâng lên, đứt đúng giây t
  const rit=(t,v=.35,r=1)=>P('xuoc',t-2.3/r,v,r,{rev:.35});

  // 1. Bóng trên màn: bài ru trên đàn bầu, rồi sáu đôi mắt
  for(const t of[.45,.95,1.45])P('gay',t,.9,.86,{rev:.9});
  L('de',[[0,0],[1.5,.16],[8,.16],[10.5,.05],[11.8,.02]],1);L('gio',[[0,.1],[6,.22],[11.8,.5]],.9);L('rung',[[2,0],[8,.16],[11.8,.62]],1);
  giai(RU,2.15,.73,(n,t,d)=>a.bau(n-12,t,3.2,.20,n%5?0:-2));a.pad([33,40],2,11,.05);a.pad([45,46],8.4,3.2,.05);
  for(let i=0;i<6;i++)P('bi',8.55+i*.17,.5,.55+i*.07,{pan:(i%2?.5:-.5)*(1-i*.1),rev:.9});rot(11.8,.75);rit(11.8,.28);dap(11.8,1.15);
  // 2. Mùa hè
  L('ve',[[12.2,0],[12.7,.30],[19,.26],[23,.24],[26,.10],[30,.03],[30.2,0]],1);L('gio',[[12.2,.05],[23,.07],[36.7,.16]],1);P('ga',12.55,.42,1,{pan:-.6,rev:.5});P('chim',14.1,.3,1,{pan:.6});P('chim',17.6,.24,1.1,{pan:-.5});P('cu',15.4,.25,1,{pan:.4,rev:.6});
  a.pad([50,57,62],12.3,11,.045);giai([[74,1],[76,1],[79,2],[81,1],[79,1],[76,2],[74,1],[72,1],[74,3]],12.85,.5,(n,t,d)=>a.sao(n,t,d*.92,.085));
  {const h=P('mayXe',12.0,.55,1,{pan:.25,rev:.15});h.g.gain.setValueAtTime(0,0);h.g.gain.setValueAtTime(0,15.6);h.g.gain.linearRampToValueAtTime(.55,16.65);h.g.gain.linearRampToValueAtTime(.05,19.8)}P('coiXe',16.55,.14,1,{pan:.4,rev:.5});
  L('dam',[[19.7,0],[20,.16],[22.6,.16],[23.2,0]],1.45);giai([[62,1],[67,1],[69,1],[74,1],[69,1],[67,1],[69,1],[76,1],[74,1],[69,1]],19.8,.31,(n,t)=>a.bau(n,t,1.5,.20));for(let i=0;i<14;i++)P('buocDat',19.9+i*.21,.16,1.15,{pan:i%2?.4:-.4});
  // 3. Vệt vôi
  for(let i=0;i<7;i++){P('buocDat',23.15+i*.46,.34,.95,{pan:-.2+i*.06});P('buocDat',23.36+i*.46,.20,1.2,{pan:-.4+i*.06})}for(let i=0;i<8;i++)P('buocDat',26.35+i*.48,.16,.95);
  a.pad([45,52,57],23,7,.045);a.bau(57,23.1,3.4,.22,-3);a.bau(60,24.9,3.2,.18);a.bau(57,26.4,3.4,.18,2);a.bau(52,28.7,3.6,.20,-2);
  L('de',[[29.6,0],[31,.10],[36.6,.14],[36.7,0]],1);L('ech',[[30,0],[32,.05],[36.7,.06]],1);a.pad([45,51,57],30.2,6.4,.05);a.sao(81,32.6,2.1,.022);L('rung',[[32.5,0],[34.2,.10],[35.5,.34],[36.7,.5]],1);dap(35.72,.55);a.bau(38,35.72,3.5,.28,-4);
  // 4. Trốn tìm
  L('de',[[37.1,0],[37.5,.12],[42.8,.12],[43,.03],[45.2,.03]],1);L('gio',[[37.1,.1],[42.9,.14],[45.2,.34],[48,.40],[48.3,.1]],.92);{let t=37.45,d=.98;while(t<45){P('tim',t,.55+.3*(t-37)/8,1,{rev:0});t+=d;d*=.955}}
  for(let i=0;i<9;i++){P('buocDat',40.05+i*.17,.14+.035*i,1.05,{pan:.35-i*.05});P('buocDat',40.12+i*.19,.14,1.25,{pan:.7})}P('vai',41.6,.25,1,{pan:-.2});a.pad([57,58],39.8,5.4,.035);a.pad([33,34],42.6,5,.06);L('song',[[42.8,0],[43,.10],[48,.10],[48.1,0]],1);P('bi',43.0,.28,.5,{rev:.9});
  a.bau(38,45.25,4.2,.34,5);P('cho',46.35,.26,.95,{pan:-.7,rev:.9});P('cho',47.2,.20,1,{pan:-.7,rev:.9});
  // 5. Đuốc, gọi tên
  L('lua',[[47.9,0],[48.05,.35],[51.45,.35],[51.5,0]],1);for(let i=0;i<4;i++){P('mo',48.05+i*.86,.42,.95,{pan:.55,rev:.6});P('trong',48.05+i*.86,.34,1,{rev:.4})}P('cho',49.6,.30,1,{pan:.7,rev:.7});P('cho',51,.26,.92,{pan:-.6,rev:.7});L('de',[[47.9,0],[48.1,.06],[51.5,.06]],1);
  dap(51.5,1);a.bau(38,51.6,4,.30,-5);a.pad([33,39],51.6,3.6,.05);dap(52.9,.5);L('rung',[[51.5,.15],[54.4,.25],[54.5,0]],1);
  // 6. Chiếu bóng
  P('loaRe',54.42,.5,1);L('may',[[54.45,0],[54.6,.34],[57.5,.34],[57.55,.18],[60.5,.18],[64.55,.34],[64.6,0]],1,{rev:.1});L('ech',[[54.4,0],[55,.09],[61,.03],[62,0]],1);giai([[69,1],[72,1],[74,1.5],[72,.5],[69,1],[67,2],[64,1],[67,3]],54.8,.46,(n,t,d)=>a.sao(n,t,d*.9,.05));
  a.pad([33,40],57.5,3.6,.05);a.pad([33,34,40],60.4,4.4,.085);for(const[t,v]of[[61.2,.5],[61.34,.4],[63.05,.7],[63.2,.5],[64.05,.9]]){P('dut',t,v,.8);P('loaRe',t,v*.4,1.2)}dap(61.3,.45);dap(63.24,.8);dap(64.1,1.1);rit(64.6,.5);rot(64.6,.6);L('rung',[[58,0],[61,.15],[64.6,.7]],1);
  // 7. Bù nhìn
  L('gio',[[65,0],[65.3,.30],[68.4,.42],[81.6,.3]],1.1);P('thoc',65.5,.3,.8);P('thoc',67.2,.35,.7);dap(66.82,1);a.bau(50,66.82,2.6,.42,7);a.pad([38,39,44],66.82,1.8,.09);
  // 8. Dồn dập: trống hội
  {const nhip=(t0,t1,m)=>{let i=0;for(let t=t0;t<t1-.02;t+=.2,i++){const s=i%8;if(s===0||s===3||s===4||s===6||(m>1&&s===7))P('trong',t,(s===0?.95:.52)*m**.3,s===0?1:1.22,{rev:.15});if(s%2===0)a.pad([31+(i%16<8?0:1)],t,.3,.11);if(m>1&&s%2)P('mo',t,.15,1.4,{pan:.5,rev:.1})}};nhip(68.4,72.3,1);nhip(73.6,81.5,2)}
  L('mua',[[68.3,0],[68.45,.5],[70.4,.5],[70.45,0]],1);P('sam',68.3,.7,1);for(let i=0;i<9;i++)P('buocCo',68.5+i*.21,.3,1);for(let i=0;i<8;i++)P('buocDat',70.5+i*.19,.34,1.05);P('tho',70.5,.35,1.5);P('tho',71.4,.35,1.5);P('nhat',71.86,.5,.7);
  dap(72.4,1);dap(73,1);
  L('lua',[[73.5,0],[73.65,.5],[74.95,.5],[75,0]],1);for(let i=0;i<7;i++)P('keng',73.6+i*.62,.16,.9,{pan:-.4,rev:.4});P('loaRe',74.95,.6,1);L('mua',[[76.3,0],[76.45,.55],[77.95,.55],[78,0],[79.8,0],[79.95,.6],[81.6,.7]],1);P('vodE',75.9,.75,1,{rev:.3});dap(76.4,.8);dap(78,.7);dap(79.9,.7);P('sam',80.3,1.1,1.15,{rev:.5});P('sam',80.42,1,.9,{rev:.5});rot(81.6,.9);rit(81.6,.45);dap(81.6,1.2);a.bau(38,80.4,2,.4,-5);
  // 9. Trong chum
  for(const[t,v]of[[82.75,.50],[84.35,.42],[85.9,.26]])P('tho',t,v,.95,{rev:.15});{let t=82.6;while(t<89.9){P('tim',t,t<86.6?.55:.8,1,{rev:0});t+=.82-.012*(t-82.6)}}
  for(const[t,v]of[[83.0,.30],[84.05,.42],[85.1,.60],[86.1,.85]]){P('gay',t,v,.82,{bus:chum,rev:.5});P('buocDat',t+.16,v*.8,.7,{bus:chum});P('buocDat',t+.6,v*.7,.66,{bus:chum})}L('rung',[[83,0],[86,.25],[90,.55]],1);a.pad([33,34],84.5,5.5,.055);L('gio',[[82.3,0],[82.8,.35],[90,.2]],.8,{bus:chum});rot(90,.6);dap(90,1.2);
  // 10. Tên trò chơi
  P('chuong',90.55,.5,.9,{rev:.6});a.pad([50,57,62],90.6,6,.065);giai(RU.slice(0,7),90.95,.6,(n,t,d)=>{a.bau(n,t,3,.34,n%5?0:-2);a.sao(n+12,t,d*.9,.03)});for(let i=0;i<6;i++)P('bi',92.5+i*.13,.35,.55+i*.07,{pan:(i%2?.5:-.5),rev:.9});
  // 11. Ngoài ngõ: ông ngân bài ru
  L('de',[[96,0],[96.7,.13],[101.8,.12],[102.3,0]],1);L('ech',[[96,0],[97,.08],[101.5,.07],[102.1,0]],1);L('gio',[[96,.03],[99,.1],[103.6,.25],[107.4,.10],[107.6,0]],.9);
  {let t=98.75;for(const[n,d]of RU.slice(0,6)){if(t+d*.56>102.1)break;a.hum(n-24,t,d*.56,.21);t+=d*.56}}for(const[t,v]of[[98.9,.22],[99.75,.28],[100.6,.34],[101.45,.42]])P('gay',t,v,.82,{pan:.5-(t-98.9)*.2,rev:.8});L('rung',[[98.7,0],[101.8,.10],[103.55,.75],[103.6,0]],1);a.pad([33,34,45],102.1,1.5,.11);rot(103.6,.6);
  for(const[t,v]of[[106.05,1],[106.5,1],[106.95,1.25]]){P('gay',t,v,.68,{rev:.45});P('buocGach',t,v,.5,{rev:.45});P('tim',t,v*.6,1.3,{rev:0})}
  dap(107.75,1);P('chuong',107.8,.35,.9,{rev:.6});a.pad([50,57],107.8,5,.05);giai([[64,1],[67,2],[69,1],[67,1],[64,2],[62,4]],108.15,.42,(n,t)=>a.bau(n,t,3,.28,0));
  const b=await C.startRendering(),L0=b.getChannelData(0),R0=b.getChannelData(1),n=b.length,o=new Float32Array(n*2);for(let i=0;i<n;i++){o[2*i]=L0[i];o[2*i+1]=R0[i]}window.RA=new Uint8Array(o.buffer);return RA.length};
window.PHAN=(i,k)=>{let s='';const q=RA.subarray(i,i+k);for(let j=0;j<q.length;j+=8192)s+=String.fromCharCode(...q.subarray(j,j+8192));return btoa(s)};
