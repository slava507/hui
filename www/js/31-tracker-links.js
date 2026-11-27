/* Трекер: привязка задачи к подприложению и к конкретному объекту (тренировка, заметка, ДЗ, доска, предмет, раздел).
   Тап по такой задаче сразу открывает объект. Редактирование — кнопка ✎ справа. */
(function(){
const st=document.createElement('style');st.textContent=`.tk .tx i.tkl{display:block;margin-top:3px;font-size:12px;opacity:.8;font-style:normal;color:var(--ac)}.tkpen{flex:none;border:0;padding:6px 10px;opacity:.7}.tkgo{animation:tkgo .35s ease}@keyframes tkgo{50%{transform:scale(.97);opacity:.7}}`;
document.head.appendChild(st);
const KINDS=[['wk','🏋 Тренировки'],['note','📝 Заметки'],['hw','📚 ДЗ'],['board','🗂 Доски'],['subj','🎓 Предметы'],['tab','📂 Раздел приложения']];
const TABS=[['sched','📅 Расписание'],['plan','🏆 Планёр'],['cards','🗂 Карточки'],['quiz','🧪 Тесты'],['sr','🧠 Повторение'],['fin','💰 Финансы'],['mood','🌤 Настроение'],['stat','📊 Статистика'],['dg','📔 Дневник'],['files','📁 Файлы']];
const wkN=w=>(w.pg?w.pg+' · ':'')+w.n;
const kindOf=l=>!l?'':l.k=='wknext'?'wk':l.k;
function objs(k){
 if(k=='wk')return[['next','⭐ Тренировка дня (ближайшая)'],...(S.wk||[]).filter(w=>!w.rd).map(w=>[w.id,wkN(w)])];
 if(k=='note')return(S.notes||[]).map(n=>[n.id,n.title||'Без названия']);
 if(k=='hw')return[...(S.hw||[])].sort((a,b)=>(a.st=='done')-(b.st=='done')).map(h=>[h.id,(h.sub?h.sub+' · ':'')+h.title+(h.st=='done'?' ✓':'')]);
 if(k=='board')return(S.boards||[]).map(b=>[b.id,b.n||'Доска']);
 if(k=='subj')return(S.subj||[]).map(s=>[s,s]);
 if(k=='tab')return TABS;return[]}
const objVal=l=>!l?'':l.k=='wknext'?'next':l.k=='tab'?l.tab:l.k=='subj'?l.name:l.id;
const mk=(k,v)=>k=='wk'?(v=='next'?{k:'wknext'}:{k:'wk',id:v}):k=='tab'?{k:'tab',tab:v}:k=='subj'?{k:'subj',name:v}:{k,id:v};
window.tkLinkTxt=l=>{if(!l)return'';
 if(l.k=='wknext')return'🏋 Тренировка дня';
 if(l.k=='wk'){const w=(S.wk||[]).find(x=>x.id==l.id);return w?'🏋 '+wkN(w):''}
 if(l.k=='note'){const n=(S.notes||[]).find(x=>x.id==l.id);return n?'📝 '+(n.title||'Без названия'):''}
 if(l.k=='hw'){const h=(S.hw||[]).find(x=>x.id==l.id);return h?'📚 '+h.title:''}
 if(l.k=='board'){const b=(S.boards||[]).find(x=>x.id==l.id);return b?'🗂 '+(b.n||'Доска'):''}
 if(l.k=='subj')return(S.subj||[]).includes(l.name)?'🎓 '+l.name:'';
 if(l.k=='tab'){const t=TABS.find(x=>x[0]==l.tab);return t?t[1]:''}return''};
function clickHidden(attr){const b=document.createElement('button');b.dataset.a=attr;b.style.display='none';document.body.appendChild(b);b.click();b.remove()}
function tkOpen(l){if(!l)return;ui.form=false;ui.hwo=null;
 if(!window.tkLinkTxt(l))return toast('Объект удалён — открой ✎ и выбери другой');
 if(l.k=='hw'){ui.tab='hw';ui.note=null;ui.hwo=l.id;render();scrollTo(0,0)}
 else if(l.k=='board'){clickHidden('bdo:'+l.id)}
 else if(l.k=='subj'){clickHidden('sjo:'+l.name)}
 else if(window.planOpenLink)planOpenLink(l)}
window.tkOpen=tkOpen;
/* форма: блок «Привязать» перед кнопками */
const _tf=tkForm;
tkForm=function(){const h=_tf.apply(this,arguments),r=ui.tkdr;if(!r)return h;
 const k=r.lk!==undefined?r.lk:kindOf(r.lnk),L=k?objs(k):[],cur=objVal(r.lnk);
 const blk=`<label>🔗 Привязать к подприложению<select id="tk_lk"><option value="">— без привязки</option>${KINDS.map(([v,n])=>`<option value="${v}"${k==v?' selected':''}>${n}</option>`).join('')}</select></label>${k?`<label>Что именно<select id="tk_lo">${L.length?L.map(([v,n])=>`<option value="${esc(String(v))}"${String(cur)==String(v)?' selected':''}>${esc(n)}</option>`).join(''):'<option value="">Пока ничего нет</option>'}</select></label>`:''}`;
 const m='<div class="row" style="margin-top:12px"><button data-a="trs">';
 return h.includes(m)?h.replace(m,blk+m):h};
document.addEventListener('change',e=>{const t=e.target;if(!t||(t.id!='tk_lk'&&t.id!='tk_lo'))return;const r=ui.tkdr;if(!r)return;
 if(document.getElementById('tk_x')){r.x=document.getElementById('tk_x').value;r.t=document.getElementById('tk_t').value;r.sec=document.getElementById('tk_s').value}
 if(t.id=='tk_lk'){const k=t.value;r.lk=k;if(!k)r.lnk=null;else{const o=objs(k)[0];r.lnk=o?mk(k,o[0]):null}render()}
 else{const k=r.lk!==undefined?r.lk:kindOf(r.lnk);r.lnk=t.value!==''?mk(k,t.value):null}},true);
/* тап по задаче с привязкой — переход */
document.addEventListener('click',e=>{const el=e.target.closest?.('[data-a^="trgo:"]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();
 const t=(S.trk.tasks||[]).find(z=>z.id==el.dataset.a.slice(5));if(!t)return;
 el.closest('.tk')?.classList.add('tkgo');navigator.vibrate&&navigator.vibrate(10);setTimeout(()=>tkOpen(t.lnk),120)},true);
})();
