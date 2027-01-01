// Ánh sáng hắt: nắng dội từ mặt đất lên, trời sáng lệch về phía mặt trời, và trong nhà thì sáng rọi vào từ cửa.
// Vá thẳng vào khúc chiếu sáng của three nên người, tường, đồ đạc cùng ăn một thứ ánh sáng. Nạp tệp này trước khi dựng chất liệu.
import * as THREE from '../vendor/three.module.js';
// Đối tượng trơn (không phải Vector) để mọi chất liệu dùng chung một chỗ, không bị chép riêng
const v=(x=0,y=0,z=0,w=0)=>({x,y,z,w});
export const SG={uHat:{value:v()},uQuang:{value:v()},uMtH:{value:v(0,0,1)},uTroi:{value:v()},uNen:{value:v()},uBuong:{value:v()},uBuong1:{value:v(1,0,1,0)},uCuaA:{value:v()},uCuaB:{value:v()},uCuaZ:{value:v()}};
for(const k of['lambert','phong'])Object.assign(THREE.ShaderLib[k].uniforms,SG);
const K=THREE.ShaderChunk;
K.lights_pars_begin+=`
#if defined(LAMBERT)||defined(PHONG)
uniform vec3 uHat,uQuang,uMtH,uTroi,uNen;uniform vec4 uBuong,uBuong1,uCuaA,uCuaB,uCuaZ;
// sáng từ một ô cửa chữ nhật (công thức đa giác của Lambert, bỏ qua phần cắt chân trời)
vec3 canhC(vec3 a,vec3 b){float c=clamp(dot(a,b),-.9999,.9999);return cross(a,b)*(acos(c)/sqrt(1.-c*c));}
float oCua(vec3 p,vec3 n,vec4 o,float z){vec3 a=normalize(vec3(o.x-o.z,o.y-o.w,z)-p),b=normalize(vec3(o.x+o.z,o.y-o.w,z)-p),c=normalize(vec3(o.x+o.z,o.y+o.w,z)-p),d=normalize(vec3(o.x-o.z,o.y+o.w,z)-p);vec3 F=(canhC(a,d)+canhC(d,c)+canhC(c,b)+canhC(b,a))*.1591549;float l=length(F),q=dot(F,n);return max(0.,(l*l+q)/(l+1.)*.85+q*.15);}
float trongB=0.;
vec3 satNha(vec3 w){vec2 d=w.xz-uBuong.xy;return vec3(d.x*uBuong.z-d.y*uBuong.w,w.y-uBuong1.x,d.x*uBuong.w+d.y*uBuong.z);}
vec3 hatSang(vec3 ir,vec3 pV,vec3 nV){vec3 n=(vec4(nV,0.)*viewMatrix).xyz;
  vec3 ng=ir+uHat*(.5-.5*n.y)*(1.-.35*max(n.y,0.))+uQuang*pow(.5+.5*dot(n,uMtH),2.);
  if(uBuong1.w<.5)return ng;
  vec3 wp=((vec4(pV,1.)-viewMatrix[3])*viewMatrix).xyz,p=satNha(wp+n*.12);
  float hien=smoothstep(uBuong1.y+.30,uBuong1.y+.05,abs(p.x))*step(uBuong1.z,p.z)*smoothstep(uCuaZ.z+.15,uCuaZ.z-.5,p.z)*step(-.1,p.y)*step(p.y,4.6);
  trongB=step(abs(p.x),uBuong1.y+.02)*step(uCuaZ.x,p.z)*step(p.z,uBuong1.z+.02)*step(-.5,p.y)*step(p.y,5.);
  if(trongB<.5)return mix(ng,ng*vec3(.62,.60,.58)+uHat*.10,hien);
  vec3 m=vec3(n.x*uBuong.z-n.z*uBuong.w,n.y,n.x*uBuong.w+n.z*uBuong.z);
  float a=oCua(p,m,uCuaA,uCuaZ.y),b=oCua(p,m,uCuaB,uCuaZ.y);
  float xa=1./(1.+.10*max(0.,uCuaZ.y-p.z)*max(0.,uCuaZ.y-p.z));
  // góc tường, chân tường tối dần
  vec2 kx=vec2(uBuong1.y-abs(p.x),min(p.z-uCuaZ.x,uBuong1.z-p.z))-.12;float gc=(1.-.42*exp(-max(kx.x,0.)*3.2)*(1.-abs(m.x)))*(1.-.42*exp(-max(kx.y,0.)*3.2)*(1.-abs(m.z)))*(1.-.40*exp(-max(p.y,0.)*3.5)*(1.-abs(m.y)));
  return(uTroi*(a+b)+uNen*(.55+.45*xa)*(1.+.25*m.z-.20*m.y)*mix(1.,.55,smoothstep(2.2,4.4,p.y)))*gc;}
#endif
`;
{const a='#if NUM_LIGHT_PROBE_GRIDS > 0\n\t\tvec3 probeWorldPos';if(!K.lights_fragment_begin.includes(a))console.warn('chunk đổi: lights_fragment_begin');K.lights_fragment_begin=K.lights_fragment_begin.replace(a,'#if defined(LAMBERT)||defined(PHONG)\n\tirradiance=hatSang(irradiance,geometryPosition,geometryNormal);\n\t#endif\n\t'+a)}
// Buồng nào gần người nhìn nhất thì tính sáng cho buồng ấy. cua: [x giữa, y giữa, nửa rộng, nửa cao] so với nền nhà; zs,zt: vách sau, vách trước; hien: mép hiên
const BUONG=[
  {s:'nhaBa',rong:4.40,zs:-2.12,zt:1.99,cz:2.05,hien:4.4,co:.32,cua:[[-.05,1.08,1.14,1.08],[2.70,1.30,.74,.56]]},
  {s:'hoang',rong:3.89,zs:-2.30,zt:2.29,cz:2.40,hien:3.5,co:.10,cua:[[.10,.95,1.05,.92],[1.35,3.0,.9,.7]]},
];
const C=new THREE.Color(),D=new THREE.Color();
const dat=(o,c,k=1)=>{o.x=c.r*k;o.y=c.g*k;o.z=c.b*k};
// c: thời khắc hiện tại; hemi, sun: đèn trời và mặt trời đã chỉnh; d: hướng nắng
export function capNhatSang(c,hemi,sun,d,p,SITE){const nang=sun.intensity*(c.moon>.5?.35:1),cao=Math.max(d.y,0),trong=1-Math.min(1,Math.max(0,c.cloud*1.3-.55))*.5;
  C.copy(sun.color);dat(SG.uHat.value,D.setRGB(C.r*.44,C.g*.33,C.b*.22),nang*(.10+.52*cao)*trong);
  dat(SG.uQuang.value,C.lerp(hemi.color,.35),nang*.13*trong);const L=Math.hypot(d.x,d.z)||1;SG.uMtH.value.x=d.x/L*.94;SG.uMtH.value.y=.34;SG.uMtH.value.z=d.z/L*.94;
  let b=null,bd=400;for(const q of BUONG){const s=SITE[q.s];if(s.y===undefined)continue;const e=(s.x-p.x)**2+(s.z-p.z)**2;if(e<bd){bd=e;b=q}}
  SG.uBuong1.value.w=b?1:0;if(!b)return;const s=SITE[b.s];Object.assign(SG.uBuong.value,{x:s.x,y:s.z,z:Math.cos(s.ry),w:Math.sin(s.ry)});Object.assign(SG.uBuong1.value,{x:s.y+b.co,y:b.rong,z:b.zt});Object.assign(SG.uCuaZ.value,{x:b.zs,y:b.cz,z:b.hien});
  for(const[k,q]of[['uCuaA',b.cua[0]],['uCuaB',b.cua[1]]])Object.assign(SG[k].value,{x:q[0],y:q[1],z:q[2],w:q[3]});
  // ngoài cửa: sân nắng và chân trời sáng; nắng chiếu về phía cửa thì sáng hơn
  const truoc=Math.max(0,d.x*Math.sin(s.ry)+d.z*Math.cos(s.ry)),h=c.hI;C.copy(sun.color).multiplyScalar(nang*(.34+.5*truoc)*trong);D.copy(hemi.color).multiplyScalar(h*1.15).add(C);dat(SG.uTroi.value,D,2.5);dat(SG.uNen.value,D.lerp(C.copy(D).multiply(new THREE.Color(1,.86,.62)),.6),.19)}
