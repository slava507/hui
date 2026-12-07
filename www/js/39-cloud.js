/* ===== 36: облако (Supabase). Offline-first.
   Приложение ВСЕГДА работает от локальных данных (S в localStorage, файлы в IndexedDB/телефоне).
   Облако — только фоновая досылка и подтягивание. Любая сетевая ошибка молча игнорируется,
   данные остаются «ждать отправки» и уходят сами, когда появится интернет.
   Синхронизация по записям: каждая заметка/ДЗ/доска/… — отдельная запись с временем правки,
   при конфликте побеждает более свежая, а затёртая локальная версия заметки/ДЗ/доски уходит в корзину. ===== */
(function(){
const BASE='https://mzhwrvwbmwumlqhspjqc.supabase.co',KEY='sb_publishable_0ajLRVYFDn4ZksN3SMd8SQ_8OKV-JR1';
const LK='pl_cloud';
/* ключи, которые остаются только на устройстве (настройки устройства, корзина, история версий) */
const LOCAL=new Set(['trash','vers','lastAuto','icsAt','notif','vol','snd','amb','fx','noFx','eco','ecoA','navPos','gInit','plMig','autoBak','hideIcs','fabOff']);
const TRASHK={notes:'n',hw:'h',boards:'b'};
const F=(...a)=>(window.CapacitorWebFetch||window.fetch).apply(window,a);
let C;try{C=JSON.parse(localStorage.getItem(LK)||'{}')}catch(e){C={}}
if(!C||typeof C!='object')C={};C.meta=C.meta||{};C.files=C.files||{};
const keep=()=>{try{localStorage.setItem(LK,JSON.stringify(C))}catch(e){}};
const isO=x=>x&&typeof x=='object'&&!Array.isArray(x);

/* быстрый хэш строки (cyrb53) — чтобы замечать изменения записей */
function H(s){let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}
 h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
 return(4294967296*(2097151&h2)+(h1>>>0)).toString(36)+'.'+s.length}

/* ---------- разбиение S на записи ----------
   a:ключ:id  — элемент массива с id (заметки, ДЗ, доски…)
   m:ключ:под — запись словаря (все значения — объекты/массивы)
   s:ключ     — всё остальное целиком (настройки, числа, строки) */
function snap(){const o={};
 for(const k of Object.keys(S)){if(LOCAL.has(k))continue;const v=S[k];if(v===undefined||typeof v=='function')continue;
  if(Array.isArray(v)&&v.every(x=>isO(x)&&x.id!=null&&x.id!=='')){const seen=new Set;for(const x of v){const id=String(x.id);if(seen.has(id))continue;seen.add(id);o['a:'+k+':'+id]=x}}
  else if(isO(v)&&Object.keys(v).length&&Object.values(v).every(x=>x&&typeof x=='object'))for(const s in v)o['m:'+k+':'+s]=v[s];
  else o['s:'+k]=v}
 return o}

/* сравнить текущее состояние с тем, что знаем: что изменилось/добавилось/удалено — помечаем «не отправлено» */
function scan(){const cur=snap(),now=Date.now(),t0=C.init?now:1;let ch=0;
 for(const id in cur){const h=H(JSON.stringify(cur[id])),m=C.meta[id];
  if(!m){C.meta[id]={h,t:t0,s:0,d:0};ch++}
  else if(m.h!==h||m.d){m.h=h;m.t=now;m.s=0;m.d=0;ch++}}
 for(const id in C.meta){const m=C.meta[id];if(id[0]!='s'&&!cur[id]&&!m.d){m.d=1;m.t=now;m.s=0;m.h='';ch++}}
 if(ch)keep();return cur}

/* применить пришедшие из облака записи в S */
function applyRows(rows){let ch=0;
 for(const r of rows){const m=C.meta[r.id];
  if(m&&!(r.t>m.t||(r.t===1&&m.t===1&&!m.s)))continue;
  const p=String(r.id).split(':'),kind=p[0],key=p[1],sub=p.slice(2).join(':');
  if(!key||LOCAL.has(key))continue;
  if(kind=='a'){
   if(S[key]===undefined)S[key]=[];if(!Array.isArray(S[key]))continue;
   const arr=S[key],i=arr.findIndex(x=>x&&String(x.id)===sub),old=i>=0?arr[i]:null;
   /* локальная несохранённая правка будет затёрта более свежей — кладём её в корзину */
   if(old&&m&&!m.s&&!m.d&&TRASHK[key]&&(r.deleted||H(JSON.stringify(r.data))!==m.h)){S.trash=S.trash||[];S.trash.push({k:TRASHK[key],it:old,ts:Date.now()})}
   if(r.deleted){if(i>=0)arr.splice(i,1);C.meta[r.id]={h:'',t:r.t,s:1,d:1}}
   else if(r.data!=null){if(i>=0)arr[i]=r.data;else arr.push(r.data);C.meta[r.id]={h:H(JSON.stringify(r.data)),t:r.t,s:1,d:0}}
   else continue;ch++}
  else if(kind=='m'){
   if(S[key]===undefined)S[key]={};if(!isO(S[key]))continue;
   if(r.deleted){delete S[key][sub];C.meta[r.id]={h:'',t:r.t,s:1,d:1}}
   else if(r.data!=null){S[key][sub]=r.data;C.meta[r.id]={h:H(JSON.stringify(r.data)),t:r.t,s:1,d:0}}
   else continue;ch++}
  else if(kind=='s'){if(r.deleted)continue;S[key]=r.data;C.meta[r.id]={h:H(JSON.stringify(S[key])),t:r.t,s:1,d:0};ch++}}
 return ch}

function persistS(){try{localStorage.setItem('pl',JSON.stringify(S))}catch(e){}keep()}

/* ---------- сеть ---------- */
let refreshing=null;
function setSess(j){const o=C.auth||{};C.auth={access:j.access_token,refresh:j.refresh_token||o.refresh,exp:Date.now()+(j.expires_in||3600)*1000,uid:(j.user&&j.user.id)||o.uid,email:(j.user&&j.user.email)||o.email};C.bad=0;keep()}
async function tok(){const a=C.auth;if(!a)throw new Error('no-auth');if(a.exp-60000>Date.now())return;
 if(!refreshing)refreshing=(async()=>{const r=await F(BASE+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:a.refresh})});
  if(r.status==400||r.status==401||r.status==403){C.bad=1;keep();throw new Error('relogin')}
  if(!r.ok)throw new Error('http '+r.status);setSess(await r.json())})().finally(()=>{refreshing=null});
 await refreshing}
