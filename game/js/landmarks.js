// Công trình chính của truyện. Mỗi hàm trả về {geo, walls:[[x,z,w,d,ry]], floors:[[x,z,w,d,y]], ...} theo toạ độ riêng, mặt trước +z
import * as THREE from '../vendor/three.module.js';import {Geo} from './geo.js';import * as D from './dodac.js';import {rng} from './util.js';
// ---------- nhà bà Nhài: vào được bên trong
export function nhaBa(){const g=new Geo(),W=[];const wall=(x,z,w,d,h=2.6,y=.3,m='voiVang')=>{g.box(m,x,y,z,w,h,d,{s:3,bot:.66,skipB:false});W.push([x,z,w,d,0])};
  g.box('gach',0,-.5,.55,9.8,.82,6.6,{top:'sanNha'});
  wall(0,-2.2,9.2,.22);wall(-4.5,0,.22,4.4);wall(4.5,0,.22,4.4);wall(-2.85,2.1,3.3,.22);wall(4.0,2.1,1.2,.22);wall(1.55,2.1,.9,.22);
  // ô cửa sổ gian phải: x 2..3.4
  g.box('voiVang',2.7,.3,2.1,1.5,.75,.22,{s:3,bot:.66});g.box('voiVang',2.7,2.2,2.1,1.5,.7,.22,{s:3});W.push([2.7,2.1,1.5,.22,0]);g.box('voiVang',-.05,2.5,2.1,2.5,.4,.22,{s:3});
  for(let i=0;i<5;i++)g.box('go',2.15+i*.275,1.05,2.1,.05,1.15,.05,{col:.8});g.box('go',2.7,1.0,2.18,1.5,.07,.2,{col:.7});
  for(const s of[-1,1])g.box('go',s*1.2-.05,.32,2.5,.06,2.15,.75,{ry:s*.25});                       // cánh cửa mở
  for(const x of[-4.5,4.5]){g.quad('voiVang',[x,2.9,2.2],[x,2.9,-2.3],[x,4.3,-.05],[x,4.3,-.05],{s:3,two:true})}
  for(const x of[-4.3,-1.55,1.55,4.3]){g.cyl('go',x,.3,3.6,.11,.1,2.4,6);g.box('xm',x,.3,3.6,.34,.14,.34,{col:.7})}g.box('go',0,2.6,3.6,9.2,.16,.14,{col:.7});
  g.gable('ngoi',10.2,8.2,2.55,4.75,{oz:.35,thick:.14});g.box('xm',0,4.68,.35,10.2,.2,.26,{col:.72});
  for(let i=-4;i<=4;i++)for(const s of[-1,1]){g.push(i*1.1,2.46,.35+s*4.05,0,1,s*.49);g.box('go',0,0,-s*2.2,.08,.09,4.5,{col:.55});g.pop()}for(const x of[-1.55,1.55])g.cyl('go',x,.3,-1.2,.12,.11,3.2,6,{col:.8});
  // bàn thờ
  D.tuTho(g,0,.32,-1.76);{const y=1.445;g.vat('go',0,y,-1.93,1.0,.26,.24,{col:.9,b:.01});D.khungAnh(g,0,y+.30,-2.02);D.batHuong(g,0,y,-1.62);for(const x of[-.62,.62])D.loHoa(g,x,y,-1.72);for(const x of[-.34,.34]){D.deNen(g,x,y,-1.60);g.tien('do_',x,y+.20,-1.60,[[.011,0],[.011,.12],[.004,.128],[0,.128]],{n:12})}D.mamQua(g,-.93+.52,y+.26,-1.93);for(let i=0;i<3;i++)D.chen(g,-.07+i*.07,y,-1.46)}
  g.box('do_',0,2.9,-2.06,1.7,.5,.03,{col:1.1});g.box('hoanhPhi',0,2.92,-2.04,1.6,.44,.03);
  // phản và giường, chiếu cói
  D.phan(g,-3.05,.32,-.7);D.goi(g,-3.92,.76,-.75,.30,.52,[.72,.82,.76]);D.goi(g,-3.90,.76,-.18,.30,.48,[.80,.72,.62]);D.giuong(g,3.1,.32,-1.06,2.2,1.44);D.goi(g,3.88,.80,-1.06,.27,.62,[.82,.80,.70]);
  // bàn, đài, ấm chén
  D.ban(g,-1.9,.32,1.35,1.1,.6,.72);D.daiGo(g,-2.17,1.042,1.17,.06);D.den(g,-1.62,1.042,1.30);D.amTich(g,-2.20,1.042,1.47,-.5);for(let i=0;i<3;i++)D.chen(g,-2.02+.08*i,1.042,1.52-.05*(i%2));D.phich(g,-2.66,.32,1.02);D.dieuCay(g,-2.52,.32,1.62,.18);D.choi(g,-4.22,.32,1.80,.6);g.box('lich',3.75,1.6,-2.07,.36,.5,.03);
  // sân: chum, cối, sào phơi, bếp
  g.box('gach',0,-.5,7.4,11.5,.56,7.2,{top:'san',skipB:true});
  return{geo:g,walls:W,floors:[[0,.55,9.8,6.6,.32],[0,7.4,11.5,7.2,.07]],door:[0,2.1],window:[2.7,2.1]}}
