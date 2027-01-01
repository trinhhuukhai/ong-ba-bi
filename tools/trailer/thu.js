// node thu.js <nen.f32>: thu nhạc nền ra tệp f32le 48 kHz hai kênh
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('LỖI',e.stack?.slice(0,600)));await p.goto((process.env.URL||'http://127.0.0.1:8123')+'/js/util.js');
  await p.addScriptTag({path:path.join(__dirname,'tieng.js')});const n=await p.evaluate('LAM()'),f=fs.openSync(process.argv[2],'w'),K=3<<20;for(let i=0;i<n;i+=K)fs.writeSync(f,Buffer.from(await p.evaluate(([i,k])=>PHAN(i,k),[i,K]),'base64'));fs.closeSync(f);console.log('xong',n/8/48000,'giây');await b.close()})().catch(e=>{console.log('HỎNG',e.message.slice(0,800));process.exit(1)});
