/* ===== «Настроение»: режимы Неделя · Месяц · Год (задачи периода, отчёт по задаче) ===== */
(function(){
const X=window.plX;if(!X)return;
const td=()=>ymd(new Date()),P=d=>new Date(d+'T12:00'),WD=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const MN12=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'],MS=['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
const MC=['#ef5350','#ff9800','#ffd54f','#9ccc65','#43a047'],ME=['😞','😕','😐','🙂','😄'];
const SEG=[['day','📝 День'],['week','Неделя'],['month','Месяц'],['yr','Год'],['stat','📊 Итоги']];
const KN={w:'неделю',m:'месяц',y:'год'};
const st=document.createElement('style');st.textContent=`
.pnav{display:flex;align-items:center;gap:8px;margin:10px 0}.pnav b{flex:1;text-align:center;font-size:17px}
.pwk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin:8px 0}
.pcell{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 2px;border-radius:14px;background:var(--card);border:1px solid var(--bd);cursor:pointer;min-width:0;color:var(--tx)}
.pcell.now{border-color:var(--ac);box-shadow:0 0 0 1px var(--ac) inset}.pcell .pe{font-size:20px;line-height:1.2}.pcell .pd{font-size:11px;min-height:13px}
.pmh{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center;font-size:12px;color:var(--tx);opacity:.7;margin-top:8px}
.pmg{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:4px 0 8px}.pcell.sm{padding:9px 0;border-radius:10px;font-size:14px;position:relative}
.pcell.sm i{position:absolute;right:4px;top:4px;width:6px;height:6px;border-radius:50%;background:var(--ac)}
.pyr{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:8px 0}.pcell.mt{padding:12px 4px}.pcell.mt .mu{font-size:12px;text-align:center}
.pngr{width:100%;box-sizing:border-box;min-height:64px;resize:none;overflow:hidden;margin-top:6px;line-height:1.45}
.psum{display:flex;justify-content:space-between;gap:10px;font-size:14px;color:var(--tx);margin:6px 2px}
`;document.head.appendChild(st);

const addD=(d,n)=>{const o=P(d);o.setDate(o.getDate()+n);return ymd(o)};
const pkey=X.pkey;
const rng=(k,a)=>{if(k=='w'){const m=X.mon(a);return[m,addD(m,6)]}if(k=='m')return[a.slice(0,7)+'-01',ymd(new Date(+a.slice(0,4),+a.slice(5,7),0,12))];return[a.slice(0,4)+'-01-01',a.slice(0,4)+'-12-31']};
const shift=(k,a,n)=>{if(k=='w')return addD(a,7*n);if(k=='m'){const o=P(a);o.setDate(1);o.setMonth(o.getMonth()+n);return ymd(o)}return(+a.slice(0,4)+n)+'-01-01'};
const lab=(k,a)=>{const[d1,d2]=rng(k,a);if(k=='w'){const x=P(d1),y=P(d2);return x.getDate()+(x.getMonth()!=y.getMonth()?' '+MS[x.getMonth()]:'')+' – '+y.getDate()+' '+MS[y.getMonth()]+' '+y.getFullYear()}if(k=='m')return MN12[+a.slice(5,7)-1]+' '+a.slice(0,4);return a.slice(0,4)};

const leg=d=>{const o=S.diary&&S.diary[d];if(!o||(S.mood[d]||[]).length)return null;const m=typeof o=='object'?+(o.m||o.mood||0):0;return m>=1&&m<=5?m:null};
const avgM=d=>{const a=S.mood[d]||[];return a.length?a.reduce((s,e)=>s+e.m,0)/a.length:leg(d)};
const emo=a=>a?ME[Math.round(a)-1]:'·';

const inP=(t,k,key,d1,d2)=>t.per&&t.per.k==k?t.per.key==key:(!t.per&&t.due&&t.due>=d1&&t.due<=d2);
const cmp=(a,b)=>(X.isOk(a)-X.isOk(b))||((a.due||'9')<(b.due||'9')?-1:(a.due||'9')>(b.due||'9')?1:X.pts(b)-X.pts(a));

function strip(k,d1,d2){
 if(k=='w'){return`<div class="pwk">${[...Array(7)].map((_,i)=>{const d=addD(d1,i),n=S.plan.filter(t=>t.due==d&&!X.isOk(t)).length;return`<div class="pcell${d==td()?' now':''}" data-md2="${d}"><span class="mu">${WD[i]}</span><b>${+d.slice(8)}</b><span class="pe">${emo(avgM(d))}</span><span class="pd">${n?n+' зад.':''}</span></div>`}).join('')}</div>`}
 if(k=='m'){const off=(P(d1).getDay()+6)%7,n=+d2.slice(8);let c='<span></span>'.repeat(off);for(let i=1;i<=n;i++){const d=d1.slice(0,8)+String(i).padStart(2,'0'),a=avgM(d),has=S.plan.some(t=>t.due==d&&!X.isOk(t));c+=`<div class="pcell sm${d==td()?' now':''}" data-md2="${d}" style="${a?`background:${MC[Math.round(a)-1]}55`:''}">${i}${has?'<i></i>':''}</div>`}return`<div class="pmh">${WD.map(w=>`<span>${w}</span>`).join('')}</div><div class="pmg">${c}</div>`}
 const y=d1.slice(0,4);return`<div class="pyr">${MN12.map((nm,i)=>{const key=y+'-'+String(i+1).padStart(2,'0'),[a1,a2]=rng('m',key+'-01');let s=0,c=0;for(let j=1;j<=+a2.slice(8);j++){const v=avgM(key+'-'+String(j).padStart(2,'0'));if(v){s+=v;c++}}
  const L=S.plan.filter(t=>inP(t,'m',key,a1,a2)),dn=L.filter(X.isOk).length;
  return`<div class="pcell mt${key==td().slice(0,7)?' now':''}" data-pm="${key}-01"><b>${nm}</b><span class="pe">${emo(c?s/c:null)}</span><span class="mu">${c?c+' дн.':''}${L.length?(c?' · ':'')+dn+'/'+L.length:''}</span></div>`}).join('')}</div>`}

function periodV(k){
 const a=ui.pan||td(),[d1,d2]=rng(k,a),key=pkey(k,a),f=ui.pf||(k=='y'?'goal':'all');
 const all=S.plan.filter(t=>inP(t,k,key,d1,d2)),L=all.filter(t=>f=='goal'?t.per:f=='dated'?!t.per:true).sort(cmp);
 const dn=all.filter(X.isOk).length,pct=all.length?Math.round(dn/all.length*100):0;
 let s=0,c=0,days=0;for(let d=d1;d<=d2;d=addD(d,1)){days++;const v=avgM(d);if(v){s+=v;c++}}
 const cur=pkey(k,td())==key,fl=[['all','Все'],['goal','Цели периода'],['dated','С датой']];
 const body=L.map(t=>ui.plf==t.id?X.form():X.card(t)).join('');
 return`<div class="pnav"><button class="g sm" data-pn="sh:-1">‹</button><b>${lab(k,a)}</b><button class="g sm" data-pn="sh:1">›</button>${cur?'':'<button class="chip" data-pn="today">Сегодня</button>'}</div>
 ${strip(k,d1,d2)}
 <div class="psum"><span>${c?'Среднее '+ME[Math.round(s/c)-1]+' '+(s/c).toFixed(1):'Настроение не отмечено'}</span><span>${c} из ${days} дн.</span></div>
 <div class="card"><div class="row sp"><b>Задачи</b><span class="mu">${dn} из ${all.length}</span></div><div class="pnbar"><i style="width:${pct}%"></i></div></div>
 <div class="row" style="gap:10px;margin:10px 0 6px"><button style="flex:1" data-pl="newp:${k}">＋ Задача на ${KN[k]}</button><button class="g" data-pj="${k}" data-pjk="${key}" data-pjl="${esc(lab(k,a))}">🃏 Пасьянс</button></div>
 <div class="pnfl">${fl.map(([v,n])=>`<button class="chip${f==v?' on':''}" data-pn="f:${v}">${n}</button>`).join('')}<button class="chip" data-pl="xa">${ui.plxAll?'Свернуть всё':'Развернуть всё'}</button></div>
 ${ui.plf=='new'?X.form():''}${body||(ui.plf=='new'?'':'<div class="card mu">В этом периоде задач пока нет</div>')}`}

function fixMood(app){
 const sg=[...app.querySelectorAll('.seg')].find(x=>x.querySelector('[data-mv]'));if(!sg)return;
 if(ui.mv=='year')ui.mv='yr';
 const mv=ui.mv,k={week:'w',month:'m',yr:'y'}[mv];
 sg.innerHTML=SEG.map(([v,n])=>`<button class="${mv==v?'on':''}" data-mv="${v}">${n}</button>`).join('');
 if(k){let n=sg.nextSibling;while(n){const nx=n.nextSibling;n.remove();n=nx}sg.insertAdjacentHTML('afterend',periodV(k))}
 else if(mv=='day')sg.insertAdjacentHTML('afterend','<div style="margin:8px 0"><button class="chip" data-mv="feed">🎞 Лента фото</button></div>');
 try{plGrow()}catch(e){}}

const _r=render;render=function(){const r=_r.apply(this,arguments);if(ui.tab=='mood'){try{const app=document.querySelector('#app');if(app)fixMood(app)}catch(e){console.warn('periods',e)}}return r};

document.addEventListener('click',e=>{const el=e.target.closest?.('[data-pn],[data-pm]');if(!el)return;e.stopPropagation();e.preventDefault();
 if(el.dataset.pm){ui.pan=el.dataset.pm;ui.mv='month';return render()}
 const[a,p]=el.dataset.pn.split(':'),k={week:'w',month:'m',yr:'y'}[ui.mv]||'w';
 if(a=='sh')ui.pan=shift(k,ui.pan||td(),+p);else if(a=='today')ui.pan=td();else if(a=='f')ui.pf=p;
 render()},true);

let tm=null;
document.addEventListener('input',e=>{const el=e.target;if(!el.dataset||!(el.dataset.pltx||el.dataset.plrep))return;
 const t=S.plan.find(x=>x.id==(el.dataset.pltx||el.dataset.plrep));if(!t)return;
 if(el.dataset.pltx)t.txt=el.value;else t.rep=el.value;
 el.style.height='auto';el.style.height=Math.max(el.scrollHeight+2,64)+'px';
 clearTimeout(tm);tm=setTimeout(()=>save(),400)});
document.addEventListener('input',e=>{if(e.target.id=='pl_t'){const a=e.target;a.style.height='auto';a.style.height=Math.max(a.scrollHeight+2,64)+'px'}});
})();
