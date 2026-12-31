// Mẫu nhà, cây, đồ quê (đơn vị mét, mặt trước quay về +z)
import {Geo} from './geo.js';import * as D from './dodac.js';import * as C from './cay.js';import * as N from './nha.js';import {rng} from './util.js';
export const W0=9,D0=5;                       // cỡ gốc của nhà mẫu, khi đặt sẽ co giãn theo nhà thật
export function nhaNgoi(tuong){const g=new Geo();
  g.box('gach',0,-.4,.35,9.5,.72,6.3,{col:.85,top:'san'});
  g.box(tuong,0,.3,-.55,9,2.5,3.7,{s:3,bot:.62});
  for(const x of[-4.5,4.5])g.quad(tuong,[x,2.75,-2.4],[x,2.75,1.3],[x,3.95,1.3],[x,4.6,.25],{s:3,two:true}),g.tri(tuong,[x,2.75,-2.4],[x,4.6,.25],[x,3.0,-2.4],[0,0],[1,.6],[0,.1]),g.tri(tuong,[x,4.6,.25],[x,2.75,-2.4],[x,3.0,-2.4],[1,.6],[0,0],[0,.1]);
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
export function chum(){return D.chum(new Geo())}
export function tuongGach(kind){const g=new Geo(),m=kind?'daong':'gach';g.box(m,0,-.3,0,3.04,1.45,.24,{s:2,bot:.55});g.box('xm',0,1.13,0,3.04,.08,.34,{col:.75});if(!kind)g.box('voiVang',0,.1,0,3.03,.72,.26,{s:3,bot:.6,col:.9});return g}
export function truCong(){const g=new Geo();for(const x of[-1.25,1.25]){g.box('gach',x,-.3,0,.42,2.3,.42,{bot:.55});g.box('xm',x,2,0,.56,.12,.56,{col:.8});g.cyl('xm',x,2.1,0,.18,.02,.34,6,{col:.8})}return g}
export function hangRao(){const g=new Geo(),r=rng(4);for(let i=0;i<5;i++)g.card('bui',-1.2+i*.6,.62,(r()-.5)*.3,1.3,1.35,(r()-.5)*1.1,0,0,[-1.2+i*.6,.2,0],.85+r()*.3);return g}
export function raoTre(){const g=new Geo(),r=rng(6);for(let i=0;i<13;i++)g.cyl('treKho',-1.45+i*.242,-.1,0,.028,.024,1.1+r()*.25,4,{col:.8+r()*.4,rz:(r()-.5)*.1});for(const y of[.4,.85])g.cyl('treKho',-1.5,y,.04,.025,.025,3,4,{rz:-1.5708});return g}
// --- cây: chiều cao gốc ghi trong H0, khi đặt co giãn theo chiều cao thật
export const cayDa=C.cayDa;
export const P={nhaVang:()=>nhaNgoi('voiVang'),nhaTrang:()=>nhaNgoi('voiTrang'),nhaXanh:()=>nhaNgoi('voiXanh'),nhaGach:()=>nhaNgoi('gach'),nhaTranh,nhaBang,bep,cayRom,chum,tuongGach:()=>tuongGach(0),tuongDaOng:()=>tuongGach(1),truCong,hangRao,raoTre};
// mỗi loài vài dáng khác nhau (đuôi số), mỗi dáng có bản xa (đuôi ~)
export const DANG={nhan:[10,31,47],xoan:[11,26],tre:[12,33],cau:[8,15],chuoi:[9,16],bui:[5],coCao:[6]};
// nhà: bản xa là mẫu đơn giản, bản gần đủ chi tiết
for(const k of['nhaVang','nhaTrang','nhaXanh','nhaGach','nhaTranh','nhaBang','bep','cayRom','truCong','raoTre','tuongGach','tuongDaOng'])P[k+'~']=P[k];
Object.assign(P,{nhaVang:()=>N.nhaNgoi('voiVang',{sd:3}),nhaTrang:()=>N.nhaNgoi('voiTrang',{sd:4}),nhaXanh:()=>N.nhaNgoi('voiXanh',{sd:5,cua:[.7,1.05,1.0]}),nhaGach:()=>N.nhaNgoi('gach',{sd:7}),nhaTranh:()=>N.nhaTranh(),nhaBang:()=>N.nhaBang(),bep:()=>N.bep(),cayRom:()=>N.cayRom(),truCong:()=>N.truCong(),raoTre:()=>N.raoTre(),tuongGach:()=>N.tuong(0),tuongDaOng:()=>N.tuong(1)});
P['chum~']=()=>{const g=new Geo();g.tien('men',0,0,0,[[.27,0],[.40,.20],[.48,.50],[.39,.72],[.33,.78],[.385,.825],[.32,.80]],{n:10,mau:D.men});g.tien('men',0,0,0,[[0,.62],[.40,.62]],{n:8,col:[.10,.10,.09]});return g};
for(const k in DANG)DANG[k].forEach((sd,i)=>{P[k+(i||'')]=()=>C[k](sd);P[k+(i||'')+'~']=()=>C[k](sd,true)});
export const H0={cau:6.6,chuoi:3.4,nhan:5,xoan:6.6,tre:6,bui:1.2};