async function api(path,opt,ms){await tok();opt=opt||{};const ac=new AbortController,to=setTimeout(()=>ac.abort(),ms||25000);
 try{return await F(BASE+path,Object.assign({},opt,{signal:ac.signal,headers:Object.assign({apikey:KEY,Authorization:'Bearer '+C.auth.access},opt.headers||{})}))}finally{clearTimeout(to)}}

/* пока человек печатает — не трогаем S (подождём) */
async function idle(){for(let i=0;i<40;i++){const a=document.activeElement;if(!(a&&(a.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))))return;await new Promise(r=>setTimeout(r,1500))}throw new Error('busy')}

async function pull(){let from=C.cur?new Date(Date.parse(C.cur)-5000).toISOString():null,total=0;
 for(;;){const r=await api('/rest/v1/docs?select=id,data,deleted,t,srv&order=srv.asc&limit=300'+(from?'&srv=gt.'+encodeURIComponent(from):''));
  if(!r.ok)throw new Error('pull '+r.status);const rows=await r.json();if(!rows.length)break;
  await idle();total+=applyRows(rows);from=rows[rows.length-1].srv;
  if(!C.cur||Date.parse(from)>Date.parse(C.cur))C.cur=from;persistS();
  if(rows.length<300)break}
 if(total){try{typeof schedN=='function'&&schedN()}catch(e){}try{render()}catch(e){}}
 return total}