// ---------- nhà hoang: nhà ông thợ đan bị
export function nhaHoang(){const g=new Geo(),W=[],r=rng(31);const wall=(x,z,w,d,h=2.2,ry=0)=>{g.box('dat_',x,-.1,z,w,h,d,{s:2,bot:.5,col:.82,ry});W.push([x,z,w,d,ry])};
  g.box('dat_',0,-.4,0,8.4,.5,5.6,{col:.7});wall(0,-2.4,8,.24);wall(-4,0,.24,4.8);wall(4,-.7,.24,3.4,1.9);wall(4,1.9,.24,.9,1.1);wall(-2.5,2.4,3,.24);wall(2.6,2.4,2.8,.24,1.8);g.box('dat_',0,1.95,2.4,2.4,.3,.24,{s:2,col:.8});
  for(const x of[-3.6,-1.2,1.2,3.6])g.cyl('go',x,0,3.1,.08,.08,2,5,{rz:(r()-.5)*.08});
  // mái rơm mục, thủng một mảng
  g.push(0,0,.1);const R=(x0,x1,s,c)=>g.quad('rom',...(s>0?[[x0,1.95,3.4],[x1,1.95,3.4],[x1,4.1,0],[x0,4.1,0]]:[[x1,1.95,-3.4],[x0,1.95,-3.4],[x0,4.1,0],[x1,4.1,0]]),{col:c,two:true});R(-4.6,.4,1,.72);R(2.3,4.6,1,.66);R(-4.6,-1.7,-1,.7);R(-.4,4.6,-1,.72);g.pop();
  for(let i=-4;i<=4;i++)for(const s of[-1,1]){g.push(i,1.95,.1+s*3.3,0,1,s*-.56);g.box('go',0,0,-s*1.95,.06,.07,3.9,{col:.6});g.pop()}g.cyl('go',-4.6,4.05,.1,.09,.09,9.2,5,{rz:-1.5708});
  g.box('go',-2.6,.1,-1.5,2.2,.36,1.4,{col:.6});g.box('chieu',-2.6,.46,-1.5,2.1,.02,1.3,{s:1.1,col:.6});       // chõng tre
  g.box('go',1.2,.1,-2,1.5,.5,.5,{col:.7});for(let i=0;i<6;i++)D.bat(g,.62+i*.23,.6,-2,1.25,i==2?[.98,.98,.94]:[.52,.44,.34]); // sáu cái bát
  return{geo:g,walls:W,floors:[[0,0,8.4,5.6,.1]]}}
