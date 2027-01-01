// Bề mặt nhà cửa: độ lồi lõm tính từ ảnh ngay trên card hình, vữa tróc có bề dày, gạch chìm mạch, ánh bóng theo độ nhám.
import * as THREE from '../vendor/three.module.js';
const HF=THREE.HalfFloatType,B8=THREE.UnsignedByteType;
const HS='float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}';
let qd,cam,sc;
function ve(r,rt,u,fs){if(!qd){cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);sc=new THREE.Scene();qd=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qd.frustumCulled=false;sc.add(qd)}
  const m=qd.material=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+fs}),c=r.getRenderTarget();r.setRenderTarget(rt);r.render(sc,cam);r.setRenderTarget(c);m.dispose();return rt.texture}
const tam=(n,type)=>new THREE.WebGLRenderTarget(n,n,{type,depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,anisotropy:8});
// nhiễu lặp được: R gợn lớn, G khoảng cách tới vết nứt, B hạt nhỏ, A đốm
export const nhieu=(r,n=1024,nhe=false)=>ve(r,tam(n,nhe?B8:HF),{},HS+`
  float v(vec2 p,float P){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,P),b=mod(i+1.,P);return mix(mix(hs(a),hs(vec2(b.x,a.y)),f.x),mix(hs(vec2(a.x,b.y)),hs(b),f.x),f.y);}
  float fb(vec2 p,float P,int n){float s=0.,a=.5,w=0.;for(int i=0;i<7;i++){if(i>=n)break;s+=a*v(p*P,P);w+=a;a*=.52;P*=2.;}return s/w;}
  vec3 vo(vec2 p,float P){vec2 i=floor(p*P),f=fract(p*P),mr=vec2(0.);float d=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=mod(i+g,P),q=g+vec2(hs(c),hs(c+17.3))-f;float l=dot(q,q);if(l<d){d=l;mr=q;id=hs(c+5.1);}}float e=9.;for(int y=-2;y<3;y++)for(int x=-2;x<3;x++){vec2 g=vec2(x,y),c=mod(i+g,P),q=g+vec2(hs(c),hs(c+17.3))-f;if(dot(mr-q,mr-q)>1e-5)e=min(e,dot(.5*(mr+q),normalize(q-mr)));}return vec3(sqrt(d),e,id);}
  void main(){vec2 w=u+(vec2(fb(u+.13,8.,4),fb(u+.57,8.,4))-.5)*.09;vec3 a=vo(w,4.),b=vo(u+(vec2(fb(u+.3,16.,3),fb(u+.8,16.,3))-.5)*.03,14.);gl_FragColor=vec4(fb(u,4.,6),clamp(a.y*6.,0.,1.),fb(u,64.,4),b.z>.35?b.x:1.);}`);
// nếp vải: các lằn gấp mềm chạy dọc, nhập vào nhau. RG độ dốc, B độ cao
export const NEP={value:null};
export const nepVai=(r,n=1024)=>NEP.value=ve(r,tam(n,B8),{},HS+`
  float vv(vec2 p,vec2 P){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,P),b=mod(i+1.,P);return mix(mix(hs(a),hs(vec2(b.x,a.y)),f.x),mix(hs(vec2(a.x,b.y)),hs(b),f.x),f.y);}
  float lan(vec2 p,vec2 P,float k){float n=2.*vv(p*P,P)-1.;return pow(clamp(1.228-sqrt(n*n+.052),0.,1.),k);}
  float H(vec2 p){vec2 w=p+vec2(vv(p*3.+.3,vec2(3.)),vv(p*4.+.7,vec2(4.)))*.16+vec2(vv(p*9.,vec2(9.)),0.)*.030;
    float a=lan(w,vec2(7.,2.),2.2),b=lan(w+.37,vec2(13.,4.),2.6),c=lan(vec2(w.x+w.y,w.y)+.13,vec2(10.,3.),3.),e=vv(p*vec2(5.,3.),vec2(5.,3.)),f=lan(w+.61,vec2(29.,11.),2.);return a*.50*smoothstep(.15,.7,e)+b*.24*smoothstep(.75,.3,e)+c*.22+f*.05;}
  void main(){const float e=1./512.;float h=(H(u)*2.+H(u+vec2(e,0.))+H(u-vec2(e,0.))+H(u+vec2(0.,e))+H(u-vec2(0.,e)))/6.;vec2 g=vec2(H(u+vec2(e*1.5,0.))-H(u-vec2(e*1.5,0.)),H(u+vec2(0.,e*1.5))-H(u-vec2(0.,e*1.5)))/(3.*e);gl_FragColor=vec4(clamp(g*.055+.5,0.,1.),clamp(h*1.15,0.,1.),1.);}`);
