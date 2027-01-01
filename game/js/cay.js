// Cây cối: khung cành mọc dần về phía ánh sáng (space colonization), tán là từng chùm lá thật.
// Mỗi loài có bản gần và bản xa (xa=true): bản xa ít cành, chùm lá to hơn.
import {Geo} from './geo.js';
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const {sin,cos,hypot,sqrt,max,min,PI}=Math,TAU=PI*2;
const cong=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],tru=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],don=a=>{const l=hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},cheo=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],cham=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

// ống uốn theo đường p[], bán kính r[]; u quấn quanh, v dọc thân
export function than(g,k,p,r,{n=8,s=.9,col=[1,1,1],v0=0,mui=0,song=0,mau}={}){const m=p.length;if(m<2)return;let T=don(tru(p[1],p[0])),N=Math.abs(T[1])>.95?[1,0,0]:don(cheo(T,[0,1,0]));const vong=[];let v=v0;
  for(let i=0;i<m;i++){const t=don(tru(p[min(i+1,m-1)],p[max(i-1,0)]));N=don(cong(N,t,-cham(N,t)));const B=cheo(t,N);if(i)v+=hypot(...tru(p[i],p[i-1]))/s;vong.push({p:p[i],N,B,t,r:r[i],v})}
  const W=max(1,Math.round(TAU*r[0]/s)),P=(q,j)=>{const a=j/n*TAU,c=cos(a),d=sin(a),e=q.r*(1+(song?mui*sin(a*song+q.v*.7)*min(1,q.r/r[0]):0));return[[q.p[0]+(q.N[0]*c+q.B[0]*d)*e,q.p[1]+(q.N[1]*c+q.B[1]*d)*e,q.p[2]+(q.N[2]*c+q.B[2]*d)*e],[q.N[0]*c+q.B[0]*d,q.N[1]*c+q.B[1]*d,q.N[2]*c+q.B[2]*d]]};
  for(let i=0;i<m-1;i++){const a=vong[i],b=vong[i+1],ca=mau?mau(i/(m-1),i):col,cb=mau?mau((i+1)/(m-1),i+1):col;for(let j=0;j<n;j++){const A=P(a,j),B=P(a,j+1),C=P(b,j+1),D=P(b,j),u=j/n*W,w=(j+1)/n*W;g.tri(k,A[0],B[0],C[0],[u,a.v],[w,a.v],[w,b.v],[A[1],B[1],C[1]],ca,ca,cb);if(b.r>1e-3)g.tri(k,A[0],C[0],D[0],[u,a.v],[w,b.v],[u,b.v],[A[1],C[1],D[1]],ca,cb,cb)}}}

// chùm lá: tấm cong phồng ra ngoài, gốc chùm ở mép dưới ảnh. h: hướng vươn, o: mặt quay ra
export function chum(g,k,c,h,o,w,cao,{col=1,mau=[1,1,1],tam,cong_=.22,goc=.5,m=2,toi=.62}={}){const H=don(h);let O=don(cong(o,H,-cham(o,H)));const S=cheo(H,O),V=[];for(let j=0;j<=m;j++)for(let i=0;i<=m;i++){const u=i/m,v=j/m,a=u-.5,b=v-goc,z=-cong_*w*((a*2)**2*.6+(max(0,b)*1.6)**2*.7);const p=[0,1,2].map(q=>c[q]+S[q]*a*w+H[q]*b*cao+O[q]*(z+cong_*w*.35));const nn=tam?don(cong(don(tru(p,tam)),O,.35)):don(cong(O,S,a*.9));const cl=col*(toi+(1-toi)*v);V.push([p,[u,v],nn,mau.map(q=>q*cl)])}
  for(let j=0;j<m;j++)for(let i=0;i<m;i++){const a=V[j*(m+1)+i],b=V[j*(m+1)+i+1],d=V[(j+1)*(m+1)+i],e=V[(j+1)*(m+1)+i+1];g.tri(k,a[0],b[0],e[0],a[1],b[1],e[1],[a[2],b[2],e[2]],a[3],b[3],e[3]);g.tri(k,a[0],e[0],d[0],a[1],e[1],d[1],[a[2],e[2],d[2]],a[3],e[3],d[3])}}

