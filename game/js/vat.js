// con vật có xương, dựng bằng tools/vat (trâu, gà, chó)
import * as THREE from '../vendor/three.module.js';
import {clamp,lerp} from './util.js';
const K={},T=new THREE.TextureLoader();
const anh=(u,mau)=>new Promise(r=>T.load(u,t=>{t.flipY=false;t.anisotropy=8;if(mau)t.colorSpace=THREE.SRGBColorSpace;r(t)},undefined,()=>r(null)));
export async function napVat(ids){await Promise.all(ids.map(async id=>{try{const b=await(await fetch(`vat/${id}.bin`)).arrayBuffer(),d=new DataView(b);if(d.getUint32(0,true)!==0x31544156)return;const L=d.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,L)));let o=8+L;const f=(k,C,s)=>{const a=new C(b.slice(o,o+h.n*k*s));o+=h.n*k*s;return a},g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(f(3,Float32Array,4),3));g.setAttribute('normal',new THREE.BufferAttribute(f(3,Float32Array,4),3));g.setAttribute('uv',new THREE.BufferAttribute(f(2,Float32Array,4),2));g.setAttribute('skinIndex',new THREE.BufferAttribute(f(4,Uint8Array,1),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(f(4,Uint8Array,1),4,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(o,o+h.t*6)),1));
  const[m,n]=await Promise.all([anh(`vat/${id}.webp`,1),anh(`vat/${id}_n.webp`)]);K[id]={h,g,m,n}}catch(e){}}))}
export const coVat=id=>!!K[id];
export function dungVat(id,{mau=0xffffff,bong=10,sang=0x181614,go=1}={}){const{h,g,m,n}=K[id],X=h.xuong.map(([t])=>{const b=new THREE.Bone();b.name=t;return b}),J={};h.xuong.forEach(([t,p,c],i)=>{const q=c<0?[0,0,0]:h.xuong[c][1];X[i].position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);if(c>=0)X[c].add(X[i]);J[t]=X[i];X[i].userData.y0=X[i].position.y});
  const mat=new THREE.MeshPhongMaterial({color:mau,map:m,normalMap:n,normalScale:new THREE.Vector2(go,go),shininess:bong,specular:sang}),s=new THREE.SkinnedMesh(g,mat);s.castShadow=s.receiveShadow=true;s.frustumCulled=false;const G=new THREE.Group();const goc=X.filter((_,i)=>h.xuong[i][2]<0);for(const b of goc)s.add(b);G.add(s);s.updateMatrixWorld(true);s.bind(new THREE.Skeleton(X));return{G,J,s,h}}
