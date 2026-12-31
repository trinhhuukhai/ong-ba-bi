// Ngày 1 đến ngày 4. Kịch bản đầy đủ: KICH_BAN.md
import {dongThoc,THREE,SITE,loc,L,V3,B,BH,ang,yaw,AM,scene,stand,hide,put,mv,step,lead,mesh,giayKeo,dep,nonLa,taiNai,chai,longVit,chumRong as chum,voi,voiCaLang,denNha,duoc,denTay,sang,toi,lai,near,cut,dist,clamp,angLerp,canvasTex} from './kit.js';
const by=SITE.nhaBa.ry;
export const HTX=loc(SITE.htx,0,4.6),DA=[50,157];
const xeKeo=(G,x,z,ry)=>G.item(L.xeKeo,x,z,undefined,ry);
// bụi đường bốc lên sau bánh xe
let anhBui;function buiDuong(G){anhBui??=canvasTex(64,64,q=>{const a=q.createRadialGradient(32,32,2,32,32,31);a.addColorStop(0,'rgba(255,255,255,.6)');a.addColorStop(.5,'rgba(255,255,255,.22)');a.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=a;q.fillRect(0,0,64,64)});const N=46,S=[];for(let i=0;i<N;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:anhBui,color:0xc9a06a,transparent:true,opacity:0,depthWrite:false,rotation:i*1.7}));m.visible=false;G.scene.add(m);G.props.push(m);S.push({m,t:9,d:0,v:[0,0,0]})}let no=0,k=0;
  return(dt,xe,v)=>{no+=dt*Math.min(16,v*3.2);while(no>1){no--;const o=S[k++%N],h=xe.rotation.y,s=k%2?1:-1;o.t=0;o.d=2.4+Math.random()*1.4;o.m.visible=true;o.m.position.set(xe.position.x-Math.sin(h)*2.2+Math.cos(h)*s*.95,xe.position.y+.25,xe.position.z-Math.cos(h)*2.2-Math.sin(h)*s*.95);o.v=[(Math.random()-.5)*.9+Math.sin(h)*v*.10,.35+Math.random()*.4,(Math.random()-.5)*.9+Math.cos(h)*v*.10]}for(const o of S){if(o.t>=o.d){o.m.visible=false;continue}o.t+=dt;const q=o.t/(o.d||1);o.m.scale.setScalar(.7+q*3.4);o.m.material.opacity=.40*Math.min(1,q*6)*(1-q);o.m.position.x+=o.v[0]*dt;o.m.position.y+=o.v[1]*dt*(1-q*.6);o.m.position.z+=o.v[2]*dt}}}
const rung=(G,x,z,n=1,vol=1)=>{for(let i=0;i<n;i++)G.snd.play('keng',{x,y:1,z,vol,delay:i*1.3,ref:7,rev:.3})};