// từ ảnh màu ra độ cao. kieu 0: theo độ sáng; 1: gạch đỏ mạch sáng; 2: mạch tối
const CAO=`uniform sampler2D t;uniform float px;uniform int kieu;float L(vec3 c){return sqrt(dot(c,vec3(.3,.59,.11)));}float dm(vec3 c){return c.r/max(.02,c.r+c.g+c.b);}
  float mo(vec2 p,float l){float e=px*exp2(l)*.5;return .25*(L(textureLod(t,p+vec2(e,e),l).rgb)+L(textureLod(t,p+vec2(-e,e),l).rgb)+L(textureLod(t,p+vec2(e,-e),l).rgb)+L(textureLod(t,p-vec2(e,e),l).rgb));}
  float mach(vec2 p,float l){float e=px*exp2(l)*.5;return .25*(dm(textureLod(t,p+vec2(e,e),l).rgb)+dm(textureLod(t,p+vec2(-e,e),l).rgb)+dm(textureLod(t,p+vec2(e,-e),l).rgb)+dm(textureLod(t,p-vec2(e,e),l).rgb));}
  float H(vec2 p){float a=mo(p,.4),b=mo(p,2.),c=mo(p,5.),nh=(a-b)*1.1+(b-c)*.55;if(kieu==0)return .5+nh;if(kieu==1)return smoothstep(.43,.60,mach(p,1.3))*.72+nh*.55+.1;return clamp(.62+(a-b)*.8+(b-c)*1.5,0.,1.);}`;
export const loiLom=(r,t,{kieu=0,k=1,n=1024}={})=>ve(r,tam(n,B8),{t:{value:t},px:{value:1/(t.image?.width||1024)},kieu:{value:kieu},k:{value:k}},CAO+`uniform float k;void main(){float e=px,h=H(u),a=H(u+vec2(e,0.))-H(u-vec2(e,0.)),b=H(u+vec2(0.,e))-H(u-vec2(0.,e));vec3 N=normalize(vec3(-a*k*9.,-b*k*9.,1.));float l=(H(u+vec2(e*9.,0.))+H(u-vec2(e*9.,0.))+H(u+vec2(0.,e*9.))+H(u-vec2(0.,e*9.)))*.25;gl_FragColor=vec4(N.xy*.5+.5,clamp(.5+(h-l)*1.3,0.,1.),clamp(h,0.,1.));}`);
// ---------- khúc mã dùng trong chất liệu
export const NHIN=`uniform float uWet;uniform sampler2D tNh;float gNham=.9,gF0=.035;
  ${HS}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
  vec3 nx(vec3 c,float s,vec3 t){return mix(vec3(dot(c,vec3(.3,.59,.11))),c,s)*t;}
  mat3 khung(vec3 p,vec3 N,vec2 uv){vec3 q0=dFdx(p),q1=dFdy(p);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 a=cross(q1,N),b=cross(N,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y;float d=max(dot(T,T),dot(B,B)),k=d>1e-20?inversesqrt(d):0.;return mat3(T*k,B*k,N);}
  float bongG(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(l+v);float a=r*r,a2=a*a,nh=max(dot(n,h),0.),nl=max(dot(n,l),0.),nv=max(dot(n,v),1e-3),d=nh*nh*(a2-1.)+1.;return a2/(3.14159*d*d)*.5/(mix(2.*nl*nv,nl+nv,a)+1e-4);}`;
