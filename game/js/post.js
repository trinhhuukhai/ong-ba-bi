// Lớp màu phim: ánh đèn nhoè, ngả màu ảnh cũ, hạt phim, viền tối, lỗ bị cói
import * as THREE from '../vendor/three.module.js';
export class Post{
  constructor(r,q){this.r=r;this.q=q;const o={type:THREE.HalfFloatType,samples:q?4:0};this.a=new THREE.WebGLRenderTarget(4,4,o);this.b=[0,1].map(()=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false}));this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.sc=new THREE.Scene();this.qd=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.qd.frustumCulled=false;this.sc.add(this.qd);const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
    this.bl=new THREE.ShaderMaterial({depthTest:false,uniforms:{t:{value:null},d:{value:new THREE.Vector2()},th:{value:1}},vertexShader:vs,fragmentShader:'varying vec2 u;uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-5;i<=5;i++){float k=exp(-float(i*i)*.09);vec3 s=min(texture2D(t,u+d*float(i)).rgb,vec3(6.));if(th>0.){float l=max(s.r,max(s.g,s.b));s*=smoothstep(.75,1.5,l);}c+=s*k;w+=k;}gl_FragColor=vec4(c/w,1.);}'});
    const V=(x,y,z)=>({value:new THREE.Vector3(x,y,z)}),F=v=>({value:v});
    this.u={t:F(null),b:F(null),time:F(0),asp:F(1.7),expo:F(1),sat:F(1),con:F(1),lift:V(0,0,0),gain:V(1,1,1),grain:F(.05),vig:F(.35),sepia:F(0),fear:F(0),fade:F(0),fadeC:V(0,0,0),bag:F(0),blur:F(0),bloom:F(.55),flash:F(0),eyes:F(0)};
    this.fin=new THREE.ShaderMaterial({depthTest:false,uniforms:this.u,vertexShader:vs,fragmentShader:`varying vec2 u;uniform sampler2D t,b;uniform float time,asp,expo,sat,con,grain,vig,sepia,fear,fade,bag,blur,bloom,flash,eyes;uniform vec3 lift,gain,fadeC;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+time*3.7)*43758.5453);}float h0(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 p=u;vec2 c=p-.5;float r=length(c*vec2(asp,1.)*.85);p+=c*r*r*(.012+.05*fear);if(fear>.01)p+=vec2(sin(time*9.+p.y*14.),cos(time*7.+p.x*11.))*.0016*fear;
        float ca=(.0006+.0045*fear)*r;vec3 s=vec3(texture2D(t,p+c*ca).r,texture2D(t,p).g,texture2D(t,p-c*ca).b);vec3 g=texture2D(b,p).rgb;s=mix(s,g,clamp(blur,0.,.97));s+=g*bloom;s+=flash*vec3(.75,.82,1.);
        s=pow(aces(s*expo),vec3(.4545));float l=dot(s,vec3(.299,.587,.114));s=mix(vec3(l),s,sat*(1.-fear*.35));s=(s-.5)*con+.5;s=s*gain+lift*(1.-s);s=mix(s,vec3(l*1.06+.03,l*.88+.02,l*.66+.005),sepia);
        s*=1.-smoothstep(.28,1.05,r)*(vig*.72+fear*.45);float gr=h(floor(u*vec2(asp,1.)*620.)/620.)-.5;s+=gr*(grain+sepia*.05)*(1.-l*.55);
        if(sepia>.01){float x=h0(vec2(floor(time*9.),2.));s+=sepia*.10*step(.86,h0(vec2(floor(time*7.),5.)))*smoothstep(.0016,.0,abs(u.x-x));s*=1.+sepia*.05*(h0(vec2(floor(time*12.),1.))-.5);}
        if(bag>.001){ // nhìn qua lỗ bị cói
          vec2 q=(u-.5)*vec2(asp,1.);q+=vec2(sin(time*.9)*.008,abs(sin(time*2.1))*.012);vec2 a=vec2(q.x+q.y,q.x-q.y)*7.5;vec2 i=floor(a),f=fract(a)-.5;float v=mod(i.x+i.y,2.);float th=v>.5?abs(f.y):abs(f.x);float st=.5+.5*cos(th*6.283);float fib=h0(floor(vec2(v>.5?a.x*3.:a.y*3.,v>.5?a.y*26.:a.x*26.)));vec3 co=vec3(.20,.13,.065)*(.25+.75*st)*(.7+.5*fib);
          float hole=1e9;for(int k=0;k<3;k++){vec2 o=k==0?vec2(-.02,.03):k==1?vec2(.52,-.21):vec2(-.55,-.12);float R=k==0?.27:k==1?.075:.06;vec2 d=q-o;hole=min(hole,length(d*vec2(1.,1.25))-R*(1.+.12*sin(atan(d.y,d.x)*7.+float(k))+.05*sin(atan(d.y,d.x)*17.)));}
          float m=smoothstep(-.012,.02,hole);vec3 rim=co*(.35+1.6*exp(-max(hole,0.)*11.)*(l+.25));s=mix(s,pow(rim,vec3(.4545)),m*bag);}
        s=mix(s,fadeC,fade);gl_FragColor=vec4(clamp(s,0.,1.),1.);
      }`})}
  size(w,h,pr){const W=Math.max(2,w*pr|0),H=Math.max(2,h*pr|0);this.a.setSize(W,H);for(const x of this.b)x.setSize(W>>2,H>>2);this.u.asp.value=w/h}
  render(sc,cam){const r=this.r;r.setRenderTarget(this.a);r.render(sc,cam);const w=this.b[0].width,h=this.b[0].height;this.qd.material=this.bl;const U=this.bl.uniforms,wide=this.u.blur.value>.01;U.t.value=this.a.texture;U.d.value.set(1.6/w,0);U.th.value=wide?0:1;r.setRenderTarget(this.b[0]);r.render(this.sc,this.cam);U.t.value=this.b[0].texture;U.d.value.set(0,1.6/h);U.th.value=0;r.setRenderTarget(this.b[1]);r.render(this.sc,this.cam);if(wide)for(let i=0;i<3;i++){U.t.value=this.b[1].texture;U.d.value.set((2+i)/w,0);r.setRenderTarget(this.b[0]);r.render(this.sc,this.cam);U.t.value=this.b[0].texture;U.d.value.set(0,(2+i)/h);r.setRenderTarget(this.b[1]);r.render(this.sc,this.cam)}
    this.u.t.value=this.a.texture;this.u.b.value=this.b[1].texture;this.qd.material=this.fin;r.setRenderTarget(null);r.render(this.sc,this.cam)}
}
