// Ánh sáng sau khi dựng hình: bóng tiếp xúc (AO), tia nắng xuyên sương, nắng nhuộm sương, xoá phông như ống kính,
// quầng sáng nhiều lớp, đường cong màu kiểu máy ảnh (AgX), hạt phim, lỗ bị cói
import * as THREE from '../vendor/three.module.js';
// Mặt phẳng suy biến cho pháp tuyến 0 -> chia cho 0 -> điểm ảnh sáng vô cực, loang thành đốm trắng khi xoá phông. Chặn từ gốc, và chặn lần nữa ở đầu ra.
{const K=THREE.ShaderChunk,t=(k,a,b)=>{if(!K[k].includes(a))console.warn('chunk đổi:',k);K[k]=K[k].replace(a,b)};
  t('bumpmap_pars_fragment','return normalize( abs( fDet ) * surf_norm - vGrad );','vec3 q_=abs(fDet)*surf_norm-vGrad;float l_=dot(q_,q_);return l_>1e-9&&l_<1e9?q_*inversesqrt(l_):surf_norm;');
  t('normal_vertex','vNormal = normalize( transformedNormal );','vNormal=dot(transformedNormal,transformedNormal)>1e-12?normalize(transformedNormal):vec3(0.,1.,0.);');
  t('opaque_fragment','gl_FragColor =','if(!(dot(abs(outgoingLight),vec3(1.))<300.))outgoingLight=vec3(0.);\ngl_FragColor =')}
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DEP='uniform sampler2D dt;uniform vec2 nf;float ld(vec2 p){float z=texture2D(dt,p).r;return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}';
const F=v=>({value:v}),V=(x,y,z)=>F(new THREE.Vector3(x,y,z)),V2=()=>F(new THREE.Vector2());
export class Post{
  constructor(r,q){this.r=r;this.q=q;const H=THREE.HalfFloatType,o={type:H,samples:q?4:0};this.a=new THREE.WebGLRenderTarget(4,4,o);this.a.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);
    const T=(t=H)=>new THREE.WebGLRenderTarget(4,4,{type:t,depthBuffer:false});this.b=[T(),T()];this.w=[T(),T()];this.ao=[T(THREE.UnsignedByteType),T(THREE.UnsignedByteType)];this.dof=[T(),T()];this.ray=[T(),T()];
    this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.sc=new THREE.Scene();this.qd=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.qd.frustumCulled=false;this.sc.add(this.qd);
    const M=(u,f)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 u;'+f});
    this.nf=V2();this.dt=F(this.a.depthTexture);
    this.bl=M({t:F(null),d:V2(),th:F(1)},'uniform sampler2D t;uniform vec2 d;uniform float th;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-5;i<=5;i++){float k=exp(-float(i*i)*.09);vec3 s=min(texture2D(t,u+d*float(i)).rgb,vec3(8.));if(th>0.){float l=max(s.r,max(s.g,s.b));s*=smoothstep(.8,1.9,l);}c+=s*k;w+=k;}gl_FragColor=vec4(c/w,1.);}');
    // AO: 12 mẫu xoắn ốc, bán kính .55 m, dựng lại vị trí từ chiều sâu
    this.mAO=M({dt:this.dt,nf:this.nf,tan:V2(),px:V2(),fr:F(0)},DEP+`uniform vec2 tan,px;uniform float fr;vec3 P(vec2 p){float z=ld(p);return vec3((p*2.-1.)*tan*z,-z);}
      void main(){float z=ld(u);if(z>150.){gl_FragColor=vec4(1.);return;}vec3 p=P(u),a=P(u+vec2(px.x,0.))-p,b=p-P(u-vec2(px.x,0.)),c=P(u+vec2(0.,px.y))-p,e=p-P(u-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
        float R=mix(.5,1.6,smoothstep(4.,40.,z)),s=R/(z*tan.y*2.),rn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));s=min(s,.22);float o=0.;for(int i=0;i<12;i++){float k=(float(i)+rn)/12.,g=(float(i)+rn)*2.39996;vec2 q=u+vec2(cos(g)*tan.y/tan.x,sin(g))*k*k*s+vec2(0.);vec3 v=P(q)-p;float d2=dot(v,v),vn=dot(v,n);o+=max(0.,vn-.012-.0016*z)/(d2+.012)*smoothstep(R*R,R*R*.2,d2)*sqrt(d2+.0001);}
        gl_FragColor=vec4(pow(clamp(1.-o/12.*2.3,0.,1.),1.15));}`);
    this.mAB=M({t:F(null),dt:this.dt,nf:this.nf,d:V2()},DEP+'uniform sampler2D t;uniform vec2 d;void main(){float z=ld(u),s=0.,w=0.;for(int i=-3;i<=3;i++){vec2 p=u+d*float(i);float k=exp(-float(i*i)*.12)*exp(-abs(ld(p)-z)*(6./(1.+z*.25)));s+=texture2D(t,p).r*k;w+=k;}gl_FragColor=vec4(s/w);}');
    // tia nắng: rải mẫu về phía mặt trời, chỉ lấy phần trời sáng
    this.mR0=M({t:F(null),dt:this.dt,sp:V2(),asp:F(1.7)},'uniform sampler2D t,dt;uniform vec2 sp;uniform float asp;void main(){float s=step(.99999,texture2D(dt,u).r);vec2 d=(u-sp)*vec2(asp,1.);gl_FragColor=vec4(s*(.25+.75*exp(-dot(d,d)*5.))*exp(-dot(d,d)*1.6));}');
    this.mR=M({t:F(null),sp:V2(),k:F(.5)},'uniform sampler2D t;uniform vec2 sp;uniform float k;void main(){vec2 d=(sp-u)*k/14.;float rn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float s=0.,w=0.;for(int i=0;i<14;i++){float g=1.-float(i)/20.;s+=texture2D(t,u+d*(float(i)+rn)).r*g;w+=g;}gl_FragColor=vec4(s/w);}');
    // xoá phông: điểm mờ tròn, vật rõ nét không loang ra nền
    this.mD=M({t:F(null),dt:this.dt,nf:this.nf,fd:F(3),ap:F(0),asp:F(1.7)},DEP+`uniform sampler2D t;uniform float fd,ap,asp;float C(float z){return clamp(abs(1.-fd/z)*ap,0.,.022);}
      void main(){float z=ld(u),c0=C(z);vec3 c=min(texture2D(t,u).rgb,vec3(9.));float w=1.,m=c0;float rn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283;for(int i=0;i<36;i++){float k=sqrt((float(i)+.5)/36.),g=float(i)*2.39996+rn;vec2 q=u+vec2(cos(g)/asp,sin(g))*k*max(c0,.012*step(z,1e9)*min(1.,ap*40.));float zz=ld(q),cc=C(zz);if(zz>z)cc=min(cc,c0*1.4);float a=smoothstep(k*.022*.75,k*.022,cc*1.05+.0004)*1.+step(k*max(c0,.012),cc)*.0;a=step(k*max(c0,.012),cc+.0005);vec3 s=min(texture2D(t,q).rgb,vec3(9.));a*=1.+max(0.,max(s.r,s.g)-1.)*.5;c+=s*a;w+=a;m=max(m,a>0.?min(cc,c0+.004):0.);}gl_FragColor=vec4(c/w,smoothstep(.0008,.0042,max(c0,m*.6)));}`);
    this.u={t:F(null),b:F(null),b2:F(null),aoT:F(null),rayT:F(null),dofT:F(null),dt:this.dt,nf:this.nf,tan:V2(),iv:F(new THREE.Matrix3()),time:F(0),asp:F(1.7),expo:F(1),sat:F(1),con:F(1),lift:V(0,0,0),gain:V(1,1,1),grain:F(.05),vig:F(.35),sepia:F(0),fear:F(0),fade:F(0),fadeC:V(0,0,0),bag:F(0),blur:F(0),bloom:F(.55),toi:F(0),flash:F(0),eyes:F(0),aoK:F(1),dofK:F(0),rayK:F(0),rayC:V(1,1,1),sunD:V(0,1,0),fogD:F(.004)};
    this.fin=M(this.u,DEP+`uniform sampler2D t,b,b2,aoT,rayT,dofT;uniform float toi,time,asp,expo,sat,con,grain,vig,sepia,fear,fade,bag,blur,bloom,flash,eyes,aoK,dofK,rayK,fogD;uniform vec3 lift,gain,fadeC,rayC,sunD;uniform vec2 tan;uniform mat3 iv;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+time*3.7)*43758.5453);}float h0(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      // AgX: vùng sáng nhạt dần như phim âm bản, không cháy thành mảng màu gắt
      vec3 agx(vec3 v){const mat3 A=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);const mat3 I=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);
        v=A*max(v,vec3(1e-10));v=clamp((log2(v)+12.47393)/(4.026069+12.47393),0.,1.);vec3 x=v*v,y=x*x;v=15.5*y*x-40.14*y*v+31.96*y-6.868*x*v+.4298*x+.1191*v-.00232;
        v=pow(max(v,0.),vec3(1.24));float l=dot(v,vec3(.2126,.7152,.0722));v=l+(v-l)*1.32;return clamp(I*v,0.,1.);}
      void main(){vec2 p=u;vec2 c=p-.5;float r=length(c*vec2(asp,1.)*.85);p+=c*(r*r-.1806*(asp*asp+1.))*(.012+.05*fear);if(fear>.01)p+=vec2(sin(time*9.+p.y*14.),cos(time*7.+p.x*11.))*.0016*fear;
        float ca=(.0006+.0045*fear)*r;vec3 s=vec3(texture2D(t,p+c*ca).r,texture2D(t,p).g,texture2D(t,p-c*ca).b);float dk=0.;if(dofK>0.){vec4 f=texture2D(dofT,p);dk=f.a;s=mix(s,f.rgb,dk);}
        float z=ld(p);float l0=max(s.r,max(s.g,s.b));float ao=mix(1.,texture2D(aoT,p).r,aoK*exp(-z*fogD*1.6));s*=mix(vec3(1.),mix(vec3(ao),vec3(1.),vec3(.10,.04,0.)*(1.-ao)),1.-smoothstep(.7,1.6,l0)*.7);
        // nắng nhuộm vào hơi sương theo hướng nhìn
        vec3 vd=normalize(iv*vec3((p*2.-1.)*tan,-1.));float mu=max(dot(vd,sunD),0.);float fg=1.-exp(-fogD*fogD*z*z*1.0);float far=1.-exp(-z*fogD*.55);s+=rayC*(pow(mu,7.)*.34+pow(mu,2.)*.05)*max(fg,far*.6)*step(z,700.);s+=rayC*texture2D(rayT,p).r*rayK*mix(.22,1.,smoothstep(1.5,22.,z));
        vec3 g=texture2D(b,p).rgb,g2=texture2D(b2,p).rgb;s=mix(s,g,clamp(blur,0.,.97));s+=(g*.55+g2*.75)*bloom;s+=flash*vec3(.75,.82,1.);
        s=agx(s*expo*1.75);float l=dot(s,vec3(.299,.587,.114));s=mix(vec3(l),s,sat*(1.-fear*.35));s=mix(s,vec3(l)*vec3(.86,.98,1.13),toi*.62*smoothstep(.42,.04,l)*(1.-.75*smoothstep(.02,.16,s.r-s.b)));   // mắt người trong tối: màu nhạt, ngả lam
        s=(s-.5)*con+.5;s=s*gain+lift*(1.-s);s=mix(s,vec3(l*1.06+.03,l*.88+.02,l*.66+.005),sepia);
        s*=1.-smoothstep(.28,1.05,r)*(vig*.72+fear*.45);float gr=h(floor(u*vec2(asp,1.)*900.)/900.)+h(floor(u*vec2(asp,1.)*620.)/620.+3.)-1.;s+=gr*.5*(grain+sepia*.05)*(1.-l*.6);
        if(sepia>.01){float x=h0(vec2(floor(time*9.),2.));s+=sepia*.10*step(.86,h0(vec2(floor(time*7.),5.)))*smoothstep(.0016,.0,abs(u.x-x));s*=1.+sepia*.05*(h0(vec2(floor(time*12.),1.))-.5);}
        if(bag>.001){ // nhìn qua lỗ bị cói
          vec2 q=(u-.5)*vec2(asp,1.);q+=vec2(sin(time*.9)*.008,abs(sin(time*2.1))*.012);vec2 a=vec2(q.x+q.y,q.x-q.y)*7.5;vec2 i=floor(a),f=fract(a)-.5;float v=mod(i.x+i.y,2.);float th=v>.5?abs(f.y):abs(f.x);float st=.5+.5*cos(th*6.283);float fib=h0(floor(vec2(v>.5?a.x*3.:a.y*3.,v>.5?a.y*26.:a.x*26.)));vec3 co=vec3(.20,.13,.065)*(.25+.75*st)*(.7+.5*fib);
          float hole=1e9;for(int k=0;k<3;k++){vec2 o=k==0?vec2(-.02,.03):k==1?vec2(.52,-.21):vec2(-.55,-.12);float R=k==0?.27:k==1?.075:.06;vec2 d=q-o;hole=min(hole,length(d*vec2(1.,1.25))-R*(1.+.12*sin(atan(d.y,d.x)*7.+float(k))+.05*sin(atan(d.y,d.x)*17.)));}
          float m=smoothstep(-.012,.02,hole);vec3 rim=co*(.35+1.6*exp(-max(hole,0.)*11.)*(l+.25));s=mix(s,pow(rim,vec3(.4545)),m*bag);}
        s=mix(s,fadeC,fade);gl_FragColor=vec4(clamp(s,0.,1.),1.);}`);
    this.focus=null;this.ap=0;this.sun=new THREE.Vector3(0,1,0);this.v=new THREE.Vector3()}
  size(w,h,pr){const W=Math.max(2,w*pr|0),H=Math.max(2,h*pr|0);this.a.setSize(W,H);for(const x of this.b)x.setSize(W>>2,H>>2);for(const x of this.w)x.setSize(Math.max(2,W>>4),Math.max(2,H>>4));for(const x of this.ao)x.setSize(W>>1,H>>1);for(const x of this.dof)x.setSize(W>>1,H>>1);for(const x of this.ray)x.setSize(W>>2,H>>2);this.u.asp.value=this.mD.uniforms.asp.value=this.mR0.uniforms.asp.value=w/h}
  ve(m,to){this.qd.material=m;this.r.setRenderTarget(to);this.r.render(this.sc,this.cam)}
  render(sc,cam){const r=this.r,u=this.u;r.setRenderTarget(this.a);r.render(sc,cam);const ti=Math.tan(cam.fov*Math.PI/360);this.nf.value.set(cam.near,cam.far);u.tan.value.set(ti*cam.aspect,ti);u.iv.value.setFromMatrix4(cam.matrixWorld);
    const au=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;const t=this.a.texture;
    // AO
    {const a=this.ao[0],m=this.mAO.uniforms;m.tan.value.copy(u.tan.value);m.px.value.set(1/a.width,1/a.height);this.ve(this.mAO,a);const k=this.mAB.uniforms;k.t.value=a.texture;k.d.value.set(1.2/a.width,0);this.ve(this.mAB,this.ao[1]);k.t.value=this.ao[1].texture;k.d.value.set(0,1.2/a.height);this.ve(this.mAB,a);u.aoT.value=a.texture}
    // tia nắng
    const s=this.v.copy(this.sun).multiplyScalar(400).add(cam.position).project(cam),truoc=this.v.z<1&&Math.abs(this.v.x)<2.2&&Math.abs(this.v.y)<2.2;const d=cam.getWorldDirection(new THREE.Vector3()).dot(this.sun);u.rayK.value=0;if(truoc&&d>.05&&this.rayI>.01){const k=this.mR0.uniforms;k.sp.value.set(s.x*.5+.5,s.y*.5+.5);this.ve(this.mR0,this.ray[0]);const q=this.mR.uniforms;q.sp.value.copy(k.sp.value);q.k.value=.75;q.t.value=this.ray[0].texture;this.ve(this.mR,this.ray[1]);q.k.value=.18;q.t.value=this.ray[1].texture;this.ve(this.mR,this.ray[0]);u.rayT.value=this.ray[0].texture;u.rayK.value=this.rayI*Math.min(1,(d-.05)*2.5)}
    // xoá phông
    u.dofK.value=0;if(this.ap>.0005&&this.q>=0){const k=this.mD.uniforms;k.t.value=t;k.fd.value=this.focus||4;k.ap.value=this.ap;this.ve(this.mD,this.dof[0]);u.dofT.value=this.dof[0].texture;u.dofK.value=1}
    // quầng sáng
    const w=this.b[0].width,h=this.b[0].height,U=this.bl.uniforms,wide=u.blur.value>.01;U.t.value=t;U.d.value.set(1.6/w,0);U.th.value=wide?0:1;this.ve(this.bl,this.b[0]);U.t.value=this.b[0].texture;U.d.value.set(0,1.6/h);U.th.value=0;this.ve(this.bl,this.b[1]);
    if(wide)for(let i=0;i<3;i++){U.t.value=this.b[1].texture;U.d.value.set((2+i)/w,0);this.ve(this.bl,this.b[0]);U.t.value=this.b[0].texture;U.d.value.set(0,(2+i)/h);this.ve(this.bl,this.b[1])}
    {const a=this.w[0],W=a.width,H=a.height;U.t.value=this.b[1].texture;U.d.value.set(1.5/W,0);this.ve(this.bl,a);U.t.value=a.texture;U.d.value.set(0,1.5/H);this.ve(this.bl,this.w[1])}
    u.t.value=t;u.b.value=this.b[1].texture;u.b2.value=this.w[1].texture;this.ve(this.fin,null);r.shadowMap.autoUpdate=au}
}