// đèn, nắng: thêm ánh bóng theo độ nhám (GGX); trời hắt ở góc xiên
export const LB=THREE.ShaderChunk.lights_lambert_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );','reflectedLight.directDiffuse+=irradiance*BRDF_Lambert(material.diffuseColor);{float f=gF0+(1.-gF0)*pow(1.-max(dot(geometryViewDir,normalize(geometryViewDir+directLight.direction)),0.),5.);reflectedLight.directDiffuse+=irradiance*min(bongG(geometryNormal,geometryViewDir,directLight.direction,gNham)*f,6.);}');
export const HATT=`#include <lights_fragment_end>
  {float nv=max(dot(geometryNormal,geometryViewDir),0.),f=gF0+(max(1.-gNham,gF0)-gF0)*pow(1.-nv,5.);vec3 rf=(vec4(reflect(-geometryViewDir,geometryNormal),0.)*viewMatrix).xyz,tr=mix(hemisphereLights[0].groundColor,hemisphereLights[0].skyColor*1.5+uQuang*.8,smoothstep(-.25,.35,rf.y));tr=mix(tr,uTroi*.22*smoothstep(0.,.9,dot(rf,vec3(uBuong.w,0.,uBuong.z)))+uNen*.5,trongB);reflectedLight.indirectDiffuse+=tr*f*(1.-.6*gNham)*.3183;}`;
// kieu: cách suy độ cao; go: độ gồ; nham: độ nhám; day: bề sâu mạch (m)
export const THONGSO={voiVang:{nham:.9},voiTrang:{nham:.9},voiXanh:{nham:.9},gach:{kieu:1,go:1.25,nham:.86,day:.012},daong:{kieu:2,go:1.0,nham:.93,day:.016},san:{kieu:2,go:.8,nham:.52,f0:.04,day:.007},ngoi:{kieu:2,go:1,nham:.78},xm:{go:1.1,nham:.84},go:{kieu:2,go:.9,nham:.56,f0:.04},phen:{kieu:2,go:1.1,nham:.72},rom:{go:1.2,nham:.9},vo:{go:1.3,nham:.95},dat_:{go:1.2,nham:.95},datNen:{go:1.2,nham:.95},treKho:{go:.8,nham:.50,f0:.04},tre:{go:.8,nham:.45,f0:.04},coi:{kieu:2,go:1,nham:.8}};
const GACHREU=(s,t,r)=>`{vec3 c=nx(diffuseColor.rgb,${s},vec3(${t}));c*=.82+.36*D.b;c=mix(c,vec3(.060,.064,.048),smoothstep(.42,.88,A.r*.62+B.r*.42)*${r});c=mix(c,c*vec3(.55,.56,.48),smoothstep(.55,.0,vYl+.35*(B.r-.5))*.7);c=mix(c,vec3(.070,.082,.040),smoothstep(.56,.82,B.r*.6+D.r*.3+.22*smoothstep(.6,.0,vYl))*.6);diffuseColor.rgb=c;gNham=.9;}`;
// phong hoá theo ảnh chụp làng thật
const THAN={gach:GACHREU('.60','.90,.86,.88','.46'),daong:GACHREU('.58','.86,.84,.86','.42'),xm:GACHREU('.8','.94,.94,.94','.40'),
  ngoi:'{vec2 tq=vWw.xz*.9;float nha=hs(floor(vWw.xz*.028));vec3 c=nx(diffuseColor.rgb,.46+.22*nha,vec3(.74,.71,.72)*(.84+.26*nha));c*=.80+.40*vn(floor(tq*vec2(5.2,4.3))*1.7);c=mix(c,vec3(.052,.056,.040),smoothstep(.40,.86,A.r*.62+B.r*.42)*.62);c=mix(c,vec3(.085,.100,.040),smoothstep(.56,.72,B.r*.55+D.r*.45)*.45);diffuseColor.rgb=c;}',
  rom:'diffuseColor.rgb=nx(diffuseColor.rgb,.58,vec3(.84,.81,.80))*(.72+.5*A.r)*(.86+.28*D.r);',
  san:'{vec3 c=nx(diffuseColor.rgb,.70,vec3(.90,.86,.88))*(.86+.28*B.r);float di=smoothstep(.40,.66,A.r*.6+B.r*.4);c=mix(c,c*vec3(.66,.60,.54),di*.6);gNham=clamp(.40+.34*di+.14*(D.r-.5),.25,.95);diffuseColor.rgb=c;}',
  dat_:'diffuseColor.rgb=nx(diffuseColor.rgb,.7,vec3(.92))*(.80+.4*B.r);',datNen:'diffuseColor.rgb*=.80+.4*B.r;',
  go:'{diffuseColor.rgb=nx(diffuseColor.rgb,.80,vec3(1.))*(.84+.32*B.r);gNham=clamp(.50+.28*(B.r-.5)+.2*D.r,.3,.9);}',
  phen:'diffuseColor.rgb*=.78+.44*B.r;',vo:'diffuseColor.rgb*=.80+.4*A.r;',
  treKho:'{vec3 c=diffuseColor.rgb*(.72+.5*B.r);c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.98,.97,.92),.25+.5*A.r);c=mix(c,c*vec3(.5,.5,.42),smoothstep(.35,.0,vYl)*.8);diffuseColor.rgb=c;}',
  tre:'diffuseColor.rgb*=.78+.44*D.r;'};