// mọc khung cành: trong(r) sinh điểm ánh sáng trong vòm tán
function moc(r,{goc=[[0,0,0]],huong=[0,1,0],cao,trong,so=260,buoc=.28,hut=2.2,an=.42,lac=.12,them=.0,vong=90}){const N=[];let cha=-1;const nut=(p,c)=>{N.push({p,c,con:0,d:[0,0,0],n:0});if(c>=0)N[c].con++;return N.length-1};
  cha=nut(goc[0],-1);for(let i=1;i<goc.length;i++)cha=nut(goc[i],cha);const A=[];while(A.length<so){const q=trong(r);if(q)A.push(q)}
  for(let e=0;e<vong&&A.length;e++){for(const q of N){q.d=[0,0,0];q.n=0}for(let i=A.length-1;i>=0;i--){const a=A[i];let b=-1,m=1e9;for(let j=0;j<N.length;j++){const q=N[j].p,x=q[0]-a[0],y=q[1]-a[1],z=q[2]-a[2],l=x*x+y*y+z*z;if(l<m){m=l;b=j}}if(m<an*an){A.splice(i,1);continue}if(m<hut*hut||e<8){const d=don(tru(a,N[b].p));N[b].d=cong(N[b].d,d);N[b].n++}}
    let moi=0;for(let j=N.length-1;j>=0;j--){const q=N[j];if(!q.n||q.con>3)continue;let d=don(q.d);d=don([d[0]+(r()-.5)*lac*2,d[1]+them+(r()-.5)*lac*2,d[2]+(r()-.5)*lac*2]);nut(cong(q.p,d,buoc),j);moi++}if(!moi)break}
  return N}
// bán kính theo tổng tiết diện cành con, rồi tách thành từng dải liền
function day(N,rNgon,rGoc,mu=2.2){for(const q of N){q.w=0;q.L=[]}for(let i=N.length-1;i>=0;i--){const q=N[i];if(!q.L.length)q.w=1;if(q.c>=0){N[q.c].w+=q.w;N[q.c].L.push(i)}}const W=N[0].w,k=Math.log(rGoc/rNgon)/Math.log(W);for(const q of N)q.r=rNgon*Math.pow(q.w,k);
  const ra=[],di=i=>{const p=[N[i].c>=0?N[N[i].c]:N[i]],o=[];if(N[i].c>=0)o.push({...p[0],r:N[i].r});let c=i;for(;;){o.push(N[c]);const L=N[c].L;if(!L.length)break;let b=L[0];for(const x of L)if(N[x].w>N[b].w)b=x;for(const x of L)if(x!==b)di(x);c=b}ra.push(o)};di(0);return ra}

// nhánh lá mọc quanh cành ngọn: vươn theo mặt tán, mặt lá quay ra ngoài và lên trên
function tanLa(g,N,r,{la,tam,R,co=1,mau=[1,1,1],moi=2,xa=false,day:dm=2,dk=1,goc=0,ru=.15}){const L=[];N.forEach((q,i)=>{if(q.w<=dm)L.push(i)});const buoc=xa?2:1,to=xa?1.7:1;
  for(let q=0;q<L.length;q+=buoc){const n=N[L[q]],ngoai=[(n.p[0]-tam[0])/R[0],(n.p[1]-tam[1])/R[1],(n.p[2]-tam[2])/R[0]],sau=min(1,hypot(...ngoai)),ra=don([ngoai[0],ngoai[1]+.18,ngoai[2]]);
    for(let e=0;e<(xa?2:moi);e++){const x=don([r()-.5,r()-.5,r()-.5]),t=don(cong(x,ra,-cham(x,ra))),o=don([ra[0]+(r()-.5)*.8,ra[1]+.25+(r()-.5)*.6,ra[2]+(r()-.5)*.8]),h=don([t[0]+ra[0]*1.05,t[1]*.7+ra[1]*.95-ru,t[2]+ra[2]*1.05]),s=co*to*(.78+r()*.44),lui=e?.12+r()*.30:0;
      const cl=dk*(.42+.62*Math.pow(sau,2.2))*(.84+.28*max(0,ra[1]))*(1-lui*.55)*(.9+r()*.2),v=r()<.10?[1.14,1.10,.74]:[1,1,1];chum(g,la,cong(cong(n.p,ra,-lui*1.1),h,-s*.12),h,o,s,s,{col:cl,mau:mau.map((c,i)=>c*v[i]),tam:cong(tam,[0,-R[1]*.5,0]),cong_:.17,goc,m:xa?1:2,toi:.80})}}}

const vom=(cx,cy,cz,R,Ry,duoi=-.35)=>r=>{const a=r()*TAU,y=r()*2-1,q=sqrt(1-y*y),k=Math.pow(r(),.42);if(y<duoi)return null;return[cx+cos(a)*q*R*k,cy+y*Ry*k,cz+sin(a)*q*R*k]};

// tán nhiều búi: hợp của mấy vòm nhỏ lệch nhau, có khe trời
const bui_=B=>r=>{const b=B[r()*B.length|0];return vom(b[0],b[1],b[2],b[3],b[4],-.45)(r)};

