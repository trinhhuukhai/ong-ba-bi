// Nhân vật: người, ông Ba Bị, trâu, gà, chó... dựng bằng khối, cử động bằng tay
import * as THREE from '../vendor/three.module.js';import {canvasTex,ASSETS} from './textures.js';import {clamp,lerp,angLerp,smooth} from './util.js';
const mat=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o}),cache={};const M=c=>cache[c]??=mat(c);
const mesh=(g,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,typeof m==='number'?M(m):m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;return o};
// chi tròn hai đầu; đầu người thon cằm
const limb=(a,b,h,n=12)=>{const P=[];for(let i=0;i<=4;i++){const t=i/4*1.5708;P.push(new THREE.Vector2(Math.max(.0001,Math.sin(t)*a),Math.cos(t)*a*.9))}for(let i=1;i<6;i++){const t=i/6;P.push(new THREE.Vector2(a+(b-a)*t+Math.sin(t*3.14)*a*.05,-h*t))}for(let i=0;i<=4;i++){const t=i/4*1.5708;P.push(new THREE.Vector2(Math.max(.0001,Math.cos(t)*b),-h-Math.sin(t)*b*.7))}return new THREE.LatheGeometry(P.reverse(),n)};
const lathe=(L,z=1,n=18)=>new THREE.LatheGeometry(L.map(p=>new THREE.Vector2(p[0],p[1])),n).scale(1,1,z);
const egg=(g,r)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const d=Math.max(0,-y/r),k=1-.23*Math.pow(d,1.7);x*=k*.93;z*=(z>0?1-.10*d:k)*.98;p.setXYZ(i,x,y*1.13,z)}g.computeVertexNormals();return g};
const cap=(r0,r1,h,n=8)=>{const g=new THREE.CylinderGeometry(r1,r0,h,n,1);g.translate(0,-h/2,0);return g};
// mặt vẽ tay kiểu tranh dân gian
function face({skin='#d9a06c',age=0,brow='#2a1c12',mouth='#8a3a2a',blush=true,beard=false,mustache=false,hairc='#17120e',sad=false}){return canvasTex(256,256,g=>{g.fillStyle=skin;g.fillRect(0,0,256,256);const a=g.createLinearGradient(0,120,0,256);a.addColorStop(0,'rgba(120,60,30,0)');a.addColorStop(1,'rgba(120,60,30,.28)');g.fillStyle=a;g.fillRect(0,0,256,256);
  for(const s of[-1,1]){const x=128+s*30;g.fillStyle='#f6efe0';g.beginPath();g.ellipse(x,122,15,age?7:11,s*.08,0,7);g.fill();g.fillStyle='#1c120c';g.beginPath();g.arc(x+s*-1,123,age?6.5:8.5,0,7);g.fill();g.fillStyle='#fff';g.fillRect(x-4,118,4,4);g.strokeStyle='#1c120c';g.lineWidth=4;g.beginPath();g.ellipse(x,121,16,age?8:12,s*.08,Math.PI*1.05,Math.PI*1.95);g.stroke();g.strokeStyle=brow;g.lineWidth=age?4:6;g.beginPath();g.moveTo(x-15,sad?(s>0?96:103):100);g.quadraticCurveTo(x,92,x+15,sad?(s>0?103:96):100);g.stroke();
    if(blush){g.fillStyle='rgba(200,80,60,.22)';g.beginPath();g.arc(x+s*12,150,15,0,7);g.fill()}if(age){g.strokeStyle='rgba(90,45,20,.55)';g.lineWidth=2.4;for(let i=0;i<3;i++){g.beginPath();g.moveTo(x+s*18,118+i*7);g.lineTo(x+s*30,113+i*10);g.stroke()}g.beginPath();g.moveTo(x-s*8,150);g.quadraticCurveTo(x+s*8,166,x+s*4,184);g.stroke()}}
  if(age){g.strokeStyle='rgba(90,45,20,.45)';g.lineWidth=2.4;for(let i=0;i<3;i++){g.beginPath();g.moveTo(88,66+i*9);g.quadraticCurveTo(128,60+i*9,168,66+i*9);g.stroke()}}
  g.strokeStyle='rgba(100,50,25,.7)';g.lineWidth=3.5;g.beginPath();g.moveTo(126,126);g.quadraticCurveTo(118,150,130,152);g.stroke();g.strokeStyle=mouth;g.lineWidth=5;g.beginPath();if(sad){g.moveTo(110,180);g.quadraticCurveTo(128,171,146,180)}else{g.moveTo(108,174);g.quadraticCurveTo(128,187,148,174)}g.stroke();
  if(mustache){g.strokeStyle=hairc;g.lineWidth=7;g.beginPath();g.moveTo(102,165);g.quadraticCurveTo(128,156,154,165);g.stroke()}
  if(beard){g.fillStyle='#d8d2c4';g.beginPath();g.moveTo(84,166);g.quadraticCurveTo(128,158,172,166);g.quadraticCurveTo(164,236,128,256);g.quadraticCurveTo(92,236,84,166);g.fill();g.fillStyle='#7a3a2a';g.fillRect(112,176,32,5)}})}
