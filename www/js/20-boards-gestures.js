(function(){
const B=()=>S.boards||(S.boards=[]),gb=id=>B().find(b=>b.id==id),CL=['#ffd966','#ff9ecb','#8de0a5','#8ec9ff','#c8a6ff','#ffb27a','#e6e6e6','#ffffff'];
const css=document.createElement('style');css.textContent=`#bd{position:fixed;inset:0;z-index:40;background:#0f1226;touch-action:none}#bsv{width:100%;height:100%;display:block;touch-action:none;background-image:radial-gradient(#ffffff18 1px,transparent 1px);background-size:24px 24px}
#bt{position:fixed;left:0;right:0;top:0;padding:calc(env(safe-area-inset-top,0px) + 6px) 8px 6px;display:flex;gap:6px;align-items:center;background:#14172bee;z-index:41}#bt b{flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.bb{position:fixed;left:8px;right:8px;display:flex;gap:6px;overflow-x:auto;padding:8px;border-radius:20px;background:#14172bf2;border:1px solid #ffffff22;z-index:41}#bb1{bottom:calc(env(safe-area-inset-bottom,0px) + 8px)}#bb2{bottom:calc(env(safe-area-inset-bottom,0px) + 74px)}.bb button{flex:none;min-width:44px;height:44px;font-size:18px;padding:0 10px}.bb .on{background:var(--ac)}
.bm{position:fixed;inset:0;z-index:50;background:#0009;display:flex;align-items:flex-end}.bm>div{width:100%;max-height:75vh;overflow:auto;background:#14172b;border-radius:22px 22px 0 0;padding:14px}.bm button{display:block;width:100%;margin:6px 0;text-align:left}.bm textarea{width:100%;min-height:110px}.sw{display:inline-block;width:34px;height:34px;border-radius:50%;margin:4px;border:2px solid #fff4}.bth{width:100%;height:80px;border-radius:10px;background:#0f1226}`;
document.head.appendChild(css);
let cb=null,tool='sel',sel=new Set(),hist=[],hi=0,vw={x:0,y:0,z:1},multi=0,cc=CL[0],shk='rect',cnA=null,g_=null,lt={},sk=0;const P=new Map();
const sv=()=>document.getElementById('bsv'),ps=o=>Math.max(...(o.pts||[[0]]).map(p=>0));
const SH=['rect','ell','dia','arrow'];
function bb(o){if(o.t=='pen'){const X=o.pts.map(p=>p[0]),Y=o.pts.map(p=>p[1]);return{x:Math.min(...X),y:Math.min(...Y),w:Math.max(...X)-Math.min(...X)||1,h:Math.max(...Y)-Math.min(...Y)||1}}
if(o.t=='cn'){const a=cb.objs.find(z=>z.id==o.a),b=cb.objs.find(z=>z.id==o.b);if(!a||!b)return{x:0,y:0,w:1,h:1};const A=bb(a),Bx=bb(b);return{x:Math.min(A.x,Bx.x),y:Math.min(A.y,Bx.y),w:Math.abs(A.x-Bx.x)+10,h:Math.abs(A.y-Bx.y)+10}}
return{x:Math.min(o.x,o.x+o.w),y:Math.min(o.y,o.y+o.h),w:Math.abs(o.w)||1,h:Math.abs(o.h)||1}}
const ctr=o=>{const b=bb(o);return[b.x+b.w/2,b.y+b.h/2]};
function edge(o,tx,ty){const b=bb(o),cx=b.x+b.w/2,cy=b.y+b.h/2,dx=tx-cx,dy=ty-cy;if(!dx&&!dy)return[cx,cy];const s=Math.min((b.w/2)/Math.abs(dx||1e-9),(b.h/2)/Math.abs(dy||1e-9));return[cx+dx*s,cy+dy*s]}
const wr=(s,n)=>{const out=[];String(s||'').split('\n').forEach(l=>{let c='';l.split(' ').forEach(w=>{if((c+' '+w).trim().length>n&&c){out.push(c);c=w}else c=(c+' '+w).trim()});out.push(c)});return out};
const tt=(o,x,y,fs,col,anc)=>{const L=wr(o.s,Math.max(3,Math.floor(Math.abs(o.w)/(fs*.56))));return`<text x="${x}" y="${y}" font-size="${fs}" fill="${col}" ${anc||''}>${L.map((l,i)=>`<tspan x="${x}" dy="${i?fs*1.25:0}">${esc(l)}</tspan>`).join('')}</text>`};
function ob(o){const b=bb(o),bd=o.ref?`<text x="${b.x+b.w-4}" y="${b.y+16}" font-size="14" text-anchor="end">🔗</text>`:'';let s='';
if(o.t=='st')s=`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="6" fill="${o.c}"/>`+tt(o,b.x+10,b.y+26,16,'#222');
else if(o.t=='tx')s=tt(o,b.x,b.y+22,o.fs||20,o.c=='#ffffff'||!o.c?'#fff':o.c);
else if(o.t=='fr')s=`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="${o.c}22" stroke="${o.c}" stroke-dasharray="8 6" stroke-width="2"/><text x="${b.x+8}" y="${b.y-8}" font-size="16" fill="#fff">${esc(o.s||'Фрейм')}</text>`;
else if(o.t=='im')s=`<image href="${o.src}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" preserveAspectRatio="none"/>`;
else if(o.t=='pen')s=`<path d="M${o.pts.map(p=>p.join(' ')).join('L')}" fill="none" stroke="${o.c}" stroke-width="${o.w||3}" stroke-linecap="round" stroke-linejoin="round"/>`;
else if(o.t=='cn'){const a=cb.objs.find(z=>z.id==o.a),c=cb.objs.find(z=>z.id==o.b);if(a&&c){const[p,q]=[edge(a,...ctr(c)),edge(c,...ctr(a))];s=ln(p,q,o.c||'#ccc')+(o.s?`<text x="${(p[0]+q[0])/2}" y="${(p[1]+q[1])/2-6}" font-size="14" fill="#fff" text-anchor="middle">${esc(o.s)}</text>`:'')}}
else if(o.t=='sh'){const f=o.c||'#8ec9ff';if(o.k=='ell')s=`<ellipse cx="${b.x+b.w/2}" cy="${b.y+b.h/2}" rx="${b.w/2}" ry="${b.h/2}" fill="${f}"/>`;else if(o.k=='dia')s=`<polygon points="${b.x+b.w/2},${b.y} ${b.x+b.w},${b.y+b.h/2} ${b.x+b.w/2},${b.y+b.h} ${b.x},${b.y+b.h/2}" fill="${f}"/>`;else if(o.k=='arrow')s=ln([o.x,o.y],[o.x+o.w,o.y+o.h],f);else s=`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="8" fill="${f}"/>`;if(o.k!='arrow'&&o.s)s+=tt({s:o.s,w:b.w},b.x+b.w/2,b.y+b.h/2,16,'#222','text-anchor="middle"')}
return s+bd}
function ln(p,q,c){const a=Math.atan2(q[1]-p[1],q[0]-p[0]),h=12;return`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${c}" stroke-width="3" stroke-linecap="round"/><polygon points="${q[0]},${q[1]} ${q[0]-h*Math.cos(a-.4)},${q[1]-h*Math.sin(a-.4)} ${q[0]-h*Math.cos(a+.4)},${q[1]-h*Math.sin(a+.4)}" fill="${c}"/>`}
function draw(){const g=document.getElementById('bg');if(!g)return;g.setAttribute('transform',`translate(${vw.x} ${vw.y}) scale(${vw.z})`);let s=cb.objs.map(ob).join('');
cb.objs.forEach(o=>{if(sel.has(o.id)){const b=bb(o);s+=`<rect x="${b.x-4}" y="${b.y-4}" width="${b.w+8}" height="${b.h+8}" fill="none" stroke="#8f7bff" stroke-width="${2/vw.z}" stroke-dasharray="${6/vw.z}"/>`}});
if(sel.size==1){const o=cb.objs.find(z=>sel.has(z.id));if(o&&['st','tx','sh','fr','im'].includes(o.t)&&o.k!='arrow'){const b=bb(o);s+=`<circle cx="${b.x+b.w+4}" cy="${b.y+b.h+4}" r="${11/vw.z}" fill="#8f7bff"/>`}}
if(cnA)s+=`<circle cx="${ctr(cb.objs.find(z=>z.id==cnA))[0]}" cy="${ctr(cb.objs.find(z=>z.id==cnA))[1]}" r="${8/vw.z}" fill="#ff5e7e"/>`;g.innerHTML=s}
function hs(){const t=document.getElementById('bt');if(t)t.querySelector('b').textContent=cb.n;const M={sel:'☝️',st:'🟨',tx:'T',sh:{rect:'◻️',ell:'⚪',dia:'◇',arrow:'➜'}[shk],cn:'🔗',pen:'✏️',fr:'▭',im:'🖼'};
document.getElementById('bb1').innerHTML=Object.keys(M).map(k=>`<button class="g ${tool==k?'on':''}" data-bt="${k}">${M[k]}</button>`).join('');
document.getElementById('bb2').style.display=sel.size?'flex':'none';document.getElementById('bb2').innerHTML=[['🎨','col'],['⧉','dup'],['🗑','del'],['⬆','up'],['⬇','dn'],['🧷','grp'],['⇤','aln'],['🔗','lnk'],['↗','opn'],['＋','mul'+(multi?'1':'0')]].map(([a,k])=>`<button class="g ${k=='mul1'?'on':''}" data-bx="${k}">${a}</button>`).join('')}
const sync=(h=1)=>{if(h){hist=hist.slice(0,hi+1);hist.push(JSON.stringify(cb.objs));if(hist.length>60)hist.shift();hi=hist.length-1}cb.ts=Date.now();save();draw();hs()};
function openB(id){cb=gb(id);if(!cb)return;ui.bd=id;sel.clear();tool='sel';cnA=null;vw=cb.vw||{x:40,y:100,z:1};hist=[JSON.stringify(cb.objs)];hi=0;document.getElementById('bd')?.remove();const d=document.createElement('div');d.id='bd';
d.innerHTML=`<svg id="bsv"><defs></defs><g id="bg"></g></svg><div id="bt"><button class="g sm" data-bx="back">‹</button><b></b><button class="g sm" data-bx="un">↶</button><button class="g sm" data-bx="re">↷</button><button class="g sm" data-bx="menu">⋯</button></div><div class="bb" id="bb2"></div><div class="bb" id="bb1"></div><input type="file" id="bim" accept="image/*" style="display:none">`;document.body.appendChild(d);draw();hs();bind()}
function closeB(){if(cb)cb.vw=vw;document.getElementById('bd')?.remove();cb=null;ui.bd=null;save();render()}
const mk=o=>{o.id=uid();cb.objs.push(o);return o};
const top=(x,y)=>{for(let i=cb.objs.length-1;i>=0;i--){const o=cb.objs[i],b=bb(o),m=o.t=='pen'||o.t=='cn'?10:0;if(x>=b.x-m&&x<=b.x+b.w+m&&y>=b.y-m&&y<=b.y+b.h+m)return o}};
const grp=o=>o.g?cb.objs.filter(z=>z.g==o.g):[o];
function inside(f){const b=bb(f);return cb.objs.filter(o=>o!==f&&o.t!='fr'&&(c=>c[0]>b.x&&c[0]<b.x+b.w&&c[1]>b.y&&c[1]<b.y+b.h)(ctr(o)))}
function shift(o,dx,dy){if(o.t=='pen')o.pts=o.pts.map(p=>[p[0]+dx,p[1]+dy]);else if(o.t!='cn'){o.x+=dx;o.y+=dy}}
function mod(title,html,fn){const m=document.createElement('div');m.className='bm';m.innerHTML=`<div><b>${title}</b>${html}</div>`;document.body.appendChild(m);const t0=Date.now();m.onclick=e=>{if(e.target===m){if(Date.now()-t0>500)m.remove()}else{const b=e.target.closest('[data-m]');if(b){m.remove();fn(b.dataset.m,m)}}};setTimeout(()=>m.querySelector('textarea')?.focus(),60);return m}
const menu=(t,items)=>mod(t,items.map((x,i)=>`<button class="g" data-m="${i}">${x[0]}</button>`).join(''),i=>items[i][1]());
function edit(o){const m=mod('Текст и цвет',`<textarea id="bte">${esc(o.s||'')}</textarea><div>${CL.map(c=>`<span class="sw" style="background:${c}" data-sw="${c}"></span>`).join('')}</div><button data-m="ok">Готово</button>`,()=>{o.s=m.querySelector('#bte').value;o.c=m._c||o.c;sync()});m.addEventListener('click',e=>{const s=e.target.dataset?.sw;if(s)m._c=s})}
function refPick(o){if(window.pjPick)return window.pjPick(o,()=>sync());const it=[...S.notes.map(n=>['📝 '+(n.title||'Без названия'),'n:'+n.id]),...S.hw.map(h=>['📚 '+h.title,'h:'+h.id]),...(S.subj||[]).map(n=>['🎓 '+n,'s:'+n])];if(o.ref)it.unshift(['✕ Убрать связь','']);
const m=mod('Связать с…',it.map((x,i)=>`<button class="g" data-m="${i}">${esc(x[0])}</button>`).join(''),i=>{o.ref=it[i][1]||undefined;sync()})}
function openRef(r){const[k,id]=[r[0],r.slice(2)];closeB();if(k=='n'){ui.tab='notes';ui.note=S.notes.find(n=>n.id==id)?.id;render()}else if(k=='s'){ui.tab='subj';ui.sj=id;render()}else{const x=document.createElement('span');x.dataset.a='hwo:'+id;document.body.appendChild(x);x.click();x.remove()}}
function act(a){const so=cb.objs.filter(o=>sel.has(o.id));
if(a=='back')return closeB();if(a=='un'||a=='re'){const n=hi+(a=='un'?-1:1);if(n<0||n>=hist.length)return;hi=n;cb.objs=JSON.parse(hist[hi]);sel.clear();return sync(0)}
if(a=='menu')return menu('Доска',[['✏️ Переименовать',()=>{const m=mod('Название',`<textarea id="bte">${esc(cb.n)}</textarea><button data-m="ok">Готово</button>`,()=>{cb.n=m.querySelector('#bte').value.trim()||cb.n;sync(0)})}],['📋 Шаблон',tpl],['🎓 Предмет',()=>menu('Предмет',[['— без предмета',()=>{cb.sub='';sync(0)}],...(S.subj||[]).map(n=>[n,()=>{cb.sub=n;sync(0)}])])],['🃏 Добавить карточку-ссылку',()=>window.pjAdd?pjAdd(cb,()=>sync()):0],['🖼 Экспорт PNG',exp],['🗑 Удалить доску',()=>{S.boards=B().filter(b=>b!=cb);closeB()}]]);
if(a=='mul0'||a=='mul1'){multi=!multi;return hs()}if(!so.length)return;
if(a=='del'){cb.objs=cb.objs.filter(o=>!sel.has(o.id)&&!sel.has(o.a)&&!sel.has(o.b));sel.clear()}
else if(a=='dup'){const n=so.map(o=>{const c=JSON.parse(JSON.stringify(o));c.id=uid();shift(c,24,24);cb.objs.push(c);return c});sel=new Set(n.map(o=>o.id))}
else if(a=='up'){cb.objs=[...cb.objs.filter(o=>!sel.has(o.id)),...so]}else if(a=='dn'){cb.objs=[...so,...cb.objs.filter(o=>!sel.has(o.id))]}
else if(a=='grp'){const g=so.every(o=>o.g&&o.g==so[0].g);const id=uid();so.forEach(o=>o.g=g?undefined:id)}
else if(a=='col'){return mod('Цвет',CL.map(c=>`<span class="sw" style="background:${c}" data-m="${c}"></span>`).join(''),c=>{so.forEach(o=>o.c=c);cc=c;sync()})}
else if(a=='aln'){return menu('Выровнять',[['По левому краю',()=>al('x')],['По центру',()=>al('cx')],['По верхнему краю',()=>al('y')],['По середине',()=>al('cy')]])}
else if(a=='lnk')return refPick(so[0]);else if(a=='opn'){return so[0].ref&&window.pjPreview?pjPreview(so[0],closeB,()=>sync()):so[0].ref?openRef(so[0].ref):toast('Сначала свяжи (🔗)')}
sync()}
function al(k){const so=cb.objs.filter(o=>sel.has(o.id)&&o.t!='cn'),b=so.map(bb),m=k=='x'?Math.min(...b.map(z=>z.x)):k=='y'?Math.min(...b.map(z=>z.y)):k=='cx'?b.reduce((s,z)=>s+z.x+z.w/2,0)/b.length:b.reduce((s,z)=>s+z.y+z.h/2,0)/b.length;so.forEach((o,i)=>{const z=b[i];shift(o,k=='x'?m-z.x:k=='cx'?m-z.x-z.w/2:0,k=='y'?m-z.y:k=='cy'?m-z.y-z.h/2:0)});sync()}
function tpl(){const T={'🧠 Майнд-карта':()=>{const c=mk({t:'sh',k:'ell',x:-90,y:-50,w:180,h:100,c:'#c8a6ff',s:'Тема'});[[-330,-260],[170,-260],[-330,160],[170,160]].forEach(([x,y],i)=>{const s=mk({t:'st',x,y,w:160,h:100,c:CL[i],s:'Идея '+(i+1)});mk({t:'cn',a:c.id,b:s.id,c:'#ccc'})})},
'📋 Канбан':()=>['Сделать','В процессе','Готово'].forEach((n,i)=>{mk({t:'fr',x:i*290,y:0,w:270,h:480,c:CL[3+i],s:n});mk({t:'st',x:i*290+20,y:30,w:200,h:90,c:CL[i],s:'Задача'})}),
'🔀 Схема':()=>{const a=mk({t:'sh',k:'rect',x:0,y:0,w:160,h:80,c:'#8ec9ff',s:'Начало'}),b=mk({t:'sh',k:'dia',x:260,y:-20,w:160,h:120,c:'#ffd966',s:'Условие?'}),c=mk({t:'sh',k:'rect',x:520,y:0,w:160,h:80,c:'#8de0a5',s:'Конец'});mk({t:'cn',a:a.id,b:b.id,c:'#ccc'});mk({t:'cn',a:b.id,b:c.id,c:'#ccc'})},
'⏱ Таймлайн':()=>{mk({t:'sh',k:'arrow',x:0,y:0,w:900,h:0,c:'#ccc'});['Этап 1','Этап 2','Этап 3','Этап 4'].forEach((n,i)=>mk({t:'st',x:i*220,y:-130+(i%2)*170,w:180,h:90,c:CL[i],s:n}))},
'▦ Таблица':()=>{for(let r=0;r<3;r++)for(let c=0;c<3;c++)mk({t:'sh',k:'rect',x:c*170,y:r*90,w:160,h:80,c:r?'#e6e6e6':'#8ec9ff',s:r?'':'Колонка '+(c+1)})}};
menu('Шаблон',Object.keys(T).map(k=>[k,()=>{T[k]();vw={x:innerWidth/2-100,y:innerHeight/2,z:.8};sync()}]))}
function svgStr(){const os=cb.objs;if(!os.length)return null;const bs=os.filter(o=>o.t!='cn').map(bb),x0=Math.min(...bs.map(b=>b.x))-30,y0=Math.min(...bs.map(b=>b.y))-50,x1=Math.max(...bs.map(b=>b.x+b.w))+30,y1=Math.max(...bs.map(b=>b.y+b.h))+30;
return[`<svg xmlns="http://www.w3.org/2000/svg" width="${x1-x0}" height="${y1-y0}" viewBox="${x0} ${y0} ${x1-x0} ${y1-y0}"><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="#0f1226"/>${os.map(ob).join('')}</svg>`,x1-x0,y1-y0]}
function exp(){const r=svgStr();if(!r)return toast('Доска пуста');const[s,w,h]=r,im=new Image();im.onload=()=>{const k=Math.min(2,3000/Math.max(w,h)),c=document.createElement('canvas');c.width=w*k;c.height=h*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.toBlob(b=>window.fileOut(cb.n.replace(/[^\wа-яё-]+/gi,'_')+'.png',b,'image/png','share'))};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)}
/* ---- жесты ---- */
const wp=e=>{const r=sv().getBoundingClientRect();return[(e.clientX-r.left-vw.x)/vw.z,(e.clientY-r.top-vw.y)/vw.z]};
function bind(){const s=sv();let pin=null;
s.onpointerdown=e=>{s.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size==2){const[a,b]=[...P.values()];pin={d:Math.hypot(a[0]-b[0],a[1]-b[1]),m:[(a[0]+b[0])/2,(a[1]+b[1])/2],v:{...vw}};g_=null;return}
const[x,y]=wp(e),t=tool;
if(t=='pen'){g_={k:'pen',o:mk({t:'pen',pts:[[x,y]],c:cc=='#ffffff'?'#fff':cc,w:3})}}
else if(['st','tx','sh','fr'].includes(t))g_={k:'mk',x,y,sx:e.clientX,sy:e.clientY};
else if(t=='cn'){const o=top(x,y);if(!o||o.t=='cn')return;if(!cnA)cnA=o.id;else if(cnA!=o.id){mk({t:'cn',a:cnA,b:o.id,c:'#ccc'});cnA=null;tool='sel';sync()}draw();hs()}
else{if(sel.size==1){const o=cb.objs.find(z=>sel.has(z.id));if(o&&['st','tx','sh','fr','im'].includes(o.t)&&o.k!='arrow'){const b=bb(o);if(Math.hypot(x-(b.x+b.w),y-(b.y+b.h))<20/vw.z){g_={k:'rs',o};return}}}
const o=top(x,y);if(o){const now=Date.now();if(lt.id==o.id&&now-lt.t<320&&o.t!='pen'&&o.t!='im'&&o.k!='arrow'){lt={};return edit(o)}lt={id:o.id,t:now};
if(multi||!sel.has(o.id)){if(!multi)sel.clear();grp(o).forEach(z=>multi&&sel.has(z.id)?sel.delete(z.id):sel.add(z.id))}
const mv=new Set(cb.objs.filter(z=>sel.has(z.id)));[...mv].forEach(z=>z.t=='fr'&&inside(z).forEach(i=>mv.add(i)));g_={k:'mv',x,y,mv:[...mv].filter(z=>z.t!='cn'),moved:0};draw();hs()}
else{if(!multi)sel.clear();g_={k:'pan',x:e.clientX,y:e.clientY,v:{...vw}};draw();hs()}}};
s.onpointermove=e=>{if(!P.has(e.pointerId))return;P.set(e.pointerId,[e.clientX,e.clientY]);
if(P.size==2&&pin){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],z=Math.min(4,Math.max(.15,pin.v.z*d/pin.d)),r=s.getBoundingClientRect(),k=z/pin.v.z;vw={z,x:m[0]-r.left-(pin.m[0]-r.left-pin.v.x)*k,y:m[1]-r.top-(pin.m[1]-r.top-pin.v.y)*k};return draw()}
if(!g_)return;const[x,y]=wp(e);
if(g_.k=='pan'){vw={...g_.v,x:g_.v.x+e.clientX-g_.x,y:g_.v.y+e.clientY-g_.y};draw()}
else if(g_.k=='pen'){g_.o.pts.push([x,y]);draw()}
else if(g_.k=='mv'){const dx=x-g_.x,dy=y-g_.y;if(Math.hypot(dx,dy)*vw.z>4)g_.moved=1;g_.mv.forEach(o=>shift(o,dx,dy));g_.x=x;g_.y=y;draw()}
else if(g_.k=='rs'){const b=bb(g_.o);g_.o.w=Math.max(40,x-b.x);g_.o.h=Math.max(30,y-b.y);g_.o.x=b.x;g_.o.y=b.y;draw()}
else if(g_.k=='mk'){g_.ex=x;g_.ey=y}};
s.onpointerup=s.onpointercancel=e=>{P.delete(e.pointerId);if(P.size<2)pin=null;const g=g_;g_=null;if(!g)return;
if(g.k=='mk'){const[x,y]=wp(e),drag=Math.hypot(e.clientX-g.sx,e.clientY-g.sy)>12;let o;
if(tool=='st')o=mk({t:'st',x:x-80,y:y-80,w:160,h:160,c:cc=='#ffffff'?CL[0]:cc,s:''});else if(tool=='tx')o=mk({t:'tx',x:x,y:y-20,w:drag?Math.abs(x-g.x):240,h:40,c:'#ffffff',s:''});
else if(tool=='fr')o=mk(drag?{t:'fr',x:Math.min(g.x,x),y:Math.min(g.y,y),w:Math.abs(x-g.x),h:Math.abs(y-g.y),c:CL[3],s:'Фрейм'}:{t:'fr',x:x-200,y:y-150,w:400,h:300,c:CL[3],s:'Фрейм'});
else o=mk(shk=='arrow'?{t:'sh',k:'arrow',x:g.x,y:g.y,w:drag?x-g.x:160,h:drag?y-g.y:0,c:'#cccccc'}:{t:'sh',k:shk,x:drag?Math.min(g.x,x):x-80,y:drag?Math.min(g.y,y):y-50,w:drag?Math.abs(x-g.x):160,h:drag?Math.abs(y-g.y):100,c:cc=='#ffffff'?CL[3]:cc,s:''});
const tx=tool=='st'||tool=='tx';tool='sel';sel=new Set([o.id]);sync();if(tx)edit(o);return}
if(g.k=='pen'||g.k=='rs'||g.k=='mv'&&g.moved)sync();else{draw();hs()}};
}
document.addEventListener('click',e=>{const t=e.target,c=s=>t.closest?.(s);let b;
if(b=c('[data-bt]')){e.stopPropagation();const k=b.dataset.bt;if(k=='im')return document.getElementById('bim').click();if(k=='sh'&&tool=='sh')shk=SH[(SH.indexOf(shk)+1)%4];tool=k;cnA=null;return hs()}
if(b=c('[data-bx]')){e.stopPropagation();return act(b.dataset.bx)}
if(b=c('[data-bo]')){e.stopPropagation();return openB(b.dataset.bo)}
if(b=c('[data-a^="bdo:"]')){e.stopPropagation();e.preventDefault();return openB(b.dataset.a.slice(4))}
if(b=c('[data-a^="lnkb:"]')){e.stopPropagation();const n=NN();if(n){n.blocks.push({t:'bd',ref:b.dataset.a.slice(5),x:''});save();render()}return}
if(c('[data-a="tab:boards"]')){e.stopPropagation();e.preventDefault();ui.tab='notes';S.nsv='b';ui.note=null;ui.form=false;return render()}
if(c('[data-bn]')){e.stopPropagation();const o={id:uid(),n:'Доска '+(B().length+1),sub:ui.bsub||'',objs:[],ts:Date.now()};B().push(o);save();return openB(o.id)}
if(c('[data-bsn]')){e.stopPropagation();const n=ui.sj,o={id:uid(),n:'Доска: '+n,sub:n,objs:[],ts:Date.now()};S.hw.filter(h=>h.sub==n&&h.st!='done').slice(0,12).forEach((h,i)=>o.objs.push({id:uid(),t:'st',x:(i%4)*190,y:Math.floor(i/4)*190,w:170,h:170,c:CL[i%6],s:h.title,ref:'h:'+h.id}));B().push(o);save();return openB(o.id)}
},true);
document.addEventListener('change',e=>{if(e.target.id!='bim'||!e.target.files[0])return;const f=e.target.files[0],r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,700/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);const w=Math.min(300,c.width),o=mk({t:'im',src:c.toDataURL('image/jpeg',.7),x:(innerWidth/2-vw.x)/vw.z-w/2,y:(innerHeight/2-vw.y)/vw.z-w*c.height/c.width/2,w,h:w*c.height/c.width});tool='sel';sel=new Set([o.id]);sync()};im.src=r.result};r.readAsDataURL(f);e.target.value=''});
/* ---- список досок ---- */
function thumb(b){const t=cb;cb=b;try{const os=b.objs.filter(o=>o.t!='cn'&&o.t!='pen'),bs=os.map(bb);if(!bs.length)return'<div class="bth"></div>';const x0=Math.min(...bs.map(z=>z.x))-10,y0=Math.min(...bs.map(z=>z.y))-10,x1=Math.max(...bs.map(z=>z.x+z.w))+10,y1=Math.max(...bs.map(z=>z.y+z.h))+10;
return`<svg class="bth" viewBox="${x0} ${y0} ${x1-x0} ${y1-y0}" preserveAspectRatio="xMidYMid meet">${os.map((o,i)=>`<rect x="${bs[i].x}" y="${bs[i].y}" width="${bs[i].w}" height="${bs[i].h}" rx="6" fill="${o.t=='tx'?'#fff4':(o.c||'#8ec9ff')+(o.t=='fr'?'33':'')}"/>`).join('')}</svg>`}finally{cb=t}}
const thumbSafe=thumb;
function bdList(){const q=(ui.bq||'').toLowerCase(),L=B().filter(b=>!b.pj&&(!q||b.n.toLowerCase().includes(q)||(b.sub||'').toLowerCase().includes(q))).sort((a,b)=>(b.ts||0)-(a.ts||0));
return`<div class="row sp"><h1>Доски</h1><button data-bn="1">＋ Новая</button></div><input id="bq" placeholder="Поиск по доскам" value="${esc(ui.bq||'')}" style="margin:10px 0">`+(L.map(b=>`<div class="card" data-bo="${b.id}">${thumbSafe(b)}<div class="row sp" style="margin-top:8px"><b>${esc(b.n)}</b><span class="mu">${esc(b.sub||'')}</span></div></div>`).join('')||'<div class="card mu">Досок пока нет. Нажми «＋ Новая» — внутри есть шаблоны.</div>')}
document.addEventListener('input',e=>{if(e.target.id=='bq'){ui.bq=e.target.value;const p=e.target.selectionStart;render();const i=document.getElementById('bq');i&&(i.focus(),i.setSelectionRange(p,p))}});
window.bdListV=bdList;
const _r=render;render=function(){const t=ui.tab;if(t=='boards'){ui.tab='more';try{_r.apply(this,arguments)}finally{ui.tab=t}document.querySelector('#app').innerHTML=bdList();return}
const r=_r.apply(this,arguments);const app=document.querySelector('#app');
if(ui.tab=='subj'&&ui.sj&&app){const L=B().filter(b=>b.sub==ui.sj);app.insertAdjacentHTML('beforeend',`<h2>Доски</h2>${L.map(b=>`<div class="card" data-bo="${b.id}">🗂️ <b>${esc(b.n)}</b></div>`).join('')||'<div class="mu">—</div>'}<button class="g" style="margin-top:6px" data-bsn="1">＋ Доска из ДЗ предмета</button>`)}return r};
const _mo=more;more=function(){const h=_mo.apply(this,arguments);return typeof h!='string'?h:h.replace('<h1>Ещё</h1>','<h1>Ещё</h1><div class="row" style="margin:8px 0"><button class="g" style="flex:1" data-a="tab:boards">🗂️ Доски</button></div>')};
/* ---- заметки: блок «Доска», ссылка из блока ---- */
const _lp=lpick;lpick=function(){const h=_lp.apply(this,arguments);return typeof h!='string'?h:h+`<div class="card"><b>Доски</b>${B().map(b=>`<div class="chip" style="margin:4px 0" data-a="lnkb:${b.id}">🗂️ ${esc(b.n)}</div>`).join('')||'<div class="mu">Нет досок</div>'}</div>`};
window.bdLive=d=>{const t=cb;cb=d;try{const r=svgStr();return r?r[0].replace(/ width="[\d.]+" height="[\d.]+"/,' width="100%" height="100%"'):'<div class="mu" style="padding:34px 10px;text-align:center">Доска пуста — открой её и добавь стикеры</div>'}finally{cb=t}};
const bl=(b,i,p)=>{const d=gb(b.ref),rm=i!=null?`data-a="rm:${i}"`:p!=null?`data-a="nbx:${p}"`:'';return`<div class="blk bdem" style="flex-wrap:wrap"><div class="bdh"><button class="pl" style="flex:1" data-a="bdo:${esc(b.ref)}"><span class="pi">🗂️</span><span>${d?esc(d.n):'Доска удалена'}</span></button>${rm?`<button class="chip bdx" ${rm}>✕</button>`:''}</div>${d?`<div class="bdw" data-bdw="1"><div class="bdv">${window.bdLive(d)}</div><div class="bdc"><button data-bdz="out">−</button><button data-bdz="in">＋</button><button data-bdz="fit">⌂</button><button data-a="bdo:${esc(b.ref)}">⛶</button></div><div class="bdhint">Нажми, чтобы двигать и приближать</div></div>`:''}</div>`};
const _nb=nb;nb=function(b,i){return b&&b.t=='bd'?bl(b,i):_nb.apply(this,arguments)};const _lf=leaf;leaf=function(b,p){return b&&b.t=='bd'?bl(b,null,p):_lf.apply(this,arguments)};
window.boardFromBlock=p=>{const n=NN(),[a,i]=ga(n,p),b=a[i];if(!b)return toast('Сначала нажми в нужный блок');const txt=String(b.x||b.title||'').replace(/<[^>]*>/g,'').trim()||'Блок';
const L=B().slice().sort((x,y)=>(y.ts||0)-(x.ts||0));const put=d=>{cb=d;const xs=d.objs.length;d.objs.push({id:uid(),t:'st',x:(xs%5)*190,y:Math.floor(xs/5)*190+400*0,w:170,h:170,c:CL[xs%6],s:txt.slice(0,160),ref:'n:'+n.id});d.ts=Date.now();cb=null;save();toast('Стикер добавлен на «'+d.n+'»')};
mod('На какую доску?',`<button class="g" data-m="new">＋ Новая доска «${esc(n.title||'Заметка')}»</button>`+L.slice(0,8).map((d,k)=>`<button class="g" data-m="${k}">🗂️ ${esc(d.n)}</button>`).join(''),k=>{if(k=='new'){const d={id:uid(),n:'Доска: '+(n.title||'Заметка'),sub:n.sub||'',objs:[],ts:Date.now()};B().push(d);put(d)}else put(L[+k])})};
})();