// nhãn: thân thấp, tán tròn dày
// tán nhìn xa: mỗi khối tán là vài tấm ảnh cả chùm lá (render sẵn bằng Blender), pháp tuyến toả từ tâm nên bóng đổ mềm như khối tròn
function tanXa(g,r,B,{la,tam,mau=[1,1,1],co=1,k=5,ru=.05,dk=1}){let y0=9e9,y1=-9e9;for(const b of B){y0=min(y0,b[1]-b[4]);y1=max(y1,b[1]+b[4])}
  for(const[x,y,z,rx,ry]of B){const a0=r()*TAU;for(let i=0;i<k;i++){const a=a0+i*2.4,d=i?rx*.52:0,cx=x+cos(a)*d,cz=z+sin(a)*d,cy=y+(i?(r()-.45)*ry*.75:0),nam=i%3===2,o=nam?don([cos(a)*.6,1,sin(a)*.6]):don([cos(a),.12+r()*.25,sin(a)]),h=nam?don([-cos(a),.5,-sin(a)]):don([(r()-.5)*.35,1,(r()-.5)*.35]),W=co*rx*(i?1.55:1.95)*(.88+r()*.24),H=co*min(ry*2.5,rx*1.7)*(i?.90:1.1)*(.9+r()*.2),v=max(0,min(1,(cy-y0)/(y1-y0||1)));
      chum(g,la,[cx-h[0]*H*.5,cy-h[1]*H*.5-ru,cz-h[2]*H*.5],h,o,r()<.5?W:-W,H,{col:dk*(.66+.42*v)*(.92+r()*.16),mau,tam:cong(tam,[0,-.5,0]),cong_:.10,goc:0,m:1,toi:.82})}}}
export function nhan(sd=10,xa=false){const g=new Geo(),r=rng(sd),ng=(r()-.5)*.25,R=[1.95+r()*.25,1.45+r()*.2],t=[ng*1.2,3.35,(r()-.5)*.3];const goc=[[0,-.25,0],[ng*.5,.2,.03],[ng*1.3+.05,.6,-.05],[ng*1.1-.03,.98,.02],[ng*1.6,1.32,.06]],B=[[t[0],t[1]+.45,t[2],1.25,1.15]];for(let i=0;i<6;i++){const a=i*1.047+r()*.6,d=1.0+r()*.42;B.push([t[0]+cos(a)*d,t[1]-.40+r()*.62,t[2]+sin(a)*d,.86+r()*.30,.72+r()*.26])}for(let i=0;i<3;i++){const a=i*2.094+r()*1.2,d=.5+r()*.3;B.push([t[0]+cos(a)*d,t[1]+.85+r()*.35,t[2]+sin(a)*d,.78+r()*.2,.62+r()*.2])}const N=moc(r,{goc,trong:bui_(B),so:xa?90:270,buoc:.24,hut:1.7,an:.36,lac:.26,them:.05});
  for(const o of day(N,.012,.17))if(xa?o[0].r>.06:o[0].r>.012||o.length>3)than(g,'vo',o.map(q=>q.p),o.map((q,i)=>q.r*(q.p[1]<.35&&o[0].c<0?1+(.35-q.p[1])*1.5:1)),{n:o[0].r>.1?(xa?6:10):o[0].r>.04?6:4,mui:.12,song:o[0].r>.1?5:0,mau:(v,i)=>{const y=o[i].p[1];const k=.62+.38*max(0,min(1,(3.2-y)/2));return[k*1.08,k*1.12,k*1.14]}});
  if(xa)tanXa(g,r,B,{la:'tanNhan',tam:t,co:1.10,dk:1.25,k:4});else tanXa(g,r,B,{la:'tanNhan',tam:t,co:.92,dk:.92,k:3}),tanLa(g,N,r,{la:'laNhan',tam:t,R,co:.80,mau:[1,1,.92],moi:3,xa,dk:1.12});return g}