const noLa=()=>{const g=new THREE.ConeGeometry(.34,.2,16,1,true);const m=mat(0xd8c48f,{side:THREE.DoubleSide});const o=new THREE.Mesh(g,m);o.castShadow=true;return o};
export function person(o={}){
  const h=o.h||1.62,k=h/1.62,kid=h<1.4,G=new THREE.Group(),skin=o.skin||0xc98d5c,sk=M(skin),top=mat(o.top||0x6a4a34),pan=mat(o.pants||0x1e1a18),J={};
  const hd=kid?1.22:1;G.userData.h=h;
  const hip=new THREE.Group();hip.position.y=.82;G.add(hip);J.hip=hip;
  const tor=new THREE.Group();hip.add(tor);J.tor=tor;
  const w=o.thin?.86:kid?.93:1;const body=lathe([[.0001,-.07],[.196*w,-.1],[.194*w,-.04],[.172*w,.12],[.162*w,.24],[.17*w,.36],[.172*w,.44],[.16*w,.5],[.125,.55],[.07,.587],[.052,.6]],.7);tor.add(mesh(body,top));const seam=mat(new THREE.Color(o.top||0x6a4a34).multiplyScalar(.62));tor.add(mesh(new THREE.TorusGeometry(.062,.013,6,16).rotateX(1.5),seam,0,.585,.004));for(let q=0;q<4;q++)tor.add(mesh(new THREE.SphereGeometry(.0085,6,5),seam,0,.06+q*.13,(q>2?.112:q>1?.112:.104)*w));if(o.skirt){const s=new THREE.CylinderGeometry(.18,.3,.5,10,1);s.scale(1,1,.8);tor.add(mesh(s,pan,0,-.2,0))}
  if(o.scarf)tor.add(mesh(new THREE.TorusGeometry(.1,.035,6,12).rotateX(1.57),mat(o.scarf),0,.55,0));
  tor.add(mesh(new THREE.CylinderGeometry(.05,.06,.12,8),sk,0,.6,0));
  const head=new THREE.Group();head.position.y=.64;tor.add(head);J.head=head;const hr=.135*hd;head.add(mesh(egg(new THREE.SphereGeometry(hr,24,20),hr),sk,0,.12*hd,0));
  const fg=egg(new THREE.SphereGeometry(hr*1.012,24,20,Math.PI*.5-.95,1.9,.62,1.75),hr);head.add(J.face=mesh(fg,new THREE.MeshLambertMaterial({map:face({skin:'#'+new THREE.Color(skin).getHexString(),...o.face})}),0,.12*hd,0));for(const q of[-1,1]){const e=new THREE.SphereGeometry(.028*hd,8,8);e.scale(.45,1.15,.8);head.add(mesh(e,sk,q*hr*.93,.115*hd,-.008))}{const n=new THREE.SphereGeometry(.018*hd,10,8);n.scale(.85,1.15,.8);head.add(mesh(n,sk,0,.105*hd,hr*1.0))}
  const hc=mat(o.hair||0x16110d);if(!o.bald){const q=new THREE.SphereGeometry(.145*hd,24,12,0,6.3,0,1.18);q.scale(.95,1.14,1);const qp=q.attributes.position;for(let i=0;i<qp.count;i++)if(qp.getY(i)<.09*hd&&qp.getZ(i)>.05)qp.setY(i,qp.getY(i)+(.012*Math.sin(qp.getX(i)*140)+(o.face?.age?.03:.004))*hd);q.computeVertexNormals();head.add(mesh(q,hc,0,.128*hd,-.006));const b=new THREE.SphereGeometry(.145*hd,24,14,Math.PI-.12,Math.PI+.24,.5,kid||o.long?1.72:1.5);b.scale(.95,1.12,1);head.add(mesh(b,hc,0,.125*hd,-.006))}
  if(o.pig)for(const s of[-1,1]){const t=mesh(cap(.035,.012,.2),hc,s*.13*hd,.12*hd,-.04);t.rotation.z=s*.5;head.add(t);head.add(mesh(new THREE.SphereGeometry(.028,6,5),0xb3261c,s*.13*hd,.12*hd,-.04))}
  if(o.long){const lg=new THREE.SphereGeometry(.12*hd,14,12);lg.scale(.95,1.7,.5);head.add(mesh(lg,hc,0,-.02,-.085))};
  if(o.bun){head.add(mesh(new THREE.TorusGeometry(.118,.024,9,26).rotateX(1.3).scale(1,1.25,1.03),mat(0x2c2026),0,.205,-.004));head.add(mesh(new THREE.SphereGeometry(.05,8,6),hc,0,.08,-.13))}
  if(o.non){const n=noLa();n.position.y=.27*hd;head.add(n);J.non=n}if(o.cap){const c=new THREE.CylinderGeometry(.135*hd,.15*hd,.1,12);head.add(mesh(c,mat(o.cap),0,.24*hd,0));const v=new THREE.CylinderGeometry(.1,.1,.012,12);v.scale(1,1,.7);head.add(mesh(v,mat(o.cap),0,.2*hd,.13))}
  if(o.helmet){const c=new THREE.SphereGeometry(.17,14,8,0,6.3,0,1.5);head.add(mesh(c,mat(0x56643a),0,.16,0));head.add(mesh(new THREE.CylinderGeometry(.23,.24,.015,16),mat(0x56643a),0,.17,0))}
  if(o.beard){const b=new THREE.ConeGeometry(.075,.3,8);b.rotateX(Math.PI);b.scale(1,1,.5);head.add(mesh(b,mat(0xd8d2c4),0,-.08,.09))}
  for(const s of[-1,1]){const A=new THREE.Group();A.position.set(s*.152*w,.5,0);A.rotation.z=s*.08;tor.add(A);A.add(mesh(limb(.052*w,.045*w,.26),o.bare?sk:top));const E=new THREE.Group();E.position.y=-.26;A.add(E);E.add(mesh(limb(.045*w,o.sleeve?.043:.031,.21),o.sleeve?top:sk));if(!o.sleeve&&!o.bare)A.add(mesh(lathe([[.05*w,-.13],[.058*w,-.2],[.061*w,-.235]],1,12),top));
    const hn=new THREE.SphereGeometry(.036,10,8);hn.scale(.62,1.3,.95);E.add(mesh(hn,sk,0,-.265,.004));const tb=new THREE.SphereGeometry(.014,7,6);tb.scale(.9,1.9,.9);const tm=mesh(tb,sk,-s*.012,-.25,.034);tm.rotation.x=-.5;E.add(tm);J[s<0?'aL':'aR']=A;J[s<0?'eL':'eR']=E;
    const L=new THREE.Group();L.position.set(s*.074,.0,0);hip.add(L);L.add(mesh(limb(.09*w,.068*w,.4),pan));const K=new THREE.Group();K.position.y=-.4;L.add(K);K.add(mesh(limb(o.shorts?.052*w:.068*w,o.shorts?.034:.056,.34),o.shorts?sk:pan));if(o.shorts)L.add(mesh(lathe([[.075*w,-.2],[.09*w,-.36],[.094*w,-.41]],1,12),pan));const f=new THREE.SphereGeometry(.05,12,8);f.scale(.82,.62,1.9);f.translate(0,.012,0);K.add(mesh(f,sk,0,-.4,.045));if(o.dep)K.add(mesh(new THREE.CylinderGeometry(.05,.05,.018,14).scale(.95,1,2.1),o.dep,0,-.412,.045));J[s<0?'lL':'lR']=L;J[s<0?'kL':'kR']=K}
  G.scale.setScalar(k);if(kid){J.head.scale.setScalar(1.12)}
  const A=new Actor(G,J,o);if(o.bent)A.bent=o.bent;return A}
