// Tiện ích dùng chung: ngẫu nhiên có hạt giống, nhiễu, toán nhỏ
export const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const hash=(x,y=0)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
export const vnoise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)};
export const fbm=(x,y)=>vnoise(x,y)*.55+vnoise(x*2.1,y*2.1)*.3+vnoise(x*4.3,y*4.3)*.15;
export const dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
export const angLerp=(a,b,t)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*t};
export const wait=s=>new Promise(r=>setTimeout(r,s*1000));
// Lưới dựng sẵn: .bin là gốc; trang nào không phục vụ tệp nhị phân thì dùng bản .json (tools/goi_web.py)
// Chỗ lấy tệp: bản một tệp (TEP) lấy từ trong trang; điện thoại (NHE) lấy bộ ảnh nhẹ ở nhe/
export const tep=p=>globalThis.TEP?TEP(p):globalThis.NHE&&/\.(webp|jpg|png)$/.test(p)?'nhe/'+p:p;
export async function napLuoi(p){if(!globalThis.LUOI_CHU){const q=await fetch(tep(p+'.bin'));if(!q.ok)throw 0;return q.arrayBuffer()}const j=await(await fetch(tep(p+'.json'))).json(),t=atob(j.b64),a=new Uint8Array(t.length);for(let i=0;i<t.length;i++)a[i]=t.charCodeAt(i);return a.buffer}