// xoan: thân thẳng cao, tán thưa xoè tầng
export function xoan(sd=11,xa=false){const g=new Geo(),r=rng(sd),lx=(r()-.5)*.5,lz=(r()-.5)*.4,R=[1.95+r()*.3,1.05],t=[lx,5.35,lz];const goc=[];for(let i=0;i<=8;i++){const v=i/8;goc.push([lx*v*v*.8+sin(v*5+sd)*.09,-.25+v*3.55,lz*v*v*.8+cos(v*4)*.08])}const B=[[t[0]+.1,t[1]+.85,t[2],1.0,.55]];for(let i=0;i<8;i++){const a=i*2.4+sd+r()*.6,d=.55+.42*Math.sqrt(i+1)*(.85+r()*.3);B.push([t[0]+cos(a)*d,t[1]-.62+r()*.55+(1.75-d)*.55,t[2]+sin(a)*d,.60+r()*.34,.34+r()*.18])}
  const N=moc(r,{goc,trong:bui_(B),so:xa?80:150,buoc:.28,hut:2.0,an:.42,lac:.2,them:.03});
  for(const o of day(N,.011,.125))if(xa?o[0].r>.05:o[0].r>.011||o.length>3)than(g,'vo',o.map(q=>q.p),o.map((q,i)=>q.r*(q.p[1]<.3&&o[0].c<0?1+(.3-q.p[1])*1.2:1)),{n:o[0].r>.08?(xa?6:9):o[0].r>.035?6:4,mau:(v,i)=>{const k=.72+.28*max(0,min(1,(4.6-o[i].p[1])/2));return[k*1.16,k*1.18,k*1.18]}});
  if(xa)tanXa(g,r,B,{la:'tanXoan',tam:t,co:1.42,dk:1.2,ru:.15,k:4});else tanXa(g,r,B,{la:'tanXoan',tam:t,co:1.05,dk:.95,ru:.1,k:2}),tanLa(g,N,r,{la:'laXoan',tam:t,R,co:1.12,mau:[1.02,1.02,.90],moi:3,xa,dk:1.1,goc:.12,ru:.35});return g}
// đa đình làng: thân múi, bạnh rễ, cành ngang rất rộng, rễ phụ buông
export function cayDa(){const g=new Geo(),r=rng(21),n=56,m=26,ph=[];for(let i=0;i<9;i++)ph.push([i*.698+(r()-.5)*.25,.7+r()*.6,.10+r()*.07]);
  // múi thân: mỗi múi là một bướu gauss quanh vòng, càng xuống gốc càng nhô thành bạnh rễ
  const bk=(a,y)=>{const v=max(0,min(1,(y+.4)/4.6));let e=.80-.16*v+.22*Math.pow(1-v,5);for(const[c,s,w]of ph){let d=a-c-.35*sin(y*.6+c*3);d-=Math.round(d/TAU)*TAU;const x=Math.exp(-(d*d)/(2*w*w*(1+v*.9)));e+=x*s*(.36*(1-v*.25)+1.15*Math.pow(max(0,1-v*2.1),2.6))}return e+.03*sin(a*23+y*5)+.02*sin(a*41-y*9)};
  const Pp=(i,j)=>{const a=i/n*TAU,y=-.4+Math.pow(j/m,1.35)*4.9,e=bk(a,y);return[sin(a)*e,y,cos(a)*e]},Nn=(i,j)=>don(cheo(tru(Pp(i+.4,j),Pp(i-.4,j)),tru(Pp(i,min(m,j+.4)),Pp(i,max(0,j-.4))))),K=(i,j)=>{const a=i/n*TAU,y=Pp(i,j)[1],e=bk(a,y)-(bk(a-.16,y)+bk(a+.16,y))/2;const k=max(.34,min(1.08,.80+e*2.4))*(y<.1?.8:1);return[k,k*.98,k*.93]};
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],p=q.map(e=>Pp(...e)),nn=q.map(e=>Nn(...e)),c=q.map(e=>K(...e)),uv=q.map(([a,b])=>[a/n*6,Pp(a,b)[1]/1.5]);g.tri('vo',p[0],p[1],p[2],uv[0],uv[1],uv[2],[nn[0],nn[1],nn[2]],c[0],c[1],c[2]);g.tri('vo',p[0],p[2],p[3],uv[0],uv[2],uv[3],[nn[0],nn[2],nn[3]],c[0],c[2],c[3])}
  const tam=[0,6.4,0],R=[7.4,3.0],goc=[[0,2.6,0],[0,3.2,0],[.05,3.8,0],[.1,4.3,.05]];const N=moc(r,{goc,trong:r=>{const a=r()*TAU,k=sqrt(.02+r()*.98),y=r();const x=cos(a)*k*R[0]*(.86+.2*sin(a*3+1)),z=sin(a)*k*R[0]*(.9+.16*cos(a*2+.4)),d=1-k*k*.72;const u=.62*sin(x*1.15+.7)*cos(z*1.05-.4);return[x,5.0+y*3.6*d+.6*(1-k)+u*(.4+d),z]},so:620,buoc:.5,hut:3.2,an:.72,lac:.2,them:.02,vong:60});
  const dai=day(N,.022,.62);for(const o of dai)if(o[0].r>.03||o.length>3)than(g,'vo',o.map(q=>q.p),o.map(q=>q.r),{n:o[0].r>.25?12:o[0].r>.1?8:5,s:1.3,mui:.16,song:o[0].r>.12?4:0,mau:(v,i)=>{const k=.66+.2*(1-v);return[k,k,k*.96]}});
  tanLa(g,N,r,{la:'laDa',tam,R:[R[0]*1.02,R[1]*1.25],co:1.45,mau:[1,1,.94],moi:4,dk:1.1,goc:.07});
  // rễ phụ: chùm sợi mảnh buông từ cành ngang, vài rễ đã cắm đất thành cột
  const ng=N.filter(q=>q.r>.07&&q.r<.34&&hypot(q.p[0],q.p[2])>1.9);let cot=0;for(let i=0;i<ng.length;i++){const q=ng[(i*7)%ng.length],D=hypot(q.p[0],q.p[2]);if(cot<7&&D>2.3&&D<4.6&&r()<.30){cot++;const y0=q.p[1],x0=q.p[0],z0=q.p[2],P=[],B=[],R0=.045+r()*.055;for(let k=0;k<=9;k++){const v=k/9;P.push([x0+sin(v*4+i)*.10*(1-v)*v*4,y0-(y0+.3)*v,z0+cos(v*3+i)*.10*(1-v)*v*4]);B.push(R0*(.8+.25*v+(v>.88?1.6*(v-.88)*8:0)))}than(g,'vo',P,B,{n:6,s:.8,col:[1.02,.98,.90],mui:.18,song:3});for(let e=0;e<3;e++){const a=r()*TAU,P2=P.map((p,k)=>[p[0]+cos(a+k*.9)*R0*1.1,p[1],p[2]+sin(a+k*.9)*R0*1.1]);than(g,'vo',P2,B.map(b=>b*.36),{n:4,s:.8,col:[1.1,1.04,.94]})}continue}
    if(r()<.5){const sl=2+(r()*4|0);for(let e=0;e<sl;e++){const L=.7+r()*2.1,x0=q.p[0]+(r()-.5)*.35,z0=q.p[2]+(r()-.5)*.35,a=r()*TAU,P=[],B=[];for(let k=0;k<=4;k++){const v=k/4;P.push([x0+sin(v*3+a)*.05*v,q.p[1]-L*v,z0+cos(v*3+a)*.05*v]);B.push((.010+r()*.004)*(1-.75*v))}than(g,'vo',P,B,{n:3,s:.6,col:[1.15,1.05,.92]})}}}
  // bạnh rễ bò nổi trên đất
  for(let i=0;i<ph.length;i++){const a0=ph[i][0],P=[],B=[],L=1.4+r()*1.9;let a=a0;for(let k=0;k<=9;k++){const v=k/9,d=1.55+L*v;a+=(r()-.5)*.13;P.push([sin(a)*d,.16*(1-v)*(1-v)-.03-.07*v+.02*sin(k*2),cos(a)*d]);B.push(.17*(1-v*.86)*ph[i][1])}than(g,'vo',P,B,{n:7,s:1.1,col:[.82,.80,.74]})}
  return g}