// ---------- lò gạch cũ
export function loGach(){const g=new Geo(),W=[],R=4.3,n=18,open=.42;
  for(let i=0;i<n;i++){const a=i/n*6.2832+Math.PI/n,b=a+6.2832/n,m=(a+b)/2;let d=Math.atan2(Math.sin(m),Math.cos(m));const gate=Math.abs(d)<.3;
    for(const[y0,y1,r0,r1]of[[-.4,2.2,R,R*.97],[2.2,4.6,R*.97,R*.8],[4.6,7.2,R*.8,R*.5]]){if(gate&&y0<0)continue;const p=(q,y,rr)=>[Math.sin(q)*rr,y,Math.cos(q)*rr],k=.62+.12*((i*7)%3),w=[i/n*13,(i+1)/n*13];
      g.quad('gach',p(a,y0,r0),p(b,y0,r0),p(b,y1,r1),p(a,y1,r1),{uv:[[w[0],y0/2],[w[1],y0/2],[w[1],y1/2],[w[0],y1/2]],col:k,bot:y0<0?k*.55:k});
      g.quad('gach',p(b,y0,r0-.6),p(a,y0,r0-.6),p(a,y1,r1-.6),p(b,y1,r1-.6),{uv:[[w[0],y0/2],[w[1],y0/2],[w[1],y1/2],[w[0],y1/2]],col:.3})}
    if(!gate)W.push([Math.sin(m)*(R-.3),Math.cos(m)*(R-.3),1.62,.7,m])}
  const x=R*.98*Math.sin(Math.PI/n*2.02);for(const s of[-1,1]){g.box('gach',s*(x-.12),-.3,R-.12,.55,2.6,.9,{bot:.5,col:.75})}g.box('gach',0,2.1,R-.12,3,.55,.95,{col:.7});g.cyl('gach',0,0,0,R-.6,R-.6,.12,14,{col:.3});
  const r=rng(5);for(let i=0;i<5;i++)g.box('gach',6+(i%3)*1.5,-.1,-2+i*1.3,1.3,.6+r()*.7,.8,{col:.8,ry:r()});for(let i=0;i<36;i++)g.box('gach',(r()-.5)*15,.0,(r()-.5)*15+1,.22,.1,.11,{ry:r()*3,s:.4,col:.7+r()*.3});
  return{geo:g,walls:W.concat([[7.5,.5,4.4,5.4,0]]),floors:[[0,0,7,7,.12],[0,4.2,2.4,2.4,.1]]}}
export function cuaLo(){const g=new Geo();for(let i=0;i<7;i++)g.box('go',-.9+i*.3,0,0,.27,2.08,.08,{col:.65+.1*(i%3)});for(const y of[.4,1.5])g.box('go',0,y,.07,2.1,.16,.06,{col:.5});g.box('dong',.35,1,.12,.16,.2,.08,{col:.7});g.quad('den',[-.3,1.7,.05],[.3,1.7,.05],[.3,1.74,.05],[-.3,1.74,.05]);return g}
// ---------- đình
export function dinh(){const g=new Geo();g.box('daong',0,-.5,0,15,1.05,9.4,{top:'san',bot:.6});g.box('daong',0,-.5,5.2,5,.78,1.2,{top:'san'});g.box('daong',0,-.5,5.9,5,.6,1.2,{top:'san'});
  g.box('voiVang',0,.55,-3.6,13,3,.3,{s:3,bot:.6});for(const x of[-6.4,6.4])g.box('voiVang',x,.55,-1,.3,3,5.2,{s:3,bot:.6});g.box('go',0,.55,-.8,12.6,2.9,.16,{col:.5});for(const x of[-4,0,4])g.quad('go',[x-1.3,.6,-.7],[x+1.3,.6,-.7],[x+1.3,3,-.7],[x-1.3,3,-.7],{col:.95});
  for(const z of[1.2,3.7])for(const x of[-6,-3.6,-1.3,1.3,3.6,6]){g.cyl('go',x,.55,z,.2,.18,3.2,8,{col:.9});g.cyl('daong',x,.5,z,.32,.28,.16,8)}for(const z of[1.2,3.7])g.box('go',0,3.5,z,13,.24,.2,{col:.7});
  g.hip('ngoi',17,11.4,8.5,3.5,3.9,{curl:1.15});g.box('hoanhPhi',0,3.0,3.86,2.6,.62,.06);
  return{geo:g,walls:[[0,-2.2,13,3.1,0],...[-6,-3.6,-1.3,1.3,3.6,6].flatMap(x=>[[x,1.2,.4,.4,0],[x,3.7,.4,.4,0]])],floors:[[0,0,15,9.4,.55],[0,5.2,5,1.2,.28],[0,5.9,5,1.2,.1]]}}