async function push(cur){const ids=Object.keys(C.meta).filter(id=>!C.meta[id].s&&!C.meta[id].skip);let batch=[],size=0;
 const flush=async()=>{if(!batch.length)return;
  const r=await api('/rest/v1/docs?on_conflict=user_id,id',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(batch)},60000);
  if(!r.ok)throw new Error('push '+r.status);
  for(const row of batch){const m=C.meta[row.id];if(m&&m.t===row.t&&!m.s)m.s=1}batch=[];size=0;keep()};
 for(const id of ids){const m=C.meta[id];if(!m.d&&cur[id]===undefined)continue;
  const row={user_id:C.auth.uid,id,t:m.t,deleted:!!m.d,data:m.d?null:cur[id]},n=JSON.stringify(row).length;
  if(n>5e6){m.skip=1;continue}
  if(batch.length>=100||size+n>1.5e6)await flush();batch.push(row);size+=n}
 await flush()}

/* ---------- файлы (фото, вложения, видео) через Supabase Storage ---------- */
const NAMES=['fid','k','bgk','img','key'],PFX=/^(vid|dp):[\w.-]+$/;
function fkeys(){const ks=new Set,walk=(o,d)=>{if(o==null||d>60)return;if(Array.isArray(o)){o.forEach(x=>walk(x,d+1));return}if(typeof o!='object')return;
  if(o.t=='vid'&&o.id)ks.add('vid:'+o.id);
  for(const[k,v]of Object.entries(o)){if(k=='_files')continue;if(typeof v=='string'){if(PFX.test(v)||(NAMES.includes(k)&&v&&v.length<80&&!/\s/.test(v)))ks.add(v)}else walk(v,d+1)}};walk(S,0);return[...ks]}
async function lget(k){let b=null;try{b=await fget(k)}catch(e){}if(b&&!(b instanceof Blob))b=b.blob instanceof Blob?b.blob:null;if(!b&&window.mediaBlob)try{b=await window.mediaBlob(k)}catch(e){}return b&&b.size?b:null}
const miss=new Set,fail={};let fbusy=0;
async function filesRun(){if(fbusy||!C.auth||C.bad)return;fbusy=1;let got=0;
 try{for(const k of fkeys()){if(C.files[k]||miss.has(k)||(fail[k]||0)>=3)continue;
   const b=await lget(k),obj=C.auth.uid+'/'+encodeURIComponent(k);
   if(b){if(b.size>45e6){C.files[k]=2;keep();continue}
    const r=await api('/storage/v1/object/files/'+obj,{method:'POST',headers:{'Content-Type':b.type||'application/octet-stream','x-upsert':'true'},body:b},180000);
    if(r.ok){C.files[k]=1;keep()}else if(r.status==401)throw new Error('401');else fail[k]=(fail[k]||0)+1}
   else{const r=await api('/storage/v1/object/authenticated/files/'+obj,{},180000);
    if(!r.ok){if(r.status==401)throw new Error('401');miss.add(k);continue}
    const bl=await r.blob();if(PFX.test(k)&&window.mediaPut)await window.mediaPut(k,bl);else await fput(k,bl);C.files[k]=1;keep();got++}}
 }catch(e){}finally{fbusy=0}
 if(got){try{render()}catch(e){}}}

/* ---------- главный цикл ---------- */
let busy=0,again=0;
async function sync(){if(!C.auth||C.bad)return false;if(busy){again=1;return false}busy=1;let ok=false;
 try{scan();await pull();await push(scan());C.last=Date.now();C.err='';keep();ok=true;filesRun()}
 catch(e){C.err=String(e&&e.message||e)}
 finally{busy=0;if(again){again=0;setTimeout(sync,1500)}}
 try{if(ui.tab=='more'&&!(document.activeElement&&/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)))render()}catch(e){}
 return ok}
let tm;const sched=d=>{clearTimeout(tm);tm=setTimeout(sync,d||2500)};
const _sv=save;save=function(){const r=_sv.apply(this,arguments);if(C.auth)sched();return r};
window.addEventListener('online',()=>sched(800));
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(C.auth){try{scan()}catch(e){}sync()}}else sched(600)});
setInterval(()=>{if(C.auth&&!document.hidden)sync()},90000);
setTimeout(()=>{if(C.auth)sync()},3000);
window.cloudSync=sync;

