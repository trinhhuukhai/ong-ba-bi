// Đồ nghề dựng cảnh, dùng chung cho mọi ngày
import {dungDep} from './dep.js';import * as THREE from '../vendor/three.module.js';
import {SITE,loc,U} from './world.js';import * as L from './landmarks.js';import {P} from './prefabs.js';import {Geo} from './geo.js';import * as D from './dodac.js';import {canvasTex} from './textures.js';import {dist,clamp,angLerp} from './util.js';
export {THREE,SITE,loc,L,P,Geo,canvasTex,dist,clamp,angLerp};
export const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
export const B=(x,z)=>loc(SITE.nhaBa,x,z);                       // toạ độ trong khuôn viên nhà bà
export const BH=(x,h,z)=>{const p=B(x,z);return[p[0],h,p[1]]};              // kèm độ cao trên mặt đất
export const ang=(x,z,tx,tz)=>Math.atan2(tx-x,tz-z);             // hướng của diễn viên
export const yaw=(x,z,tx,tz)=>ang(x,z,tx,tz)+Math.PI;            // hướng của người chơi
// tiếng nền theo thời khắc
export const AM={ngay:{ve:.2,gio:.1},chieu:{ve:.14,gio:.1,de:.06},toi:{de:.22,ech:.13,gio:.08},khuya:{de:.12,ech:.05,gio:.14,rung:.06},suong:{gio:.07,rung:.07,ech:.04},giong:{gio:.5,ech:.1},bao:{mua:.55,gio:.5,song:.06},song:{song:.3,gio:.16,de:.08},lu:{song:.42,lu:.3,gio:.26,ech:.1},im:{},xua:{gio:.24,rung:.05}};
export function scene(G,mood,amb,music=null,sec=0){G.mood.set(mood,sec);G.snd.ambience(typeof amb==='string'?AM[amb]:amb,sec||1.5);G.snd.setMusic(music)}
export function stand(G,k,p,to,pose='idle'){const a=typeof k==='string'?G.C[k]:k;a.at(p[0],p[1],to?ang(p[0],p[1],to[0],to[1]):a.yaw);a.pose=pose;a.look=null;a.talk=0;a.show(true);return a}
export const hide=(G,...k)=>k.forEach(q=>{G.C[q].stop();G.C[q].show(false)});
export function put(G,p,to){G.put(p[0],p[1],to?yaw(p[0],p[1],to[0],to[1]):undefined)}
export function mv(G,a,to,sp=1.5,run){if(typeof a==='string')a=G.C[a];if(G.auto){a.at(to[0],to[1],a.yaw);return Promise.resolve()}return G.goTo(a,to[0],to[1],sp,run)}
// đi thẳng, không dò đường (trong nhà, qua bậc thềm)
export function step(G,a,pts,sp=1.3){if(typeof a==='string')a=G.C[a];if(G.auto){const q=pts.at(-1);a.at(q[0],q[1],a.yaw);return Promise.resolve()}return a.walk(pts,sp)}
// một người dẫn đường, chờ người chơi theo kịp
export async function lead(G,a,x,z,{sp=2.7,r=5.5,label,far=11,mark=true}={}){const p=G.p;if(G.auto){a.at(x,z,a.yaw);return G.go(x+1,z+1,4)}
  let done=false;a.walk(G.nav.path(a.p.x,a.p.z,x,z)||[[x,z]],sp).then(()=>done=true);const m=mark?G.ui.mark(()=>[a.p.x,a.p.z],0,label):null;
  try{await G.until(()=>{const d=dist(p.x,p.z,a.p.x,a.p.z);if(!done){a.spd=d>far?0:d>far*.65?sp*.8:d<3.4?sp*1.25:sp}a.look=d>far||done?p:null;return done&&d<r})}finally{m?.off();a.look=null}}
