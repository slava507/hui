const $=s=>document.querySelector(s);
const DAYS=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'],MON=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const ST=[['todo','🔴 Не начато'],['prog','🟡 В процессе'],['done','🟢 Готово']];
const SUBJ=['Иностранный язык','История России','Педагогика','Самоменеджмент','Физическая культура и спорт','История физической культуры','Медицинские знания и здоровый образ жизни','Основы российской государственности','Другое'];
let S={profile:{name:''},events:[],hw:[],notes:[],subj:SUBJ,theme:'auto',exams:[],ov:{},manual:[],icsUrl:'',wd:{free:1,exam:1,pomo:1},notif:0,pomoN:0};
try{Object.assign(S,JSON.parse(localStorage.getItem('pl')||'{}'))}catch(e){}
let ui={ed:null,wv:0,q:'',pomo:null,tab:'home',cm:new Date().getMonth(),cy:new Date().getFullYear(),sel:ymd(new Date()),f:'all',fs:'all',form:false,note:null,errs:{}};
function save(){try{localStorage.setItem('pl',JSON.stringify(S));return true}catch(e){toast('⚠ Не сохранено: '+e.message);return false}}
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(t._t);t._t=setTimeout(()=>t.style.display='none',2200)}
function ymd(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const hm=s=>s.slice(11,16),esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);
function col(n){let h=0;for(const c of n)h=(h*31+c.charCodeAt(0))%360;return`hsl(${h},60%,50%)`}
/* IndexedDB for attachments */
const idb=new Promise((res,rej)=>{try{const r=indexedDB.open('plf',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}});
const fput=(k,v)=>idb.then(db=>new Promise((a,b)=>{const t=db.transaction('f','readwrite');t.objectStore('f').put(v,k);t.oncomplete=a;t.onerror=()=>b(t.error)}));
const fget=k=>idb.then(db=>new Promise((a,b)=>{const r=db.transaction('f').objectStore('f').get(k);r.onsuccess=()=>a(r.result);r.onerror=()=>b(r.error)}));
/* ICS parser */
function parseICS(txt){
 const L=txt.replace(/\r?\n[ \t]/g,'').split(/\r?\n/),ev=[];let c=null;
 const dt=v=>{const m=v.match(/(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)/);return m?`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}`:null};
 for(const l of L){
  if(l=='BEGIN:VEVENT')c={};else if(l=='END:VEVENT'){if(c&&c.s&&c.e)ev.push(c);c=null}
  else if(c){const i=l.indexOf(':');if(i<0)continue;const k=l.slice(0,i).split(';')[0],v=l.slice(i+1).replace(/\\n/g,'\n').replace(/\\,/g,',');
   if(k=='DTSTART')c.s=dt(v);else if(k=='DTEND')c.e=dt(v);else if(k=='SUMMARY')c.raw=v;else if(k=='LOCATION')c.loc=v;else if(k=='UID')c.id=v;else if(k=='DESCRIPTION')c.desc=v}}
 return ev.map(e=>{const m=(e.raw||'').match(/^(?:\[(\d)\]\s*)?(?:(ПЗ|Лекция|ЛР|ВУД)\s*:\s*)?(.*)$/);return{id:e.id||uid(),s:e.s,e:e.e,sub:(m[3]||e.raw||'').trim(),type:m[2]||'',grp:m[1]||'',loc:e.loc||'',desc:e.desc||''}})}
const allEv=()=>[...S.events.map(e=>({...e,...(S.ov[e.id]||{})})),...S.manual].filter(e=>!e.cancel);
const dayEv=d=>allEv().filter(e=>e.s.startsWith(d)).sort((a,b)=>a.s<b.s?-1:1);
const fired={};S.wd=Object.assign({tom:1,prog:1},S.wd);
function extra(){let h='';if(S.wd.tom){const e=dayEv(ymd(new Date(Date.now()+864e5)));h+=`<div class="card"><b>🌅 Завтра</b><div class="mu">${e.length?e.length+' пар · первая в '+hm(e[0].s)+' — '+esc(e[0].sub):'занятий нет'}</div></div>`}
if(S.wd.prog){const n=S.hw.length,d=S.hw.filter(x=>x.st=='done').length,p=n?Math.round(d/n*100):0;h+=`<div class="card"><b>📈 Прогресс ДЗ: ${p}%</b><div class="bar" style="background:var(--bd)"><i style="width:${p}%;background:var(--ok)"></i></div></div>`}return h}
const hwc=e=>{const n=S.hw.filter(x=>x.lid==e.id).length;return n?`<div class="mu">📚 ДЗ к паре: ${n}</div>`:''};
function note(t){if(S.notif&&window.Notification&&Notification.permission=='granted')try{new Notification(t)}catch(e){}toast(t)}
function remind(n){if(!S.notif)return;for(const e of dayEv(ymd(n))){const m=Math.round((new Date(e.s)-n)/6e4);if(m==10&&!fired[e.id]){fired[e.id]=1;note('Через 10 мин: '+e.sub)}}for(const x of S.hw){if(x.st=='done'||!x.due)continue;const h=(new Date(x.due)-n)/36e5;if(h<=1&&h>0&&!fired[x.id+'h']){fired[x.id+'h']=1;note('ДЗ через час: '+x.title)}else if(h<=24&&h>1&&!fired[x.id+'d']){fired[x.id+'d']=1;note('ДЗ в ближайшие сутки: '+x.title)}}}
function pomoCard(){const p=ui.pomo;return`<div class="card row sp"><div><b>🍅 ${p?(p.b?'Перерыв':'Фокус'):'Помодоро'}</b><div id="pm" style="font-size:24px;font-weight:700;font-variant-numeric:tabular-nums">${p?cd(p.end-Date.now()):'25:00'}</div><div class="mu">Всего сессий: ${S.pomoN||0}</div></div><button data-a="pomo">${p?'Стоп':'Старт 25'}</button></div>`}
function widgets(evs,ns){let h='';if(S.wd.pomo)h+=pomoCard();
if(S.wd.free){const g=[];for(let i=0;i<evs.length-1;i++){const m=(new Date(evs[i+1].s)-new Date(evs[i].e))/6e4;if(m>=20&&evs[i+1].s>ns)g.push(`${hm(evs[i].e)}–${hm(evs[i+1].s)} (${m} мин)`)}h+=`<div class="card"><b>🕓 Окна сегодня</b><div class="mu">${g.join(' · ')||'нет'}</div></div>`}
if(S.wd.exam){const x=S.exams.filter(x=>x.d>=ymd(new Date())).sort((a,b)=>a.d<b.d?-1:1)[0];if(x)h+=`<div class="card"><b>🎓 ${esc(x.sub)}</b> <span class="mu">${esc(x.t)}</span><div>через ${Math.ceil((new Date(x.d+'T00:00')-new Date())/864e5)} дн.</div></div>`}return h}
function weekV(){const d=new Date(ui.sel+'T00:00');d.setDate(d.getDate()-(d.getDay()+6)%7);let h=`<div class="row sp"><button class="g sm" data-a="wk:-7">‹</button><b>Неделя</b><button class="g sm" data-a="wk:7">›</button><button class="g sm" data-a="wv">Месяц</button></div>`;for(let i=0;i<7;i++){const k=ymd(d);h+=`<h2>${DAYS[i]} ${k.slice(8)}.${k.slice(5,7)}</h2><div class="card">${dayEv(k).map(e=>`<div class="les" data-a="ed:${e.id}" style="border-color:${col(e.sub)}"><b>${hm(e.s)}</b> ${esc(e.sub)} <span class="mu">${esc(e.type)} ${esc(e.loc)}</span></div>`).join('')||'<span class="mu">—</span>'}</div>`;d.setDate(d.getDate()+1)}return h}
function edForm(){const n=ui.ed=='new',e=n?{s:ui.sel+'T09:00',e:ui.sel+'T10:30',sub:'',loc:''}:allEv().find(x=>x.id==ui.ed);if(!e){ui.ed=null;return sched()}
return`<div class="card"><b>${n?'Новая пара':'Пара'}</b><label>Предмет<input id="e_sub" value="${esc(e.sub)}"></label><label>Дата<input id="e_d" type="date" value="${e.s.slice(0,10)}"></label><div class="row"><label style="flex:1">Начало<input id="e_s" type="time" value="${hm(e.s)}"></label><label style="flex:1">Конец<input id="e_e" type="time" value="${hm(e.e)}"></label></div><label>Кабинет<input id="e_l" value="${esc(e.loc)}"></label><div class="row wrap" style="margin-top:12px"><button data-a="eok">Сохранить</button>${n?'':'<button class="g" data-a="ecan">Отменить пару</button>'}<button class="g" data-a="eno">Назад</button></div></div>`}
function search(){return`<div class="row"><button class="g sm" data-a="tab:home">‹</button><input id="q" placeholder="Поиск: ДЗ, заметки, пары, экзамены" value="${esc(ui.q)}"></div><div id="res">${resH()}</div>`}
function resH(){const q=ui.q.trim().toLowerCase();if(!q)return'<div class="mu" style="margin-top:12px">Начните вводить</div>';const m=s=>String(s||'').toLowerCase().includes(q);
const h=S.hw.filter(x=>m(x.title)||m(x.sub)||m(x.note)).map(x=>`<div class="card" data-a="tab:hw">📚 <b>${esc(x.title)}</b> <span class="mu">${esc(x.sub)}</span></div>`).join('')+S.notes.filter(n=>m(n.title)||n.blocks.some(b=>m(b.x))).map(n=>`<div class="card" data-a="onote:${n.id}">📝 <b>${esc(n.title||'Без названия')}</b></div>`).join('')+allEv().filter(e=>m(e.sub)||m(e.loc)).slice(0,15).map(e=>`<div class="card">📅 ${e.s.slice(8,10)}.${e.s.slice(5,7)} ${hm(e.s)} ${esc(e.sub)}</div>`).join('')+S.exams.filter(x=>m(x.sub)||m(x.t)).map(x=>`<div class="card">🎓 ${esc(x.sub)} ${x.d}</div>`).join('');return h||'<div class="mu" style="margin-top:12px">Ничего не найдено</div>'}
const nowS=()=>{const n=new Date();return ymd(n)+'T'+String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0')};
const lesHTML=e=>`<div class="les" style="border-color:${col(e.sub)}"><b>${hm(e.s)}–${hm(e.e)}</b> ${esc(e.sub)}<div class="mu">${[e.type,e.grp&&'гр. '+e.grp,e.loc].filter(Boolean).map(esc).join(' · ')}</div></div>`;
/* views */
const cd=ms=>{const t=Math.max(0,Math.floor(ms/1000)),h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60,p=x=>String(x).padStart(2,'0');return(h?h+':':'')+p(m)+':'+p(s)};
function home(){
 const n=new Date(),td=ymd(n),evs=dayEv(td),ns=nowS(),cur=evs.find(e=>e.s<=ns&&ns<e.e),nxt=evs.find(e=>e.s>ns)||allEv().filter(e=>e.s>ns).sort((a,b)=>a.s<b.s?-1:1)[0];
 let h=`<div class="row sp"><h1>Привет${S.profile.name?', '+esc(S.profile.name):''} 👋</h1><button class="g sm" data-a="tab:search">🔍</button></div><div class="mu">${DAYS[(n.getDay()+6)%7]}, ${n.getDate()} ${MON[n.getMonth()].toLowerCase()} · <b id="clk">${n.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit',second:'2-digit'})}</b></div><div style="height:12px"></div>`;
 if(cur){const a=new Date(cur.s),b=new Date(cur.e),p=Math.min(100,(n-a)/(b-a)*100),left=cd(b-n);
  h+=`<div class="card hero" id="hero" data-s="${cur.s}" data-e="${cur.e}"><div class="mu">Сейчас · ${hm(cur.s)}–${hm(cur.e)}</div><b style="font-size:18px">${esc(cur.sub)}</b><div class="mu">${esc([cur.type,cur.loc].filter(Boolean).join(' · '))}</div><div class="bar"><i id="pb" style="width:${p}%"></i></div><div id="cd" style="margin-top:8px;font-size:32px;font-weight:700;font-variant-numeric:tabular-nums">${left}</div><div class="mu">до конца пары</div></div>`}
 else h+=`<div class="card hero"><b>Сейчас пары нет</b><div class="mu">${nxt?'Дальше: '+esc(nxt.sub)+' · '+nxt.s.slice(8,10)+'.'+nxt.s.slice(5,7)+' '+hm(nxt.s):'Загрузите расписание во вкладке «Расписание»'}</div></div>`;
 h+=`<div class="fab"><button data-a="newhw">＋ ДЗ</button><button class="g" data-a="newnote">＋ Заметка</button></div><h2>Сегодня</h2>`;
 h+=evs.length?`<div class="card">${evs.map(e=>lesHTML(e).replace('class="les"',`class="les" style="opacity:${e.e<ns?.45:1};border-color:${col(e.sub)}"`)).join('')}</div>`:'<div class="card mu">Сегодня занятий нет</div>';
 const upc=S.hw.filter(x=>x.st!='done').sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1).slice(0,3);
 h+='<h2>Ближайшее ДЗ</h2>'+(upc.length?upc.map(x=>{const ms=x.due?new Date(x.due)-n:null,over=ms!==null&&ms<0,left=ms===null?'без срока':over?'просрочено':ms<864e5?'через '+Math.ceil(ms/36e5)+' ч':'через '+Math.ceil(ms/864e5)+' дн.';return`<div class="card" data-a="tab:hw"><div class="row sp"><span class="tag" style="background:${col(x.sub)}">${esc(x.sub)}</span><b style="${over?'color:var(--er)':''}">${left}</b></div><div style="margin-top:6px"><b>${esc(x.title)}</b>${x.due?` <span class="mu">до ${x.due.slice(8,10)}.${x.due.slice(5,7)} ${x.due.slice(11,16)}</span>`:''}</div></div>`}).join(''):'<div class="card mu">Невыполненных заданий нет 🎉</div>');
 h+=widgets(evs,ns)+extra();
 const d=S.hw.filter(x=>x.st=='done').length;
 h+=`<div class="card row sp"><div><b>ДЗ</b><div class="mu">Всего ${S.hw.length} · сделано ${d}</div></div><button class="g sm" data-a="tab:hw">Открыть</button></div>`;return h}
function sched(){if(ui.ed)return edForm();if(ui.wv)return weekV();
 const first=new Date(ui.cy,ui.cm,1),off=(first.getDay()+6)%7,dim=new Date(ui.cy,ui.cm+1,0).getDate(),td=ymd(new Date());
 let h=`<div class="row sp"><button class="g sm" data-a="mp">‹</button><b>${MON[ui.cm]} ${ui.cy}</b><button class="g sm" data-a="mn">›</button></div><div class="cal" style="margin-top:10px">${DAYS.map(d=>`<div class="w">${d}</div>`).join('')}${'<div></div>'.repeat(off)}`;
 for(let i=1;i<=dim;i++){const d=`${ui.cy}-${String(ui.cm+1).padStart(2,'0')}-${String(i).padStart(2,'0')}`;h+=`<div class="d${d==td?' t':''}${d==ui.sel?' s':''}${dayEv(d).length?' h':''}" data-a="day:${d}">${i}</div>`}
 const ev=dayEv(ui.sel);
 h+=`</div><h2>${ui.sel.split('-').reverse().join('.')}</h2><div class="card">${ev.length?ev.map(e=>lesHTML(e).replace(/<\/div>$/,`${hwc(e)}<button class="chip" data-a="ed:${e.id}">✏️ Изменить</button></div>`)).join(''):'<span class="mu">В этот день занятий нет</span>'}</div>`;
 h+=`<div class="row" style="margin-top:10px"><button class="g" data-a="wv">Неделя</button><button class="g" data-a="ed:new">＋ Пара</button></div><div class="card" style="margin-top:10px"><b>Расписание</b><div class="mu">Загружено занятий: ${S.events.length}</div><input id="iurl" placeholder="Ссылка на .ics (автообновление)" value="${esc(S.icsUrl)}"><button class="g sm" style="margin:6px 0" data-a="upd">Обновить по ссылке</button><div class="row" style="margin-top:8px"><label class="btn" style="margin:0;color:#fff">Загрузить .ics<input id="ics" type="file" accept=".ics,text/calendar" hidden></label><button class="g" data-a="clrs">Очистить</button></div></div>`;return h}
function hwView(){
 let h=`<div class="row sp"><h1>Домашка</h1><button data-a="newhw">＋ Добавить</button></div><div class="row wrap" style="margin:10px 0">${[['all','Все'],...ST].map(([k,v])=>`<button class="chip${ui.f==k?' on':''}" data-a="f:${k}">${v}</button>`).join('')}</div>`;
 if(ui.form)h+=hwForm();
 let l=S.hw.filter(x=>ui.f=='all'||x.st==ui.f).sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1);
 const now=nowS();
 h+=l.length?l.map(x=>{const over=x.due&&x.due<now&&x.st!='done',dd=x.due?Math.ceil((new Date(x.due)-new Date())/864e5):null;
  return`<div class="card"><div class="row sp"><span class="tag" style="background:${col(x.sub)}">${esc(x.sub)}</span><span class="mu" style="${over?'color:var(--er)':''}">${x.due?(over?'просрочено':dd<=0?'сегодня!':'осталось '+dd+' дн.')+' · '+x.due.replace('T',' '):'без срока'}</span></div>
  <div style="margin:8px 0"><b>${esc(x.title)}</b> <span class="mu">${x.fmt=='w'?'✍️':'💻'}</span>${x.note?`<div class="mu">${esc(x.note)}</div>`:''}</div>
  ${(x.files||[]).map(f=>`<button class="chip" data-a="file:${f.k}">📎 ${esc(f.n)}</button>`).join(' ')}
  <div class="row wrap" style="margin-top:8px">${ST.map(([k,v])=>`<button class="chip${x.st==k?' on':''}" data-a="st:${x.id}:${k}">${v}</button>`).join('')}<button class="chip" data-a="del:${x.id}">🗑</button></div></div>`}).join(''):'<div class="card mu">Заданий нет. Нажмите «＋ Добавить».</div>';return h}