// ---------- chùa và gác chuông ba tầng
export function chua(){const g=new Geo();g.box('daong',0,-.8,0,18,1.4,11,{top:'san'});for(let i=0;i<5;i++)g.box('daong',0,-.8,5.7+i*.42,7,1.28-i*.25,.46,{top:'san'});
  g.box('voiVang',0,.6,-1.6,14,3.4,6,{s:3,bot:.65});for(const x of[-4.6,0,4.6])g.quad('go',[x-1.5,.65,1.42],[x+1.5,.65,1.42],[x+1.5,3.3,1.42],[x-1.5,3.3,1.42]);for(const x of[-4.6,0,4.6])g.quad('den',[x-.06,.8,1.44],[x+.06,.8,1.44],[x+.06,3.1,1.44],[x-.06,3.1,1.44]);
  for(const x of[-7,-4.7,-2.4,2.4,4.7,7]){g.cyl('go',x,.6,4,.22,.2,3.6,8,{col:.95});g.cyl('daong',x,.55,4,.34,.3,.18,8)}g.box('go',0,4,4,15,.26,.22,{col:.7});g.hip('ngoi',19.5,13,10,3.9,4.4,{curl:1.35});
  return{geo:g,walls:[[0,-1.6,14,6,0],...[-7,-4.7,-2.4,2.4,4.7,7].map(x=>[x,4,.45,.45,0])],floors:[[0,0,18,11,.6],...[0,1,2,3,4].map(i=>[0,5.7+i*.42,7,.46,.48-i*.25])]}}
export function gacChuong(){const g=new Geo();g.box('daong',0,-.8,0,8,1.3,8,{top:'san'});let y=.5;for(const[s,h,rf]of[[5.4,3,8.4],[4.2,2.4,6.8],[3,2,5.4]]){for(const x of[-1,1])for(const z of[-1,1])g.cyl('go',x*s/2,y,z*s/2,.2,.18,h+.4,7,{col:.9});for(const a of[0,1.5708]){g.push(0,0,0,a);for(const z of[-1,1]){g.box('go',0,y+h-.35,z*s/2,s,.22,.16,{col:.7});g.box('go',0,y+.45,z*s/2,s,.1,.1,{col:.8})}g.pop()}g.hip('ngoi',rf,rf,rf*.34,y+h,1.35,{curl:.75,n:8});y+=h+1.0}g.cyl('dong',0,4.7,0,.62,.4,1.2,10,{open:true});return{geo:g,walls:[[-2.7,-2.7,.5,.5,0],[2.7,-2.7,.5,.5,0],[-2.7,2.7,.5,.5,0],[2.7,2.7,.5,.5,0]],floors:[[0,0,8,8,.5]]}}
export function tamQuan(){const g=new Geo();for(const x of[-4.6,-1.7,1.7,4.6])g.box('voiVang',x,-.5,0,1,4.4,1.3,{s:3,bot:.6});g.box('voiVang',0,3.6,0,10.2,.5,1.3,{s:3});g.box('hoanhPhi',0,3.62,.67,2.2,.46,.05);g.hip('ngoi',5.6,3,3,4.1,1.4,{curl:.6,n:6});for(const x of[-1,1]){g.push(x*3.6,0,0);g.hip('ngoi',3.6,2.6,1.6,3.95,.9,{curl:.45,n:6});g.pop()}return{geo:g,walls:[-4.6,-1.7,1.7,4.6].map(x=>[x,0,1,1.3,0]),floors:[]}}
// ---------- cổng làng
export function congLang(){const g=new Geo();for(const s of[-1,1]){g.box('daong',s*2.6,-.5,0,1.5,4.2,1.8,{bot:.55});g.box('voiVang',s*2.6,1.4,0,1.54,2,1.84,{s:3,bot:.7});g.box('gach',s*5.1,-.5,0,3.6,2.3,.5,{bot:.55});g.box('xm',s*5.1,1.8,0,3.7,.14,.62,{col:.75})}
  g.box('daong',0,3.0,0,3.9,.75,1.8,{});g.box('voiVang',0,3.72,0,7,1.0,1.9,{s:3,bot:.8});g.box('bienLang',0,3.8,.97,3.4,.8,.04);g.box('bienLang',0,3.8,-.97,3.4,.8,.04,{ry:3.1416});g.hip('ngoi',8,3.4,4.4,4.7,1.7,{curl:.8,n:8});return{geo:g,walls:[[-2.6,0,1.5,1.8,0],[2.6,0,1.5,1.8,0],[-5.1,0,3.6,.5,0],[5.1,0,3.6,.5,0]],floors:[]}}
