// Mẫu nhà, cây, đồ quê (đơn vị mét, mặt trước quay về +z)
import {Geo} from './geo.js';import {rng} from './util.js';
export const W0=9,D0=5;                       // cỡ gốc của nhà mẫu, khi đặt sẽ co giãn theo nhà thật
export function nhaNgoi(tuong){const g=new Geo();
  g.box('gach',0,-.4,.35,9.5,.72,6.3,{col:.85,top:'san'});
  g.box(tuong,0,.3,-.55,9,2.5,3.7,{s:3,bot:.62});
  for(const x of[-4.5,4.5]){g.tri(tuong,[x,2.8,1.3*Math.sign(x)*1],[x,2.8,-2.4*Math.sign(x)+(x<0?0:0)],[x,4.35,-.2],[0,0],[1.3,0],[.65,.6]);g.tri(tuong,[x,2.8,-2.4*Math.sign(x)],[x,2.8,1.3*Math.sign(x)],[x,4.35,-.2],[1.3,0],[0,0],[.65,.6])}
  // cửa bức bàn giữa, cửa sổ hai gian bên
  g.quad('go',[-1.25,.32,1.33],[1.25,.32,1.33],[1.25,2.45,1.33],[-1.25,2.45,1.33],{s:2.4});g.box('go',0,.3,1.32,2.8,.14,.12,{col:.6});g.box('go',0,2.42,1.32,2.8,.14,.12,{col:.6});
  for(const x of[-3,3]){g.quad('go',[x-.62,1.05,1.32],[x+.62,1.05,1.32],[x+.62,2.15,1.32],[x-.62,2.15,1.32],{s:2});g.quad('den',[x-.05,1.12,1.335],[x+.05,1.12,1.335],[x+.05,2.08,1.335],[x-.05,2.08,1.335]);g.box('xm',x,.95,1.36,1.5,.1,.14,{col:.8})}
  g.quad('den',[-.04,.5,1.345],[.04,.5,1.345],[.04,2.4,1.345],[-.04,2.4,1.345]);
  for(const x of[-4.2,-1.5,1.5,4.2]){g.cyl('go',x,.3,3.05,.11,.1,2.3,6);g.box('xm',x,.3,3.05,.34,.14,.34,{col:.7})}
  g.box('go',0,2.5,3.05,9,.16,.14,{col:.7});
  g.gable('ngoi',10,7,2.62,4.62,{oz:.25,thick:.14});g.box('xm',0,4.55,.25,10,.2,.26,{col:.72});for(const x of[-1,1])g.box('xm',x*4.95,4.6,.25,.3,.42,.28,{col:.72});return g}
export function nhaTranh(){const g=new Geo();g.box('dat_',0,-.4,.2,8.6,.6,5.4,{col:.8});
  g.box('dat_',0,.2,-.4,8,2.2,3.6,{s:2,bot:.55,col:.95});
  g.quad('phen',[-.9,.2,1.42],[.9,.2,1.42],[.9,2.05,1.42],[-.9,2.05,1.42],{s:1});for(const x of[-2.7,2.7])g.quad('phen',[x-.5,1,1.42],[x+.5,1,1.42],[x+.5,1.8,1.42],[x-.5,1.8,1.42],{s:1,col:.8});g.quad('den',[-.03,.3,1.44],[.03,.3,1.44],[.03,2,1.44],[-.03,2,1.44]);
  for(const x of[-3.8,-1.2,1.2,3.8])g.cyl('go',x,.1,2.55,.08,.08,2.1,5,{col:1.2});
  g.gable('rom',9.4,6.8,2.0,4.5,{oz:.15,thick:.3,sag:.14});g.cyl('rom',-4.7,4.42,.15,.2,.2,9.4,6,{rz:-1.5708,col:.8});return g}
export function nhaBang(){const g=new Geo();g.box('gach',0,-.4,.3,9.4,.75,6.2,{top:'san'});g.box('voiXanh',0,.35,-.4,9,3.1,4.2,{s:3,bot:.6});g.box('xm',0,3.4,.1,9.8,.2,5.6,{col:.85});g.box('voiXanh',0,3.6,2.6,9.8,.6,.16,{s:3});g.box('voiXanh',0,4.1,2.6,2.6,.6,.16,{s:3});
  g.quad('go',[-1,.36,1.72],[1,.36,1.72],[1,2.55,1.72],[-1,2.55,1.72]);for(const x of[-3,3]){g.quad('go',[x-.7,1.1,1.72],[x+.7,1.1,1.72],[x+.7,2.3,1.72],[x-.7,2.3,1.72]);g.quad('den',[x-.05,1.2,1.74],[x+.05,1.2,1.74],[x+.05,2.2,1.74],[x-.05,2.2,1.74])}
  for(const x of[-4.4,-1.5,1.5,4.4])g.box('voiTrang',x,.35,2.6,.26,3.05,.26,{s:3});return g}
