// Bù nhìn giữ lúa: cọc tre, áo rách phơi mưa nắng, đầu bao tải nhồi rơm, nón mê, ống bơ treo tay. Mặt quay về +z.
import {Geo} from './geo.js';import {rng} from './util.js';
const {sin,cos,min,max,abs,PI,hypot}=Math,TAU=PI*2,mu=(x,a,b)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
// mặt lưới P(u,v), pháp tuyến tính từ mặt; hai mặt
export function luoi(g,k,P,nu,nv,mau,U=2,V=2){const N=(u,v)=>{const e=.006,a=P(u-e,v),b=P(u+e,v),c=P(u,max(0,v-e)),d=P(u,min(1,v+e)),p=b.map((q,i)=>q-a[i]),r=d.map((q,i)=>q-c[i]),n=[p[1]*r[2]-p[2]*r[1],p[2]*r[0]-p[0]*r[2],p[0]*r[1]-p[1]*r[0]],l=hypot(...n);if(l<1e-9)return v<.5?N(u+.013,v+.06):N(u+.013,v-.06);return n.map(q=>q/l)};
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>[a/nu,b/nv]),A=q.map(([a,b])=>P(a,b)),M=q.map(([a,b])=>N(a,b)),T=q.map(([a,b])=>[a*U,b*V]),C=q.map(([a,b])=>mau(a,b)),am=M.map(n=>n.map(x=>-x)),C2=C.map(c=>c.map(x=>x*.55));
    for(const[a,b,c]of[[0,1,2],[0,2,3]]){g.tri(k,A[a],A[b],A[c],T[a],T[b],T[c],[M[a],M[b],M[c]],C[a],C[b],C[c]);g.tri(k,A[c],A[b],A[a],T[c],T[b],T[a],[am[c],am[b],am[a]],C2[c],C2[b],C2[a])}}}
// túm rơm: nhiều cọng dẹt toả theo hướng d
export function tum(g,r,x,y,z,d,n,L,xoe=.35,c=1){for(let i=0;i<n;i++){const a=[d[0]+(r()-.5)*xoe*2,d[1]+(r()-.5)*xoe*2,d[2]+(r()-.5)*xoe*2],l=hypot(...a)||1,D=a.map(q=>q/l),ln=L*(.6+r()*.6),t=r()*TAU,w=.004+r()*.004,s=[cos(t)*w,sin(t)*w*.4,sin(t)*w],o=[x+(r()-.5)*.05,y+(r()-.5)*.04,z+(r()-.5)*.05],m=[o[0]+D[0]*ln*.55,o[1]+D[1]*ln*.55-.01,o[2]+D[2]*ln*.55],e=[o[0]+D[0]*ln,o[1]+D[1]*ln-.05*ln/.2*r(),o[2]+D[2]*ln],k=c*(.75+r()*.5),col=[k*1.02,k*.94,k*.76],v=r();
    const q=(p,h)=>[p[0]+s[0]*h,p[1]+s[1]*h,p[2]+s[2]*h],nn=[D[1]*.3,.8,D[2]*.3+.3];for(const f of[1,-1]){const A=q(o,1),B=q(o,-1),C=q(m,.8),E=q(m,-.8);const T=(a,b,c)=>f>0?g.tri('rom',a,b,c,[v,0],[v+.02,.1],[v,.2],nn,col):g.tri('rom',c,b,a,[v,.2],[v+.02,.1],[v,0],nn,col);T(A,B,C);T(B,E,C);T(C,E,e)}}}