function hwForm(){const e=ui.errs,d=new Date(Date.now()+864e5);d.setHours(20,0,0,0);const dv=ymd(d)+'T20:00';
 return`<div class="card" id="hwf"><b>Новое задание</b>
 <label>Предмет<select id="f_sub"><option value="">— выберите —</option>${S.subj.map(s=>`<option>${esc(s)}</option>`).join('')}</select></label><div class="err">${e.sub||''}</div>
 <label>Задание / тема<input id="f_title" placeholder="§5, упр. 32"></label><label>К паре (необязательно)<select id="f_lid"><option value="">—</option>${allEv().filter(e=>e.s>nowS()).sort((a,b)=>a.s<b.s?-1:1).slice(0,40).map(e=>`<option value="${e.id}">${e.s.slice(8,10)}.${e.s.slice(5,7)} ${hm(e.s)} ${esc(e.sub)}</option>`).join('')}</select></label><div class="err">${e.title||''}</div>
 <label>Формат</label><div class="row"><button class="chip on" data-a="fmt:w" id="fw">✍️ Письменно</button><button class="chip" data-a="fmt:p" id="fp">💻 Печатно</button></div>
 <label>Примечание<textarea id="f_note" rows="2"></textarea></label>
 <label>Сдать до<input id="f_due" type="datetime-local" value="${dv}"></label><div class="mu" id="f_hint"></div>
 <label>Вложения<input id="f_files" type="file" multiple></label>
 <div class="row" style="margin-top:12px"><button data-a="savehw">Сохранить</button><button class="g" data-a="cancelhw">Отмена</button></div></div>`}
