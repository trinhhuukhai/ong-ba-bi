// Nhân vật: người, ông Ba Bị, trâu, gà, chó... dựng bằng khối, cử động bằng tay
import {aoToi,quaiBen,gayTre,quaiVai} from './aotoi.js';import * as THREE from '../vendor/three.module.js';import {canvasTex,ASSETS} from './textures.js';import {clamp,lerp,angLerp,smooth} from './util.js';import {person as dung,nonMe} from './people.js';import {hinhMieng} from './khauhinh.js';import {napVat,coVat,dungVat} from './vat.js';import {coNguoi,dungNguoi,doiMat,camDuoc,camDen} from './nguoi.js';
const mat=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o}),cache={};const M=c=>cache[c]??=mat(c);
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,typeof m==='number'?M(m):m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;return o};
// chi tròn hai đầu; đầu người thon cằm
const limb=(a,b,h,n=12)=>{const P=[];for(let i=0;i<=4;i++){const t=i/4*1.5708;P.push(new THREE.Vector2(Math.max(.0001,Math.sin(t)*a),Math.cos(t)*a*.9))}for(let i=1;i<6;i++){const t=i/6;P.push(new THREE.Vector2(a+(b-a)*t+Math.sin(t*3.14)*a*.05,-h*t))}for(let i=0;i<=4;i++){const t=i/4*1.5708;P.push(new THREE.Vector2(Math.max(.0001,Math.cos(t)*b),-h-Math.sin(t)*b*.7))}return new THREE.LatheGeometry(P.reverse(),n)};
const lathe=(L,z=1,n=18)=>new THREE.LatheGeometry(L.map(p=>new THREE.Vector2(p[0],p[1])),n).scale(1,1,z);
const egg=(g,r)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const d=Math.max(0,-y/r),k=1-.23*Math.pow(d,1.7);x*=k*.93;z*=(z>0?1-.10*d:k)*.98;p.setXYZ(i,x,y*1.13,z)}g.computeVertexNormals();return g};
const cap=(r0,r1,h,n=8)=>{const g=new THREE.CylinderGeometry(r1,r0,h,n,1);g.translate(0,-h/2,0);return g};
export function person(o={}){const{G,J}=(coNguoi(o.id)&&dungNguoi(o.id,o))||dung(o),A=new Actor(G,J,o);A.faces=J.faces;if(o.bent)A.bent=o.bent;return A}
export class Actor{
  constructor(G,J,o){this.g=G;this.J=J;this.o=o;this.pose=o.pose||'idle';this.ph=Math.random()*6;this.sp=0;this.path=null;this.talk=0;this.bent=0;this.yaw=0;this.a={};this.vis=true}
  get p(){return this.g.position}
  at(x,z,ry=0,y){this.g.position.set(x,y??(this.w?this.w.ground(x,z):0),z);this.yaw=this.g.rotation.y=ry;this.fy=y;this.path=null;this.sp=0;this.want=undefined;this.g.rotation.order='YXZ';this.g.rotation.x=this.g.rotation.z=0;return this}
  face(x,z){this.want=Math.atan2(x-this.p.x,z-this.p.z);return this}
  walk(pts,speed=1.4,run=false){this.path=pts.map(p=>[...p]);this.spd=speed;this.run=run;this.fy=undefined;return new Promise(r=>this.done=r)}
  stop(){this.path=null;this.sp=0;this.done?.();this.done=null}
  // khuôn mặt vẽ ngoài: thuong, cuoi, so, buon, noi
  useFaces(id){if(this.J.moi)return this.setFace('thuong');const F=ASSETS.face,o={};for(const e of['thuong','cuoi','so','buon','noi'])if(F[id+'_'+e])o[e]=F[id+'_'+e];if(o.thuong&&this.J.face){this.fid=id;o.ngoai=1;this.faces=o;this.setFace('thuong')}return this}
  setFace(e){this.expr=e;if(this.J.moi){doiMat(this.J,e);return this}const my=ASSETS.mieng[this.fid+'_'+e]??ASSETS.mieng[this.fid+'_thuong'];if(this.J.mU&&this.faces?.ngoai)this.J.mU.mD.value=my?my-.6906:0;if(this.faces){const m=this.J.face.material,t=this.faces[e]||this.faces.thuong;if(m.map!==t){m.map=t;m.needsUpdate=true}}return this}
  // môi khớp giọng: loi = {kh: khẩu hình, now: ()=>giây đã phát}
  mieng(dt,t){const N=this.J.moi,U=N?this.mo??={mO:{value:0},mR:{value:0},mW:{value:0},mB:{value:0}}:this.J.mU;let O=0,R=0,W=0;if(this.loi){const p=hinhMieng(this.loi.kh,this.loi.now());if(p)[O,R,W]=p;else this.loi=null}else if(this.pose==='cry'){O=.28+Math.sin(t*9)*.1;W=.5}
    const k=clamp(dt*30);U.mO.value=lerp(U.mO.value,O,k);U.mR.value=lerp(U.mR.value,R,k);U.mW.value=lerp(U.mW.value,W+(this.expr==='cuoi'&&!N?.55:0),k);if(this.J.rau)this.J.rau.position.y=-U.mO.value*.009;
    this.chop=(this.chop??Math.random()*3)-dt;if(this.chop<-.17)this.chop=(Math.random()<.18?.12:1.6)+Math.random()*3.4;const b=this.nham?1:this.chop<0?Math.sin(clamp(-this.chop/.17)*Math.PI):0;U.mB.value=this.nham?lerp(U.mB.value,1,clamp(dt*6)):Math.min(1,b*1.25);if(N)this.matMoi(dt,t,U)}
  // mặt mới: chuyển nét mặt, môi, mí, hướng nhìn
  matMoi(dt,t,m){const J=this.J,U=J.U,i={cuoi:1,so:2,buon:3}[this.expr]||0,k=clamp(dt*6),v=U.uM2.value,ng=this.loi?1:0;U.uK.value=Math.min(1,U.uK.value+dt*4.5);v.y=lerp(v.y,i===1?1-.35*m.mO.value:0,k);v.z=lerp(v.z,i===2?1:0,k);v.w=lerp(v.w,i===3?1:0,k);v.x=m.mB.value;U.uM1.value.set(m.mO.value,m.mR.value,m.mW.value,ng&&m.mO.value<.06?.7:0);
    const g=this.gz??={x:0,y:0,a:0,b:0,h:0};if((g.h-=dt)<0){g.h=.6+Math.random()*2.6;const q=Math.random()<.35?1:.25;g.a=(Math.random()-.5)*.34*q;g.b=(Math.random()-.5)*.12*q}let lx=g.a;if(this.look){const d=angLerp(0,Math.atan2(this.look.x-this.p.x,this.look.z-this.p.z)-this.yaw,1);lx=clamp(d-J.head.rotation.y,-.42,.42)+g.a*.3}g.x=lerp(g.x,lx,clamp(dt*18));g.y=lerp(g.y,g.b,clamp(dt*18));for(const o of J.mat)o.rotation.set(-g.y,g.x,0)}
  // cầm đuốc hay đèn bão: trả hàm cho biết chỗ ngọn lửa
  cam(kieu){const g=(kieu==='den'?camDen:camDuoc)(this);if(!g)return null;const v=new THREE.Vector3();return()=>{g.userData.t=this.T;this.g.updateWorldMatrix(true,false);return g.userData.n.getWorldPosition(v)}}
  show(v){this.g.visible=this.vis=v;return this}
  headPos(o=0){const v=new THREE.Vector3();if(this.J.dau){this.J.dau.getWorldPosition(v);v.y+=o;return v}this.J.head?this.J.head.getWorldPosition(v):v.copy(this.p);v.y+=.12+o;return v}
  update(dt,t){if(!this.g.visible)return;const J=this.J;this.T=(this.T||0)+dt;const cD=this.den&&this.T-this.den.userData.t<.25,cQ=this.que&&this.T-this.que.userData.t<.25;if(this.den)this.den.visible=!!cD;if(this.que)this.que.visible=!!cQ;
    if(this.path){const q=this.path[0],dx=q[0]-this.p.x,dz=q[1]-this.p.z,d=Math.hypot(dx,dz);if(d<Math.max(.12,this.spd*dt)){this.path.shift();if(!this.path.length){this.path=null;this.sp=0;const f=this.done;this.done=null;f?.()}}else{const s=Math.min(d,this.spd*dt);this.p.x+=dx/d*s;this.p.z+=dz/d*s;this.want=Math.atan2(dx,dz);this.sp=this.spd}}
    if(this.w&&this.fy===undefined){const y=this.w.ground(this.p.x,this.p.z);this.p.y=lerp(this.p.y,y,clamp(dt*10))}
    if(this.want!==undefined){this.yaw=angLerp(this.yaw,this.want,clamp(dt*7));this.g.rotation.y=this.yaw}
    if(!J.lL)return this.extra?.(dt,t);
    const mv=this.path?1:(this.fake||0),kk=J.moi?J.k:this.g.scale.y;this.ph+=dt*(this.path?this.spd:this.fake||0)*2.9/kk;const s=Math.sin(this.ph),c=Math.cos(this.ph),amp=mv?clamp(.35+(this.path?this.spd:1.4)/kk*.16,0,.95):0;
    const T={hip:0,hy:.82,tor:this.bent,hx:-this.bent*.7,aL:0,aR:0,eL:-.12,eR:-.12,lL:0,lR:0,kL:0,kR:0,zL:-.08,zR:.08,hz:0,zE:0};
    if(mv){T.lL=s*amp;T.lR=-s*amp;T.kL=Math.max(0,-c)*amp*1.5;T.kR=Math.max(0,c)*amp*1.5;T.aL=-s*amp*.8;T.aR=s*amp*.8;T.hy=.82+Math.abs(c)*.025-.02;if(this.run){T.eL=T.eR=-1.5;T.tor+=.18}}
    else{const b=Math.sin(t*1.6+this.ph)*.012;T.tor+=b;switch(this.pose){case'sit':T.hy=.34;T.lL=T.lR=-1.45;T.kL=T.kR=1.5;if(J.moi){const[d,o,c]=J.dai,l=-Math.acos(clamp((J.hipY*.415-c-o)/d,-.75,.4));T.lL=T.lR=l;T.kL=T.kR=-l+.06}T.aL=T.aR=-.55;T.eL=T.eR=-.7;break;case'squat':T.hy=.38;T.lL=T.lR=-1.9;T.kL=T.kR=2.3;T.tor+=.35;T.aL=T.aR=-1.0;T.eL=T.eR=-.5;break;case'cover':T.aL=T.aR=-2.1;T.eL=T.eR=-1.7;T.zL=.35;T.zR=-.35;T.hx=.25;T.tor+=.1;break;case'point':T.aR=-1.5;T.eR=0;break;case'wave':T.aR=-2.7;T.zR=.3+Math.sin(t*9)*.35;break;case'lie':break;case'hug':T.aL=T.aR=-1.2;T.eL=T.eR=-.8;T.zL=.3;T.zR=-.3;break;case'carry':T.aL=T.aR=-.9;T.eL=T.eR=-.9;break;case'cry':T.aL=T.aR=-1.9;T.eL=T.eR=-1.9;T.hx=.4+Math.sin(t*11)*.03;break;case'torch':T.aR=-1.5;T.eR=-1.0;break;case'fold':T.aL=T.aR=-.6;T.eL=T.eR=-1.7;T.zL=.35;T.zR=-.35}}
    if(J.moi&&!mv&&/cry|cover|hug|fold|carry|sit|squat/.test(this.pose)){const q={cry:.55,cover:.18,fold:.12,sit:.22,squat:.12}[this.pose]||.12;T.zL+=q;T.zR-=q;T.zE={cry:.42,cover:.3,hug:.25,fold:.3,sit:.2}[this.pose]||0;if(this.pose==='cry'){T.eL=T.eR=-1.6}}if(this.pose==='torch'||cQ){T.aR=-1.4;T.eR=-1.1;if(J.moi){T.aR=-1.0;T.eR=-1.3;T.zR=.42}}if(cD&&!/sit|squat/.test(this.pose)){T.aR=-.42;T.eR=-.62;T.zR=.05}if(this.pose==='carry'){T.aL=T.aR=-.9;T.eL=T.eR=-.9}
    if(J.mU||J.moi)this.mieng(dt,t);
    if(this.talk>0){this.talk-=dt;T.hx+=Math.sin(t*7.3)*.05;T.hz=Math.sin(t*3.1)*.05;if(this.pose==='idle'&&!mv){T.aR+=-.35+Math.sin(t*2.7)*.25;T.eR+=-.7+Math.sin(t*3.9)*.3}}
    const k=clamp(dt*(mv?16:7)),a=this.a;for(const q in T)a[q]=a[q]===undefined?T[q]:lerp(a[q],T[q],k);
    const N=J.moi,zo=N?.09:0;J.hip.position.y=N?a.hy/.82*J.hipY:a.hy;J.tor.rotation.x=a.tor;J.head.rotation.x=a.hx;J.head.rotation.z=a.hz;J.aL.rotation.set(a.aL,0,a.zL+zo);J.aR.rotation.set(a.aR,0,a.zR-zo);J.eL.rotation.x=a.eL;J.eR.rotation.x=a.eR;J.eL.rotation.z=a.zE;J.eR.rotation.z=-a.zE;J.lL.rotation.x=a.lL;J.lR.rotation.x=a.lR;J.kL.rotation.x=a.kL;J.kR.rotation.x=a.kR;if(N){const f=mv?.72:this.pose==='lie'?0:1;J.fL.rotation.x=this.pose==='lie'?.35:clamp(-(a.lL+a.kL)*f,-.75,.6);J.fR.rotation.x=this.pose==='lie'?.35:clamp(-(a.lR+a.kR)*f,-.75,.6);if(this.pose!=='sit'&&this.pose!=='lie'){const[d,o,c]=J.dai,ch=(l,k,g)=>{const q=l+k+g;return d*Math.cos(l)+o*Math.cos(l+k)+c*Math.cos(q)+Math.abs(Math.sin(q))*(q>0?.13:.05)*J.k};J.hip.position.y=Math.max(ch(a.lL,a.kL,J.fL.rotation.x),ch(a.lR,a.kR,J.fR.rotation.x))}}
    if(this.look){const d=angLerp(0,Math.atan2(this.look.x-this.p.x,this.look.z-this.p.z)-this.yaw,1);J.head.rotation.y=lerp(J.head.rotation.y,clamp(d,-1.1,1.1),clamp(dt*5))}else J.head.rotation.y=lerp(J.head.rotation.y,0,clamp(dt*4));
    if(cD){this.den.rotation.x=-(a.aR+a.eR+a.tor);this.den.children[0].rotation.x=Math.sin(this.ph)*.08*(mv?1:.2)}
    this.extra?.(dt,t)}
}
// ---------- Ông Ba Bị
export function baBi(mats,young=false){const A=person({id:young?'ba45':'babi',mai:young?'lam':'babi',h:young?1.74:1.98,skin:young?0xa87248:0x8a6a4e,top:young?0x54402e:0x352a20,pants:0x28201a,xan:true,sleeve:true,thin:true,male:true,va:5,crop:young,lui:true,face:young?{sad:true,mustache:true}:{age:1,sad:true,blush:false},hair:young?0x1a1410:0xc4beb0,rau:0xc4beb0,rauDai:.3,beard:!young,seed:17});const vlGoc=mats,plain=m=>{const c=m.clone();c.vertexColors=false;c.onBeforeCompile=m.onBeforeCompile;return c};mats={...mats,toi:plain(mats.toi),coi:plain(mats.coi)};mats.toi.side=THREE.DoubleSide;mats.coi.bumpMap=mats.coi.map;mats.coi.bumpScale=3.2;const J=A.J,G=A.g;A.bent=young?.12:.34;A.eyes=[];
  if(!young){// áo tơi lá, nón mê
    (J.torG||J.tor).add(aoToi().mesh(vlGoc))
    const n=nonMe(.38,.21);n.position.set(0,.010,-.020);n.rotation.x=-.12;(J.mu||J.dau).add(n);A.non=n}
  const coi=mats.coi,ey=new THREE.MeshBasicMaterial({color:young?0x0c0806:0x0c0806});A.sacks=[];
  const sack=(x,y,z,ry)=>{const S=new THREE.Group();S.position.set(x,y,z);S.rotation.y=ry;const g=new THREE.SphereGeometry(.33,40,30);const p=g.attributes.position;for(let i=0;i<p.count;i++){const yy=p.getY(i);const q=1+.12*Math.sin(p.getX(i)*14+z*9)*Math.cos(p.getZ(i)*11);p.setXYZ(i,p.getX(i)*q*(yy>.18?.72:1),yy*1.24,p.getZ(i)*q*.92*(yy>.18?.72:1))}g.computeVertexNormals();const b=new THREE.Mesh(g,coi);b.castShadow=true;S.add(b);
    S.add(quaiBen().mesh(vlGoc));
    for(let c=0;c<2;c++)for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.021,8,6),new THREE.MeshBasicMaterial({color:0x000000}));e.scale.set(1.35,1,.5);const a=(c?.5:-.42)+s*.13;e.position.set(Math.sin(a)*.325,.05+c*.1,Math.cos(a)*.312);S.add(e);A.eyes.push(e)}
    S.ry0=ry;(J.torG||J.tor).add(S);A.sacks.push(S);return S};
  A.truoc=v=>{A.sacks[0].rotation.y=v?-.75:A.sacks[0].ry0;A.sacks[1].rotation.y=v?.75:A.sacks[1].ry0};   // xoay bị cho mắt nhìn ra trước
  sack(-.42,.12,-.18,-1.9);sack(.42,.12,-.18,1.9);sack(0,.3,-.42,3.14);
  for(const s of[-1,1]){const N=!!J.moi,t=quaiVai(N?.62:1,N?.93:1.1,1).mesh(vlGoc);t.position.set(s*(N?.085:.06),N?.275:.3,N?-.02:0);t.rotation.set(0,1.57,s*(N?.30:.5));(J.torG||J.tor).add(t)}
  const st=gayTre(1.80).mesh(vlGoc);st.children.length?st.children.forEach(o=>o.position.y-=.13):0;(J.tayR||J.eR).add(st);st.position.set(0,J.moi?0:-.27,J.moi?0:.04);A.stick=st;
  A.glow=young?0:1;A.nEyes=12;A.eyeCol=new THREE.Color(1.6,1.15,.5);
  A.extra=(dt,t)=>{for(let i=0;i<12;i++){const c=i>>1,bl=Math.sin(t*.9+c*2.3)>.985||Math.sin(t*1.7+c*5.1)>.992?0:1;const on=i<A.nEyes?A.glow*bl:0;A.eyes[i].material.color.copy(A.eyeCol).multiplyScalar(on*(.75+.25*Math.sin(t*2+c)));A.eyes[i].scale.y=bl?1:.1;A.eyes[i].visible=i<A.nEyes&&(A.glow>0)}
    J.aR.rotation.x=-.75+Math.sin(A.ph)*.22*(A.path||A.fake?1:0);J.eR.rotation.x=-.55;st.rotation.x=1.3-A.bent;if(A.pointing){J.aR.rotation.x=-1.6;J.eR.rotation.x=0}};
  return A}
