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
async function once(url,log){
 const tries=[],P=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.CapacitorHttp;
 if(P)tries.push(['приложение',async()=>{const r=await P.get({url,headers:HDR,responseType:'text',connectTimeout:15000,readTimeout:25000});const h=r.headers||{};return{status:r.status,type:h['Content-Type']||h['content-type']||'',text:typeof r.data=='string'?r.data:(r.data==null?'':JSON.stringify(r.data))}}]);
 tries.push(['браузер',async()=>{const f=window.CapacitorWebFetch||window.fetch,r=await f(url,{headers:{Accept:'text/calendar,text/plain,*/*'}});return{status:r.status,type:r.headers.get('content-type')||'',text:await r.text()}}]);
 const ca=window.cloudApi;
 if(ca&&ca.ok())tries.push(['через облако',async()=>{const r=await ca.api('/functions/v1/sched?url='+encodeURIComponent(url),{},35000);return{status:r.status,type:r.headers.get('content-type')||'',text:await r.text()}}]);
 let html=null;
 for(const[via,f]of tries){
  try{const r=await f(),text=r.text||'';log.push({via,status:r.status,type:r.type,len:text.length,head:text.slice(0,160)});
   if(/BEGIN:VCALENDAR/.test(text))return{text};
   if(!html&&/<html|<!doctype/i.test(text))html=text}
  catch(e){log.push({via,err:String(e&&e.message||e)})}}
 return{html}}
