// Đèn bão: bầu dầu tán mép, hai ống gió, bóng thuỷ tinh, chụp khói, quai sắt. Dùng cho cả đèn cầm góc nhìn người chơi lẫn đèn trên tay nhân vật.
// Gốc toạ độ ở ngọn lửa; quai cao .150 m.
import * as THREE from '../vendor/three.module.js';
const V=(x,y,z=0)=>new THREE.Vector3(x,y,z),V2=(x,y)=>new THREE.Vector2(x,y);
const tien=(P,n=40)=>new THREE.LatheGeometry(P.map(p=>V2(...p)),n);
const cong=(P,n,r,k=10)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>V(...p))),n,r,k);
export const KINH=new THREE.LatheGeometry(new THREE.SplineCurve([[.0255,-.050],[.0335,-.040],[.0415,-.022],[.0440,-.004],[.0420,.014],[.0350,.033],[.0275,.047],[.0245,.057]].map(p=>V2(...p))).getPoints(26),44);
let KHO=null;
// trả về [hình, màu, loại]: loại 1 sắt sơn, 2 đồng, 3 thép trần
export function manhDen(){return KHO??=(()=>{const O=[];
  O.push([tien([[0,-.1285],[.050,-.1285],[.0548,-.1265],[.0575,-.1215],[.0580,-.1170],[.0592,-.1155],[.0592,-.1135],[.0580,-.1120],[.0580,-.1030],[.0562,-.0965],[.0520,-.0915],[.0440,-.0870],[.0330,-.0828],[.0250,-.0795],[.0228,-.0760],[.0228,-.0700]]),0x3e5a4c,1]);          // bầu dầu
  O.push([tien([[.0228,-.0705],[.0285,-.0690],[.0355,-.0600],[.0362,-.0560],[.0340,-.0545],[.0268,-.0540]]),0x3e5a4c,1]);                                                                    // đĩa đỡ bóng
  O.push([tien([[.0255,-.0600],[.0235,-.0480],[.0190,-.0400],[.0125,-.0345],[.0060,-.0320],[.0045,-.0300],[.0045,-.0250],[0,-.0250]],28),0xa8842e,2]);                                      // cổ bấc
  O.push([tien([[.0245,.0545],[.0292,.0560],[.0300,.0590],[.0262,.0615],[.0218,.0650],[.0208,.0700],[.0208,.0830],[.0262,.0858],[.0335,.0880],[.0345,.0905],[.0315,.0945],[.0220,.1000],[.0090,.1030],[0,.1034]]),0x3e5a4c,1]);  // chụp khói
  for(const s of[-1,1])O.push([cong([[s*.0505,-.0985],[s*.0600,-.0930],[s*.0660,-.0780],[s*.0672,-.0400],[s*.0672,.0200],[s*.0655,.0500],[s*.0570,.0690],[s*.0400,.0760],[s*.0190,.0770]],44,.0049,12),0x3e5a4c,1]);               // ống gió
  O.push([cong([[-.0700,.0480],[-.0722,.0700],[-.0690,.0980],[-.0540,.1260],[-.0290,.1445],[0,.1500],[.0290,.1445],[.0540,.1260],[.0690,.0980],[.0722,.0700],[.0700,.0480]],60,.0017,8),0x6a6f6a,3]);                                 // quai
  for(const s of[-1,1]){const g=new THREE.SphereGeometry(.0044,14,10);g.translate(s*.0702,.0480,0);O.push([g,0x6a6f6a,3])}
  for(const[y,r]of[[-.0230,.0448],[.0180,.0432]]){const g=new THREE.TorusGeometry(r,.0011,6,48).rotateX(Math.PI/2);g.translate(0,y,0);O.push([g,0x6a6f6a,3])}                                     // dây chắn bóng
  for(const s of[-1,1])O.push([cong([[s*.006,-.0540,.0340],[s*.0045,-.0230,.0452],[s*.0035,-.0040,.0462],[s*.0045,.0180,.0436],[s*.006,.0520,.0292]],22,.0010,6),0x6a6f6a,3]);
  {const g=new THREE.CylinderGeometry(.0115,.0125,.0085,20);g.rotateZ(-.42);g.translate(.0365,-.0822,.0130);O.push([g,0xa8842e,2]);const a=new THREE.CylinderGeometry(.0013,.0013,.034,8);a.rotateZ(Math.PI/2);a.translate(.0400,-.0475,0);O.push([a,0x6a6f6a,3]);const b=new THREE.CylinderGeometry(.0078,.0078,.0026,18);b.rotateZ(Math.PI/2);b.translate(.0575,-.0475,0);O.push([b,0xa8842e,2])}   // nắp rót dầu, núm vặn bấc
  return O})()}
