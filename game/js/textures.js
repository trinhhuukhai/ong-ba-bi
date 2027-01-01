// Vẽ toàn bộ chất liệu bằng canvas: không dùng ảnh ngoài
import * as THREE from '../vendor/three.module.js';
import {rng,fbm,clamp,tep} from './util.js';
const S=256;
// ảnh vẽ ngoài (assets/manifest.json). Thiếu tệp nào thì dùng bản canvas của tệp đó
export const ASSETS={tex:{},face:{},toc:{},da:{},ao:{},quan:{},vai:{},do:{},canh:{},art:{},troi:{},mieng:{}};
const LAP=new Set(['toc/den','toc/chay','toc/bac','da/tre','da/gia','do/muCoi','do/muVai','do/khanDo','do/khanNhung','do/manTuyn']);
const imgTex=(im,repeat)=>{const t=new THREE.Texture(im);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t};
export async function loadAssets(){let m;try{m=await(await fetch(tep('assets/manifest.json'))).json()}catch{return}
  await Promise.all(Object.keys(ASSETS).filter(d=>Array.isArray(m[d])).flatMap(d=>m[d].map(async f=>{try{const im=new Image();im.crossOrigin='anonymous';im.src=tep(`assets/${d}/${f}`);await im.decode();const k=f.replace(/\.\w+$/,'');ASSETS[d][k]=d==='tex'||d==='art'||d==='canh'?im:imgTex(im,LAP.has(d+'/'+k)||d==='quan'||k.endsWith('_tay'))}catch{console.info('bỏ qua ảnh',d,f)}})));Object.assign(ASSETS.mieng,m.mieng);for(const k in ASSETS.troi){const t=ASSETS.troi[k];t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter}}