// tre: bụi 18–24 thân có đốt, ngọn cong la đà
const abs_=Math.abs,H_=P=>P.at(-1)[1]-P[0][1];
export function tre(sd=12,xa=false){const g=new Geo(),r=rng(sd),n=xa?8:19;for(let i=0;i<n;i++){const a=r()*TAU,d=Math.pow(r(),.6)*.72,H=5.0+r()*2.4,b=a+(r()-.5)*1.4,nga=.32+r()*.62+d*.35,m=xa?5:12,P=[],B=[],R0=.034+r()*.014,k0=.76+r()*.4,vang=r()<.22;
    for(let k=0;k<=m;k++){const v=k/m,o=nga*Math.pow(v,2.5)*2.6;P.push([cos(a)*d+cos(b)*o,-.15+H*(v-.27*Math.pow(v,5)*(.45+nga)),sin(a)*d+sin(b)*o]);B.push(R0*(1-.80*v))}
    than(g,'tre',P,B,{n:xa?4:6,mau:v=>{const q=k0*(.80+.24*v);return vang?[q*1.32,q*1.10,q*.72]:[q*.92,q,q*.70]}});
    if(!xa)for(let k=1;k<15;k++){const v=k/16,j=v*m,q=j|0,f=j-q,p=P[q].map((x,e)=>x+(P[q+1][e]-x)*f),R1=(B[q]+(B[q+1]-B[q])*f);than(g,'tre',[[p[0],p[1]-.012,p[2]],[p[0],p[1],p[2]],[p[0],p[1]+.014,p[2]]],[R1*1.02,R1*1.24,R1*1.0],{n:6,col:[k0*1.1,k0*1.06,k0*.82]})}
    // chùm lá rủ dọc nửa trên thân: làm bụi tre rậm
    const tai=v=>{const j=min(m-.001,max(0,v)*m),q=j|0,f=j-q;return P[q].map((x,c)=>x+(P[q+1][c]-x)*f)};for(const[v0,v1,W0]of[[.26,.62,1.25],[xa?.30:.46,.80,xa?1.35:1.10],[.68,.98,.78],[.84,1.05,.50]].slice(xa?1:0)){const S=xa?2:3,W=W0*(.82+r()*.4),a0=r()*PI,kk=(.78+r()*.34),vg=r()<.14?[1.12,1.04,.70]:[.95,1,.84];for(let e=0;e<2;e++){const a=a0+e*PI/2+(r()-.5)*.5,sx=cos(a),sz=sin(a),lat=r()<.5,H=[];for(let y=0;y<=S;y++){const v=v0+(v1-v0)*y/S,p=tai(min(1,v));if(v>1)p[1]+=(v-1)*H_(P);const c=kk*(.58+.50*v);H.push([-1,0,1].map(u=>{const q=[p[0]+sx*u*W*.5,p[1]-abs_(u)*W*.10,p[2]+sz*u*W*.5];return[q,[lat?.5-u*.5:.5+u*.5,y/S],don([q[0]*1.1-sz*.25,.55+v*.5,q[2]*1.1+sx*.25]),vg.map(z=>z*c)]}))}
      for(let y=0;y<S;y++)for(let x=0;x<2;x++){const A=H[y][x],B_=H[y][x+1],C=H[y+1][x],D=H[y+1][x+1];g.tri('tanTre',A[0],B_[0],D[0],A[1],B_[1],D[1],[A[2],B_[2],D[2]],A[3],B_[3],D[3]);g.tri('tanTre',A[0],D[0],C[0],A[1],D[1],C[1],[A[2],D[2],C[2]],A[3],D[3],C[3])}}}
    const L=xa?3:11;for(let e=0;e<L;e++){const v=.30+.70*Math.pow((e+.6*r())/L,.8),j=min(m-.01,v*m),q=j|0,f=j-q,p=P[q].map((x,c)=>x+(P[q+1][c]-x)*f),aa=r()*TAU,s=(xa?1.75:1.12)*(.75+r()*.5),h=don([cos(aa)*.8+cos(b)*.35,.55-r()*.55,sin(aa)*.8+sin(b)*.35]),o=don([r()-.5+h[0]*.3,.9,r()-.5+h[2]*.3]),sau=.62+.42*v;chum(g,'laTre',p,h,o,s,s,{col:sau*(.85+r()*.3),mau:r()<.2?[1.2,1.1,.62]:[1,1,.86],tam:[0,2.2,0],goc:.30,cong_:.26,m:xa?1:2,toi:.85})}}return g}

