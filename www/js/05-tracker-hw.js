/* ===== v7: Трекер, правка ДЗ, автодедлайн, анимации ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
body{background:radial-gradient(900px 500px at 0% -10%,#2a1b6e66,transparent),radial-gradient(700px 500px at 100% 0%,#ff5e6226,transparent),var(--bg);background-attachment:fixed}

@keyframes up{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.enter>*{animation:up .45s cubic-bezier(.2,.8,.2,1) both}.enter>*:nth-child(2){animation-delay:.05s}.enter>*:nth-child(3){animation-delay:.1s}.enter>*:nth-child(4){animation-delay:.15s}.enter>*:nth-child(n+5){animation-delay:.2s}
.enter .tk{animation:up .4s both;animation-delay:calc(var(--i)*35ms)}
button{transition:transform .12s,background .2s}button:active{transform:scale(.95)}
.tk{display:flex;align-items:center;gap:10px;padding:9px 4px}.tm{width:46px;font-variant-numeric:tabular-nums;color:var(--mu);font-size:13px;flex:none}
.dot{width:8px;height:8px;border-radius:50%;background:var(--bd);flex:none}
.tk.cur .dot{background:#ff6a88;box-shadow:0 0 14px #ff6a88;animation:pulse 1.6s infinite}.tk.cur .tx{font-weight:600}
.tk.dn .tx{color:var(--mu);text-decoration:line-through}.tx{flex:1}
.ck{position:relative;width:26px;height:26px;flex:none}.ck input{position:absolute;opacity:0;width:100%;height:100%;margin:0;z-index:2}
.ck b{position:absolute;inset:0;border:2px solid var(--mu);border-radius:9px;transition:.2s}
.ck input:checked+b{background:linear-gradient(135deg,#22c97b,#1fa2ff);border-color:transparent}
.ck input:checked+b:after{content:"✓";color:#fff;position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:16px}
.pop b{animation:pop .45s cubic-bezier(.2,1.6,.4,1)}@keyframes pop{0%{transform:scale(.6)}60%{transform:scale(1.25)}100%{transform:scale(1)}}
@keyframes pulse{50%{box-shadow:0 0 22px #ff6a88}}
.flame{display:inline-block;animation:flick 1.2s infinite alternate;transform-origin:50% 90%}@keyframes flick{from{transform:scale(1) rotate(-3deg)}to{transform:scale(1.12) rotate(3deg)}}
.conf{position:fixed;top:-30px;font-size:22px;z-index:40;pointer-events:none;animation:fall 1.8s ease-in forwards}@keyframes fall{to{transform:translateY(105vh) rotate(540deg);opacity:.2}}
.sec{display:flex;align-items:center;gap:8px;margin:18px 0 2px;font-weight:700}
.tx i{font-size:11px;color:var(--mu);font-style:normal;border:1px solid var(--bd);border-radius:8px;padding:0 6px;margin-left:4px}
.blk input[type=checkbox]{margin-top:7px}.blk>span{margin-top:6px;line-height:21px}
</style>`);
if(!S.th2){S.th2=1;if(S.theme=='auto')S.theme='dark'}
const SEC=[['m','🌅 Утро'],['d','☀️ День'],['e','🌙 Вечер']];
const SEED=[['05:00','Подъём, умывание, лёгкий завтрак','m'],['05:20','Спорт (20–30 минут)','m'],['05:50','Буфер: душ, переодеться','m'],['06:00','Чтение (30 минут)','m'],['06:30','Свободное время или форум','m',1],['07:20','Сборы и дорога','m',0,[1,2,3,4,5]],['','Шахматы и Duolingo (в перерывах между парами)','d',0,0,1],['17:20','Форум (30 минут)','d'],['17:50','Ужин и отдых','e'],['18:30','Домашние задания и учёба (1–1,5 часа)','e'],['19:30','Свободное время или другое занятие','e',1],['20:00','Чтение (30 минут)','e'],['20:30','Дыхательная практика','e'],['20:40','Повторение материала','e'],['20:55','Подготовка ко сну, без экранов','e'],['21:00','Отбой','e']];
if(!S.trk){S.trk={tasks:SEED.map(([t,x,sec,opt,days,gap])=>({id:uid(),t,x,sec,opt:opt||0,days:days||[1,2,3,4,5,6,7],gap:gap||0,n:gap?0:1})),done:{},fl:{}};save()}
ui.td=ymd(new Date());ui.tke=null;ui.tkdr=null;ui.hwe=null;ui.rp=null;ui.pop=null;ui.pt=null;
const wdn=d=>(new Date(d+'T00:00').getDay()+6)%7+1,isDone=(d,id)=>!!(S.trk.done[d]||{})[id];
const tkFor=d=>S.trk.tasks.filter(t=>t.days.includes(wdn(d))&&(!t.gap||dayEv(d).length>1)),req=d=>tkFor(d).filter(t=>!t.opt);
function gapTime(d){const L=dayEv(d);for(let i=0;i<L.length-1;i++)if((new Date(L[i+1].s)-new Date(L[i].e))/6e4>=15)return hm(L[i].e);return''}
function flameCheck(d){const R=req(d),all=R.length>0&&R.every(t=>isDone(d,t.id)),had=!!S.trk.fl[d];if(all)S.trk.fl[d]=1;else delete S.trk.fl[d];return all&&!had}
function streak(){let n=0,d=new Date();if(!S.trk.fl[ymd(d)])d.setDate(d.getDate()-1);while(S.trk.fl[ymd(d)]){n++;d.setDate(d.getDate()-1)}return n}
function celebrate(){navigator.vibrate?.(80);toast('🔥 День закрыт! +1 огонёк');for(let i=0;i<30;i++){const s=document.createElement('span');s.className='conf';s.textContent=['🔥','✨','⭐','🎉'][i%4];s.style.left=Math.random()*95+'%';s.style.animationDelay=Math.random()*.6+'s';document.body.appendChild(s);setTimeout(()=>s.remove(),2600)}}
function trkV(){const d=ui.td,T=tkFor(d),R=req(d),rd=R.filter(t=>isDone(d,t.id)).length,p=R.length?rd/R.length:0,C=289,to=C*(1-p),from=ui.rp!=null?ui.rp:C,today=d==ymd(new Date()),nw=nowS().slice(11),dt=new Date(d+'T00:00');ui.rpn=to;
const tm=t=>t.gap?gapTime(d):t.t,all=T.filter(t=>tm(t)&&tm(t)<=nw).sort((a,b)=>tm(a)<tm(b)?-1:1),cur=today&&all.length?all[all.length-1].id:null;let idx=0;
const items=sec=>[...T.filter(t=>t.sec==sec).map(t=>({t:tm(t)||(t.gap?'23:59':'00:00'),k:'t',o:t})),...(sec=='d'?dayEv(d).map(e=>({t:hm(e.s),k:'e',o:e})):[])].sort((a,b)=>a.t<b.t?-1:a.t>b.t?1:0);
const row=i=>{const st=`style="--i:${idx++}"`;if(i.k=='e')return`<div class="tk" ${st}><span class="tm">${hm(i.o.s)}</span><span class="dot" style="background:${col(i.o.sub)}"></span><div class="tx">🎓 ${esc(i.o.sub)} <i>до ${hm(i.o.e)}</i></div></div>`;
const t=i.o,dn=isDone(d,t.id);return`<div class="tk${dn?' dn':''}${cur==t.id?' cur':''}" ${st}><span class="tm">${tm(t)||'•'}</span><span class="dot"></span><label class="ck${ui.pop==t.id?' pop':''}"><input type="checkbox" data-a="trc:${t.id}" ${dn?'checked':''}><b></b></label><div class="tx" data-a="${t.lnk&&window.tkLinkTxt&&tkLinkTxt(t.lnk)?'trgo':'tre'}:${t.id}">${esc(t.x)}${t.opt?'<i>необяз.</i>':''}${t.n&&t.t?' 🔔':''}${t.lnk&&window.tkLinkTxt&&tkLinkTxt(t.lnk)?`<i class="tkl">↗ ${esc(tkLinkTxt(t.lnk))}</i>`:''}</div>${t.lnk&&window.tkLinkTxt&&tkLinkTxt(t.lnk)?`<button class="chip tkpen" data-a="tre:${t.id}">✎</button>`:''}</div>`};
return`<div class="card" style="background:linear-gradient(135deg,#2b1a7a,#6a2fd6 55%,#ff5e7e);border:0;color:#fff"><div class="row sp"><button class="g sm" data-a="trd:-1">‹</button><div style="text-align:center"><div style="font-size:12px;opacity:.8">${today?'Сегодня':DAYS[(dt.getDay()+6)%7]}</div><b style="font-size:17px">${d.slice(8)}.${d.slice(5,7)}</b></div><button class="g sm" data-a="trd:1">›</button></div>
<div class="row" style="margin-top:6px"><svg width="118" height="118" viewBox="0 0 120 120"><defs><linearGradient id="gr"><stop offset="0" stop-color="#ffb347"/><stop offset="1" stop-color="#ff5e62"/></linearGradient></defs><circle cx="60" cy="60" r="46" fill="none" stroke="#ffffff30" stroke-width="10"/><circle id="rg" cx="60" cy="60" r="46" fill="none" stroke="url(#gr)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${from}" transform="rotate(-90 60 60)" style="transition:stroke-dashoffset .9s cubic-bezier(.2,.8,.2,1)"/><text x="60" y="60" text-anchor="middle" fill="#fff" font-size="26" font-weight="700">${rd}/${R.length}</text><text x="60" y="78" text-anchor="middle" fill="#ffffffaa" font-size="10">обязательных</text></svg>
<div style="padding-left:14px"><div style="font-size:34px;font-weight:800"><span class="flame" style="font-size:${34+Math.min(streak(),30)}px">${fst(streak())}</span> ${Object.keys(S.trk.fl).length}</div><div style="opacity:.85">огоньков всего</div><div style="margin-top:6px">Серия: <b>${streak()}</b> дн.</div>${S.trk.fl[d]?'<span class="tag" style="background:#22c97b;margin-top:8px">День закрыт ✓</span>':''}</div></div></div>
${ui.tke?tkForm():''}${SEC.map(([k,v])=>`<div class="sec">${v}</div><div>${items(k).map(row).join('')||'<div class="mu" style="padding:6px">—</div>'}</div>`).join('')}<div class="row" style="margin-top:14px"><button style="flex:1" data-a="tre:new">＋ Задача</button><button class="g" style="flex:1" data-a="trfz">${S.trk.fr[d]?'❄️ Снять заморозку':'❄️ Заморозить день'}</button></div>`}
function tkForm(){const r=ui.tkdr,n=ui.tke=='new';return`<div class="card"><b>${n?'Новая задача':'Редактирование'}</b><label>Что делать<input id="tk_x" value="${esc(r.x)}"></label><div class="row"><label style="flex:1">Время<input id="tk_t" type="time" value="${r.t||''}"></label><label style="flex:1">Раздел<select id="tk_s">${SEC.map(([k,v])=>`<option value="${k}"${r.sec==k?' selected':''}>${v}</option>`).join('')}</select></label></div><label>Дни</label><div class="row wrap">${DAYS.map((v,i)=>`<button class="chip${r.days.includes(i+1)?' on':''}" data-a="trday:${i+1}">${v}</button>`).join('')}</div><div class="row wrap" style="margin-top:8px"><button class="chip${r.opt?' on':''}" data-a="tropt">необязательная</button><button class="chip${r.n?' on':''}" data-a="trn">🔔 уведомление</button></div><div class="row" style="margin-top:12px"><button data-a="trs">Сохранить</button>${n?'':'<button class="g" data-a="trdel">Удалить</button>'}<button class="g" data-a="trcancel">Отмена</button></div></div>`}
function trkNotifs(L){let id=2000;const now=Date.now();for(let i=0;i<7;i++){const k=ymd(new Date(now+i*864e5));for(const t of tkFor(k)){if(!t.n||!t.t||t.gap||isDone(k,t.id))continue;const at=new Date(k+'T'+t.t+':00');if(at.getTime()>now)L.push({id:id++,title:'Трекер · '+t.t,body:t.x,schedule:{at,allowWhileIdle:true}})}}}
/* HW: auto deadline + edit */
function nearPZ(sub){const n=s=>String(s).toLowerCase().replace(/\s+/g,' ').trim(),t=nowS(),L=allEv().filter(e=>e.s>t&&n(e.sub)==n(sub)).sort((a,b)=>a.s<b.s?-1:1);return L.find(e=>/ПЗ/i.test(e.type))||L[0]||null}
const lbl=e=>e.s.slice(8,10)+'.'+e.s.slice(5,7)+' '+hm(e.s);
function autoDue(sub){const e=nearPZ(sub),h=$('#f_hint');if(!e){if(h)h.textContent='Пар по предмету не найдено — срок вручную';return}const l=$('#f_lid');if(!l)return;if(![...l.options].some(o=>o.value==e.id)){const o=document.createElement('option');o.value=e.id;o.textContent=lbl(e)+' '+e.sub;l.appendChild(o)}l.value=e.id;$('#f_due').value=e.s;if(h)h.textContent='К паре: '+lbl(e)+(e.type?' · '+e.type:'')+' — срок можно изменить'}
function syncDue(){let c=0;for(const x of S.hw)if(x.bound&&x.lid){const e=allEv().find(z=>z.id==x.lid);if(e&&e.s!=x.due){x.due=e.s;c++}}return c}
const _hv2=hwView;hwView=()=>ui.hwe?hwEditV():_hv2();
function hwEditV(){const x=S.hw.find(y=>y.id==ui.hwe);if(!x){ui.hwe=null;return _hv2()}const up=allEv().filter(e=>e.s>nowS()||e.id==x.lid).sort((a,b)=>a.s<b.s?-1:1).slice(0,60);
return`<div class="row sp"><button class="g sm" data-a="hwecancel">‹ Отмена</button><b>Редактирование</b><span></span></div><div class="card" style="margin-top:10px"><label>Предмет<select id="h_sub">${S.subj.map(s=>`<option${x.sub==s?' selected':''}>${esc(s)}</option>`).join('')}</select></label><label>Задание<input id="h_title" value="${esc(x.title)}"></label><label>К паре<select id="h_lid"><option value="">—</option>${up.map(e=>`<option value="${e.id}"${x.lid==e.id?' selected':''}>${lbl(e)} ${esc(e.sub)} ${esc(e.type)}</option>`).join('')}</select></label><label>Формат<select id="h_fmt"><option value="w"${x.fmt=='w'?' selected':''}>✍️ Письменно</option><option value="p"${x.fmt=='p'?' selected':''}>💻 Печатно</option></select></label><label>Примечание<textarea id="h_note" rows="3">${esc(x.note||'')}</textarea></label><label>Сдать до<input id="h_due" type="datetime-local" value="${x.due||''}"></label><button style="margin-top:12px" data-a="hwesave">Сохранить</button></div>`}
document.addEventListener('change',e=>{const t=e.target;if(t.id=='f_sub')autoDue(t.value);else if(t.id=='f_lid'||t.id=='h_lid'){const ev1=allEv().find(z=>z.id==t.value);if(ev1)$(t.id=='f_lid'?'#f_due':'#h_due').value=ev1.s}});
/* actions */
document.addEventListener('click',async ev=>{const el=ev.target.closest('[data-a]');if(!el)return;const[a,p]=el.dataset.a.split(':');
if(!['trd','trc','tre','trday','tropt','trn','trs','trdel','trcancel','hwe','hwesave','hwecancel'].includes(a))return;ev.stopImmediatePropagation();
const sync=()=>{const r=ui.tkdr;if(r&&$('#tk_x')){r.x=$('#tk_x').value;r.t=$('#tk_t').value;r.sec=$('#tk_s').value}};
if(a=='trd'){const d=new Date(ui.td+'T00:00');d.setDate(d.getDate()+(+p));ui.td=ymd(d)}
else if(a=='trc'){const D=S.trk.done[ui.td]=S.trk.done[ui.td]||{};if(el.checked){D[p]=1;navigator.vibrate?.(15)}else delete D[p];const nf=flameCheck(ui.td);ui.pop=p;save();render();if(nf)celebrate();return}
else if(a=='tre'){const t=p=='new'?{t:'',x:'',sec:'m',days:[1,2,3,4,5,6,7],opt:0,n:1}:S.trk.tasks.find(z=>z.id==p);ui.tke=p;ui.tkdr={x:t.x,t:t.t,sec:t.sec,days:[...t.days],opt:t.opt,n:t.n,lnk:t.lnk||null}}
else if(a=='trday'){sync();const r=ui.tkdr,i=+p;r.days=r.days.includes(i)?r.days.filter(z=>z!=i):[...r.days,i]}
else if(a=='tropt'){sync();ui.tkdr.opt=ui.tkdr.opt?0:1}
else if(a=='trn'){sync();ui.tkdr.n=ui.tkdr.n?0:1}
else if(a=='trcancel'){ui.tke=null}
else if(a=='trs'){sync();const r=ui.tkdr;if(!r.x.trim())return toast('⚠ Введите, что делать');if(!r.days.length)return toast('⚠ Выберите хотя бы один день');if(r.n&&!r.t)return toast('⚠ Для уведомления укажите время');
 if(ui.tke=='new')S.trk.tasks.push({id:uid(),t:r.t,x:r.x.trim(),sec:r.sec,days:r.days,opt:r.opt,n:r.n,gap:0,lnk:r.lnk||null});else Object.assign(S.trk.tasks.find(z=>z.id==ui.tke),{t:r.t,x:r.x.trim(),sec:r.sec,days:r.days,opt:r.opt,n:r.n,lnk:r.lnk||null});
 flameCheck(ui.td);if(save())toast('✓ Сохранено');ui.tke=null}
else if(a=='trdel'){if(!await ask('Удалить задачу из распорядка?'))return;S.trk.tasks=S.trk.tasks.filter(z=>z.id!=ui.tke);flameCheck(ui.td);save();ui.tke=null}
else if(a=='hwe')ui.hwe=p;
else if(a=='hwecancel')ui.hwe=null;
else if(a=='hwesave'){const x=S.hw.find(y=>y.id==ui.hwe),title=$('#h_title').value.trim();if(!title)return toast('⚠ Введите задание');const lid=$('#h_lid').value,due=$('#h_due').value,e=allEv().find(z=>z.id==lid);
 Object.assign(x,{sub:$('#h_sub').value,title,lid,fmt:$('#h_fmt').value,note:$('#h_note').value,due,bound:e&&e.s==due?1:0});if(save())toast('✓ Сохранено');ui.hwe=null}
render()},true);
const _r3=render;render=()=>{if(syncDue())save();const ch=ui.pt!==ui.tab;ui.pt=ui.tab;_r3();const A=$('#app');if(ch){A.classList.add('enter');setTimeout(()=>A.classList.remove('enter'),900)}
if(ui.tab=='trk'){const r=$('#rg');if(r)requestAnimationFrame(()=>requestAnimationFrame(()=>{r.style.strokeDashoffset=ui.rpn;ui.rp=ui.rpn}))}else ui.rp=null;ui.pop=null};
const _ex4=extra;extra=()=>{const d=ymd(new Date()),R=req(d),n=R.filter(t=>isDone(d,t.id)).length;return`<div class="card row sp" data-a="tab:trk"><div><b><span class="flame">🔥</span> Трекер</b><div class="mu">${R.length?'Сделано '+n+' из '+R.length+' · серия '+streak()+' дн.':'Задач на сегодня нет'}</div></div><span>›</span></div>`+_ex4()};