function make(draw,{size=S,alpha=false,repeat=true,seed=1}={}){
  const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d',{willReadFrequently:true});draw(g,size,rng(seed));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
const rgb=(r,g,b,a=1)=>`rgba(${r|0},${g|0},${b|0},${a})`;
// phủ nhiễu loang lổ theo điểm ảnh, lặp được ở mép
function grime(g,n,amt,sc=5,tint=[1,1,1]){const d=g.getImageData(0,0,n,n),p=d.data;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n,v=y/n;let f=0;f+=fbm(u*sc,v*sc)*(1-u)*(1-v)+fbm((u-1)*sc+sc*7,v*sc)*0;const w=(fbm(u*sc+3,v*sc+9)*(1-u)+fbm((u-1)*sc+3,v*sc+9)*u)*(1-v)+(fbm(u*sc+3,(v-1)*sc+9)*(1-u)+fbm((u-1)*sc+3,(v-1)*sc+9)*u)*v;const k=1+(w-.5)*2*amt+(Math.random()-.5)*amt*.45,i=(y*n+x)*4;p[i]*=k*tint[0];p[i+1]*=k*tint[1];p[i+2]*=k*tint[2]}g.putImageData(d,0,0)}
export function buildTextures(){
  const T={};
  // ngói ta: vảy cá, nâu đỏ sậm, rêu
  T.ngoi=make((g,n,r)=>{g.fillStyle='#54382c';g.fillRect(0,0,n,n);const h=n/8,w=n/8;for(let j=8;j>=0;j--)for(let i=-1;i<9;i++){const x=i*w+(j%2?w/2:0),y=j*h,k=.72+r()*.5,m=r()<.16;g.fillStyle=m?rgb(104*k,100*k,76*k):rgb(150*k,98*k,74*k);g.beginPath();g.moveTo(x+1,y-h*.6);g.lineTo(x+w-1,y-h*.6);g.lineTo(x+w-1,y+h*.55);g.quadraticCurveTo(x+w/2,y+h*1.12,x+1,y+h*.55);g.fill();g.strokeStyle='rgba(30,12,8,.55)';g.lineWidth=1.6;g.stroke();g.fillStyle='rgba(255,220,180,.10)';g.fillRect(x+3,y-h*.1,w-6,3)}grime(g,n,.3,4)},{seed:3});
  // tường vôi: vàng, trắng, hồng cũ, chân tường ố
  const voi=(base,seed)=>make((g,n,r)=>{g.fillStyle=base;g.fillRect(0,0,n,n);for(let i=0;i<26;i++){g.fillStyle=`rgba(${r()<.5?'255,246,220':'92,74,48'},${.03+r()*.08})`;g.beginPath();g.ellipse(r()*n,r()*n,10+r()*46,8+r()*26,r()*3,0,7);g.fill()}for(let i=0;i<16;i++){const x=r()*n;const q=g.createLinearGradient(0,0,0,n);q.addColorStop(0,'rgba(70,62,46,.16)');q.addColorStop(1,'rgba(70,62,46,0)');g.fillStyle=q;g.fillRect(x,0,2+r()*8,60+r()*150)}g.strokeStyle='rgba(60,45,30,.35)';for(let i=0;i<4;i++){g.lineWidth=.8;g.beginPath();let x=r()*n,y=r()*n;g.moveTo(x,y);for(let k=0;k<7;k++)g.lineTo(x+=(r()-.5)*26,y+=r()*20);g.stroke()}grime(g,n,.1,4)},{seed});
  T.voiVang=voi('#d9b766',5);T.voiTrang=voi('#ddd6c2',6);T.voiXanh=voi('#9db7a4',7);
  // gạch đỏ xây trần, mạch vữa
  T.gach=make((g,n,r)=>{g.fillStyle='#8d7c67';g.fillRect(0,0,n,n);const h=n/12,w=n/5;for(let j=0;j<12;j++)for(let i=-1;i<6;i++){const k=.7+r()*.5;g.fillStyle=r()<.1?rgb(104*k,84*k,72*k):rgb(160*k,104*k,78*k);g.fillRect(i*w+(j%2?w/2:0)+1.5,j*h+1.5,w-3,h-3)}grime(g,n,.22,5)},{seed:8});
  // đá ong
  T.daong=make((g,n,r)=>{g.fillStyle='#6d4a2c';g.fillRect(0,0,n,n);const h=n/5,w=n/3;for(let j=0;j<5;j++)for(let i=-1;i<4;i++){const k=.8+r()*.35;g.fillStyle=rgb(176*k,112*k,58*k);g.fillRect(i*w+(j%2?w/2:0)+2,j*h+2,w-4,h-4)}for(let i=0;i<620;i++){g.fillStyle=rgb(70,38,18,.25+r()*.5);g.beginPath();g.arc(r()*n,r()*n,.8+r()*3,0,7);g.fill()}grime(g,n,.2,5)},{seed:9});
  // gỗ lim cửa bức bàn, có đố
  T.go=make((g,n,r)=>{for(let i=0;i<8;i++){const k=.75+r()*.4;g.fillStyle=rgb(92*k,58*k,36*k);g.fillRect(i*n/8,0,n/8,n);g.fillStyle='rgba(18,8,4,.6)';g.fillRect(i*n/8,0,2,n)}for(let i=0;i<170;i++){g.strokeStyle=`rgba(${r()<.5?'24,12,6':'190,140,90'},.13)`;g.beginPath();const x=r()*n;g.moveTo(x,0);g.bezierCurveTo(x+4,n*.3,x-5,n*.6,x+2,n);g.stroke()}grime(g,n,.16,4)},{seed:10});
  // rơm rạ
  T.rom=make((g,n,r)=>{g.fillStyle='#8a6d3a';g.fillRect(0,0,n,n);for(let i=0;i<2600;i++){const k=.6+r()*.75,x=r()*n,y=r()*n;g.strokeStyle=rgb(190*k,154*k,88*k,.8);g.lineWidth=.8+r()*1.2;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*9,y+14+r()*26);g.stroke()}g.fillStyle='rgba(50,32,12,.28)';for(let j=0;j<4;j++)g.fillRect(0,j*n/4,n,5);grime(g,n,.22,5)},{seed:11});
  // phên tre, bị cói: đan lóng mốt
  const dan=(a,b,m,seed)=>make((g,n,r)=>{g.fillStyle='#2e2114';g.fillRect(0,0,n,n);const w=n/m;for(let j=0;j<m;j++)for(let i=0;i<m;i++){const v=(i+j)%2,k=.78+r()*.4;g.fillStyle=v?rgb(a[0]*k,a[1]*k,a[2]*k):rgb(b[0]*k,b[1]*k,b[2]*k);v?g.fillRect(i*w-1,j*w+1,w+2,w-2):g.fillRect(i*w+1,j*w-1,w-2,w+2)}grime(g,n,.2,4)},{seed});
  T.phen=dan([178,146,92],[150,118,70],16,12);T.coi=dan([170,132,78],[132,96,54],12,13);
  // sân gạch Bát
  T.san=make((g,n,r)=>{g.fillStyle='#6a4a38';g.fillRect(0,0,n,n);const w=n/4;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const k=.82+r()*.3;g.fillStyle=rgb(164*k,116*k,90*k);g.fillRect(i*w+2,j*w+2,w-4,w-4)}g.fillStyle='rgba(66,82,40,.28)';for(let i=0;i<50;i++)g.fillRect((r()*4|0)*w-3,r()*n,6,10+r()*20);grime(g,n,.24,4)},{seed:14});
  T.xm=voi('#8f8c82',15);
  // thân cây, thân cau
  T.vo=make((g,n,r)=>{g.fillStyle='#5c4a38';g.fillRect(0,0,n,n);for(let i=0;i<240;i++){g.strokeStyle=`rgba(${r()<.5?'28,20,14':'150,130,104'},.35)`;g.lineWidth=1+r()*3;const x=r()*n,y=r()*n;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*12,y+20+r()*50);g.stroke()}grime(g,n,.25,5)},{seed:16});
  T.cau=make((g,n,r)=>{g.fillStyle='#8b8270';g.fillRect(0,0,n,n);for(let j=0;j<12;j++){g.fillStyle='rgba(60,52,40,.6)';g.fillRect(0,j*n/12,n,3);g.fillStyle='rgba(210,204,186,.4)';g.fillRect(0,j*n/12+4,n,3)}grime(g,n,.2,4)},{seed:17});
  // lá (nền trong suốt)
  const leaf=(g,x,y,l,w,a,c)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.4,-w,l,0);g.quadraticCurveTo(l*.4,w,0,0);g.fill();g.strokeStyle='rgba(20,30,8,.28)';g.lineWidth=.8;g.beginPath();g.moveTo(0,0);g.lineTo(l,0);g.stroke();g.restore()};
  const pal=(r,cs)=>{const c=cs[r()*cs.length|0],k=.75+r()*.5;return rgb(clamp(c[0]*k,0,255),clamp(c[1]*k,0,255),clamp(c[2]*k,0,255))};
  const cut={alpha:true,repeat:false};
  T.laTan=make((g,n,r)=>{for(let i=0;i<230;i++){const a=r()*6.28,d=Math.sqrt(r())*n*.43;leaf(g,n/2+Math.cos(a)*d,n/2+Math.sin(a)*d,20+r()*16,6+r()*4,r()*6.28,pal(r,[[74,104,40],[96,124,48],[56,86,36],[122,138,58]]))}},{...cut,seed:20});
  T.laTre=make((g,n,r)=>{for(let k=0;k<11;k++){const x=n/2+(r()-.5)*30,a=-1.57+(r()-.5)*2.8,L=n*.3+r()*n*.2;g.strokeStyle='#7d8646';g.lineWidth=2;g.beginPath();g.moveTo(x,n*.72);g.lineTo(x+Math.cos(a)*L,n*.72+Math.sin(a)*L);g.stroke();for(let i=0;i<22;i++){const t=.15+r()*.85;leaf(g,x+Math.cos(a)*L*t,n*.72+Math.sin(a)*L*t,26+r()*24,3+r()*2.4,a+(r()-.5)*2+(r()<.3?1.4:0),pal(r,[[118,136,56],[96,120,48],[146,152,70],[78,102,42]]))}}},{...cut,seed:21});
  T.laCau=make((g,n,r)=>{g.strokeStyle='#6a7a34';g.lineWidth=5;g.beginPath();g.moveTo(4,n*.5);g.lineTo(n-8,n*.5);g.stroke();for(let i=0;i<30;i++){const x=14+i*(n-30)/30,l=(1-Math.pow(Math.abs(i/30-.42)*1.5,2))*n*.5;for(const s of[-1,1])leaf(g,x,n*.5,l*(.86+r()*.2),4.4,s*(1.02-.4*i/30+(r()-.5)*.12),pal(r,[[70,104,42],[92,122,48],[58,90,38]]))}},{...cut,seed:22});
  T.laChuoi=make((g,n,r)=>{g.fillStyle='#7c9a3e';g.beginPath();g.moveTo(2,n*.5);g.bezierCurveTo(n*.2,n*.14,n*.75,n*.16,n-3,n*.5);g.bezierCurveTo(n*.75,n*.84,n*.2,n*.86,2,n*.5);g.fill();for(let i=0;i<60;i++){const x=8+i*(n-16)/60;g.strokeStyle=`rgba(${r()<.5?'48,74,22':'160,184,86'},.4)`;g.lineWidth=1.3;for(const s of[-1,1]){g.beginPath();g.moveTo(x,n*.5);g.lineTo(x+16,n*.5+s*n*.36);g.stroke()}}g.globalCompositeOperation='destination-out';for(let i=0;i<13;i++){const x=20+r()*(n-50),s=r()<.5?-1:1;g.beginPath();g.moveTo(x,n*.5+s*12);g.lineTo(x+14,n*.5+s*n*.5);g.lineTo(x+24,n*.5+s*n*.5);g.fill()}g.globalCompositeOperation='source-over';g.fillStyle='#c5c878';g.fillRect(2,n*.5-2.5,n-10,5)},{...cut,seed:23});
  T.bui=make((g,n,r)=>{for(let i=0;i<260;i++){const x=r()*n,h=Math.sqrt(1-Math.pow((x/n-.5)*1.9,2)||0)*n*.8;leaf(g,x,n-r()*h,16+r()*13,5+r()*4,r()*6.28,pal(r,[[70,98,40],[92,118,46],[54,80,34]]))}for(let i=0;i<9;i++){const x=n*.15+r()*n*.7,y=n*.35+r()*n*.45;g.fillStyle='#c8322a';for(let k=0;k<5;k++){g.beginPath();g.ellipse(x+Math.cos(k*1.256)*6,y+Math.sin(k*1.256)*6,6,4,k*1.256,0,7);g.fill()}g.fillStyle='#f0c848';g.fillRect(x-1.5,y-1.5,4,4)}},{...cut,seed:24});
  T.co=make((g,n,r)=>{for(let i=0;i<120;i++){const x=n*.1+r()*n*.8,h=n*(.4+r()*.55);g.fillStyle=pal(r,[[112,124,52],[92,110,44],[150,146,74]]);g.beginPath();g.moveTo(x-3,n);g.quadraticCurveTo(x,n-h*.6,x+(r()-.5)*70,n-h);g.quadraticCurveTo(x+3,n-h*.5,x+3,n);g.fill()}},{...cut,seed:25});
  T.toi=make((g,n,r)=>{for(let j=0;j<5;j++)for(let i=0;i<60;i++){const x=r()*n,y=j*n/6;const k=.55+r()*.6;g.strokeStyle=rgb(128*k,100*k,60*k);g.lineWidth=2.5+r()*4;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+(r()-.5)*14,y+n*.16,x+(r()-.5)*26,y+n*(.24+r()*.1));g.stroke()}},{...cut,seed:26,repeat:true});
  // nền đất cho shader mặt đất
  T.dat=make((g,n,r)=>{g.fillStyle='#a5845c';g.fillRect(0,0,n,n);for(let i=0;i<700;i++){const k=.7+r()*.6;g.fillStyle=rgb(165*k,130*k,90*k,.5);g.beginPath();g.arc(r()*n,r()*n,.8+r()*2.4,0,7);g.fill()}for(let i=0;i<60;i++){g.strokeStyle='rgba(206,178,116,.45)';g.lineWidth=1;const x=r()*n,y=r()*n,a=r()*6.3;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*12,y+Math.sin(a)*12);g.stroke()}grime(g,n,.2,5)},{seed:30});
  T.coNen=make((g,n,r)=>{g.fillStyle='#7c7a42';g.fillRect(0,0,n,n);for(let i=0;i<3200;i++){g.strokeStyle=pal(r,[[112,120,54],[142,134,70],[86,98,44],[158,138,84]]);g.lineWidth=1;const x=r()*n,y=r()*n;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*6,y-4-r()*7);g.stroke()}grime(g,n,.16,5)},{seed:31});
  T.bun=make((g,n,r)=>{g.fillStyle='#6b5138';g.fillRect(0,0,n,n);for(let i=0;i<300;i++){const k=.6+r()*.7;g.fillStyle=rgb(107*k,81*k,56*k,.5);g.beginPath();g.ellipse(r()*n,r()*n,2+r()*9,2+r()*5,r()*3,0,7);g.fill()}grime(g,n,.26,5)},{seed:32});
  for(const k in ASSETS.tex)T[k]=imgTex(ASSETS.tex[k],true);
  if(ASSETS.tex.daong){const im=ASSETS.tex.daong,w=im.width,c=document.createElement('canvas');c.width=w;c.height=w*2;const g=c.getContext('2d');g.drawImage(im,0,w);g.drawImage(im,w/6,0);g.drawImage(im,w/6-w,0);const t=T.daong=imgTex(c,true);t.repeat.set(1,.5)}   // 5 hàng lẻ: lượt lặp sau dịch nửa viên cho so le
  return T;
}
// biển chữ, mặt người... vẽ theo yêu cầu
export function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
