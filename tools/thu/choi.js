// node choi.js <ngày 0-9> [khôn 0|1] [chọn] : bấm phím thật, đi bộ thật
const {chromium}=require('playwright');const n=+process.argv[2],kh=+(process.argv[3]??1),pick=+(process.argv[4]||0),GH=+(process.argv[5]||50);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:480,height:270}});const log=[];
 p.on('console',m=>{const t=m.text();if(!/ReadPixels|GPU stall/.test(t)&&m.type()!=='log')log.push(m.type()+' '+t.slice(0,600))});p.on('pageerror',e=>log.push('PE '+e.stack?.slice(0,700)));
 await p.goto('http://127.0.0.1:8123/?q=0&test=1');await p.waitForFunction('window.READY||window.ERR',null,{timeout:45000});
 const r=await p.evaluate(async([n,kh,pick,GH])=>{G.manual=true;G.noLock=true;G.post.render=()=>{};G.renderFilm=()=>{};const DT=1/24;
  const down={},K=(c,v,key)=>{if(!!down[c]===!!v)return;down[c]=v;dispatchEvent(new KeyboardEvent(v?'keydown':'keyup',{code:c,key:key||c,bubbles:true}))},tap=(c,key)=>{K(c,1,key);nha.push(c)};let nha=[],vong=null,qua=0;const nap=[-376,106];
  const W=(a,b)=>{let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d},D=(x,z)=>Math.hypot(x-G.p.x,z-G.p.z);
  const nk=[],tre=[];let bat=0,ol='',ot=0,T=0,play=0,path=null,pi=0,rp=0,goal='',lx=0,lz=0,st=0,ket=0,kT=0,cr=0,L=0;const oCar=G.carried.bind(G);G.carried=async(...a)=>{bat++;nk.push(['BẮT',T|0,G.p.x|0,G.p.z|0]);return oCar(...a)};
  const oc=()=>{let c=G.onCaught,w;Object.defineProperty(G,'onCaught',{configurable:true,get:()=>c,set:v=>{c=v?(h)=>{bat++;nk.length<40&&nk.push(["túm",T|0,h.a.key,G.p.x|0,G.p.z|0]);v(h)}:v}})};oc();
  let done=false,err=null;G.start();G.count.caught=0;const run=n===0?BB.moDau(G):n===8?BB.viThanh(G):n===9?BB.hen(G).then(()=>BB.ketA(G)):BB.NGAY[n-1].run(G);if(n>0)G.post.u.fade.value=1;run.then(v=>{done=v||true},e=>{err=e.stack||String(e);done=true});
  const t0=performance.now();let i=0;const O=()=>document.querySelector('#obj').textContent,CN=()=>document.querySelector('#cnt').textContent;
  while(!done&&performance.now()-t0<GH*1000&&T<900){i++;
   for(const c of nha)K(c,0);nha=[];
   const o=O();if(o!==ol){if(ol)nk.push([ol,Math.round(T-ot)+'s']);ol=o;ot=T}
   if(G.ui.choosing){tap('Digit1',String(pick+1));K('KeyW',0)}
   else if(G.mode==='cine'){K('KeyW',0);K('ShiftLeft',0);if(i%12===0)tap('Space')}
   else if(G.mode==='play'){play+=DT;const P=G.p;let g=null,r=1.2,E=false;
     const us=G.uses.filter(u=>u.r>0&&u.mark!==false&&!u.done).map(u=>({u,q:u.pos()})).sort((a,b)=>D(...a.q)-D(...b.q));
     if(n===7&&/Dụ hắn/.test(o)&&G.uses.some(u=>u.prompt==='Nện trống')){us.length=0;us.push({u:{r:2.4},q:[-337.4,129.4]})}
     if(n===7&&/lên điếm/.test(o)){const l=G.C.lam.p;vong??=T;if(Math.hypot(l.x+338,l.z-132)>9&&T-vong<30&&!qua){us.length=0;us.push({u:{r:3},q:nap})}else qua=1}else{vong=null;qua=0}
     const ms=G.ui.ms.map(m=>typeof m.x==='function'?m.x():[m.x,m.z]);
     if(P.hid){if(/Bấm E/.test(o)&&i%10===0)tap('KeyE');K('KeyW',0)}
     else{if(us[0]){g=us[0].q;r=Math.min(1.5,us[0].u.r*.7)}else if(ms[0]){g=ms.sort((a,b)=>D(...a)-D(...b))[0]}
      if(/^Đi theo ngọn đèn/.test(o)&&!ms.length){const q=G.C.babi.p;g=[q.x,q.z];if(D(...g)<9)g=null}let di=!!g,chay=1,cui=0;const lam=G.C.lam;
      if(/^Bám theo/.test(o)){const d=D(lam.p.x,lam.p.z);g=[lam.p.x,lam.p.z];di=d>21;chay=d>26;cui=/ngoái/.test(CN())||d<14?1:0;if(/ngoái/.test(CN()))di=false}
      else if(kh&&G.hunters.length){let h0=null,hd=99;for(const h of G.hunters){const d=D(h.a.p.x,h.a.p.z);if(d<hd){hd=d;h0=h}}
        if(h0.st==='đuổi'){chay=1;if(!(n===5||/Chạy/.test(o))&&hd<14){const a=Math.atan2(P.x-h0.a.p.x,P.z-h0.a.p.z);/* chạy tiếp tới đích nếu đích xa kẻ đuổi hơn */}}
        else if(hd<h0.sight*1.05){const an=Math.abs(W(h0.a.yaw,Math.atan2(P.x-h0.a.p.x,P.z-h0.a.p.z)));cui=hd<h0.sight*.95?1:0;chay=0;if(an<h0.fovA&&hd<h0.sight*.62)di=false}}
      if(!!P.crouch!==!!cui)tap('KeyC');
      if(g&&D(...g)<r){di=false}
      if(di){rp-=DT;const gk=g.map(v=>v|0).join();if(rp<0||gk!==goal){goal=gk;rp=1.2;path=G.nav.path(P.x,P.z,...g);pi=0;if(!path?.length){path=[g]}}
        while(pi<path.length-1&&D(...path[pi])<.7)pi++;let q=path[pi];if(pi===path.length-1&&D(...q)<.6)q=g;let y=Math.atan2(-(q[0]-P.x),-(q[1]-P.z));if(kT>0){kT-=DT;y+=ket%2?1.2:-1.2}const d=W(P.yaw,y);P.yaw+=Math.max(-5*DT,Math.min(5*DT,d));K('KeyW',Math.abs(d)<1);K('ShiftLeft',chay&&Math.abs(d)<.6);
        L+=P.sp*DT;st+=DT;if(st>2.5){if(Math.hypot(P.x-lx,P.z-lz)<.7){ket++;kT=.8;if(tre.length<14)tre.push(['kẹt',o.slice(0,22),+P.x.toFixed(1),+P.z.toFixed(1),'→',+g[0].toFixed(1),+g[1].toFixed(1)])}st=0;lx=P.x;lz=P.z}}
      else{K('KeyW',0);K('ShiftLeft',0);st=0;lx=P.x;lz=P.z;if(g){const y=Math.atan2(-(g[0]-P.x),-(g[1]-P.z));P.yaw+=Math.max(-5*DT,Math.min(5*DT,W(P.yaw,y)))}}
      const near=G.uses.find(u=>u.r>0&&D(...u.pos())<u.r&&(u.mark!==false||/chum|Dụ hắn/.test(o)));
      if(near){if(near.hold)K('KeyE',1);else if(i%8===0)tap('KeyE')}else K('KeyE',0);
      if(G.gust)K('KeyV',kh&&/Gió|gió|che/i.test(CN()+o)?1:kh);else K('KeyV',0);
     }}
   G.frame(DT);T+=DT;await new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0)})}
  nk.push([ol,Math.round(T-ot)+'s']);
  return{xong:done,err,giay:Math.round((performance.now()-t0)/1000),trongGame:Math.round(T)+'s',tuChoi:Math.round(play)+'s',diBo:Math.round(L)+'m',bat,ket,mode:G.mode,vt:[G.p.x|0,G.p.z|0],hs:G.hunters.map(h=>[h.a.key,h.st,h.a.p.x|0,h.a.p.z|0]),uses:G.uses.map(u=>[typeof u.prompt==='string'?u.prompt:'?',u.pos().map(v=>v|0).join(),u.r]),ms:G.ui.ms.length,nk,tre}},[n,kh,pick,GH]);
 console.log('=== NGÀY',n,'khôn',kh,'\n'+Object.entries(r).map(([k,v])=>k+': '+JSON.stringify(v)).join('\n'),'\n'+[...new Set(log)].slice(0,8).join('\n'));await b.close()})();
