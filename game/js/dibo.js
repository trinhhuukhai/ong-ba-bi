// Dáng đi: bàn chân bám đất đúng tốc độ (không trượt), chạm gót, lăn bàn chân, bật mũi; hông xoay, hạ, đưa sang chân trụ; vai và tay đánh ngược lại.
// Pha p: 0 là lúc gót trái chạm đất, .5 là gót phải. Chân tính ngược từ vị trí cổ chân (hai khúc), nên gối tự gập đúng.
import * as THREE from '../vendor/three.module.js';
import {clamp,lerp,smooth} from './util.js';
const {sin,cos,sqrt,atan2,acos,PI,min,max,abs,hypot}=Math,VT=PI*2;
// b sải, nhun nhún, lac lắc hông, tay đánh tay, gap gối khuỵu, nguoi chúi người, mo mũi chân xoay ra, rong hai chân rộng, nhac nhấc chân
const K0={b:1,nhun:1,lac:1,tay:1,gap:0,nguoi:0,mo:.10,rong:1,nhac:1};
const KIEU={
  ti:{nhun:1.1,tay:1.05,mo:.07},him:{nhun:1,tay:.85,lac:1.15,b:.95,mo:.06},
  teo:{nhun:1.3,tay:1.3,lac:1.1,b:1.04},suu:{nhun:1.2,tay:1.25},dan:{nhun:1.15,tay:1.15},co:{nhun:1.3,tay:1.2,lac:1.25,b:.95},bi:{b:.9,nhun:1.35,lac:1.6,tay:1.25,rong:1.3,mo:.13},
  ba:{b:.74,nhun:.55,lac:1.4,tay:.55,gap:.24,nguoi:.07,mo:.17,nhac:.7,rong:1.15},lang:{b:.66,nhun:.45,lac:1.3,tay:.4,gap:.30,nguoi:.09,mo:.22,nhac:.6,rong:1.25},
  truong:{lac:1.1,tay:1.1,mo:.20,rong:1.25,nhun:.9},lam:{lac:1.2,tay:.8,nhun:.85,mo:.15,b:.96},ban:{mo:.13},
  babi:{b:.92,nhun:1.25,lac:2,tay:.6,gap:.20,mo:.20,rong:1.45,nhac:.9},ba45:{b:.9,gap:.14,lac:1.2,tay:.7,nguoi:.05},nhai:{b:.9,gap:.1,tay:.7}};
for(const k in KIEU)KIEU[k]={...K0,...KIEU[k]};
// số đo chân lấy từ bộ xương
function soDo(J){const X=J.H.xuong,h=J.H.h,o={};for(const s of['L','R']){const l=X['l'+s],k=X['k'+s],f=X['f'+s],a=[k[0]-l[0],k[1]-l[1],k[2]-l[2]],b=[f[0]-k[0],f[1]-k[1],f[2]-k[2]];
    o[s]={o:[l[0]-X.hip[0],l[1]-X.hip[1],l[2]-X.hip[2]],a:hypot(a[1],a[2]),b:hypot(b[1],b[2]),al:atan2(-a[2],-a[1]),be:atan2(-b[2],-b[1]),x0:a[0]+b[0],f:[f[0],f[2]-X.hip[2]]};J['l'+s].rotation.order='YZX'}
  o.a=o.L.a;o.b=o.L.b;o.L0=o.a+o.b;o.c=X.fL[1];o.hb=.036*h;o.fb=.082*h;o.z=X.hip[2];return Object.assign(o,{p:0,w:0,r:0,v:0,S:1})}
const voi=(D,g)=>sqrt(D.a*D.a+D.b*D.b+2*D.a*D.b*cos(g));          // tầm với khi gối gập g
// cổ chân so với hông ở pha p: x trước sau, y cao, t góc bàn chân (dương là nhón gót)
function ban(D,K,p,O){p-=Math.floor(p);const{be,A,th,tt,r,S}=D;let x,t,n=0;
  if(p<be){const u=p/be;x=A*(1-2*u);t=u<.17?-th*(1-smooth(u/.17)):u>.50?tt*Math.pow((u-.50)/.50,lerp(1.9,1.35,r)):0}
  else{const u=(p-be)/(1-be),m=-S*(1-be)*.55,u2=u*u,u3=u2*u;x=-A*(2*u3-3*u2+1)+m*(D.quay?0:1)*(u3-2*u2+u)+A*(3*u2-2*u3)+m*(D.quay?0:1)*(u3-u2);t=tt*(1-smooth(u/lerp(.52,.62,r)))-th*smooth((u-.60)/.40);n=sin(PI*Math.pow(u,lerp(.72,.66,r)))*D.nh}
  x-=D.sh;const c=D.c,C=cos(t),s=sin(t);if(t>0){O.y=c*C+D.fb*s;O.x=x+D.fb+c*s-D.fb*C}else{O.y=c*C-D.hb*s;O.x=x-D.hb+c*s+D.hb*C}O.y+=n;O.t=t;return O}