// tường vôi: vữa trát tay gợn nhẹ, nhiều lớp vôi cũ, nứt chân chim, ẩm mốc từ chân lên, vệt nước mưa; chỗ tróc thấy bề dày vữa và gạch bên trong
const TUONGVOI=`
  nW0=normalize((vec4(vNormal*(gl_FrontFacing?1.:-1.),0.)*viewMatrix).xyz);tg=normalize(vec2(nW0.z,-nW0.x)+1e-5);float ngang=step(.6,abs(nW0.y));vec2 w=ngang>.5?vWw.xz:vec2(dot(vWw.xz,tg),vWw.y);
  vec3 vT=normalize(cameraPosition-vWw);vec2 vp=vec2(dot(vT.xz,tg),vT.y)/max(.28,abs(dot(vT,nW0)));
  float cao=vYl,tb=0.,xa=length(vViewPosition);{vec3 q=satNha(vWw+nW0*.12);tb=uBuong1.w*step(abs(q.x),uBuong1.y+.03)*step(uCuaZ.x-.02,q.z)*step(q.z,uBuong1.z+.03)*step(-.4,q.y)*step(q.y,5.);if(tb>.5)cao=q.y;}
  vec4 A=texture2D(tNh,w*.11),B=texture2D(tNh,w*.37+.31),D=texture2D(tNh,w*1.6+.7);
  vec3 tbv=textureLod(map,vMapUv,7.).rgb,c=nx(mix(tbv,diffuseColor.rgb,tb>.5?.40:.85),tb>.5?.74:.52,tb>.5?vec3(1.08,1.,.95):vec3(1.,.985,.97));
  vec4 F=texture2D(tNh,w*4.3+vec2(.2,.6));c*=.90+.22*A.r+.10*(B.r-.5);{float ho_=texture2D(tNh,vec2(w.x*.7+w.y*.5,w.y*3.1-w.x*.4)).r;c*=1.+.16*(ho_-.5)+.30*(F.r-.5)*(D.r);c*=1.-.34*smoothstep(.60,.74,F.b)*smoothstep(.45,.6,D.r);}
  #ifdef KY
  #define GON(P) (texture2D(tNh,(P)*.23).r*.020+texture2D(tNh,(P)*.9+.4).r*.0042+texture2D(tNh,(P)*2.3).b*.0016+texture2D(tNh,(P)*6.1).r*.0011)
  {const float E=.0035;float g0=GON(w);gr=vec2(GON(w+vec2(E,0.))-g0,GON(w+vec2(0.,E))-g0)/E;}
  #endif
  {float m=B.r*.62+D.r*.25+A.r*.30,lop=smoothstep(.700,.712,m+(tb>.5?-.035:0.)+.05*smoothstep(1.2,.2,cao));vec3 cu=mix(vec3(.60,.59,.54),vec3(.50,.58,.56),step(.5,A.b))*(.86+.25*D.r);c=mix(c,cu*mix(.86,1.,smoothstep(.712,.735,m)),lop*.82);}
  {float nu=texture2D(tNh,w*.19+.12).g,ch=smoothstep(.50,.62,texture2D(tNh,w*.07+.43).r);c*=1.-.62*(1.-smoothstep(0.,.028+.0006*xa,nu))*ch;}
  if(tb>.5){
    c*=mix(vec3(1.),vec3(.70,.62,.52),smoothstep(1.9,3.8,cao+.5*A.r)*.75);
    float ke=.80+.006*sin(w.x*3.1)+.010*(B.r-.5);c=mix(c,nx(c,.55,vec3(.50,.45,.37)*(.72+.56*B.r)),smoothstep(ke+.004,ke-.004,cao));c*=1.-.5*smoothstep(.010,.004,abs(cao-ke-.006));
    c*=1.-.30*smoothstep(.30,0.,cao+.22*(B.r-.5));c*=1.-.14*smoothstep(.5,.7,B.r)*smoothstep(1.7,.9,cao);
  }else{
    float wx=w.x+.16*(B.r-.5)+.04*(D.r-.5),v1=texture2D(tNh,vec2(wx*.83,w.y*.21)).r,v2=texture2D(tNh,vec2(wx*3.1,w.y*.10+.4)).r,v3=texture2D(tNh,vec2(wx*9.,w.y*.21+.8)).r,mua=smoothstep(.49,.66,v1*.16+v2*.34+v3*.26+A.b*.0+texture2D(tNh,w*.13+.77).r*.26);c=mix(c,c*vec3(.50,.49,.44),mua*(.35+.45*smoothstep(1.,2.8,cao)));c=mix(c,vec3(.085,.088,.070),smoothstep(.60,.80,v1*.5+v2*.3+B.r*.3)*smoothstep(1.4,3.1,cao)*.55);
    c=mix(c,c*vec3(.60,.60,.54),smoothstep(.44,.66,A.r*.7+B.r*.3)*.62);c=mix(c,c*vec3(1.16,1.15,1.12),smoothstep(.50,.36,A.r*.6+B.r*.4)*.8);c*=.90+.2*smoothstep(.35,.65,D.r);c=mix(c,c*vec3(.74,.72,.66),smoothstep(.50,.62,B.r)*.5);
    float am=.34+.55*texture2D(tNh,vec2(w.x*.09,.3)).r+.16*(texture2D(tNh,vec2(w.x*.7,.6)).r-.5)-cao*1.05;c=mix(c,c*vec3(.50,.50,.44)*(.80+.4*B.r),smoothstep(-.02,.10,am)*.78);c+=vec3(.10)*smoothstep(-.05,-.02,am)*smoothstep(.03,-.02,am)*smoothstep(.45,.6,B.r);
    c=mix(c,vec3(.070,.082,.045),smoothstep(.52,.80,B.r*.6+D.r*.3+am*.5)*.72*step(cao,1.6));
    c=mix(c,vec3(.20,.145,.095)*(.8+.5*D.r),smoothstep(.38,0.,cao)*smoothstep(.36,.62,D.a*.25+D.r*.8)*.8);
    #define MAT(P) (texture2D(tNh,(P)*.088).r*.66+texture2D(tNh,(P)*.47+.2).r*.27+texture2D(tNh,(P)*2.6).r*.075)
    float ng=.538+.062*smoothstep(.30,1.5,cao)+.05*smoothstep(1.6,2.5,cao)+.35*ngang+.045*(1.-vKn),m0=MAT(w),ho=smoothstep(ng,ng+.0035+.0006*xa,m0);
    if(m0>ng-.05){
      vec2 w1=w;float m1=m0,day=1.;
      #ifdef KY
      w1=w-vp*.022;m1=MAT(w1);day=smoothstep(ng,ng+.004,m1);
      #endif
      vec2 gu=w1/1.08;vec3 ga=texture2D(tG,gu).rgb;
      #ifdef KY
      {vec4 q=texture2D(tGn,gu);gu-=vp*(1.-q.a)*.011;ga=texture2D(tG,gu).rgb*mix(.45,1.1,texture2D(tGn,gu).b*1.1);}
      #endif
      ga=nx(ga,.74,vec3(.86,.80,.80));ga=mix(ga,ga*vec3(.6,.62,.5),smoothstep(.4,.8,B.r));ga*=mix(1.,.42,smoothstep(ng+.055,ng+.004,m1));
      c*=1.+.10*smoothstep(ng-.03,ng,m0)*(1.-ho);c=mix(c,mix(nx(tbv,.35,vec3(.62,.58,.50))*(.7+.5*D.b),ga,day),ho);
      #ifdef KY
      {const float E=.004;vec2 dm=vec2(MAT(w+vec2(E,0.))-m0,MAT(w+vec2(0.,E))-m0)/E;gr=mix(gr,vec2(0.),ho)-dm*smoothstep(ng-.016,ng-.001,m0)*(1.-ho)*.9;if(ho>.5)gr=-(texture2D(tGn,gu).xy*2.-1.)*1.1*day-dm*(1.-day)*2.2;}
      #endif
    }
  }
  diffuseColor.rgb=c;`;