const t0=a=>a.talk;
export class Actor{
  constructor(G,J,o){this.g=G;this.J=J;this.o=o;this.pose=o.pose||'idle';this.ph=Math.random()*6;this.sp=0;this.path=null;this.talk=0;this.bent=0;this.yaw=0;this.a={};this.vis=true}
  get p(){return this.g.position}
  at(x,z,ry=0,y){this.g.position.set(x,y??(this.w?this.w.ground(x,z):0),z);this.yaw=this.g.rotation.y=ry;this.fy=y;this.path=null;this.sp=0;this.want=undefined;this.g.rotation.order='YXZ';this.g.rotation.x=this.g.rotation.z=0;return this}
  face(x,z){this.want=Math.atan2(x-this.p.x,z-this.p.z);return this}
  walk(pts,speed=1.4,run=false){this.path=pts.map(p=>[...p]);this.spd=speed;this.run=run;this.fy=undefined;return new Promise(r=>this.done=r)}
  stop(){this.path=null;this.sp=0;this.done?.();this.done=null}
  // khuôn mặt vẽ ngoài: thuong, cuoi, so, buon, noi
  useFaces(id){const F=ASSETS.face,o={};for(const e of['thuong','cuoi','so','buon','noi'])if(F[id+'_'+e])o[e]=F[id+'_'+e];if(o.thuong&&this.J.face){this.faces=o;this.setFace('thuong')}return this}
  setFace(e){this.expr=e;if(this.faces){const m=this.J.face.material,t=this.faces[e]||this.faces.thuong;if(m.map!==t){m.map=t;m.needsUpdate=true}}return this}
  show(v){this.g.visible=this.vis=v;return this}
  headPos(o=0){const v=new THREE.Vector3();this.J.head?this.J.head.getWorldPosition(v):v.copy(this.p);v.y+=.12+o;return v}
  update(dt,t){if(!this.g.visible)return;const J=this.J;
    if(this.path){const q=this.path[0],dx=q[0]-this.p.x,dz=q[1]-this.p.z,d=Math.hypot(dx,dz);if(d<Math.max(.12,this.spd*dt)){this.path.shift();if(!this.path.length){this.path=null;this.sp=0;const f=this.done;this.done=null;f?.()}}else{const s=Math.min(d,this.spd*dt);this.p.x+=dx/d*s;this.p.z+=dz/d*s;this.want=Math.atan2(dx,dz);this.sp=this.spd}}
    if(this.w&&this.fy===undefined){const y=this.w.ground(this.p.x,this.p.z);this.p.y=lerp(this.p.y,y,clamp(dt*10))}
    if(this.want!==undefined){this.yaw=angLerp(this.yaw,this.want,clamp(dt*7));this.g.rotation.y=this.yaw}
    if(!J.lL)return this.extra?.(dt,t);
    const mv=this.path?1:(this.fake||0),kk=this.g.scale.y;this.ph+=dt*(this.path?this.spd:this.fake||0)*2.9/kk;const s=Math.sin(this.ph),c=Math.cos(this.ph),amp=mv?clamp(.35+(this.path?this.spd:1.4)/kk*.16,0,.95):0;
    const T={hip:0,hy:.82,tor:this.bent,hx:-this.bent*.7,aL:0,aR:0,eL:-.12,eR:-.12,lL:0,lR:0,kL:0,kR:0,zL:-.08,zR:.08,hz:0};
    if(mv){T.lL=s*amp;T.lR=-s*amp;T.kL=Math.max(0,-c)*amp*1.5;T.kR=Math.max(0,c)*amp*1.5;T.aL=-s*amp*.8;T.aR=s*amp*.8;T.hy=.82+Math.abs(c)*.025-.02;if(this.run){T.eL=T.eR=-1.5;T.tor+=.18}}
    else{const b=Math.sin(t*1.6+this.ph)*.012;T.tor+=b;switch(this.pose){case'sit':T.hy=.34;T.lL=T.lR=-1.45;T.kL=T.kR=1.5;T.aL=T.aR=-.55;T.eL=T.eR=-.7;break;case'squat':T.hy=.38;T.lL=T.lR=-1.9;T.kL=T.kR=2.3;T.tor+=.35;T.aL=T.aR=-1.0;T.eL=T.eR=-.5;break;case'cover':T.aL=T.aR=-2.1;T.eL=T.eR=-1.7;T.zL=.35;T.zR=-.35;T.hx=.25;T.tor+=.1;break;case'point':T.aR=-1.5;T.eR=0;break;case'wave':T.aR=-2.7;T.zR=.3+Math.sin(t*9)*.35;break;case'lie':break;case'hug':T.aL=T.aR=-1.2;T.eL=T.eR=-.8;T.zL=.3;T.zR=-.3;break;case'carry':T.aL=T.aR=-.9;T.eL=T.eR=-.9;break;case'cry':T.aL=T.aR=-1.9;T.eL=T.eR=-1.9;T.hx=.4+Math.sin(t*11)*.03;break;case'torch':T.aR=-1.5;T.eR=-1.0;break;case'fold':T.aL=T.aR=-.6;T.eL=T.eR=-1.7;T.zL=.35;T.zR=-.35}}
    if(this.pose==='torch'){T.aR=-1.4;T.eR=-1.1}if(this.pose==='carry'){T.aL=T.aR=-.9;T.eL=T.eR=-.9}
    if(this.faces&&this.J.face){const m=this.J.face.material,t=this.talk>0&&this.faces.noi&&Math.sin(t0(this)*19)>-.1?this.faces.noi:this.faces[this.expr]||this.faces.thuong;m.map=t}
    if(this.talk>0){this.talk-=dt;T.hx+=Math.sin(t*7.3)*.05;T.hz=Math.sin(t*3.1)*.05;if(this.pose==='idle'&&!mv){T.aR+=-.35+Math.sin(t*2.7)*.25;T.eR+=-.7+Math.sin(t*3.9)*.3}}
    const k=clamp(dt*(mv?16:7)),a=this.a;for(const q in T)a[q]=a[q]===undefined?T[q]:lerp(a[q],T[q],k);
    J.hip.position.y=a.hy;J.tor.rotation.x=a.tor;J.head.rotation.x=a.hx;J.head.rotation.z=a.hz;J.aL.rotation.set(a.aL,0,a.zL);J.aR.rotation.set(a.aR,0,a.zR);J.eL.rotation.x=a.eL;J.eR.rotation.x=a.eR;J.lL.rotation.x=a.lL;J.lR.rotation.x=a.lR;J.kL.rotation.x=a.kL;J.kR.rotation.x=a.kR;
    if(this.look){const d=angLerp(0,Math.atan2(this.look.x-this.p.x,this.look.z-this.p.z)-this.yaw,1);J.head.rotation.y=lerp(J.head.rotation.y,clamp(d,-1.1,1.1),clamp(dt*5))}else J.head.rotation.y=lerp(J.head.rotation.y,0,clamp(dt*4));
    this.extra?.(dt,t)}
}
// ---------- Ông Ba Bị
export function baBi(mats,young=false){const A=person({h:young?1.74:1.98,skin:young?0xb67c4e:0x9a7a5c,top:young?0x5a4632:0x3a2e22,pants:0x2a221a,sleeve:true,thin:true,face:young?{age:0,sad:true,mustache:true}:{age:1,beard:true,sad:true,blush:false},hair:young?0x1a1410:0xcfc8b8,beard:!young});const plain=m=>{const c=m.clone();c.vertexColors=false;c.onBeforeCompile=m.onBeforeCompile;return c};mats={...mats,toi:plain(mats.toi),coi:plain(mats.coi)};mats.toi.side=THREE.DoubleSide;const J=A.J,G=A.g;A.bent=young?.12:.34;A.eyes=[];
  if(!young){// áo tơi lá, nón mê
    for(let i=0;i<3;i++){const g=new THREE.CylinderGeometry(.2+i*.05,.42+i*.07,.62+i*.16,16,1,true);const m=new THREE.Mesh(g,mats.toi);m.position.y=.42-i*.24;m.castShadow=true;J.tor.add(m)}
    const n=new THREE.Mesh(new THREE.ConeGeometry(.5,.27,18,1,true),mat(0x9c8558,{side:THREE.DoubleSide}));n.position.set(0,.29,.02);n.rotation.x=.12;n.castShadow=true;J.head.add(n);A.non=n}
  const coi=mats.coi,ey=new THREE.MeshBasicMaterial({color:young?0x0c0806:0x0c0806});A.sacks=[];
  const sack=(x,y,z,ry)=>{const S=new THREE.Group();S.position.set(x,y,z);S.rotation.y=ry;const g=new THREE.SphereGeometry(.33,14,12);const p=g.attributes.position;for(let i=0;i<p.count;i++){const yy=p.getY(i);const q=1+.12*Math.sin(p.getX(i)*14+z*9)*Math.cos(p.getZ(i)*11);p.setXYZ(i,p.getX(i)*q*(yy>.18?.72:1),yy*1.24,p.getZ(i)*q*.92*(yy>.18?.72:1))}g.computeVertexNormals();const b=new THREE.Mesh(g,coi);b.castShadow=true;S.add(b);S.add(mesh(new THREE.TorusGeometry(.17,.035,6,14).rotateX(1.57),mat(0x7a5c34),0,.38,0));
    for(let i=0;i<3;i++){const t=new THREE.TorusGeometry(.2,.014,5,14,Math.PI);const q=mesh(t,mat(0x8e6c3c),0,.38,0);q.rotation.y=i*1.05;S.add(q)}
    for(let c=0;c<2;c++)for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.021,8,6),new THREE.MeshBasicMaterial({color:0x000000}));e.scale.set(1.35,1,.5);const a=(c?.5:-.42)+s*.13;e.position.set(Math.sin(a)*.325,.05+c*.1,Math.cos(a)*.312);S.add(e);A.eyes.push(e)}
    S.ry0=ry;J.tor.add(S);A.sacks.push(S);return S};
  A.truoc=v=>{A.sacks[0].rotation.y=v?-.75:A.sacks[0].ry0;A.sacks[1].rotation.y=v?.75:A.sacks[1].ry0};   // xoay bị cho mắt nhìn ra trước
  sack(-.42,.12,-.18,-1.9);sack(.42,.12,-.18,1.9);sack(0,.3,-.42,3.14);
  for(const s of[-1,1]){const t=mesh(new THREE.TorusGeometry(.3,.02,5,18).scale(1,1.1,.75),mat(0x8e6c3c),s*.06,.3,0);t.rotation.set(0,1.57,s*.5);J.tor.add(t)}
  const st=mesh(cap(.02,.026,1.75,6),0x4c3a24,0,.62,.06);J.eR.add(st);st.position.set(0,-.27,.04);st.geometry.translate(0,.75,0);A.stick=st;
  A.glow=young?0:1;A.nEyes=12;A.eyeCol=new THREE.Color(1.6,1.15,.5);
  A.extra=(dt,t)=>{for(let i=0;i<12;i++){const c=i>>1,bl=Math.sin(t*.9+c*2.3)>.985||Math.sin(t*1.7+c*5.1)>.992?0:1;const on=i<A.nEyes?A.glow*bl:0;A.eyes[i].material.color.copy(A.eyeCol).multiplyScalar(on*(.75+.25*Math.sin(t*2+c)));A.eyes[i].scale.y=bl?1:.1;A.eyes[i].visible=i<A.nEyes&&(A.glow>0)}
    J.aR.rotation.x=-.75+Math.sin(A.ph)*.22*(A.path||A.fake?1:0);J.eR.rotation.x=-.55;st.rotation.x=1.3-A.bent;if(A.pointing){J.aR.rotation.x=-1.6;J.eR.rotation.x=0}};
  return A}
