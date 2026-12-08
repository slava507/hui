/* ===== 41: расписание по ссылке на календарь (.ics). Само скачивается и обновляется, когда есть интернет.
   Без интернета ничего не происходит и старое расписание остаётся как было. ===== */
(function(){
const HDR={'User-Agent':'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36','Accept':'text/calendar,text/plain,text/html;q=0.9,*/*;q=0.8','Accept-Language':'ru-RU,ru;q=0.9,en;q=0.5'};
const SK='pl_sched';let ST={};try{ST=JSON.parse(localStorage.getItem(SK)||'{}')}catch(e){}
const keepST=()=>{try{localStorage.setItem(SK,JSON.stringify(ST))}catch(e){}};
function H(s){let a=5381,b=52711;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=(a*33)^c;b=(b*33)^c}return(a>>>0).toString(36)+(b>>>0).toString(36)+s.length}
const pad=n=>String(n).padStart(2,'0');
const norm=u=>{u=String(u||'').trim().replace(/^webcal:/i,'https:');return/^https?:\/\//i.test(u)?u:''};

/* более терпимый разбор .ics: время в UTC (Z) переводится в местное, у занятий всегда стабильный id, отменённые помечаются */
function parse(txt){
 const L=String(txt).replace(/\r?\n[ \t]/g,'').split(/\r?\n/),ev=[];let c=null;
 const dt=v=>{const m=v.match(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)?(Z)?/);if(!m)return null;
  if(m[7]){const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5]));return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes())}
  return m[1]+'-'+m[2]+'-'+m[3]+'T'+m[4]+':'+m[5]};
 const un=v=>v.replace(/\\[nN]/g,'\n').replace(/\\,/g,',').replace(/\\;/g,';').replace(/\\\\/g,'\\');
 for(const l of L){
  if(l=='BEGIN:VEVENT')c={};
  else if(l=='END:VEVENT'){if(c&&c.s&&c.e)ev.push(c);c=null}
  else if(c){const i=l.indexOf(':');if(i<0)continue;const k=l.slice(0,i).split(';')[0].toUpperCase(),v=l.slice(i+1);
   if(k=='DTSTART')c.s=dt(v);else if(k=='DTEND')c.e=dt(v);else if(k=='SUMMARY')c.raw=un(v);else if(k=='LOCATION')c.loc=un(v);
   else if(k=='UID')c.id=v;else if(k=='DESCRIPTION')c.desc=un(v);else if(k=='STATUS'&&/CANCEL/i.test(v))c.cancel=true}}
 const seen=new Set;
 return ev.map(e=>{const m=(e.raw||'').match(/^(?:\[(\d)\]\s*)?(?:(ПЗ|Лекция|ЛР|ВУД)\s*:\s*)?(.*)$/);
  let id=e.id||('ics_'+H(e.s+'|'+(e.raw||'')+'|'+(e.loc||'')));if(seen.has(id))id=id+'#'+e.s;seen.add(id);
  const o={id,s:e.s,e:e.e,sub:((m&&m[3])||e.raw||'').trim(),type:(m&&m[2])||'',grp:(m&&m[1])||'',loc:e.loc||'',desc:e.desc||''};if(e.cancel)o.cancel=true;return o})}
window.parseICS=parse;

/* ---- скачивание: пробуем несколько способов подряд ---- */
async function once(url,log,okf){okf=okf||(x=>/BEGIN:VCALENDAR/.test(x));
 const tries=[],P=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.CapacitorHttp;
 if(P)tries.push(['приложение',async()=>{const r=await P.get({url,headers:HDR,responseType:'text',connectTimeout:15000,readTimeout:25000});const h=r.headers||{};return{status:r.status,type:h['Content-Type']||h['content-type']||'',text:typeof r.data=='string'?r.data:(r.data==null?'':JSON.stringify(r.data))}}]);
 tries.push(['браузер',async()=>{const f=window.CapacitorWebFetch||window.fetch,r=await f(url,{headers:{Accept:'text/calendar,text/plain,*/*'}});return{status:r.status,type:r.headers.get('content-type')||'',text:await r.text()}}]);
 const ca=window.cloudApi;
 if(ca&&ca.ok())tries.push(['через облако',async()=>{const r=await ca.api('/functions/v1/sched?url='+encodeURIComponent(url),{},35000);return{status:r.status,type:r.headers.get('content-type')||'',text:await r.text()}}]);
 let html=null;
 for(const[via,f]of tries){
  try{const r=await f(),text=r.text||'';log.push({via,status:r.status,type:r.type,len:text.length,head:text.slice(0,160)});
   if(okf(text))return{text};
   if(!html&&/<html|<!doctype/i.test(text))html=text}
  catch(e){log.push({via,err:String(e&&e.message||e)})}}
 return{html}}
