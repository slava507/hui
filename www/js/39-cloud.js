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
/* хэш, не зависящий от порядка полей (сервер хранит jsonb и может менять порядок) — им узнаём «эхо» своей же версии */
function HC(v){const c=x=>Array.isArray(x)?x.map(c):x&&typeof x=='object'?Object.keys(x).sort().reduce((o,k)=>{if(x[k]!==undefined)o[k]=c(x[k]);return o},{}):x;return H(JSON.stringify(c(v)))}

/* ---------- разбиение S на записи ----------
   a:ключ:id  — элемент массива с id (заметки, ДЗ, доски…)
   m:ключ:под — запись словаря (все значения — объекты/массивы)
   s:ключ     — всё остальное целиком (настройки, числа, строки) */
/* расписание из ссылки каждое устройство скачивает само — его не синхронизируем */
const skipKey=k=>LOCAL.has(k)||(k=='events'&&!!(S.icsUrl||S.mirrorGroup));
function snap(){const o={};
 for(const k of Object.keys(S)){if(skipKey(k))continue;const v=S[k];if(v===undefined||typeof v=='function')continue;
  if(Array.isArray(v)&&v.every(x=>isO(x)&&x.id!=null&&x.id!=='')){const seen=new Set;for(const x of v){const id=String(x.id);if(seen.has(id))continue;seen.add(id);o['a:'+k+':'+id]=x}}
  else if(isO(v)&&Object.keys(v).length&&Object.values(v).every(x=>x&&typeof x=='object'))for(const s in v)o['m:'+k+':'+s]=v[s];
  else o['s:'+k]=v}
 return o}

/* сравнить текущее состояние с тем, что знаем: что изменилось/добавилось/удалено — помечаем «не отправлено» */
function scan(){const cur=snap(),now=Date.now(),t0=C.init?now:1;let ch=0;
 for(const id in cur){const h=H(JSON.stringify(cur[id])),m=C.meta[id];
  if(!m){C.meta[id]={h,t:t0,s:0,d:0};ch++}
  else if(m.h!==h||m.d){m.h=h;m.t=Math.max(now,m.t+1);m.s=0;m.d=0;ch++}}
 for(const id in C.meta){const m=C.meta[id];if(id[0]!='s'&&!cur[id]&&!m.d){m.d=1;m.t=Math.max(now,m.t+1);m.s=0;m.h='';ch++}}
 if(ch)keep();return cur}

/* склейка заметок: блоки обеих версий объединяются, ничего не теряется */
const MERGED=[];
function mergeBlocks(L,R){const n=L.length,m=R.length;if(n*m>4e6)return null;
 const kl=L.map(x=>JSON.stringify(x)),kr=R.map(x=>JSON.stringify(x)),dp=[];
 for(let i=0;i<=n;i++)dp.push(new Uint16Array(m+1));
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)dp[i][j]=kl[i]===kr[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
 const out=[];let i=0,j=0,gl=[],gr=[];
 const flush=()=>{for(const x of gr)out.push(x);for(const x of gl)out.push(x);gl=[];gr=[]};
 while(i<n||j<m){
  if(i<n&&j<m&&kl[i]===kr[j]){flush();out.push(R[j]);i++;j++}
  else if(j<m&&(i>=n||dp[i][j+1]>=dp[i+1][j])){gr.push(R[j]);j++}
  else{gl.push(L[i]);i++}}
 flush();return out}
function noteMerge(arr,i,local,remote,preferLocal,id,rt){
 if(!Array.isArray(local.blocks)||!Array.isArray(remote.blocks))return false;
 if(H(JSON.stringify(local))===H(JSON.stringify(remote)))return false;
 const bl=mergeBlocks(local.blocks,remote.blocks);if(!bl)return false;
 const merged=Object.assign({},preferLocal?local:remote,{blocks:bl});
 /* время склейки должно быть строго новее обеих версий, иначе сервер её отбросит */
 arr[i]=merged;C.meta[id]={h:H(JSON.stringify(merged)),sh:HC(remote),t:Math.max(Date.now(),(rt||0)+1,((C.meta[id]&&C.meta[id].t)||0)+1),s:0,d:0};MERGED.push(merged.title||'без названия');return true}
/* пришла более СТАРАЯ запись, а у нас несохранённая правка: заметки склеиваем, остальное — копию чужой версии в корзину */
function olderConflict(r,m){if(m.s||m.d||m.fx||r.deleted||r.data==null)return false;
 if(HC(r.data)===m.sh)return false; /* это эхо нашей же, уже отправленной версии — не конфликт */
 const p=String(r.id).split(':');if(p[0]!='a')return false;const key=p[1],sub=p.slice(2).join(':');
 const arr=S[key];if(!Array.isArray(arr))return false;const i=arr.findIndex(x=>x&&String(x.id)===sub);if(i<0)return false;
 if(key=='notes')return noteMerge(arr,i,arr[i],r.data,true,r.id,r.t);
 if(TRASHK[key]&&H(JSON.stringify(arr[i]))!==H(JSON.stringify(r.data))){S.trash=S.trash||[];S.trash.push({k:TRASHK[key],it:r.data,ts:Date.now()})}
 return false}

