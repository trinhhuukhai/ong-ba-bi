// Vật dụng dán ảnh Codex vẽ (assets/do). Chất liệu tên a_<ảnh>, tạo trong world.js. Thiếu ảnh nào thì món đó trở về bản vẽ bằng mã.
import {ASSETS} from './textures.js';
const TAU=Math.PI*2,{sin,cos,hypot,min,max,floor,abs}=Math;
export const co=k=>!!(k==='tranhTuong'?ASSETS.art.tranh_tuong:ASSETS.do[k]);
const bam=(x,y,z=0)=>{const s=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-floor(s)};
// tấm ảnh đứng, mặt quay về +z, chân ở y. u, v: phần ảnh lấy
export const tam=(g,k,x,y,z,w,h,{u=[0,1],v=[0,1],col=1,bot=.84,ry=0}={})=>{g.push(x,y,z,ry);g.quad('a_'+k,[-w/2,0,0],[w/2,0,0],[w/2,h,0],[-w/2,h,0],{uv:[[u[0],v[0]],[u[1],v[0]],[u[1],v[1]],[u[0],v[1]]],col,bot});return g.pop()};
// tấm ảnh nằm, mặt quay lên; đầu ảnh về phía -z
export const nam=(g,k,x,y,z,w,d,{ry=0,col=1,two=false}={})=>{g.push(x,y,z,ry);g.quad('a_'+k,[-w/2,0,d/2],[w/2,0,d/2],[w/2,0,-d/2],[-w/2,0,-d/2],{uv:[[0,0],[1,0],[1,1],[0,1]],col,two});return g.pop()};
// vòm tròn nhìn từ trên xuống: R bán kính, H cao ở tâm (âm là lõm). ảnh chiếm q phần khung
export function vom(g,k,x,y,z,R,H,{n=30,m=7,mu=2.2,q=.95,col=1,rx=0,ry=0,rz=0,trong=0}={}){g.push(x,y,z,ry,1,rx,rz);
  const P=(i,j)=>{const r=i/m,a=j/n*TAU;return[sin(a)*r*R,H*(1-Math.pow(r,mu)),cos(a)*r*R]},U=(i,j)=>{const r=i/m*q/2,a=j/n*TAU;return[.5+sin(a)*r,.5-cos(a)*r]},N=(i,j)=>{const r=max(i/m,.01),a=j/n*TAU,s=H*mu*Math.pow(r,mu-1)/R,l=hypot(s,1);return[sin(a)*s/l,1/l,cos(a)*s/l]};
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=[i+1,j],b=[i+1,j+1],c=[i,j+1],d=[i,j],f=(...p)=>g.tri('a_'+k,...p.map(t=>P(...t)),...p.map(t=>U(...t)),p.map(t=>N(...t)),...p.map(()=>[col,col,col]));f(a,b,c);if(i)f(a,c,d);
    if(trong){const e=(...p)=>g.tri('a_'+k,...p.map(t=>{const w=P(...t);return[w[0],w[1]-.004,w[2]]}),...p.map(t=>U(...t)),p.map(t=>N(...t).map(v=>-v)),...p.map(()=>[trong,trong,trong]));e(c,b,a);if(i)e(d,c,a)}}
  return g.pop()}
// chiếu cói in hoa: phủ ảnh lên trên tấm chiếu cũ
export function chieu(g,x,y,z,w,d,{col=1,ry=0,s=1.1}={}){g.box('chieu',x,y,z,w,.012,d,{s,col,ry});if(co('chieuHoa')){const doc=d>=w;nam(g,'chieuHoa',x,y+.0145,z,doc?w:d,doc?d:w,{ry:ry+(doc?0:Math.PI/2),col})}return g}
// chăn con công gấp bốn, đặt cuối giường
export function chan(g,x,y,z,w,d,h,ry=0){if(!co('chanCong'))return g;const n=16,m=12,L=3;for(let t=0;t<L;t++){g.push(x+.012*(t-1),y+h*t/L*.94,z+.014*(t%2),ry+.03*(t-1));const hh=h/L*1.12,P=(i,j,s)=>{const u=i/n*2-1,v=j/m*2-1,e=Math.pow(max(0,(1-u**6)*(1-v**6)),.38);return[u*w/2*(1-.035*v*v),hh/2+s*e*hh/2*(1+.10*sin(u*5+t)*cos(v*4)),v*d/2*(1-.03*u*u)]},N=(p,s)=>{const a=p[0]/(w/2),b=p[2]/(d/2),l=hypot(a**5*1.4,.9,b**5*1.4);return[a**5*1.4/l,s*.9/l,b**5*1.4/l]};
    for(const s of[1,-1])for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=s>0?[[i,j],[i,j+1],[i+1,j+1],[i+1,j]]:[[i+1,j],[i+1,j+1],[i,j+1],[i,j]],p=q.map(([a,b])=>P(a,b,s)),c=(s>0?1:.55)*(t<L-1?.82:1);g.quad('a_chanCong',...p,{uv:q.map(([a,b])=>[.04+.92*a/n,.98-.62*b/m-(s<0?.1:0)]),n:p.map(v=>N(v,s)),col:c,bot:c})}g.pop()}return g}
