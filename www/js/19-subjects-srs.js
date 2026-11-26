(function(){
const css=document.createElement('style');css.textContent=`.sjc{display:flex;justify-content:space-between;align-items:center;gap:8px}.ld{display:flex;gap:6px;margin:8px 0}.ld div{flex:1;text-align:center;font-size:11px}.ld i{display:block;height:34px;border-radius:8px;margin-bottom:3px}.srq{font-size:22px;text-align:center;padding:30px 10px;min-height:120px}.pins a{color:var(--ac)}`;
document.head.appendChild(css);
const DAY=864e5,LC=L=>L>=5?'#ff5e7e':L>=3?'#f5b942':L>=1?'#22c97b':'#ffffff14';
const load=k=>dayEv(k).length+S.hw.filter(x=>x.st!='done'&&x.due&&x.due.startsWith(k)).length;
/* ---- страницы предметов ---- */
function sjList(){return`<div class="row sp"><h1>Предметы</h1><button class="g sm" data-a="tab:more">‹</button></div>`+S.subj.map(n=>{const h=S.hw.filter(x=>x.sub==n&&x.st!='done').length,c=S.notes.filter(x=>x.sub==n).length;return`<div class="card sjc" data-sj="${esc(n)}"><b>${esc(n)}</b><span class="mu">ДЗ ${h} · заметок ${c}</span></div>`}).join('')}
function sjPage(n){const now=nowS(),st=n.toLowerCase().slice(0,6),ev=allEv().filter(e=>e.sub==n&&e.s>=now).sort((a,b)=>a.s<b.s?-1:1).slice(0,4),
hw=S.hw.filter(x=>x.sub==n).sort((a,b)=>(a.st=='done')-(b.st=='done')||String(a.due||'9').localeCompare(String(b.due||'9'))),nt=S.notes.filter(x=>x.sub==n),
qz=(S.quiz||[]).filter(t=>String(t.n).toLowerCase().includes(st)),dk=(S.decks||[]).filter(d=>String(d.n).toLowerCase().includes(st)),pins=(S.pins||{})[n]||[];
const sec=(t,b)=>`<h2>${t}</h2>${b||'<div class="mu">—</div>'}`;
return`<div class="row sp"><button class="g sm" data-sjb="1">‹</button><h1 style="flex:1;margin:0 10px;font-size:20px">${esc(n)}</h1></div>
${sec('Ближайшие пары',ev.map(e=>`<div class="card">${e.s.slice(8,10)}.${e.s.slice(5,7)} ${hm(e.s)}–${hm(e.e)} <span class="mu">${[e.type,e.loc].filter(Boolean).map(esc).join(' · ')}</span></div>`).join(''))}
${sec('ДЗ',hw.map(x=>`<div class="card" data-a="hwo:${x.id}">${x.st=='done'?'🟢':x.st=='prog'?'🟡':'🔴'} <b>${esc(x.title)}</b> <span class="mu">${x.due?x.due.slice(8,10)+'.'+x.due.slice(5,7):''}</span></div>`).join(''))}
<h2>Заметки</h2>${nt.map(x=>`<div class="card" data-a="onote:${x.id}">📝 <b>${esc(x.title||'Без названия')}</b></div>`).join('')||'<div class="mu">—</div>'}<button class="g" style="margin-top:6px" data-sjn="1">＋ Заметка по предмету</button>
${sec('Тесты и карточки',qz.map(t=>`<div class="card" data-a="tab:quiz">🧪 ${esc(t.n)}</div>`).join('')+dk.map(d=>`<div class="card" data-a="tab:cards">🗂 ${esc(d.n)} <span class="mu">${d.cards.length}</span></div>`).join(''))}
<h2>Материалы</h2><div class="pins">${pins.map((p,i)=>`<div class="row sp card"><a href="${esc(p.u)}" target="_blank">${esc(p.t||p.u)}</a><button class="chip" data-pd="${i}">✕</button></div>`).join('')}</div>
<div class="row" style="margin-top:6px"><input id="pt" placeholder="Название"><input id="pu" placeholder="Ссылка"><button data-pa="1">＋</button></div>`}
/* ---- повторение карточек ---- */
const IV=[0,1,3,7,16,35];
const srQ=()=>{const q=[];(S.decks||[]).forEach(d=>d.cards.forEach(k=>{if(!k.sr||k.sr.due<=Date.now())q.push([d.id,k.id])}));return q.sort(()=>Math.random()-.5).slice(0,30)};
function srV(){const s=ui.sr,hd=`<div class="row sp"><h1>Повторение</h1><button class="g sm" data-srs="x">‹</button></div>`;
if(!s){const q=srQ();return hd+`<div class="card"><b>К повторению: ${q.length}</b><div class="mu" style="margin:6px 0">Карточки из всех колод. Чем увереннее отвечаешь, тем реже они возвращаются.</div>${q.length?'<button data-srs="go">Начать</button>':'<div class="mu">На сегодня всё 🎉</div>'}</div>`}
if(s.i>=s.q.length)return hd+`<div class="card" style="text-align:center"><div style="font-size:42px">🎉</div><b>Готово: ${s.q.length}</b><br><button style="margin-top:10px" data-srs="x">Закончить</button></div>`;
const d=S.decks.find(x=>x.id==s.q[s.i][0]),k=d&&d.cards.find(c=>c.id==s.q[s.i][1]);if(!k){s.i++;return srV()}
return hd+`<div class="mu">${s.i+1}/${s.q.length} · ${esc(d.n)}</div><div class="card srq">${esc(k.f)}${s.show?`<hr style="opacity:.2;margin:16px 0">${esc(k.b)}`:''}</div>${s.show?`<div class="row"><button class="g" style="flex:1" data-sr="0">Не помню</button><button class="g" style="flex:1" data-sr="1">Помню</button><button style="flex:1" data-sr="2">Легко</button></div>`:'<button style="width:100%" data-sr="s">Показать ответ</button>'}`}
function srRate(r){const s=ui.sr,d=S.decks.find(x=>x.id==s.q[s.i][0]),k=d&&d.cards.find(c=>c.id==s.q[s.i][1]);if(k){const lv=r==0?0:Math.min(((k.sr||{}).lv||0)+(r==2?2:1),5);k.sr={lv,due:r==0?Date.now()+6e5:Date.now()+IV[lv]*DAY};save()}s.i++;s.show=false;render()}
/* ---- клики ---- */
document.addEventListener('click',e=>{const t=e.target,c=s=>t.closest?.(s),go=(tab,f)=>{e.stopPropagation();e.preventDefault();ui.tab=tab;ui.note=null;ui.form=false;f&&f();render()};let b;
if(b=c('[data-sj]'))return go('subj',()=>ui.sj=b.dataset.sj);
if(c('[data-sjb]'))return go('subj',()=>ui.sj=null);
if(b=c('[data-a^="sjo:"]'))return go('subj',()=>ui.sj=b.dataset.a.slice(4));
if(c('[data-a="tab:subj"]'))return go('subj',()=>ui.sj=null);
if(c('[data-a="tab:sr"]'))return go('sr',()=>ui.sr=null);
if(b=c('[data-srs]')){const v=b.dataset.srs;if(v=='go'){e.stopPropagation();ui.sr={q:srQ(),i:0,show:false};return render()}return go(v=='x'&&ui.sr&&ui.sr.i<ui.sr.q.length?'sr':'more',()=>ui.sr=null)}
if(b=c('[data-sr]')){e.stopPropagation();const v=b.dataset.sr;if(v=='s'){ui.sr.show=true;return render()}return srRate(+v)}
if(c('[data-sjn]')){const n=ui.sj,id=uid();S.notes.push({id,title:n,sub:n,blocks:[{t:'t',x:''}],at:Date.now()});save();return go('notes',()=>ui.note=id)}
if(c('[data-pa]')){e.stopPropagation();const u=$('#pu').value.trim();if(!u)return toast('Введите ссылку');S.pins=S.pins||{};(S.pins[ui.sj]=S.pins[ui.sj]||[]).push({t:$('#pt').value.trim(),u:/^https?:/.test(u)?u:'https://'+u});save();return render()}
if(b=c('[data-pd]')){e.stopPropagation();S.pins[ui.sj].splice(+b.dataset.pd,1);save();return render()}
if(c('[data-qerr]')){e.stopPropagation();const z=ui.qz,w=new Set(z.rv.map(r=>r.q)),qs=z.qs.filter(q=>w.has(san(q.q||q.title)));ui.qz={id:'err',qs:qs.length?qs:z.qs,i:0,sc:0,ms:0,rv:[]};return render()}
if(b=c('[data-a^="lnks:"]')){e.stopPropagation();const n=NN();if(n){n.blocks.push({t:'lk',ref:'s:'+b.dataset.a.slice(5),x:''});save();render()}}
},true);
/* ---- обёртки ---- */
const _r=render;render=function(){const t=ui.tab;if(t=='subj'||t=='sr'){ui.tab='more';try{_r.apply(this,arguments)}finally{ui.tab=t}document.querySelector('#app').innerHTML=t=='sr'?srV():ui.sj?sjPage(ui.sj):sjList();return}
return _r.apply(this,arguments)};
const _mo=more;more=function(){const h=_mo.apply(this,arguments);return typeof h!='string'?h:h.replace('<h1>Ещё</h1>','<h1>Ещё</h1><div class="row" style="margin:8px 0"><button class="g" style="flex:1" data-a="tab:subj">🎓 Предметы</button><button class="g" style="flex:1" data-a="tab:sr">🧠 Повторение</button></div>')};
const _qr=qRes;qRes=function(){const h=_qr.apply(this,arguments),z=ui.qz;return z&&z.ms?h+`<button style="width:100%;margin-top:10px" data-qerr="1">🛠 Работа над ошибками (${z.ms})</button>`:h};
const _rh=resH;resH=function(){const base=_rh.apply(this,arguments),q=ui.q.trim().toLowerCase();if(!q)return base;const m=s=>String(s||'').toLowerCase().includes(q);
const x=(S.decks||[]).map(d=>(m(d.n)?`<div class="card" data-a="tab:cards">🗂 <b>${esc(d.n)}</b></div>`:'')+d.cards.filter(c=>m(c.f)||m(c.b)).slice(0,6).map(c=>`<div class="card" data-a="tab:cards">🗂 ${esc(c.f)} <span class="mu">— ${esc(c.b)}</span></div>`).join('')).join('')+(S.quiz||[]).filter(t=>m(t.n)||t.qs.some(z=>m(z.q||z.title))).map(t=>`<div class="card" data-a="tab:quiz">🧪 <b>${esc(t.n)}</b></div>`).join('')+S.subj.filter(m).map(n=>`<div class="card" data-sj="${esc(n)}">🎓 <b>${esc(n)}</b></div>`).join('')+(S.trk?S.trk.tasks.filter(t=>m(t.x)).map(t=>`<div class="card" data-a="tab:trk">🔥 ${esc(t.x)}</div>`).join(''):'');
return base.includes('Ничего не найдено')?(x||base):base+x};
/* ---- ссылки на предметы в заметках ---- */
const _lp=lpick;lpick=function(){const h=_lp.apply(this,arguments);return typeof h!='string'?h:h+`<div class="card"><b>Предметы</b>${S.subj.map(n=>`<div class="chip" style="margin:4px 0" data-a="lnks:${esc(n)}">🎓 ${esc(n)}</div>`).join('')}</div>`};
const sl=(b,i)=>`<div class="blk"><button class="pl" data-a="sjo:${esc(b.ref.slice(2))}"><span class="pi">🎓</span><span>${esc(b.ref.slice(2))}</span></button>${i==null?'':`<button class="chip" style="border:0" data-a="rm:${i}">✕</button>`}</div>`;
const _nb=nb;nb=function(b,i){return b&&b.t=='lk'&&String(b.ref).startsWith('s:')?sl(b,i):_nb.apply(this,arguments)};
const _lf=leaf;leaf=function(b,p){return b&&b.t=='lk'&&String(b.ref).startsWith('s:')?sl(b):_lf.apply(this,arguments)};
})();