export function mesh(G,g,c,x,y,z,o={}){const m=new THREE.Mesh(g,c.isMaterial?c:new THREE.MeshLambertMaterial({color:c,...o}));m.position.set(x,y,z);m.castShadow=true;G.scene.add(m);G.props.push(m);return m}
export const build=fn=>()=>{const g=new Geo();fn(g);return g};
export const giayKeo=build(g=>{if(D.co('giayKeo'))return D.giayKeo(g);g.box('do_',0,.012,0,.17,.012,.13,{ry:.4,col:1.25});g.box('do_',.05,.02,.03,.07,.02,.1,{ry:1.1,col:.8});g.box('daong',-.03,.012,-.02,.07,.05,.06,{ry:.8})});
const depCu=build(g=>D.depTre(g));export const dep=()=>{const q=dungDep();return q?{mesh:()=>q}:depCu()};
export const nonLa=build(g=>D.nonLa(g));
export const taiNai=build(g=>{g.box('vai',0,.16,0,.42,.3,.24,{col:[.55,.38,.3]})});
export const chai=build(g=>D.chaiDau(g));
export const dongThoc=build(g=>D.dongThoc(g)),trongDung=build(g=>D.trongDung(g)),quaiBi=build(g=>D.quaiBi(g));
export const longVit=build(g=>{for(let i=0;i<7;i++)g.box('voiTrang',Math.sin(i*2.1)*.07,.02+i*.008,Math.cos(i*1.7)*.07,.03,.012,.15,{ry:i*.9})});
export const chum=P.chum,cayRom=P.cayRom;
export const chumRong=build(g=>D.chum(g,0,0,0,1,{nuoc:false}));
// vệt vôi trắng ngang cổng
const voiTex=()=>canvasTex(256,48,(c,w,h)=>{for(let i=0;i<2600;i++){const y=h/2+(Math.random()+Math.random()+Math.random()-1.5)*h*.42,x=Math.random()*w;c.fillStyle=`rgba(255,253,244,${.25+Math.random()*.6})`;c.beginPath();c.arc(x,y,.6+Math.random()*2.3,0,7);c.fill()}});
let VT;export function voi(G,x,z,ry,w=2.5,d=.46){VT??=voiTex();const m=mesh(G,new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:VT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),x,G.w.ground(x,z)+.025,z);m.rotation.y=ry;m.castShadow=false;m.receiveShadow=true;return m}
export function voiCaLang(G,on=true){if(!G.voiM){VT??=voiTex();const l=G.w.kindsMap.truCong.list,m=G.voiM=new THREE.InstancedMesh(new THREE.PlaneGeometry(2.3,.46).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:VT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),l.length),o=new THREE.Object3D();const g=B(0,11.4);l.forEach((q,i)=>{const near=dist(q.x,q.z,g[0],g[1])<5;o.position.set(q.x,q.y+.03,q.z);o.rotation.y=q.ry;o.scale.setScalar(near?0:1);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.receiveShadow=true;m.frustumCulled=false;G.scene.add(m)}G.voiM.visible=on}
// chùm sáng máy chiếu bóng: từ ống kính loe ra bốn góc màn ảnh
export function chumSang(G,[ax,ay,az],[bx,by,bz],rong=3.3,cao=2.2,I=1){const N=9,P=[],K=[];for(let i=1;i<=N;i++){const s=i/N,g=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[bx+x*rong*s-ax,by+y*cao*s-ay,bz-az]);for(let j=0;j<4;j++){P.push(0,0,0,...g[j],...g[(j+1)%4]);K.push(0,1,1)}}
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('k',new THREE.Float32BufferAttribute(K,1));const m=mesh(G,q,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{time:U.uTime,I:{value:I}},vertexShader:'attribute float k;varying float d;varying vec3 w;void main(){d=k;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float d;varying vec3 w;uniform float time,I;void main(){float s=.82+.18*sin(w.x/max(d,.05)*3.1+time*.7)*sin(w.y/max(d,.05)*4.3-time*.5),f=.92+.08*sin(time*41.);gl_FragColor=vec4(vec3(1.,.94,.80)*I*s*f*.0105*mix(1.,.22,smoothstep(0.,1.,d))*smoothstep(0.,.02,d),1.);}'}),ax,ay,az);m.castShadow=false;m.frustumCulled=false;m.layers.set(2);G.cam.layers.enable(2);return m}   // lớp 2: máy quay của phim trong phim không thấy chùm sáng
// đèn dầu trong nhà, đuốc trên tay
export const denNha=G=>{const p=B(-1.62,1.3);return G.flame(p[0],G.w.ground(...p)+.92,p[1],.14,{I:6.2,r:10})};
export const duoc=(G,a,s=.42,I=9)=>G.flame(0,0,0,s,{I,r:17,tay:1,fol:a.cam('duoc')||(()=>({x:a.p.x+Math.sin(a.yaw-.5)*.42,y:a.p.y+a.g.userData.h*1.02,z:a.p.z+Math.cos(a.yaw-.5)*.42}))});
export const denTay=(G,a,s=.13,I=5)=>G.flame(0,0,0,s,{I,r:13,tay:1,fol:a.cam('den')||(()=>({x:a.p.x+Math.sin(a.yaw+.45)*.62,y:a.p.y+.72,z:a.p.z+Math.cos(a.yaw+.45)*.62}))});
export async function sang(G,s=1.4){G.post.u.fade.value=1;await G.fade(0,s)}
export async function toi(G,s=1.2,c){await G.fade(1,s,c)}
// bị bắt mà không phải bởi Ông Ba Bị
export async function lai(G,text,sub,p,to){G.mode='cine';G.snd.setMusic(null);G.snd.play('tim',{vol:.9});await toi(G,.5);G.ui.toast(text,sub,3);put(G,p,to);await G.wait(1.5);G.fear=0;G.mode='play';await G.fade(0,.8)}
export const near=(G,p,r)=>dist(G.p.x,G.p.z,p[0],p[1])<r;
// tối sầm rồi hiện ở chỗ khác
export async function cut(G,fn,s=.7){await toi(G,s);await fn();await G.wait(.25);await G.fade(0,s)}