// một tàu lá dài cong xuống, gập chữ V. ảnh nằm ngang: gốc bên trái
function tau(g,k,p,a,len,L,W,{doc=6,v:gap=.35,ru=.9,col=1,mau=[1,1,1],xoan_=0,bep=.0}={}){let x=0,y=0,t=len;const D=[],S=[-sin(a),0,cos(a)];for(let i=0;i<=doc;i++){D.push([x,y,t]);t-=ru/doc*(.5+i/doc);x+=cos(t)*L/doc;y+=sin(t)*L/doc}
  const Q=(i,s)=>{const[x,y,t]=D[i],v=i/doc,w=W/2*s,xo=xoan_*v,cs=cos(gap)*cos(xo*s),up=Math.abs(w)*sin(gap)*(1-.6*v)+w*sin(xo),nx=-sin(t),ny=cos(t);return[p[0]+cos(a)*(x+nx*up)+S[0]*w*cs,p[1]+y+ny*up,p[2]+sin(a)*(x+nx*up)+S[2]*w*cs]},Nr=(i,s)=>{const t=D[i][2];return don([cos(a)*-sin(t)-S[0]*s*sin(gap)*.8,cos(t)+.25,sin(a)*-sin(t)-S[2]*s*sin(gap)*.8])};
  for(let i=0;i<doc;i++)for(const s of[-1,1]){const u0=i/doc,u1=(i+1)/doc,A=Q(i,0),B=Q(i+1,0),C=Q(i+1,s),E=Q(i,s),c=v=>mau.map(q=>q*col*(.72+.28*v)),e=.5+.5*s,uv=[[u0,.5],[u1,.5],[u1,e],[u0,e]],n=[Nr(i,0),Nr(i+1,0),Nr(i+1,s),Nr(i,s)],V=[A,B,C,E],o=s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2];for(let q=0;q<6;q+=3)g.tri(k,V[o[q]],V[o[q+1]],V[o[q+2]],uv[o[q]],uv[o[q+1]],uv[o[q+2]],[n[o[q]],n[o[q+1]],n[o[q+2]]],c(u0),c(u1),c(u1))}}

