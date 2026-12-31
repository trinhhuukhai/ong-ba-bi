// Kho thóc hợp tác xã: tường trụ, cửa ván nẹp sắt, gạch hoa thông gió, khẩu hiệu cũ, quạt hòm, trục lăn lúa, cót quây, bao tải.
import {Geo} from './geo.js';import {mai,boNoc} from './nha.js';import {rng} from './util.js';import * as D from './dodac.js';
const {sin,cos,PI}=Math;
// cánh cửa ván ghép, mặt ngoài +z, gốc ở mép bản lề
function canhVan(g,x,y,z,w,h,s,r){const n=5,b=w/n;g.push(x,y,z,s<0?PI:0);const f=s<0?-1:1;for(let i=0;i<n;i++){const c=.62+r()*.22;g.vat('go',b*(i+.5),.01+r()*.012,f*.0,b-.012,h-.03,.045,{col:c,b:.006,s:1.1})}
  for(const t of[.14,.5,.86])g.vat('go',w/2,h*t-.06,f*.040,w-.05,.12,.035,{col:.56,b:.006,s:1.1});for(const t of[.14,.86]){g.box('sanh',w*.30,h*t-.022,f*.060,w*.62,.044,.008,{col:[.20,.17,.15]});for(let i=0;i<4;i++)g.tien('sanh',.06+w*.17*i,h*t,f*.064,[[0,.010],[.010,.006],[.012,0]],{n:8,rx:f*1.5708,col:[.16,.13,.12]})}g.pop()}
function cuaKho(g,x,r){const y=.3,z=2.5,w=2.5,h=2.42;g.quad('toi_',[x-w/2,y,z+.004],[x+w/2,y,z+.004],[x+w/2,y+h,z+.004],[x-w/2,y+h,z+.004],{col:.05});
  for(const e of[-1,1]){g.vat('xm',x+e*(w/2+.13),y,z+.06,.26,h+.02,.16,{s:2,b:.015,bot:.6,col:.88});canhVan(g,x+e*w/2,y+.03,z+.075,w/2-.01,h-.05,-e,r)}
  g.vat('xm',x,y+h,z+.09,w+.86,.24,.24,{s:2,b:.02,col:.92});g.vat('xm',x,y+h+.24,z+.20,w+1.04,.07,.46,{s:2,b:.012,col:.84});g.vat('gach',x,y-.02,z+.16,w+.3,.07,.34,{col:.8,b:.01});
  g.vat('go',x,y+1.12,z+.150,1.30,.11,.055,{col:.5,b:.008,s:1.1});for(const e of[-1,1]){g.box('sanh',x+e*.42,y+1.09,z+.16,.05,.17,.09,{col:[.2,.17,.15]})}
  // ổ khoá
  g.vat('dong',x+.02,y+.98,z+.17,.075,.085,.03,{b:.008,col:.7});g.ong('sanh',[[x-.005,y+1.06,z+.17],[x-.005,y+1.10,z+.17],[x+.02,y+1.115,z+.17],[x+.045,y+1.10,z+.17],[x+.045,y+1.06,z+.17]],.006,{n:6,m:3,col:[.6,.6,.6]})}
