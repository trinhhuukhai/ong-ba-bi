// Khởi động, màn chính, lưu tiến trình, nối các ngày với nhau
import {Game,Cancel} from './game.js';import {UI} from './ui.js';import {wait} from './util.js';import {LINES} from './lines.js';import {scene,stand,hide,denNha,BH} from './kit.js';
import {laCham,bat,vaoChoi} from './cham.js';import {ngay1,ngay2,ngay3,ngay4} from './ngay1_4.js';import {ngay5,ngay6,ngay7,moDau,viThanh,hen,ketA} from './ngay5_7.js';
const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search);
export const NGAY=[
  {n:9,thu:'Thứ Tư',al:'mùng Chín',ten:'Về quê',q:'Đi đâu mà vội mà vàng, mà vấp phải đá mà quàng phải dây.',run:ngay1},
  {n:10,thu:'Thứ Năm',al:'mùng Mười',ten:'Năm đứa trốn',q:'Nu na nu nống, cái cống nằm trong.',run:ngay2},
  {n:11,mat:2,thu:'Thứ Sáu',al:'ngày Mười một',ten:'Chiếu bóng bãi',q:'Mười hai bến nước, biết bến nào trong.',run:ngay3},
  {n:12,mat:4,thu:'Thứ Bảy',al:'ngày Mười hai',ten:'Chạy thóc',q:'Tháng Bảy kiến bò, chỉ lo lại lụt.',run:ngay4},
  {n:13,mat:6,thu:'Chủ Nhật',al:'ngày Mười ba',ten:'Hàng giấy đỏ',q:'Một miếng khi đói bằng một gói khi no.',run:ngay5},
  {n:14,mat:6,thu:'Thứ Hai',al:'ngày Mười bốn',ten:'Chín cái quai',q:'Lời hứa như đinh đóng cột.',run:ngay6},
  {n:15,mat:10,thu:'Thứ Ba',al:'ngày Rằm',ten:'Rằm tháng Bảy',q:'Trăng rằm soi tỏ đường về.',run:ngay7}];