/* ---------- мгновенная синхронизация (Supabase Realtime). Если не получилось — остаётся опрос раз в 90 секунд ---------- */
let ws=null,wsT=null,hb=null,rn=0,wsDelay=2000,lastTok='';
function rtStop(){clearInterval(hb);clearTimeout(wsT);if(ws){const w=ws;ws=null;try{w.onclose=null;w.close()}catch(e){}}}
async function rtStart(){if(!C.auth||C.bad||ws||typeof WebSocket=='undefined')return;
 try{await tok()}catch(e){clearTimeout(wsT);wsT=setTimeout(rtStart,30000);return}
 let w;try{w=new WebSocket(BASE.replace('https','wss')+'/realtime/v1/websocket?apikey='+KEY+'&vsn=1.0.0')}catch(e){return}
 ws=w;const send=(topic,event,payload)=>{try{w.send(JSON.stringify({topic,event,payload,ref:String(++rn)}))}catch(e){}};
 w.onopen=()=>{wsDelay=2000;lastTok=C.auth.access;
  send('realtime:pl-docs','phx_join',{config:{broadcast:{ack:false,self:false},presence:{key:''},postgres_changes:[{event:'*',schema:'public',table:'docs',filter:'user_id=eq.'+C.auth.uid}]},access_token:C.auth.access});
  hb=setInterval(async()=>{send('phoenix','heartbeat',{});try{await tok();if(C.auth.access!==lastTok){lastTok=C.auth.access;send('realtime:pl-docs','access_token',{access_token:lastTok})}}catch(e){}},25000)};
 w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}if(m.event=='postgres_changes')sched(250)};
 w.onclose=()=>{clearInterval(hb);if(ws===w)ws=null;if(C.auth&&!C.bad){clearTimeout(wsT);wsT=setTimeout(rtStart,wsDelay);wsDelay=Math.min(wsDelay*2,60000)}};
 w.onerror=()=>{try{w.close()}catch(e){}}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&C.auth&&!ws)rtStart()});
setTimeout(rtStart,3500);

/* ---------- вход ---------- */
function errMsg(j,r){const m=String((j&&(j.msg||j.error_description||j.message||j.error))||'');
 if(/invalid login|invalid credentials/i.test(m))return'Неверная почта или пароль';
 if(/already registered|already been registered/i.test(m))return'Такой аккаунт уже есть — нажми «Войти»';
 if(/at least 6|weak/i.test(m))return'Пароль слишком короткий (минимум 6 символов)';
 if(/rate limit|too many/i.test(m))return'Слишком много попыток, подожди немного';
 if(/not confirmed/i.test(m))return'Почта не подтверждена — открой письмо от Supabase';
 if(/valid email|invalid.*email/i.test(m))return'Проверь адрес почты';
 return m||('Ошибка '+(r&&r.status))}
async function authCall(up,email,pass){let r;
 try{r=await F(BASE+(up?'/auth/v1/signup':'/auth/v1/token?grant_type=password'),{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({email,password:pass})})}
 catch(e){throw new Error('Нужен интернет, чтобы войти (один раз)')}
 const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(errMsg(j,r));
 if(!j.access_token)return'confirm';return j}
function onLogin(j){const uid=j.user&&j.user.id;
 if(C.uid&&uid&&C.uid!==uid){C.meta={};C.files={};C.cur=null;C.init=0}
 C.uid=uid;setSess(j);
 if(!C.init){try{if(!localStorage.getItem('pl_pre_cloud'))localStorage.setItem('pl_pre_cloud',localStorage.getItem('pl')||'{}')}catch(e){}
  scan();C.init=1;keep()}}