// o: {nh: nhiễu, nm: pháp tuyến + độ cao, gach, gachN, ky: bản kỹ}
export function matNen(m,k,o){const q=THONGSO[k]||{},voi=/^voi/.test(k),ky=!!o.ky,lom=ky&&!!o.nm&&!voi;if(ky)m.defines={...(m.defines||{}),KY:''};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uWet:o.uWet,tNh:{value:o.nh},tNm:{value:o.nm||null},tG:{value:o.gach||null},tGn:{value:o.gachN||null}});
    s.vertexShader='varying vec3 vWw;varying float vYl,vKn;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vYl=position.y;vKn=0.;vec4 ww_=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      ww_=instanceMatrix*ww_;vKn=1.;
      #endif
      vWw=(modelMatrix*ww_).xyz;`);
    const dau=`gNham=${(q.nham??.9).toFixed(3)};gF0=${(q.f0??.035).toFixed(3)};`;
    const map=voi?`#include <map_fragment>\n${dau}{${TUONGVOI}}`:`${dau}vec2 uvn=vMapUv;
      ${lom?`mat3 tbn_=khung(-vViewPosition,normalize(vNormal)*(gl_FrontFacing?1.:-1.),vMapUv);float xa_=length(vViewPosition);
      ${q.day?`if(xa_<9.){vec3 vt=normalize(vViewPosition)*tbn_;float mu=length(dFdx(vMapUv))/max(1e-6,length(dFdx(vViewPosition)));vec2 b=vt.xy/max(vt.z,.30)*${q.day.toFixed(4)}*mu*smoothstep(9.,5.,xa_);float h=texture2D(tNm,uvn).a;h=texture2D(tNm,uvn-b*(1.-h)).a;uvn-=b*(1.-h);}`:''}
      vec4 nm=texture2D(tNm,uvn);`:''}
      diffuseColor*=texture2D(map,uvn);${lom?`diffuseColor.rgb*=mix(1.,clamp(nm.b*2.,.35,1.25),.55);`:''}
      {vec2 w=abs(vNormal.y)>2.?vWw.xz:vec2(vWw.x*.83+vWw.z,vWw.y+.3*(vWw.x-vWw.z));vec4 A=texture2D(tNh,w*.11),B=texture2D(tNh,w*.37+.31),D=texture2D(tNh,w*1.6+.7);${THAN[k]||'diffuseColor.rgb*=.84+.32*B.r;'}}`;
    const nor=(voi?(ky?`normal=normalize((viewMatrix*vec4(normalize(nW0-vec3(tg.x,0.,tg.y)*gr.x-vec3(0.,1.,0.)*gr.y),0.)).xyz);`:''):lom?`{vec2 x=(nm.xy*2.-1.)*${(q.go??1).toFixed(2)};normal=normalize(tbn_*vec3(x,sqrt(max(.05,1.-min(.95,dot(x,x))))));}`:'')+
      `if(uWet>.01){vec3 q=satNha(vWw);float kho=uBuong1.w*step(abs(q.x),uBuong1.y+.1)*step(uCuaZ.x,q.z)*step(q.z,uCuaZ.z)*step(-.5,q.y)*step(q.y,5.);float uot=uWet*(1.-kho)*smoothstep(.1,.9,(vec4(normal,0.)*viewMatrix).y*.5+.55);gNham=mix(gNham,gNham*.45,uot);}`;
    s.fragmentShader='varying vec3 vWw;varying float vYl,vKn;uniform sampler2D tNm,tG,tGn;'+NHIN+'\n'+s.fragmentShader.replace('#include <lights_lambert_pars_fragment>',LB).replace('#include <map_fragment>',map).replace('#include <normal_fragment_maps>',nor).replace('#include <lights_fragment_end>',HATT).replace('void main() {','void main() {vec2 gr=vec2(0.),tg=vec2(1.,0.);vec3 nW0=vec3(0.,1.,0.);');
  };m.customProgramCacheKey=()=>'nen3_'+k+(ky?1:0);return m}
// tre khô: đốt, thớ dọc, vết sém
export const veTre=(rng,canvasTex,xanh)=>{const r=rng(xanh?31:29),t=canvasTex(256,512,(g,w,h)=>{g.fillStyle=xanh?'#8f9a56':'#b3a273';g.fillRect(0,0,w,h);for(let x=0;x<w;x++){const k=r();g.fillStyle=k<.5?`rgba(70,52,24,${r()*.30})`:`rgba(246,236,198,${r()*.26})`;g.fillRect(x,0,1+r()*2,h)}
  for(let i=0;i<70;i++){const x=r()*w,y=r()*h,l=20+r()*120;g.fillStyle=`rgba(${r()<.6?'60,46,26':'150,146,128'},${.06+r()*.16})`;g.beginPath();g.ellipse(x,y,1+r()*5,l/2,0,0,7);g.fill()}
  for(const y of[88,262,430]){let a=g.createLinearGradient(0,y-30,0,y+26);a.addColorStop(0,'rgba(60,44,24,0)');a.addColorStop(.48,'rgba(56,40,20,.50)');a.addColorStop(.52,'rgba(236,226,190,.55)');a.addColorStop(1,'rgba(236,226,190,0)');g.fillStyle=a;g.fillRect(0,y-30,w,56);g.fillStyle='rgba(38,26,12,.80)';g.fillRect(0,y-2,w,3);g.fillStyle='rgba(250,240,206,.5)';g.fillRect(0,y+2,w,2)}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.repeat.set(5,1);return t};
