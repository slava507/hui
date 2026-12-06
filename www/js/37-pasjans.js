/* ===== Пасьянс инфы: доска на 4 зоны для недели / месяца / года + карточки-ссылки на что угодно ===== */
(function(){
const st=document.createElement('style');st.textContent=`#pjq{position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:70;background:#14172bf5;border:1px solid var(--ac);border-radius:16px;padding:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}#pjq span{flex:1 1 100%;font-size:14px;color:#fff}.pjs input[type=date],.pjs input[type=text]{width:100%;margin:6px 0}`;
document.head.appendChild(st);
const WDN=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'],MEO=['😞','😕','😐','🙂','😄'];
const strip=h=>String(h||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const fdl=d=>new Date(d+'T12:00').toLocaleDateString('ru',{day:'numeric',month:'short',weekday:'short'});
const clickHidden=a=>{const b=document.createElement('button');b.dataset.a=a;b.style.display='none';document.body.appendChild(b);b.click();b.remove()};
function sheet(html,on){const m=document.createElement('div');m.className='bm pjs';m.style.zIndex=60;m.innerHTML='<div>'+html+'</div>';document.body.appendChild(m);m.addEventListener('click',e=>{if(e.target===m)return m.remove();on&&on(e,m)});return m}
const hasP=()=>(S.dos&&S.dos.p)||[];

/* что за объект стоит за ссылкой: иконка, заголовок, строки, цвет */
function info(ref){if(!ref)return null;const i=ref.indexOf(':'),k=ref.slice(0,i),id=ref.slice(i+1);
 if(k=='n'){const n=S.notes.find(x=>x.id==id);return n?{ic:'📝',t:n.title||'Без названия',m:[strip((n.blocks||[]).map(b=>b.x||'').join(' ')).slice(0,140)].filter(Boolean),c:'#ffd966',note:1}:null}
 if(k=='h'){const h=(S.hw||[]).find(x=>x.id==id);return h?{ic:'📚',t:h.title,m:[h.sub,h.st=='done'?'готово':''].filter(Boolean),c:'#8ec9ff'}:null}
 if(k=='s')return(S.subj||[]).includes(id)?{ic:'🎓',t:id,m:[],c:'#8de0a5'}:null;
 if(k=='b'){const b=(S.boards||[]).find(x=>x.id==id);return b?{ic:'🗂',t:b.n||'Доска',m:[b.sub].filter(Boolean),c:'#8ec9ff'}:null}
 if(k=='d')return{ic:'📅',t:fdl(id),m:[dayEv(id).length+' пар(ы) в расписании'],c:'#c8a6ff'};
 if(k=='p'){const e=allEv().find(x=>x.id==id);return e?{ic:'🕘',t:e.sub||'Пара',m:[fdl(e.s.slice(0,10))+' · '+e.s.slice(11,16)+'–'+(e.e||'').slice(11,16),e.loc,e.type].filter(Boolean),c:'#c8a6ff'}:null}
 if(k=='k'){const t=((S.trk&&S.trk.tasks)||[]).find(x=>x.id==id);return t?{ic:'🔥',t:t.x||t.t||'Привычка',m:[(t.days||[]).length==7?'каждый день':(t.days||[]).map(d=>WDN[d-1]).join(' ')],c:'#ffb27a'}:null}
 if(k=='m'){const a=S.mood[id]||[];const v=a.length?a.reduce((s,e)=>s+e.m,0)/a.length:0;return{ic:'🌤',t:'Настроение · '+fdl(id),m:[v?MEO[Math.round(v)-1]+' '+v.toFixed(1):'не отмечено'],c:'#ffd966'}}
 if(k=='l'){const t=S.plan.find(x=>x.id==id);return t?{ic:'🏆',t:t.n,m:[t.due?'📅 '+t.due.slice(5).split('-').reverse().join('.'):'',t.per?'🎯 '+({w:'неделя',m:'месяц',y:'год'})[t.per.k]:'',t.done?'выполнено':''].filter(Boolean),c:'#ff9ecb'}:null}
 if(k=='f'){const p=hasP().find(x=>x.id==id);return p?{ic:'👤',t:p.n,m:[window.dosInfLabel?dosInfLabel(p):''].filter(Boolean),c:'#8de0a5'}:null}
 return null}
const snap=o=>{const i=info(o.ref);if(!i)return o.s;let s=i.ic+' '+i.t;if(o.q)s+='\n«'+o.q+'»';else if(i.m.length)s+='\n'+i.m.join(' · ');return s.slice(0,420)};
const fit=o=>{const cpl=Math.max(8,Math.floor((o.w||230)/9)),L=String(o.s||'').split('\n').reduce((s,l)=>s+Math.max(1,Math.ceil(l.length/cpl)),0);o.h=Math.min(460,Math.max(90,L*20+26))};
const setRef=(o,ref)=>{o.ref=ref;delete o.q;const i=info(ref);if(i)o.c=i.c;o.w=Math.max(o.w||0,230);o.s=snap(o);fit(o)};

/* куда ведёт ссылка */
function go(ref){const i=ref.indexOf(':'),k=ref.slice(0,i),id=ref.slice(i+1);ui.form=false;ui.note=null;
 const sched=d=>{ui.tab='sched';ui.sel=d;ui.cy=+d.slice(0,4);ui.cm=+d.slice(5,7)-1;render();scrollTo(0,0)};
 if(k=='n'){ui.tab='notes';ui.note=(S.notes.find(n=>n.id==id)||{}).id;render()}
 else if(k=='h')clickHidden('hwo:'+id);
 else if(k=='s'){ui.tab='subj';ui.sj=id;render()}
 else if(k=='b')clickHidden('bdo:'+id);
 else if(k=='d')sched(id);
 else if(k=='p'){const e=allEv().find(x=>x.id==id);if(e)sched(e.s.slice(0,10))}
 else if(k=='k'){ui.tab='trk';ui.td=ymd(new Date());render()}
 else if(k=='m'){ui.tab='mood';ui.mv='day';ui.md=id;render()}
 else if(k=='l'){const t=S.plan.find(x=>x.id==id);ui.tab='plan';ui.plfl=t&&t.done?'done':'act';ui.plx=ui.plx||{};ui.plx[id]=true;render()}
 else if(k=='f'){ui.tab='notes';S.nsv='d';ui.dp=id;render()}}
window.pjGo=go;

/* выбор объекта для карточки */
const CATS=[['n','📝 Заметка'],['b','🗂 Доска'],['s','🎓 Предмет'],['h','📚 ДЗ'],['d','📅 День расписания'],['p','🕘 Пара'],['k','🔥 Привычка'],['m','🌤 День настроения'],['l','🏆 Задача'],['f','👤 Человек из досье']];
function items(k){
 if(k=='n')return S.notes.map(n=>['n:'+n.id,'📝 '+(n.title||'Без названия')]);
 if(k=='b')return(S.boards||[]).filter(b=>!b.pj).map(b=>['b:'+b.id,'🗂 '+(b.n||'Доска')]);
 if(k=='s')return(S.subj||[]).map(n=>['s:'+n,'🎓 '+n]);
 if(k=='h')return(S.hw||[]).map(h=>['h:'+h.id,'📚 '+(h.sub?h.sub+' · ':'')+h.title]);
 if(k=='k')return((S.trk&&S.trk.tasks)||[]).map(t=>['k:'+t.id,'🔥 '+(t.x||t.t)]);
 if(k=='l')return S.plan.slice().sort((a,b)=>(a.done?1:0)-(b.done?1:0)).map(t=>['l:'+t.id,'🏆 '+t.n+(t.per?' · '+({w:'неделя',m:'месяц',y:'год'})[t.per.k]:'')+(t.done?' ✓':'')]);
 if(k=='f')return hasP().map(p=>['f:'+p.id,'👤 '+p.n]);
 return[]}
function pjPick(o,done){const S0={k:'',q:'',d:ymd(new Date())};
 const lst=()=>{const q=S0.q.toLowerCase(),L=items(S0.k).filter(x=>!q||x[1].toLowerCase().includes(q));return L.map(x=>`<button class="g" data-pi="${esc(x[0])}">${esc(x[1])}</button>`).join('')||'<div class="mu" style="padding:10px">Пока ничего нет</div>'};
 const back='<button class="g sm" data-pb="1" style="width:auto;display:inline-block">‹ Назад</button>';
 const body=()=>{if(!S0.k)return`<b>Связать карточку с…</b>${o.ref?'<button class="g" data-px="1">✕ Убрать связь</button>':''}${CATS.map(([k,n])=>`<button class="g" data-pc="${k}">${n}</button>`).join('')}`;
  const nm=(CATS.find(c=>c[0]==S0.k)||[])[1]||'';
  if(S0.k=='d'||S0.k=='m')return`${back} <b>${nm}</b><input id="pjd" type="date" value="${S0.d}"><button data-pdd="1">Выбрать</button>`;
  if(S0.k=='p')return`${back} <b>${nm}</b><input id="pjd" type="date" value="${S0.d}"><div id="pjl">${dayEv(S0.d).map(e=>`<button class="g" data-pi="p:${esc(e.id)}">${esc(e.s.slice(11,16))} · ${esc(e.sub||'Пара')}</button>`).join('')||'<div class="mu" style="padding:10px">В этот день пар нет</div>'}</div>`;
  return`${back} <b>${nm}</b><input id="pjs" type="text" placeholder="Поиск" value="${esc(S0.q)}"><div id="pjl">${lst()}</div>`};
 const m=sheet('',(e,m)=>{const t=e.target,c=s=>t.closest?.(s);let b;
  const fin=ref=>{setRef(o,ref);m.remove();done&&done()};
  if(b=c('[data-pc]')){S0.k=b.dataset.pc;S0.q='';draw()}
  else if(c('[data-pb]')){S0.k='';draw()}
  else if(c('[data-px]')){delete o.ref;delete o.q;m.remove();done&&done()}
  else if(b=c('[data-pi]'))fin(b.dataset.pi);
  else if(c('[data-pdd]'))fin(S0.k+':'+S0.d)});
 const draw=()=>{m.firstChild.innerHTML=body()};draw();
 m.addEventListener('input',e=>{if(e.target.id=='pjs'){S0.q=e.target.value;m.querySelector('#pjl').innerHTML=lst()}});
 m.addEventListener('change',e=>{if(e.target.id=='pjd'&&e.target.value){S0.d=e.target.value;if(S0.k=='p')draw()}})}
window.pjPick=pjPick;

/* превью карточки: сначала смотрим, потом «Открыть» */
function pjPreview(o,closeB,sync){const i=info(o.ref);
 if(!i){const m0=sheet(`<b>Объект удалён</b><div class="mu" style="margin:8px 0">Связь больше не работает.</div><button data-rl="1">🔗 Выбрать другое</button><button class="g" data-rx="1">✕ Убрать связь</button>`,(e,m)=>{if(e.target.closest('[data-rl]')){m.remove();pjPick(o,sync)}else if(e.target.closest('[data-rx]')){delete o.ref;delete o.q;m.remove();sync()}});return}
 const bid=ui.bd,nid=o.ref.startsWith('n:')?o.ref.slice(2):null;
 sheet(`<div style="font-size:30px">${i.ic}</div><b style="font-size:18px">${esc(i.t)}</b>${i.m.map(x=>`<div class="mu" style="margin-top:4px">${esc(x)}</div>`).join('')}${o.q?`<div class="card" style="margin-top:10px">«${esc(o.q)}»</div>`:''}
 <button data-go="1" style="margin-top:12px">Открыть</button>${i.note?'<button class="g" data-qs="1">✂ Выбрать цитату из заметки</button>':''}${o.q?'<button class="g" data-qx="1">Убрать цитату</button>':''}<button class="g" data-rl="1">🔗 Другая связь</button><button class="g" data-rx="1">✕ Убрать связь</button>`,(e,m)=>{const c=s=>e.target.closest?.(s);
  if(c('[data-go]')){m.remove();const r=o.ref;closeB();go(r)}
  else if(c('[data-qs]')){m.remove();closeB();ui.tab='notes';ui.note=(S.notes.find(n=>n.id==nid)||{}).id;ui.pjq={b:bid,o:o.id,n:nid};render()}
  else if(c('[data-qx]')){delete o.q;o.s=snap(o);fit(o);m.remove();sync()}
  else if(c('[data-rl]')){m.remove();pjPick(o,sync)}
  else if(c('[data-rx]')){delete o.ref;delete o.q;m.remove();sync()}})}
window.pjPreview=pjPreview;

/* меню доски «Добавить карточку-ссылку»: выбираем зону → объект */
function pjAdd(cb,sync){const frs=cb.objs.filter(o=>o.t=='fr');
 const place=(fr,o)=>{if(!fr){o.x=0;o.y=0;cb.objs.push(o);return}
  const ins=cb.objs.filter(z=>z.t=='st'&&z.x+z.w/2>fr.x&&z.x+z.w/2<fr.x+fr.w&&z.y+z.h/2>fr.y&&z.y+z.h/2<fr.y+fr.h),
   bot=ins.length?Math.max(...ins.map(z=>z.y+z.h))+12:fr.y+16;o.x=fr.x+(fr.w-o.w)/2;o.y=bot;
  const need=o.y+o.h+16-(fr.y+fr.h);if(need>0){const ob=fr.y+fr.h;fr.h+=need;cb.objs.forEach(z=>{if(z!==fr&&z.t!='cn'&&z.t!='pen'&&z.y>=ob-1&&z.x<fr.x+fr.w&&z.x+(z.w||0)>fr.x)z.y+=need})}
  cb.objs.push(o)};
 const start=fr=>{const o={id:uid(),t:'st',x:0,y:0,w:240,h:100,c:'#ffd966',s:''};pjPick(o,()=>{if(!o.ref)return;place(fr,o);sync()})};
 if(!frs.length)return start(null);
 sheet(`<b>В какую зону?</b>${frs.map(f=>`<button class="g" data-z="${f.id}">${esc(f.s||'Зона')}</button>`).join('')}`,(e,m)=>{const b=e.target.closest('[data-z]');if(!b)return;m.remove();start(frs.find(f=>f.id==b.dataset.z))})}
window.pjAdd=pjAdd;

/* создать/открыть пасьянс периода */
function pjBoard(k,key,label){S.boards=S.boards||[];const tag=k+':'+key;let b=S.boards.find(x=>x.pj==tag);
 if(!b){const W=270,H=520,G=20,C=['#ffd966','#8ec9ff','#8de0a5','#c8a6ff'],T=['Фокус','В работе','Идеи','Итоги'];
  b={id:uid(),n:'Пасьянс · '+label,sub:'',pj:tag,ts:Date.now(),objs:T.map((s,i)=>({id:uid(),t:'fr',x:(i%2)*(W+G),y:Math.floor(i/2)*(H+G+30),w:W,h:H,c:C[i],s})),vw:{x:12,y:96,z:Math.max(.35,Math.min(1,(innerWidth-24)/(2*W+G)))}};
  S.boards.push(b);save()}
 clickHidden('bdo:'+b.id)}
window.pjBoard=pjBoard;
document.addEventListener('click',e=>{const el=e.target.closest?.('[data-pj]');if(!el)return;e.stopPropagation();e.preventDefault();pjBoard(el.dataset.pj,el.dataset.pjk,el.dataset.pjl)},true);

/* режим «выделите текст»: баннер поверх заметки */
let lastSel='';
document.addEventListener('selectionchange',()=>{if(!ui.pjq)return;const t=(getSelection().toString()||'').trim();if(t)lastSel=t});
function banner(){document.getElementById('pjq')?.remove();const q=ui.pjq;if(!q)return;
 if(ui.tab!='notes'||String(ui.note)!=String(q.n)){ui.pjq=null;return}
 const d=document.createElement('div');d.id='pjq';d.innerHTML='<span>Выделите нужный кусок текста в заметке и нажмите «Подтвердить»</span><button data-pjc="ok" onmousedown="event.preventDefault()">Подтвердить</button><button class="g" data-pjc="no" onmousedown="event.preventDefault()">Отмена</button>';document.body.appendChild(d)}
document.addEventListener('click',e=>{const el=e.target.closest?.('[data-pjc]');if(!el)return;e.stopPropagation();e.preventDefault();
 const q=ui.pjq;if(!q)return;const txt=((getSelection().toString()||'').trim())||lastSel;
 if(el.dataset.pjc=='ok'){if(!txt)return toast('Сначала выдели текст в заметке');
  const b=(S.boards||[]).find(x=>x.id==q.b),o=b&&b.objs.find(z=>z.id==q.o);if(o){o.q=txt.slice(0,400);o.s=snap(o);fit(o);b.ts=Date.now();save()}}
 ui.pjq=null;lastSel='';document.getElementById('pjq')?.remove();clickHidden('bdo:'+q.b)},true);
const _r=render;render=function(){const r=_r.apply(this,arguments);try{banner()}catch(e){}return r};
})();
