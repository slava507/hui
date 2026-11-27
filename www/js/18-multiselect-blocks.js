(function(){
const st=document.createElement('style');st.textContent=`.dh{cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;padding:6px 10px;opacity:.35;font-size:16px;align-self:flex-start;transition:opacity .15s}.dh:active{opacity:.9}body.rd .dh,body.sel .dh{display:none}.blk:has(.dh) [data-a^="bm:"]{display:none}.dragging{pointer-events:none;position:relative;z-index:50;background:#2a2f55ee;border-radius:12px;box-shadow:0 10px 30px #000a}.dbf{box-shadow:0 -3px 0 var(--ac)}.daf{box-shadow:0 3px 0 var(--ac)}.dsel{background:#7c6cff44;border-radius:8px;outline:2px solid #7c6cff}#psb{position:fixed;left:10px;right:10px;bottom:96px;z-index:32;display:none;gap:8px;flex-wrap:wrap;padding:10px;border-radius:20px;background:#14172bf2;border:1px solid #ffffff22;align-items:center}.npg .ce,.npg .ce3{font-size:16.5px!important;line-height:1.55;padding:3px 2px!important}.npg .blk{gap:2px;margin:0}.ce3:focus{background:none!important}.npg .h1{font-size:24px}.npg .h2{font-size:19px}`;
document.head.appendChild(st);
const po=e=>e.dataset.p??e.dataset.b??e.dataset.bp;
/* какой именно элемент «является» блоком: свой собственный, а не ближайший родительский (иначе тянется вся колонка/спойлер) */
function bEl(x){if(!x)return null;if(x.dataset&&x.dataset.bp!=null)return x;
if(x.classList&&x.classList.contains('dh')){if(x.parentElement&&x.parentElement.dataset&&x.parentElement.dataset.bp!=null)return x.parentElement;x=x.previousElementSibling||x.parentElement}
if(x.classList&&(x.classList.contains('ce')||x.classList.contains('ce3'))){const r=x.parentElement;if(r&&r.classList.contains('row')&&r.parentElement&&r.parentElement.classList.contains('tgl'))return r.parentElement;return x.closest('.blk,.cob')||x}
return x.closest?.('.blk,.cob')||x}
const cont=path=>{const k=String(path).split('.').map(Number);let b=NN().blocks[k[0]];for(let i=1;i<k.length;i++)b=b.ch[k[i]];return b.ch||(b.ch=[])};
function locate(arr,pre,b){for(let i=0;i<arr.length;i++){if(arr[i]===b)return pre+i;if(arr[i].ch){const r=locate(arr[i].ch,pre+i+'.',b);if(r)return r}}}
function move(p,t,y0){const n=NN(),[a,i]=ga(n,p),b=a[i];if(!b)return;const x=t.p||t.add;if(x==p||String(x).startsWith(p+'.'))return toast('Нельзя перенести в себя');
let dest,idx;if(t.add){dest=cont(t.add);idx=dest.length}else{const[d,j]=ga(n,t.p);dest=d;idx=t.aft?j+1:j}
let own=null;if(t.add){try{const[g,gi]=ga(n,t.add);own=g[gi]}catch(_){}}a.splice(i,1);if(a===dest&&i<idx)idx--;dest.splice(idx,0,b);if(own&&own.t=='tg')own.o=1;if(!a.length)a.push({t:'t',x:''});save();render();
if(y0!=null&&document.body.animate!==undefined){const np=locate(n.blocks,'',b),el=np&&document.querySelector(`[data-b="${np}"],[data-p="${np}"]`),r=el&&bEl(el);if(r)r.animate([{transform:`translateY(${y0-r.getBoundingClientRect().top}px)`,boxShadow:'0 8px 24px #0009'},{transform:'none',boxShadow:'0 0 0 #0000'}],{duration:240,easing:'cubic-bezier(.2,.8,.2,1)'})}}
window.moveBlock=move;
let dr=null,lt=0;const clr=()=>document.querySelectorAll('.dbf,.daf,.dbl').forEach(x=>x.classList.remove('dbf','daf','dbl'));
document.addEventListener('pointerdown',e=>{const h=e.target.closest?.('.dh');if(!h)return;e.preventDefault();dr={p:h.dataset.p,r:bEl(h)||h.parentElement,y0:e.clientY,t:null,mv:0};try{h.setPointerCapture(e.pointerId)}catch(_){}},true);
document.addEventListener('pointermove',e=>{if(!dr)return;e.preventDefault();const dy=e.clientY-dr.y0;if(!dr.mv){if(Math.abs(dy)<8)return;dr.mv=1;dr.r.classList.add('dragging');navigator.vibrate&&navigator.vibrate(8)}
dr.r.style.transform=`translateY(${dy}px) scale(1.02)`;clr();dr.t=null;const el=document.elementFromPoint(Math.min(innerWidth*.35,160),e.clientY),n=el?.closest?.('[data-a^="nba:"]'),c=el?.closest?.('.ce,.ce3,[data-bp]'),tb=el?.closest?.('.tgbody');
if(n){dr.t={add:n.dataset.a.slice(4)};n.classList.add('dbf')}else if(c&&po(c)!=dr.p){const r=bEl(c),b=c.getBoundingClientRect(),y=(e.clientY-b.top)/(b.height||1);let k=null;try{const[a,i]=ga(NN(),po(c));k=a[i]}catch(_){}if(k&&k.t=='tg'&&y>.25&&y<.75&&!String(po(c)).startsWith(dr.p+'.')){dr.t={add:po(c)};r.classList.add('dbl')}else{const aft=y>.5;dr.t={p:po(c),aft};r.classList.add(aft?'daf':'dbf')}}else if(tb){const sp=tb.closest('.tgl')?.querySelector('.ce[data-b],.ce3[data-p]');if(sp&&po(sp)!=dr.p&&!String(po(sp)).startsWith(dr.p+'.')){dr.t={add:po(sp)};tb.classList.add('dbl')}}
if(e.clientY<100)scrollBy(0,-12);else if(e.clientY>innerHeight-220)scrollBy(0,12)},true);
document.addEventListener('pointerup',()=>{if(!dr)return;const d=dr;dr=null;clr();const y0=d.r.getBoundingClientRect().top;d.r.classList.remove('dragging');d.r.style.transform='';
if(!d.mv){const now=Date.now();if(now-lt<350){lt=0;const m=d.r.querySelector('[data-a^="bm:"]');m&&m.click()}else lt=now;return}if(d.t)move(d.p,d.t,y0)},true);
document.addEventListener('pointercancel',()=>{if(dr){dr.r.classList.remove('dragging');dr.r.style.transform=''}dr=null;clr()},true);
/* выбор нескольких блоков */
const sel=new Set(),isSel=()=>document.body.classList.contains('sel');
function bar(){let b=document.getElementById('psb');if(!b){b=document.createElement('div');b.id='psb';document.body.appendChild(b)}b.style.display=isSel()?'flex':'none';if(!isSel())return;
b.innerHTML=`<b style="flex:1">Выбрано: ${sel.size}</b><button class="g sm" data-s="cp">⧉ Копия</button><button class="g sm" data-s="rm">🗑</button><button class="g sm" data-s="tg">📦 В спойлер</button><button class="g sm" data-s="up">↑</button><button class="g sm" data-s="dn">↓</button><button class="g sm" data-s="x">Готово</button>`}
function ap(){if(!isSel())return;document.querySelectorAll('.ce,.ce3').forEach(e=>{e.contentEditable='false';bEl(e)?.classList.toggle('dsel',sel.has(po(e)))})}
window.selMode=on=>{document.body.classList.toggle('sel',on);sel.clear();document.querySelectorAll('.dsel').forEach(x=>x.classList.remove('dsel'));if(on){ap();toast('Нажимай на блоки, чтобы выбрать')}else render();bar()};
document.addEventListener('click',e=>{if(!isSel())return;const c=e.target.closest?.('.ce,.ce3');if(c){e.preventDefault();e.stopPropagation();const p=po(c);sel.has(p)?sel.delete(p):sel.add(p);ap();bar();return}const b=e.target.closest?.('[data-s]');if(b){e.stopPropagation();act(b.dataset.s)}},true);
function act(a){if(a=='x')return selMode(false);const ps=[...sel];if(!ps.length)return toast('Ничего не выбрано');const n=NN(),[arr]=ga(n,ps[0]),ix=ps.map(p=>ga(n,p)).filter(r=>r[0]===arr).map(r=>r[1]).sort((x,y)=>x-y),m=arr.map((_,i)=>ix.includes(i));
if(a=='cp'){let o=0;ix.forEach(i=>{arr.splice(i+1+o,0,JSON.parse(JSON.stringify(arr[i+o])));o++})}
else if(a=='rm'){[...ix].reverse().forEach(i=>arr.splice(i,1));if(!arr.length)arr.push({t:'t',x:''})}
else if(a=='tg'){const bl=ix.map(i=>arr[i]);[...ix].reverse().forEach(i=>arr.splice(i,1));arr.splice(ix[0],0,{t:'tg',x:'',o:1,ch:bl})}
else if(a=='up'){for(let i=1;i<arr.length;i++)if(m[i]&&!m[i-1]){[arr[i-1],arr[i]]=[arr[i],arr[i-1]];[m[i-1],m[i]]=[true,false]}}
else if(a=='dn'){for(let i=arr.length-2;i>=0;i--)if(m[i]&&!m[i+1]){[arr[i+1],arr[i]]=[arr[i],arr[i+1]];[m[i+1],m[i]]=[true,false]}}
sel.clear();save();render();bar()}
window.selAct=act;window.selAdd=p=>sel.add(p);
function handles(){if(!ui.note||ui.tab!='notes')return;document.querySelectorAll('[data-bp]').forEach(r=>{if(r.querySelector('.dh'))return;const h=document.createElement('span');h.className='dh';h.dataset.p=r.dataset.bp;h.textContent='⠿';h.style.cssText='position:absolute;right:44px;top:6px;z-index:5';r.appendChild(h)});document.querySelectorAll('.ce,.ce3').forEach(e=>{if(e.nextElementSibling?.classList?.contains('dh'))return;const h=document.createElement('span');h.className='dh';h.dataset.p=po(e);h.textContent='⠿';e.after(h)})}
const _r=render;render=function(){const r=_r.apply(this,arguments);if(ui.tab!='notes'&&isSel()){document.body.classList.remove('sel');sel.clear()}handles();ap();bar();return r};
handles();bar();
})();