// ================= NGÀY 1 · VỀ QUÊ
export async function ngay1(G){const{C,w,snd,ui}=G,{ti,ba,lam,ban,teo,him,suu,dan,bi,babi}=C;await snd.load('d1');voiCaLang(G);
  scene(G,'chieu','chieu','que');const bus=G.item(L.xeKhach,233.9,250.6,undefined,2.79);
  stand(G,'ba',[222,252.5],[230,253.6]);put(G,[230.2,253.8],[222,252.5]);
  await G.cine(async()=>{ti.face(222,252.5);
    // chiếc xe ca choán hết khung hình, rồi rời bánh, để lại đứa trẻ trước cổng làng
    const may=snd.play('mayXe',{x:234,y:1,z:251,vol:1.5,ref:9,rev:.2}),bay=buiDuong(G),D=[[236,244.8],[250,208],[262,176]];snd.play('coiXe',{x:236,y:1.5,z:249,vol:.55,delay:1.9});G.shot({from:[239.4,1.42,251.6],to:[238.2,1.36,251.9],at:[229.2,1.72,251.4],fov:52,fov2:42,dur:9.5});
    let t=0,v=0,i=0;G.onTick=dt=>{t+=dt;if(t<2.1){bus.position.y+=Math.sin(t*46)*.0009;return}v=Math.min(7.5,v+dt*(1.1+t*.16));const q=D[i];if(!q)return;const h=ang(bus.position.x,bus.position.z,...q);bus.rotation.y+=Math.atan2(Math.sin(h-bus.rotation.y),Math.cos(h-bus.rotation.y))*Math.min(1,dt*v*.16);bus.position.x+=Math.sin(bus.rotation.y)*v*dt;bus.position.z+=Math.cos(bus.rotation.y)*v*dt;bus.position.y=w.ground(bus.position.x,bus.position.z);may.move(bus.position.x,1,bus.position.z);bay(dt,bus,v);if(dist(bus.position.x,bus.position.z,...q)<3)i++};
    sang(G,1.6).catch(()=>{});await G.wait(7.6);G.onTick=null;bus.visible=false;
    G.shot({from:[233.4,3.6,274],to:[232,2.1,268],at:[227,3.2,247],at2:[226,1.7,253],fov:52,fov2:40,dur:12});await G.wait(.6);await G.say('d1_01',null,{flat:1});
    mv(G,ba,[227.2,253.2],1.9);await G.talk([['d1_02',ba,ti],['d1_03',ti,ba],['d1_04',ba,ti]]);await G.talk([['d1_05',ti,ba],['d1_06',ba,ti],['d1_07',ti,ba],['d1_08',ba,ti]])});
  ui.obj('Đi theo bà về nhà');ui.toast('W A S D để đi, chuột để nhìn','Giữ Shift để chạy. Phím M mở bản đồ giấy.',6);
  await lead(G,ba,206,254,{label:'Bà'});const g=lead(G,ba,64,158,{label:'Bà'});g.catch(()=>{});await G.until(()=>dist(ba.p.x,ba.p.z,170,238)<18||G.auto);
  await G.say('d1_09',ti,{flat:1});await G.say('d1_10',ba);await g;
  // lũ trẻ ở gốc đa
  stand(G,teo,[54,156],[62,159]);stand(G,him,[52.6,158.4],[62,159]);stand(G,suu,[51,155],[62,159],'squat');stand(G,dan,[50,156.6],[62,159],'squat');stand(G,bi,[53,160.4],[62,159]);
  await G.cine(async()=>{const q=[57.4,158.6];ti.at(...q,ang(...q,53,157));ba.at(61,160,ang(61,160,54,157));
    G.shot({from:[64,2.2,164],to:[61.5,1.6,162],at:[52,1.1,156.5],fov:44,dur:5});await G.wait(1.6);
    await G.talk([['d1_13',teo,ti],['d1_14',him,teo],['d1_15',suu,ti],['d1_16',dan,ti],['d1_17',bi,ti],['d1_18',teo,bi],['d1_19',him,teo]]);G.mood.set('hoanghon',9)});
  const gate=B(1.4,12.6),yard=B(0,8);ui.obj('Theo bà về tới cổng nhà');ba.pose='idle';await lead(G,ba,...B(2.2,13.2),{label:'Bà'});hide(G,'teo','him','suu','dan','bi');
  await G.cine(async()=>{ti.at(...B(.3,13.6),ang(...B(.3,13.6),...B(0,10)));ba.at(...B(1.5,12.7),ang(...B(1.5,12.7),...B(.3,13.6)));G.shot({from:BH(-3.4,1.5,17),to:BH(-2.4,.8,16),at:BH(.2,.35,11.4),fov:38,dur:5});await G.wait(1.2);await G.talk([['d1_11',ti,ba],['d1_12',ba,ti]]);
    await G.wait(.6);step(G,ba,[B(.6,11),B(.3,8.6)],1.5);await G.say('d1_20',ba)});
  // đi mua dầu
  ui.obj('Cầm chai ra hợp tác xã mua nửa lít dầu hoả');ui.canh('voChai','Cái chai đựng dầu của bà');snd.setMusic('que');stand(G,ban,loc(SITE.htx,.4,1.1),HTX);
  const lp=[79,158.5];xeKeo(G,lp[0]+1.1,lp[1]+.9,.6);stand(G,lam,lp,[70,163]);let rao=0;G.onTick=dt=>{rao-=dt;if(rao<0&&near(G,lp,60)&&!G.dacho){rao=9;rung(G,...lp,2,.9)}};G.dacho=0;
  const m=G.mark(...HTX,'Hợp tác xã');await G.until(()=>near(G,lp,24)||near(G,HTX,14)||G.auto);G.bark('d1_21',lam);await G.until(()=>near(G,lp,5)||near(G,HTX,6)||G.auto);
  G.dacho=1;if(!near(G,lp,5))put(G,[lp[0]-2.4,lp[1]+1.4],lp);
  await G.cine(async()=>{const q=[lp[0]-1.7,lp[1]+.9];ti.at(...q,ang(...q,...lp));lam.face(...q);await G.talk([['d1_22',lam,ti]]);snd.play('giay',{vol:.5});await G.talk([['d1_23',ti,lam],['d1_24',lam,ti]])});
  ui.obj('Mua dầu ở hợp tác xã');await G.use(()=>loc(SITE.htx,0,2.1),'Đưa chai cho cô bán hàng',{r:3.4});m.off();
  await G.cine(async()=>{await G.talk([['d1_25',ban,ti]]);snd.play('loaRe',{vol:.7});G.mood.set('xamtoi',5);await G.wait(1);const s=w.speakers[0];G.shot({from:[s[0]+9,1.6,s[1]+9],to:[s[0]+6,1.6,s[1]+7],at:[s[0],6.4,s[1]],fov:36,dur:14});await G.say('d1_26',null,{flat:1})});
  G.onTick=null;hide(G,'lam','ban');scene(G,'xamtoi','toi',null,4);G.setLamp(true);denNha(G);ui.obj('Về nhà với bà');ui.toast('Trời tối rồi','Thắp đèn lên. Đi mau.',3.5);ui.canh('denDau','',3);stand(G,ba,B(0,4.4),B(0,12));
  await G.go(...B(0,9),4,'Nhà bà');G.mood.set('dem',6);snd.setMusic('ru');await G.say('d1_27',ba);await mv(G,ba,B(1.2,3),1.5);step(G,ba,[B(0,2.6),B(0,1),B(1.4,-.2)],1.2).then(()=>{ba.pose='sit'},()=>{});
  ui.obj('Vào nhà, đóng cánh cửa sổ');const cs=B(2.7,1.6);await G.use(cs,'Đóng cửa sổ',{r:1.9});G.setLamp(false);
  // người ngoài ngõ
  snd.setMusic('huyen');const a=B(8.2,14.3),b=B(-9,13.6);stand(G,babi,a,b);babi.nEyes=12;babi.glow=1;if(!G.auto)babi.walk([b],.95);
  const o=B(2.7,.85);put(G,o,B(2.9,13.5));G.p.locked=1;G.gazeTo(V3(...BH(2.7,1.35,13.4)),.8);for(let i=0;i<7;i++)snd.play('gay',{x:B(5-i*1.6,14)[0],y:.3,z:B(5-i*1.6,14)[1],vol:1.1,delay:.6+i*1.25,ref:7,rev:.4});G.fearAdd=.55;await G.wait(2.6);
  await G.say('d1_28',ti,{flat:1});await G.wait(1.6);snd.play('cua',{vol:.6});G.fearAdd=0;G.p.locked=0;babi.stop();hide(G,'babi');
  await G.cine(async()=>{const e=B(1.9,-.2);ti.at(...B(2.6,.6),ang(...B(2.6,.6),...e));stand(G,ba,e,B(2.6,.6),'sit');ti.pose='sit';await G.talk([['d1_29',ba,ti],['d1_30',ba,ti]]);G.shot({from:BH(-1.2,1.2,1.3),to:BH(-.6,1.1,1),at:BH(2.4,.7,.1),fov:44,dur:9});snd.humRu(null,10,.05);await G.say('d1_31',null,{flat:1});await toi(G,2.2);ti.pose='idle'},{keep:true})}