const KEY='babi.v2',D={mo:1,bat:[],bi:[],ket:{},o:{master:.9,voice:1,music:.7,sfx:1,sens:1,q:laCham()?0:1,het:false}};
let S=structuredClone(D);try{const s=JSON.parse(localStorage.getItem(KEY));if(s)S={...S,...s,o:{...D.o,...s.o},ket:{...s.ket}}}catch{}
const luu=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const ui=new UI(),G=window.G=new Game($('#cv'),ui,{q:+(Q.get('q')??S.o.q)}),nut=(t,f,cls='')=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.className=cls;b.onclick=()=>{G.snd.ctx&&G.snd.play('nhat',{vol:.3,rev:0});f()};return b};
if(laCham())bat(G);G.auto=Q.has('auto');G.marbles=new Set(S.bi);G.sens=S.o.sens;G.save=()=>{S.bi=[...G.marbles];luu()};let luot=0,dang=0,vuaB=0,henSau=0,chao=0;const xong=()=>S.ket.A||S.ket.C||S.ket.D;
const sheet=(id,v)=>{$(id).hidden=!v};
const quen=()=>{for(const i of['#title','#days','#opt','#pause','#cal','#cred'])sheet(i,false);$('#cred').innerHTML='';document.getElementById('sat')?.remove()};
// ---------- màn chính
export function menu(){luot++;dang=0;G.paused=false;G.start();quen();document.exitPointerLock?.();G.noMarble=true;for(const m of G.mbs)m.removeFromParent();G.mode='menu';ui.bars(false);$('#hud').hidden=true;G.snd.resume();
  // màn chính đổi theo giờ thật ngoài đời và theo đoạn kết đã xem
  const gio=new Date().getHours(),dem=gio>=19||gio<5,cho=S.ket.B&&!xong()&&!vuaB&&!henSau,yen=xong(),nav=$('#title nav'),mat=$('#tEyes');G.farMul=1.6;hide(G,...Object.keys(G.C).filter(k=>!/^ga/.test(k)));
  if(cho||yen){G.mood.phase=1;scene(G,'dem',{de:.18,ech:.08,gio:.08},cho?null:'ru');G.w.setWater(-.55);denNha(G);G.shot({from:BH(1.5,1.42,10.3),to:BH(1.1,1.4,9.5),at:BH(-4,2.15,0),fov:50,dur:40,hand:.5})}
  else{scene(G,dem?'dem':'hoanghon',{de:.12,gio:.14,ech:.05},'ru');const b=stand(G,'babi',[-331.4,111],[-334,150]);b.glow=1;b.nEyes=12;b.yaw=b.g.rotation.y=1.15;G.shot({from:[-313.2,2.1,101.4],to:[-314.4,2.0,102.4],at:vec(-327,4.1,115.6),fov:40,dur:40,hand:.6})}
  G.post.u.fade.value=1;G.fade(0,2).catch(()=>{});mat.className=yen?'ngu':'';mat.innerHTML='<span><i></i><i></i></span>'.repeat(cho?5:6);[...mat.children].forEach((e,i)=>e.querySelectorAll('i').forEach(x=>x.style.animationDelay=-(i*1.37%5)+'s'));
  const l=luot;if(cho){const go=()=>{if(l!==luot)return;G.snd.play('gay',{vol:.5,rev:.7});setTimeout(go,2600)};setTimeout(go,2500);nav.replaceChildren(nut('Có tiếng gậy ngoài ngõ. Ra mở cổng',giuHua),nut('Để lần sau',()=>{henSau=1;menu()}))}
  else{const moi=S.mo>1;nav.replaceChildren(...[moi&&S.mo<=7&&nut(`Chơi tiếp: ngày ${S.mo}`,()=>choi(S.mo)),nut(moi?'Chơi lại từ đầu':'Bắt đầu',()=>choi(0)),nut('Chọn ngày',()=>{sheet('#days',true);chonNgay()}),nut('Cài đặt',()=>caiDat(()=>{})),nut('Những người góp phần',()=>gioiThieu(true))].filter(Boolean));
    if(!chao){chao=1;const k=gio>=23||gio<4?'m1':S.lan&&Date.now()-S.lan>432e5?'m2':0;if(k)setTimeout(()=>l===luot&&loiChao(k,l),2600)}}
  S.lan=Date.now();luu();sheet('#title',true);nav.firstChild.focus({preventScroll:true})}
