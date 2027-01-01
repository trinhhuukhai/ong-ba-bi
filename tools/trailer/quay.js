// node quay.js <thư mục ra> <rộng> <cao> <bước> <q> [mã cảnh, ...] : quay từng cảnh ra ảnh. bước 1 = đủ 24 khung/giây
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const[,,RA,W,H,B,Q,ds]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:+W,height:+H}});p.on('pageerror',e=>console.log('LỖI',e.stack?.slice(0,600)));p.on('console',m=>{if(m.type()==='error')console.log('!',m.text().slice(0,300))});
  await p.goto((process.env.URL||'http://127.0.0.1:8123')+'/?test=1&q='+Q);await p.waitForFunction('window.READY||window.ERR',null,{timeout:90000});await p.addScriptTag({path:path.join(__dirname,'canh.js'),type:'module'});await p.waitForFunction('window.PHIM',null,{timeout:120000});
  const S=await p.evaluate('PHIM.S'),L=ds?ds.split(','):S.map(s=>s[0]);
  for(const ma of L){const s=S.find(q=>q[0]===ma);if(!s){console.log('không có cảnh',ma);continue}const n=Math.round((s[2]-s[1])*24),D=path.join(RA,ma);fs.mkdirSync(D,{recursive:true});const t0=Date.now();
    await p.evaluate(m=>PHIM.dung(m),ma);
    for(let i=0;i<n;i++){const ve=i%+B===0&&!fs.existsSync(path.join(D,String(i).padStart(4,'0')+'.jpg'));const u=await p.evaluate(([ve])=>{const R=G.post.render,F=G.renderFilm;if(!ve){G.post.render=()=>{};G.renderFilm=()=>{}}else if(G.rt)G.rt.n=0;PHIM.buoc(1/24);G.post.render=R;G.renderFilm=F;return ve?PHIM.anh():0},[ve]);if(ve)fs.writeFileSync(path.join(D,String(i).padStart(4,'0')+'.jpg'),Buffer.from(u.split(',')[1],'base64'))}
    console.log(ma,n,'khung',((Date.now()-t0)/1000).toFixed(1)+'s')}
  await b.close()})().catch(e=>{console.log('HỎNG',e.message.slice(0,600));process.exit(1)});
