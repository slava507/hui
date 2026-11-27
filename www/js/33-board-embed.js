/* Доска внутри заметки: маленькое живое окно (тап — активировать, дальше двигать/приближать двумя пальцами), ⛶ — на весь экран.
   Кнопка «🗂 Доска» в панели заметки вставляет доску после текущего блока. Рычажок ⠿ и ✕ есть у каждой доски сразу. */
(function(){
const st=document.createElement('style');st.textContent=`
.bdem{flex-direction:column;align-items:stretch;gap:6px;margin:10px 0}
.bdh{display:flex;align-items:center;gap:4px;padding-right:40px}
.bdw{position:relative;height:250px;border-radius:18px;overflow:hidden;background:#0f1226;border:1px solid var(--bd);touch-action:pan-y;transition:box-shadow .25s,border-color .25s,transform .25s}
.bdw .bdv{position:absolute;inset:0}.bdw svg{display:block;width:100%;height:100%}
.bdw.on{touch-action:none;border-color:#8f7bff;box-shadow:0 0 0 2px #8f7bff55,0 10px 30px #7c6cff44}
.bdc{position:absolute;right:8px;bottom:8px;display:flex;gap:6px}
.bdc button{width:36px;height:36px;padding:0;font-size:16px;border-radius:12px;background:#14172bdd;border:1px solid #ffffff22;color:#fff;backdrop-filter:blur(6px)}
.bdhint{position:absolute;left:10px;bottom:12px;font-size:12px;opacity:.7;pointer-events:none;transition:opacity .25s}
.bdw.on .bdhint{opacity:0}
.bdpk .row{margin:6px 0}`;
document.head.appendChild(st);
/* ---- интерактив окна ---- */
let act=null;const P=new Map();let pin=null,drag=null;
const vb=s=>s.getAttribute('viewBox').split(/[\s,]+/).map(Number);
const setvb=(s,a)=>s.setAttribute('viewBox',a.map(x=>+x.toFixed(2)).join(' '));
const svgOf=w=>w.querySelector('svg');
function base(w){const s=svgOf(w);if(s&&!w._b)w._b=vb(s);return w._b}
function zoom(w,k,cx,cy){const s=svgOf(w);if(!s)return;const b=base(w);let[x,y,W,H]=vb(s);const nw=Math.max(b[2]/8,Math.min(b[2]*3,W/k)),nh=nw*H/W;
 const fx=cx==null?.5:cx,fy=cy==null?.5:cy;x+=(W-nw)*fx;y+=(H-nh)*fy;setvb(s,[x,y,nw,nh])}
function scaleOf(w,s){const r=w.getBoundingClientRect(),[,,W,H]=vb(s);return Math.min(r.width/W,r.height/H)}
document.addEventListener('pointerdown',e=>{const w=e.target.closest?.('.bdw');
 if(act&&act!==w){act.classList.remove('on');act=null}
 if(!w||e.target.closest('button'))return;
 if(!w.classList.contains('on'))return;           // не активировано — страница скроллится как обычно
 w.setPointerCapture?.(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);
 if(P.size==2){const[a,b]=[...P.values()];pin={d:Math.hypot(a[0]-b[0],a[1]-b[1])}}else drag=1;e.preventDefault()},true);
document.addEventListener('pointermove',e=>{if(!P.has(e.pointerId)||!act)return;const w=act,s=svgOf(w);if(!s)return;const p=P.get(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);e.preventDefault();
 if(P.size==2&&pin){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),r=w.getBoundingClientRect();zoom(w,d/(pin.d||d),((a[0]+b[0])/2-r.left)/r.width,((a[1]+b[1])/2-r.top)/r.height);pin.d=d}
 else if(P.size==1){const k=scaleOf(w,s),[x,y,W,H]=vb(s);setvb(s,[x-(e.clientX-p[0])/k,y-(e.clientY-p[1])/k,W,H])}},true);
const up=e=>{P.delete(e.pointerId);if(P.size<2)pin=null;if(!P.size)drag=null};
document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
/* тап по окну — активировать; кнопки − ＋ ⌂ */
document.addEventListener('click',e=>{const z=e.target.closest?.('[data-bdz]');
 if(z){e.stopPropagation();e.preventDefault();const w=z.closest('.bdw'),k=z.dataset.bdz;if(k=='fit'){const s=svgOf(w);if(s&&w._b)setvb(s,w._b)}else zoom(w,k=='in'?1.35:1/1.35);return}
 const w=e.target.closest?.('.bdw');if(w&&!e.target.closest('button')&&!w.classList.contains('on')){if(act)act.classList.remove('on');act=w;w.classList.add('on');base(w);navigator.vibrate&&navigator.vibrate(8)}},true);
/* ---- вставка доски в заметку ---- */
function sheet(html){const m=document.createElement('div');m.className='bm';m.innerHTML=`<div class="bdpk">${html}</div>`;document.body.appendChild(m);m.onclick=e=>{if(e.target===m)m.remove()};return m}
function insert(ref,openAfter){const n=NN();if(!n)return;const blk={t:'bd',ref,x:''};let at=n.blocks.length,arr=n.blocks;
 try{if(window.__lp!=null){const[a,i]=ga(n,window.__lp);if(a&&a[i]){arr=a;at=i+1}}}catch(_){}
 arr.splice(at,0,blk);save();render();
 if(openAfter){const b=document.createElement('button');b.dataset.a='bdo:'+ref;b.style.display='none';document.body.appendChild(b);b.click();b.remove()}else toast('Доска добавлена')}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-a="bdins"]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();
 S.boards=S.boards||[];const L=[...S.boards].sort((x,y)=>(y.ts||0)-(x.ts||0));
 const m=sheet(`<b>Какую доску вставить?</b><button class="g" data-bn2="1" style="margin-top:8px">＋ Новая доска</button>${L.map(d=>`<button class="g" data-bpk="${d.id}">🗂️ ${esc(d.n)}${d.sub?` <span class="mu">· ${esc(d.sub)}</span>`:''}</button>`).join('')||'<div class="mu" style="padding:8px 0">Досок пока нет</div>'}`);
 m.addEventListener('click',ev=>{const n=ev.target.closest('[data-bn2]'),p=ev.target.closest('[data-bpk]');
  if(n){m.remove();const nt=NN(),o={id:uid(),n:'Доска: '+((nt&&nt.title)||'Заметка'),sub:(nt&&nt.sub)||'',objs:[],ts:Date.now()};S.boards.push(o);save();insert(o.id,true)}
  else if(p){m.remove();insert(p.dataset.bpk,false)}})},true);
})();