export function buNhin(sd=0){const g=new Geo(),r=rng(40+sd*7),H=1.40,ng=[.02,-.05,.04][sd%3],ao=[[.50,.40,.31],[.34,.37,.42],[.44,.42,.36]][sd%3],f0=r()*9,nh=(a,k)=>sin(a*k+f0)+.6*sin(a*(k*2+1)+f0*2.3)+.35*sin(a*(k*4+3)+f0*.7);
  g.ong('treKho',[[ng*-.5,-.35,-.02],[0,.6,0],[ng,1.30,0],[ng*1.3,1.72,-.01]],[.030,.028,.026,.022],{n:8});g.ong('treKho',[[-.86,H-.03-ng,0],[-.3,H+.005,.012],[.3,H+.01,.012],[.86,H-.02+ng,0]],[.017,.020,.020,.016],{n:7});
  for(let i=0;i<4;i++)g.ong('rom',[[ng-.045,H-.03+i*.02,.03],[ng,H-.012+i*.012,.048],[ng+.045,H+.03-i*.02,.03]],.006,{n:4,col:[.8,.7,.52]});
  // thân áo: vai xuôi theo thanh ngang, xuống gấu thì rúm và rách tua
  const xe=u=>{const s=(u*23+sd*.37)%1;return .10*abs(sin(u*TAU*2.5+f0))+.12*(s<.5?s*2:2-s*2)*(.4+.6*abs(sin(u*TAU*3+1+f0)))};
  const than=(u,v)=>{const a=u*TAU,c=sin(a),s=cos(a),q=mu(v,0,.16),w=.075+(.225-.075)*q-.030*mu(v,.2,.55)+.055*mu(v,.55,1),d=.070+(.105-.070)*q-.012*mu(v,.25,.6)+.030*mu(v,.6,1),k=1+(.030+.10*v)*nh(a,3)*.6*mu(v,.08,.5),y=H+.055-.075*q*Math.pow(abs(c),1.4)-v*.78+xe(u)*mu(v,.80,1)+.012*nh(a,2)*v;return[ng+c*w*k+.010*nh(v*4+a,1)*v,y,s*d*k+.02*sin(v*5+a*2+f0)*v]};
  const ban=(u,v)=>.80+.24*sin(u*31+v*7+f0)*sin(v*17+u*9)-.34*mu(v,.72,1)-.14*mu(.2-v,0,.2);luoi(g,'vaiTho',than,46,16,(u,v)=>ao.map((c,i)=>c*ban(u,v)*(1+(i===0?.10:i===2?-.10:0)*mu(v,.5,1))),3,3);
  // miếng vá, hàng cúc
  for(const[u0,v0,w,h,c]of[[.045,.52,.055,.16,[.62,.55,.42]],[.90,.30,.045,.12,[.30,.30,.36]]])luoi(g,'vaiTho',(u,v)=>{const p=than(u0+(u-.5)*w*2,v0+(v-.5)*h),q=than(u0,v0),n=[p[0]-ng,0,p[2]],l=hypot(...n)||1;return[p[0]+n[0]/l*.006,p[1],p[2]+n[2]/l*.006]},5,4,(u,v)=>c.map(x=>x*(.85+.2*sin(u*9+v*5))),.6,.6);
  for(let i=0;i<3;i++){const p=than(.004,.20+i*.17);g.cyl('son',p[0],p[1],p[2]+.004,.008,.008,.004,8,{rx:1.57,col:[.10,.09,.08]})}
  // tay áo rủ khỏi thanh ngang
  for(const s of[-1,1]){const L=s>0?.80:.72,sag=.15+r()*.05,f1=r()*9,ta=(u,v)=>{const a=u*TAU,c=cos(a),x=.15+(L-.15)*v+(v>.9?.05*sin(a*7+f1)+.03*sin(a*13):0),yy=H+.02-.022*v+s*ng*v,duoi=.085+(sag-.085)*Math.pow(v,1.3)+.018*sin(v*11+f1)+.010*sin(a*5+v*6),z=sin(a)*(.075-.022*v)*(1-.35*max(0,-c))+.012*sin(v*13+a*3+f1);return[s*x+ng*(1-v),c>0?yy+c*.040:yy+c*duoi,z]};
    luoi(g,'vaiTho',s>0?(u,v)=>ta(1-u,v):ta,22,13,(u,v)=>{const k=(.82+.2*sin(u*17+v*13+f1))*(1-.32*mu(v,.8,1));return ao.map(c=>c*k*.97)},1.4,2);tum(g,r,s*(L+.01),H-.035+s*ng,0,[s,-.28,0],46,.24,.42,1.05);tum(g,r,s*(L+.02),H-.05+s*ng,.01,[s*.5,-1,0],22,.20,.30,.9)}
  // rơm lòi ở cổ, gấu, ngực
  tum(g,r,ng,H+.06,.02,[0,.35,.5],30,.13,.8);tum(g,r,ng,H+.06,-.02,[0,.2,-.6],16,.13,.8);for(let i=0;i<9;i++){const a=i/9*TAU+r(),p=than(a/TAU%1,.93);tum(g,r,p[0]*.8,p[1]+.04,p[2]*.8,[sin(a)*.3,-1,cos(a)*.3],12,.26,.25,.85)}
  // đầu: bao tải nhồi rơm buộc cổ bằng lạt, mặt chấm than
  const dy=H+.075,dau=(u,v)=>{const a=u*TAU,t=v*PI,R=sin(t),y=-cos(t),k=1+.035*nh(a+y,2)*R+(v<.22?.05*sin(a*9)*mu(.22-v,0,.2):0);return[ng*1.3+sin(a)*(.112*R+(v<.12?.030:0))*k,dy+.125+y*.132,cos(a)*(.108*R+(v<.12?.030:0))*k+.006]};
  luoi(g,'vaiTho',dau,26,14,(u,v)=>{const k=(.80+.20*sin(u*40+v*22)*sin(v*31))*(.72+.28*mu(v,.05,.5));return[.86*k,.74*k,.53*k]},2.4,1.8);g.ong('rom',Array.from({length:13},(_,i)=>{const a=i/12*TAU;return[ng*1.3+sin(a)*.050,dy+.010+.006*sin(a*2),cos(a)*.050+.006]}),.008,{n:5,col:[.62,.50,.34]});
  const cham=(u,v,ru,rv,lech=0)=>luoi(g,'vaiTho',(a,b)=>{const t=a*TAU,q=b*(1+.16*sin(t*3+lech)+.1*sin(t*5)),p=dau((u+cos(t)*q*ru+1)%1,v+sin(t)*q*rv),n=[p[0]-ng*1.3,p[1]-dy-.125,p[2]],l=hypot(...n)||1;return p.map((x,i)=>x+n[i]/l*.0035)},14,2,()=>[.035,.030,.028],.3,.3);
  cham(.070,.565,.030,.050,sd);cham(-.066,.580,.026,.056,sd+2);for(let i=-3;i<=3;i++){const a=.018*i*1.35,c=(.33+.012*abs(i)*(sd===1?-1:1)+.006*(i%2))+.010;cham(a,c,.0045,.030,i)}cham(0,.345,.082,.006,1);
  // nón mê thủng, vành sứt
  {const x=ng*1.9,y=dy+.185,q=sd===1?.10:-.05;const non=(u,v)=>{const a=u*TAU,R=.315*(1-v)+.004,sut=v<.05?1-.10*max(0,sin(a*3+f0))-.05*abs(sin(a*11)):1,h=.235*v+.012*sin(a*2+f0)*(1-v);return[x+sin(a)*R*sut+h*q,y+h-sin(a)*R*q*1.2,cos(a)*R*sut*1.0-.004]};luoi(g,'nonMe',non,34,7,(u,v)=>{const k=(.66+.16*sin(u*57)+.10*sin(u*23+v*9))*(.86+.2*v);return[k*.92,k*.86,k*.74]},4,1.2)}
  // ống bơ treo tay kêu lách cách
  {const x=sd%2?-.66:.68,y=H-.40;g.ong('rom',[[x,H-.02,.02],[x+.01,H-.2,.025],[x,y+.10,.02]],.0028,{n:4});g.cyl('dong',x,y,.02,.036,.036,.098,14,{col:[.62,.55,.48]})}
  return g}
export const BU_NHIN=[0,1,2].map(i=>()=>buNhin(i));