// ================= NGÀY 2 · NĂM ĐỨA TRỐN
export async function ngay2(G){const{C,w,snd,ui}=G,{ti,ba,lam,teo,him,suu,dan,bi,co,truong,babi}=C;await snd.load('d2');voiCaLang(G);
  scene(G,'chieu','chieu','que');put(G,[53,157],[44,152]);const K=[[teo,[55,155]],[him,[56,157.4]],[suu,[54.6,159]],[dan,[53,160.2]],[bi,[56.6,159.6]]];for(const[a,p]of K)stand(G,a,p,[53,157]);
  await G.cine(async()=>{G.shot({from:[63,3,167],to:[60,2,163],at:[53,1,157],fov:42,dur:5});sang(G,1.4).catch(()=>{});await G.wait(1.8);await G.talk([['d2_01',teo,ti]])});
  ui.obj('Úp mặt vào gốc đa mà đếm');const goc=[46.4,153.6];await G.use(goc,'Úp mặt đếm',{r:3.4,label:'Gốc đa'});
  // úp mặt: màn hình tối, chỉ còn tiếng
  G.p.locked=1;G.mode='cine';ui.bars(true);await G.fade(1,.5);hide(G,'teo','him','suu','dan','bi');snd.setMusic(null);for(let i=0;i<9;i++)snd.play('buocDat',{x:52+i,y:.2,z:158+i*(i%2?1.2:-1),vol:.9,delay:i*.24,rate:1.25,rev:.1});
  await G.say('d2_02',null,{flat:1});for(let i=0;i<6;i++)snd.play('keng',{x:74-i*4,y:1,z:174-i*2,vol:.55+i*.12,delay:i*1.4,ref:6,rev:.3});await G.wait(1.3);await G.say('d2_03',null,{flat:1});await G.wait(2.6);snd.play('cua',{x:51,y:.5,z:163,vol:.35,rate:1.5});for(let i=0;i<5;i++)snd.play('keng',{x:46-i*7,y:1,z:168+i*3,vol:.8-i*.13,delay:1+i*1.4,ref:6,rev:.3});await G.wait(2.2);await G.say('d2_04',null,{flat:1});
  // chỗ trốn
  const dh=SITE.dinh,HS=[[him,loc(dh,-8.6,-1.5),'d2_05',null],[suu,[86.4,163.4],'d2_06',dan],[bi,[69.5,132.5],'d2_08',null]];const cb=HS[2][1];G.item(chum,cb[0],cb[1]);G.item(chum,cb[0]+1.25,cb[1]+.3,undefined,1,.86);
  stand(G,him,HS[0][1],loc(dh,-8.6,6),'squat');stand(G,suu,[86.2,163.2],[81,158],'squat');stand(G,dan,[87.1,162.4],[81,158],'squat');stand(G,bi,cb,[60,145],'squat').p.y+=.32;bi.fy=bi.p.y;
  put(G,goc,[60,160]);G.p.locked=0;G.mode='play';ui.bars(false);snd.setMusic('que');await G.fade(0,.8);ui.obj('Tìm năm đứa đang trốn quanh sân đình, giếng làng');ui.toast('Lắng tai mà nghe','Đứa nào nấp cũng khúc khích.',4);
  let n=0,clk=0,ms=[];const cnt=()=>ui.cnt(`Tìm được ${n}/5`);cnt();G.onTick=dt=>{clk+=dt;if(clk>70&&!ms.length)ms=HS.filter(h=>!h.x).map(h=>h.x=G.mark(...h[1],'Tiếng cười'));if(Math.random()<dt*.22){const h=HS.filter(h=>!h.ok)[0];if(h)snd.play('chim',{x:h[1][0],y:.6,z:h[1][1],vol:.7,rate:.62,ref:7})}};
  await Promise.all(HS.map(async h=>{await G.use(h[1],'Tìm thấy rồi!',{r:2.9});h.ok=1;h.x?.off?.();h[0].fy=undefined;h[0].pose='idle';h[0].face(G.p.x,G.p.z);n+=h[3]?2:1;cnt();snd.play('nhat',{vol:.5});await G.say(h[2],h[0]);if(h[3]){h[3].pose='idle';h[3].face(G.p.x,G.p.z);await G.say('d2_07',h[3])}mv(G,h[0],[54+n,158],2.6,true);if(h[3])mv(G,h[3],[53,160],2.6,true)}));
  G.onTick=null;await G.say('d2_09',him,{flat:1});G.mood.set('hoanghon',14);snd.setMusic(null);
  const cp=[34.4,143.4];stand(G,co,cp,[26,137],'squat');ui.obj('Tìm Tèo. Hình như có ai ngồi dưới bờ mương');await G.use(cp,'Chạm vào vai nó',{r:2.6,label:'Bờ mương'});ui.cnt('');
  await G.cine(async()=>{const q=[36,145];ti.at(...q,ang(...q,...cp));G.over(ti,co);await G.say('d2_10',ti);await G.wait(.7);snd.setMusic('huyen');co.pose='idle';co.face(...q);await G.wait(1.1);G.frameOn(co,{d:1.05,ang:.15,fov:30,dur:9});await G.say('d2_11',co);G.frameOn(ti,{ang:-.4});await G.say('d2_12',ti);G.frameOn(co,{d:.85,ang:-.12,fov:28,dur:9});await G.say('d2_13',co);await G.wait(.6);G.frameOn(ti,{ang:.5});snd.play('cu',{vol:.6});await G.wait(1);hide(G,'co');G.shot({from:[38.6,1.7,147.6],to:[37.8,1.5,146.8],at:[34.4,.2,143.4],fov:42,dur:4});await G.wait(1.8)});
  // chiếc dép
  const dp=[38,148.6];G.item(dep,...dp,undefined,.6);G.item(giayKeo,dp[0]+.45,dp[1]+.3);G.setLamp(false);ui.obj('Chỗ ấy có cái gì');await G.use(dp,'Nhặt lên',{r:2.2});snd.play('nhat',{vol:.5});ui.canh('depDut','Chiếc dép đứt quai',3.4);await G.say('d2_16',ti,{flat:1});
  // cả làng đi tìm
  await toi(G,1);G.uses=[];ui.clearMarks();scene(G,'dem','toi','so');const y=[103,186];put(G,[y[0]+1,y[1]+2],y);ui.obj('');stand(G,truong,[101,184.5],[104,189]);const F=[[v(G,0),[98.5,186.5]],[v(G,1),[100,189.4]],[lam,[106.5,186]],[v(G,2),[107,190]],[v(G,3),[98,191]]];for(const[a,p]of F)stand(G,a,p,[103,188]);stand(G,him,[104.8,190.6],[101,185]);for(const a of[F[0][0],F[3][0],F[4][0]]){a.pose='torch';duoc(G,a)}snd.ambAdd({dam:.12},1);
  await G.cine(async()=>{ti.at(103.2,189,ang(103.2,189,101,184.5));G.shot({from:[92,4,196],to:[95,2.6,194],at:[102,1.4,187],fov:42,dur:5});G.fade(0,1).catch(()=>{});await G.wait(1);await G.talk([['d2_17',truong,ti],['d2_14',ti,him],['d2_15',him,ti],['d2_18',lam,truong],['d2_19',truong,lam],['d2_20',truong,ti]])});
  snd.ambAdd({dam:0},3);scene(G,'khuya','khuya','so',3);G.setLamp(true);denNha(G);const nha=B(0,8);
  ui.obj('Đi thẳng về nhà. Đừng dừng ở đâu hết');ui.toast('Có tiếng gậy','C để cúi thấp. Tắt chạy thì khó bị nghe hơn.',5);
  const r=await G.stealth(()=>{stand(G,babi,[92,128],[96,150]);babi.nEyes=12;babi.glow=1;return[G.hunter(babi,{route:[[98,146],[122,132],[104,112],[84,100],[70,126],[86,150]],sight:15,spW:1.2,spC:4.5,onChase:()=>G.bark('d2_21',babi)})]},()=>G.go(...nha,5,'Nhà bà'),async h=>{await G.carried(h);return'xong'});
  hide(G,'babi','truong','him','lam','v0','v1','v2','v3');snd.setMusic(null);const h=B(0,3.4);
  if(r==='ok'){stand(G,ba,B(.4,4.6),nha);await G.cine(async()=>{const q=B(0,6.4);ti.at(...q,ang(...q,...B(.4,4.6)));await G.talk([['d2_22',ba,ti],['d2_23',ti,ba],['d2_24',ba,ti]]);G.shot({from:BH(-3,1.2,9.6),to:BH(-2.4,1.1,9),at:BH(0,1,4),fov:42,dur:8});await G.say('d2_25',null,{flat:1});await toi(G,2)},{keep:true})}
  else{G.setLamp(false);put(G,h);await G.cine(async()=>{ti.at(...h,by);ti.pose='sit';stand(G,ba,B(.9,2.9),h);G.shot({from:BH(-2.4,1.1,7),to:BH(-1.8,1,6.2),at:[h[0],.7,h[1]],fov:40,dur:8});await G.fade(0,1.4);await G.say('c3',ba);await G.talk([['d2_23',ti,ba],['d2_24',ba,ti]]);await G.say('d2_25',null,{flat:1});await toi(G,2);ti.pose='idle'},{keep:true})}}