// ---------- trâu
export function trau(){if(!coVat('trau'))return trauCu();const{G,J}=dungVat('trau',{bong:20,sang:0x24221f,mau:0x9a9590}),mo=mesh(new THREE.CylinderGeometry(.075,.085,.15,14),0x8a6a3a,0,-.40,.14);J.co.add(mo);
  // thừng xỏ mũi, vòng qua sau sừng
  for(const s of[-1,1]){const c=new THREE.CatmullRomCurve3([[.0,-.262,.462],[.05,-.258,.462],[.108,-.17,.36],[.135,-.03,.16],[.12,.10,.02],[.0,.135,-.03]].map(p=>new THREE.Vector3(p[0]*s,p[1],p[2])));J.dau.add(mesh(new THREE.TubeGeometry(c,24,.0075,6),0xa88e5e))}
  const A=new Actor(G,{},{});A.k=0;A.extra=(dt,t)=>{const v=A.fake?Math.abs(A.fake):A.path?1.6:0;A.k=lerp(A.k,v?1:0,clamp(dt*4));const k=A.k;A.ph+=dt*(v?v*1.75:0);let nhun=0;
    ['vai_t','vai_p','dui_t','dui_p'].forEach((x,i)=>{const p=A.ph+[1.571,4.712,0,3.142][i],s=Math.sin(p),g=clamp(Math.cos(p),0,1),sau=i>1,b=x.slice(-2);J[x].rotation.x=-s*.36*k;J[(sau?'nhuong':'goi')+b].rotation.x=(sau?.62:.85)*g*g*k*(sau?1:1)-(sau?.10*s*k:0);J[(sau?'mong':'co')+b].rotation.x=(sau?-.2:.45)*g*k});
    nhun=Math.abs(Math.sin(A.ph))*.022*k;J.than.position.y=J.than.userData.y0-nhun;J.than.rotation.z=Math.sin(A.ph)*.018*k;const an=(1-k)*clamp(Math.sin(t*.17+A.ph)*2.4-.6);
    J.co.rotation.x=.06+.10*k+Math.sin(t*.9)*.03+Math.sin(A.ph*2)*.03*k+an*.42;J.co.rotation.y=Math.sin(t*.37)*.16*(1-k*.6);J.dau.rotation.x=-.02+Math.sin(t*.7+1)*.05+an*.25;J.dau.rotation.y=Math.sin(t*.45)*.12;for(const[q,s]of[['p',1],['t',-1]]){const e=Math.max(0,Math.sin(t*1.3+s*1.7))**12;J['tai_'+q].rotation.y=s*(.12+.5*e);J['tai_'+q].rotation.z=s*(-.10+.25*e*Math.sin(t*22))}
    J.duoi1.rotation.z=Math.sin(t*1.7)*.30+Math.max(0,Math.sin(t*.6))**6*Math.sin(t*5)*.5;J.duoi2.rotation.z=Math.sin(t*1.7-.8)*.42;J.duoi1.rotation.x=.05+.04*Math.sin(t)};
  A.head=J.dau;return A}
