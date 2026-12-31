// Bộ dựng khối: gom mặt theo chất liệu, có màu đỉnh để giả bóng ố chân tường
import * as THREE from '../vendor/three.module.js';
// chất liệu là một bức tranh/biển chữ: trải vừa khít một mặt
export const FIT=new Set(['anh','hoanhPhi','bienChua','tranhCa','giayKhen','lich','bienLang','bienHTX','bienDiem','bienKho','khauHieu','a_tranhGa','a_tranhTuong']);
// cỡ thật của ô chất liệu so với s: viên gạch 22 cm, viên ngói 16 cm, tấm ván 14 cm
const CO={gach:.54,daong:.6,ngoi:.65,san:.55,go:.6,rom:.6,phen:.62};
const V=new THREE.Vector3(),N=new THREE.Matrix3();
export class Geo{
  constructor(){this.m={};this.M=new THREE.Matrix4();this.st=[]}
  _(k){return this.m[k]??={p:[],n:[],u:[],c:[]}}
  push(x=0,y=0,z=0,ry=0,s=1,rx=0,rz=0){this.st.push(this.M.clone());const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),sc=typeof s==='number'?new THREE.Vector3(s,s,s):new THREE.Vector3(...s);this.M.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),q,sc));return this}
  pop(){this.M=this.st.pop();return this}
  v(k,p,n,uv,c){const o=this._(k);V.set(...p).applyMatrix4(this.M);o.p.push(V.x,V.y,V.z);N.getNormalMatrix(this.M);V.set(...n).applyMatrix3(N).normalize();o.n.push(V.x,V.y,V.z);o.u.push(uv[0],uv[1]);o.c.push(c[0],c[1],c[2])}
  tri(k,a,b,c,ua,ub,uc,n,ca=[1,1,1],cb=ca,cc=ca){if(!n){const e=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],f=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]]}const nn=Array.isArray(n[0])?n:[n,n,n];this.v(k,a,nn[0],ua,ca);this.v(k,b,nn[1],ub,cb);this.v(k,c,nn[2],uc,cc)}
  // a,b dưới; c,d trên (ngược chiều kim đồng hồ). s: số mét mỗi ô chất liệu
  quad(k,a,b,c,d,{s=2,col=1,bot,uv,n,two=false}={}){const L=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);s*=CO[k]||1;const U=L(a,b)/s,W=L(a,d)/s;const t=uv||(FIT.has(k)?[[0,0],[1,0],[1,1],[0,1]]:[[0,0],[U,0],[U,W],[0,W]]);const f=x=>typeof x==='number'?[x,x,x]:x;const top=f(col),lo=f(bot??col);
    this.tri(k,a,b,c,t[0],t[1],t[2],n&&[n[0],n[1],n[2]],lo,lo,top);this.tri(k,a,c,d,t[0],t[2],t[3],n&&[n[0],n[2],n[3]],lo,top,top);
    if(two){this.tri(k,c,b,a,t[2],t[1],t[0],null,top,lo,lo);this.tri(k,d,c,a,t[3],t[2],t[0],null,top,top,lo)}return this}
  // hộp đặt trên mặt y
  box(k,x,y,z,w,h,d,{ry=0,s=2,col=1,bot,top=k,skipB=true}={}){this.push(x,y,z,ry);const a=w/2,b=d/2,o={s,col,bot:bot??(typeof col==='number'?col*.78:col.map(v=>v*.78))};
    this.quad(k,[-a,0,b],[a,0,b],[a,h,b],[-a,h,b],o);this.quad(k,[a,0,-b],[-a,0,-b],[-a,h,-b],[a,h,-b],o);this.quad(k,[a,0,b],[a,0,-b],[a,h,-b],[a,h,b],o);this.quad(k,[-a,0,-b],[-a,0,b],[-a,h,b],[-a,h,-b],o);
    this.quad(top,[-a,h,b],[a,h,b],[a,h,-b],[-a,h,-b],{s,col});if(!skipB)this.quad(k,[-a,0,-b],[a,0,-b],[a,0,b],[-a,0,b],{s,col:.5});return this.pop()}
  cyl(k,x,y,z,r0,r1,h,n=8,{s=1,col=1,bot,cap=true,open=false,rx=0,rz=0}={}){this.push(x,y,z,0,1,rx,rz);s*=CO[k]||1;const f=v=>typeof v==='number'?[v,v,v]:v,C=f(col),B=f(bot??(typeof col==='number'?col*.8:col));
    for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,A=[Math.sin(a),Math.cos(a)],D=[Math.sin(b),Math.cos(b)],ua=i/n*Math.max(1,Math.round(6.28*r0/s)),ub=(i+1)/n*Math.max(1,Math.round(6.28*r0/s));
      const p=[A[0]*r0,0,A[1]*r0],q=[D[0]*r0,0,D[1]*r0],u=[D[0]*r1,h,D[1]*r1],w=[A[0]*r1,h,A[1]*r1],na=[A[0],(r0-r1)/h,A[1]],nb=[D[0],(r0-r1)/h,D[1]];
      this.tri(k,p,q,u,[ua,0],[ub,0],[ub,h/s],[na,nb,nb],B,B,C);if(r1>.001)this.tri(k,p,u,w,[ua,0],[ub,h/s],[ua,h/s],[na,nb,na],B,C,C);
      if(cap&&r1>.001)this.tri(k,[0,h,0],w,u,[.5,.5],[.5+A[0]*.5,.5+A[1]*.5],[.5+D[0]*.5,.5+D[1]*.5],[0,1,0],C);
      if(open)this.tri(k,q,p,u,[ub,0],[ua,0],[ub,h/s],null,B.map(v=>v*.5),B.map(v=>v*.5),C.map(v=>v*.6)),this.tri(k,u,p,w,[ub,h/s],[ua,0],[ua,h/s],null,C.map(v=>v*.6),B.map(v=>v*.5),C.map(v=>v*.6))}return this.pop()}
  // tán lá: tấm phẳng, pháp tuyến toả từ tâm tán
  card(k,x,y,z,w,h,ry,rx=0,rz=0,cen=[0,0,0],col=1,base=.5){this.push(x,y,z,ry,1,rx,rz);const I=this.M.clone();this.st.push(this.M);const P=[[-w/2,-h*base,0],[w/2,-h*base,0],[w/2,h*(1-base),0],[-w/2,h*(1-base),0]].map(p=>{V.set(...p).applyMatrix4(I);return[V.x,V.y,V.z]});this.M=new THREE.Matrix4();V.set(...cen).applyMatrix4(this.st[this.st.length-2]);const c=[V.x,V.y,V.z];
    const nn=P.map(p=>{const q=[p[0]-c[0],p[1]-c[1]+.35*h,p[2]-c[2]];const l=Math.hypot(...q)||1;return q.map(v=>v/l)});const uv=[[0,0],[1,0],[1,1],[0,1]],f=v=>[v,v,v],lo=f(col*.72),hi=f(col);
    this.tri(k,P[0],P[1],P[2],uv[0],uv[1],uv[2],[nn[0],nn[1],nn[2]],lo,lo,hi);this.tri(k,P[0],P[2],P[3],uv[0],uv[2],uv[3],[nn[0],nn[2],nn[3]],lo,hi,hi);this.M=this.st.pop();return this.pop()}
  // mái hai dốc: sống mái dọc trục x
  gable(k,w,d,y0,y1,{oz=0,thick=.12,s=2,under='toi_',col=1,sag=0}={}){const a=w/2,f=d/2+oz,b=-d/2+oz;const seg=sag?4:1;
    for(let i=0;i<seg;i++){const x0=-a+w*i/seg,x1=-a+w*(i+1)/seg,Y=x=>y1-sag*(1-Math.pow(x/a,2)),E=x=>y0-sag*.5*(1-Math.pow(x/a,2));
      this.quad(k,[x0,E(x0),f],[x1,E(x1),f],[x1,Y(x1),oz],[x0,Y(x0),oz],{s,col,bot:col*.85});this.quad(k,[x1,E(x1),b],[x0,E(x0),b],[x0,Y(x0),oz],[x1,Y(x1),oz],{s,col,bot:col*.85});
      this.quad('go',[x1,E(x1)-thick,f],[x0,E(x0)-thick,f],[x0,Y(x0)-thick,oz],[x1,Y(x1)-thick,oz],{s,col:.4});this.quad('go',[x0,E(x0)-thick,b],[x1,E(x1)-thick,b],[x1,Y(x1)-thick,oz],[x0,Y(x0)-thick,oz],{s,col:.4});
      this.quad(k,[x0,E(x0)-thick,f],[x1,E(x1)-thick,f],[x1,E(x1),f],[x0,E(x0),f],{s,col:.6})}
    for(const x of[-a,a]){const q=[[x,y0-thick,f],[x,y0,f],[x,y1,oz],[x,y1-thick,oz]],r=[[x,y0-thick,b],[x,y0,b],[x,y1,oz],[x,y1-thick,oz]];this.quad(k,...q,{s,col:.6,two:true});this.quad(k,...r,{s,col:.6,two:true})}return this}
  // mái đình chùa: bốn mái, góc đao cong
  hip(k,w,d,rw,y0,h,{curl=.9,s=2,pw=1.35,col=1,n=10}={}){const a=w/2,b=d/2,r=rw/2,m=5;
    const side=(E,R,fl)=>{for(let i=0;i<n;i++)for(let j=0;j<m;j++){const P=(iu,jv)=>{const u=iu/n*2-1,v=jv/m,e=E(u),q=R(u);return[e[0]+(q[0]-e[0])*v,y0+h*Math.pow(v,pw)+curl*Math.pow(1-v,3)*Math.pow(Math.abs(u),4),e[1]+(q[1]-e[1])*v]};const A=P(i,j),B=P(i+1,j),C=P(i+1,j+1),D=P(i,j+1),L=w/s,uv=[[i/n*L,j/m*2],[(i+1)/n*L,j/m*2],[(i+1)/n*L,(j+1)/m*2],[i/n*L,(j+1)/m*2]];this.quad(k,A,B,C,D,{uv,col:col*(.8+.25*(j+1)/m),bot:col*(.8+.25*j/m)});this.quad('go',B,A,D,C,{s,col:.34})}};
    side(u=>[u*a,b],u=>[u*r,0]);side(u=>[-u*a,-b],u=>[-u*r,0]);side(u=>[a,-u*b],()=>[r,0]);side(u=>[-a,u*b],()=>[-r,0]);
    this.box('xm',0,y0+h-.05,0,rw+.3,.28,.26,{col:.75});for(const x of[-1,1]){this.box('xm',x*(r+.12),y0+h+.1,0,.22,.5,.2,{col:.7});for(const z of[-1,1])this.box('xm',x*(a+.02),y0+curl-.05,z*(b+.02),.2,.34,.2,{col:.7,ry:.78})}return this}
  add(o){for(const k in o.m){const s=o.m[k],d=this._(k);for(let i=0;i<s.p.length/3;i++){V.set(s.p[i*3],s.p[i*3+1],s.p[i*3+2]).applyMatrix4(this.M);d.p.push(V.x,V.y,V.z);N.getNormalMatrix(this.M);V.set(s.n[i*3],s.n[i*3+1],s.n[i*3+2]).applyMatrix3(N).normalize();d.n.push(V.x,V.y,V.z)}d.u.push(...s.u);d.c.push(...s.c)}return this}
  build(){const r={};for(const k in this.m){const o=this.m[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(o.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(o.c,3));r[k]=g}return r}
  mesh(mats,{cast=true,recv=true}={}){const G=new THREE.Group(),b=this.build();for(const k in b){const m=new THREE.Mesh(b[k],mats[k]||mats.xm);m.castShadow=cast;m.receiveShadow=recv;G.add(m)}return G}
}