const F={L:{},R:{}},T0={},T1={},g={};
const nhip=(D,p)=>(1-cos(2*VT*(p-lerp(.03,D.be/2,D.r))))/2;       // nhịp nhún 0..1, hai lần mỗi chu kỳ
// độ cao hông: nền + biên độ, sao cho chân trước chạm đất gần thẳng mà không lúc nào phải với quá tầm
function caoHong(D,K){const d=voi(D,lerp(.13,.30,D.r)+K.gap),d2=d*d,h=T1,Q=[];for(let i=0;i<14;i++){const p=i/28;let m=9;for(const u of[p,p+.5]){const o=ban(D,K,u,T0);m=min(m,o.y+sqrt(max(.01,d2-o.x*o.x)))}Q.push(m)}
  let b=.075*D.L0;if(D.quay)b=.004;else{for(let i=0;i<14;i++){const s=nhip(D,i/28);if(s>.2)b=min(b,(Q[i]-Q[0])/s)}b=lerp(max(.012*D.L0,b)*min(1,.85*K.nhun),.058*D.L0,D.r)}
  let m=9;for(let i=0;i<14;i++)m=min(m,Q[i]-b*nhip(D,i/28));return m+b*nhip(D,D.p)}
// mỗi khung: cập nhật pha, trả các góc thân và tay; chân đặt sau bằng datChan
export function diBo(A,dt){const J=A.J,D=A.db??=soDo(J),K=KIEU[J.H.id]||K0,P=A.g.position;let v=0;
  if(A.path)D.v=v=A.vt||0;else if(A.fake){const d=D.px===undefined||dt<=0?0:hypot(P.x-D.px,P.z-D.pz)/dt;v=d>.04&&d<9?d:abs(A.fake);D.v=v=lerp(D.v||v,v,clamp(dt*12))}D.px=P.x;D.pz=P.z;
  // đứng xoay người: giậm chân tại chỗ mà quay
  let quay=0;if(v<=.05&&!A.fake&&/idle|carry|torch/.test(A.pose)){const q=abs(A.lech||0);if(q>(D.quay?.10:.45))quay=1}D.quay=quay;
  const di=v>.05||quay;if(di){if(D.w<.02){D.p=.31+(Math.random()<.5?.5:0);D.r=0}D.dung=0}else if(!D.dung&&D.w>0){D.dung=1;D.sau=F_x(D,K)}
  D.w=clamp(D.w+(di?dt*5:-dt*2.7));g.di=di&&!quay;g.w=D.w;yen(A,D,K,dt);if(!D.w){g.W=g.r=g.hx=g.hy=g.hz=g.tx=g.dy=0;themYen(D,1);return g}
  const L=D.L0+D.c*.5;if(quay){D.r=0;D.e=.35;D.S=.5*L;D.be=.64;D.A=.012;D.sh=0;D.th=.03;D.tt=.16;D.nh=L*.045;D.p+=dt*1.25;if(D.vh===undefined)D.vh=.2}else if(di){const vh=v/sqrt(9.81*L),R=smooth((vh-(A.run?.45:.66))/.14);D.r=clamp(D.r+clamp(R-D.r,-dt*4,dt*4));const r=D.r;D.vh=vh;D.S=L*lerp(2.22*Math.pow(vh,.55)*K.b,2.45*Math.pow(vh,.75),r);D.be=lerp(.62,clamp(.46-.10*vh,.26,.38),r);D.A=D.S*D.be/2;D.sh=D.A*lerp(.20,.38,r);const e=clamp(vh/.45,.35,1.15);D.e=e;D.th=lerp(.30,.05,r)*e*(1-K.gap);D.tt=lerp(.86,1.0,r)*e*(1-K.gap*.8);D.nh=L*lerp(.068*K.nhac*(.5+.5*e),.16*clamp(vh/1.1,.5,1.25),r);D.p+=dt*v/D.S}
  const{p,r,e}=D,W=smooth(D.w),q=VT*p,C=cos(q),s=sin(q);g.W=W;g.r=r;
  g.hy=lerp(.085,.13,r)*e*C*W;g.hz=-lerp(.045,.05,r)*K.lac*(.4+.6*e)*s*W;g.hx=-lerp(.017,.010,r)*K.lac*J.k*s*W;
  const vai=lerp(.075,.20,r)*e*K.tay;g.ty=-g.hy-vai*C*W;g.tz=-g.hz*.95+lerp(.012,.02,r)*K.lac*s*W;g.tx=(lerp(.035*e,.17,r)+K.nguoi+.012*cos(2*q-.6))*W;g.dy=vai*C*W*.9;g.dz=-(g.hz+g.tz)*.85;
  const a=lerp(.09+.24*e,.62,r)*K.tay,c1=cos(q-.2),ft=(1-cos(q-.55))/2,lu=lerp(.07,.06,r);g.aL=a*c1+lu;g.aR=-a*c1+lu;g.eL=-(lerp(.13,1.35,r)+lerp(.06+.20*e,.42,r)*ft);g.eR=-(lerp(.13,1.35,r)+lerp(.06+.20*e,.42,r)*(1-ft));g.zL=-.115+lerp(.07,.16,r)*ft;g.zR=.115-lerp(.07,.16,r)*(1-ft);g.co=.10*sin(q-.9);themYen(D,1-W);
  A.ph=q;return g}
