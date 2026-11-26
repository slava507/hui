/* ===== Планёр: задачи, медали, ссылки на подприложения ===== */
(function(){
S.plan=S.plan||[];
if(!S.plMig){(S.goals||[]).forEach(g=>S.plan.push({id:uid(),n:g.n,txt:'',df:2,sc:'g',ur:1,due:'',tm:'',todo:[],lnk:null,prog:{v:g.v,t:g.t},done:g.v>=g.t,doneAt:g.v>=g.t?ymd(new Date()):'',ts:Date.now()}));S.plMig=1;save()}

const css=document.createElement('style');css.textContent=`
.plm{font-size:26px;line-height:1;flex:none}.plc{display:flex;gap:10px;align-items:flex-start}.plc.dn .plb{opacity:.55}.plc.dn .plt{text-decoration:line-through}
.plb{flex:1;min-width:0}.plt{font-weight:600;font-size:16px}.plk{display:inline-flex;gap:4px;align-items:center;margin-top:6px}
.plx{width:22px;height:22px;margin:2px 0 0;flex:none;accent-color:var(--ac)}.pltd{display:flex;gap:8px;align-items:center;margin:4px 0;font-size:14px}.pltd input{width:18px;height:18px;margin:0}
.pldn{text-decoration:line-through;opacity:.6}.plch{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
`;document.head.appendChild(css);

const DF=[[1,'Лёгкая'],[2,'Средняя'],[3,'Сложная']],SC=[['i','Важная'],['g','Глобальная'],['h','Бытовая']],UR=[[1,'Не срочно'],[2,'Скоро'],[3,'Срочно']];
const LT=[['sched','📅 Расписание'],['hw','📚 ДЗ'],['study3','🎓 Предметы'],['trk','🔥 Привычки'],['mood','🌤 Настроение'],['wk','🏋 Тренировки (список)'],['notes','📝 Заметки'],['cards','🗂 Карточки'],['quiz','🧪 Тесты'],['sr','🧠 Повторение'],['fin','💰 Финансы'],['boards','🗂️ Доски'],['graph','🕸 Граф связей'],['sparks','✨ Искры'],['stat','📊 Статистика'],['dg','📔 Дневник'],['files','📁 Файлы'],['tpl','📄 Шаблоны'],['rnd','🎲 Рандомайзер']];
const td=()=>ymd(new Date());
const pts=t=>(t.df||1)+(t.ur||1)+(t.sc=='i'?2:t.sc=='g'?1:0);
const medal=t=>{const p=pts(t);return p>=6?'🥇':p>=4?'🥈':'🥉'};
const wkDays=()=>(S.wk||[]).filter(w=>!w.rd);
const wkName=w=>w?(w.pg?w.pg+' · ':'')+w.n:'удалено';
function wkNext(){try{for(const p of pgs()){const w=p.d.find(x=>!wdn2(x)&&!x.rd);if(w)return w}}catch(e){}return wkDays().find(x=>!wdn2(x))||null}
const frac=t=>t.prog?Math.min(1,t.prog.v/(t.prog.t||1)):(t.done?1:0);
window.planProg=()=>{const d=td(),L=S.plan.filter(t=>!t.due||t.due<=d||t.doneAt==d);return L.length?L.reduce((s,t)=>s+frac(t),0)/L.length:0};
const fdate=d=>d?d.slice(5,10).split('-').reverse().join('.'):'';
const linkTxt=l=>{if(!l)return'';if(l.k=='tab'){const x=LT.find(z=>z[0]==l.tab);return x?x[1]:l.tab}if(l.k=='wk')return'🏋 '+wkName(S.wk.find(w=>w.id==l.id));if(l.k=='wknext'){const w=wkNext();return'🏋 Тренировка дня'+(w?' · '+w.n:'')}if(l.k=='note'){const n=S.notes.find(x=>x.id==l.id);return'📝 '+(n?(n.title||'Без названия'):'удалено')}return''};
function openLink(l){if(!l)return;ui.form=false;ui.hwo=null;
 if(l.k=='tab'){ui.tab=l.tab;ui.note=null;if(l.tab=='wk')ui.wk=null}
 else if(l.k=='wk'||l.k=='wknext'){const w=l.k=='wk'?S.wk.find(x=>x.id==l.id):wkNext();if(!w)return toast('Тренировка не найдена');ui.tab='wk';ui.note=null;ui.wk={mode:'day',id:w.id}}
 else if(l.k=='note'){if(!S.notes.find(x=>x.id==l.id))return toast('Заметка удалена');ui.tab='notes';ui.note=l.id}
 render();scrollTo(0,0)}
window.planOpenLink=openLink;

function card(t){const wkd=t.lnk&&t.lnk.k=='wk'&&S.wk.find(w=>w.id==t.lnk.id),ok=t.done||(t.prog&&t.prog.v>=t.prog.t);
 const tdn=(t.todo||[]).filter(x=>x.d).length;
 return`<div class="card plc${ok?' dn':''}"><input type="checkbox" class="plx" data-pl="tg:${t.id}" ${ok?'checked':''}><div class="plb"><div class="plt">${medal(t)} ${esc(t.n)}</div>
 <div class="mu">${[SC.find(z=>z[0]==t.sc)?.[1],DF.find(z=>z[0]==t.df)?.[1],UR.find(z=>z[0]==t.ur)?.[1]].filter(Boolean).join(' · ')}${t.due?' · 📅 '+fdate(t.due)+(t.tm?' '+t.tm:''):''}${wkd&&wdn2(wkd)?' · 🏋 выполнена ✅':''}</div>
 ${t.txt?`<div style="margin-top:6px;white-space:pre-wrap">${esc(t.txt)}</div>`:''}
 ${t.prog?`<div class="bar" style="background:var(--bd);margin-top:8px"><i style="width:${Math.min(100,t.prog.v/(t.prog.t||1)*100)}%"></i></div><div class="plch"><button class="chip" data-pl="pv:${t.id}:-1">−</button><span class="mu" style="align-self:center">${t.prog.v}/${t.prog.t}</span><button class="chip" data-pl="pv:${t.id}:1">＋1</button></div>`:''}
 ${(t.todo||[]).map((x,i)=>`<label class="pltd"><input type="checkbox" data-pl="ti:${t.id}:${i}" ${x.d?'checked':''}><span class="${x.d?'pldn':''}">${esc(x.t)}</span></label>`).join('')}
 ${t.lnk?`<button class="chip plk" data-pl="go:${t.id}">🔗 ${esc(linkTxt(t.lnk))}</button>`:''}
 <div class="plch"><button class="chip" data-pl="ed:${t.id}">✏️</button><button class="chip" data-pl="rm:${t.id}">🗑</button></div></div></div>`}

const chips=(arr,cur,key)=>`<div class="plch">${arr.map(([v,n])=>`<button class="chip${cur==v?' on':''}" data-pl="set:${key}:${v}">${n}</button>`).join('')}</div>`;
function form(){const d=ui.pld,wk=wkDays(),lk=d.lnk||{k:''},lsel=lk.k=='tab'?'tab:'+lk.tab:lk.k=='wk'?'wk':lk.k=='wknext'?'wknext':lk.k=='note'?'note':'';
 return`<div class="card"><label style="margin:0">Задача<input id="pl_n" value="${esc(d.n)}" placeholder="Что сделать"></label>
 <label>Подробности<textarea id="pl_t" rows="3">${esc(d.txt)}</textarea></label>
 <label>Сложность</label>${chips(DF,d.df,'df')}<label>Масштаб</label>${chips(SC,d.sc,'sc')}<label>Срочность</label>${chips(UR,d.ur,'ur')}
 <div class="row"><label style="flex:1">Дата<input id="pl_d" type="date" value="${d.due||''}"></label><label style="flex:1">Время<input id="pl_tm" type="time" value="${d.tm||''}"></label></div>
 <label>To-do (по строке на пункт)<textarea id="pl_td" rows="3">${esc(d.todoTxt)}</textarea></label>
 <label>Ссылка на подприложение<select id="pl_lk"><option value="">— без ссылки</option>${LT.map(([k,n])=>`<option value="tab:${k}"${lsel=='tab:'+k?' selected':''}>${n}</option>`).join('')}<option value="wknext"${lsel=='wknext'?' selected':''}>🏋 Тренировка дня (ближайшая)</option><option value="wk"${lsel=='wk'?' selected':''}>🏋 Конкретный день тренировки…</option><option value="note"${lsel=='note'?' selected':''}>📝 Конкретная заметка…</option></select></label>
 ${lsel=='wk'?`<label>День тренировки<select id="pl_lw">${wk.map(w=>`<option value="${w.id}"${lk.id==w.id?' selected':''}>${esc(wkName(w))}</option>`).join('')||'<option value="">Тренировок нет</option>'}</select></label>`:''}
 ${lsel=='note'?`<label>Заметка<select id="pl_ln">${S.notes.map(n=>`<option value="${n.id}"${lk.id==n.id?' selected':''}>${esc(n.title||'Без названия')}</option>`).join('')}</select></label>`:''}
 <div class="row" style="margin-top:12px"><button data-pl="save" style="flex:1">Сохранить</button><button class="g" data-pl="cancel">Отмена</button></div></div>`}
function readForm(){const d=ui.pld,v=id=>document.getElementById(id)?.value;if(v('pl_n')!=null){d.n=v('pl_n');d.txt=v('pl_t')||'';d.due=v('pl_d')||'';d.tm=v('pl_tm')||'';d.todoTxt=v('pl_td')||'';const s=v('pl_lk')||'';
  if(!s)d.lnk=null;else if(s.startsWith('tab:'))d.lnk={k:'tab',tab:s.slice(4)};else if(s=='wknext')d.lnk={k:'wknext'};else if(s=='wk'){const w=v('pl_lw')||(wkDays()[0]||{}).id;d.lnk=w?{k:'wk',id:w}:{k:'wk',id:''}}else if(s=='note'){const n=v('pl_ln')||(S.notes[0]||{}).id;d.lnk={k:'note',id:n}}}}

function planV(){const f=ui.plfl||'act',d=td(),all=S.plan;
 let L=all.filter(t=>f=='done'?(t.done||(t.prog&&t.prog.v>=t.prog.t)):f=='day'?(!t.done&&(t.due==d||(!t.due&&false))):!t.done&&!(t.prog&&t.prog.v>=t.prog.t));
 L.sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:(a.due||'9')>(b.due||'9')?1:pts(b)-pts(a));
 const cnt=k=>k=='done'?all.filter(t=>t.done||(t.prog&&t.prog.v>=t.prog.t)).length:k=='day'?all.filter(t=>!t.done&&t.due==d).length:all.filter(t=>!t.done&&!(t.prog&&t.prog.v>=t.prog.t)).length;
 return`<div class="row sp"><h1>Планёр</h1><button data-pl="new">＋ Задача</button></div><div class="mu" style="margin-bottom:8px">🥇 ${all.filter(t=>!t.done&&medal(t)=='🥇').length} · 🥈 ${all.filter(t=>!t.done&&medal(t)=='🥈').length} · 🥉 ${all.filter(t=>!t.done&&medal(t)=='🥉').length}</div>
 ${ui.plf?form():''}<div class="row wrap" style="margin:8px 0">${[['act','Все'],['day','Сегодня'],['done','Готово']].map(([k,v])=>`<button class="chip${f==k?' on':''}" data-pl="f:${k}">${v} ${cnt(k)}</button>`).join('')}</div>
 ${L.map(card).join('')||'<div class="card mu">Здесь пока пусто</div>'}`}

const dayList=dd=>S.plan.filter(t=>t.due==dd&&!t.done).sort((a,b)=>(a.tm||'')<(b.tm||'')?-1:1);
function mini(dd,title){const L=dayList(dd).slice(0,5);if(!L.length&&dd!=td())return'';return`<div class="card" data-pl="open"><div class="row sp"><b>🏆 ${title}</b><span class="mu">${dayList(dd).length}</span></div>${L.map(t=>`<div class="row sp" style="margin:5px 0"><span>${medal(t)} ${esc(t.n)}</span><span class="mu">${t.tm||''}</span></div>`).join('')||'<div class="mu">На сегодня задач нет</div>'}</div>`}
window.planCard=mini;

document.addEventListener('click',e=>{const el=e.target.closest?.('[data-pl]');if(!el)return;e.stopPropagation();e.preventDefault();
 const[a,p,q]=el.dataset.pl.split(':'),T=id=>S.plan.find(t=>t.id==id);
 if(a=='open'){ui.tab='plan';ui.note=null;ui.form=false;return render()}
 if(a=='new'){ui.plf='new';ui.pld={n:'',txt:'',df:2,sc:'h',ur:1,due:ui.plfl=='day'?td():'',tm:'',todoTxt:'',lnk:null};return render()}
 if(a=='ed'){const t=T(p);if(!t)return;ui.plf=t.id;ui.pld={n:t.n,txt:t.txt||'',df:t.df,sc:t.sc,ur:t.ur,due:t.due||'',tm:t.tm||'',todoTxt:(t.todo||[]).map(x=>x.t).join('\n'),lnk:t.lnk||null};return render()}
 if(a=='cancel'){ui.plf=null;return render()}
 if(a=='set'){readForm();ui.pld[p]=+q||q;return render()}
 if(a=='save'){readForm();const d=ui.pld;if(!d.n.trim())return toast('⚠ Введите название');const old=ui.plf!='new'?T(ui.plf):null,
   todo=d.todoTxt.split('\n').map(s=>s.trim()).filter(Boolean).map(s=>({t:s,d:!!(old&&(old.todo||[]).find(x=>x.t==s&&x.d))}));
  const o={n:d.n.trim(),txt:d.txt.trim(),df:d.df,sc:d.sc,ur:d.ur,due:d.due,tm:d.tm,todo,lnk:d.lnk&&(d.lnk.k=='tab'||d.lnk.id||d.lnk.k=='wknext')?d.lnk:null};
  if(old)Object.assign(old,o);else S.plan.unshift({id:uid(),done:false,doneAt:'',ts:Date.now(),...o});ui.plf=null;save();return render()}
 if(a=='f'){ui.plfl=p;return render()}
 if(a=='tg'){const t=T(p);if(!t)return;const ok=t.prog?t.prog.v>=t.prog.t:t.done;if(t.prog){t.prog.v=ok?Math.max(0,t.prog.t-1):t.prog.t}t.done=!ok;t.doneAt=t.done?td():'';save();return render()}
 if(a=='ti'){const t=T(p);if(t&&t.todo[+q]){t.todo[+q].d=!t.todo[+q].d;save();render()}return}
 if(a=='pv'){const t=T(p);if(t&&t.prog){t.prog.v=Math.max(0,t.prog.v+(+q));t.done=t.prog.v>=t.prog.t;t.doneAt=t.done?td():'';save();render()}return}
 if(a=='rm'){const t=T(p);if(!t)return;const ok=confirm('Удалить задачу «'+t.n+'»?');if(ok){S.plan=S.plan.filter(x=>x.id!=p);save();render()}return}
 if(a=='go'){const t=T(p);return t&&openLink(t.lnk)}
},true);

/* вкладка «plan» и вставки в главную / расписание / Ещё */
const _r=render;render=function(){
 if(ui.tab=='plan'){const t='plan';ui.tab='more';try{_r.apply(this,arguments)}finally{ui.tab=t}
  const app=document.querySelector('#app');if(app){app.innerHTML=planV();app.insertAdjacentHTML('afterbegin',`<div class="seg">${[['trk','🔥 Привычки'],['mood','🌤 Настроение'],['plan','🏆 Планёр'],['wk','🏋 Тренировки']].map(([k,v])=>`<button class="${k=='plan'?'on':''}" data-tv="${k}">${v}</button>`).join('')}</div>`)}
  document.body.classList.add('trk4');document.querySelectorAll('#nav button').forEach((b,i)=>b.classList.toggle('on',i==2));return}
 const r=_r.apply(this,arguments),app=document.querySelector('#app');
 try{if(app&&ui.tab=='home'){const h=app.querySelector('.card.hero');const html=mini(td(),'Планёр на сегодня');if(h)h.insertAdjacentHTML('afterend',html);else app.insertAdjacentHTML('beforeend',html)}
  else if(app&&ui.tab=='sched'){const dd=ui.sel&&/^\d{4}-\d\d-\d\d$/.test(ui.sel)?ui.sel:td();app.insertAdjacentHTML('beforeend',mini(dd,'Планёр · '+fdate(dd)))}}catch(e){}
 return r};
try{const g=G[1][1];if(!g.some(x=>x[0]=='tab:plan'))g.unshift(['tab:plan','🏆','Планёр','Задачи, медали, ссылки на подприложения']);if(!g.some(x=>x[0]=='tab:dg'))g.push(['tab:dg','📔','Дневник','Настроение и записи дня'])}catch(e){}
})();