export function bep(){const g=new Geo();g.box('gach',0,-.4,0,5.4,2.5,3.4,{s:2,bot:.5});g.quad('go',[-.5,0,1.72],[.5,0,1.72],[.5,1.7,1.72],[-.5,1.7,1.72],{col:.5});g.gable('rom',6.4,4.8,1.95,3.5,{thick:.22,sag:.1});return g}
export function cayRom(){const g=new Geo();g.cyl('go',0,0,0,.09,.06,4.1,5);g.cyl('rom',0,0,0,1.35,1.65,1.5,11,{bot:.6});g.cyl('rom',0,1.5,0,1.65,.16,2.0,11,{col:1.08});return g}
export function chum(){const g=new Geo();g.cyl('sanh',0,0,0,.32,.5,.42,10,{cap:false});g.cyl('sanh',0,.42,0,.5,.34,.42,10,{cap:false});g.cyl('sanh',0,.84,0,.34,.4,.08,10,{cap:false,open:true});g.cyl('nuoc_',0,.72,0,.36,.36,.02,10);return g}
export function tuongGach(kind){const g=new Geo(),m=kind?'daong':'gach';g.box(m,0,-.3,0,3.04,1.45,.24,{s:2,bot:.55});g.box('xm',0,1.13,0,3.04,.08,.34,{col:.75});if(!kind)g.box('voiVang',0,.1,0,3.03,.72,.26,{s:3,bot:.6,col:.9});return g}
export function truCong(){const g=new Geo();for(const x of[-1.25,1.25]){g.box('gach',x,-.3,0,.42,2.3,.42,{bot:.55});g.box('xm',x,2,0,.56,.12,.56,{col:.8});g.cyl('xm',x,2.1,0,.18,.02,.34,6,{col:.8})}return g}
export function hangRao(){const g=new Geo(),r=rng(4);for(let i=0;i<5;i++)g.card('bui',-1.2+i*.6,.62,(r()-.5)*.3,1.3,1.35,(r()-.5)*1.1,0,0,[-1.2+i*.6,.2,0],.85+r()*.3);return g}
export function raoTre(){const g=new Geo(),r=rng(6);for(let i=0;i<13;i++)g.cyl('tre',-1.45+i*.242,-.1,0,.028,.024,1.1+r()*.25,4,{col:.8+r()*.4,rz:(r()-.5)*.1});for(const y of[.4,.85])g.cyl('tre',-1.5,y,.04,.025,.025,3,4,{rz:-1.5708});return g}
// --- cây: chiều cao gốc ghi trong H0, khi đặt co giãn theo chiều cao thật
export function cau(){const g=new Geo(),r=rng(8);g.cyl('cau',0,-.2,0,.13,.09,5.3,7,{s:1.4});g.cyl('laXanh',0,5.1,0,.11,.08,.7,6,{col:[.75,1,.5]});for(let i=0;i<10;i++){const a=i*.628+r()*.3,t=.55-r()*.95;const L=1.9;g.push(0,5.72,0,a);g.push(0,0,0,0,1,0,t);g.card('laCau',L/2,0,0,L,1.05,0,1.35,0,[0,-.4,0],.85+r()*.3);g.pop();g.pop()}for(let i=0;i<9;i++)g.cyl('laXanh',Math.sin(i*.7)*.17,4.75-(i%3)*.1,Math.cos(i*.7)*.17,.05,.04,.11,5,{col:[1.4,.8,.25]});return g}
export function chuoi(){const g=new Geo(),r=rng(9);const than=(x,z,h,n)=>{g.cyl('laXanh',x,-.1,z,.14,.09,h,7,{col:[1.05,1.05,.62],bot:[.7,.6,.4]});for(let i=0;i<n;i++){const a=i*2.4+r(),t=.95-i*.17;const L=1.9;g.push(x,h-.15,z,a);g.push(0,0,0,0,1,0,t);g.card('laChuoi',L*.5,0,0,L,.72,0,1.4,0,[0,-.6,0],.9+r()*.3);g.pop();g.pop()}};than(0,0,2.3,8);than(.55,.35,1.5,6);than(-.45,.5,.9,5);return g}
const crown=(g,r,tx,cx,cy,cz,R,Ry,n,sz)=>{for(let i=0;i<n;i++){const a=i*2.399,y=1-2*(i+.5)/n,q=Math.sqrt(1-y*y),k=.72+r()*.32;g.card(tx,cx+Math.cos(a)*q*R*k,cy+y*Ry*k,cz+Math.sin(a)*q*R*k,sz*(.8+r()*.5),sz*(.8+r()*.5),r()*6.28,(r()-.5)*1.7,(r()-.5),[cx,cy-Ry*.35,cz],.68+.38*(y*.5+.5)+r()*.12)}};
export function nhan(){const g=new Geo(),r=rng(10);g.cyl('vo',0,-.2,0,.24,.16,2.1,7);for(let i=0;i<4;i++)g.cyl('vo',0,1.6,0,.1,.05,1.7,5,{rx:Math.sin(i*1.6)*.75,rz:Math.cos(i*1.6)*.75});crown(g,r,'laTan',0,3.5,0,1.75,1.35,30,1.55);return g}
export function xoan(){const g=new Geo(),r=rng(11);g.cyl('vo',0,-.2,0,.17,.1,3.9,6);for(let i=0;i<4;i++)g.cyl('vo',0,3.2,0,.07,.03,1.8,5,{rx:Math.sin(i*1.6)*.9,rz:Math.cos(i*1.6)*.9});for(let i=0;i<4;i++)crown(g,r,'laTan',Math.sin(i*1.57)*1.15,4.9+r()*.6,Math.cos(i*1.57)*1.15,.95,.55,8,1.35);crown(g,r,'laTan',0,5.7,0,.9,.6,7,1.35);return g}
export function tre(){const g=new Geo(),r=rng(12);for(let i=0;i<13;i++){const a=r()*6.28,d=r()*.7,lean=.08+r()*.24,h=5+r()*2.2,b=r()*6.28;let x=Math.cos(a)*d,z=Math.sin(a)*d,y=-.2,t=0;for(let k=0;k<4;k++){const L=h/4,dx=Math.sin(b)*Math.sin(t)*L,dz=Math.cos(b)*Math.sin(t)*L,dy=Math.cos(t)*L;g.cyl('tre',x,y,z,.05-.009*k,.041-.009*k,L*1.02,4,{cap:false,rx:Math.cos(b)*t,rz:-Math.sin(b)*t,col:.8+r()*.4});x+=dx;y+=dy;z+=dz;t+=lean*(.7+k*.55);if(k>0){for(let q=0;q<(k>1?3:1);q++)g.card('laTre',x+(r()-.5)*.8,y-r()*.8,z+(r()-.5)*.8,1.75,1.75,r()*6.28,(r()-.5)*.8,(r()-.5)*.8,[0,2.6,0],.75+r()*.35)}}}return g}
export function bui(){const g=new Geo();for(let i=0;i<3;i++)g.card('bui',0,.5,0,1.5,1.25,i*1.047,0,0,[0,-.2,0],.95);return g}
export function coCao(){const g=new Geo();for(let i=0;i<3;i++)g.card('co',(i-1)*.25,.7,(i%2)*.3,1.5,1.7,i*1.047,0,0,[0,-.5,0],1,.42);return g}
// cây đa đình làng: thân nhiều múi, rễ phụ buông
export function cayDa(){const g=new Geo(),r=rng(21);for(let i=0;i<9;i++){const a=i*.698;g.cyl('vo',Math.cos(a)*.75,-.3,Math.sin(a)*.75,.62,.4,4.4,7,{rx:-Math.sin(a)*.1,rz:Math.cos(a)*.1,s:1.6});g.cyl('vo',Math.cos(a)*1.4,-.3,Math.sin(a)*1.4,.4,.06,1.3,5,{rx:-Math.sin(a)*.5,rz:Math.cos(a)*.5})}
  g.cyl('vo',0,3,0,1.1,.7,1.8,9,{s:1.6});for(let i=0;i<9;i++){const a=i*.698+.3,L=4+r()*2;g.cyl('vo',Math.cos(a)*.6,3.8,Math.sin(a)*.6,.34,.12,L,6,{rx:Math.sin(a)*(1.05+r()*.2),rz:-Math.cos(a)*(1.05+r()*.2)});const ex=Math.cos(a)*(L*.8),ez=Math.sin(a)*(L*.8);crown(g,r,'laTan',ex*1.05,6.9+r()*.9,ez*1.05,2.3,1.3,20,2.0);for(let k=0;k<6;k++){const q=.4+r()*.62,x=ex*q+(r()-.5)*.9,z=ez*q+(r()-.5)*.9,top=5.2+r()*.8,L=k?1.2+r()*2.3:top+.3,t=(r()-.5)*.1,u=(r()-.5)*.1;g.cyl('vo',x,top-L*.5,z,.012+(k?0:.02),.02+(k?0:.015),L*.5,4,{cap:false,col:1.25,rx:t,rz:u});g.cyl('vo',x+L*.03*(r()-.5),top-L,z,k?.006:.045,.014+(k?0:.02),L*.52,4,{cap:false,col:1.25,rx:-t*.6,rz:-u*.6})}}
  crown(g,r,'laTan',0,8.4,0,3.4,1.5,34,2.3);return g}
export const P={nhaVang:()=>nhaNgoi('voiVang'),nhaTrang:()=>nhaNgoi('voiTrang'),nhaXanh:()=>nhaNgoi('voiXanh'),nhaGach:()=>nhaNgoi('gach'),nhaTranh,nhaBang,bep,cayRom,chum,tuongGach:()=>tuongGach(0),tuongDaOng:()=>tuongGach(1),truCong,hangRao,raoTre,cau,chuoi,nhan,xoan,tre,bui,coCao};
export const H0={cau:6.6,chuoi:3.4,nhan:5,xoan:6.6,tre:6,bui:1.2};