async function loiChao(id,l){const e=$('#mSub');await G.snd.load('m');if(l!==luot)return;const h=await G.snd.say(id,{vol:.9});e.textContent=LINES[id][1];e.classList.add('on');setTimeout(()=>e.classList.remove('on'),(h.dur+1.2)*1000)}
async function giuHua(){const l=++luot;quen();G.paused=false;$('#hud').hidden=false;G.lock();try{G.count.caught=S.bat[8]||0;G.start();G.post.u.fade.value=1;await hen(G);await ketA(G);if(l!==luot)return;S.ket.D=1;luu();await sauKet('Ông về rồi',l);return'D'}catch(e){if(e instanceof Cancel||l!==luot)return;console.error(e.stack||e);window.LOI=String(e.stack||e);menu()}}
async function sauKet(t,l){ui.cap(t);G.snd.play('trong',{vol:.7});await G.wait(3);ui.cap();await G.wait(.8);await viThanh(G);if(l!==luot)return;G.snd.setMusic('ket');await gioiThieu();if(l===luot)menu()}
const vec=(x,y,z)=>{const v=G.cam.position.clone();return v.set(x,y,z)};
function chonNgay(){const e=$('#days');e.innerHTML='<h2>Tháng Bảy, năm Kỷ Tỵ</h2><div class="grid"></div><p></p><div class="row"></div>';NGAY.forEach((d,i)=>{const b=nut('',()=>choi(i+1));b.innerHTML=`<em>${d.n}</em><span></span>`;b.lastChild.textContent=d.ten;b.disabled=!(i+1<=S.mo||S.o.het);e.querySelector('.grid').append(b)});const k=Object.keys(S.ket).length;e.querySelector('p').textContent=`Bi ve đã nhặt: ${S.bi.length}/12. Đoạn kết đã xem: ${k}/4.`;e.querySelector('.row').append(nut('Quay lại',()=>sheet('#days',false)))}
function caiDat(xong){const e=$('#opt'),o=S.o;e.innerHTML='<h2>Cài đặt</h2><div class="set"></div><p></p><div class="row"></div>';const s=e.querySelector('.set');const dong=(t,el,id)=>{const l=document.createElement('label');l.textContent=t;l.htmlFor=el.id=id;s.append(l,el)};
  for(const[k,t]of[['master','Âm lượng chung'],['voice','Giọng nói'],['music','Nhạc'],['sfx','Tiếng động']]){const i=document.createElement('input');i.type='range';i.min=0;i.max=1;i.step=.05;i.value=o[k];i.oninput=()=>{o[k]=+i.value;G.snd.setVol(k,o[k]);luu()};dong(t,i,'v_'+k)}
  const i=document.createElement('input');i.type='range';i.min=.3;i.max=2.5;i.step=.1;i.value=o.sens;i.oninput=()=>{G.sens=o.sens=+i.value;luu()};dong(G.cham?'Độ nhạy khi vuốt':'Độ nhạy chuột',i,'v_sens');
  const q=document.createElement('select');q.innerHTML='<option value="0">Nhẹ, cho máy yếu</option><option value="1">Vừa</option><option value="2">Đẹp nhất</option>';q.value=o.q;q.onchange=()=>{o.q=+q.value;luu();e.querySelector('p').textContent='Đổi hình ảnh có tác dụng ở lần mở game sau.'};dong('Hình ảnh',q,'v_q');
  const c=document.createElement('input');c.type='checkbox';c.checked=o.het;c.onchange=()=>{o.het=c.checked;luu()};c.style.justifySelf='start';dong('Mở khoá mọi ngày',c,'v_het');
  e.querySelector('.row').append(nut('Xong',()=>{sheet('#opt',false);xong()}));sheet('#opt',true)}