// cau: thân mảnh có ngấn, bẹ xanh, tàu lá cong, buồng quả
export function cau(sd=8,xa=false){const g=new Geo(),r=rng(sd),nx=(r()-.5)*.5,nz=(r()-.5)*.4,P=[],B=[],m=xa?5:11;for(let i=0;i<=m;i++){const v=i/m;P.push([nx*v*v,-.2+v*5.1,nz*v*v]);B.push((.082-.022*v)*(v<.05?1.5:v<.12?1.16:1))}than(g,'cau',P,B,{n:xa?5:9,s:1.1,mau:v=>[.86+.1*v,.86+.1*v,.80+.1*v]});
  const t=P[m];than(g,'laXanh',[[t[0],t[1]-.05,t[2]],[t[0],t[1]+.10,t[2]],[t[0],t[1]+.45,t[2]],[t[0]*1.01,t[1]+.78,t[2]]],[.066,.088,.072,.035],{n:xa?5:9,mau:v=>[.72+.2*v,1.0,.50]});
  const n=xa?8:11;for(let i=0;i<n;i++){const a=i*2.4+r()*.3,h=i/n;tau(g,'laCau',[t[0]*1.01,t[1]+.62+.16*h,t[2]],a,.15+1.15*h+r()*.12,1.75+r()*.35,1.0,{doc:xa?3:7,v:.5,ru:1.15+r()*.5-.3*h,col:.80+.28*h+r()*.1,xoan_:(r()-.5)*.6,mau:[.95,1,.82]})}
  if(!xa){for(let e=0;e<2;e++){const a=r()*TAU;for(let i=0;i<9;i++){const b=a+(r()-.5)*1.1,L=.28+r()*.26;const p0=[t[0]+cos(b)*.07,t[1]-.02,t[2]+sin(b)*.07],p1=[t[0]+cos(b)*(.10+L*.5),t[1]-.03-L*.25,t[2]+sin(b)*(.10+L*.5)],p2=[t[0]+cos(b)*(.12+L*.62),t[1]-.08-L*.9,t[2]+sin(b)*(.12+L*.62)];than(g,'laXanh',[p0,p1,p2],[.008,.006,.004],{n:3,col:[1.1,1,.5]});for(let q=0;q<4;q++){const v=.35+q*.2,c=cong(p1,tru(p2,p1),v),d=(q%2?1:-1)*.024;than(g,'laXanh',[[c[0]+d,c[1]-.03,c[2]],[c[0]+d,c[1]-.012,c[2]],[c[0]+d,c[1]+.016,c[2]],[c[0]+d,c[1]+.030,c[2]]],[.004,.019,.018,.003],{n:6,col:e?[1.5,.85,.28]:[.72,1,.42]})}}}}
  return g}