export function gieng(){const g=new Geo();g.box('daong',0,-.3,0,5,.42,5,{top:'san'});D.gieng(g);return{geo:g,walls:[[0,0,1.9,1.9,0],[0,0,1.9,1.9,.785]],floors:[[0,0,5,5,.12]]}}
export function hopTacXa(){const g=new Geo();g.box('gach',0,-.4,.4,9,.75,5.6,{top:'san'});g.box('voiXanh',0,.35,-.8,8.4,2.8,3,{s:3,bot:.6});for(const x of[-4.1,4.1])g.box('voiXanh',x,.35,1.4,.24,2.8,1.6,{s:3,bot:.6});g.box('voiXanh',0,.35,.70,7.9,2.7,.03,{s:3,col:.62,bot:.4});D.quayHang(g);g.gable('ngoi',9.6,6.4,3.1,4.7,{oz:.1});g.box('bienHTX',0,3.0,2.62,5.2,.7,.06);return{geo:g,walls:[[0,-.2,8.4,4.2,0]],floors:[[0,.4,9,5.6,.35]]}}
export function diemCanh(){const g=new Geo();g.box('gach',0,-.6,0,4.6,.9,4,{top:'san'});g.box('voiTrang',0,.3,-1.4,4,2.3,.24,{s:3,bot:.6});for(const x of[-1.9,1.9])g.box('voiTrang',x,.3,-.2,.24,2.3,2.4,{s:3,bot:.6});g.gable('ngoi',5.2,4.6,2.55,4,{});for(const q of[-1,1]){g.vat('go',1.1+q*.40,.3,.45,.07,1.55,.09,{col:.8});g.vat('go',1.1+q*.40,.3,.45,.09,.06,.62,{col:.75})}g.vat('go',1.1,1.80,.45,1.0,.07,.08,{col:.85});D.trong(g,1.1,1.22,.45,0,.40,.72);for(const q of[-1,1])g.ong('rom',[[1.1+q*.12,1.81,.45],[1.1+q*.20,1.60,.45]],.009,{n:6,m:2});g.box('bienDiem',0,2.0,1.02,1.7,.4,.05);return{geo:g,walls:[[0,-1.4,4,.3,0],[-1.9,-.2,.3,2.4,0],[1.9,-.2,.3,2.4,0]],floors:[[0,0,4.6,4,.3]]}}
export function khoThoc(){const g=new Geo();g.box('gach',0,-.4,0,15,.7,7,{top:'san'});g.box('voiVang',0,.3,-.3,14,3.6,5.6,{s:3,bot:.6});for(const x of[-4.5,4.5])g.quad('go',[x-1.4,.3,2.52],[x+1.4,.3,2.52],[x+1.4,2.9,2.52],[x-1.4,2.9,2.52]);g.box('bienKho',0,3.0,2.54,4.6,.7,.05);g.gable('ngoi',15,7.6,3.8,6,{oz:-.1});return{geo:g,walls:[[0,-.3,14,5.6,0]],floors:[]}}
export function manAnh(){const g=new Geo();for(const x of[-3.3,3.3]){g.cyl('tre',x,-.3,0,.07,.05,5.6,5);g.cyl('tre',x,2.6,0,.03,.03,3.4,4,{rx:.9})}g.cyl('tre',-3.4,4.95,0,.04,.04,6.8,4,{rz:-1.5708});return g}
// ---------- đồ lẻ
export function xeKhach(){const g=new Geo();const c=[.55,.75,.72],k=[.95,.9,.78];g.box('son',0,.55,0,2.2,.95,6.4,{col:c});g.box('son',0,1.5,-.25,2.2,1.05,5.9,{col:k});g.box('son',0,2.55,-.25,2.1,.16,5.8,{col:k});g.box('son',0,.6,3.75,1.7,.85,1.3,{col:c});g.box('son',0,.75,4.42,1.2,.55,.08,{col:.35});for(const x of[-.65,.65])g.cyl('dong',x,1,4.4,.14,.14,.1,8,{rx:1.57,col:1.8});
  for(const s of[-1,1]){for(let i=0;i<5;i++)g.box('kinh',s*1.105,1.62,-2.6+i*1.05,.02,.7,.82);for(const z of[-2,2.9]){g.cyl('son',s*1.02,.45,z,.45,.45,.24,12,{rz:1.57,col:.12});g.cyl('son',s*1.16,.45,z,.2,.2,.06,8,{rz:1.57,col:.7})}}g.box('kinh',0,1.62,2.72,1.9,.75,.02);for(let i=0;i<8;i++)g.box(['go','phen','coi','vai'][i%4],-.6+(i%3)*.55,2.7,-2.4+i*.55,.6,.35+.15*(i%2),.5,{col:.9,ry:i});return g}