const v=(G,i)=>G.C['v'+i];

// ================= NGÀY 3 · CHIẾU BÓNG BÃI
export async function ngay3(G){const{C,w,snd,ui}=G,{ti,ba,lam,him,suu,dan,bi,truong,babi}=C;await snd.load('d3');voiCaLang(G);
  scene(G,'trua','ngay','que');put(G,B(0,6.4),B(0,12));stand(G,him,B(.4,9.6),B(0,6.4));stand(G,ba,B(-4,5),B(-4,9),'squat');
  await G.cine(async()=>{sang(G,1.4).catch(()=>{});await G.talk([['d3_01',him,ti],['d3_02',ti,him],['d3_03',him,ti]])});mv(G,him,[70,150],2.4,true).then(()=>hide(G,'him'),()=>{});
  // ba món đồng nát
  const lp=[66,160.5];xeKeo(G,lp[0]+1.2,lp[1]+.7,.4);stand(G,lam,lp,[60,164]);let rao=2;G.onTick=dt=>{rao-=dt;if(rao<0){rao=11;if(near(G,lp,70))rung(G,...lp,2,.8)}};
  const IT=[[dep,B(-5.2,10.4),'Chiếc dép đứt','depDut'],[chai,[84.6,158.6],'Vỏ chai','voChai'],[longVit,[70.6,168.4],'Mớ lông vịt','longVit']];let n=0;ui.obj('Kiếm ba món đồng nát để đổi kẹo kéo');const cnt=()=>ui.cnt(`Đồng nát ${n}/3`);cnt();
  await Promise.all(IT.map(async([g,p,t,cn],i)=>{const m=G.item(g,...p,undefined,i),k=G.mark(...p,t);await G.use(p,'Nhặt '+t.toLowerCase(),{r:2});k.off();m.removeFromParent();n++;cnt();snd.play('nhat',{vol:.6});ui.canh(cn,t)}));
  ui.obj('Mang ra đổi cho chú kẹo kéo');G.bark('d1_21',lam);snd.load('d1');await G.use(lp,'Đổi kẹo',{r:3,label:'Kẹo kéo'});ui.cnt('');G.onTick=null;
  await G.cine(async()=>{const q=[lp[0]-1.6,lp[1]+1.2];ti.at(...q,ang(...q,...lp));lam.face(...q);await G.talk([['d3_04',lam,ti]]);snd.play('thoc',{vol:.7});await G.wait(.7);snd.play('giay',{vol:.6});ui.canh('keoKeo','Một que kẹo kéo',2.4);await G.talk([['d3_05',lam,ti]]);await toi(G,1)},{keep:true});G.endCine();
  // sân kho buổi tối
  hide(G,'lam','ba');snd.setMusic(null);scene(G,'dem',{de:.16,ech:.1,dam:.2,gio:.06},'que');const X=42,sc=[X,-104];
  G.item(L.manAnh,...sc);const mc=[43.6,-83.6];G.item(L.mayChieu,...mc,undefined,Math.PI);
  const cam=new THREE.PerspectiveCamera(44,512/340,.1,260);cam.position.set(44.6,2.35,-83.6);cam.lookAt(43.2,1.0,-97);cam.layers.enable(1);cam.updateMatrixWorld();const fm=G.film(cam),scr=G.rt.scr=mesh(G,new THREE.PlaneGeometry(6.6,4.4),fm,X,2.8,-103.85);
  const seats=[['v0',38.2,-97.4],['v1',39.6,-98.6],['v2',45.4,-98.2],['v3',47,-96.6],['v4',36.6,-95.6],['v5',48.6,-98],['suu',40.6,-96.2],['dan',44.4,-96.6],['bi',39.2,-95]];for(const[k,x,z]of seats)stand(G,k,[x,z],sc,'sit');stand(G,truong,[34.6,-92],sc,'fold');const cart=[49.6,-93.2];xeKeo(G,cart[0]+.9,cart[1]+.4,2.2);stand(G,lam,cart,sc);stand(G,him,[43.2,-94.4],sc,'sit');
  const beam=mesh(G,new THREE.ConeGeometry(2.6,20,20,1,true).rotateX(Math.PI/2).translate(0,0,10),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:'varying vec3 n,v;varying float k;void main(){k=position.z/20.;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec3 n,v;varying float k;void main(){float e=pow(abs(dot(normalize(n),normalize(v))),2.5);gl_FragColor=vec4(vec3(1.,.93,.76)*e*(1.-k*.75)*.035,1.);}'}),43.6,1.1,-84);beam.rotation.y=Math.PI;beam.rotation.x=-.08;beam.castShadow=false;
  G.flame(X,2.9,-101.6,.01,{I:7,r:16,col:0xcfd8ff});put(G,[47,-64],[42,-94]);G.fade(0,1.2).catch(()=>{});ui.obj('Vào sân kho, ngồi xuống cạnh cái Hĩm');await G.use([42,-94.4],'Ngồi xuống',{r:2.8,label:'Cạnh Hĩm'});
  put(G,[42,-94.4],[42,-104]);G.p.locked=1;G.eyeH=.72;ui.obj('');G.noMap=true;snd.setMusic(null);snd.ambience({may:.2,dam:.08,de:.12},2);await G.say('d3_06',him,{flat:1});await G.wait(5);
  // phim chiếu chính sân kho
  const flick=async t=>{snd.play('loaRe',{vol:.35});for(let i=0;i<4;i++){fm.uniforms.on.value=i%2?1:.08;await G.wait(.07)}fm.uniforms.on.value=1;t?.()};
  await flick(()=>{fm.uniforms.mode.value=1});G.gazeTo(V3(X,2.8,-104),1).catch(()=>{});await G.wait(2.4);await G.say('d3_07',him,{flat:1});await G.wait(1);await G.say('d3_08',ti,{flat:1});await G.wait(1.2);
  stand(G,babi,[44.4,-88],[42,-96]);babi.nEyes=12;babi.glow=1;babi.g.traverse(o=>o.layers.set(1));snd.ambAdd({rung:.3},2);await flick();G.fearAdd=.45;await G.wait(2);await G.say('d3_09',ti,{flat:1});ui.toast('Ngoảnh lại xem','',2.5);await G.wait(3.6);await flick(()=>{babi.at(43.6,-90.4,ang(43.6,-90.4,42,-94.4))});snd.play('gay',{x:43.6,y:.3,z:-90.4,vol:1.4});G.fearAdd=.7;await G.wait(3.2);
  await flick(()=>{babi.at(42.9,-92.6,ang(42.9,-92.6,...cart));babi.pointing=true});snd.play('gay',{x:42.9,y:.3,z:-92.6,vol:1.6});G.fearAdd=.95;G.gazeTo(V3(X,2.8,-104),.5).catch(()=>{});await G.wait(4);
  // mất điện
  snd.play('dung',{vol:.7});fm.uniforms.on.value=0;for(const f of G.lampsDyn)f.off();beam.visible=false;snd.ambience({de:.05,gio:.1,dam:.5},.2);G.mood.set('khuya');babi.pointing=false;hide(G,'babi','him','lam');G.fearAdd=.3;await G.wait(.6);await G.say('d3_10',truong,{flat:1});G.rt=null;
  for(const[k,x,z]of seats){C[k].pose='idle';C[k].face(X+Math.random()*9,-80)}G.p.locked=0;G.eyeH=1.1;G.setLamp(true);G.fearAdd=0;for(const k of['v0','v3','v4']){C[k].pose='torch';duoc(G,C[k])}snd.setMusic('so');mv(G,C.v3,[52,-84],1.6);mv(G,C.v0,[33,-86],1.6);G.bark('d3_11',C.v1);
  const np=[50,-91.6];G.item(nonLa,...np);G.item(giayKeo,np[0]+.6,np[1]-.5);ui.obj('Tìm Hĩm');G.noMap=false;await G.use(np,'Cái nón của Hĩm',{r:2.4,label:'Có gì dưới đất'});snd.play('nhat',{vol:.5});ui.canh('giayKeo','Tờ giấy kẹo đỏ, ngay cạnh cái nón',3.2);
  await G.cine(async()=>{const q=[np[0]-1,np[1]+1];ti.at(...q,ang(...q,...np));stand(G,truong,[47.4,-92.6],q);stand(G,'v1',[49.4,-94.2],q);snd.ambAdd({dam:.1},2);G.shot({from:[53,.5,-89.4],to:[52.4,.55,-90],at:[50.1,.35,-91.4],fov:36,dur:5});await G.wait(1.6);await G.talk([['d3_12',ti,truong]]);G.shot({from:[57,2.4,-84],to:[59,3.4,-81],at:[48.6,1,-93],fov:42,dur:9});await G.say('d3_13',null,{flat:1});await toi(G,2.2)},{keep:true})}

