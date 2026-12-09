/* ===== Обновление: шаблоны заметок · ДЗ с пары · автокопии · настройка главной и оформления ===== */
window.BUILD='2026-12-09 · v10 · Кинозал: фильмы, сериалы, книги, автопоиск TMDB и Open Library, '+'Быстрый ИИ, расписание, ИИ-помощник, История, Облако';
(function(){
const st=document.createElement('style');st.textContent=`
.tplb{width:100%;text-align:left;margin:6px 0;display:flex;gap:10px;align-items:center}.tplb .tx2{flex:1;min-width:0}.tplb small{display:block;opacity:.65;font-size:12px}
.hbar{position:sticky;top:6px;z-index:30;margin:8px 0;padding:12px;border-radius:18px;background:#14172bf2;border:1px solid #8f7bff66;box-shadow:0 10px 30px #0008;backdrop-filter:blur(8px)}
.hbar .sw{display:inline-block;width:30px;height:30px;border-radius:50%;margin:4px 6px 0 0;border:2px solid #ffffff44}.hbar .sw.on{border-color:#fff;box-shadow:0 0 0 3px #ffffff33}
.hed{position:absolute;right:8px;top:8px;display:flex;gap:6px;z-index:20}.hed button{width:38px;height:38px;padding:0;border-radius:12px;font-size:16px;background:#14172bee;border:1px solid #ffffff33;color:#fff}
.hed .lb{align-self:center;font-size:11px;opacity:.8;padding:2px 6px;border-radius:8px;background:#14172bee;max-width:92px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hmode>div{position:relative}.hmode .hoff{opacity:.38;filter:grayscale(.6)}.hmode>div.hk{outline:1px dashed #8f7bff77;outline-offset:3px;border-radius:18px}
.hsm{max-height:84px;overflow:hidden;position:relative}.hsm::after{content:"";position:absolute;left:0;right:0;bottom:0;height:32px;background:linear-gradient(transparent,var(--bg,#0f1226));pointer-events:none}
#tod{position:fixed;inset:0;z-index:-1;pointer-events:none;transition:background 2s}`;
document.head.appendChild(st);
const $a=()=>document.getElementById('app');
const sheet=h=>{const m=document.createElement('div');m.className='bm';m.innerHTML=`<div>${h}</div>`;document.body.appendChild(m);m.onclick=e=>{if(e.target===m)m.remove()};return m};
const cl=o=>JSON.parse(JSON.stringify(o));
/* ================= ШАБЛОНЫ ЗАМЕТОК ================= */
const B=(t,x='')=>({t,x,c:0,l:0});
const TPL=[
 {id:'lec',n:'📘 Конспект лекции',d:'Тема, главное, термины, вопросы, вывод',b:[B('h1','Тема лекции'),B('t','Предмет · дата · преподаватель'),B('h2','Главное'),B('ul'),B('h2','Термины и определения'),B('ul'),B('h2','Вопросы к преподавателю'),B('td'),B('h2','Вывод'),B('t')]},
 {id:'chk',n:'✅ Чек-лист',d:'Пять пунктов с галочками',b:[B('h1','Чек-лист'),B('td'),B('td'),B('td'),B('td'),B('td')]},
 {id:'day',n:'🌙 Дневник дня',d:'Настроение, итоги, что улучшить',b:[B('h1','Дневник дня'),B('co','Настроение: '),B('h2','Как прошёл день'),B('t'),B('h2','Что получилось'),B('ul'),B('h2','Что улучшить'),B('ul'),B('h2','За что благодарен'),B('t')]},
 {id:'prj',n:'🚀 План проекта',d:'Цель, этапы, сроки, ресурсы, риски',b:[B('h1','План проекта'),B('co','Цель: '),B('h2','Этапы'),B('td'),B('td'),B('td'),B('td'),B('h2','Сроки'),B('ul'),B('h2','Ресурсы'),B('ul'),B('h2','Риски'),B('ul')]}];
function putBlocks(bl){const n=NN();if(!n)return;let arr=n.blocks,at=arr.length;
 try{if(window.__lp!=null){const[a,i]=ga(n,window.__lp);if(a&&a[i]){arr=a;at=i+1}}}catch(_){}
 arr.splice(at,0,...cl(bl));save();render();toast('Шаблон вставлен')}
window.tplOpen=function(){S.ntpl=S.ntpl||[];const n=NN();
 const row=(t,own)=>`<div class="row" style="gap:6px"><button class="g tplb" data-tp="${t.id}"><span class="tx2"><b>${esc(t.n)}</b><small>${esc(t.d||(t.b.length+' блоков'))}</small></span></button>${own?`<button class="g sm" data-tpx="${t.id}">🗑</button>`:''}</div>`;
 const m=sheet(`<div class="row sp"><b>📋 Шаблоны заметок</b><button class="g sm" data-x="1">✕</button></div><div class="mu" style="margin:4px 0 8px">Выбери шаблон — он вставится в текущую заметку после выбранного блока.</div>${TPL.map(t=>row(t,0)).join('')}${S.ntpl.length?`<div class="mu" style="margin-top:10px">Мои шаблоны</div>${S.ntpl.map(t=>row({id:t.id,n:'⭐ '+t.n,b:t.b},1)).join('')}`:''}<div style="margin-top:12px;border-top:1px solid #ffffff22;padding-top:10px"><b>Сохранить эту заметку как шаблон</b><div class="row" style="margin-top:6px"><input id="tpn" type="text" placeholder="Название шаблона" value="${esc((n&&n.title)||'')}" style="flex:1"><button class="g" data-tps="1">💾</button></div></div>`);
 m.addEventListener('click',e=>{const t=e.target;if(t.closest('[data-x]'))return m.remove();
  const p=t.closest('[data-tp]');if(p){const id=p.dataset.tp,x=TPL.find(z=>z.id==id)||S.ntpl.find(z=>z.id==id);if(x){m.remove();putBlocks(x.b)}return}
  const d=t.closest('[data-tpx]');if(d){S.ntpl=S.ntpl.filter(z=>z.id!=d.dataset.tpx);save();m.remove();window.tplOpen();return}
  if(t.closest('[data-tps]')){const nm=m.querySelector('#tpn').value.trim()||'Мой шаблон';const nn=NN();if(!nn)return;S.ntpl.push({id:uid(),n:nm,b:cl(nn.blocks),d:nn.blocks.length+' блоков'});save();m.remove();toast('Шаблон «'+nm+'» сохранён')}})};
/* ================= ДЗ С ПАРЫ ================= */
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-hwq]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();
 const ev=allEv().find(z=>String(z.id)==b.dataset.hwq);if(!ev)return;
 const nx=allEv().filter(z=>z.sub==ev.sub&&z.s>ev.s).sort((x,y)=>x.s<y.s?-1:1)[0];
 let due;if(nx)due=nx.s;else{const d=new Date(Date.now()+7*864e5);due=ymd(d)+'T'+hm(ev.s)}
 const o={id:uid(),sub:ev.sub,title:'Задание',fmt:'w',note:'',lid:ev.id,bound:0,due,st:'todo',files:[],at:Date.now()};S.hw.push(o);save();
 toast('✓ ДЗ по «'+ev.sub+'» · до '+due.slice(8,10)+'.'+due.slice(5,7));
 ui.tab='hw';ui.note=null;ui.form=false;ui.hwo=o.id;render();scrollTo(0,0)},true);