async function fetchICS(url,log){
 let r=await once(url,log);if(r.text)return r.text;
 /* вместо файла пришла страница — ищем в ней ссылку на календарь и идём по ней один раз */
 const m=r.html&&r.html.match(/(?:webcal|https?):\/\/[^"'\s<>]+(?:\.ics|\/calendar\/)[^"'\s<>]*/i);
 if(m){const u2=norm(m[0]);if(u2&&u2!==url){log.push({via:'ссылка на странице',url:u2});r=await once(u2,log);if(r.text)return r.text}}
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
async function run(manual){
 const url=norm(S.icsUrl);if(!url){if(manual)toast('Сначала вставь ссылку на календарь');return false}
 if(busy)return false;
 if(!manual&&(Date.now()-(ST.ok||0)<20*60e3||Date.now()-lastTry<30e3))return false;
 busy=1;lastTry=Date.now();const log=[];ST.err='';
 try{
  const txt=await fetchICS(url,log);ST.log=log;
  if(!txt){ST.err='Не удалось скачать календарь';keepST();if(manual)toast('⚠ Не удалось скачать календарь. Нажми «Проверка» в карточке');return false}
  const ev=parse(txt);
  if(!ev.length){ST.err='В календаре нет занятий';ST.sample=txt.slice(0,500);keepST();if(manual)toast('⚠ Календарь скачан, но занятий в нём нет');return false}
  const old=Array.isArray(S.events)?S.events:[],d=diff(old,ev),hash=H(txt);
  S.events=ev;S.icsAt=Date.now();ST.n=ev.length;ST.ok=Date.now();ST.hash=hash;
  if(d.total&&old.length){ST.change=d;ST.changeAt=Date.now();toast('📅 Расписание обновилось: '+d.text)}
  else if(manual)toast('✓ Расписание актуально, занятий: '+ev.length);
  keepST();if(d.total||!old.length||old.length!==ev.length){try{save()}catch(e){}try{render()}catch(e){}}
  return true}
 catch(e){ST.err=String(e&&e.message||e);keepST();return false}
 finally{busy=0;redraw()}}
window.autoUpd=()=>run(false);
window.scheduleSync=run;

/* ---- карточка в «Ещё» и окна ---- */
const fmt=t=>{const d=new Date(t);return pad(d.getDate())+'.'+pad(d.getMonth()+1)+' '+pad(d.getHours())+':'+pad(d.getMinutes())};
const redraw=()=>{try{if(ui.tab=='more'&&!(document.activeElement&&/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)))render()}catch(e){}};
function card(){const url=norm(S.icsUrl);
 if(!url)return`<div class="card" data-scw="1"><b>📅 Расписание из календаря</b><div class="mu" style="margin:4px 0 8px">Вставь ссылку на календарь группы один раз, и приложение само будет обновлять расписание, когда есть интернет.</div><div class="row wrap"><button class="chip on" data-sc="link">🔗 Вставить ссылку</button></div></div>`;
 const ch=ST.change&&ST.changeAt?`<br>Последнее изменение (${fmt(ST.changeAt)}): ${esc(ST.change.text)}`:'';
 return`<div class="card" data-scw="1"><b>📅 Расписание из календаря</b><div class="mu" style="margin:4px 0 8px">${ST.ok?'Обновлено: '+fmt(ST.ok)+' · занятий: '+(ST.n||0):'Ещё не загружалось'}${ch}${ST.err?'<br><span style="color:var(--er)">⚠ '+esc(ST.err)+'</span>':''}</div><div class="row wrap"><button class="chip" data-sc="now">🔄 Обновить</button><button class="chip" data-sc="link">🔗 Ссылка</button><button class="chip" data-sc="diag">🩺 Проверка</button></div></div>`}
function overlay(html){const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;background:#000a;z-index:40;display:flex;align-items:center;justify-content:center;padding:16px';d.innerHTML='<div class="card" style="max-width:420px;width:100%;margin:0;max-height:88vh;overflow:auto">'+html+'</div>';document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d)d.remove()});return d}
function linkModal(){const d=overlay('<b>🔗 Ссылка на календарь</b><div class="mu" style="margin:4px 0 8px">На сайте расписания: Настройки → «Получить ссылку на календарь». Вставь сюда.</div><input id="sc_u" type="url" placeholder="https://schedule.sevsu.ru/calendar/group/…" style="width:100%;margin-bottom:8px"><div class="row"><button data-m="ok" style="flex:1">Сохранить и загрузить</button><button class="g" data-m="x" style="flex:1">Отмена</button></div>');
 const i=d.querySelector('#sc_u');i.value=S.icsUrl||'';
 d.addEventListener('click',async e=>{const b=e.target.closest('[data-m]');if(!b)return;if(b.dataset.m=='x')return d.remove();
  const u=norm(i.value);if(!u){toast('⚠ Нужна ссылка вида https://…');return}
  try{i.blur()}catch(x){}S.icsUrl=u;S.icsAt=0;ST.ok=0;lastTry=0;try{save()}catch(x){}d.remove();toast('Загружаю расписание…');await run(true);redraw()})}
async function diagModal(){const d=overlay('<b>🩺 Проверка ссылки</b><div id="dg" class="mu" style="margin:8px 0;white-space:pre-wrap;word-break:break-word">Проверяю…</div><div class="row"><button class="chip" data-m="cp">Скопировать отчёт</button><button class="chip" data-m="x">Закрыть</button></div>');
 const box=d.querySelector('#dg');let rep='';
 d.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;if(b.dataset.m=='x')return d.remove();
  try{navigator.clipboard.writeText(rep);toast('Скопировано')}catch(x){const t=document.createElement('textarea');t.value=rep;document.body.appendChild(t);t.select();try{document.execCommand('copy');toast('Скопировано')}catch(y){}t.remove()}});
 const ok=await run(true),L=ST.log||[];
 rep='Проверка календаря\nссылка: '+(S.icsUrl||'—')+'\nрезультат: '+(ok?'успешно, занятий '+ST.n:(ST.err||'ошибка'))+'\n';
 L.forEach((x,i)=>{rep+=(i+1)+'. '+x.via+': '+(x.err?'ошибка '+x.err:'HTTP '+x.status+' · '+(x.type||'тип не указан')+' · '+Math.round((x.len||0)/102.4)/10+' КБ'+(x.head&&!/BEGIN:VCALENDAR/.test(x.head)?'\n   начало ответа: '+x.head.replace(/\s+/g,' '):''))+'\n'});
 if(ST.sample)rep+='начало файла: '+ST.sample.slice(0,300).replace(/\s+/g,' ')+'\n';
 if(ok&&ST.change)rep+='последнее изменение: '+ST.change.text+'\n';
 box.textContent=rep}
document.addEventListener('click',async e=>{const b=e.target.closest?.('[data-sc]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();const k=b.dataset.sc;
 if(k=='link')linkModal();else if(k=='diag')diagModal();else if(k=='now'){toast('Обновляю…');await run(true);redraw()}},true);
const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(ui.tab=='more'){const app=document.querySelector('#app');if(app&&app.children[0]&&!app.querySelector('[data-scw="1"]'))app.children[0].insertAdjacentHTML('afterend',card())}}catch(e){}return r};

/* ---- когда пробуем обновить ---- */
setTimeout(()=>run(false),4000);
window.addEventListener('online',()=>setTimeout(()=>run(false),1500));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)run(false)});
setInterval(()=>{if(!document.hidden)run(false)},30*60e3);
try{if(ui.tab=='more')render()}catch(e){}
})();