// ================= NGÀY 4 · LẠC TRÂU, CHẠY THÓC, BÃO
export async function ngay4(G){const{C,w,snd,ui}=G,{ti,ba,truong,bi,co,trau,lang,babi}=C;await Promise.all([snd.load('d4'),snd.load('d5')]);voiCaLang(G);
  scene(G,'suong','suong','huyen');const st=[-13,100];put(G,B(0,6.4),B(0,12));stand(G,truong,B(.8,10),B(0,6.4));stand(G,ba,B(-1.5,5.4),B(.8,10));stand(G,bi,B(2.2,8.6),B(0,6.4));
  await G.cine(async()=>{sang(G,1.4).catch(()=>{});await G.talk([['d4_01',truong,ba],['d4_02',bi,ti],['d4_03',ba,ti]]);await toi(G,.8)});hide(G,'truong','ba','bi');put(G,st,[-60,104]);
  const tp=[-178,112];stand(G,trau,tp,[-190,100]);const S=[[-46,100],[-70,112],[-92,100],[-116,114],[-138,102],[-156,116]].map(([x,z],i)=>{const m=G.item(L.BU_NHIN[i%3],x,z);m.x0=x;m.z0=z;m.mv=0;return m});
  await G.fade(0,1.2);ui.obj('Tìm con trâu của đội. Nghe tiếng mõ mà đi');ui.toast('Tiếng mõ ở phía nào?','Đeo tai nghe sẽ rõ hơn.',5);G.say('d4_04',ti,{flat:1}).catch(()=>{});
  let clk=0,bell=1,said=0,mk=null,hot=true,xong=0;const p=G.p,seen=m=>{const d=dist(p.x,p.z,m.position.x,m.position.z),a=Math.abs(angLerp(0,Math.atan2(-(m.position.x-p.x),-(m.position.z-p.z))-p.yaw,1));return a<.82&&d<38};
  G.onTick=dt=>{clk+=dt;bell-=dt;if(bell<0){bell=2.1+Math.random();snd.play('mo',{x:trau.p.x,y:1,z:trau.p.z,vol:2.2,ref:16,rev:.35})}if(clk>75&&!mk&&!xong)mk=G.mark(...tp,'Tiếng mõ');if(!hot||G.mode!=='play')return;let fr=0;
    for(const m of S){const d=dist(p.x,p.z,m.position.x,m.position.z),s=seen(m);if(s){if(m.mv>1.5){if(d<22){snd.play('thoc',{x:m.position.x,y:1,z:m.position.z,vol:.9});if(!said){said=1;G.bark('d4_05',ti,{flat:1})}else if(said===1&&clk-m.t>5){said=2;G.bark('d4_06',ti,{flat:1})}}m.mv=0;m.t=clk}}else if(d<46&&d>.9){const v=d>16?2.9:2.1;m.position.x+=(p.x-m.position.x)/d*v*dt;m.position.z+=(p.z-m.position.z)/d*v*dt;m.position.y=w.ground(m.position.x,m.position.z);m.rotation.y=ang(m.position.x,m.position.z,p.x,p.z);m.mv+=v*dt;if(Math.random()<dt*.9)snd.play('buocCo',{x:m.position.x,y:.3,z:m.position.z,vol:.7,rate:.7})}fr=Math.max(fr,clamp(1-d/16)*(s?.6:1));if(d<1.15&&!s&&clk>3){hot=false;G.batDuoc=1}}G.fearAdd=fr*.8};
  G.batDuoc=0;const gap=G.use(trau,'Cầm lấy dây thừng',{r:3});gap.then(()=>{xong=1;ui.canh('dayThung','Dây thừng buộc trâu',2)},()=>{});
  while(!xong){await G.until(()=>xong||G.batDuoc);if(xong)break;G.batDuoc=0;snd.play('xuoc',{vol:.4});G.mode='cine';await G.fade(1,.35,[.8,.8,.76]);await G.say('d4_12',null,{flat:1});for(const m of S){m.position.set(m.x0,w.ground(m.x0,m.z0),m.z0);m.mv=0}put(G,st,[-60,104]);G.mode='play';clk=0;await G.fade(0,1);hot=true}
  hot=false;G.fearAdd=0;mk?.off();snd.setMusic(null);
  await G.cine(async()=>{trau.at(...tp,ang(...tp,-190,100));const q=[-179.6,109.9];ti.at(...q,ang(...q,-179.2,111));G.shot({from:[-184.2,1.75,110.9],to:[-183.5,1.7,110.8],at:[-178.9,1.25,110.9],fov:40,dur:7});await G.say('d4_07',ti);
    const k=ang(-178,112,-392,150);S.forEach((m,i)=>{const a=k+2.1+i*.42;m.position.set(-178+Math.sin(a)*8,0,112+Math.cos(a)*8);m.position.y=w.ground(m.position.x,m.position.z);m.rotation.y=k-Math.PI/2});snd.play('chuong',{vol:.25});G.shot({from:[-160,3.6,104],to:[-162,3,105.5],at:[-182,1.2,113],fov:50,dur:8});await G.wait(1.4);await G.say('d4_11',ti);
    G.mood.set('sang',9);const kh=khoiLo(G);G.shot({from:[-214,3.6,116],to:[-218,4.4,117],at:[-392,9,150],fov:26,fov2:19,dur:9});await G.wait(1.2);await G.say('d4_09',ti);await G.wait(.8)});
  scene(G,'sang','ngay','ru',5);G.ride=trau;trau.want=undefined;G.p.yaw=yaw(-178,112,...st);trau.yaw=ang(-178,112,...st);G.farMul=1.5;G.noMarble=false;ui.obj('Cưỡi trâu về làng');ui.toast('W để thúc trâu đi','',3);
  const hv=G.go(-20,100,7,'Về làng');hv.catch(()=>{});await G.until(()=>trau.p.x>-150||G.auto);await G.say('d4_08',null,{flat:1});await hv;G.ride=null;trau.fake=0;G.farMul=1;G.onTick=null;stand(G,truong,[-13,101.6],[-20,100]);stand(G,bi,[-12,98.8],[-20,100]);
  await G.cine(async()=>{ti.at(-15.4,100,ang(-15.4,100,-13,101.6));trau.at(-18.4,99,ang(-18.4,99,-10,100));bi.pose='wave';G.shot({from:[-7,2,106],to:[-8.6,1.8,104.6],at:[-15,1.1,100],fov:40,dur:5});await G.wait(1.5);bi.pose='idle';await G.talk([['d4_10',truong,ti]]);await toi(G,1)},{keep:true});G.endCine();
  // ---- chạy thóc
  hide(G,'truong','bi','trau');for(const m of S)m.visible=false;scene(G,'giong','giong',null);snd.setMusic('duoi');put(G,B(0,4.4),B(0,10));stand(G,ba,B(-2.6,5),B(0,8));const H=[[-4.1,5.6],[-1.9,8.4],[1.6,6.1],[4.3,8],[-3.9,10],[3.2,10.3]].map(q=>{const a=B(...q),m=G.item(dongThoc,a[0],a[1],undefined,a[0]*3);const n=new THREE.Object3D();return{p:a,m,n}});
  await G.cine(async()=>{const s=w.speakers[4];G.shot({from:[s[0]+7,1.7,s[1]+9],to:[s[0]+5,1.7,s[1]+7],at:[s[0],6.8,s[1]],fov:40,dur:9});await G.fade(0,.8);await G.say('d5_01',null,{flat:1});snd.play('sam',{vol:.6});await G.talk([['d5_02',ba,ti]])});
  let got=0,mang=null,T=58;const hien=B(-.4,3.1),lt=()=>ui.cnt(`Mưa tới sau ${Math.max(0,Math.ceil(T))} giây\nĐã cất ${got}/6 đống thóc`);ui.obj('Xúc từng đống thóc, bê vào hiên nhà');let dun=0;G.mood.set('baongay',55);
  const pick=H.map(h=>{const u=G.use(h.p,'Xúc thóc',{r:2,hold:.8});u.then(()=>{mang=h;h.m.visible=false;snd.play('thoc',{vol:.9});for(const x of pick)x.o.r=0;hv2.o.r=2.7;ui.obj('Bê vào hiên')},()=>{});return u});
  let hv2;const thaCho=()=>{hv2=G.use(hien,'Đổ thóc',{r:0});hv2.then(()=>{got++;snd.play('thoc',{vol:1});mang.n.visible=false;mang=null;pick.forEach(x=>x.o.r=2);ui.obj(got<6?'Còn đống nữa!':'');if(got<6&&T>0)thaCho();else dun=1},()=>{})};thaCho();
  G.onTick=dt=>{T-=dt;lt();if(T<0)dun=1;if(Math.random()<dt*.09)snd.play('sam',{vol:.35+.4*(1-T/58),rate:.8+Math.random()*.3})};
  if(G.auto){got=6;dun=1}await G.until(()=>dun);G.onTick=null;G.uses=[];ui.clearMarks();ui.cnt('');ui.obj('');snd.setMusic(null);G.thoc=got;
  scene(G,'baongay','bao',null,2);G.mood.storm=.12;await G.cine(async()=>{const q=B(1,3.6);ti.at(...q,ang(...q,...B(-.4,3.8)));stand(G,ba,B(-.4,3.8),q);await G.talk([['d5_03',ba,ti]]);ba.pose='squat';snd.play('vai',{vol:.8});await G.talk([['d5_04',ti,ba]]);await toi(G,1.2)},{keep:true});G.endCine();ui.toast(got<6?`Cất được ${got} trong 6 đống thóc`:'Sáu đống thóc khô ráo cả','',3);
  // ---- đêm bão, đi gọi thầy lang
  for(const h of H){h.m.visible=h.n.visible=false}scene(G,'bao','bao','buon');denNha(G);const gi=B(3.1,-1.0),gn=B(2.32,-1.05);ba.at(...gn,by-Math.PI/2,w.ground(...gn)+.56);ba.show(true);ba.pose='lie';ba.nam=1;ba.g.rotation.x=-1.52;put(G,B(1.5,.2),gi);
  await G.cine(async()=>{ti.at(...B(2.6,.35),ang(...B(2.6,.35),...gi));G.shot({from:BH(-.6,1.3,1.2),to:BH(.1,1.2,.9),at:BH(2.7,.75,-.6),fov:42,dur:14});await G.fade(0,1.2);await G.say('d5_05',ba);await G.wait(.4);await G.say('d5_06',ti)});
  G.setLamp(true);const lg=[-11.2,139.7],ll=[-10,138.6];stand(G,lang,ll,lg);denTay(G,lang);ui.obj('Sang nhà cụ Lang bên kia mương, gọi thuốc');ui.toast('Gió giật thì giữ chuột phải để che đèn','Không có chuột phải thì giữ phím V.',7);
  let g=6,gT=0;G.gust=dt=>{g-=dt;if(g<1&&g+dt>=1)snd.ambAdd({gio:1},.6);if(g<0){gT=1.9;g=6.5+Math.random()*3.5}if(gT>0){gT-=dt;G.shake=.35;if(gT<=0)snd.ambAdd({gio:.5},1.5);if(G.shield<.5)G.lampHP=Math.max(0,G.lampHP-dt*.62)}else{G.shake=0;G.lampHP=Math.min(1,G.lampHP+dt*.05)}ui.cnt(gT>0&&G.shield<.5?'Che đèn!':'')};
  const mk2=G.mark(...lg,'Nhà cụ Lang');await G.until(()=>G.lampHP<=0||near(G,[24,124],13)||G.auto);G.gust=null;G.shake=0;ui.cnt('');snd.play('sam',{vol:1});G.lampHP=0;await G.wait(.5);G.setLamp(false);G.mood.storm=.25;snd.setMusic(null);await G.say('d5_07',ti,{flat:1});await G.wait(1);
  // có người đi trước
  const path=G.nav.path(p.x,p.z,...lg)||[lg];let ac=0,i0=0;while(i0<path.length-1&&ac<13){ac+=dist(...(i0?path[i0-1]:[p.x,p.z]),...path[i0]);i0++}const from=path[Math.max(0,i0-1)];stand(G,babi,from,path[Math.min(i0,path.length-1)]);babi.nEyes=12;babi.glow=.35;const lf=denTay(G,babi,.2,11);mk2.off();ui.obj('');G.gazeTo(V3(from[0],1.3,from[1]),1).catch(()=>{});snd.humRu(babi.p,8,.2);await G.say('d5_08',ti,{flat:1});ui.obj('Đi theo ngọn đèn');
  let toiN=!!G.auto,gy=0;if(!G.auto)babi.walk(path.slice(i0).length?path.slice(i0):[lg],3).then(()=>toiN=true);G.onTick=dt=>{const d=dist(p.x,p.z,babi.p.x,babi.p.z);babi.spd=d>19?0:d<8?4.4:2.7;gy+=dt*(babi.spd?1:0);if(gy>1&&!toiN){gy=0;snd.play('gay',{x:babi.p.x,y:.3,z:babi.p.z,vol:1.1,rev:.4})}};
  await G.until(()=>toiN);G.onTick=null;lf.off();hide(G,'babi');await G.go(...lg,5,'Nhà cụ Lang');babi.glow=1;
  await G.cine(async()=>{const q=[ll[0]-1.7,ll[1]+1.3];ti.at(...q,ang(...q,...ll));lang.face(...q);await G.talk([['d5_09',lang,ti],['d5_10',ti,lang],['d5_11',lang,ti],['d5_12',ti,lang],['d5_13',lang,ti]]);ui.canh('thuoc','Thuốc cụ Lang bốc cho bà',3);G.shot({from:[ti.p.x-1.1,1.25,ti.p.z+.7],to:[ti.p.x-.8,1.28,ti.p.z+.5],at:lang,fov:30,dur:11,ease:false});snd.play('trong',{vol:.16,rate:.8,rev:.9,delay:.4});await G.wait(.5);await G.say('d5_16',lang);G.frameOn(ti,{d:1.3,ang:.4});await G.say('d5_17',ti);G.frameOn(lang,{d:1.5,ang:-.4});await G.wait(.7);await G.say('d5_18',lang);await toi(G,1);
    // thằng Bi
    ba.nam=0;hide(G,'lang','ba');G.mood.storm=.1;stand(G,'v1',[-9,84.4],[-14,92]);stand(G,'v2',[-10.6,82.6],[-24,90],'torch');duoc(G,C.v2);G.item(dep,-13.2,87.4,undefined,1,.8);G.item(giayKeo,-13.8,87.9);ti.at(-7.4,85.4,ang(-7.4,85.4,-12,87));G.shot({from:[-17,2,91.6],to:[-15.8,1.8,90.8],at:[-9.6,1.3,84],fov:44,dur:7});await G.fade(0,1);await G.say('d5_14',C.v1);G.shot({from:[-15.2,.62,89.6],to:[-14.7,.5,89],at:[-13.4,.05,87.5],fov:38,dur:9});await G.say('d5_15',null,{flat:1});await toi(G,2.2)},{keep:true})}
export function khoiLo(G){const o=[];const t=canvasTex(64,64,c=>{const a=c.createRadialGradient(32,32,2,32,32,31);a.addColorStop(0,'rgba(215,208,196,.55)');a.addColorStop(1,'rgba(215,208,196,0)');c.fillStyle=a;c.fillRect(0,0,64,64)});for(let i=0;i<14;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,opacity:.75-.04*i,fog:false}));s.position.set(-392+i*.55,8.4+i*1.5,150-i*.35);s.scale.setScalar(2.2+i*.62);G.scene.add(s);G.props.push(s);o.push(s)}return o}