export const xeKeo=D.xeKeo;
export function cotLoa(){const g=new Geo();g.cyl('xm',0,-.4,0,.13,.09,7.4,6,{col:.8});for(const a of[.5,3.4]){g.push(0,6.6,0,a);g.cyl('dong',0,0,.15,.07,.34,.62,10,{rx:1.45,open:true,cap:false,col:1.1});g.pop()}return g}
export function cotDien(){const g=new Geo();g.cyl('xm',0,-.4,0,.14,.09,8,6,{col:.85});g.box('go',0,7.0,0,1.7,.1,.1);for(const x of[-.75,.75])g.cyl('sanh',x,7.1,0,.05,.05,.12,5,{col:2});return g}
export function thuyen(){const g=new Geo(),n=8,L=7;for(let i=0;i<n;i++)for(const s of[-1,1]){const P=(k,y)=>{const t=k/n*2-1,w=(1-Math.pow(Math.abs(t),2.4))*.95+.04;return[s*w*(y?1:.62),y?(.62+.5*t*t):(.0+.4*Math.pow(Math.abs(t),3)),t*L/2]};const q=[P(i,0),P(i+1,0),P(i+1,1),P(i,1)];g.quad('go',...q,{two:true,col:.7});const f=[P(i,0),P(i+1,0)];g.quad('go',[f[0][0],f[0][1]+.12,f[0][2]],[f[1][0],f[1][1]+.12,f[1][2]],[0,f[1][1]+.1,f[1][2]],[0,f[0][1]+.1,f[0][2]],{two:true,col:.55})}
  for(let i=0;i<7;i++){const a=i/7*Math.PI,b=(i+1)/7*Math.PI;g.quad('phen',[Math.cos(a)*.9,.62+Math.sin(a)*.95,1.3],[Math.cos(b)*.9,.62+Math.sin(b)*.95,1.3],[Math.cos(b)*.9,.62+Math.sin(b)*.95,-1.5],[Math.cos(a)*.9,.62+Math.sin(a)*.95,-1.5],{two:true,s:1})}return g}
export function buNhin(){const g=new Geo();g.cyl('tre',0,-.3,0,.04,.035,2.0,5);g.cyl('tre',-.75,1.25,0,.03,.03,1.5,5,{rz:-1.5708});g.box('vai',0,.75,0,.52,.62,.2,{col:[.42,.36,.3]});for(const s of[-1,1]){g.box('vai',s*.5,1.08,0,.52,.26,.14,{col:[.4,.34,.28]});g.cyl('rom',s*.85,1.1,0,.08,.02,.22,5,{rz:-s*1.57})}g.cyl('rom',0,1.38,0,.15,.13,.3,7);g.cyl('non',0,1.58,0,.42,.02,.26,12);for(let i=0;i<6;i++)g.cyl('rom',(i-2.5)*.09,.42,0,.05,.03,.38,4);return g}
export function moMa(){const g=new Geo();g.cyl('coNen_',0,-.2,0,1.0,.55,.75,9,{bot:.7});g.box('xm',0,0,.95,.5,.7,.1,{col:.8});return g}
export function cauDa(){const g=new Geo();g.box('daong',0,-1.6,0,3.4,1.72,6.2,{top:'san',bot:.5});for(const s of[-1,1]){g.box('daong',s*1.62,.1,0,.22,.5,6,{col:.9});for(const z of[-2.9,2.9])g.box('daong',s*1.62,.1,z,.32,.8,.32)}for(const s of[-1,1])g.quad('toi_',[s*1.71,-1.6,s*1.1],[s*1.71,-1.6,-s*1.1],[s*1.71,-.35,-s*.7],[s*1.71,-.35,s*.7],{col:.1,two:true});return g}
export function ghe(){const g=new Geo();g.box('go',0,.3,0,2.4,.06,.28,{col:1.1});for(const x of[-1,1])g.box('go',x,0,0,.08,.3,.24);return g}
export function mayChieu(){const g=new Geo();g.box('go',0,0,0,.9,.8,.6,{col:.8});g.box('son',0,.8,0,.34,.44,.6,{col:[.35,.42,.38]});g.cyl('dong',0,1.05,.3,.09,.11,.24,8,{rx:1.57});for(const z of[-.16,.2])g.cyl('son',.2,1.35,z,.24,.24,.04,12,{rz:1.57,col:.3});return g}