async function fetchText(url,log,okf){const r=await once(url,log,okf);return r.text||null}
async function fetchICS(url,log){
 let r=await once(url,log);if(r.text)return r.text;
 /* вместо файла пришла страница — ищем в ней ссылку на календарь и идём по ней один раз */
 const m=r.html&&r.html.match(/(?:webcal|https?):\/\/[^"'\s<>]+(?:\.ics|\/calendar\/)[^"'\s<>]*/i);
 if(m){const u2=norm(m[0]);if(u2&&u2!==url){log.push({via:'ссылка на странице',url:u2});r=await once(u2,log);if(r.text)return r.text}}
 return null}


/* ---- второй источник: зеркало sevsu.su (API /api/schedule?group=…&week=N) ---- */
const MBASE='https://sevsu.su/',WEEK=7*864e5;
const BELLS={1:['08:30','10:00'],2:['10:10','11:40'],3:['11:50','13:20'],4:['14:00','15:30'],5:['15:40','17:10'],6:['17:20','18:50'],7:['19:00','20:30'],8:['20:40','22:10']};
const LTYPE=['Лекция','ЛР','ПЗ'];
const isJSON=x=>/^\s*[{\[]/.test(x);
const utc=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());
const dstr=ms=>{const d=new Date(ms);return d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate())};
async function semStartFromSite(log){const html=await fetchText(MBASE,log,x=>/semStart/.test(x));if(!html)return null;
 const m=html.match(/\bsemStart\s*=\s*new Date\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)/);return m?Date.UTC(+m[1],+m[2],+m[3]):null}
function mapLesson(l){const n=Number(l.n),b=BELLS[n];if(!b||!l.date)return null;const sg=l.subgroup&&String(l.subgroup)!=='0'?String(l.subgroup):'';
 return{id:'su_'+l.date+'_'+n+'_'+(sg||0)+'_'+H(String(l.lesson||'')),s:l.date+'T'+b[0],e:l.date+'T'+b[1],sub:String(l.lesson||'').trim(),type:LTYPE[l.type]||'',grp:sg,loc:String(l.location||'').trim(),desc:String(l.teacher||'').trim(),teacher:String(l.teacher||'').trim()}}
async function loadMirror(group,log){
 const today=new Date();let start=(utc(today)<Date.UTC(2027,0,1))?Date.UTC(2026,7,31):null,reread=false;
 for(let attempt=0;attempt<2;attempt++){
  if(start==null){start=await semStartFromSite(log);if(start==null){log.push({via:'sevsu.su',err:'не нашёл дату начала семестра на главной странице'});return null}reread=true}
  const cur=Math.floor((utc(today)-start)/WEEK)+1,w0=Math.max(1,cur-1),w1=Math.max(w0,cur+6),weeks=[];for(let w=w0;w<=w1;w++)weeks.push(w);
  const res=await Promise.all(weeks.map(async w=>{
   const url=MBASE+'api/schedule?'+new URLSearchParams({group,week:String(w)}),txt=await fetchText(url,log,isJSON);if(!txt)return{w,err:'нет ответа'};
   let j;try{j=JSON.parse(txt)}catch(e){return{w,err:'не JSON'}}
   if(!j||j.ok!==true||!Array.isArray(j.schedule))return{w,err:String(j&&(j.error||j.message)||'ответ без расписания')};
   if(String(j.group_name||'').toLowerCase()!==group.toLowerCase())return{w,err:'вернулась другая группа: '+j.group_name};
   return{w,lessons:j.schedule}}));
  const bad=res.filter(r=>r.err);if(bad.length){log.push({via:'sevsu.su',err:'неделя '+bad[0].w+': '+bad[0].err+(bad.length>1?' (и ещё '+(bad.length-1)+')':'')});if(bad.length==res.length)return null}
  const okR=res.filter(r=>r.lessons),outside=okR.some(r=>{const ws=start+(r.w-1)*WEEK;return r.lessons.some(l=>{const d=Date.parse(l.date);return d<ws||d>=ws+WEEK})});
  if(outside&&!reread){start=null;continue}
  if(outside){log.push({via:'sevsu.su',err:'даты занятий не совпали с неделями'});return null}
  const ev=[];for(const r of okR)for(const l of r.lessons){const e=mapLesson(l);if(e)ev.push(e)}
  ev.sort((a,b)=>a.s<b.s?-1:a.s>b.s?1:0);
  log.push({via:'sevsu.su',info:'группа '+group+', недели '+w0+'–'+w1+', занятий '+ev.length});
  return{ev,from:dstr(start+(w0-1)*WEEK),to:dstr(start+w1*WEEK-1)}}
 return null}

/* ---- что изменилось в будущих занятиях ---- */
function diff(old,nw){const today=ymd(new Date()),f=a=>a.filter(e=>e.s.slice(0,10)>=today),o=new Map(f(old).map(e=>[e.id,e])),n=new Map(f(nw).map(e=>[e.id,e]));
 const add=[],del=[],chg=[],key=e=>[e.s,e.e,e.sub,e.loc,!!e.cancel].join('|'),lab=e=>e.s.slice(8,10)+'.'+e.s.slice(5,7)+' '+e.s.slice(11,16)+' '+e.sub;
 for(const[id,e]of n){if(!o.has(id))add.push(e);else if(key(o.get(id))!==key(e))chg.push(e)}
 for(const[id,e]of o)if(!n.has(id))del.push(e);
 const total=add.length+del.length+chg.length,parts=[];
 if(add.length)parts.push('+'+add.length);if(del.length)parts.push('−'+del.length);if(chg.length)parts.push('изменено '+chg.length);
 const ex=[...add.map(e=>'+ '+lab(e)),...chg.map(e=>'~ '+lab(e)),...del.map(e=>'− '+lab(e))].slice(0,4);
 return{total,text:parts.join(', '),ex}}

let busy=0,lastTry=0;
const SRC={ics:'календарь',mirror:'sevsu.su'};
async function run(manual){
 const mode=S.schedSrc||'auto',url=norm(S.icsUrl),group=String(S.mirrorGroup||'').trim();
 const order=[];if((mode=='auto'||mode=='ics')&&url)order.push('ics');if((mode=='auto'||mode=='mirror')&&group)order.push('mirror');
 if(!order.length){if(manual)toast('Сначала укажи ссылку на календарь или группу');return false}
 if(busy)return false;
 if(!manual&&(Date.now()-(ST.ok||0)<20*60e3||Date.now()-lastTry<30e3))return false;
 busy=1;lastTry=Date.now();const log=[];ST.err='';
 try{
  let got=null,src='';
  for(const s of order){
   if(s=='ics'){const txt=await fetchICS(url,log);if(txt){const ev=parse(txt);if(ev.length){got={ev,all:true,txt};src='ics';break}log.push({via:'календарь',err:'в файле нет занятий'});ST.sample=txt.slice(0,500)}}
   else{const m=await loadMirror(group,log);if(m&&m.ev.length){got=Object.assign({all:false},m);src='mirror';break}}}
  ST.log=log;
  if(!got){ST.err='Не удалось получить расписание ни из одного источника';keepST();if(manual)toast('⚠ Не удалось загрузить расписание. Нажми «Проверка» в карточке');return false}
  const old=Array.isArray(S.events)?S.events:[];
  let nw=got.ev;
  if(!got.all)nw=old.filter(e=>{const d=e.s.slice(0,10);return d<got.from||d>got.to}).concat(got.ev).sort((a,b)=>a.s<b.s?-1:a.s>b.s?1:0);
  const d=diff(old,nw),hash=H(JSON.stringify(nw.map(e=>[e.id,e.s,e.e,e.sub,e.loc,!!e.cancel])));
  S.events=nw;S.icsAt=Date.now();ST.n=nw.length;ST.ok=Date.now();ST.hash=hash;ST.src=src;
  if(d.total&&old.length){ST.change=d;ST.changeAt=Date.now();toast('📅 Расписание обновилось: '+d.text)}
  else if(manual)toast('✓ Расписание актуально ('+SRC[src]+'), занятий: '+nw.length);
  keepST();if(d.total||!old.length||old.length!==nw.length){try{save()}catch(e){}try{render()}catch(e){}}
  return true}
 catch(e){ST.err=String(e&&e.message||e);keepST();return false}
 finally{busy=0;redraw()}}
window.autoUpd=()=>run(false);
window.scheduleSync=run;

/* ---- карточка в «Ещё» и окна ---- */
const fmt=t=>{const d=new Date(t);return pad(d.getDate())+'.'+pad(d.getMonth()+1)+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
const redraw=()=>{try{if(ui.tab=='more'&&!(document.activeElement&&/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)))render()}catch(e){}};
function card(){const url=norm(S.icsUrl),group=String(S.mirrorGroup||'').trim(),mode=S.schedSrc||'auto';
 if(!url&&!group)return`<div class="card" data-scw="1"><b>📅 Расписание само</b><div class="mu" style="margin:4px 0 8px">Укажи ссылку на календарь или группу с sevsu.su, и приложение будет само обновлять расписание, когда есть интернет.</div><div class="row wrap"><button class="chip on" data-sc="link">⚙ Настроить</button></div></div>`;
 const ch=ST.change&&ST.changeAt?`<br>Последнее изменение (${fmt(ST.changeAt)}): ${esc(ST.change.text)}`:'';
 const src=ST.src?' · источник: '+SRC[ST.src]:'';
 return`<div class="card" data-scw="1"><b>📅 Расписание само</b><div class="mu" style="margin:4px 0 8px">${ST.ok?'Обновлено: '+fmt(ST.ok)+' · занятий: '+(ST.n||0)+src:'Ещё не загружалось'}${group?'<br>Группа: '+esc(group):''}${ch}${ST.err?'<br><span style="color:var(--er)">⚠ '+esc(ST.err)+'</span>':''}</div><div class="row wrap"><button class="chip" data-sc="now">🔄 Обновить</button><button class="chip" data-sc="link">⚙ Источник</button><button class="chip" data-sc="diag">🩺 Проверка</button></div></div>`}
function overlay(html){const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;background:#000a;z-index:40;display:flex;align-items:center;justify-content:center;padding:16px';d.innerHTML='<div class="card" style="max-width:420px;width:100%;margin:0;max-height:88vh;overflow:auto">'+html+'</div>';document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d)d.remove()});return d}
function linkModal(){
 const d=overlay('<b>⚙ Источник расписания</b><div class="mu" style="margin:6px 0 4px">Группа на sevsu.su (как на сайте, например ПОфк/б-26-1-о)</div><input id="sc_g" type="text" placeholder="ПОфк/б-26-1-о" style="width:100%;margin-bottom:8px"><div class="mu" style="margin:0 0 4px">Ссылка на календарь (необязательно, на сайте расписания: Настройки → «Получить ссылку на календарь»)</div><input id="sc_u" type="url" placeholder="https://schedule.sevsu.ru/calendar/group/…" style="width:100%;margin-bottom:8px"><div class="mu" style="margin:0 0 4px">Откуда брать</div><div class="row wrap" style="margin-bottom:10px"><button class="chip" data-mode="auto">Авто</button><button class="chip" data-mode="ics">Только календарь</button><button class="chip" data-mode="mirror">Только sevsu.su</button></div><div class="mu" style="margin-bottom:8px">«Авто»: сначала календарь, если он не открылся, то sevsu.su.</div><div class="row"><button data-m="ok" style="flex:1">Сохранить и загрузить</button><button class="g" data-m="x" style="flex:1">Отмена</button></div>');
 const g=d.querySelector('#sc_g'),u=d.querySelector('#sc_u');g.value=S.mirrorGroup||'';u.value=S.icsUrl||'';let mode=S.schedSrc||'auto';
 const paint=()=>d.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('on',b.dataset.mode==mode));paint();
 d.addEventListener('click',async e=>{const mb=e.target.closest('[data-mode]');if(mb){mode=mb.dataset.mode;paint();return}
  const b=e.target.closest('[data-m]');if(!b)return;if(b.dataset.m=='x')return d.remove();
  const gv=g.value.trim(),uv=u.value.trim(),un=norm(uv);
  if(uv&&!un){toast('⚠ Ссылка должна начинаться с https://');return}
  if(!gv&&!un){toast('⚠ Укажи группу или ссылку');return}
  if(mode=='ics'&&!un){toast('⚠ Для режима «Только календарь» нужна ссылка');return}
  if(mode=='mirror'&&!gv){toast('⚠ Для режима «Только sevsu.su» нужна группа');return}
  try{document.activeElement.blur()}catch(x){}
  S.mirrorGroup=gv;S.icsUrl=un;S.schedSrc=mode;S.icsAt=0;ST.ok=0;lastTry=0;try{save()}catch(x){}d.remove();toast('Загружаю расписание…');await run(true);redraw()})}
async function diagModal(){const d=overlay('<b>🩺 Проверка ссылки</b><div id="dg" class="mu" style="margin:8px 0;white-space:pre-wrap;word-break:break-word">Проверяю…</div><div class="row"><button class="chip" data-m="cp">Скопировать отчёт</button><button class="chip" data-m="x">Закрыть</button></div>');
 const box=d.querySelector('#dg');let rep='';
 d.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;if(b.dataset.m=='x')return d.remove();
  try{navigator.clipboard.writeText(rep);toast('Скопировано')}catch(x){const t=document.createElement('textarea');t.value=rep;document.body.appendChild(t);t.select();try{document.execCommand('copy');toast('Скопировано')}catch(y){}t.remove()}});
 const ok=await run(true),L=ST.log||[];
 rep='Проверка расписания\nисточник: '+(S.schedSrc||'auto')+'\nссылка: '+(S.icsUrl||'—')+'\nгруппа: '+(S.mirrorGroup||'—')+'\nрезультат: '+(ok?'успешно, занятий '+ST.n:(ST.err||'ошибка'))+'\n';
 L.forEach((x,i)=>{rep+=(i+1)+'. '+x.via+': '+(x.info?x.info:x.err?'ошибка '+x.err:'HTTP '+x.status+' · '+(x.type||'тип не указан')+' · '+Math.round((x.len||0)/102.4)/10+' КБ'+(x.head&&!/BEGIN:VCALENDAR/.test(x.head)?'\n   начало ответа: '+x.head.replace(/\s+/g,' '):''))+'\n'});
 if(ST.sample)rep+='начало файла: '+ST.sample.slice(0,300).replace(/\s+/g,' ')+'\n';
 if(ok&&ST.src)rep+='взято из: '+SRC[ST.src]+'\n';
 if(ok&&ST.change)rep+='последнее изменение: '+ST.change.text+'\n';
 box.textContent=rep}
document.addEventListener('click',async e=>{const b=e.target.closest?.('[data-sc]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();const k=b.dataset.sc;
 if(k=='link')linkModal();else if(k=='diag')diagModal();else if(k=='now'){toast('Обновляю…');await run(true);redraw()}},true);
const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(ui.tab=='more'){const app=document.querySelector('#app');if(app&&app.children[0]&&!app.querySelector('[data-scw="1"]'))app.children[0].insertAdjacentHTML('afterend',card())}}catch(e){}return r};

/* ---- группа по умолчанию (можно сменить в «Источник») ---- */
if(S.mirrorGroup===undefined){S.mirrorGroup='ПОфк/б-26-1-о';try{save()}catch(e){}}

/* ---- когда пробуем обновить ---- */
setTimeout(()=>run(false),4000);
window.addEventListener('online',()=>setTimeout(()=>run(false),1500));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)run(false)});
setInterval(()=>{if(!document.hidden)run(false)},30*60e3);
try{if(ui.tab=='more')render()}catch(e){}
})();