function trauCu(){const G=new THREE.Group(),c=mat(0x3a332e),d=mat(0x2a2420);const b=new THREE.SphereGeometry(.62,14,10);b.scale(.82,.85,1.65);G.add(mesh(b,c,0,1.12,0));const rump=new THREE.SphereGeometry(.5,12,9);G.add(mesh(rump,c,0,1.18,-.6));const H=new THREE.Group();H.position.set(0,1.3,1.05);G.add(H);const nk=mesh(new THREE.CylinderGeometry(.26,.38,.7,9).rotateX(1.25),c,0,-.02,.05);H.add(nk);const hd=new THREE.BoxGeometry(.34,.36,.66);H.add(mesh(hd,c,0,.02,.55));H.add(mesh(new THREE.BoxGeometry(.3,.24,.2),d,0,-.06,.92));
  for(const s of[-1,1]){const cv=new THREE.CatmullRomCurve3([[.14,.16,.38],[.42,.2,.26],[.62,.36,.02],[.52,.52,-.24]].map(p=>new THREE.Vector3(p[0]*s,p[1],p[2])));H.add(mesh(new THREE.TubeGeometry(cv,10,.055,6),mat(0x4e463c)));H.add(mesh(new THREE.SphereGeometry(.03,6,5),0x0a0806,s*.18,.08,.62));const e=new THREE.SphereGeometry(.12,8,5);e.scale(1.4,.4,.7);H.add(mesh(e,c,s*.3,.06,.32))}
  H.add(mesh(new THREE.CylinderGeometry(.08,.09,.14,8),0x8a6a3a,0,-.42,.12));const L=[];for(const[x,z]of[[-.3,.62],[.3,.62],[-.3,-.72],[.3,-.72]]){const g=new THREE.Group();g.position.set(x,.85,z);g.add(mesh(cap(.09,.14,.85),c));G.add(g);L.push(g)}const tail=mesh(cap(.02,.035,.75),d,0,1.35,-1.05);tail.rotation.x=.25;G.add(tail);
  const A=new Actor(G,{},{});A.extra=(dt,t)=>{const m=A.path||A.fake;A.ph+=dt*(m?4.2:0);L.forEach((l,i)=>l.rotation.x=m?Math.sin(A.ph+[0,3.14,3.14,0][i])*.42:0);H.rotation.x=.1+Math.sin(t*.9)*.07;H.rotation.y=Math.sin(t*.45)*.18;tail.rotation.z=Math.sin(t*2.1)*.45};A.head=H;return A}
