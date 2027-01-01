// Ngọn lửa: đuốc thì lưỡi lửa cuộn, tàn bay, ngả ngược hướng chạy; đèn dầu thì giọt lửa lặng, chân xanh.
import * as THREE from '../vendor/three.module.js';
const G=new THREE.PlaneGeometry(1,1,1,10);
const VS=`uniform vec3 uLean;uniform float uG,uDay;varying vec2 vU;
void main(){vU=uv;vec3 c=modelMatrix[3].xyz;float W=length(modelMatrix[0].xyz),H=length(modelMatrix[1].xyz);vec3 r=normalize(cross(vec3(0.,1.,0.),cameraPosition-c)),u=normalize(mix(vec3(0.,1.,0.),vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),.45));
  vec3 p=c+r*position.x*W+u*(uv.y-uG)*H+uLean*H*pow(max(uv.y-uG*.6,0.),1.5);vec4 v=viewMatrix*vec4(p,1.);float d=length(v.xyz);v.xyz*=1.-min(uDay,d*.4)/d;gl_Position=projectionMatrix*v;}`;
const CH=`uniform float uT,uR,uK;uniform vec3 uC;varying vec2 vU;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n2(p)*.56+n2(p*2.1+5.3)*.29+n2(p*4.3+1.7)*.15;}`;
const DUOC=`float lua(vec2 u,out float nong){float x=(u.x-.5)*2.,y=u.y,T=uT*1.0+uR;
  float a=fb(vec2(x*1.5+uR,y*2.1-T*2.3)),b=fb(vec2(x*3.4-uR,y*4.2-T*3.7)),k=smoothstep(.10,.75,y);
  x+=(a-.5)*1.15*k+(b-.5)*.42*k+sin(T*5.3-y*6.)*.05*k;float w=.40*smoothstep(.0,.20,y)*pow(max(1.-y,0.),.72)*(1.-.15*y)+.035;
  float f=1.-abs(x)/w;f-=smoothstep(.22,1.,y)*(1.25*(1.-b)+.55*(1.-a));f*=smoothstep(.0,.07,y);nong=f*(1.15-.55*y)+.10*(b-.5);return smoothstep(.0,.30,f);}`;
export function taoLua(s,{duoc=false,T,col=0xffffff}={}){
  const U={uT:T,uR:{value:Math.random()*40},uK:{value:1},uLean:{value:new THREE.Vector3()},uG:{value:duoc?.27:.5},uDay:{value:duoc?.10:.012},uC:{value:new THREE.Color(col)}};
  const m=new THREE.Mesh(G,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,vertexShader:VS,fragmentShader:CH+(duoc?DUOC+`
  void main(){float n,al=lua(vU,n),y=vU.y,x=(vU.x-.5)*2.;
    vec3 c=mix(vec3(.95,.10,.006)*.42,vec3(1.,.29,.022)*.95,smoothstep(.02,.36,n));c=mix(c,vec3(1.,.58,.13)*1.55,smoothstep(.30,.86,n));c*=.72+.45*fb(vec2(x*2.6,y*3.-uT*3.1)+uR);c=mix(c*vec3(.55,.5,.7),c,smoothstep(.02,.20,y));
    vec3 o=c*al;float q=length(vec2(x*.95,(y-.42)*1.75));o+=vec3(1.,.36,.10)*.05*exp(-q*q*3.6)*smoothstep(1.,.55,q)*(1.-al*.7);
    for(int i=0;i<5;i++){float I=float(i),t=uT*(.55+.25*h1(vec2(I,uR)))+h1(vec2(I*3.1,uR+2.))*9.,e=floor(t),f=fract(t);vec2 P=vec2((h1(vec2(e,I))-.5)*.5+sin(t*7.+I)*.10*f,.42+f*.56),D=(vU*vec2(2.,1.)-vec2(1.,0.)-P)*vec2(.72,1.);o+=vec3(1.,.38,.06)*1.6*smoothstep(.0085,.002,length(D))*(1.-f)*step(.35,h1(vec2(e+4.,I)));}
    gl_FragColor=vec4(o*uK,al*.86);}`:`
  void main(){float T=uT+uR,x=(vU.x-.5)*2.,y=(vU.y-.10)/.78;x+=(sin(T*2.9)*.05+(n2(vec2(T*4.,uR))-.5)*.14)*max(y,0.)*max(y,0.);
    float w=.34*pow(clamp(y,0.,1.),.42)*pow(clamp(1.-y,0.,1.),.78)*1.5+.0001,f=1.-abs(x)/w,al=smoothstep(.0,.42,f)*step(0.,y)*step(y,1.);
    vec3 c=mix(vec3(1.,.30,.03)*.75,vec3(1.,.70,.28)*1.7,smoothstep(.10,.62,f)*smoothstep(1.05,.45,y)*smoothstep(-.02,.26,y)+.12);c=mix(vec3(.10,.22,.75)*.55,c,smoothstep(.02,.22,y));
    float q=length(vec2(x*.9,(vU.y-.45)*1.9));vec3 o=c*al+vec3(1.,.46,.15)*.13*exp(-q*q*4.2)*smoothstep(1.,.5,q);gl_FragColor=vec4(o*uC*uK,al*.55);}`)}));
  m.frustumCulled=false;m.renderOrder=6;
  // lửa ghi chiều sâu để lúc xoá phông ngọn lửa vẫn nét
  if(duoc){const z=new THREE.Mesh(G,new THREE.ShaderMaterial({uniforms:U,colorWrite:false,vertexShader:VS,fragmentShader:CH+DUOC+'void main(){float n;if(lua(vU,n)<.6)discard;gl_FragColor=vec4(0.);}'}));z.frustumCulled=false;z.renderOrder=7;m.add(z)}
  m.userData.U=U;return m}