// ---- chất liệu cho tay và đèn ngay trước mắt: tự tính ánh lửa từng điểm ảnh, vì ngọn đèn chỉ cách da hơn một gang
const NH='float hs(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}';
export function matGan(U,mau,loai,ao){return new THREE.ShaderMaterial({uniforms:{...U,uC:{value:new THREE.Color(mau)}},defines:{LOAI:loai,...(ao?{CO_AO:1}:{})},side:loai?THREE.DoubleSide:THREE.FrontSide,
  vertexShader:`varying vec3 vV,vN,vO;varying float vA;
    #ifdef CO_AO
    attribute vec4 aC;
    #endif
    void main(){vO=position;vec4 p=modelViewMatrix*vec4(position,1.);vV=p.xyz;vN=normalMatrix*normal;vA=1.;
    #ifdef CO_AO
    vA=clamp(aC.w*1.275,0.,1.);
    #endif
    gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying vec3 vV,vN,vO;varying float vA;uniform vec3 uLP,uC;uniform float uK;${NH}
    void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 v=normalize(-vV),l=uLP-vV,c=uC;float d=length(l);l/=d;float I=.0065/(d*d+.004),ao=.30+.70*vA;
    #if LOAI==0
      // da: loang hồng, lỗ chân lông, rìa tối ngả đỏ vì sáng thấm qua thịt
      float a=n3(vO*55.),b=n3(vO*150.+7.);c*=.86+.22*a;c=mix(c,c*vec3(1.08,.78,.70),smoothstep(.42,.85,b)*.45);vec3 q=vO*900.;n=normalize(n+(vec3(n3(q),n3(q+11.),n3(q+23.))-.5)*.16);
      float nl=dot(n,l),w=pow(max(0.,(nl+.22)/1.22),1.35);vec3 th=mix(vec3(1.,.34,.16),vec3(1.),smoothstep(-.05,.55,nl));float che=mix(1.,.42,smoothstep(.90,.975,-l.y));
      vec3 s=c*th*w*I*che*ao*1.25+c*vec3(1.,.30,.14)*I*.05*vA;float kh=pow(max(dot(n,normalize(l+v)),0.),22.)*.16*I*che*vA,ven=pow(1.-max(dot(n,v),0.),3.);
      s+=kh*vec3(1.,.8,.6);vec3 dem=c*vec3(.55,.75,1.25)*(.020+.030*max(0.,n.y)+.05*ven*max(0.,n.y+.3))*ao;
    #else
      float a=n3(vO*95.),b=n3(vO*420.),e=smoothstep(.56,.78,a*.62+b*.42+(vO.y<-.108?.13:0.));
      #if LOAI==1
      c=mix(c*(.80+.4*b),vec3(.16,.070,.030)*(.6+.8*b),e);float bong=mix(.55,.08,e),mu=mix(46.,12.,e);
      #elif LOAI==2
      c*=.65+.6*b;float bong=.9,mu=30.;
      #else
      c=mix(c*(.7+.5*b),vec3(.15,.075,.035),e*.7);float bong=.5,mu=24.;
      #endif
      float nl=dot(n,l),w=max(0.,(nl+.12)/1.12);float kh=pow(max(dot(n,normalize(l+v)),0.),mu)*bong*I;vec3 s=c*w*I*1.1+c*I*.10+kh*vec3(1.,.82,.58);float ven=pow(1.-max(dot(n,v),0.),4.);vec3 dem=c*vec3(.6,.8,1.25)*(.030+.045*max(0.,n.y))+vec3(.05,.07,.11)*ven*bong*.5;
    #endif
    gl_FragColor=vec4(s*vec3(1.,.80,.58)*uK+dem,1.);}`})}
// thuỷ tinh ám khói: trong ở giữa, ửng sáng ở rìa, cổ bóng đọng muội
export const matKinh=U=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:U,vertexShader:'varying vec3 vV,vN,vO;void main(){vO=position;vec4 p=modelViewMatrix*vec4(position,1.);vV=p.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*p;}',
  fragmentShader:`varying vec3 vV,vN,vO;uniform float uK;${NH}void main(){float f=1.-abs(dot(normalize(vN),normalize(-vV))),r=pow(f,2.6),y=vO.y;float muoi=smoothstep(.020,.055,y+.012*n3(vO*120.)),g=exp(-y*y*700.);vec3 c=vec3(1.,.60,.26)*(.16*g+.55*r*(.35+g))*uK+vec3(.10,.13,.18)*r*.35;float a=.05+.42*r+.10*g*min(uK,1.);a=mix(a,.62,muoi*.75);c=mix(c,vec3(.055,.034,.018)*(.3+uK),muoi*.7);gl_FragColor=vec4(c,a);}`});
// quầng sáng tan dần về 0, không lộ mép tròn
export const quangTex=()=>{const n=128,c=document.createElement('canvas');c.width=c.height=n;const q=c.getContext('2d'),d=q.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=Math.hypot(x-63.5,y-63.5)/63.5,k=r<1?Math.exp(-r*r*5.5)*Math.pow(1-r,1.4):0,i=(y*n+x)*4;d.data[i]=255*k;d.data[i+1]=255*k;d.data[i+2]=255*k;d.data[i+3]=255}q.putImageData(d,0,0);return new THREE.CanvasTexture(c)};