export function ga(col=0xa8562a,trong=false){const id=trong?'ga_trong':'ga';if(!coVat(id))return gaCu(col);const{G,J}=dungVat(id,{mau:trong?0xffffff:col,bong:trong?26:12,sang:trong?0x3a3630:0x1c1a16});const A=new Actor(G,{},{});let mo=0,mk=0,nghi=Math.random()*3,goc=0;
  A.extra=(dt,t)=>{const di=A.path||A.fake?1:0;A.ph+=dt*di*9;if(!di){nghi-=dt;if(nghi<0){mk=Math.random()<.62?1:0;nghi=mk?.9+Math.random()*2.2:.7+Math.random()*2.4;goc=(Math.random()-.5)*1.5}if(A.home&&Math.random()<dt*.16)A.walk([[A.home[0]+(Math.random()-.5)*4.4,A.home[1]+(Math.random()-.5)*4.4]],.55)}else mk=0;mo=lerp(mo,mk,clamp(dt*7));
    const s=Math.sin(A.ph),go=mo*(.10+.10*Math.max(0,Math.sin(t*9+A.p.x*7)));J.than.rotation.x=.06*di+mo*.52+go;J.co.rotation.x=(di?-.12+.16*Math.sin(A.ph*2):Math.sin(t*1.1+A.p.x)*.05)+mo*1.25+go;J.dau.rotation.x=(di?.12-.16*Math.sin(A.ph*2):0)-mo*.35;J.dau.rotation.y=(1-mo)*(1-di)*goc*.55;J.co.rotation.y=(1-mo)*(1-di)*goc*.35;J.duoi.rotation.x=-mo*.35+Math.sin(t*2.3)*.03;
    for(const[q,g]of[['p',1],['t',-1]]){const v=s*g;J['dui_'+q].rotation.x=-v*.62*di-J.than.rotation.x;J['cang_'+q].rotation.x=Math.max(0,Math.cos(A.ph)*g)*1.05*di;J['canh_'+q].rotation.z=g*Math.max(0,Math.sin(t*.7+A.p.z))**22*.5}J.than.position.y=J.than.userData.y0+Math.abs(s)*.008*di};A.head=J.dau;return A}
