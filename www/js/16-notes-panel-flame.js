(function(){
const LS=document.createElement('style');LS.textContent=`nav button{font-size:10px;padding:4px 0;min-width:0;white-space:nowrap;overflow:visible}nav button b{font-size:19px}
#psg{position:fixed;top:calc(env(safe-area-inset-top,0px) + 8px);right:12px;z-index:30;width:38px;height:38px;border-radius:50%;font-size:18px;padding:0;display:none;box-shadow:0 4px 14px #0008}
#psh{position:fixed;left:10px;right:10px;bottom:90px;z-index:31;max-height:70vh;overflow:auto;background:#14172bf2;border:1px solid #ffffff22;border-radius:22px;padding:14px;display:none;backdrop-filter:blur(18px)}
#psh .r{display:flex;gap:8px;align-items:center;margin:8px 0;flex-wrap:wrap}#psh input[type=text]{flex:1;min-width:0}
.hmg{display:grid;grid-template-rows:repeat(7,1fr);grid-auto-flow:column;gap:3px;margin:8px 0}.hmg i{aspect-ratio:1;border-radius:4px;background:#ffffff12;display:block;min-width:0}
.fcol{display:flex;gap:6px;flex-wrap:wrap}.fcol span{font-size:24px;width:40px;height:40px;display:flex;align-items:center;justify-content:center;border-radius:12px;background:#ffffff12}.fcol span.lk{filter:grayscale(1) brightness(.5)}
body.rd .dock,body.rd .dh,body.rd [data-a^="bm:"],body.rd .nadd{display:none!important}body.rd .nadd,body.rd .nx,body.rd [data-a^="bm:"]{display:none!important}`;
document.head.appendChild(LS);
/* ---- огонёк: дни → недели → месяцы ---- */
const FL=[['✨',0,'#ffd36b','Искра'],['🕯️',0,'#ffb347','Свеча'],['🪔',0,'#ff9f43','Лампада'],['🔥',0,'#ff6b35','Огонёк'],['🧨',0,'#ff4d4d','Петарда'],['💥',0,'#ffb703','Вспышка'],['⚡',0,'#ffe14d','Молния'],['☄️',0,'#7fd0ff','Комета'],['🌟',0,'#ffd36b','Звезда'],['🌠',0,'#b28dff','Метеор'],['💫',0,'#8fb8ff','Сияние'],['☀️',0,'#ffc107','Солнце'],['🌋',0,'#ff5a36','Вулкан'],['🐉',0,'#4ade80','Дракон'],['👑',0,'#ffd23f','Корона'],['💎',0,'#6fe3ff','Алмаз'],['🌌',0,'#8f7bff','Галактика']];
const fIdx=n=>n<=0?0:n<=7?n-1:n<30?7+Math.min(Math.floor((n-1)/7)-1,3):11+Math.min(Math.floor(n/30)-1,5);
window.flameOf=n=>{const f=FL[fIdx(n)];return`<span style="filter:hue-rotate(${f[1]}deg) drop-shadow(0 0 ${6+Math.min(n,30)/3}px ${f[2]})">${f[0]}</span>`};
const fs=document.body.innerHTML;
function heat(){if(!S.trk)return'';const n=streak(),best=Math.max(S.trk.best||0,n);S.trk.best=best;const t=new Date(),td=ymd(t);let st=new Date(t);st.setDate(st.getDate()-((t.getDay()+6)%7)-77);let cells='';
for(let i=0;i<84;i++){const d=new Date(st);d.setDate(st.getDate()+i);const k=ymd(d);if(k>td){cells+='<i style="opacity:.25"></i>';continue}const R=req(k),dn=R.filter(x=>isDone(k,x.id)).length,p=R.length?dn/R.length:0;cells+=`<i title="${k}" style="${p?`background:rgba(255,138,61,${.25+.75*p})`:''}${S.trk.fl[k]?';box-shadow:0 0 6px #ff8a3d':''}"></i>`}
const rows=S.trk.tasks.filter(x=>!x.opt).map(x=>{let c=0,d=new Date();if(!isDone(ymd(d),x.id))d.setDate(d.getDate()-1);for(let j=0;j<400;j++){const k=ymd(d);if(!x.days.includes(wdn(k))){d.setDate(d.getDate()-1);continue}if(!isDone(k,x.id))break;c++;d.setDate(d.getDate()-1)}return[x.x,c]}).filter(r=>r[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,6).map(r=>`<div class="row sp" style="margin:4px 0"><span>${esc(r[0])}</span><b>🔥 ${r[1]} дн.</b></div>`).join('');
const bi=fIdx(best),f=FL[fIdx(n)];
return`<div class="card"><div class="row sp"><b>Твой огонёк: ${f[3]}</b><span class="mu">серия ${n} дн.</span></div><div style="font-size:54px;text-align:center" class="flame">${flameOf(n)}</div><div class="mu" style="margin:6px 0">Коллекция (рекорд ${best} дн.)</div><div class="fcol">${FL.map((x,i)=>`<span class="${i>bi?'lk':''}" title="${x[3]}">${i>bi?'🔒':flameOf(i<7?i+1:i<11?(i-6)*7+1:(i-10)*30)}</span>`).join('')}</div></div><div class="card"><b>Карта дней</b><div class="hmg">${cells}</div>${rows?`<div class="mu" style="margin-top:8px">Серии по задачам</div>${rows}`:''}</div>`}
const _t=trkV;trkV=function(){return _t.apply(this,arguments)+heat()};
/* ---- корзина ---- */
let snap={};const take=()=>{snap={};S.notes.forEach(x=>snap['n'+x.id]=x);S.hw.forEach(x=>snap['h'+x.id]=x);(S.boards||[]).forEach(x=>snap['b'+x.id]=x)};take();
let _un=0,hist=[JSON.stringify(S.notes)],hi=0,ht;
const _s=save;save=function(){if(!_un){const cur={};S.notes.forEach(x=>cur['n'+x.id]=1);S.hw.forEach(x=>cur['h'+x.id]=1);(S.boards||[]).forEach(x=>cur['b'+x.id]=1);S.trash=(S.trash||[]).filter(x=>Date.now()-x.ts<2592e6);
for(const k in snap)if(!cur[k])S.trash.push({k:k[0],it:snap[k],ts:Date.now()});clearTimeout(ht);ht=setTimeout(()=>{const j=JSON.stringify(S.notes);if(j!==hist[hi]&&j.length<2e6){hist=hist.slice(0,hi+1);hist.push(j);if(hist.length>40)hist.shift();hi=hist.length-1}},500)}take();return _s.apply(this,arguments)};
function undo(d){clearTimeout(ht);const j=JSON.stringify(S.notes);if(j!==hist[hi]&&d<0){hist=hist.slice(0,hi+1);hist.push(j);hi=hist.length-1}const n=hi+d;if(n<0||n>=hist.length)return toast('Дальше нельзя');hi=n;_un=1;S.notes=JSON.parse(hist[hi]);save();_un=0;render()}
/* ---- панель ---- */
const B=document.createElement('button');B.id='psg';B.textContent='⚙️';document.body.appendChild(B);
const P=document.createElement('div');P.id='psh';document.body.appendChild(P);
let lp=null;document.addEventListener('focusin',e=>{const c=e.target.closest?.('.ce,.ce3');if(c)lp=c.dataset.p??c.dataset.b;window.__lp=lp});
function desc(id){const r=new Set(),q=[String(id)];while(q.length){const c=q.pop();S.notes.forEach(n=>{if(n.p&&String(n.p)==c&&!r.has(String(n.id))){r.add(String(n.id));q.push(String(n.id))}})}return r}
function trH(){const tr=S.trash||[];return tr.length?tr.slice().reverse().map((x,i)=>`<div class="r"><span style="flex:1">${x.k=='n'?'📝':x.k=='b'?'🗂️':'📚'} ${esc(x.it.title||x.it.n||'Без названия')}</span><button class="g sm" data-ri="${tr.length-1-i}">Вернуть</button></div>`).join('')+'<button class="g" id="pe">Очистить корзину</button>':'<div class="mu">Пусто</div>'}
function panel(){const pg=ui.note&&ui.tab=='notes';
if(!pg)P.innerHTML=`<div class="row sp"><b>Заметки</b><button class="g sm" id="pc">✕</button></div>
<label class="r"><input type="checkbox" id="pfl" ${S.hFil?'':'checked'}>Показывать фильтры (Главные, Подстраницы…)</label>
<label class="r"><input type="checkbox" id="pim" ${S.hImp?'':'checked'}>Показывать импорт и экспорт Notion</label>
<b>🗑 Корзина (30 дней)</b>${trH()}`;
else P.innerHTML=`<div class="row sp"><b>Эта страница</b><button class="g sm" id="pc">✕</button></div>
<div class="r"><button class="g" id="pu">↶ Отмена</button><button class="g" id="pr">↷ Повтор</button><button class="g" id="prd">${document.body.classList.contains('rd')?'✏️ Редактировать':'📖 Чтение'}</button></div>
<div class="r"><input type="text" id="pq" placeholder="Поиск в заметке"><button class="g" id="pf">Найти</button></div>
<label class="r"><input type="checkbox" id="pen" ${S.enterNew===false?'':'checked'}>Enter создаёт новый блок <span class="mu">(выкл — Enter переносит строку, Shift+Enter создаёт блок)</span></label>
<div class="r"><b style="width:100%">Блок под курсором</b><button class="g" id="bdup">⧉ Копия</button><button class="g" id="bup">↑</button><button class="g" id="bdn">↓</button><button class="g" id="psel">☑️ Выбор</button><button class="g" id="pbd">📌 На доску</button></div>
<div class="r"><button class="g" id="pzen">✍️ Сочинение</button><button class="g" id="pver">🕘 Версии</button><button class="g" id="pbk">📤 Книга</button><button class="g" id="psp">✨ В копилку</button><button class="g" id="ptpl">📋 Шаблоны</button></div>
<div class="r"><button class="g" id="pmain">Сделать главной</button><select id="ppar"><option value="">Сделать подстраницей…</option>${S.notes.filter(n=>n.id!=ui.note&&!desc(ui.note).has(String(n.id))).map(n=>`<option value="${n.id}">${esc(n.title||'Без названия')}</option>`).join('')}</select></div>`;
const q=s=>P.querySelector(s),cur=()=>S.notes.find(n=>n.id==ui.note),X=()=>{P.style.display='none'};
q('#pc').onclick=X;
if(!pg){q('#pfl').onchange=e=>{S.hFil=!e.target.checked;save();upd()};q('#pim').onchange=e=>{S.hImp=!e.target.checked;save();upd()};
P.querySelectorAll('[data-ri]').forEach(b=>b.onclick=()=>{const x=S.trash.splice(+b.dataset.ri,1)[0];(x.k=='n'?S.notes:x.k=='b'?(S.boards=S.boards||[]):S.hw).push(x.it);save();render();panel();toast('Возвращено')});
const pe=q('#pe');if(pe)pe.onclick=()=>{S.trash=[];save();panel()};return}
q('#pzen').onclick=()=>{X();window.zenMode()};q('#pver').onclick=()=>{X();window.verPanel()};q('#pbk').onclick=()=>{X();window.bookExport()};q('#psp').onmousedown=e=>e.preventDefault();q('#psp').onclick=()=>{X();window.sparkSave()};
q('#ptpl').onclick=()=>{X();window.tplOpen&&window.tplOpen()};q('#pu').onclick=()=>undo(-1);q('#pr').onclick=()=>undo(1);
q('#prd').onclick=()=>{document.body.classList.toggle('rd');apply();X()};
q('#pf').onclick=()=>{const t=q('#pq').value;if(t&&!window.find(t,false,false,true))toast('Не найдено')};
q('#pen').onchange=e=>{S.enterNew=e.target.checked;save()};
q('#psel').onclick=()=>{X();window.selMode(true)};q('#pbd').onclick=()=>{X();window.boardFromBlock(lp)};
const bo=f=>{if(!lp)return toast('Сначала нажми в нужный блок');const[arr,i]=ga(NN(),lp);if(!arr[i])return;f(arr,i);save();render();X()};
q('#bdup').onclick=()=>bo((a,i)=>a.splice(i+1,0,JSON.parse(JSON.stringify(a[i]))));
q('#bup').onclick=()=>bo((a,i)=>{if(i>0)[a[i-1],a[i]]=[a[i],a[i-1]]});
q('#bdn').onclick=()=>bo((a,i)=>{if(i<a.length-1)[a[i+1],a[i]]=[a[i],a[i+1]]});
q('#pmain').onclick=()=>{const n=cur();if(n){n.p='';save();render();X();toast('Теперь это главная страница')}};
q('#ppar').onchange=()=>{const n=cur(),t=S.notes.find(x=>x.id==q('#ppar').value);if(n&&t){n.p=t.id;save();render();X();toast('Теперь это подстраница «'+(t.title||'Без названия')+'»')}}}
B.onclick=()=>{if(P.style.display=='block')P.style.display='none';else{panel();P.style.display='block'}};
function apply(){const rd=document.body.classList.contains('rd');document.querySelectorAll('.ce,.ce3').forEach(e=>e.contentEditable=rd?'false':'true')}
function upd(){const on=ui.tab=='notes';B.style.display=on&&ui.note?'block':'none';if(!on||!ui.note){document.body.classList.remove('rd')}if(!on)P.style.display='none';apply();
document.querySelectorAll('#ppath').forEach(x=>x.remove());const app=document.querySelector('#app');
if(on&&!ui.note&&app){const h=app.querySelector('h1');if(h&&!document.getElementById('gl')){const w=document.createElement('span');w.style.cssText='display:flex;align-items:center;gap:10px';h.parentNode.insertBefore(w,h);w.appendChild(h);const g=document.createElement('button');g.id='gl';g.className='g sm';g.textContent='⚙️';g.onclick=()=>{if(P.style.display=='block')P.style.display='none';else{panel();P.style.display='block'}};w.appendChild(g)}
const c=app.querySelector('[data-a^="ncat:"]');if(c)c.parentNode.style.display=S.hFil?'none':'';const z=document.getElementById('nzip');if(z){const k=z.closest('.card');if(k)k.style.display=S.hImp?'none':''}}
if(on&&ui.note&&app){const ch=[];let n=S.notes.find(x=>x.id==ui.note),g=0;while(n&&n.p&&g++<20){n=S.notes.find(x=>x.id==n.p);if(n)ch.unshift(n)}if(ch.length){const d=document.createElement('div');d.id='ppath';d.className='mu';d.style.cssText='margin:4px 0 8px;font-size:13px';d.innerHTML='Заметки › '+ch.map(x=>`<a data-a="open:${x.id}" style="color:var(--ac)">${esc(x.title||'Без названия')}</a>`).join(' › ')+' › '+esc((S.notes.find(x=>x.id==ui.note)||{}).title||'Без названия');app.prepend(d)}}}
const _r=render;render=function(){const r=_r.apply(this,arguments);upd();return r};upd();
/* ---- Enter: новый блок или перенос строки ---- */
window.addEventListener('keydown',e=>{const c=e.target;if(window.__pass||S.enterNew!==false||e.key!='Enter'||!(c.classList?.contains('ce')||c.classList?.contains('ce3')))return;
if(e.shiftKey){e.stopPropagation();e.preventDefault();window.__pass=1;c.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));window.__pass=0;return}
e.stopPropagation();e.preventDefault();document.execCommand('insertLineBreak');c.dispatchEvent(new Event('input',{bubbles:true}))},true);

const _hv=hwView;hwView=function(){const h=_hv.apply(this,arguments);if(typeof h!='string')return h;const od=S.hw.filter(x=>x.st!='done'&&x.due&&new Date(x.due)<new Date());
return(od.length?`<div class="card" style="border-color:#ff5e7e"><b>⏰ Просрочено: ${od.length}</b>${od.slice(0,8).map(x=>`<div class="row sp" style="margin:6px 0"><span style="flex:1">${esc(x.title)} <i class="mu">${esc(x.sub||'')}</i></span><button class="g sm" data-late="${x.id}">На завтра</button></div>`).join('')}</div>`:'')+h};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-late]');if(!b)return;const x=S.hw.find(z=>z.id==b.dataset.late);if(!x)return;const d=new Date(Date.now()+864e5);x.due=ymd(d)+(x.due||'T20:00').slice(10);save();render();toast('Перенесено на завтра')},true);
})();