// ---------- trâu
export function trau(){const G=new THREE.Group(),c=mat(0x3a332e),d=mat(0x2a2420);const b=new THREE.SphereGeometry(.62,14,10);b.scale(.82,.85,1.65);G.add(mesh(b,c,0,1.12,0));const rump=new THREE.SphereGeometry(.5,12,9);G.add(mesh(rump,c,0,1.18,-.6));const H=new THREE.Group();H.position.set(0,1.3,1.05);G.add(H);const nk=mesh(new THREE.CylinderGeometry(.26,.38,.7,9).rotateX(1.25),c,0,-.02,.05);H.add(nk);const hd=new THREE.BoxGeometry(.34,.36,.66);H.add(mesh(hd,c,0,.02,.55));H.add(mesh(new THREE.BoxGeometry(.3,.24,.2),d,0,-.06,.92));
  for(const s of[-1,1]){const cv=new THREE.CatmullRomCurve3([[.14,.16,.38],[.42,.2,.26],[.62,.36,.02],[.52,.52,-.24]].map(p=>new THREE.Vector3(p[0]*s,p[1],p[2])));H.add(mesh(new THREE.TubeGeometry(cv,10,.055,6),mat(0x4e463c)));H.add(mesh(new THREE.SphereGeometry(.03,6,5),0x0a0806,s*.18,.08,.62));const e=new THREE.SphereGeometry(.12,8,5);e.scale(1.4,.4,.7);H.add(mesh(e,c,s*.3,.06,.32))}
  H.add(mesh(new THREE.CylinderGeometry(.08,.09,.14,8),0x8a6a3a,0,-.42,.12));const L=[];for(const[x,z]of[[-.3,.62],[.3,.62],[-.3,-.72],[.3,-.72]]){const g=new THREE.Group();g.position.set(x,.85,z);g.add(mesh(cap(.09,.14,.85),c));G.add(g);L.push(g)}const tail=mesh(cap(.02,.035,.75),d,0,1.35,-1.05);tail.rotation.x=.25;G.add(tail);
  const A=new Actor(G,{},{});A.extra=(dt,t)=>{const m=A.path||A.fake;A.ph+=dt*(m?4.2:0);L.forEach((l,i)=>l.rotation.x=m?Math.sin(A.ph+[0,3.14,3.14,0][i])*.42:0);H.rotation.x=.1+Math.sin(t*.9)*.07;H.rotation.y=Math.sin(t*.45)*.18;tail.rotation.z=Math.sin(t*2.1)*.45};A.head=H;return A}