function modal(){const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;background:#000a;z-index:40;display:flex;align-items:center;justify-content:center;padding:20px';
 d.innerHTML='<div class="card" style="max-width:360px;width:100%;margin:0"><b>☁️ Вход в облако</b><div class="mu" style="margin:4px 0 10px">Интернет нужен только чтобы войти. Дальше всё работает без него.</div><input id="cl_e" type="email" placeholder="Почта" autocomplete="username" style="width:100%;margin-bottom:8px"><input id="cl_p" type="password" placeholder="Пароль (минимум 6 символов)" autocomplete="current-password" style="width:100%;margin-bottom:8px"><div id="cl_m" class="mu" style="min-height:18px;margin-bottom:8px"></div><div class="row"><button data-m="in" style="flex:1">Войти</button><button class="g" data-m="up" style="flex:1">Создать аккаунт</button></div><button class="g" data-m="x" style="width:100%;margin-top:8px">Отмена</button></div>';
 document.body.appendChild(d);const msg=t=>{d.querySelector('#cl_m').textContent=t};
 d.addEventListener('click',async e=>{const b=e.target.closest('[data-m]');if(!b){if(e.target===d)d.remove();return}
  const k=b.dataset.m;if(k=='x')return d.remove();
  const em=d.querySelector('#cl_e').value.trim(),pw=d.querySelector('#cl_p').value;
  if(!em||!pw)return msg('Впиши почту и пароль');if(pw.length<6)return msg('Пароль — минимум 6 символов');
  d.querySelectorAll('button').forEach(x=>x.disabled=true);msg('Подключаюсь…');
  try{const j=await authCall(k=='up',em,pw);
   if(j=='confirm'){msg('Аккаунт создан. Открой письмо от Supabase, подтверди почту и нажми «Войти».');d.querySelectorAll('button').forEach(x=>x.disabled=false);return}
   try{document.activeElement.blur()}catch(e){}
   d.remove();onLogin(j);rtStart();toast('✓ Вошёл. Синхронизирую…');sync().then(ok=>{toast(ok?'✓ Данные в облаке':'Данные сохранятся в облако, как появится связь');try{render()}catch(e){}})}
  catch(er){msg(er.message||'Ошибка');d.querySelectorAll('button').forEach(x=>x.disabled=false)}})}

/* ---------- карточка в «Ещё» ---------- */
const fmt=t=>{const d=new Date(t);return d.toLocaleDateString('ru')+' '+d.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})};
function card(){const a=C.auth;
 if(!a||C.bad)return`<div class="card" data-clw="1"><b>☁️ Облако</b><div class="mu" style="margin:4px 0 8px">${C.bad?'Нужно войти заново. Всё на телефоне цело.':'Копия данных и синхронизация между устройствами. Без интернета приложение работает как обычно.'}</div><div class="row wrap"><button class="chip on" data-cl="login">${C.bad?'Войти заново':'Войти / создать аккаунт'}</button></div></div>`;
 const pend=Object.values(C.meta).filter(m=>!m.s&&!m.skip).length;
 return`<div class="card" data-clw="1"><b>☁️ Облако</b><div class="mu" style="margin:4px 0 8px">${esc(a.email||'')}<br>${C.last?'Синхронизировано: '+fmt(C.last):'Ещё не синхронизировано'}${pend?' · ждёт отправки: '+pend:''}</div><div class="row wrap"><button class="chip" data-cl="now">🔄 Синхронизировать</button><button class="chip" data-cl="out">Выйти</button></div></div>`}
document.addEventListener('click',async e=>{const b=e.target.closest?.('[data-cl]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();const k=b.dataset.cl;
 if(k=='login')modal();
 else if(k=='now'){toast('Синхронизирую…');const ok=await sync();toast(ok?'✓ Готово':'Нет связи с облаком — всё сохранено на телефоне, отправится позже')}
 else if(k=='out'){if(await ask('Выйти из облака? Данные на телефоне останутся.')){rtStop();C.auth=null;keep();render()}}},true);
const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(ui.tab=='more'){const app=document.querySelector('#app');if(app&&app.children[0]&&!app.querySelector('[data-clw="1"]'))app.children[0].insertAdjacentHTML('afterend',card())}}catch(e){}return r};
try{if(ui.tab=='more')render()}catch(e){}
})();