// tủ áo hai cánh có gương mờ
export function tuAo(g,x,y,z,ry=0,w=1.02,h=1.70,d=.48){g.push(x,y,z,ry);for(const s of[-1,1])for(const t of[-1,1])g.vat('go',s*(w/2-.05),0,t*(d/2-.05),.065,.12,.065,{col:.62});g.vat('go',0,.10,-.01,w,h-.16,d-.03,{col:.72,s:1.1});tam(g,'tuAo',0,.115,d/2-.022,w-.03,h-.19);g.vat('go',0,h-.075,.005,w+.09,.045,d+.05,{col:.92,b:.012,s:1.1});g.vat('go',0,h-.035,-.02,w+.02,.035,d-.03,{col:.7});return g.pop()}
// mâm cơm đậy lồng bàn
export function mamCom(g,x,y,z,ry=0){if(!co('mamNhom'))return g;g.push(x,y,z,ry);const R=.255;g.tien('thau',0,0,0,[[R*.90,0],[R*.97,.006],[R,.020],[R*1.01,.022],[R*.985,.021]],{n:36,col:[.66,.70,.74]});vom(g,'mamNhom',0,.010,0,R,-.004,{q:.955,m:3});
  const bat=(a,b,r,c)=>{g.tien('su',a,.008,b,[[0,.004],[r*.5,0],[r*.55,.010],[r*.92,.034],[r,.044]],{n:20});g.tien('su',a,.008,b,[[r*.96,.044],[r*.9,.036],[r*.8,.026],[0,.024]].reverse(),{n:20,col:c})};bat(-.09,-.06,.075,[.30,.40,.12]);bat(.10,-.05,.080,[.62,.42,.20]);bat(.01,.10,.062,[.78,.60,.30]);bat(-.12,.09,.050,[.40,.12,.05]);for(const s of[0,1])g.ong('treKho',[[.13+s*.012,.030,.08],[.02+s*.02,.040,.21]],.0028,{n:5,m:1});
  if(co('longBan')){vom(g,'longBan',0,.012,0,.285,.165,{m:10,n:36,mu:2.6,trong:.55});g.ong('treKho',Array.from({length:30},(_,i)=>[sin(i/30*TAU)*.284,.016,cos(i/30*TAU)*.284]),.006,{n:6,m:2,kin:true,col:.95})}return g.pop()}
// quạt nan: đan hai mặt, cán xuôi về +z
export function quatNan(g,x,y,z,ry=0,rx=0){if(!co('quatNan'))return g;g.push(x,y,z,ry,1,rx);nam(g,'quatNan',0,.007,0,.40,.40,{two:true});g.ong('treKho',[[0,.007,.075],[0,.009,.185]],.0062,{n:7,m:2,col:.95});return g.pop()}
// xô nhôm móp, quai sắt
export function xoNhom(g,x,y,z,ry=0,{nuoc=true}={}){const k=co('xoNhom')?'a_xoNhom':'thau',o=co('xoNhom')?{anh:[3,.0,1]}:{col:[.6,.64,.68]};g.push(x,y,z,ry);g.tien(k,0,0,0,[[.102,0],[.106,.006],[.146,.262]],{n:30,meo:.012,...o});g.tien('thau',0,0,0,[[.146,.258],[.152,.262],[.152,.270],[.145,.272]],{n:30,col:[.62,.66,.70]});g.tien(k,0,0,0,[[.104,.02],[.145,.268]],{n:26,trong:true,...o,...(o.anh?{col:.45}:{})});if(nuoc)g.tien('nuoc_',0,.205,0,[[.134,0],[0,.0005]],{n:24});else g.tien('thau',0,.012,0,[[.104,0],[0,.0005]],{n:20,col:[.30,.32,.34]});
  g.ong('dong',Array.from({length:9},(_,i)=>{const a=i/8*Math.PI;return[cos(a)*.150,.262+sin(a)*.045,sin(a)*.140]}),.0032,{n:5,m:2,col:.9});return g.pop()}
// vò đất nung
export function voDat(g,x,y,z,k=1){if(!co('voDat'))return g;const p=[[.085,0],[.095,.008],[.150,.10],[.178,.19],[.172,.27],[.125,.345],[.088,.372],[.086,.392],[.104,.408],[.106,.420],[.094,.424]];g.tien('a_voDat',x,y,z,p.map(q=>[q[0]*k,q[1]*k]),{n:30,meo:.012,anh:[3,0,1]});return g.tien('men',x,y,z,[[.150,.25],[.086,.37],[.094,.424]].map(q=>[q[0]*k,q[1]*k]),{n:22,trong:true,col:[.35,.20,.14]})}
// tờ giấy kẹo đỏ nhàu
export function giayKeo(g,S=.17){const n=7,H=(i,j)=>{const u=i/n*2-1,v=j/n*2-1;return .004+.020*bam(i,j,3)+.016*max(0,u*v)+.018*max(0,abs(u+v*.3)-.75)},P=(i,j)=>[(i/n-.5)*S+(bam(i,j,1)-.5)*.007,H(i,j),(j/n-.5)*S+(bam(i,j,2)-.5)*.007];for(let i=0;i<n;i++)for(let j=0;j<n;j++){const q=[[i,j+1],[i+1,j+1],[i+1,j],[i,j]],c=.86+.28*bam(i,j,5);g.quad('a_giayKeo',...q.map(([a,b])=>P(a,b)),{uv:q.map(([a,b])=>[.03+.94*a/n,.97-.94*b/n]),col:c,bot:c,two:true})}return g}