export function cho(){if(!coVat('cho'))return null;const{G,J}=dungVat('cho',{bong:8,sang:0x141210,mau:0xe4dccf});const A=new Actor(G,{},{});let nam=1,nk=1,doi=6,vui=0;
  A.extra=(dt,t)=>{const di=A.path||A.fake?1:0;if(di)nk=0;else{doi-=dt;if(doi<0){doi=9+Math.random()*16;nk=Math.random()<.62?1:0;if(!nk&&A.home&&Math.random()<.7)A.walk([[A.home[0]+(Math.random()-.5)*5,A.home[1]+(Math.random()-.5)*5]],.9)}}nam=lerp(nam,nk,clamp(dt*2.6));A.ph+=dt*di*7.2;vui=lerp(vui,A.gan?1:0,clamp(dt*2));const n=nam,k=di;
    J.than.position.y=J.than.userData.y0-n*.235+Math.abs(Math.sin(A.ph))*.008*k+Math.sin(t*2.2)*.0025;J.than.rotation.x=-n*.10;J.than.rotation.z=n*.10;
    ['vai_t','vai_p','dui_t','dui_p'].forEach((x,i)=>{const p=A.ph+[1.571,4.712,0,3.142][i],s=Math.sin(p),g=Math.max(0,Math.cos(p)),b=x.slice(-2);if(i<2){J[x].rotation.x=-s*.42*k*(1-n)-1.12*n;J['goi'+b].rotation.x=.95*g*g*k-.36*n;J['co'+b].rotation.x=.5*g*k+1.22*n}else{J[x].rotation.x=-s*.42*k*(1-n)-1.18*n;J['nhuong'+b].rotation.x=.55*g*g*k+2.0*n;J['mong'+b].rotation.x=-.3*g*k-1.62*n}});
    const ngu=n*clamp(Math.sin(t*.13+1)*2)*(1-vui);J.co.rotation.x=-.05+ngu*.36+Math.sin(t*2.2)*.012-vui*.12;J.dau.rotation.x=.10+Math.sin(t*.6)*.05-ngu*.06;J.dau.rotation.y=Math.sin(t*.31)*.4*(1-ngu);J.dau.rotation.z=vui*.14*Math.sin(t*.9);J.ham.rotation.x=(1-ngu)*(.10+.10*vui)*(1+Math.sin(t*(6+vui*8)))*.5;
    for(const[q,s]of[['p',1],['t',-1]])J['tai_'+q].rotation.z=s*(-.05-.25*Math.max(0,Math.sin(t*.9+s))**20);J.duoi1.rotation.z=Math.sin(t*(3+vui*9))*(.12+.45*vui);J.duoi1.rotation.x=-n*.5;J.duoi2.rotation.z=Math.sin(t*(3+vui*9)-.7)*(.10+.3*vui)};A.head=J.dau;return A}