const CRED=`<h2>Ba Bị</h2><h3>Kịch bản, dựng cảnh, lập trình, âm thanh</h3><p>Claude, theo ý tưởng của người đặt hàng trò chơi này</p><h3>Vẽ mặt người, vải vóc, vật dụng, bầu trời, cây lá, tranh bìa; nặn khối chó và gà</h3><p>Codex, bằng công cụ tạo ảnh</p><h3>Bản đồ</h3><p>Mặt bằng đường, nhà, sông dựng từ Overture Maps, gồm dữ liệu © những người đóng góp OpenStreetMap (ODbL), Google Open Buildings (CC BY 4.0) và Microsoft</p><p>Cây cối theo bản đồ tán cây 1 m của Meta và WRI (CC BY 4.0) và ESA WorldCover 2021 (CC BY 4.0)</p><h3>Dáng người</h3><p>Lưới người gốc MakeHuman và MPFB (CC0), nặn lại bằng Blender</p><h3>Giọng đọc</h3><p>Tổng hợp bằng Piper, giọng vi_VN-vais1000 (CC BY 4.0)</p><h3>Chữ</h3><p>Old Standard TT, Patrick Hand, Be Vietnam Pro (SIL OFL)</p><h3>Thư viện</h3><p>three.js (MIT)</p><h3>Xin lưu ý</h3><p>Làng Lý Ngư và mọi nhân vật là hư cấu. Hình dáng làng mượn của một ngôi làng có thật ở Nam Định.</p><h3>Tặng</h3><p>Những người đã từng hứa sẽ quay lại đón.</p>`;
async function gioiThieu(tuMenu){const c=$('#cred'),l=luot;c.innerHTML=`<div class="r">${CRED}</div>`;c.hidden=false;let het=false;const r=c.firstChild;const xong=new Promise(k=>{r.addEventListener('animationend',k);const f=()=>{removeEventListener('keydown',f);c.onclick=null;k()};setTimeout(()=>{addEventListener('keydown',f);c.onclick=f},700)});await(G.auto?wait(.05):xong);het=true;if(l===luot){c.hidden=true;c.innerHTML=''}}
// ---------- chơi
export async function choi(n){const l=++luot;quen();G.paused=false;$('#hud').hidden=false;G.lock();try{
    if(n===0){S.mo=Math.max(S.mo,1);S.bat=[];S.bi=[];G.marbles=new Set();luu();G.start();await moDau(G);n=1}
    for(;n<=7;n++){if(l!==luot)return;dang=n;const d=NGAY[n-1];G.w.datLich?.(d);G.count.caught=S.bat[n]||0;G.start();G.post.u.fade.value=1;ui.bars(true);await G.snd.load('d'+n);await ui.calendar(NGAY[n-2],d,d.ten,G.snd,G.auto);if(l!==luot)return;
      const k=await d.run(G);if(l!==luot)return;S.bat[n+1]=G.count.caught;S.mo=Math.max(S.mo,n+1);S.bi=[...G.marbles];if(k)S.ket[k]=1;if(n===7)S.mo=7;luu();
      if(k){if(k==='B')vuaB=1;await sauKet({A:'Mười hai con mắt',B:'Mười con mắt',C:'Mười hai viên bi'}[k],l);return k}}
  }catch(e){if(e instanceof Cancel||l!==luot)return;console.error(e.stack||e);window.LOI=String(e.stack||e);menu();ui.toast('Có trục trặc nhỏ','Đã quay về màn chính. Bấm "Chơi tiếp" để vào lại ngày này.',7)}}
ui.onPause=a=>{if(a==='go')G.pause(false);else if(a==='re'){G.snd.resume();choi(dang||1)}else if(a==='opt')caiDat(()=>{});else menu()};
G.keyDown=e=>{if(e.code==='KeyL'&&G.keyL&&G.mode==='play'){G.setLamp(!G.lampOn);G.snd.play('nhat',{vol:.3})}};
window.BB={giuHua,hen,ketA,choi,menu,S,moDau,viThanh,gioiThieu,NGAY};
// ---------- nạp
const lt=$('#lt'),bar=$('.bar i');let k=0;
document.fonts.load('700 40px "Old Standard TT"','ẨM HÀ').then(()=>document.fonts.load('20px "Patrick Hand"')).finally(()=>G.load(t=>{lt.textContent=t;bar.style.width=(++k/10*100)+'%'})).then(()=>{G.mood.onFlash=()=>{G.snd.play('sam',{vol:.35+Math.random()*.45,delay:.3+Math.random()*1.6,rate:.8+Math.random()*.35})};lt.textContent='Làng đã dựng xong';const b=$('#enter');b.hidden=false;b.focus();window.READY=1;if(Q.has('test')){$('#load').hidden=true;return}
  b.onclick=async()=>{if(G.cham)vaoChoi();b.hidden=true;lt.textContent='Lên dây đàn bầu';bar.style.width='0%';try{await G.snd.init(v=>{bar.style.width=v*100+'%'});for(const q of['master','voice','music','sfx'])G.snd.setVol(q,S.o[q])}catch(e){console.warn('Không có tiếng',e)}menu();const L=$('#load');L.style.opacity=0;setTimeout(()=>L.hidden=true,900)}}).catch(e=>{console.error(e.stack||e);window.ERR=String(e.stack||e);lt.textContent=/webgl/i.test(e?.message||e)?'Không dựng được làng. Máy hoặc trình duyệt này chưa bật WebGL 2.':'Không dựng được làng. Hãy tải lại trang. Lỗi: '+String(e?.message||e).slice(0,140)});