// ô gạch hoa thông gió
function oThoang(g,x,y,z,nx=4,ny=2,ry=0){const a=.21;g.push(x,y,z,ry);g.quad('toi_',[-nx*a/2,0,.004],[nx*a/2,0,.004],[nx*a/2,ny*a,.004],[-nx*a/2,ny*a,.004],{col:.04});for(let i=0;i<=nx;i++)g.vat('xm',-nx*a/2+i*a,-.01,.03,.034,ny*a+.02,.06,{s:2,b:.005,col:.9});for(let j=0;j<=ny;j++)g.vat('xm',0,j*a-.017,.028,nx*a+.03,.034,.056,{s:2,b:.005,col:.9});
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const c=-nx*a/2+(i+.5)*a,d=(j+.5)*a;for(const e of[-1,1]){g.push(c,d,.03,0,1,0,e*PI/4);g.box('xm',0,-.015,0,a*1.28,.024,.045,{col:.86});g.pop()}}g.pop()}
// quạt hòm tách thóc lép: trống tròn, phễu, cửa thóc, tay quay
export function quatHom(g,x,y,z,ry=0){g.push(x,y,z,ry);const c=1.30;for(const u of[-.80,-.28,.78])for(const e of[-1,1])g.vat('go',u,0,e*.24,.06,u>.5?.92:.62,.06,{col:1.05,s:1.1});
  g.push(-.54,.88,0);g.tien('go',0,0,-.25,[[0,.0],[.405,.0],[.42,.012],[.42,.488],[.405,.50],[0,.50]],{n:28,rx:1.5708,col:c,s:1.1});for(const e of[-1,1]){g.push(0,0,e*.252);g.tien('toi_',0,0,e*.004,[[.13,0],[0,.001]],{n:18,rx:e*1.5708,col:.06});for(let i=0;i<6;i++){g.push(0,0,.004*e,0,1,0,i*PI/3);g.box('go',0,-.02,0,.80,.035,.02,{col:.95});g.pop()}g.pop()}g.ong('sanh',[[0,0,.25],[0,0,.34],[0,.16,.345],[0,.16,.44]],.011,{n:7,m:2,col:[.3,.27,.25]});g.tien('go',0,.16,.36,[[0,0],[.022,.005],[.022,.10],[0,.11]],{n:10,rx:1.5708,col:.9});g.pop();
  g.vat('go',.30,.62,0,1.02,.56,.48,{col:c,s:1.1,b:.01});for(const e of[-1,1])for(const u of[-.08,.34,.74])g.vat('go',u,.60,e*.25,.05,.60,.03,{col:1.0,s:1.1});g.box('toi_',.812,.70,0,.006,.38,.40,{col:.05});
  for(const[a,b]of[[[-.02,1.18,-.18],[-.16,1.62,-.32]]]){const q=(u,v,t)=>[u,v,t],lo=[.02,.46],P=[[lo[0],-.17],[lo[1],-.17],[lo[1],.17],[lo[0],.17]],Q=[[-.14,-.32],[.62,-.32],[.62,.32],[-.14,.32]];for(let i=0;i<4;i++){const j=(i+1)%4;g.quad('go',q(P[j][0],a[1],P[j][1]),q(P[i][0],a[1],P[i][1]),q(Q[i][0],b[1],Q[i][1]),q(Q[j][0],b[1],Q[j][1]),{col:1.35,two:true})}}
  g.push(.22,.50,.36,0,1,.55);g.box('go',0,0,0,.44,.03,.42,{col:.7});for(const e of[-1,1])g.box('go',e*.21,.0,0,.025,.10,.42,{col:.62});g.pop();g.pop()}