// chuối: bụi ba bốn thân giả, lá rộng rủ, lá khô úa, buồng chuối có bắp
export function chuoi(sd=9,xa=false){const g=new Geo(),r=rng(sd);const cay=(x,z,h,n,buong)=>{const lx=(r()-.5)*.22,lz=(r()-.5)*.22,P=[],B=[],m=xa?3:7;for(let i=0;i<=m;i++){const v=i/m;P.push([x+lx*v*v,-.1+v*(h+.05),z+lz*v*v]);B.push((.135-.065*v)*(h/2.3*.4+.6)*(i?1:1.18))}than(g,'laXanh',P,B,{n:xa?5:10,mui:.05,song:3,mau:v=>{const k=.72+.34*v;return[k*(1.24-.28*v),k*1.04,k*(.55+.05*v)]}});const t=P[m];
    // bẹ khô ôm thân
    if(!xa)for(let i=0;i<4;i++){const a=r()*TAU,y=h*(.25+r()*.55),q=.135*(h/2.3*.4+.6);than(g,'rom',[[x+cos(a)*q*.8,y+.35,z+sin(a)*q*.8],[x+cos(a)*(q+.03),y+.1,z+sin(a)*(q+.03)],[x+cos(a)*(q+.05),y-.3,z+sin(a)*(q+.05)]],[.012,.026,.008],{n:4,col:[.62,.46,.32]})}
    for(let i=0;i<n;i++){const v=i/n,a=i*2.4+r()*.5+sd,L=(1.25+r()*.45)*(h/2.3*.45+.6)*(1-.12*v),y=t[1]-.12+.16*v,len=.45+.85*v+r()*.12;const c=[t[0]+cos(a)*.05,y,t[2]+sin(a)*.05],e=[t[0]+cos(a)*(.05+cos(len)*.32),y+sin(len)*.32,t[2]+sin(a)*(.05+cos(len)*.32)];than(g,'laXanh',[c,e],[.030,.020],{n:xa?3:6,col:[.95,1.05,.55]});tau(g,'laChuoi',e,a,len-.05,L,.62+r()*.14,{doc:xa?3:8,v:.34,ru:1.05+r()*.8-.35*v,col:.84+.22*v+r()*.1,xoan_:(r()-.5)*.9,mau:r()<.16?[1.18,1.02,.62]:[1,1,.86]})}
    // lá non cuốn
    if(!xa)than(g,'laXanh',[[t[0],t[1]-.1,t[2]],[t[0]+.02,t[1]+.35,t[2]],[t[0]+.05,t[1]+.85,t[2]+.02]],[.035,.030,.004],{n:7,col:[1.12,1.35,.52]});
    // lá già khô rủ sát thân
    for(let i=0;i<(xa?1:3);i++){const a=r()*TAU;tau(g,'laChuoi',[t[0]+cos(a)*.08,t[1]-.18-r()*.25,t[2]+sin(a)*.08],a,-.55,.85+r()*.35,.36,{doc:xa?2:5,v:.7,ru:1.0,col:.72,xoan_:r()*1.6,mau:[1.45,.92,.50]})}
    if(buong&&!xa){const a=r()*TAU,C=[t[0]+cos(a)*.1,t[1]-.02,t[2]+sin(a)*.1],D=[t[0]+cos(a)*.42,t[1]+.02,t[2]+sin(a)*.42],E=[t[0]+cos(a)*.50,t[1]-.35,t[2]+sin(a)*.50],F=[E[0]+cos(a)*.02,E[1]-.55,E[2]];than(g,'laXanh',[C,D,E,F],[.028,.026,.022,.012],{n:6,col:[.95,1,.5]});for(let k=0;k<6;k++){const y=E[1]+.10-k*.085;for(let q=0;q<9;q++){const b=q/9*TAU+k*.4,R1=.045,p0=[E[0]+cos(b)*R1*.5,y,E[2]+sin(b)*R1*.5],p1=[E[0]+cos(b)*.105,y+.012,E[2]+sin(b)*.105],p2=[E[0]+cos(b)*.125,y+.085,E[2]+sin(b)*.125];than(g,'laXanh',[p0,p1,p2],[.012,.018,.005],{n:5,col:[1.05,1.22,.42]})}}than(g,'son',[[F[0],F[1]+.02,F[2]],[F[0],F[1]-.05,F[2]],[F[0],F[1]-.13,F[2]],[F[0],F[1]-.22,F[2]]],[.014,.048,.040,.004],{n:9,col:[.26,.06,.10]})}};
  cay(0,0,2.25,xa?7:9,true);cay(.62+r()*.15,.34,1.55,xa?5:7);cay(-.48,.56+r()*.1,.95,xa?4:6);if(sd%2)cay(-.35,-.62,1.9,xa?5:8);return g}

// bụi dâm bụt
export function bui(sd=5,xa=false){const g=new Geo(),r=rng(sd),n=xa?3:7;for(let i=0;i<n;i++){const a=i*2.4+r()*.4,d=i?.16+r()*.22:0,s=1.12+r()*.35;chum(g,'bui',[cos(a)*d,-.12+(i?0:.05),sin(a)*d],don([cos(a)*d*1.3,1,sin(a)*d*1.3]),[cos(a+1.1*(i%2)),.15,sin(a+1.1*(i%2))],s*1.1,s,{col:.84+r()*.22,tam:[0,-.1,0],goc:0,cong_:.16,m:xa?1:2,toi:.6})}return g}
export function coCao(sd=6,xa=false){const g=new Geo(),r=rng(sd),n=xa?3:6;for(let i=0;i<n;i++){const a=i*1.13+r()*.5,d=.1+r()*.42,s=1.25+r()*.6;chum(g,'co',[cos(a*2.1)*d,-.08,sin(a*2.1)*d],don([cos(a)*.18,1,sin(a)*.18]),[cos(a),.1,sin(a)],s,s*1.1,{col:.88+r()*.2,tam:[0,-.6,0],goc:0,cong_:.14,m:xa?1:2,toi:.7})}return g}