function gaCu(col=0xa8562a){const G=new THREE.Group();const b=new THREE.SphereGeometry(.13,9,7);b.scale(.8,.85,1.25);G.add(mesh(b,col,0,.2,0));const h=mesh(new THREE.SphereGeometry(.055,7,6),col,0,.36,.14);G.add(h);G.add(mesh(new THREE.ConeGeometry(.02,.06,5).rotateX(1.57),0xd8a030,0,.36,.21));G.add(mesh(new THREE.BoxGeometry(.012,.05,.07),0xc0281c,0,.42,.14));const t=mesh(new THREE.ConeGeometry(.08,.22,6).rotateX(-2.2),0x1f2a20,0,.3,-.2);G.add(t);for(const s of[-1,1])G.add(mesh(cap(.008,.008,.12,4),0xd8a030,s*.04,.12,0));const A=new Actor(G,{},{});A.extra=(dt,tt)=>{h.position.y=.36+(Math.sin(tt*2.3+A.ph)>.6?-.2:0);if(!A.path&&Math.random()<dt*.25&&A.home){A.walk([[A.home[0]+(Math.random()-.5)*4,A.home[1]+(Math.random()-.5)*4]],.7)}};return A}
// ---------- dàn nhân vật
export const CAST={
  ba:()=>person({id:'ba',h:1.5,skin:0xb98a64,top:0x5a3c2e,pants:0x121113,lua:true,sleeve:true,bun:true,lech:true,hair:0x6e675e,face:{age:.75}}),
  teo:()=>person({id:'teo',h:1.24,skin:0xa8703f,top:0xb9b19c,pants:0x2f4258,shorts:true,male:true,crop:true,chay:true,va:1,seed:3,face:{}}),
  him:()=>person({id:'him',h:1.18,skin:0xb98455,top:0xb06a78,pants:0x1e1a1c,xan:true,non:true,pig:true,re:true,hoa:true,no:0x7a2a3a,dep:mat(0xb8b098),seed:5,face:{}}),
  bi:()=>person({id:'bi',h:.98,skin:0xb47c4c,top:0xb99a4c,pants:0x4a3a2e,shorts:true,male:true,chom:true,seed:9,face:{}}),
  suu:()=>person({id:'suu',h:1.12,skin:0xa8713e,top:0x55735c,pants:0x34302c,shorts:true,male:true,crop:true,chay:true,va:2,seed:11,face:{}}),
  dan:()=>person({id:'dan',mai:'suu',h:1.1,skin:0xa8713e,top:0x9a5c38,pants:0x34302c,shorts:true,male:true,crop:true,chay:true,va:1,seed:11,face:{}}),
  ti:()=>person({id:'ti',h:1.16,skin:0xc69467,top:0xddd6c6,pants:0x2c4058,pig:true,scarf:0x9c241c,dep:mat(0xc8bfae),seed:2,face:{}}),
  lam:()=>person({id:'lam',h:1.68,skin:0xb98a60,top:0x7e929a,pants:0x34343a,male:true,leech:true,cap:0x55613f,tui:[[70,70],[186,70]],dep:mat(0x3a2e24),seed:4,face:{mustache:true}}),
  truong:()=>person({id:'truong',h:1.66,skin:0xa06c42,top:0x515c36,pants:0x3a4230,male:true,crop:true,sleeve:true,helmet:true,tui:[[66,74],[190,74]],dep:mat(0x2a2620),bung:true,seed:6,face:{age:.25}}),
  lang:()=>person({id:'lang',h:1.58,skin:0xb0845c,top:0x201d1c,pants:0xcfc7b2,male:true,sleeve:true,beard:true,crop:true,lui:true,lech:true,hair:0xcdc7ba,seed:8,face:{age:1,blush:false}}),
  ban:()=>person({id:'ban',h:1.55,skin:0xc08f64,top:0x9caa92,pants:0x161416,lua:true,long:true,re:true,seed:10,dep:mat(0x8a8272),face:{}}),
  dl:()=>person({id:'dl',h:1.64,skin:0xa06c42,top:0x4c3c30,pants:0x25211e,male:true,crop:true,xan:true,sleeve:true,va:2,seed:12,face:{age:.3}}),
  dn:()=>person({id:'dn',h:1.54,skin:0xb58560,top:0x6a4034,pants:0x121113,lua:true,non:true,re:true,bun:true,lech:true,sleeve:true,seed:13,face:{sad:true,age:.3}}),
  co:()=>person({id:'co',h:1.0,skin:0x8f6e52,top:0x51463a,pants:0x383028,shorts:true,thin:true,male:true,crop:true,va:4,seed:14,face:{sad:true,blush:false}}),
  nhai:()=>person({id:'nhai',h:1.1,skin:0xa67d5a,top:0x51402f,pants:0x28211c,pig:true,re:true,thin:true,va:4,no:0x5a4a3a,seed:15,face:{sad:true,blush:false}}),
};
