import {Game} from './game.js';import {UI} from './ui.js';
const q=new URLSearchParams(location.search),ui=new UI(),G=window.G=new Game(document.getElementById('cv'),ui,{q:+(q.get('q')??1)});
const lt=document.getElementById('lt'),bar=document.querySelector('.bar i');let n=0;
document.fonts.load('700 40px "Old Standard TT"','ẨM HÀ').then(()=>document.fonts.load('20px "Patrick Hand"')).finally(()=>G.load(t=>{lt.textContent=t;bar.style.width=(++n/10*100)+'%'})).then(()=>{document.getElementById('load').hidden=true;window.READY=1}).catch(e=>{console.error(e.stack||e);window.ERR=String(e.stack||e)});