/* применить пришедшие из облака записи в S */
function applyRows(rows){let ch=0;
 for(const r of rows){const m=C.meta[r.id];
  if(m&&!(r.t>m.t||(r.t===1&&m.t===1&&!m.s))){if(olderConflict(r,m))ch++;continue}
  const p=String(r.id).split(':'),kind=p[0],key=p[1],sub=p.slice(2).join(':');
  if(!key||skipKey(key))continue;
  if(kind=='a'){
   if(S[key]===undefined)S[key]=[];if(!Array.isArray(S[key]))continue;
   const arr=S[key],i=arr.findIndex(x=>x&&String(x.id)===sub),old=i>=0?arr[i]:null;
   if(old&&m&&!m.s&&!m.d&&!m.fx&&key=='notes'&&!r.deleted&&r.data&&noteMerge(arr,i,old,r.data,false,r.id,r.t)){ch++;continue}
   /* локальная несохранённая правка будет затёрта более свежей — кладём её в корзину */
   if(old&&m&&!m.s&&!m.d&&!m.fx&&TRASHK[key]&&(r.deleted||H(JSON.stringify(r.data))!==m.h)){S.trash=S.trash||[];S.trash.push({k:TRASHK[key],it:old,ts:Date.now()})}
   if(r.deleted){if(i>=0)arr.splice(i,1);C.meta[r.id]={h:'',t:r.t,s:1,d:1}}
   else if(r.data!=null){if(i>=0)arr[i]=r.data;else arr.push(r.data);C.meta[r.id]={h:H(JSON.stringify(r.data)),sh:HC(r.data),t:r.t,s:1,d:0}}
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
 if(MERGED.length){try{toast('🔀 Объединил две версии: '+MERGED.slice(0,3).join(', '))}catch(e){}MERGED.length=0}
 if(total){try{typeof schedN=='function'&&schedN()}catch(e){}try{render()}catch(e){}}
 return total}

async function push(cur){const ids=Object.keys(C.meta).filter(id=>!C.meta[id].s&&!C.meta[id].skip);let batch=[],size=0;
 const flush=async()=>{if(!batch.length)return;
  const r=await api('/rest/v1/docs?on_conflict=user_id,id',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(batch)},60000);
  if(!r.ok)throw new Error('push '+r.status);
  for(const row of batch){const m=C.meta[row.id];if(m)m.sh=row.deleted?'':HC(row.data);if(m&&m.t===row.t&&!m.s){m.s=1;m.fx=0}}batch=[];size=0;keep()};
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
 try{scan();await pull();await push(scan());C.last=Date.now();C.err='';keep();ok=true;filesRun();autoSnap()}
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
window.cloudApi={api:(p,o,ms)=>api(p,o,ms),ok:()=>!!(C.auth&&!C.bad)};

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


/* ---------- история: снимки всех данных в облаке (откат всего приложения) ---------- */
function snapData(){const o={};for(const k of Object.keys(S)){if(skipKey(k))continue;const v=S[k];if(v!==undefined&&typeof v!='function')o[k]=v}return o}
const sumOf=o=>{const n=k=>Array.isArray(o[k])?o[k].length:0;return{n:n('notes'),h:n('hw'),b:n('boards')}};
const sigNow=()=>H(Object.keys(C.meta).sort().map(id=>{const m=C.meta[id];return id+(m.d?'-':m.h)}).join('|'));
async function takeSnap(kind){const d=snapData(),js=JSON.stringify(d);if(js.length>6e6)return false;
 const r=await api('/rest/v1/snapshots',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({user_id:C.auth.uid,kind,data:d,size:js.length,summary:sumOf(d)})},60000);
 if(!r.ok)throw new Error('snap '+r.status);return true}
async function autoSnap(){if(C.snapAt&&Date.now()-C.snapAt<3600e3)return;const sig=sigNow();if(C.snapSig===sig)return;
 try{const ok=await takeSnap('auto');C.snapAt=Date.now();if(ok)C.snapSig=sig;keep();
  if(ok)api('/rest/v1/rpc/prune_snapshots',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).catch(()=>{})}catch(e){}}
async function listSnaps(){const r=await api('/rest/v1/snapshots?select=id,created_at,kind,summary,size&order=created_at.desc&limit=200');if(!r.ok)throw new Error('http '+r.status);return r.json()}
async function restoreSnap(id){
 const r=await api('/rest/v1/snapshots?select=data&id=eq.'+encodeURIComponent(id),{},120000);if(!r.ok)throw new Error('http '+r.status);
 const rows=await r.json();if(!rows[0]||!rows[0].data)throw new Error('снимок пуст');const d=rows[0].data;
 await idle();
 try{localStorage.setItem('pl_pre_restore',JSON.stringify(snapData()))}catch(e){}
 try{await takeSnap('prerestore')}catch(e){}
 for(const k of Object.keys(d))if(!skipKey(k))S[k]=d[k];
 scan();for(const id2 in C.meta)if(!C.meta[id2].s)C.meta[id2].fx=1;keep();
 try{save()}catch(e){persistS()}
 try{render()}catch(e){}
 sched(300)}
window.cloudHist={take:takeSnap,list:listSnaps,restore:restoreSnap};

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
const KIND={auto:'авто',manual:'вручную',prerestore:'перед откатом'};
function histModal(){const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;background:#000a;z-index:40;display:flex;align-items:center;justify-content:center;padding:16px';
 d.innerHTML='<div class="card" style="max-width:420px;width:100%;margin:0;max-height:85vh;display:flex;flex-direction:column"><b>🕘 История приложения</b><div class="mu" style="margin:4px 0 8px">Снимки всех данных в облаке. Откат возвращает всё к выбранному моменту; текущее состояние перед этим тоже сохраняется.</div><div class="row wrap" style="margin-bottom:8px"><button class="chip" data-h="snap">📸 Сделать снимок сейчас</button></div><div id="hl" style="overflow:auto;flex:1;min-height:80px"></div><button class="g" data-h="x" style="width:100%;margin-top:8px">Закрыть</button></div>';
 document.body.appendChild(d);const L=d.querySelector('#hl');
 const load=async()=>{L.textContent='Загружаю…';
  try{const rows=await listSnaps();L.textContent='';if(!rows.length){L.textContent='Снимков пока нет. Первый появится после синхронизации.';return}
   for(const s of rows){const sm=s.summary||{},row=document.createElement('div');row.style.cssText='display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--bd,#8883)';
    const tx=document.createElement('div');tx.style.flex='1';tx.innerHTML='<div>'+fmt(Date.parse(s.created_at))+' <span class="mu">· '+(KIND[s.kind]||s.kind)+'</span></div><div class="mu">'+(sm.n||0)+' заметок · '+(sm.h||0)+' ДЗ · '+(sm.b||0)+' досок · '+Math.round((s.size||0)/1024)+' КБ</div>';
    const b=document.createElement('button');b.className='chip';b.textContent='Откатить';b.dataset.h='rb';b.dataset.id=s.id;b.dataset.t=fmt(Date.parse(s.created_at));row.append(tx,b);L.appendChild(row)}}
  catch(e){L.textContent='Нужен интернет, чтобы открыть историю'}};
 d.addEventListener('click',async e=>{const b=e.target.closest('[data-h]');if(!b){if(e.target===d)d.remove();return}const k=b.dataset.h;
  if(k=='x')return d.remove();
  if(k=='snap'){try{await takeSnap('manual');toast('✓ Снимок сделан');load()}catch(er){toast('Нет связи с облаком')}return}
  if(k=='rb'){if(!await ask('Откатить всё приложение к состоянию на '+b.dataset.t+'? Текущее состояние сохранится как снимок «перед откатом».'))return;
   try{toast('Откатываю…');await restoreSnap(b.dataset.id);d.remove();toast('✓ Откат выполнен')}catch(er){toast('Не получилось: '+(er.message||'нет связи'))}}});
 load()}

const fmt=t=>{const d=new Date(t);return d.toLocaleDateString('ru')+' '+d.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})};
function card(){const a=C.auth;
 if(!a||C.bad)return`<div class="card" data-clw="1"><b>☁️ Облако</b><div class="mu" style="margin:4px 0 8px">${C.bad?'Нужно войти заново. Всё на телефоне цело.':'Копия данных и синхронизация между устройствами. Без интернета приложение работает как обычно.'}</div><div class="row wrap"><button class="chip on" data-cl="login">${C.bad?'Войти заново':'Войти / создать аккаунт'}</button></div></div>`;
 const pend=Object.values(C.meta).filter(m=>!m.s&&!m.skip).length;
 return`<div class="card" data-clw="1"><b>☁️ Облако</b><div class="mu" style="margin:4px 0 8px">${esc(a.email||'')}<br>${C.last?'Синхронизировано: '+fmt(C.last):'Ещё не синхронизировано'}${pend?' · ждёт отправки: '+pend:''}</div><div class="row wrap"><button class="chip" data-cl="now">🔄 Синхронизировать</button><button class="chip" data-cl="hist">🕘 История</button><button class="chip" data-cl="out">Выйти</button></div></div>`}
document.addEventListener('click',async e=>{const b=e.target.closest?.('[data-cl]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();const k=b.dataset.cl;
 if(k=='login')modal();
 else if(k=='hist')histModal();
 else if(k=='now'){toast('Синхронизирую…');const ok=await sync();toast(ok?'✓ Готово':'Нет связи с облаком — всё сохранено на телефоне, отправится позже')}
 else if(k=='out'){if(await ask('Выйти из облака? Данные на телефоне останутся.')){rtStop();C.auth=null;keep();render()}}},true);
const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(ui.tab=='more'){const app=document.querySelector('#app');if(app&&app.children[0]&&!app.querySelector('[data-clw="1"]'))app.children[0].insertAdjacentHTML('afterend',card())}}catch(e){}return r};
try{if(ui.tab=='more')render()}catch(e){}
})();