// Đứng yên: dồn sức lên một chân, hông lệch, vai nghiêng ngược lại, chân kia chùng gối và chếch mũi; lâu lâu đổi chân. Mỗi người một thế
const DUNG=/^(idle|carry|torch|point|wave|cry|hug|fold|cover)$/,GIA=/^(ba|lang|babi|ba45)$/;
function yen(A,D,K,dt){const J=A.J,h=J.H.h;let Y=D.y;if(!Y){const r=()=>Math.random(),ph=r()<.5?1:-1,gia=GIA.test(J.H.id),be=h<1.4;Y=D.y={tr:ph,t:ph,h:r()*8,e:0,c:r()*9,lac:gia?.55:be?1.1:.9,L:{},R:{}};const tr=r()<.5?1:-1,dx=(gia?.012:.020)+r()*.008,dz=(gia?.016:.026)+r()*.016;for(const s of['L','R']){const sg=s==='L'?-1:1;Y[s].x=-sg*dx*h;Y[s].z=sg*tr*dz*h;Y[s].o=sg*((gia?.20:.16)+r()*.20+(sg*tr>0?.10:0))}Y.tay=[r()*.10-.03,r()*.10-.03,-.10-r()*.16,-.10-r()*.16]}
  Y.ok=DUNG.test(A.pose)&&!A.ngoi;Y.e=Y.ok?1:0;if((Y.h-=dt)<0){Y.h=7+Math.random()*10;Y.t=-Y.t*(.7+Math.random()*.3)/Math.max(.7,abs(Y.t))}Y.tr+=(Y.t-Y.tr)*clamp(dt*1.5);Y.c+=dt;Y.s=Y.tr*Y.lac+.06*sin(Y.c*.47)}