function blk(b,i){const pre=b.t=='ul'?'<span>•</span>':b.t=='td'?`<input type="checkbox" data-a="chk:${i}" ${b.c?'checked':''}>`:'';
 return`<div class="blk">${pre}<input data-i="${i}" class="${b.t=='h1'?'h1':b.t=='h2'?'h2':''}${b.c?' done':''}" value="${esc(b.x)}" placeholder="${b.t=='t'?'Пишите…':''}"><button class="chip" style="border:0" data-a="rm:${i}">✕</button></div>`}
function more(){
 const now=nowS(),up=S.hw.filter(x=>x.st!='done'&&x.due).sort((a,b)=>a.due<b.due?-1:1).slice(0,5);
 return`<h1>Ещё</h1><h2>Профиль</h2><div class="card"><label style="margin:0">Имя<input id="pname" value="${esc(S.profile.name)}"></label><label>ФИО (для документов)<input id="pfio" value="${esc(S.profile.fio||'')}"></label><label>Группа<input id="pgrp" value="${esc(S.profile.grp||'')}"></label>
 <label>Тема<select id="theme">${[['auto','Системная'],['light','Светлая'],['dark','Тёмная']].map(([k,v])=>`<option value="${k}"${S.theme==k?' selected':''}>${v}</option>`).join('')}</select></label></div>
 <h2>Хранилище</h2><div class="row wrap"><button class="g" data-a="tab:files">📁 Файлы</button><button class="g" data-a="tab:tpl">📄 Шаблоны</button><button class="g" data-a="tab:stat">📊 Статистика</button><button class="g" data-a="tab:quiz">🧪 Тесты</button><button class="g" data-a="tab:cards">🗂 Карточки</button><button class="g" data-a="tab:wk">🏋️ Тренировки</button><button class="g" data-a="tab:rnd">🎲 Рандомайзер</button><button class="g" data-a="tab:thm">🎨 Темы</button><button class="g" data-a="tab:shop">🛍 Магазин</button><button class="g" data-a="tab:dg">🎯 Цели и дневник</button><button class="g" data-a="ntest">🔔 Проверить уведомление</button></div><h2>🎨 Цвета предметов</h2><div class="card">${S.subj.map(s=>`<div class="row sp" style="margin:4px 0"><span>${esc(s)}</span><input type="color" data-sc="${esc(s)}" value="${hex(col(s))}" style="width:48px;padding:0;height:30px"></div>`).join('')}</div><h2>🎓 Экзамены и контрольные</h2><div class="card"><select id="ex_sub">${S.subj.map(s=>`<option>${esc(s)}</option>`).join('')}</select><input id="ex_t" placeholder="Что сдаём / что повторить"><input id="ex_d" type="date"><button style="margin-top:8px" data-a="exadd">Добавить</button></div>${[...S.exams].sort((a,b)=>a.d<b.d?-1:1).map(x=>`<div class="card row sp"><div><b>${esc(x.sub)}</b><div class="mu">${esc(x.t)} · ${x.d.split('-').reverse().join('.')}</div></div><span>${Math.ceil((new Date(x.d+'T00:00')-new Date())/864e5)} дн. <button class="chip" data-a="exdel:${x.id}">🗑</button></span></div>`).join('')}
<h2>⚙️ Виджеты главной и уведомления</h2><div class="card row wrap">${[['free','Окна'],['exam','Экзамен'],['pomo','Помодоро'],['tom','Завтра'],['prog','Прогресс']].map(([k,v])=>`<button class="chip${S.wd[k]?' on':''}" data-a="wd:${k}">${v}</button>`).join('')}<button class="chip${S.notif?' on':''}" data-a="notif">🔔 Уведомления</button></div>
<h2>Ближайшие сдачи</h2><div class="card">${up.length?up.map(x=>`<div class="row sp" style="margin:4px 0"><span>${esc(x.title)}</span><span class="mu">${x.due.slice(5,10).split('-').reverse().join('.')}</span></div>`).join(''):'<span class="mu">Нет горящих заданий</span>'}</div>
 <h2>Прогресс</h2><div class="card">${ST.map(([k,v])=>`<div class="row sp"><span>${v}</span><b>${S.hw.filter(x=>x.st==k).length}</b></div>`).join('')}</div>
 <h2>Данные</h2><div class="row wrap"><button class="g" data-a="exp">Экспорт JSON</button><label class="btn g" style="margin:0;color:var(--tx);border:1px solid var(--bd);background:var(--card)">Импорт<input id="imp" type="file" accept=".json" hidden></label></div>
 <div class="mu" style="margin-top:14px">Прототип: данные хранятся только в этом браузере.</div>`}
