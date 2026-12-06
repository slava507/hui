/* ===== Заметки: вкладки «Заметки · Доска · Досье · Полка», Досье людей, ссылки @Имя в заметках ===== */
(function(){
const BASE=[
 {id:'ctx',n:'📍 Контекст знакомства',t:'text'},{id:'loc',n:'🌍 Проживает',t:'multi'},{id:'str',n:'💪 Сильные стороны',t:'text'},
 {id:'use',n:'🎯 Чем полезен',t:'text'},{id:'weak',n:'⚠️ Слабости и триггеры',t:'text'},{id:'risk',n:'🚩 Риски',t:'text'},
 {id:'com',n:'💬 Как общаться',t:'multi'},{id:'know',n:'🕸 С кем знаком',t:'people'}];
const INF=[['u','Под влиянием','#8ec9ff'],['g','В хороших отношениях','#8de0a5'],['w','Слабоуправляемый','#ffd966'],['x','Неуправляемый','#ff6b6b']];
const D=()=>{const d=S.dos=S.dos||{};d.g=d.g||[];d.p=d.p||[];d.d=d.d||{};d.f=d.f||[];return d};
const FIELDS=()=>[...BASE,...D().f];
const byName=(a,b)=>a.n.localeCompare(b.n,'ru');
const person=id=>D().p.find(p=>p.id==id);
const infOf=p=>INF.find(x=>x[0]==p.inf);
window.dosInfLabel=p=>{const i=infOf(p);return i?i[1]:''};
const infChip=p=>{const i=infOf(p);return i?`<span class="dinf" style="border-color:${i[2]};background:${i[2]}33">${i[1]}</span>`:''};
const st=document.createElement('style');st.textContent=`
.dlk{color:var(--ac);border-bottom:1px dotted var(--ac);cursor:pointer;padding:0 1px}
.dinf{display:inline-flex;align-items:center;padding:2px 10px;border-radius:999px;font-size:12px;font-weight:700;color:var(--tx);border:1px solid var(--bd);white-space:nowrap}
#dsh{position:fixed;inset:0;z-index:55;background:#0c0f24f7;display:flex;flex-direction:column}
.dsb{display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px 8px}.dsb b{flex:1;font-size:18px}
.dsc{flex:1;overflow:auto;padding:0 14px 60px}.dsc label{display:block;margin-top:14px;font-size:14px;opacity:.85}.dsc input,.dsc textarea{width:100%;box-sizing:border-box}
#dmp{position:fixed;z-index:80;background:#14172bf8;border:1px solid #ffffff33;border-radius:14px;padding:6px;min-width:200px;max-width:80vw;box-shadow:0 8px 30px #0008}
#dmp button{display:block;width:100%;text-align:left;margin:2px 0;padding:8px 10px}
.dpl{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.dpl .chip.on{border-color:var(--ac)}.bm .chip,.bm .row>button{display:inline-flex;width:auto;margin:2px 4px}`;
document.head.appendChild(st);

function sheet(html,on){const m=document.createElement('div');m.className='bm';m.style.zIndex=70;m.innerHTML='<div>'+html+'</div>';document.body.appendChild(m);m.addEventListener('click',e=>{if(e.target===m)return m.remove();on&&on(e,m)});return m}
function askName(title,init,cb){const m=sheet(`<b>${title}</b><input id="dan" type="text" value="${esc(init||'')}" style="width:100%;margin:8px 0"><button data-ok="1">Готово</button>`,(e,m)=>{if(e.target.closest('[data-ok]')){const v=m.querySelector('#dan').value.trim();if(!v)return;m.remove();cb(v)}});setTimeout(()=>m.querySelector('#dan')?.focus(),50)}

/* ---------- список и страница ---------- */
const vals=p=>{const v=p.v||{};return Object.values(v).map(x=>Array.isArray(x)?x.map(y=>(person(y)||{}).n||y).join(' '):x).join(' ')};
function card(p){const d=D(),gs=p.g.map(id=>(d.g.find(x=>x.id==id)||{}).n).filter(Boolean).join(' · '),v=p.v||{},loc=(v.loc||[]).join(', '),com=(v.com||[]).join(', ');
 return`<div class="card" data-dn="o:${p.id}"><div class="row sp" style="align-items:center;gap:8px"><b style="font-size:17px">👤 ${esc(p.n)}</b>${infChip(p)}</div>${gs?`<div class="mu" style="margin-top:4px">${esc(gs)}</div>`:''}${loc?`<div style="margin-top:4px;font-size:14px">🌍 ${esc(loc)}</div>`:''}${com?`<div style="margin-top:2px;font-size:14px">💬 ${esc(com)}</div>`:''}</div>`}
function listV(){const d=D(),q=(ui.dq||'').toLowerCase(),g=ui.dg||'';
 const L=d.p.filter(p=>(!g||p.g.includes(g))&&(!q||p.n.toLowerCase().includes(q)||vals(p).toLowerCase().includes(q))).sort(byName);
 return`<div class="row sp" style="align-items:center;margin:10px 0"><b style="font-size:20px">Досье <span class="mu" style="font-size:14px">${d.p.length}</span></b><button data-dn="new">＋ Человек</button></div>
 <input id="dq" placeholder="Поиск по людям и записям" value="${esc(ui.dq||'')}" style="margin:0 0 8px">
 <div class="pnfl"><button class="chip${!g?' on':''}" data-dn="g:">Все</button>${d.g.map(x=>`<button class="chip${g==x.id?' on':''}" data-dn="g:${x.id}">${esc(x.n)}</button>`).join('')}<button class="chip" data-dn="ng">＋ Группа</button><button class="chip" data-dn="mg">⚙</button></div>
 ${L.map(card).join('')||'<div class="card mu">Пока никого. Нажми «＋ Человек».</div>'}`}
function pageV(p){const d=D(),v=p.v||{},gs=p.g.map(id=>d.g.find(x=>x.id==id)).filter(Boolean);
 const back=S.notes.filter(n=>(n.blocks||[]).some(b=>String(b.x||'').includes('data-dp="'+p.id+'"')));
 const secs=FIELDS().map(f=>{const x=v[f.id];if(f.t=='text')return x&&String(x).trim()?`<div class="card"><div class="mu">${f.n}</div><div style="white-space:pre-wrap;margin-top:4px">${esc(x)}</div></div>`:'';
  if(f.t=='multi')return x&&x.length?`<div class="card"><div class="mu">${f.n}</div><div class="dpl">${x.map(y=>`<span class="tg2">${esc(y)}</span>`).join('')}</div></div>`:'';
  const L=(x||[]).map(person).filter(Boolean);return L.length?`<div class="card"><div class="mu">${f.n}</div><div class="dpl">${L.map(q=>`<button class="chip" data-dn="o:${q.id}">👤 ${esc(q.n)}</button>`).join('')}</div></div>`:''}).join('');
 return`<div class="row sp" style="align-items:center;margin:10px 0"><button class="g sm" data-dn="back">‹</button><b style="font-size:20px;flex:1;margin-left:10px">👤 ${esc(p.n)}</b><button class="chip" data-dn="e:${p.id}">✏️</button></div>
 <div class="dpl" style="margin:0 0 10px">${infChip(p)}${gs.map(g=>`<span class="tg2">${esc(g.n)}</span>`).join('')}</div>
 ${secs||'<div class="card mu">Пока пусто — нажми ✏️ и заполни.</div>'}
 ${back.length?`<h2>Упоминается в заметках</h2>${back.map(n=>`<div class="card" data-dn="nt:${n.id}">📝 ${esc(n.title||'Без названия')}</div>`).join('')}`:''}
 <button class="g" style="margin-top:14px" data-dn="rm:${p.id}">🗑 Удалить из досье</button>`}

/* ---------- форма «стильный лист» ---------- */
function open(id){const p=id=='new'?null:person(id);ui.dpf={id,n:p?p.n:'',g:p?[...p.g]:(ui.dg?[ui.dg]:[]),inf:p?p.inf||'':'',v:p?JSON.parse(JSON.stringify(p.v||{})):{}};dsr()}
function read(){const f=ui.dpf;if(!f)return;const n=document.getElementById('d_n');if(n)f.n=n.value;document.querySelectorAll('#dsh [data-dv]').forEach(t=>{f.v[t.dataset.dv]=t.value})}
function dsr(){const f=ui.dpf;if(!f)return;let el=document.getElementById('dsh');const keep=el&&el.querySelector('.dsc')?el.querySelector('.dsc').scrollTop:0;
 if(!el){el=document.createElement('div');el.id='dsh';document.body.appendChild(el)}const d=D();
 const fld=fl=>{const x=f.v[fl.id];
  if(fl.t=='text')return`<label>${fl.n}</label><textarea class="pngr" data-grow data-dv="${fl.id}" placeholder="Можно писать подробно">${esc(x||'')}</textarea>`;
  if(fl.t=='multi'){const dc=d.d[fl.id]||[],sel=x||[];return`<label>${fl.n}</label><div class="dpl">${dc.map((val,i)=>`<button class="chip${sel.includes(val)?' on':''}" data-ds="mv:${fl.id}:${i}">${esc(val)}</button>`).join('')||'<span class="mu">Значений пока нет — добавь первое</span>'}</div><div class="row" style="margin-top:6px;gap:8px"><input id="dmn_${fl.id}" type="text" placeholder="＋ новое значение" style="margin:0"><button class="g sm" data-ds="ma:${fl.id}">＋</button></div>`}
  const L=(x||[]).map(person).filter(Boolean);return`<label>${fl.n}</label><div class="dpl">${L.map(q=>`<button class="chip on" data-ds="kx:${fl.id}:${q.id}">${esc(q.n)} ✕</button>`).join('')}<button class="chip" data-ds="kp:${fl.id}">＋ Выбрать из досье</button></div>`};
 el.innerHTML=`<div class="dsb"><button class="g sm" data-ds="cancel">✕</button><b>${f.id=='new'?'Новый человек':'Редактировать'}</b><button data-ds="save">Сохранить</button></div>
 <div class="dsc"><label style="margin-top:4px">Имя</label><input id="d_n" type="text" value="${esc(f.n)}" placeholder="Как зовут">
 <label>Группы</label><div class="dpl">${d.g.map(g=>`<button class="chip${f.g.includes(g.id)?' on':''}" data-ds="tg:${g.id}">${esc(g.n)}</button>`).join('')}<button class="chip" data-ds="ng">＋ Группа</button></div>
 <label>Влияние</label><div class="dpl">${INF.map(([k,n,c])=>`<button class="chip${f.inf==k?' on':''}" style="${f.inf==k?`border-color:${c};background:${c}33`:`border-color:${c}88`}" data-ds="inf:${k}">${n}</button>`).join('')}</div>
 ${FIELDS().map(fld).join('')}
 <button class="g" style="margin-top:18px" data-ds="nf">＋ Своё поле</button></div>`;
 const sc=el.querySelector('.dsc');if(keep)sc.scrollTop=keep;try{plGrow()}catch(e){}}
function close(){document.getElementById('dsh')?.remove();ui.dpf=null}
function kpick(fid){const f=ui.dpf;let q='';
 const body=()=>{const L=D().p.filter(p=>p.id!=f.id&&(!q||p.n.toLowerCase().includes(q.toLowerCase()))).sort(byName),sel=f.v[fid]||[];
  return`<b>С кем знаком</b><input id="kq" type="text" placeholder="Поиск или новое имя" value="${esc(q)}" style="width:100%;margin:8px 0">${L.map(p=>`<button class="g" data-kq="${p.id}">${sel.includes(p.id)?'✅':'⬜'} ${esc(p.n)}</button>`).join('')}${q.trim()&&!D().p.some(p=>p.n.toLowerCase()==q.trim().toLowerCase())?`<button data-kn="1">＋ Новый человек «${esc(q.trim())}»</button>`:''}<button class="g" data-kd="1" style="margin-top:8px">Готово</button>`};
 const m=sheet(body(),(e,m)=>{const t=e.target,c=s=>t.closest?.(s);let b;const draw=()=>{const sc=m.firstChild.scrollTop;m.firstChild.innerHTML=body();m.firstChild.scrollTop=sc;const i=m.querySelector('#kq');if(i&&document.activeElement!=i){}};
  if(b=c('[data-kq]')){const a=f.v[fid]=f.v[fid]||[],i=a.indexOf(b.dataset.kq);i>=0?a.splice(i,1):a.push(b.dataset.kq);draw()}
  else if(c('[data-kn]')){const p={id:uid(),n:q.trim(),g:[],inf:'',v:{},ts:Date.now()};D().p.push(p);(f.v[fid]=f.v[fid]||[]).push(p.id);q='';save();draw()}
  else if(c('[data-kd]')){m.remove();read();dsr()}});
 m.addEventListener('input',e=>{if(e.target.id=='kq'){q=e.target.value;const sc=m.firstChild.scrollTop;m.firstChild.innerHTML=body();const i=m.querySelector('#kq');i.focus();i.setSelectionRange(q.length,q.length);m.firstChild.scrollTop=sc}})}
function removeP(id){const d=D();d.p=d.p.filter(p=>p.id!=id);d.p.forEach(p=>{if(p.v&&p.v.know)p.v.know=p.v.know.filter(x=>x!=id)});save()}

document.addEventListener('click',e=>{const el=e.target.closest?.('[data-ds]');if(!el)return;e.stopPropagation();e.preventDefault();
 const f=ui.dpf;if(!f)return;const[a,p,q]=el.dataset.ds.split(':'),d=D();read();
 if(a=='cancel')return close();
 if(a=='save'){const n=f.n.trim();if(!n)return toast('⚠ Введи имя');
  const v={};Object.entries(f.v).forEach(([k,x])=>{if(Array.isArray(x)?x.length:String(x||'').trim())v[k]=Array.isArray(x)?x:String(x).trim()});
  const o={n,g:f.g,inf:f.inf,v,ts:Date.now()};let id=f.id;
  if(id=='new'){id=uid();d.p.push({id,...o});ui.dp=id}else Object.assign(person(id),o);
  save();close();S.nsv='d';return render()}
 if(a=='tg'){const i=f.g.indexOf(p);i>=0?f.g.splice(i,1):f.g.push(p);return dsr()}
 if(a=='inf'){f.inf=f.inf==p?'':p;return dsr()}
 if(a=='mv'){const fl=d.d[p]||[],val=fl[+q],arr=f.v[p]=f.v[p]||[],i=arr.indexOf(val);i>=0?arr.splice(i,1):arr.push(val);return dsr()}
 if(a=='ma'){const inp=document.getElementById('dmn_'+p),val=(inp&&inp.value||'').trim();if(!val)return;const dc=d.d[p]=d.d[p]||[];if(!dc.includes(val))dc.push(val);const arr=f.v[p]=f.v[p]||[];if(!arr.includes(val))arr.push(val);save();return dsr()}
 if(a=='kx'){f.v[p]=(f.v[p]||[]).filter(x=>x!=q);return dsr()}
 if(a=='kp')return kpick(p);
 if(a=='ng')return askName('Новая группа','',v=>{const g={id:uid(),n:v};d.g.push(g);f.g.push(g.id);save();dsr()});
 if(a=='nf')return nfield(()=>dsr());
},true);
function nfield(done){let t='text';const m=sheet(`<b>Новое поле</b><input id="dfn" type="text" placeholder="Название, например «Увлечения»" style="width:100%;margin:8px 0"><div class="dpl"><button class="chip on" data-t="text">Текст</button><button class="chip" data-t="multi">Список значений</button></div><button data-ok="1" style="margin-top:10px">Добавить</button>`,(e,m)=>{const b=e.target.closest('[data-t]');if(b){t=b.dataset.t;m.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('on',x==b));return}
  if(e.target.closest('[data-ok]')){const n=m.querySelector('#dfn').value.trim();if(!n)return;D().f.push({id:'x'+uid(),n,t});save();m.remove();done&&done()}})}

/* ---------- обработчики списка / страницы ---------- */
document.addEventListener('click',e=>{const ns=e.target.closest?.('[data-ns]');if(ns){ui.dp=null;return}
 const el=e.target.closest?.('[data-dn]');if(!el)return;e.stopPropagation();e.preventDefault();
 const[a,p]=el.dataset.dn.split(':'),d=D();
 if(a=='new')return open('new');
 if(a=='g'){ui.dg=p;return render()}
 if(a=='ng')return askName('Новая группа','',v=>{d.g.push({id:uid(),n:v});save();render()});
 if(a=='mg')return manage();
 if(a=='o'){ui.dp=p;render();return scrollTo(0,0)}
 if(a=='back'){ui.dp=null;return render()}
 if(a=='e')return open(p);
 if(a=='nt')return window.pjGo&&pjGo('n:'+p);
 if(a=='rm'){const x=person(p);if(!x)return;if(confirm('Удалить «'+x.n+'» из досье?')){removeP(p);ui.dp=null;render()}}
},true);
document.addEventListener('input',e=>{if(e.target.id=='dq'){ui.dq=e.target.value;const p=e.target.selectionStart;render();const i=document.getElementById('dq');i&&(i.focus(),i.setSelectionRange(p,p))}});

/* ---------- управление группами, полями и справочниками ---------- */
function manage(){const d=D();
 const body=()=>`<b>Настройки досье</b><div class="mu" style="margin:10px 0 4px">Группы</div>${d.g.map(g=>`<div class="row sp" style="align-items:center;gap:8px"><span style="flex:1">${esc(g.n)}</span><button class="chip" data-mg="gr:${g.id}">✏️</button><button class="chip" data-mg="gd:${g.id}">🗑</button></div>`).join('')||'<div class="mu">Групп пока нет</div>'}
 <div class="mu" style="margin:14px 0 4px">Свои поля</div>${d.f.map(f=>`<div class="row sp" style="align-items:center;gap:8px"><span style="flex:1">${esc(f.n)} <span class="mu">· ${f.t=='multi'?'список':'текст'}</span></span><button class="chip" data-mg="fd:${f.id}">🗑</button></div>`).join('')||'<div class="mu">Своих полей пока нет</div>'}
 <button class="g" data-mg="fn:">＋ Своё поле</button>
 ${FIELDS().filter(f=>f.t=='multi').map(f=>`<div class="mu" style="margin:14px 0 4px">Значения: ${f.n}</div><div class="dpl">${(d.d[f.id]||[]).map((v,i)=>`<button class="chip" data-mg="vd:${f.id}:${i}">${esc(v)} ✕</button>`).join('')||'<span class="mu">пусто</span>'}</div>`).join('')}`;
 const m=sheet(body(),(e,m)=>{const el=e.target.closest('[data-mg]');if(!el)return;const[a,p,q]=el.dataset.mg.split(':'),draw=()=>{const sc=m.firstChild.scrollTop;m.firstChild.innerHTML=body();m.firstChild.scrollTop=sc;render()};
  if(a=='gd'){if(!confirm('Удалить группу? Люди останутся.'))return;d.g=d.g.filter(g=>g.id!=p);d.p.forEach(x=>x.g=x.g.filter(i=>i!=p));if(ui.dg==p)ui.dg='';save();draw()}
  else if(a=='gr'){const g=d.g.find(x=>x.id==p);askName('Название группы',g.n,v=>{g.n=v;save();draw()})}
  else if(a=='fd'){if(!confirm('Удалить поле вместе с записями?'))return;d.f=d.f.filter(f=>f.id!=p);d.p.forEach(x=>{if(x.v)delete x.v[p]});save();draw()}
  else if(a=='fn')nfield(draw);
  else if(a=='vd'){const arr=d.d[p]||[],val=arr[+q];if(val===undefined)return;arr.splice(+q,1);d.p.forEach(x=>{if(x.v&&x.v[p])x.v[p]=x.v[p].filter(y=>y!=val)});save();draw()}})}

/* ---------- вкладки раздела «Заметки» ---------- */
function fixNotes(){if(ui.tab!='notes'||ui.note)return;const app=document.querySelector('#app');if(!app)return;
 const sg=[...app.querySelectorAll('.seg')].find(x=>x.querySelector('[data-ns]'));if(!sg)return;const v=S.nsv||'n';
 sg.innerHTML=[['n','📝 Заметки'],['b','🗂 Доска'],['d','👤 Досье'],['s','📚 Полка']].map(([k,n])=>`<button class="${v==k?'on':''}" data-ns="${k}">${n}</button>`).join('');
 const cut=()=>{let n=sg.nextSibling;while(n){const nx=n.nextSibling;n.remove();n=nx}};
 if(v=='b'&&window.bdListV){cut();sg.insertAdjacentHTML('afterend',bdListV().replace('<div class="row sp"><h1>Доски</h1><button data-bn="1">＋ Новая</button></div>','<div class="row sp" style="align-items:center;margin:10px 0"><b style="font-size:20px">Доски</b><button data-bn="1">＋ Новая</button></div>'))}
 else if(v=='d'){cut();const p=ui.dp&&person(ui.dp);sg.insertAdjacentHTML('afterend',p?pageV(p):listV())}}

/* ---------- @Имя в заметках ---------- */
let pop=null,pm=null;
const mclose=()=>{pop&&pop.remove();pop=null;pm=null};
function mcheck(el){const s=getSelection();if(!s.rangeCount||!s.isCollapsed)return mclose();const r=s.getRangeAt(0),n=r.startContainer;if(n.nodeType!=3)return mclose();
 const txt=n.nodeValue.slice(0,r.startOffset),m=/(^|[\s\u00a0])@([^\s@]{0,24})$/.exec(txt);if(!m)return mclose();
 pm={node:n,end:r.startOffset,at:txt.length-m[2].length-1,q:m[2],el,rect:r.getBoundingClientRect()};mshow()}
function mshow(){const q=pm.q.toLowerCase(),L=D().p.filter(p=>!q||p.n.toLowerCase().includes(q)).sort((a,b)=>(b.n.toLowerCase().startsWith(q)?1:0)-(a.n.toLowerCase().startsWith(q)?1:0)||byName(a,b)).slice(0,6);
 const nw=pm.q.trim()&&!D().p.some(p=>p.n.toLowerCase()==q)?`<button data-mp="new">＋ Новый «${esc(pm.q.trim())}»</button>`:'';
 if(!L.length&&!nw){pop&&pop.remove();pop=null;return}
 if(!pop){pop=document.createElement('div');pop.id='dmp';document.body.appendChild(pop)}
 pop.innerHTML=L.map(p=>`<button data-mp="${p.id}">👤 ${esc(p.n)}</button>`).join('')+nw;
 const r=pm.rect,h=pop.offsetHeight||160;pop.style.left=Math.max(8,Math.min(innerWidth-pop.offsetWidth-8,r.left||12))+'px';
 const below=(r.bottom||100)+6;pop.style.top=(below+h>innerHeight-80?Math.max(8,(r.top||100)-h-6):below)+'px'}
function mapply(id){if(!pm)return;let p;if(id=='new'){p={id:uid(),n:pm.q.trim(),g:[],inf:'',v:{},ts:Date.now()};D().p.push(p);save()}else p=person(id);if(!p)return mclose();
 const node=pm.node,txt=node.nodeValue,par=node.parentNode,sp=document.createElement('span');sp.className='dlk';sp.setAttribute('data-dp',p.id);sp.setAttribute('contenteditable','false');sp.textContent=p.n;
 const bn=document.createTextNode(txt.slice(0,pm.at)),an=document.createTextNode('\u00a0'+txt.slice(pm.end));par.insertBefore(bn,node);par.insertBefore(sp,node);par.insertBefore(an,node);par.removeChild(node);
 const r=document.createRange();r.setStart(an,1);r.collapse(true);const s=getSelection();s.removeAllRanges();s.addRange(r);
 const el=pm.el;mclose();el.dispatchEvent(new Event('input',{bubbles:true}))}
document.addEventListener('input',e=>{const el=e.target;if(el.classList&&el.classList.contains('ce'))mcheck(el);else if(!(el.id=='dq'))mclose()});
document.addEventListener('pointerdown',e=>{if(e.target.closest?.('#dmp')){e.preventDefault();return}mclose()},true);
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-mp]');if(b){e.stopPropagation();e.preventDefault();return mapply(b.dataset.mp)}
 const a=e.target.closest?.('.dlk[data-dp]');if(!a)return;e.preventDefault();e.stopPropagation();const id=a.dataset.dp;
 if(!person(id))return toast('Этого человека уже нет в досье');ui.tab='notes';S.nsv='d';ui.dp=id;ui.note=null;ui.form=false;render();scrollTo(0,0)},true);

const _r=render;render=function(){const r=_r.apply(this,arguments);try{fixNotes()}catch(e){console.warn('dos',e)}
 try{document.querySelectorAll('.dlk[data-dp]').forEach(a=>{const p=person(a.dataset.dp);if(p&&a.textContent!=p.n)a.textContent=p.n})}catch(e){}return r};
})();