// cộng thế đứng vào các góc thân, hông; w: phần đứng yên
function themYen(D,w){const Y=D.y,s=Y.s,e=w*Y.e,k=D.L0;g.yen=e;g.tn=0;if(!e){if(!D.w)g.ty=g.tz=g.dz=0;return}if(!D.w)g.ty=g.tz=g.dz=0;g.hx+=s*.034*k*e;g.hz+=s*.058*e;g.hy+=-s*.055*e;g.ty+=(s*.075+.020*sin(Y.c*.31))*e;g.tz+=-(s*.098+.008*sin(Y.c*.61))*e;g.dz+=(s*.030)*e;g.tn=.018*abs(s)*e}
// cao hông khi đứng lệch: chân trụ gần thẳng, chân kia tự chùng
function hongYen(D,y0){const Y=D.y;if(!Y.ok)return y0;let m=9;const c=cos(g.hz),n=sin(g.hz);for(const s of['L','R']){const M=D[s],ox=M.o[0]*c-M.o[1]*n,oy=M.o[0]*n+M.o[1]*c,dx=g.hx+ox-(M.f[0]+Y[s].x),dz=M.o[2]-(M.f[1]+Y[s].z),R=(D.a+D.b)*.9965;m=min(m,D.c+sqrt(max(.01,R*R-dx*dx-dz*dz))-oy)}return min(y0,m)}
const F_x=(D,K)=>ban(D,K,D.p,T0).x<ban(D,K,D.p+.5,T1).x?'L':'R';
const QX=new THREE.Quaternion(),QZ=new THREE.Quaternion(),X1=new THREE.Vector3(1,0,0),Z1=new THREE.Vector3(0,0,1);
// đặt hông và hai chân; y0 là cao hông khi đứng yên
export function datChan(A,y0,dt){const J=A.J,D=A.db,K=KIEU[J.H.id]||K0,{p,r,be,w}=D,W=g.W,Y=D.y,ye=Y.e;if(w){ban(D,K,p,F.L);ban(D,K,p+.5,F.R)}else for(const o of[F.L,F.R]){o.x=o.t=0;o.y=D.c}y0=lerp(y0,hongYen(D,y0),ye);const yw=lerp(ye,1,W),xa=hypot(A.g.position.x-(D.qx??1e9),A.g.position.z-(D.qz??1e9))>.5;D.qx=A.g.position.x;D.qz=A.g.position.z;
  // cao hông: cao nhất có thể mà không chân nào phải duỗi quá tầm, cộng nhịp nhún (đi: cao lúc đứng một chân; chạy: cao lúc bay)
  const hong=w?caoHong(D,K):y0;
  // mặt đất dưới từng bàn chân: dốc đê, bậc thềm
  let doc=0;const w0=A.w;if(w0&&A.fy===undefined){const P=A.g.position,cy=cos(A.yaw),sy=sin(A.yaw),k=clamp(dt*16);for(const s of['L','R']){const ax=D[s].f[0]*.7,az=D[s].f[1]+F[s].x*W+Y[s].z*(1-W)*ye,X=P.x+ax*cy+az*sy,Z=P.z-ax*sy+az*cy,h=w0.h(X,Z),n=w0.ground(X,Z)-h;D['n'+s]=D.w<.1?n:lerp(D['n'+s]||0,n,k);D['d'+s]=clamp(h+D['n'+s]-P.y,-.30,.30)}
    if(w0.ground(P.x,P.z)-w0.h(P.x,P.z)<.03)doc=clamp(atan2(w0.h(P.x+sy*.2,P.z+cy*.2)-w0.h(P.x-sy*.2,P.z-cy*.2),.4),-.5,.5);doc=D.doc=lerp(D.doc||0,doc,clamp(dt*10))}else D.dL=D.dR=D.doc=0;
  D.dH=lerp(D.dH||0,min(0,D.dL,D.dR)*.8+max(0,min(D.dL,D.dR))*.6,xa?1:clamp(dt*9));
  const H=J.hip,hy=lerp(y0,hong,W)+D.dH*yw;H.position.set(g.hx,hy,D.z);H.rotation.set(0,g.hy,g.hz);
  for(const s of['L','R']){const M=D[s],o=F[s],sg=s==='L'?-1:1;let k=W;if(D.dung){k=D.sau===s?smooth((w-.42)/.58):smooth(w/.62);}
    const nh=D.dung?sin(PI*k)*.045*D.L0*min(1,abs(o.x)/(.2*D.L0)):0,mo=sg*K.mo*W+Y[s].o*(1-k)*ye,f0=M.f[0]+Y[s].x*ye,f1=M.f[1]+Y[s].z*ye*(1-k);
    // cổ chân trong hệ người
    const ax=lerp(f0,sg*lerp(.040,.022,r)*K.rong*J.k+(M.f[0]-sg*.040*J.k)*.45,k),ay=lerp(D.c,o.y,k)+nh+D['d'+s]*yw,az=f1+o.x*k,pt=o.t*k-doc*W;
    // về hệ hông rồi về hệ đùi (đã xoay mũi chân)
    let x=ax-g.hx,y=ay-hy,z=az;const hY=g.hy;let c=cos(-hY),n=sin(-hY);[x,z]=[x*c+z*n,-x*n+z*c];c=cos(-g.hz);n=sin(-g.hz);[x,y]=[x*c-y*n,x*n+y*c];x-=M.o[0];y-=M.o[1];z-=M.o[2];
    const ry=mo-hY;c=cos(-ry);n=sin(-ry);[x,z]=[x*c+z*n,-x*n+z*c];
    const Dd=sqrt(max(1e-4,x*x+y*y-M.x0*M.x0)),rz=atan2(x,-y)-atan2(M.x0,Dd),d=clamp(hypot(Dd,z),.2*D.L0,(M.a+M.b)*.9995),hg=atan2(-z,Dd);
    const ca=clamp((M.a*M.a+d*d-M.b*M.b)/(2*M.a*d),-1,1),ck=clamp((M.a*M.a+M.b*M.b-d*d)/(2*M.a*M.b),-1,1),th=hg-acos(ca),B=th+PI-acos(ck),l=th-M.al,kn=B-M.be-l;
    const a=A.a,du=1-W;J['l'+s].rotation.set(l+a['l'+s]*du,ry,rz);J['k'+s].rotation.x=kn+a['k'+s]*du;
    const f=J['f'+s].quaternion;f.setFromAxisAngle(X1,-(l+kn));f.multiply(QZ.setFromAxisAngle(Z1,-(rz+g.hz)));f.multiply(QX.setFromAxisAngle(X1,pt))}}