function render(){
 document.documentElement.dataset.theme=S.theme=='auto'?'':S.theme;
 $('#nav').innerHTML=[['home','🏠','Главная'],['sched','📅','Расписание'],['hw','📚','ДЗ'],['trk','🔥','Трекер'],['notes','📝','Заметки'],['more','⋯','Ещё']].map(([k,i,t])=>`<button class="${ui.tab==k?'on':''}" data-a="tab:${k}"><b>${i}</b>${t}</button>`).join('');
 $('#app').innerHTML={home,sched,hw:hwView,notes,more,search,files:filesV,tpl:tplV,trk:trkV,stat:statV,dg:dgV,quiz:quizV,cards:cardsV,wk:wkV,thm:thmV,shop:shopV,rnd:rndV}[ui.tab]()}
/* actions */
let fmt='w';
document.addEventListener('click',async ev=>{
 const el=ev.target.closest('[data-a]');if(!el)return;const[a,p,q]=el.dataset.a.split(':');
 if(a=='chk'){const n=S.notes.find(x=>x.id==ui.note);n.blocks[+p].c=el.checked;save();render();return}
 if(a=='tab'){ui.tab=p;ui.form=false;ui.note=null}
 else if(a=='day')ui.sel=el.dataset.a.slice(4);
 else if(a=='mp'){ui.cm--;if(ui.cm<0){ui.cm=11;ui.cy--}}
 else if(a=='mn'){ui.cm++;if(ui.cm>11){ui.cm=0;ui.cy++}}
 else if(a=='clrs'){if(await ask('Очистить расписание?')){S.events=[];save()}}
 else if(a=='newhw'){ui.tab='hw';ui.form=true;ui.errs={};fmt='w'}
 else if(a=='cancelhw')ui.form=false;
 else if(a=='fmt'){fmt=p;$('#fw').classList.toggle('on',p=='w');$('#fp').classList.toggle('on',p=='p');return}
 else if(a=='f')ui.f=p;
 else if(a=='st'){S.hw.find(x=>x.id==p).st=q;save()}
 else if(a=='del'){if(await ask('Удалить задание?')){S.hw=S.hw.filter(x=>x.id!=p);save()}}
 else if(a=='file'){try{const f=await fget(p);if(!f)return toast('Файл не найден');open(URL.createObjectURL(f),'_blank')}catch(e){toast('⚠ '+e.message)}return}
 else if(a=='savehw'){
  const sub=$('#f_sub').value,title=$('#f_title').value.trim();ui.errs={};
  if(!sub)ui.errs.sub='Выберите предмет';if(!title)ui.errs.title='Введите задание';
  if(ui.errs.sub||ui.errs.title){const v=[sub,title,$('#f_note').value,$('#f_due').value,$('#f_lid').value];ui.form=true;render();$('#f_sub').value=sub;$('#f_title').value=title;$('#f_note').value=v[2];$('#f_due').value=v[3];$('#f_lid').value=v[4];return}
  const files=[];try{for(const f of $('#f_files').files){const k=uid();await fput(k,f);files.push({k,n:f.name})}}catch(e){toast('⚠ Вложения не сохранены: '+e.message)}
  S.hw.push({id:uid(),sub,title,fmt,note:$('#f_note').value,lid:$('#f_lid').value,bound:(()=>{const e=allEv().find(z=>z.id==$('#f_lid').value);return e&&e.s==$('#f_due').value?1:0})(),due:$('#f_due').value,st:'todo',files,at:Date.now()});
  if(save()){toast('✓ Сохранено');ui.form=false}}
 else if(a=='wv')ui.wv=!ui.wv;
 else if(a=='wk'){const d=new Date(ui.sel+'T00:00');d.setDate(d.getDate()+(+p));ui.sel=ymd(d)}
 else if(a=='ed')ui.ed=p;else if(a=='eno')ui.ed=null;
 else if(a=='eok'){const dd=$('#e_d').value,s=dd+'T'+$('#e_s').value,e=dd+'T'+$('#e_e').value,sub=$('#e_sub').value.trim(),loc=$('#e_l').value;if(!sub||!dd||e<=s){toast('⚠ Проверьте предмет, дату и время');return}const m=S.manual.find(x=>x.id==ui.ed);if(ui.ed=='new')S.manual.push({id:uid(),s,e,sub,type:'',grp:'',loc});else if(m)Object.assign(m,{s,e,sub,loc});else S.ov[ui.ed]={s,e,sub,loc};if(save())toast('✓ Сохранено');ui.ed=null}
 else if(a=='ecan'){if(S.manual.some(x=>x.id==ui.ed))S.manual=S.manual.filter(x=>x.id!=ui.ed);else S.ov[ui.ed]={cancel:true};save();ui.ed=null}
 else if(a=='upd'){try{const r=await fetch(S.icsUrl);S.events=parseICS(await r.text());save();toast('✓ Обновлено')}catch(x){toast('⚠ В браузерном прототипе загрузка по ссылке заблокирована — в APK заработает')}}
 else if(a=='exadd'){const d=$('#ex_d').value,t=$('#ex_t').value.trim();if(!d||!t){toast('⚠ Укажите дату и описание');return}S.exams.push({id:uid(),sub:$('#ex_sub').value,t,d});if(save())toast('✓ Добавлено')}
 else if(a=='exdel'){S.exams=S.exams.filter(x=>x.id!=p);save()}
 else if(a=='wd'){S.wd[p]=S.wd[p]?0:1;save()}
 else if(a=='notif'){if(!S.notif&&window.Notification&&Notification.permission=='default')await Notification.requestPermission();S.notif=S.notif?0:1;save();toast(S.notif?'🔔 Включено (пока приложение открыто)':'Выключено')}
 else if(a=='pomo')ui.pomo=ui.pomo?null:{end:Date.now()+25*6e4,b:0};
 else if(a=='onote'){ui.tab='notes';ui.note=p}
 else if(a=='newnote'){const n={id:uid(),title:'',blocks:[{t:'t',x:'',c:0}]};S.notes.unshift(n);save();ui.tab='notes';ui.note=n.id}
 else if(a=='open')ui.note=p;
 else if(a=='nback')ui.note=null;
 else if(a=='ndel'){if(await ask('Удалить заметку?')){S.notes=S.notes.filter(x=>x.id!=ui.note);ui.note=null;save()}}
 else if(a=='add'){S.notes.find(x=>x.id==ui.note).blocks.push({t:p,x:'',c:0});save();render();const i=document.querySelectorAll('#blks input[data-i]');i[i.length-1]?.focus();return}
 else if(a=='rm'){const n=S.notes.find(x=>x.id==ui.note);n.blocks.splice(+p,1);if(!n.blocks.length)n.blocks.push({t:'t',x:'',c:0});save()}
 else if(a=='exp'){const u=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));const l=document.createElement('a');l.href=u;l.download='planner.json';l.click();return}
 render()});
