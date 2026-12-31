// Khẩu hình: đọc chuỗi âm vị của từng câu (KH trong moi.js) ra độ há, độ tròn, độ bè của môi tại một thời điểm
import {KH} from './moi.js';import {clamp} from './util.js';
// há, tròn, bè. _ im, m mím (m b p và âm cuối ng/c sau o ô u), f môi chạm răng, t lưỡi sau răng, k gốc lưỡi
const H={_:[0,0,0],m:[0,.1,0],f:[.13,0,.15],t:[.26,0,.3],k:[.34,0,.2],a:[1,0,.15],A:[.8,0,.2],e:[.66,0,.65],E:[.46,0,.8],i:[.24,0,1],y:[.3,0,.5],q:[.56,0,.2],O:[.78,.55,0],o:[.5,.9,0],u:[.26,1,0]};
const kho={};
export const layKH=id=>kho[id]??=(()=>{const s=KH[id];if(!s)return null;const L=[];let t=0;for(let i=0;i<s.length;i+=2){const d=parseInt(s[i+1],36)*.01;L.push([t,t+=d,s[i]])}L.end=t;return L})();
// âm tự chế khi câu chưa có dữ liệu
export function hinhMieng(L,t){if(!L||t>L.end+.12)return null;t+=.03;const w=.052;let O=0,R=0,W=0,S=0,mim=0;for(const[a,b,c]of L){if(b<t-w)continue;if(a>t+w)break;const x=Math.max(a,t-w),y=Math.min(b,t+w),m=(x+y)/2,k=Math.max(0,y-x)*(1.15-Math.abs(m-t)/w);if(k<=0)continue;let h=H[c]||H.t;O+=h[0]*k;R+=h[1]*k;W+=h[2]*k;S+=k;if(c==='m'){const mid=(a+b)/2,hf=(b-a)/2+.012;mim=Math.max(mim,clamp(1.25-Math.abs(t-mid)/hf*.9))}}
  if(!S)return[0,0,0];return[O/S*.74*(1-clamp(mim*1.3)),R/S,W/S*.85]}