export const kieuDi=KIEU;
// Chống gậy tay phải: đầu gậy cắm xuống đất cùng nhịp chân trái, đứng yên trên đất rồi mới nhấc; tay tự co duỗi theo gậy
const YY=new THREE.Vector3(0,1,0),H=new THREE.Vector3(),D0=new THREE.Vector3(),V=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),r=new THREE.Vector3(),e=new THREE.Vector3(),c=new THREE.Vector3(),q=new THREE.Quaternion(),q2=new THREE.Quaternion(),Mi=new THREE.Matrix4(),KH=new THREE.Vector3(.62,-.45,-.65).normalize();
export function chongGay(A,st,dai){const J=A.J,G=A.g,k=J.k,D=A.db,w=D?D.w*D.w*(3-2*D.w):0,Ls=dai*k;let z=.30*k,y=0,hz=.335*k,hy=0;
  if(w){const u=D.p-Math.floor(D.p),{be}=D,Aa=D.A;let x;if(u<be)x=Aa*(1-2*u/be);else{const v=(u-be)/(1-be),s=v*v*(3-2*v);x=-Aa+2*Aa*s;y=sin(PI*v)*.085*k*w}z+=x*w;hz+=(x*.42+.02*k)*w}
  const tx=.315*k,hx=.285*k,cy=cos(A.yaw),sy=sin(A.yaw);
  if(A.w&&A.fy===undefined){const d=clamp(A.w.ground(G.position.x+tx*cy+z*sy,G.position.z-tx*sy+z*cy)-G.position.y,-.3,.3);A.dg=lerp(A.dg??d,d,.3);y+=A.dg}
  hy=y+sqrt(max(.1,Ls*Ls-(hz-z)*(hz-z)-(hx-tx)*(hx-tx)));
  J.tor.updateWorldMatrix(true,false);G.localToWorld(H.set(hx,hy,hz));G.localToWorld(D0.set(tx,y,z));Mi.copy(J.tor.matrixWorld).invert();
  // cổ tay = chỗ nắm trừ lòng bàn tay (lấy hướng khung trước)
  if(!A.gN){J.namG.updateWorldMatrix(true,false);A.gN=J.namG.getWorldPosition(new THREE.Vector3()).applyMatrix4(Mi).sub(J.wR.getWorldPosition(e).applyMatrix4(Mi))}V.copy(H).applyMatrix4(Mi).sub(A.gN).sub(J.aR.position);
  a.copy(J.eR.position);b.copy(J.wR.position);const C=a.y*b.y+a.z*b.z,E=a.y*b.z-a.z*b.y,h=hypot(C,E),d=clamp(V.length(),.25*(a.length()+b.length()),.992*(a.length()+b.length())),K=(d*d-a.lengthSq()-b.lengthSq())/2-a.x*b.x,th=atan2(E,C)+acos(clamp(K/h,-1,1));
  J.eR.rotation.set(-th,0,0);r.copy(b).applyQuaternion(J.eR.quaternion).add(a).normalize();V.normalize();q.setFromUnitVectors(r,V);
  e.copy(a).applyQuaternion(q);e.addScaledVector(V,-e.dot(V)).normalize();c.copy(KH).addScaledVector(V,-KH.dot(V)).normalize();const g=atan2(r.crossVectors(e,c).dot(V),e.dot(c));J.aR.quaternion.copy(q2.setFromAxisAngle(V,g).multiply(q));
  // cổ tay bẻ theo gậy, phần còn lại gậy tự nghiêng trong lòng tay
  c.copy(H).sub(D0).normalize();J.eR.updateWorldMatrix(true,false);J.eR.getWorldQuaternion(q).invert();V.copy(c).applyQuaternion(q);q2.setFromUnitVectors(J.nam.s,V);const o=2*acos(clamp(q2.w,-1,1));if(o>.7)q2.slerp(q.identity(),1-.7/o);J.wR.quaternion.copy(q2);
  J.namG.updateWorldMatrix(true,false);J.namG.getWorldPosition(H);A.gN.copy(H).applyMatrix4(Mi).sub(J.wR.getWorldPosition(e).applyMatrix4(Mi));J.namG.getWorldQuaternion(q).invert();st.quaternion.setFromUnitVectors(YY,V.copy(H).sub(D0).normalize().applyQuaternion(q))}
