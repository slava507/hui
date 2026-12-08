/* ===== 42: ИИ-помощник. Знает расписание, ДЗ, экзамены и заметки. Работает через облако (нужен вход и интернет);
   всё остальное приложение от него не зависит. ===== */
(function(){
const CK='pl_ai_chat';let HIST=[];try{HIST=JSON.parse(localStorage.getItem(CK)||'[]')}catch(e){}
const keepH=()=>{try{localStorage.setItem(CK,JSON.stringify(HIST.slice(-40)))}catch(e){}};
const pad=n=>String(n).padStart(2,'0'),WD=['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
const noteText=n=>(n.blocks||[]).map(b=>(b&&(b.x||b.text))||'').filter(Boolean).join('\n');

/* ---- что знает помощник о тебе ---- */
function context(q){
 const now=new Date(),L=[];
 L.push('Сейчас: '+ymd(now)+' '+pad(now.getHours())+':'+pad(now.getMinutes())+', '+WD[now.getDay()]);
 const names=['Сегодня','Завтра','Послезавтра','Через 3 дня','Через 4 дня','Через 5 дней','Через 6 дней'];
 for(let i=0;i<7;i++){const d=new Date(now.getTime()+i*864e5),e=dayEv(ymd(d));
  L.push(names[i]+' ('+ymd(d)+', '+WD[d.getDay()]+'): '+(e.length?e.map(x=>hm(x.s)+'–'+hm(x.e)+' '+x.sub+(x.type?' ['+x.type+']':'')+(x.loc?', '+x.loc:'')).join('; '):'занятий нет'))}
 const hw=(S.hw||[]).filter(x=>x.st!='done').sort((a,b)=>String(a.due||'9')<String(b.due||'9')?-1:1).slice(0,30);
 L.push('Невыполненные ДЗ ('+hw.length+'): '+(hw.length?hw.map(x=>x.title+(x.sub?' ['+x.sub+']':'')+(x.due?' до '+String(x.due).replace('T',' '):'')).join('; '):'нет'));
 const ex=(S.exams||[]).filter(x=>x.d>=ymd(now)).sort((a,b)=>a.d<b.d?-1:1).slice(0,10);
 if(ex.length)L.push('Экзамены и зачёты: '+ex.map(x=>x.d+' '+x.sub+(x.t?' ('+x.t+')':'')).join('; '));
 const notes=S.notes||[];
 if(notes.length)L.push('Заметки (названия): '+notes.slice(0,60).map(n=>n.title||'без названия').join('; '));
 const words=(String(q).toLowerCase().match(/[a-zа-яё0-9]{4,}/g)||[]).map(w=>w.slice(0,5));
 if(words.length){
  const sc=notes.map(n=>{const t=(n.title||'').toLowerCase(),b=noteText(n).toLowerCase();let s=0;for(const w of words){if(t.includes(w))s+=3;let i=-1,c=0;while((i=b.indexOf(w,i+1))>=0&&c<5){s++;c++}}return{n,s}}).filter(x=>x.s>0).sort((a,b)=>b.s-a.s).slice(0,3);
  for(const x of sc)L.push('--- Заметка «'+(x.n.title||'без названия')+'» ---\n'+noteText(x.n).slice(0,3000))}
 return L.join('\n').slice(0,15000)}

/* ---- запрос ---- */
let busy=0,streaming=0;
async function ask(q){q=String(q||'').trim();if(!q||busy)return;
 HIST.push({r:'u',t:q});keepH();busy=1;draw();
 const ca=window.cloudApi;
 try{
  if(!ca||!ca.ok()){HIST.push({r:'m',t:'Чтобы пользоваться помощником, войди в облако: Ещё → Облако → «Войти».'});return}
  const body={messages:HIST.slice(-12).map(x=>({role:x.r=='u'?'user':'model',text:x.t})),context:context(q),stream:true};
  const r=await ca.api('/functions/v1/ai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)},60000);
  if(r.ok&&/ndjson/.test((r.headers&&r.headers.get&&r.headers.get('content-type'))||'')&&r.body&&r.body.getReader){
   /* ответ приходит кусками: текст растёт на экране сразу, не ждём конца */
   const msg={r:'m',t:''},rd=r.body.getReader(),dec=new TextDecoder();let buf='';
   for(;;){const{done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});let i;
    while((i=buf.indexOf('\n'))>=0){const line=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!line)continue;let o;try{o=JSON.parse(line)}catch(e){continue}
     if(o.t){if(!msg.t){HIST.push(msg);streaming=1}msg.t+=o.t;draw()}else if(o.done)msg.model=o.model}}
   if(!msg.t)HIST.push({r:'m',t:'⚠ ИИ вернул пустой ответ. Попробуй ещё раз.'});
   return}
  const j=await r.json().catch(()=>({}));
  if(r.ok&&j.text)HIST.push({r:'m',t:j.text,model:j.model});
  else if(r.status==429)HIST.push({r:'m',t:'⏳ Дневной лимит вопросов исчерпан. Завтра снова.'});
  else if(r.status==404)HIST.push({r:'m',t:'Функция помощника ещё не установлена в Supabase. Нужно один раз добавить её по инструкции.'});
  else if(j.error=='no_key'||j.error=='key')HIST.push({r:'m',t:'⚠ Ключ Gemini не задан или не подходит. Проверь секрет GEMINI_API_KEY в Supabase.'});
  else HIST.push({r:'m',t:'⚠ ИИ сейчас недоступен ('+(j.error||r.status)+'). Попробуй чуть позже.'})}
 catch(e){HIST.push({r:'m',t:navigator.onLine===false?'Нет интернета. Помощнику он нужен, всё остальное в приложении работает без него.':'Не удалось связаться с функцией помощника ('+String(e&&e.message||e).slice(0,80)+'). Проверь в Supabase: функция ai установлена, а у неё выключена проверка JWT (Verify JWT).'})}
 finally{busy=0;streaming=0;keepH();draw()}}

/* ---- окно чата ---- */
const md=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/^\s*[-*•]\s+/gm,'• ').replace(/\n/g,'<br>');
const CHIPS=['План на сегодня','Что горит по ДЗ?','Что завтра по парам?','Как лучше распределить неделю?'];
let ov=null;
function draw(){if(!ov)return;const box=ov.querySelector('#ai_m');if(!box)return;
 box.innerHTML=(HIST.length?HIST.map(x=>`<div style="display:flex;justify-content:${x.r=='u'?'flex-end':'flex-start'};margin:6px 0"><div style="max-width:88%;padding:8px 12px;border-radius:14px;${x.r=='u'?'background:var(--ac);color:#fff':'background:var(--card);border:1px solid var(--bd)'}">${md(x.t)}</div></div>`).join(''):'<div class="mu" style="margin-top:20px;text-align:center">Спроси про расписание, ДЗ, экзамены или свои заметки.<br>Я вижу твои данные из приложения.</div>')+(busy&&!streaming?'<div class="mu" style="margin:6px 0">печатает…</div>':'');
 box.scrollTop=box.scrollHeight}
function open(){if(ov)return;ov=document.createElement('div');
 ov.style.cssText='position:fixed;inset:0;z-index:35;background:var(--bg);display:flex;flex-direction:column;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)';
 ov.innerHTML='<div style="display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--bd)"><b style="flex:1">🤖 Помощник</b><button class="chip" data-ai="clear">Новый чат</button><button class="chip" data-ai="close">Закрыть</button></div><div id="ai_m" style="flex:1;overflow:auto;padding:8px 14px"></div><div style="display:flex;gap:6px;flex-wrap:wrap;padding:6px 14px">'+CHIPS.map(c=>`<button class="chip" data-ai="chip" data-q="${esc(c)}">${esc(c)}</button>`).join('')+'</div><div style="display:flex;gap:8px;padding:8px 14px 12px"><textarea id="ai_i" rows="1" placeholder="Спроси что-нибудь…" style="flex:1;resize:none;max-height:120px"></textarea><button data-ai="send">➤</button></div>';
 document.body.appendChild(ov);draw();
 ov.addEventListener('click',e=>{const b=e.target.closest('[data-ai]');if(!b)return;const k=b.dataset.ai;
  if(k=='close'){ov.remove();ov=null}
  else if(k=='clear'){HIST=[];keepH();draw()}
  else if(k=='chip')ask(b.dataset.q)
  else if(k=='send'){const i=ov.querySelector('#ai_i'),v=i.value;i.value='';ask(v)}});
 ov.querySelector('#ai_i').addEventListener('keydown',e=>{if(e.key=='Enter'&&!e.shiftKey){e.preventDefault();const i=e.target,v=i.value;i.value='';ask(v)}})}

/* ---- карточка в «Ещё» ---- */
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-aio]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();open()},true);
const card=()=>`<div class="card" data-aiw="1"><b>🤖 Помощник</b><div class="mu" style="margin:4px 0 8px">Спрашивай про расписание, ДЗ и заметки. Нужен вход в облако и интернет.</div><div class="row wrap"><button class="chip on" data-aio="1">Открыть чат</button></div></div>`;
const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(ui.tab=='more'){const app=document.querySelector('#app');if(app&&app.children[0]&&!app.querySelector('[data-aiw="1"]'))app.children[0].insertAdjacentHTML('afterend',card())}}catch(e){}return r};
window.__ai={ask,context,history:()=>HIST};
try{if(ui.tab=='more')render()}catch(e){}
})();