export function ga(col=0xa8562a){const G=new THREE.Group();const b=new THREE.SphereGeometry(.13,9,7);b.scale(.8,.85,1.25);G.add(mesh(b,col,0,.2,0));const h=mesh(new THREE.SphereGeometry(.055,7,6),col,0,.36,.14);G.add(h);G.add(mesh(new THREE.ConeGeometry(.02,.06,5).rotateX(1.57),0xd8a030,0,.36,.21));G.add(mesh(new THREE.BoxGeometry(.012,.05,.07),0xc0281c,0,.42,.14));const t=mesh(new THREE.ConeGeometry(.08,.22,6).rotateX(-2.2),0x1f2a20,0,.3,-.2);G.add(t);for(const s of[-1,1])G.add(mesh(cap(.008,.008,.12,4),0xd8a030,s*.04,.12,0));const A=new Actor(G,{},{});A.extra=(dt,tt)=>{h.position.y=.36+(Math.sin(tt*2.3+A.ph)>.6?-.2:0);if(!A.path&&Math.random()<dt*.25&&A.home){A.walk([[A.home[0]+(Math.random()-.5)*4,A.home[1]+(Math.random()-.5)*4]],.7)}};return A}
// ---------- dàn nhân vật
export const CAST={
  ba:()=>person({h:1.5,skin:0xc49268,top:0x6b4a3a,pants:0x141210,sleeve:true,bun:true,hair:0x8c867c,face:{age:1}}),
  teo:()=>person({h:1.24,skin:0xb87844,top:0xd8d0bc,pants:0x2f4a6a,shorts:true,face:{}}),
  him:()=>person({h:1.18,skin:0xcb925e,top:0xc8788a,pants:0x2a2624,non:true,pig:true,dep:mat(0xc8c0a8),face:{}}),
  bi:()=>person({h:.98,skin:0xc48a58,top:0xe0c060,pants:0x5a4030,shorts:true,face:{}}),
  suu:()=>person({h:1.12,skin:0xbd8048,top:0x5f8a66,pants:0x3a3632,shorts:true,face:{}}),
  dan:()=>person({h:1.1,skin:0xbd8048,top:0xb86a3a,pants:0x3a3632,shorts:true,face:{}}),
  ti:()=>person({h:1.16,skin:0xd4a070,top:0xe8e0d0,pants:0x33506e,pig:true,scarf:0xb3261c,dep:mat(0xd8d0c0),face:{}}),
  lam:()=>person({h:1.68,skin:0xc99a70,top:0x8aa0a8,pants:0x3a3a40,cap:0x5a6a4a,face:{mustache:true}}),
  truong:()=>person({h:1.66,skin:0xb07848,top:0x56643a,pants:0x3c442c,sleeve:true,helmet:true,face:{}}),
  lang:()=>person({h:1.58,skin:0xc09468,top:0x2a2622,pants:0xd8d0bc,sleeve:true,beard:true,hair:0xd8d2c4,face:{age:1,blush:false}}),
  ban:()=>person({h:1.55,skin:0xcf9c70,top:0xa8b8a0,pants:0x1c1a1a,long:true,face:{}}),
  dl:()=>person({h:1.64,skin:0xb07848,top:0x5a4636,pants:0x26221e,sleeve:true,face:{}}),
  dn:()=>person({h:1.54,skin:0xc49268,top:0x7a4a3c,pants:0x141210,non:true,sleeve:true,face:{sad:true}}),
  co:()=>person({h:1.0,skin:0x9c7c60,top:0x5a4c3c,pants:0x3c3228,shorts:true,thin:true,face:{sad:true,blush:false}}),
  nhai:()=>person({h:1.1,skin:0xb48a64,top:0x5c4838,pants:0x2a221c,pig:true,thin:true,face:{sad:true,blush:false}}),
};