document.addEventListener('input',e=>{const t=e.target;
 if(t.dataset.i!==undefined){S.notes.find(x=>x.id==ui.note).blocks[+t.dataset.i].x=t.value;save()}
 else if(t.id=='ntitle'){S.notes.find(x=>x.id==ui.note).title=t.value;save()}
 else if(t.id=='pname'){S.profile.name=t.value;save()}
 else if(t.id=='iurl'){S.icsUrl=t.value;save()}
 else if(t.id=='q'){ui.q=t.value;$('#res').innerHTML=resH()}});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.dataset.i!==undefined){e.preventDefault();const n=S.notes.find(x=>x.id==ui.note),i=+e.target.dataset.i,t=n.blocks[i].t;n.blocks.splice(i+1,0,{t:['h1','h2'].includes(t)?'t':t,x:'',c:0});save();render();document.querySelectorAll('#blks input[data-i]')[i+1]?.focus()}});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.id=='theme'){S.theme=t.value;save();render()}
 else if(t.id=='ics'&&t.files[0]){try{const ev=parseICS(await t.files[0].text());if(!ev.length)return toast('⚠ В файле нет занятий');S.events=ev;
   const f=ev.map(x=>x.s).sort()[0];ui.cm=+f.slice(5,7)-1;ui.cy=+f.slice(0,4);
   const sub=[...new Set(ev.map(x=>x.sub))].filter(s=>!/Адаптац/.test(s));S.subj=[...new Set([...S.subj,...sub])];
   if(save())toast('✓ Загружено занятий: '+ev.length);render()}catch(x){toast('⚠ '+x.message)}}
 else if(t.id=='imp'&&t.files[0]){try{S=Object.assign(S,JSON.parse(await t.files[0].text()));save();render();toast('✓ Импортировано')}catch(x){toast('⚠ Не тот файл')}}});
setInterval(()=>{const n=new Date(),c=$('#clk');if(n.getSeconds()==0)remind(n);const pe=$('#pm');if(ui.pomo){if(Date.now()>=ui.pomo.end){if(!ui.pomo.b){S.pomoN=(S.pomoN||0)+1;save();note('🍅 Фокус окончен, перерыв 5 мин');ui.pomo={end:Date.now()+3e5,b:1}}else{note('Перерыв окончен');ui.pomo=null}render()}else if(pe)pe.textContent=cd(ui.pomo.end-Date.now())}if(c)c.textContent=n.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
if(ui.tab!='home')return;const h=$('#hero');
if(h&&h.dataset.e){const s=new Date(h.dataset.s),e=new Date(h.dataset.e);if(n>=e){render();return}$('#cd').textContent=cd(e-n);$('#pb').style.width=Math.min(100,(n-s)/(e-s)*100)+'%'}
else if(n.getSeconds()==0)render()},1000);