/* ================= АВТОКОПИИ ================= */
const isNat=()=>typeof NAT!='undefined'&&NAT;
async function autoBak(){if(!isNat())return null;const{Filesystem}=Capacitor.Plugins,nm='planner-auto-'+ymd(new Date())+'.json';
 await Filesystem.writeFile({path:'PlannerBackups/'+nm,data:JSON.stringify(S),directory:'EXTERNAL',encoding:'utf8',recursive:true});
 try{const l=await Filesystem.readdir({path:'PlannerBackups',directory:'EXTERNAL'}),fs=(l.files||[]).map(f=>f.name||f).filter(n=>/^planner-auto-/.test(n)).sort();while(fs.length>4)await Filesystem.deleteFile({path:'PlannerBackups/'+fs.shift(),directory:'EXTERNAL'})}catch(_){}
 S.lastAuto=Date.now();save();return nm}
async function runAuto(manual){try{if(!isNat()){if(manual){const u=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='planner-'+ymd(new Date())+'.json';a.click();S.lastAuto=Date.now();save()}return}
 const n=await autoBak();if(n){toast('💾 Копия сохранена: '+n);if(ui.tab=='more')render()}}catch(e){toast('⚠ Автокопия не вышла: '+(e.message||e))}}
function dueAuto(){return isNat()&&S.autoBak!==false&&(!S.lastAuto||Date.now()-S.lastAuto>7*864e5)}
setTimeout(()=>{if(dueAuto())runAuto(false)},4000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&dueAuto())runAuto(false)});
const fmtD=t=>{const d=new Date(t);return d.toLocaleDateString('ru')+' '+d.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})};
function moreCards(){return`<div class="card" data-u35="1"><b>💾 Резервные копии</b><div class="mu" style="margin:4px 0 8px">${isNat()?'Раз в неделю копия сама сохраняется в файл (хранятся 4 последние). ':'В браузере копию можно скачать вручную. '}Последняя: ${S.lastAuto?fmtD(S.lastAuto):'ещё не было'}</div><div class="row wrap"><button class="chip${S.autoBak===false?'':' on'}" data-u35="abt">Автокопии: ${S.autoBak===false?'выкл':'вкл'}</button><button class="chip" data-u35="abn">💾 Сделать сейчас</button><button class="chip" data-u35="abs">📤 Отправить файл</button></div></div><div class="card" data-u35="1"><b>🧱 Колонки в заметках</b><div class="mu" style="margin:4px 0 8px">Колонок больше нет. Если где-то остались — разъедини; перед этим делается копия.</div><div class="row wrap"><button class="chip" data-u35="col">Разъединить колонки</button><button class="chip" data-u35="colu">↩ Вернуть как было</button></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-u35]');if(!b||!b.dataset.u35||b.dataset.u35=='1')return;e.stopImmediatePropagation();e.preventDefault();const k=b.dataset.u35;
 if(k=='abt'){S.autoBak=S.autoBak===false;save();render()}
 else if(k=='abn')runAuto(true).then(()=>{if(!isNat())render()});
 else if(k=='abs'){window.exportAll?exportAll().catch(x=>toast('⚠ '+(x.message||x))):toast('Экспорт недоступен')}
 else if(k=='col')window.splitCols&&splitCols(true);
 else if(k=='colu')window.restoreCols&&restoreCols()},true);
/* ================= ГЛАВНАЯ: порядок · скрытие · размер · оформление ================= */
const ACC=['#5b5bf0','#ff7a59','#22c97b','#ff5e9c','#ffb02e','#3ad1ff'];
const keyOf=el=>{const c=el.cloneNode(true);c.querySelectorAll('.hed').forEach(x=>x.remove());return c.textContent.replace(/[^A-Za-zА-Яа-яЁё]/g,'').slice(0,14)||('b'+[...el.parentNode.children].indexOf(el))};
const lab=el=>{const t=el.querySelector('b,h2,h3');return(t?t.textContent:el.textContent).replace(/\s+/g,' ').trim().slice(0,22)};
const cfg=()=>(S.hc=Object.assign({o:[],h:{},s:{}},S.hc));
function kids(){const app=$a();return[...app.children].filter((c,i)=>i>=2&&!c.querySelector(':scope>button[data-he]')&&!c.matches('[data-hbar]'))}
function homeApply(){const app=$a();if(!app||ui.tab!='home')return;const c=cfg(),ed=!!ui.hed,ks=kids();
 const keys=ks.map(keyOf),known=keys.filter(k=>c.o.includes(k)),sorted=[...known].sort((a,b)=>c.o.indexOf(a)-c.o.indexOf(b));
 const order=keys.map(k=>known.includes(k)?sorted[known.indexOf(k)]:k);
 const byKey={};ks.forEach((el,i)=>byKey[keys[i]]=el);
 const anchor=app.querySelector(':scope>div>button[data-he]')?.parentElement||null;
 order.forEach(k=>app.insertBefore(byKey[k],anchor));
 if(ed)app.classList.add('hmode');else app.classList.remove('hmode');
 order.forEach((k,i)=>{const el=byKey[k];el.querySelectorAll(':scope>.hed').forEach(x=>x.remove());
  el.style.display='';el.classList.remove('hoff','hsm','hk');
  if(c.s[k])el.classList.add('hsm');
  if(c.h[k]){if(ed)el.classList.add('hoff');else el.style.display='none'}
  if(ed){el.classList.add('hk');el.insertAdjacentHTML('afterbegin',`<div class="hed"><span class="lb">${esc(lab(el))}</span><button data-hc="up:${k}">▲</button><button data-hc="dn:${k}">▼</button><button data-hc="eye:${k}">${c.h[k]?'🚫':'👁'}</button><button data-hc="sz:${k}">${c.s[k]?'⤢':'⤡'}</button></div>`)}});
 if(ed&&!app.querySelector('[data-hbar]'))app.children[1].insertAdjacentHTML('afterend',`<div class="hbar" data-hbar="1"><div class="row sp"><b>✏️ Настройка главной</b><span><button class="g sm" data-hc="reset">Сбросить</button> <button data-hc="done">Готово</button></span></div><div class="mu" style="margin:6px 0 2px">Блоки: ▲▼ — порядок, 👁 — скрыть, ⤡ — сжать</div><div class="mu" style="margin-top:8px">Цвет акцента</div><div>${ACC.map(a=>`<span class="sw${(S.accent||ACC[0])==a?' on':''}" style="background:${a}" data-hc="acc:${a}"></span>`).join('')}</div><div class="row wrap" style="margin-top:8px"><button class="chip${S.tod===false?'':' on'}" data-hc="tod">🌅 Оформление по времени суток</button>${[['free','Окна'],['exam','Экзамен'],['pomo','Помодоро'],['tom','Завтра'],['prog','Прогресс']].map(([k,v])=>`<button class="chip${S.wd[k]?' on':''}" data-a="wd:${k}">${v}</button>`).join('')}</div></div>`)}
document.addEventListener('click',e=>{
 const he=e.target.closest?.('button[data-he]');if(he){e.stopImmediatePropagation();e.preventDefault();ui.hed=true;render();return}
 const h=e.target.closest?.('[data-hc]');if(!h)return;e.stopImmediatePropagation();e.preventDefault();
 const[a,k]=[h.dataset.hc.split(':')[0],h.dataset.hc.slice(h.dataset.hc.indexOf(':')+1)],c=cfg();
 if(a=='done'){ui.hed=false}
 else if(a=='reset'){S.hc={o:[],h:{},s:{}};S.accent=null;S.tod=true}
 else if(a=='acc'){S.accent=k}
 else if(a=='tod'){S.tod=S.tod===false}
 else{const keys=kids().map(keyOf);let o=c.o.filter(x=>keys.includes(x));keys.forEach(x=>{if(!o.includes(x))o.push(x)});
  // порядок хранится в порядке DOM: берём текущий порядок как основу
  o=keys;const i=o.indexOf(k);
  if(a=='up'&&i>0)[o[i-1],o[i]]=[o[i],o[i-1]];
  if(a=='dn'&&i>=0&&i<o.length-1)[o[i+1],o[i]]=[o[i],o[i+1]];
  if(a=='eye'){c.h[k]=!c.h[k];if(!c.h[k])delete c.h[k]}
  if(a=='sz'){c.s[k]=!c.s[k];if(!c.s[k])delete c.s[k]}
  c.o=o}
 save();render();if(a=='up'||a=='dn'){setTimeout(()=>{const el=document.querySelector('.hed [data-hc="'+h.dataset.hc+'"]');el&&el.scrollIntoView({block:'center',behavior:'smooth'})},30)}},true);
/* оформление: акцент и время суток */
const tod=document.createElement('div');tod.id='tod';document.body.prepend(tod);
function theme(){document.documentElement.style.setProperty('--ac',S.accent||ACC[0]);
 const h=new Date().getHours();let bg='transparent';
 if(S.tod!==false)bg=h>=5&&h<11?'radial-gradient(90% 55% at 20% 0%,#ffb86b30,transparent 70%)':h>=11&&h<17?'radial-gradient(90% 50% at 80% 0%,#6bd0ff1a,transparent 70%)':h>=17&&h<22?'radial-gradient(90% 55% at 80% 0%,#c06bff33,transparent 70%),radial-gradient(70% 40% at 0% 100%,#ff5e7e22,transparent 70%)':'linear-gradient(#05081a99,#05081a55)';
 tod.style.background=bg}
setInterval(theme,600000);
/* обёртка рендера */
const _r=render;render=function(){const r=_r.apply(this,arguments);try{theme();
 if(ui.tab=='home')homeApply();
 if(ui.tab=='more'){const app=$a();if(app&&!app.querySelector('[data-u35="1"]'))app.children[0].insertAdjacentHTML('afterend',moreCards())}
 }catch(e){}return r};
try{theme()}catch(e){}
})();
