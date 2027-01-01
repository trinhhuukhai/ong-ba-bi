// Chơi bằng ngón tay (điện thoại, máy tính bảng): nửa trái là cần đi, nửa phải vuốt để nhìn, nút tròn bên phải. Nút bấm gửi đúng phím như bàn phím nên luật chơi không đổi
const $=s=>document.querySelector(s),phim=(c,v)=>dispatchEvent(new KeyboardEvent(v?'keydown':'keyup',{code:c,key:c,bubbles:true}));
export const laCham=()=>new URLSearchParams(location.search).has('cham')||matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches;
export function bat(G){G.cham=true;document.body.classList.add('cham');const e=document.createElement('div');e.id='cham';
  e.innerHTML='<div id="can"><i></i></div><button type="button" data-k="KeyE" id="nTay"><span>Làm</span></button><button type="button" data-k="KeyC" id="nCui"><span>Cúi</span></button><button type="button" data-k="KeyL" id="nDen" hidden><span>Đèn</span></button><button type="button" data-k="KeyV" id="nChe" hidden><span>Che đèn</span></button><div id="nTren"><button type="button" data-k="KeyM" id="nBan"><span>Bản đồ</span></button><button type="button" data-k="KeyP" id="nDung"><span>Dừng</span></button></div>';
  document.body.append(e);const x=document.createElement('div');x.id='xoay';x.textContent='Xoay ngang điện thoại để chơi';document.body.append(x);$('#map p').textContent='Chạm để gấp bản đồ';$('#title .foot').textContent='Tiến trình tự lưu trên máy này. Nên đeo tai nghe.';const can=$('#can'),nut=can.firstChild,R=58,ng=new Map();
  const thaCan=()=>{G.joy=null;if(G.keys.ShiftLeft)phim('ShiftLeft',0);can.classList.remove('on','chay')};
  const thaHet=()=>{for(const[i,n]of ng)if(n.k)phim(n.k,0);ng.clear();thaCan();e.querySelectorAll('.an').forEach(b=>b.classList.remove('an'))};
  e.addEventListener('pointerdown',v=>{v.preventDefault();G.snd.resume();const b=v.target.closest('button');try{e.setPointerCapture(v.pointerId)}catch{}
    if(b){ng.set(v.pointerId,{k:b.dataset.k,b});b.classList.add('an');phim(b.dataset.k,1);return}
    if(G.mode==='cine'){G.skip=1;return}
    if(v.clientX<innerWidth*.42&&!G.joy){ng.set(v.pointerId,{can:1,x:v.clientX,y:v.clientY});can.style.transform=`translate(${v.clientX}px,${v.clientY}px)`;nut.style.transform='';can.classList.add('on');G.joy=[0,0]}
    else ng.set(v.pointerId,{x:v.clientX,y:v.clientY})});
  e.addEventListener('pointermove',v=>{const n=ng.get(v.pointerId);if(!n||n.k)return;
    if(n.can){let x=v.clientX-n.x,y=v.clientY-n.y;const d=Math.hypot(x,y),m=Math.min(d,R),s=d?m/d:0;x*=s;y*=s;nut.style.transform=`translate(${x}px,${y}px)`;const q=m<9?0:(m-9)/(R-9);G.joy=d?[x/m*q||0,-y/m*q||0]:[0,0];const chay=d>R*1.12&&-y>R*.5;can.classList.toggle('chay',chay);if(!!G.keys.ShiftLeft!==chay)phim('ShiftLeft',chay)}
    else{G.nhin(( v.clientX-n.x)*2.7,(v.clientY-n.y)*2.3);n.x=v.clientX;n.y=v.clientY}});
  const tha=v=>{const n=ng.get(v.pointerId);if(!n)return;ng.delete(v.pointerId);if(n.k){n.b.classList.remove('an');phim(n.k,0)}else if(n.can)thaCan()};
  e.addEventListener('pointerup',tha);e.addEventListener('pointercancel',tha);
  for(const t of['touchstart','touchmove'])e.addEventListener(t,v=>v.preventDefault(),{passive:false});for(const t of['gesturestart','dblclick'])document.addEventListener(t,v=>v.preventDefault(),{passive:false});
  $('#map').addEventListener('pointerdown',()=>phim('KeyM',1));$('#map').addEventListener('pointerup',()=>phim('KeyM',0));
  // hiện nút nào tuỳ lúc
  let cu='';setInterval(()=>{const choi=G.mode==='play'&&!G.paused&&!G.ui.choosing&&$('#map').hidden,phimAnh=G.mode==='cine'&&!G.paused&&!G.ui.choosing,t=choi?'choi':phimAnh?'phim':'';if(t!==cu){cu=t;e.className=t;if(!choi)thaHet()}
    if(!choi)return;$('#nTay').classList.toggle('co',$('#prompt').classList.contains('on'));$('#nCui').classList.toggle('dang',!!G.p.crouch);$('#nDen').hidden=!G.keyL;$('#nChe').hidden=!G.gust;$('#nBan').hidden=!!G.noMap},90);
  // ra khỏi trang thì dừng; trở lại thì mở tiếng
  document.addEventListener('visibilitychange',()=>{if(document.hidden){thaHet();if(G.mode==='play'&&!G.paused)G.pause(true)}else G.snd.resume()});document.addEventListener('pointerup',()=>G.snd.resume());
  return G}
// gọi trong cú chạm đầu tiên: toàn màn hình, xoay ngang (Android), cho tiếng phát cả khi máy gạt im lặng (iPhone)
export function vaoChoi(){try{navigator.audioSession.type='playback'}catch{}try{const p=document.documentElement.requestFullscreen?.({navigationUI:'hide'});p?.then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}catch{}}
const DOI=[[/^W A S D để đi, chuột để nhìn$/,'Ngón trái đẩy để đi, ngón phải vuốt để nhìn'],[/Giữ Shift để chạy\. Phím M mở bản đồ giấy\./,'Đẩy cần hết cỡ để chạy. Nút Bản đồ ở phía trên.'],[/^Gió giật thì giữ chuột phải để che đèn$/,'Gió giật thì giữ nút Che đèn'],[/Không có chuột phải thì giữ phím V\./,'Thả tay ra khi lặng gió.'],[/Bấm E để ra khỏi chum/,'Chạm nút Làm để ra khỏi chum'],[/Phím L tắt, bật đèn\./,'Nút Đèn để tắt, bật.']];
export const chu=t=>{if(t&&document.body.classList.contains('cham'))for(const[a,b]of DOI)t=t.replace(a,b);return t};