// trục đá lăn lúa
export function trucLan(g,x,y,z,ry=0){g.push(x,y,z,ry);const P=[[0,-.42],[.20,-.42],[.225,-.40]];for(let i=0;i<=16;i++)P.push([.225+.012*(i%2),-.38+i*.0475]);P.push([.225,.40],[.20,.42],[0,.42]);g.tien('xm',0,.235,0,P,{n:26,rz:1.5708,col:.92,s:1.1});for(const e of[-1,1]){g.vat('go',e*.50,.17,.22,.075,.11,.98,{col:.62,s:1.1});g.tien('sanh',e*.46,.235,0,[[0,-.06],[.02,-.06],[.02,.06],[0,.06]],{n:8,rz:1.5708,col:[.3,.26,.24]})}for(const u of[-.24,.68])g.vat('go',0,.18,u,1.08,.085,.075,{col:.66,s:1.1});g.ong('rom',[[-.3,.24,.70],[-.05,.20,.98],[.12,.05,1.05],[.3,.02,.92]],.013,{n:6,m:4,col:.9});g.pop()}
function baoTai(g,x,y,z,ry,k,r){const c=.85+r()*.3;g.push(x,y,z,ry,2.0,(r()-.5)*.08,(r()-.5)*.08);D.goi(g,0,0,0,.44,.27,D.co('baoThoc')?[c,c,c]:[.37*c,.26*c,.135*c],0,D.co('baoThoc')?'a_baoThoc':'vai');g.pop()}
export function khoThoc(){const g=new Geo(),r=rng(77);
  g.box('gach',0,-.4,0,15,.7,7,{top:'san'});g.box('voiVang',0,.3,-.3,14,3.6,5.6,{s:3,bot:.6});
  // chân tường, trụ, gờ
  for(const[x0,x1]of[[-7.06,-6.0],[-3.0,3.0],[6.0,7.06]])g.vat('xm',(x0+x1)/2,.28,2.52,x1-x0,.52,.07,{s:2,b:.012,bot:.55,col:.86});for(const e of[-1,1]){g.vat('xm',e*7.02,.28,-.3,.07,.52,5.66,{s:2,b:.012,bot:.55,col:.86})}
  for(const x of[-6.84,-2.62,2.62,6.84]){g.vat('voiVang',x,.3,2.56,.36,3.36,.16,{s:3,b:.012,bot:.6,col:1.02});g.vat('xm',x,.28,2.585,.44,.56,.22,{s:2,b:.015,bot:.55,col:.84});g.vat('xm',x,3.46,2.58,.46,.09,.22,{s:2,b:.012,col:.9})}
  g.vat('voiVang',0,3.58,2.56,14.1,.16,.18,{s:3,b:.012,col:.98});
  for(const x of[-4.5,4.5])cuaKho(g,x,r);for(const x of[-1.55,0,1.55])oThoang(g,x,3.10,2.505,5,2);for(const e of[-1,1]){oThoang(g,e*7.005,4.35,-.1,4,2,e*PI/2);for(const z of[-1.9,1.3])oThoang(g,e*7.005,2.2,z,4,3,e*PI/2)}
  g.box('khauHieu',0,1.42,2.505,4.55,.86,.012);g.vat('go',0,2.42,2.53,4.02,.56,.045,{b:.008,col:.6});g.box('bienKho',0,2.46,2.556,3.92,.48,.008);
  mai(g,'ngoi',-7.5,7.5,[3.7,3.85],[-.1,6.05],[-3.9,3.85],{sd:23,seg:10,hang:.24});boNoc(g,7.46,[-.1,6.05]);
  g.box('voiVang',0,3.88,2.40,14,.62,.2,{s:3,bot:.86});for(let i=-6;i<=6;i++){g.push(i*1.16,3.70,3.66,0,1,.525);g.vat('go',0,0,-.72,.08,.10,1.5,{col:.62,s:1.1});g.pop()}g.vat('go',0,3.74,3.60,14.7,.09,.06,{col:.6,s:1.1});
  for(const x of[-7,7])g.tri('voiVang',[x,3.85,2.5],[x,3.85,-3.1],[x,5.95,-.1],[0,0],[2,0],[1,.8]),g.tri('voiVang',[x,3.85,-3.1],[x,3.85,2.5],[x,5.95,-.1],[0,0],[2,0],[1,.8]);
  // đồ nghề trước hiên
  quatHom(g,1.45,.3,3.02,PI);trucLan(g,-1.3,.3,2.92,.06);
  for(let i=0;i<4;i++)g.tien('phen',-2.42,.3+i*.075,3.10,[[0,.01],[.24,.01],[.29,.06],[.33,.21],[.335,.235],[.318,.23],[.27,.07],[0,.03]],{n:28,s:.4,col:.95+.06*(i%2),ry:i});
  for(const[a,b,c,q]of[[6.50,.3,2.94,.06],[6.53,.485,2.92,-.05],[6.48,.67,2.95,.12],[7.06,.3,3.02,1.52],[7.08,.485,3.0,1.66]])baoTai(g,a,b,c,q,0,r);
  g.tien('phen',-6.72,.3,3.02,[[.36,0],[.37,.4],[.355,.95],[.345,.952],[.35,.4],[.34,0]],{n:30,s:.5,col:.92});g.tien('thoc',-6.72,.3,3.02,[[.35,.70],[.22,.80],[0,.86]],{n:24,s:.3,col:1});
  // bàn trang và chổi dựa tường
  g.push(.10,.3,2.86,0,1,-.15,.03);g.cyl('treKho',0,.1,0,.016,.014,1.75,7);g.vat('go',0,0,0,.66,.17,.028,{col:1.0,s:1.1});g.pop();D.choi(g,-2.98,.3,2.80,.2);
  return{geo:g,walls:[[0,-.3,14,5.6,0],[1.45,3.02,1.75,.6,0],[-1.3,3.05,1.1,.95,0],[-2.42,3.10,.62,.62,0],[6.8,3.08,.95,.7,0],[-6.72,3.02,.7,.7,0]],floors:[]}}
