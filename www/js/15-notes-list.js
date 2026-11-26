/* ===== список заметок: категории, скрытые, Notion ===== */
nlist=function(){const q=(ui.nq||'').toLowerCase(),c=ui.nc||'main',has=n=>n.p&&S.notes.some(m=>m.id==n.p),F={main:n=>!n.hid&&!has(n),sub:n=>!n.hid&&has(n),fav:n=>!n.hid&&n.fav,hid:n=>n.hid,all:n=>!n.hid};
let l=S.notes.filter(n=>q?(c=='hid'?n.hid:!n.hid)&&(n.title+' '+(n.tags||'')+n.blocks.map(b=>plain(b.x)).join(' ')).toLowerCase().includes(q):F[c](n));l=[...l].sort((a,b)=>(b.fav?1:0)-(a.fav?1:0));
return l.map(n=>{const par=S.notes.find(m=>m.id==n.p),kids=S.notes.filter(m=>m.p==n.id).length;return`<div class="card" data-a="open:${n.id}"><div class="row sp"><b>${n.ic||'📄'} ${n.fav?'★ ':''}${esc(n.title||'Без названия')}</b><span class="mu">${par?esc(par.title):''}${kids?' ⤷ '+kids:''}</span></div><div class="mu">${esc(n.tags||'')}</div></div>`}).join('')||'<div class="card mu">Здесь пока пусто</div>'};
const notionCard=()=>`<div class="card"><b>Notion</b><div class="mu" style="margin:4px 0 8px">В Notion: ⋯ → Export → HTML (с подстраницами и картинками). Загрузите полученный zip.</div><div class="row wrap"><label class="btn" style="margin:0;color:#fff">⤓ Импорт zip<input id="nzip" type="file" accept=".zip" hidden></label><button class="g" data-a="nzexp">⤒ Экспорт zip</button><button class="g" data-a="nzimg">🖼 Картинки офлайн</button></div><div id="nzs" class="mu" style="margin-top:6px"></div></div>`;
const repSheet=()=>`<div class="sheet" data-a="nzclose"><div><b>Результат импорта</b><pre style="white-space:pre-wrap;font:inherit;margin:8px 0">${esc(ui.nrep)}</pre><button data-a="nzclose">Готово</button></div></div>`;
notes=function(){if(ui.note)return ned();const has=n=>n.p&&S.notes.some(m=>m.id==n.p),C={main:S.notes.filter(n=>!n.hid&&!has(n)).length,sub:S.notes.filter(n=>!n.hid&&has(n)).length,fav:S.notes.filter(n=>!n.hid&&n.fav).length,hid:S.notes.filter(n=>n.hid).length,all:S.notes.filter(n=>!n.hid).length},ch=(k,v)=>`<button class="chip${(ui.nc||'main')==k?' on':''}" data-a="ncat:${k}">${v} ${C[k]}</button>`;
return`<div class="row sp"><h1>Заметки</h1><button data-a="newnote">＋ Новая</button></div><div class="row wrap" style="margin:10px 0">${ch('main','Главные')}${ch('sub','Подстраницы')}${ch('fav','★')}${ch('hid','Скрытые')}${ch('all','Все')}</div><input id="nq" placeholder="Поиск по заметкам" value="${esc(ui.nq||'')}" style="margin-bottom:10px"><div id="nl">${nlist()}</div>${notionCard()}${ui.nrep?repSheet():''}`};
document.addEventListener('change',async e=>{const t=e.target;if(t.id!='nzip'||!t.files[0])return;e.stopImmediatePropagation();const s=$('#nzs');try{const r=await importNotion(await t.files[0].arrayBuffer(),m=>{if(s)s.textContent=m});ui.nrep=repTxt(r);ui.nc='main';render()}catch(x){toast('⚠ '+(x.message||x))}},true);
document.addEventListener('click',async ev=>{const el=ev.target.closest('[data-a]');if(!el)return;const[a,p]=el.dataset.a.split(':');if(!['nbx','nba','nck','tgn','nhide','lnkurl','nzexp','nzimg','nzclose','ncat'].includes(a))return;if(a=='nzclose'&&ev.target.closest('.sheet>div')&&ev.target!==el&&el.classList.contains('sheet'))return;ev.stopImmediatePropagation();const n=NN();
if(a=='ncat'){ui.nc=p}
else if(a=='nzclose')ui.nrep='';
else if(a=='nzexp'){exportNotion().catch(e=>toast('⚠ '+(e.message||e)));return}
else if(a=='nzimg'){cacheImages();return}
else if(a=='lnkurl'){const s=getSelection(),r=s.rangeCount?s.getRangeAt(0).cloneRange():null,u=await askText('Адрес ссылки (https://…)','https://');if(u&&r){s.removeAllRanges();s.addRange(r);document.execCommand('createLink',false,u)}return}
else if(a=='nhide'){n.hid=!n.hid;toast(n.hid?'Страница скрыта из общего списка':'Страница снова в списке')}
else if(a=='nbx'){const[arr,i]=ga(n,p);arr.splice(i,1);if(!arr.length&&p.includes('.'))arr.push({t:'t',x:''})}
else if(a=='nba'){const c=gp(n,p);(c.ch=c.ch||[]).push({t:'t',x:''});save();render();pfocus(p+'.'+(c.ch.length-1));return}
else if(a=='nck'){const b=gp(n,p);b.c=el.checked?1:0;el.nextElementSibling&&el.nextElementSibling.classList.toggle('done',el.checked);save();return}
else if(a=='tgn'){const b=gp(n,p);b.o=b.o?0:1;save();el.closest('.tgl').classList.toggle('open');return}
save();render()},true);
S.th=S.th||'std';applyTheme(pickTheme());
autoUpd();
schedN();
render();
