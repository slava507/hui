/* Расписание: номер пары определяется ВРЕМЕНЕМ начала (а не порядком в дне), пары разных подгрупп
   в одно время склеиваются в одну карточку; задачи Планёра стоят в списке дня золотыми/серебряными/бронзовыми карточками. */
(function(){
const st=document.createElement('style');st.textContent=`
.slt{display:flex;gap:12px;margin:10px 0;padding:12px;border-radius:18px;background:linear-gradient(160deg,#ffffff0d,#ffffff05);border:1px solid var(--bd);position:relative;overflow:hidden;animation:sltin .45s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0)*55ms)}
.slt.now{border-color:#8f7bff;box-shadow:0 0 0 1px #8f7bff66,0 8px 28px #7c6cff44}
.slt.now::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,#ffffff18 50%,transparent 70%);transform:translateX(-100%);animation:sltsh 3.2s ease-in-out infinite;pointer-events:none}
.slt .sr{flex:none;width:46px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;padding-top:2px;position:relative}
.slt .sr .no{width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:19px;background:linear-gradient(135deg,#7c6cff,#c06bff);color:#fff;box-shadow:0 4px 14px #7c6cff55}
.slt .sr .tt{font-size:11px;opacity:.75;line-height:1.25;text-align:center;white-space:nowrap}
.slt .sr::after{content:"";flex:1;width:2px;margin-top:6px;border-radius:2px;background:linear-gradient(#7c6cff88,transparent);min-height:8px}
.slt .sb{flex:1;min-width:0}
.slt .it{display:flex;gap:8px;align-items:flex-start;padding:2px 0 2px 10px;border-left:3px solid var(--c,#7c6cff);margin:0}
.slt .it+.it{margin-top:10px;padding-top:10px;border-top:1px dashed #ffffff30;border-radius:0 0 0 0}
.slt .it b{font-size:15px}.slt .sg{display:inline-block;font-size:11px;font-weight:700;padding:2px 8px;border-radius:8px;background:#2f7bff;color:#fff;margin-right:6px;vertical-align:1px}
.slt .it .row{margin-top:6px}
.slt .itm{flex:1;min-width:0}.hwb{flex:none;align-self:center;width:48px;height:58px;border-radius:15px;border:1px solid #ffffff2a;background:linear-gradient(160deg,#7c6cff40,#c06bff26);color:#fff;font-size:19px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0;box-shadow:0 4px 14px #7c6cff33}.hwb span{font-size:10px;font-weight:700;opacity:.9}.hwb:active{transform:scale(.9)}
.slt.mg::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:linear-gradient(#2f7bff,#c06bff)}
.pt{display:flex;gap:12px;align-items:center;margin:10px 0;padding:12px 14px;border-radius:18px;position:relative;overflow:hidden;animation:sltin .45s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0)*55ms);color:#10131f}
.pt.g1{background:linear-gradient(135deg,#ffe58a,#f2b632 55%,#c98a1a);box-shadow:0 6px 22px #f2b63255}
.pt.g2{background:linear-gradient(135deg,#f4f7fb,#b9c4d6 55%,#8d99ae);box-shadow:0 6px 22px #b9c4d644}
.pt.g3{background:linear-gradient(135deg,#f0bd8b,#c98b55 55%,#9a5a2e);box-shadow:0 6px 22px #c98b5544;color:#1d0f05}
.pt::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,#ffffff55 50%,transparent 65%);transform:translateX(-120%);animation:sltsh 4.5s ease-in-out infinite;pointer-events:none}
.pt .md{font-size:26px;flex:none}.pt .pb{flex:1;min-width:0}.pt b{font-size:15px}.pt .mu{color:inherit;opacity:.7;font-size:12px}
.pt input{width:22px;height:22px;flex:none;accent-color:#1d1d2e;margin:0}.pt.dn{opacity:.55}.pt.dn b{text-decoration:line-through}
.pt .gt{flex:none;font-size:12px;font-weight:700;padding:4px 8px;border-radius:10px;background:#00000022}
.sno{display:inline-block;min-width:20px;text-align:center;font-size:11px;font-weight:800;padding:1px 5px;border-radius:7px;background:#7c6cff;color:#fff;margin-right:6px}
@keyframes sltin{from{opacity:0;transform:translateY(16px) scale(.98)}to{opacity:1;transform:none}}
@keyframes sltsh{0%,55%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
`;document.head.appendChild(st);
const SEED=['08:30','10:10','11:50','14:00','15:40'];let memo=null,memoK='';
function bells(){const k=(S.events||[]).length+':'+((S.events||[])[0]||{}).id;if(memo&&k===memoK)return memo;
 const cnt={};for(const e of S.events||[]){const t=hm(e.s);cnt[t]=(cnt[t]||0)+1}
 const set=new Set(SEED);for(const t in cnt)if(cnt[t]>=3&&t>='07:00'&&t<='21:30')set.add(t);
 memo=[...set].sort();memoK=k;return memo}
window.slotNo=e=>{const i=bells().indexOf(hm(e.s));return i<0?0:i+1};
window.slotTag=e=>{const n=slotNo(e);return n?`<span class="sno">${n}</span>`:''};
const sel=e=>e.grp?'Подгр. '+e.grp:'';
function slotsOf(ev){const m=new Map();for(const e of ev){const k=hm(e.s);if(!m.has(k))m.set(k,[]);m.get(k).push(e)}
 return[...m.entries()].map(([t,a])=>({t,a,end:a.map(x=>hm(x.e)).sort().pop()}))}
function slotHTML(g,i,today){const n=slotNo(g.a[0]),ns=nowS(),now=today&&g.a.some(e=>e.s<=ns&&ns<e.e),mg=g.a.length>1;
 return`<div class="slt${now?' now':''}${mg?' mg':''}" style="--i:${i}"><div class="sr"><div class="no">${n||'•'}</div><div class="tt">${g.t}<br>${g.end}</div></div><div class="sb">${g.a.map(e=>`<div class="it" style="--c:${col(e.sub)}"><div class="itm">${e.grp?`<span class="sg">${sel(e)}</span>`:''}<b>${esc(e.sub)}</b><div class="mu">${[e.type,e.loc].filter(Boolean).map(esc).join(' · ')}</div>${hwc(e)}<div class="row"><button class="chip" data-a="ed:${e.id}">✏️ Изменить</button></div></div><button class="hwb" data-hwq="${e.id}" title="Задать ДЗ по этой паре">📚<span>ДЗ</span></button></div>`).join('')}</div></div>`}
function taskHTML(t,i){const p=window.planMedal?planMedal(t):'🥉',c=p=='🥇'?'g1':p=='🥈'?'g2':'g3',ok=t.done||(t.prog&&t.prog.v>=t.prog.t),nm=c=='g1'?'золото':c=='g2'?'серебро':'бронза';
 return`<div class="pt ${c}${ok?' dn':''}" style="--i:${i}"><input type="checkbox" data-pl="tg:${t.id}" ${ok?'checked':''}><div class="pb" data-pl="open"><b>${esc(t.n)}</b><div class="mu">${t.tm||'в течение дня'} · задача планёра</div></div><span class="md">${p}</span></div>`}
window.dayListHTML=function(day,ev){const today=day==ymd(new Date()),tasks=(S.plan||[]).filter(t=>t.due==day);
 const rows=[];slotsOf(ev).forEach(g=>rows.push({t:g.t,h:g}));tasks.forEach(t=>rows.push({t:t.tm||'',h:null,task:t}));
 rows.sort((a,b)=>a.t<b.t?-1:a.t>b.t?1:(a.task?-1:1));
 if(!rows.length)return'<div class="card"><span class="mu">В этот день занятий и задач нет</span></div>';
 return rows.map((r,i)=>r.task?taskHTML(r.task,i):slotHTML(r.h,i,today)).join('')};
})();
