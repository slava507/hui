/* ===== 43: «Кинозал» — фильмы, сериалы и книги. Тёмный кинотеатр с золотом.
   Данные: S.media (массив с id → сам синхронизируется облаком). Обложки лежат в IndexedDB (поле cov.k → уходит в облако как файл).
   Автопоиск: TMDB (фильмы/сериалы, ключ хранится только на устройстве, localStorage 'pl_tmdb') и Open Library (книги, без ключа).
   Без интернета всё уже добавленное работает как обычно. ===== */
(function(){
S.media=S.media||[];
const F=(...a)=>(window.CapacitorWebFetch||window.fetch).apply(window,a);
/* ↓↓↓ ВСТАВЬ СВОЙ КЛЮЧ TMDB МЕЖДУ КАВЫЧКАМИ (тогда вводить его в приложении не нужно) ↓↓↓ */
const BUILTIN='eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJlNmEyYzUzZTM5MjIxYTM1NWFhOGQ3NjgwMWJkMGEwZCIsIm5iZiI6MTc5Njc5ODg1OC44MzEsInN1YiI6IjZiMThmOThhY2VkMTRlODQ5ZjI3OGExOSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.Qa-Cjr87jAfXlMHl2_RIIiv6ADQmdnmeGo1aOD7t_Zg';
const KEY=()=>{let k='';try{k=(localStorage.getItem('pl_tmdb')||'').trim()}catch(e){}return k||BUILTIN};
const KN={f:['Фильм','🎬','Фильмы'],s:['Сериал','📺','Сериалы'],b:['Книга','📖','Книги']};
const MS=['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
const WORDS=['','Мимо','Слабо','Так себе','Средне','Нормально','Неплохо','Хорошо','Очень хорошо','Великолепно','Шедевр'];
const stLab=(k,s)=>({want:{f:'Хочу посмотреть',s:'Хочу посмотреть',b:'Хочу прочитать'},now:{f:'Смотрю',s:'Смотрю',b:'Читаю'},done:{f:'Просмотрено',s:'Просмотрено',b:'Прочитано'}})[s][k];
const SH={fav:{f:'Любимые фильмы',s:'Любимые сериалы',b:'Любимые книги'},want:{f:'Хочу посмотреть · фильмы',s:'Хочу посмотреть · сериалы',b:'Хочу прочитать · книги'}};
const fd=d=>d?(+d.slice(8))+' '+MS[+d.slice(5,7)-1]+' '+d.slice(0,4):'';
const fdt=t=>{const d=new Date(t);return d.getDate()+' '+MS[d.getMonth()]+' '+d.getFullYear()+', '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const hue=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%360;return h};
const eco=()=>document.body.classList.contains('eco');
ui.cin=ui.cin||{sec:'fav',kind:'all',q:'',open:null,draft:'',pop:0,ovx:0};

const grain="url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
const st=document.createElement('style');st.textContent=`
html body.cine{background:radial-gradient(80% 45% at 50% 0,#2a0c14,transparent 72%),linear-gradient(180deg,#0b0709,#120a0d 60%,#080506) fixed!important}
body.cine #fab,body.cine #aur,body.cine #sea,body.cine #tod,body.cine #fx{display:none!important}
.ci{overflow-x:clip;--gold:#c9a45c;--gl:#f1d9a0;--iv:#efe6d4;--mt:#9a8f80;position:relative;color:var(--iv);min-height:80vh}
.ci button,.kdl button{background:none;box-shadow:none;border:0;color:inherit;font:inherit;cursor:pointer;min-height:0;overflow:visible}
.kbeam{position:fixed;top:0;left:50%;width:150vw;height:75vh;margin-left:-75vw;background:linear-gradient(180deg,#ffe2a024,transparent 75%);clip-path:polygon(46% 0,54% 0,100% 100%,0 100%);pointer-events:none;z-index:0;animation:kfk 5s ease-in-out infinite}
@keyframes kfk{0%,100%{opacity:.8}45%{opacity:1}50%{opacity:.6}55%{opacity:.95}}
.kgr{position:fixed;inset:-60px;background-image:${grain};opacity:.08;pointer-events:none;z-index:0;animation:kgr .7s steps(4) infinite}
@keyframes kgr{0%{transform:translate(0,0)}25%{transform:translate(-18px,12px)}50%{transform:translate(14px,-20px)}75%{transform:translate(-10px,-8px)}}
.kc{position:relative;z-index:1}
.khd{display:flex;align-items:center;justify-content:space-between;gap:8px}.kbk{width:40px;height:40px;border-radius:50%;border:1px solid #c9a45c55!important;color:var(--gl)!important;font-size:20px}
.ktl{text-align:center}.ktl small{display:block;font-size:10px;letter-spacing:.5em;color:var(--mt);text-transform:uppercase;margin-bottom:2px}
.ci h1{background:linear-gradient(100deg,#8a6a2c,#f1d9a0 40%,#c9a45c 60%,#8a6a2c) 0 0/220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;animation:kshim 7s linear infinite;font:600 26px Georgia,'Times New Roman',serif;letter-spacing:.3em;margin:0;text-align:center}
@keyframes kshim{to{background-position:-220% 0}}
.kst0{text-align:center;font-size:12px;color:var(--mt);letter-spacing:.12em;margin:6px 0 10px}
.kbulbs{display:flex;justify-content:space-between;padding:0 6px;margin:4px 0 12px}.kbulbs i{width:6px;height:6px;border-radius:50%;background:#e8c46a;box-shadow:0 0 8px #e8c46a;animation:kbl 1.6s ease-in-out infinite alternate;animation-delay:var(--d)}
@keyframes kbl{from{opacity:.25}to{opacity:1}}
.ksg{display:flex;border-bottom:1px solid #c9a45c33;margin-bottom:12px}.ksg button{flex:1;padding:11px 2px;font:600 13px Georgia,serif;letter-spacing:.06em;color:var(--mt);position:relative;transition:color .3s}
.ksg button.on{color:var(--gl)}.ksg button.on::after{content:"";position:absolute;left:18%;right:18%;bottom:-1px;height:2px;background:var(--gold);box-shadow:0 0 10px var(--gold);animation:kln .4s}
@keyframes kln{from{transform:scaleX(0)}}.ksg sup{color:var(--mt);font-size:10px;margin-left:3px}
.kfl{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin-bottom:10px}.kfl::-webkit-scrollbar{display:none}
.kch{flex:none;padding:6px 13px;border-radius:999px;border:1px solid #c9a45c55!important;color:var(--gl)!important;font-size:13px;transition:.25s}.kch.on{background:var(--gold)!important;color:#1a0d05!important;font-weight:700}
.ci input,.kdl input,.kdl textarea,.ci textarea{background:#ffffff0a;border:1px solid #c9a45c33;border-radius:12px;color:var(--iv,#efe6d4);padding:10px 12px;width:100%;margin-top:4px}
.ci input:focus,.kdl input:focus,.kdl textarea:focus,.ci textarea:focus{outline:0;border-color:#c9a45c;box-shadow:0 0 0 2px #c9a45c33}
.ksh{margin:6px 0 14px}.kstt{display:flex;align-items:baseline;gap:8px;font:600 17px Georgia,serif;color:var(--gl);letter-spacing:.04em;margin-bottom:4px}.kstt i{font:12px system-ui;color:var(--mt);font-style:normal}
.krow{display:flex;gap:14px;overflow-x:auto;padding:6px 2px 14px;scroll-snap-type:x proximity;scrollbar-width:none}.krow::-webkit-scrollbar{display:none}
.kp{flex:none;width:118px;scroll-snap-align:start;cursor:pointer;animation:kin .6s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i)*60ms)}
@keyframes kin{from{opacity:0;transform:translateY(24px) scale(.94)}}
.kpi{position:relative;aspect-ratio:2/3;border-radius:10px;overflow:hidden;background:#1a1114;box-shadow:0 10px 24px #000c,0 0 0 1px #c9a45c33;transition:transform .2s ease-out}
.kph,.kim{position:absolute;inset:0;width:100%;height:100%}.kim{object-fit:cover;opacity:0;transition:opacity .6s}.kim.ok{opacity:1}
.kph{display:flex;align-items:center;justify-content:center;background:linear-gradient(160deg,hsl(var(--h),35%,22%),#0b0709)}.kph b{font:600 44px Georgia,serif;color:var(--gl);opacity:.8}
.kpi s{position:absolute;inset:0;background:linear-gradient(115deg,transparent 38%,#ffffff30 50%,transparent 62%);transform:translateX(-130%);pointer-events:none;animation:ksw 6s ease-in-out infinite;animation-delay:calc(var(--i,0)*.6s)}
@keyframes ksw{0%,55%{transform:translateX(-130%)}100%{transform:translateX(130%)}}
.kh{position:absolute;top:6px;left:6px;color:#ff5e7e;text-shadow:0 0 8px #ff5e7e;font-size:15px}
.kr{position:absolute;right:6px;bottom:6px;min-width:26px;height:26px;border-radius:50%;background:#0b0709d9;border:1px solid var(--gold);color:var(--gl);font:700 13px Georgia,serif;display:flex;align-items:center;justify-content:center}
.kn{position:absolute;left:0;top:10px;background:var(--gold);color:#1a0d05;font:700 9px system-ui;letter-spacing:.12em;text-transform:uppercase;padding:3px 7px 3px 5px;border-radius:0 4px 4px 0;font-style:normal}
.kt{margin-top:8px;font:600 14px/1.25 Georgia,serif;color:var(--iv);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.ky{font-size:11px;color:var(--mt);letter-spacing:.08em;margin-top:2px}
.ktk{position:relative;display:flex;gap:12px;align-items:stretch;padding:10px 14px 10px 10px;margin:12px 0;border-radius:12px;background:linear-gradient(135deg,#2a0e16,#17090d);border:1px solid #c9a45c33;box-shadow:0 8px 20px #000a;cursor:pointer;animation:kin .5s both;animation-delay:calc(var(--i)*50ms)}
.ktk::before,.ktk::after{content:"";position:absolute;right:74px;width:16px;height:16px;border-radius:50%;background:#0d080a;border:1px solid #c9a45c33}.ktk::before{top:-9px}.ktk::after{bottom:-9px}
.ktp{flex:none;width:56px;aspect-ratio:2/3;border-radius:6px;position:relative;overflow:hidden}.ktb{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:3px}.ktb .kt{margin:0;font-size:16px}
.kdt{font-size:11px;color:var(--gold);letter-spacing:.1em;text-transform:uppercase}
.kts{flex:none;width:68px;border-left:2px dashed #c9a45c55;display:flex;flex-direction:column;align-items:center;justify-content:center}.kts b{font:700 30px Georgia,serif;color:var(--gl)}.kts small{font-size:10px;color:var(--mt)}
.kem{text-align:center;padding:50px 20px;color:var(--mt);font-family:Georgia,serif;line-height:1.7}.kem big{display:block;font-size:46px;margin-bottom:8px;filter:drop-shadow(0 0 14px #c9a45c66)}
.kadd{position:fixed;left:0;right:0;margin:auto;width:max-content;bottom:86px;z-index:20;padding:12px 28px!important;border-radius:30px!important;background:linear-gradient(135deg,var(--gl),var(--gold))!important;color:#1a0d05!important;font:700 15px Georgia,serif!important;letter-spacing:.06em;box-shadow:0 10px 30px #000,0 0 24px #c9a45c55!important;animation:kin .6s .3s both}
.kgb{background:linear-gradient(135deg,#f1d9a0,#c9a45c)!important;color:#1a0d05!important;font-weight:700!important;border-radius:12px!important;padding:10px 16px!important}
.kg{border:1px solid #c9a45c55!important;color:var(--gl)!important;border-radius:12px!important;padding:10px 16px!important}
/* страница записи */
.kdp{padding-bottom:30px}.kbg{position:absolute;top:-16px;left:-14px;right:-14px;height:440px;overflow:hidden;z-index:0;-webkit-mask-image:linear-gradient(#000 35%,transparent);mask-image:linear-gradient(#000 35%,transparent)}
.kbg .kph{display:none}.kbg .kim{filter:blur(26px) saturate(1.3);transform:scale(1.4)}.kbg .kim.ok{opacity:.42}
.kpw{display:flex;justify-content:center;margin:10px 0 16px;perspective:900px}.kpf{animation:kfl 6s ease-in-out infinite}@keyframes kfl{50%{transform:translateY(-7px)}}
.kpi.big{width:190px;box-shadow:0 26px 50px #000,0 0 0 1px #c9a45c66,0 0 60px #c9a45c22}
.kh2{font:600 25px/1.2 Georgia,serif;text-align:center;margin:0 6px;color:var(--gl);letter-spacing:.03em;animation:kin .6s .1s both}
.kmeta{text-align:center;font-size:12px;color:var(--mt);letter-spacing:.1em;margin:8px 0;animation:kin .6s .18s both}
.kchips{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:6px 0 12px}.kcp{padding:4px 11px;border-radius:8px;border:1px solid #c9a45c55;font-size:12px;color:var(--gl)}.kcp b{font-family:Georgia,serif;font-size:14px}
.kact{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;margin:8px 0 14px}.kheart{width:46px;height:46px;border-radius:50%;border:1px solid #c9a45c55!important;font-size:22px;color:var(--mt);transition:.3s}.kheart.on{color:#ff5e7e;border-color:#ff5e7e!important;text-shadow:0 0 12px #ff5e7e;background:#ff5e7e14!important}.kheart.kpop{animation:kpp .5s}
@keyframes kpp{40%{transform:scale(1.4)}}
.kbox{box-sizing:border-box;overflow:hidden;background:linear-gradient(160deg,#ffffff0b,#ffffff04);border:1px solid #c9a45c2e;border-radius:16px;padding:14px;margin-bottom:12px;animation:kin .6s .25s both}.kbox h3{margin:0 0 8px;font:600 15px Georgia,serif;color:var(--gl);letter-spacing:.06em}
.kbig{text-align:center;white-space:nowrap;font:700 54px Georgia,serif;background:linear-gradient(100deg,#8a6a2c,#f1d9a0 40%,#c9a45c 60%,#8a6a2c) 0 0/220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;animation:kshim 5s linear infinite;line-height:1}.kbig small{font-size:18px;opacity:.7}
.kwd{text-align:center;color:var(--mt);font:italic 14px Georgia,serif;margin:4px 0 10px;min-height:18px}
.kfr{display:flex;box-sizing:border-box;width:100%;gap:4px;padding:10px 6px;background:#080506;border-radius:6px;border-top:6px dotted #c9a45c55;border-bottom:6px dotted #c9a45c55}
.kfr button{flex:1 1 0;min-width:0;padding:0;height:38px;border-radius:3px;background:#1a1216;color:#6b5f52!important;font:700 14px Georgia,serif;transition:.2s}.kfr button.on{background:linear-gradient(160deg,#f1d9a0,#c9a45c);color:#1a0d05!important;box-shadow:0 0 12px #c9a45c66;transform:translateY(-2px)}
.kov{font:15px/1.6 Georgia,serif;color:#d8cdb8;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}.kov.x{display:block}
.kcr{font-size:13px;color:var(--mt);margin-top:8px;line-height:1.5}.kcr b{color:var(--gl);font-weight:600}
.kc1{padding:10px 0;border-top:1px solid #c9a45c22;white-space:pre-wrap;line-height:1.5}.kcd{display:flex;justify-content:space-between;font-size:11px;color:var(--gold);letter-spacing:.08em;margin-bottom:4px}.kcd button{color:var(--mt)!important}
/* занавес */
.kcur{position:fixed;inset:0;z-index:100;pointer-events:none}.kcur i{position:absolute;top:0;bottom:0;width:51%;background:repeating-linear-gradient(90deg,#3a0813 0,#6a1426 22px,#3a0813 46px);box-shadow:0 0 60px #000 inset}
.kcur i:first-child{left:0;border-right:3px solid #c9a45c;animation:kcl 1.3s .55s cubic-bezier(.7,0,.25,1) forwards}.kcur i:nth-child(2){right:0;border-left:3px solid #c9a45c;animation:kcr 1.3s .55s cubic-bezier(.7,0,.25,1) forwards}
.kcur b{position:absolute;left:0;right:0;top:44%;text-align:center;font:600 28px Georgia,serif;letter-spacing:.5em;color:#f1d9a0;text-shadow:0 0 24px #c9a45c;animation:kfo 1.1s .1s forwards;z-index:2}
@keyframes kcl{to{transform:translateX(-102%)}}@keyframes kcr{to{transform:translateX(102%)}}@keyframes kfo{60%{opacity:1}to{opacity:0}}
.kspk{position:fixed;z-index:110;color:#f1d9a0;text-shadow:0 0 8px #c9a45c;pointer-events:none;font-size:15px}
/* окна */
.kdl{position:fixed;inset:0;z-index:90;background:#000c;display:flex;align-items:flex-end;justify-content:center;animation:kfi .25s}@keyframes kfi{from{opacity:0}}
.kdi{width:100%;max-width:520px;max-height:90vh;overflow:auto;background:linear-gradient(180deg,#1d0c13,#0e0709);border:1px solid #c9a45c44;border-radius:22px 22px 0 0;padding:16px;color:#efe6d4;animation:kup .35s cubic-bezier(.2,.9,.3,1)}@keyframes kup{from{transform:translateY(60px);opacity:0}}
.kdh{display:flex;justify-content:space-between;align-items:center;font:600 18px Georgia,serif;color:#f1d9a0;margin-bottom:10px}.kchs{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}
.kdi label{display:block;margin-top:10px;font-size:12px;color:#9a8f80;letter-spacing:.06em}.kno{text-align:center;color:#9a8f80;padding:22px 10px;font-family:Georgia,serif;line-height:1.6}
.krs{display:flex;gap:10px;padding:8px;border-radius:12px;margin:6px 0;background:#ffffff08;cursor:pointer;animation:kin .4s both;animation-delay:calc(var(--i)*40ms)}.krs:active{background:#c9a45c22}
.krt{flex:none;width:44px;aspect-ratio:2/3;position:relative;border-radius:5px;overflow:hidden}.krs .kt{margin:0;-webkit-line-clamp:1}.kov2{font-size:12px;color:#9a8f80;margin-top:3px;line-height:1.35}
.kdi .kh0{font-size:12px;color:#9a8f80;line-height:1.6}`;
document.head.appendChild(st);

/* ---------- обложки ---------- */
const urls={};
function pst(m){const c=m.cov||{},ph=`<div class="kph" style="--h:${hue(m.t)}"><b>${esc((m.t||'?').trim().charAt(0).toUpperCase())}</b></div>`;
 if(c.k)return ph+`<img class="kim" data-km="${esc(c.k)}" data-ku="${esc(c.u||'')}" alt="">`;
 if(c.u)return ph+`<img class="kim" src="${esc(c.u)}" loading="lazy" alt="" onload="this.classList.add('ok')" onerror="this.remove()">`;
 return ph}
function hyd(){document.querySelectorAll('img[data-km]').forEach(im=>{if(im.getAttribute('src'))return;const k=im.dataset.km,show=u=>{im.onload=()=>im.classList.add('ok');im.src=u};
 if(urls[k])return show(urls[k]);
 fget(k).then(b=>{if(b&&!(b instanceof Blob))b=b.blob instanceof Blob?b.blob:null;if(b&&b.size){urls[k]=URL.createObjectURL(b);show(urls[k])}else if(im.dataset.ku)show(im.dataset.ku)}).catch(()=>{if(im.dataset.ku)show(im.dataset.ku)})})}
async function grab(u){try{const r=await F(u);if(!r.ok)return null;const b=await r.blob();return b&&b.size?b:null}catch(e){return null}}
async function saveCov(u){if(!u)return null;const b=await grab(u);if(b){try{const k=uid();await fput(k,b);return{k,u}}catch(e){}}return{u}}

/* ---------- сеть: TMDB и Open Library ---------- */
const IMG='https://image.tmdb.org/t/p/';
async function tm(path,params){const k=KEY();if(!k)throw new Error('nokey');const u=new URL('https://api.themoviedb.org/3'+path);Object.entries(params||{}).forEach(([a,b])=>u.searchParams.set(a,b));
 const h={};if(k.startsWith('eyJ'))h.Authorization='Bearer '+k;else u.searchParams.set('api_key',k);
 const r=await F(u.toString(),{headers:h});if(r.status==401)throw new Error('badkey');if(!r.ok)throw new Error('http '+r.status);return r.json()}
async function tmSearch(q,kind,year){const path='/search/'+(kind=='f'?'movie':'tv'),pr={query:q,language:'ru-RU',include_adult:'false'};if(year)pr[kind=='f'?'year':'first_air_date_year']=year;let d=await tm(path,pr);if(year&&!(d.results||[]).length){delete pr.year;delete pr.first_air_date_year;d=await tm(path,pr)}
 return(d.results||[]).slice(0,12).map(x=>({src:'tm',id:x.id,kind,t:x.title||x.name||'',year:(x.release_date||x.first_air_date||'').slice(0,4),ov:x.overview||'',rt:x.vote_average?+x.vote_average.toFixed(1):0,thumb:x.poster_path?IMG+'w92'+x.poster_path:'',poster:x.poster_path?IMG+'w500'+x.poster_path:''}))}
async function tmFull(r){const typ=r.kind=='f'?'movie':'tv',d=await tm('/'+typ+'/'+r.id,{language:'ru-RU',append_to_response:'credits'});let ov=d.overview;
 if(!ov){try{ov=(await tm('/'+typ+'/'+r.id,{language:'en-US'})).overview||''}catch(e){}}
 const cr=d.credits||{},dir=r.kind=='f'?(cr.crew||[]).filter(x=>x.job=='Director').map(x=>x.name):(d.created_by||[]).map(x=>x.name);
 return{t:d.title||d.name||r.t,year:(d.release_date||d.first_air_date||'').slice(0,4)||r.year,ov:ov||r.ov,genres:(d.genres||[]).map(g=>g.name),rt:d.vote_average?+d.vote_average.toFixed(1):r.rt,dir:dir.slice(0,2).join(', '),cast:(cr.cast||[]).slice(0,6).map(x=>x.name),runtime:d.runtime||(d.episode_run_time||[])[0]||0,seasons:d.number_of_seasons||0,eps:d.number_of_episodes||0,poster:d.poster_path?IMG+'w500'+d.poster_path:r.poster}}
async function olSearch(q){const r=await F('https://openlibrary.org/search.json?'+new URLSearchParams({q,limit:'10',fields:'key,title,author_name,first_publish_year,cover_i,number_of_pages_median'}));if(!r.ok)throw new Error('http');const d=await r.json();
 return(d.docs||[]).map(x=>({src:'ol',id:x.key,kind:'b',t:x.title||'',year:x.first_publish_year?String(x.first_publish_year):'',dir:(x.author_name||[]).slice(0,2).join(', '),pages:x.number_of_pages_median||0,ov:'',rt:0,thumb:x.cover_i?'https://covers.openlibrary.org/b/id/'+x.cover_i+'-M.jpg':'',poster:x.cover_i?'https://covers.openlibrary.org/b/id/'+x.cover_i+'-L.jpg':''}))}
async function olFull(r){let ov='',genres=[];try{const d=await(await F('https://openlibrary.org'+r.id+'.json')).json();ov=typeof d.description=='string'?d.description:(d.description&&d.description.value)||'';genres=(d.subjects||[]).slice(0,3)}catch(e){}return{ov:ov.split('\r\n\r\n')[0].slice(0,900),genres}}

/* ---------- разделы ---------- */
const all=()=>S.media;
function flt(){const c=ui.cin,q=(c.q||'').toLowerCase();return all().filter(m=>(c.kind=='all'||m.kind==c.kind)&&(!q||(m.t+' '+(m.dir||'')).toLowerCase().includes(q)))}
const card=(m,i,ribbon)=>`<div class="kp" style="--i:${i}" data-kx="open:${m.id}"><div class="kpi">${pst(m)}${ribbon&&m.st=='now'?'<em class="kn">Сейчас</em>':''}${m.fav?'<b class="kh">♥</b>':''}${m.my?`<span class="kr">${m.my}</span>`:''}<s></s></div><div class="kt">${esc(m.t)}</div><div class="ky">${esc(m.year||'')}</div></div>`;
const shelf=(title,L,ribbon)=>L.length?`<div class="ksh"><div class="kstt">${title}<i>${L.length}</i></div><div class="krow">${L.map((m,i)=>card(m,i,ribbon)).join('')}</div></div>`:'';
const ticket=(m,i)=>`<div class="ktk" style="--i:${i}" data-kx="open:${m.id}"><div class="ktp">${pst(m)}</div><div class="ktb"><div class="kt">${esc(m.t)}</div><div class="ky">${[KN[m.kind][1]+' '+KN[m.kind][0],m.year,m.dir].filter(Boolean).map(esc).join(' · ')}</div><div class="kdt">${fd(m.doneAt)||'без даты'}</div></div><div class="kts"><b>${m.my||'—'}</b><small>из 10</small></div></div>`;
const empty=(ic,txt)=>`<div class="kem"><big>${ic}</big>${txt}</div>`;
function body(){const c=ui.cin,L=flt(),kinds=c.kind=='all'?['f','s','b']:[c.kind];
 if(c.sec=='fav'){const out=kinds.map(k=>shelf(SH.fav[k],L.filter(m=>m.fav&&m.kind==k).sort((a,b)=>(b.ts||0)-(a.ts||0)))).join('');return out||empty('♥','Здесь живёт то, что ты любишь больше всего.<br>Отметь запись сердечком — и она появится на этой полке.')}
 if(c.sec=='want'){const out=kinds.map(k=>shelf(SH.want[k],L.filter(m=>m.st!='done'&&m.kind==k).sort((a,b)=>(a.st=='now'?0:1)-(b.st=='now'?0:1)||(b.ts||0)-(a.ts||0)),1)).join('');return out||empty('🎯','Список желаний пуст.<br>Добавь то, что давно хочешь посмотреть или прочитать.')}
 const D=L.filter(m=>m.st=='done').sort((a,b)=>String(b.doneAt||'').localeCompare(String(a.doneAt||''))||(b.ts||0)-(a.ts||0));
 return D.length?D.map(ticket).join(''):empty('🎟','Билетов пока нет.<br>Всё, что ты посмотрел или прочитал, соберётся здесь.')}
function list(){const c=ui.cin,A=all(),n={fav:A.filter(m=>m.fav).length,want:A.filter(m=>m.st!='done').length,done:A.filter(m=>m.st=='done').length},rated=A.filter(m=>m.my),avg=rated.length?(rated.reduce((s,m)=>s+m.my,0)/rated.length).toFixed(1):'';
 return`<div class="ci"><div class="kbeam"></div><div class="kgr"></div><div class="kc">
 <div class="khd"><button class="kbk" data-a="tab:more">‹</button><div class="ktl"><small>личный</small><h1>КИНОЗАЛ</h1></div><button class="kbk" data-kx="set">⚙</button></div>
 <div class="kst0">${A.length?A.length+' в коллекции'+(avg?' · средняя оценка '+avg:''):'твой личный кинотеатр и библиотека'}</div>
 <div class="kbulbs">${[...Array(22)].map((_,i)=>`<i style="--d:${(i*.23%1.6).toFixed(2)}s"></i>`).join('')}</div>
 <div class="ksg">${[['fav','♥ Любимое'],['want','🎯 Хочу'],['done','🎟 Просмотрено']].map(([k,v])=>`<button class="${c.sec==k?'on':''}" data-kx="sc:${k}">${v}<sup>${n[k]}</sup></button>`).join('')}</div>
 <div class="kfl">${[['all','Всё'],['f','🎬 Фильмы'],['s','📺 Сериалы'],['b','📖 Книги']].map(([k,v])=>`<button class="kch${c.kind==k?' on':''}" data-kx="fk:${k}">${v}</button>`).join('')}</div>
 <input id="kq" placeholder="Поиск по названию или автору" value="${esc(c.q||'')}" style="margin-bottom:12px">
 ${body()}<div style="height:90px"></div></div></div><button class="kadd" data-kx="add">＋ Добавить</button>`}

/* ---------- страница записи ---------- */
function detail(m){const c=ui.cin,meta=[KN[m.kind][1]+' '+KN[m.kind][0],m.year,(m.genres||[]).slice(0,3).join(', '),m.runtime?m.runtime+' мин':'',m.seasons?m.seasons+' сез.'+(m.eps?' · '+m.eps+' сер.':''):'',m.pages?m.pages+' стр.':''].filter(Boolean).map(esc).join(' · ');
 const pr=m.kind=='s'?'На какой серии остановился':m.kind=='b'?'На какой странице':'';
 const cm=(m.cm||[]).slice().reverse();
 return`<div class="ci kdp"><div class="kbeam"></div><div class="kgr"></div><div class="kbg">${pst(m)}</div><div class="kc">
 <div class="khd"><button class="kbk" data-kx="back">‹</button><span></span><button class="kbk" data-kx="edit">✎</button></div>
 <div class="kpw"><div class="kpf"><div class="kpi big">${pst(m)}<s></s></div></div></div>
 <h2 class="kh2">${esc(m.t)}</h2><div class="kmeta">${meta}</div>
 <div class="kchips">${m.rt?`<span class="kcp">TMDB <b>${(+m.rt).toFixed(1)}</b></span>`:''}${m.my?`<span class="kcp">Моя <b>${m.my}</b></span>`:''}${m.doneAt&&m.st=='done'?`<span class="kcp">${fd(m.doneAt)}</span>`:''}</div>
 <div class="kact"><button class="kheart${m.fav?' on':''}${c.pop?' kpop':''}" data-kx="fav">${m.fav?'♥':'♡'}</button>${['want','now','done'].map(s=>`<button class="kch${m.st==s?' on':''}" data-kx="st:${s}">${stLab(m.kind,s)}</button>`).join('')}</div>
 <div class="kact" style="margin-top:-4px"><button class="kg" data-kx="where">${m.kind=='b'?'📚 Где читать':'▶ Где смотреть'}</button></div>
 <div class="kbox"><h3>Моя оценка</h3><div class="kbig">${m.my||'—'}<small> / 10</small></div><div class="kwd">${WORDS[m.my||0]||(m.my?'':'Нажми на кадр, чтобы оценить')}</div><div class="kfr">${[1,2,3,4,5,6,7,8,9,10].map(i=>`<button class="${m.my>=i?'on':''}" data-kx="rate:${i}">${i}</button>`).join('')}</div></div>
 ${pr?`<div class="kbox"><h3>Прогресс</h3><input id="kd_p" value="${esc(m.prog||'')}" placeholder="${pr}"></div>`:''}
 ${m.ov?`<div class="kbox"><h3>О чём</h3><div class="kov${c.ovx?' x':''}">${esc(m.ov)}</div>${m.ov.length>260?`<button class="kch" style="margin-top:8px" data-kx="ovx">${c.ovx?'Свернуть':'Читать полностью'}</button>`:''}${m.dir?`<div class="kcr"><b>${m.kind=='b'?'Автор':m.kind=='s'?'Создатель':'Режиссёр'}:</b> ${esc(m.dir)}</div>`:''}${(m.cast||[]).length?`<div class="kcr"><b>В ролях:</b> ${m.cast.map(esc).join(', ')}</div>`:''}</div>`:(m.dir?`<div class="kbox"><div class="kcr" style="margin:0"><b>${m.kind=='b'?'Автор':'Режиссёр'}:</b> ${esc(m.dir)}</div></div>`:'')}
 <div class="kbox"><h3>Комментарии</h3>${cm.map(x=>`<div class="kc1"><div class="kcd"><span>${fdt(x.ts)}</span><button data-kx="cdel:${x.id}">✕</button></div>${esc(x.t)}</div>`).join('')||'<div class="kh0" style="color:#9a8f80;font-size:13px;margin-bottom:6px">Запиши, что думаешь: первое впечатление, любимая сцена, с кем смотрел.</div>'}
 <textarea id="kd_c" rows="3" placeholder="Новый комментарий…" style="margin-top:10px">${esc(c.draft||'')}</textarea><button class="kgb" style="margin-top:10px;width:100%" data-kx="cadd">Оставить комментарий</button></div>
 <button class="kg" style="width:100%" data-kx="del">🗑 Удалить из коллекции</button></div></div>`}

function view(){const c=ui.cin;if(c.open){const m=all().find(x=>x.id==c.open);if(m)return detail(m);c.open=null}return list()}

/* ---------- эффекты ---------- */
function gold(x,y){if(eco())return;for(let i=0;i<18;i++){const s=document.createElement('span');s.className='kspk';s.textContent=i%3?'✦':'★';s.style.left=x+'px';s.style.top=y+'px';document.body.appendChild(s);const a=Math.random()*6.28,r=40+Math.random()*100;
 s.animate&&s.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r}px) scale(1.3)`,opacity:0}],{duration:900+Math.random()*400,easing:'cubic-bezier(.2,.8,.3,1)'});setTimeout(()=>s.remove(),1400)}}
function curtain(){if(eco())return;const d=document.createElement('div');d.className='kcur';d.innerHTML='<i></i><i></i><b>КИНОЗАЛ</b>';document.body.appendChild(d);setTimeout(()=>d.remove(),2000)}
let tl=null;const untilt=()=>{if(tl){tl.style.transform='';tl=null}};
document.addEventListener('pointermove',e=>{if(ui.tab!='cine'||eco())return;const c=e.target.closest?.('.kp .kpi');if(c!==tl)untilt();if(!c)return;tl=c;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(500px) rotateY(${x*18}deg) rotateX(${-y*18}deg) scale(1.04)`});
document.addEventListener('pointerup',untilt);document.addEventListener('pointercancel',untilt);

/* ---------- окна ---------- */
let D=null,FM=null,IM=null;
function dlg(html,onClose){const el=document.createElement('div');el.className='kdl';el.innerHTML='<div class="kdi">'+html+'</div>';document.body.appendChild(el);el.addEventListener('click',ev=>{if(ev.target===el){el.remove();onClose&&onClose()}});return el}
function closeD(){if(D&&D.el)D.el.remove();D=null}
function addDlg(){const c=ui.cin;D={kind:c.kind=='all'?'f':c.kind,q:'',res:[],tok:0,st:c.sec=='want'?'want':'done',fav:c.sec=='fav'};
 const chips=()=>`<div class="kchs">${['f','s','b'].map(k=>`<button class="kch${D.kind==k?' on':''}" data-kx="dk:${k}">${KN[k][1]} ${KN[k][2]}</button>`).join('')}</div><div class="kchs"><button class="kch${D.st=='want'?' on':''}" data-kx="dw:want">🎯 Хочу</button><button class="kch${D.st=='done'?' on':''}" data-kx="dw:done">🎟 Уже было</button><button class="kch${D.fav?' on':''}" data-kx="dfv">♥ В любимое</button></div>`;
 D.el=dlg(`<div class="kdh"><b>Добавить</b><button data-kx="dx">✕</button></div>${chips()}<input id="kd_q" placeholder="Начни вводить название…" autocomplete="off"><div id="kd_r"></div><div class="kchs" style="margin-top:8px"><button class="kg" data-kx="dimp">📥 Вставить списком</button><button class="kg" data-kx="dman">✎ Вручную</button></div>`,()=>{D=null});
 paintRes();setTimeout(()=>{const i=D&&D.el.querySelector('#kd_q');i&&i.focus()},300)}
function dchips(){if(!D)return;D.el.querySelectorAll('[data-kx^="dk:"]').forEach(b=>b.classList.toggle('on',b.dataset.kx=='dk:'+D.kind));D.el.querySelectorAll('[data-kx^="dw:"]').forEach(b=>b.classList.toggle('on',b.dataset.kx=='dw:'+D.st));const f=D.el.querySelector('[data-kx="dfv"]');f&&f.classList.toggle('on',D.fav)}
function paintRes(){if(!D)return;const r=D.el.querySelector('#kd_r');if(!r)return;
 if(D.kind!='b'&&!KEY()){r.innerHTML='<div class="kno">Для поиска фильмов и сериалов нужен ключ TMDB.<br><button class="kgb" style="margin-top:10px" data-kx="set">Вставить ключ</button></div>';return}
 if(D.err){r.innerHTML=`<div class="kno">${esc(D.err)}</div>`;return}
 if(D.busy){r.innerHTML='<div class="kno">Ищу…</div>';return}
 if(D.q.trim().length<2){r.innerHTML='<div class="kno">Введи название — найду обложку, описание и оценку.</div>';return}
 r.innerHTML=D.res.length?D.res.map((x,i)=>`<div class="krs" style="--i:${i}" data-kx="dpick:${i}"><div class="krt">${pst({t:x.t,cov:{u:x.thumb}})}</div><div style="min-width:0"><div class="kt">${esc(x.t)}</div><div class="ky">${[KN[x.kind][0],x.year,x.dir].filter(Boolean).map(esc).join(' · ')}</div><div class="kov2">${esc((x.ov||'').slice(0,110))}</div></div></div>`).join(''):'<div class="kno">Ничего не найдено. Можно вписать вручную.</div>'}
let dt;function dsearch(){clearTimeout(dt);if(!D)return;D.err='';dt=setTimeout(async()=>{if(!D)return;const q=D.q.trim();if(q.length<2||(D.kind!='b'&&!KEY())){D.res=[];D.busy=0;return paintRes()}
 const tok=++D.tok;D.busy=1;paintRes();let res=[],err='';
 try{res=D.kind=='b'?await olSearch(q):await tmSearch(q,D.kind)}catch(e){err=e.message=='badkey'?'Ключ TMDB не подошёл. Проверь его в ⚙.':navigator.onLine===false?'Нет интернета: поиск работает только онлайн. Можно вписать вручную.':'Сервис не ответил. Попробуй ещё раз.'}
 if(!D||tok!==D.tok)return;D.res=res;D.err=err;D.busy=0;paintRes()},450)}
async function pick(i){const r=D&&D.res[i];if(!r||D.lock)return;D.lock=1;toast('Загружаю данные…');
 let ext={};try{ext=r.src=='tm'?await tmFull(r):await olFull(r)}catch(e){}
 const poster=ext.poster||r.poster,cov=await saveCov(poster);
 const it={id:uid(),kind:r.kind,t:ext.t||r.t,year:ext.year||r.year,ov:ext.ov||r.ov||'',genres:ext.genres||[],rt:ext.rt||r.rt||0,dir:ext.dir||r.dir||'',cast:ext.cast||[],runtime:ext.runtime||0,seasons:ext.seasons||0,eps:ext.eps||0,pages:r.pages||0,cov,st:D.st,fav:D.fav,my:0,cm:[],prog:'',ts:Date.now(),doneAt:D.st=='done'?ymd(new Date()):'',ref:(r.src=='tm'?'tm:':'ol:')+r.id};
 S.media.unshift(it);save();closeD();ui.cin.open=it.id;ui.cin.draft='';render();scrollTo(0,0);toast('✓ Добавлено: '+it.t)}
function formDlg(m){const st0=D;FM={m,kind:m?m.kind:(D?D.kind:'f'),st:m?m.st:(D?D.st:'want'),fav:m?m.fav:(D?D.fav:false),cov:null};if(!m)closeD();const v=m||{};
 FM.el=dlg(`<div class="kdh"><b>${m?'Изменить':'Вписать вручную'}</b><button data-kx="fx">✕</button></div>
 ${m?'':`<div class="kchs">${['f','s','b'].map(k=>`<button class="kch${FM.kind==k?' on':''}" data-kx="fkk:${k}">${KN[k][1]} ${KN[k][0]}</button>`).join('')}</div>`}
 <label>Название<input id="kf_t" value="${esc(v.t||'')}"></label><label>Год<input id="kf_y" inputmode="numeric" maxlength="4" value="${esc(v.year||'')}"></label><label>Режиссёр / автор<input id="kf_a" value="${esc(v.dir||'')}"></label>
 <label>Описание<textarea id="kf_o" rows="4">${esc(v.ov||'')}</textarea></label>${m&&m.st=='done'?`<label>Дата просмотра<input id="kf_d" type="date" value="${esc(m.doneAt||'')}"></label>`:''}
 <label>Обложка</label><div class="kchs" style="align-items:center"><button class="kg" data-kx="fpic">🖼 Из галереи</button><span id="kf_s" class="kh0">${m&&m.cov?'есть':''}</span></div><input type="file" id="kf_f" accept="image/*" hidden>
 <button class="kgb" style="width:100%;margin-top:14px" data-kx="fsave">Сохранить</button>`,()=>{FM=null})}
function whereDlg(m){const q=encodeURIComponent(m.t+(m.year?' '+m.year:'')),qt=encodeURIComponent(m.t),tid=(m.ref||'').startsWith('tm:')?m.ref.slice(3):'';
 const L=m.kind=='b'?[['📚 Литрес','https://www.litres.ru/search/?q='+qt],['📖 Livelib','https://www.livelib.ru/find/'+qt]]:[['🎬 Кинопоиск','https://www.kinopoisk.ru/index.php?kp_query='+qt],['🔎 JustWatch — где доступно легально','https://www.justwatch.com/ru/search?q='+qt],['▶ Трейлер на YouTube','https://www.youtube.com/results?search_query='+q+'+трейлер'],...(tid?[['ℹ️ Страница на TMDB','https://www.themoviedb.org/'+(m.kind=='f'?'movie':'tv')+'/'+tid]]:[])];
 dlg(`<div class="kdh"><b>${esc(m.t)}</b><button data-kx="wx">✕</button></div>${L.map(([n,u])=>`<a class="kg" style="display:block;text-align:center;margin:8px 0;text-decoration:none" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('')}`)}
function setDlg(){const k=KEY();const el=dlg(`<div class="kdh"><b>⚙ Ключ TMDB</b><button data-kx="sx">✕</button></div><div class="kh0">${BUILTIN?'✓ В приложение уже вшит ключ — вводить ничего не нужно. Поле ниже можно использовать, чтобы заменить его своим.<br><br>':''}Нужен для автопоиска фильмов и сериалов. Бесплатно: themoviedb.org → Настройки → API. Подойдёт короткий «API Key» или длинный «API Read Access Token» (начинается с eyJ).<br>Ключ хранится только на этом устройстве и в облако не уходит.</div><label>Ключ<input id="ks_k" value="${esc(k)}" placeholder="Вставь ключ" autocomplete="off"></label>
 <div class="kchs" style="margin-top:12px"><button class="kgb" data-kx="ssave">Сохранить и проверить</button><button class="kg" data-kx="sdel">Удалить ключ</button></div><div id="ks_m" class="kh0" style="margin-top:6px"></div>`);el.dataset.set=1}
const closeSet=()=>document.querySelectorAll('.kdl[data-set]').forEach(x=>x.remove());


/* ---------- вставка списком ---------- */
const KP={'ф':'f','фильм':'f','с':'s','сериал':'s','к':'b','книга':'b'};
function parseList(txt,def){const out=[];for(const raw of String(txt).split(/\r?\n/)){let l=raw.trim();if(!l||l[0]=='#')continue;let kind=def;
 const pm=l.match(/^(фильм|сериал|книга|ф|с|к)\s*[:：]\s*(.+)$/i);if(pm){kind=KP[pm[1].toLowerCase()];l=pm[2]}
 const parts=l.split(/\s*[;|\t]\s*/).filter(x=>x!=='');let t=parts.shift()||'',year='',my=0;const cm=[];
 const ym=t.match(/^(.*?)\s*[\(\[]\s*(\d{4})\s*[\)\]]\s*$/);if(ym){t=ym[1].trim();year=ym[2]}
 for(const p of parts){if(!year&&/^\d{4}$/.test(p))year=p;else if(!my&&/^\d{1,2}(?:[.,]\d)?\s*(?:\/\s*10)?$/.test(p)){const n=Math.round(parseFloat(p.replace(',','.')));if(n>=1&&n<=10)my=n;else cm.push(p)}else cm.push(p)}
 if(t)out.push({raw,t,year,my,cm:cm.join('; '),kind})}
 return out}
async function findOne(l){if(l.kind=='b'){const rs=await olSearch(l.t);if(!rs.length)return null;const y=+l.year,near=x=>y&&x.year&&Math.abs(+x.year-y)<=1;return rs.find(x=>near(x)&&x.poster)||rs.find(near)||rs.find(x=>x.poster)||rs[0]}
 const rs=await tmSearch(l.t,l.kind,l.year);if(!rs.length)return null;return rs.find(x=>l.year&&x.year==l.year)||rs[0]}
function impDlg(){const def=D?D.kind:(ui.cin.kind=='all'?'f':ui.cin.kind);IM={kind:def,st:D&&D.st=='done'?'want':(D?D.st:'want'),fav:D?D.fav:false};closeD();
 const ch=()=>`<div class="kchs">${['f','s','b'].map(k=>`<button class="kch${IM.kind==k?' on':''}" data-kx="ik:${k}">${KN[k][1]} ${KN[k][2]}</button>`).join('')}</div><div class="kchs"><button class="kch${IM.st=='want'?' on':''}" data-kx="iw:want">🎯 Хочу</button><button class="kch${IM.st=='done'?' on':''}" data-kx="iw:done">🎟 Уже было</button><button class="kch${IM.fav?' on':''}" data-kx="ifv">♥ В любимое</button></div>`;
 IM.el=dlg(`<div class="kdh"><b>📥 Вставить списком</b><button data-kx="ix">✕</button></div><div class="kh0">По строке на запись: <b>Название; год; моя оценка; комментарий</b>. Год, оценка и комментарий необязательны, можно писать и «Название (2014)». Для смешанного списка начни строку с «ф:», «с:» или «к:». Если указана оценка, запись попадёт в «Просмотрено».<br>Описание, постер и оценка TMDB подтянутся сами по названию и году.</div>${ch()}<textarea id="ki_t" rows="9" style="margin-top:6px" placeholder="Интерстеллар; 2014; 10; плакал на органе&#10;с: Во все тяжкие; 2008; 10&#10;к: Мастер и Маргарита; ; 9; перечитывал&#10;Начало (2010)"></textarea><div class="kchs" style="margin-top:10px"><button class="kgb" id="ki_b" data-kx="igo">Загрузить</button></div><div id="ki_p" class="kh0" style="margin-top:6px"></div>`,()=>{if(IM){IM.stop=1;if(!IM.run)IM=null}})}
function ichips(){if(!IM)return;IM.el.querySelectorAll('[data-kx^="ik:"]').forEach(b=>b.classList.toggle('on',b.dataset.kx=='ik:'+IM.kind));IM.el.querySelectorAll('[data-kx^="iw:"]').forEach(b=>b.classList.toggle('on',b.dataset.kx=='iw:'+IM.st));const f=IM.el.querySelector('[data-kx="ifv"]');f&&f.classList.toggle('on',IM.fav)}
async function runImp(){const ta=IM.el.querySelector('#ki_t'),P=IM.el.querySelector('#ki_p'),B=IM.el.querySelector('#ki_b'),L=parseList(ta.value,IM.kind);
 if(!L.length)return toast('⚠ Впиши хотя бы одну строку');
 if(L.some(l=>l.kind!='b')&&!KEY()){P.textContent='Для фильмов и сериалов нужен ключ TMDB (кнопка ⚙ в шапке раздела).';return}
 IM.run=1;IM.stop=0;B.textContent='Остановить';
 const res=new Array(L.length),dups=new Set(),nf=[],have=new Set(S.media.map(m=>m.ref).filter(Boolean)),base=Date.now();let idx=0,done=0,net=0,bad=0;
 const upd=()=>{P.textContent='Обработано '+done+' из '+L.length+'…'};upd();
 const mk=(l,n,r,x,cov)=>{x=x||{};r=r||{};const st=l.my?'done':IM.st;return{id:uid(),kind:l.kind,t:x.t||r.t||l.t,year:x.year||r.year||l.year,ov:x.ov||r.ov||'',genres:x.genres||[],rt:x.rt||r.rt||0,dir:x.dir||r.dir||'',cast:x.cast||[],runtime:x.runtime||0,seasons:x.seasons||0,eps:x.eps||0,pages:r.pages||0,cov:cov||null,st,fav:IM.fav,my:l.my,cm:l.cm?[{id:uid(),t:l.cm,ts:base}]:[],prog:'',ts:base-n,doneAt:st=='done'?ymd(new Date()):'',ref:r.id?(r.src=='tm'?'tm:':'ol:')+r.id:''}};
 const work=async()=>{while(!IM.stop){const n=idx++;if(n>=L.length)return;const l=L[n];
  try{const r=await findOne(l);
   if(!r){nf.push(l.t);res[n]=mk(l,n)}
   else{const ref=(r.src=='tm'?'tm:':'ol:')+r.id;
    if(have.has(ref)){dups.add(n)}
    else{have.add(ref);let x={};try{x=r.src=='tm'?await tmFull(r):await olFull(r)}catch(e){if(e.message=='badkey')throw e}
     const cov=await saveCov(x.poster||r.poster);res[n]=mk(l,n,r,x,cov)}}
  }catch(e){if(e.message=='badkey'){bad=1;IM.stop=1}else net++}
  done++;upd()}};
 await Promise.all([work(),work(),work()]);
 const items=res.filter(Boolean);if(items.length){S.media=[...items,...S.media];save();render()}
 const rest=L.filter((l,n)=>!res[n]&&!dups.has(n)).map(l=>l.raw);ta.value=rest.join('\n');
 let msg='✓ Добавлено: '+items.length;if(dups.size)msg+=' · уже были: '+dups.size;
 if(nf.length)msg+='\nНе нашлось в базе (добавлены без постера, можно дополнить вручную): '+nf.join(', ');
 if(bad)msg+='\n⚠ TMDB не принял ключ — проверь его в ⚙.';else if(net)msg+='\n⚠ Не получилось из-за сети: '+net+'. Эти строки остались в поле, нажми «Загрузить» ещё раз.';
 P.style.whiteSpace='pre-wrap';P.textContent=msg;IM.run=0;B.textContent='Загрузить';toast('✓ Импортировано: '+items.length)}

/* ---------- действия ---------- */
document.addEventListener('click',async e=>{const el=e.target.closest?.('[data-kx]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();
 const[a,p]=el.dataset.kx.split(':'),c=ui.cin,cur=()=>all().find(x=>x.id==c.open),X=e.clientX||innerWidth/2,Y=e.clientY||innerHeight/2;
 /* окна */
 if(a=='dx')return closeD();
 if(a=='dk'){D.kind=p;D.res=[];D.err='';dchips();paintRes();return dsearch()}
 if(a=='dw'){D.st=p;return dchips()}
 if(a=='dfv'){D.fav=!D.fav;return dchips()}
 if(a=='dpick')return pick(+p);
 if(a=='dman')return formDlg(null);
 if(a=='dimp')return impDlg();
 if(a=='ix'){if(IM){IM.stop=1;IM.el.remove();IM=null}return}
 if(a=='ik'){IM.kind=p;return ichips()}
 if(a=='iw'){IM.st=p;return ichips()}
 if(a=='ifv'){IM.fav=!IM.fav;return ichips()}
 if(a=='igo'){if(IM.run){IM.stop=1;return}return runImp()}
 if(a=='fx'){if(FM)FM.el.remove();FM=null;return}
 if(a=='fkk'){FM.kind=p;FM.el.querySelectorAll('[data-kx^="fkk:"]').forEach(b=>b.classList.toggle('on',b.dataset.kx=='fkk:'+p));return}
 if(a=='fpic'){FM.el.querySelector('#kf_f').click();return}
 if(a=='fsave'){const g=id=>FM.el.querySelector(id),t=g('#kf_t').value.trim();if(!t)return toast('⚠ Введи название');const m=FM.m,o={t,year:g('#kf_y').value.replace(/\D/g,'').slice(0,4),dir:g('#kf_a').value.trim(),ov:g('#kf_o').value.trim()};
  if(m){Object.assign(m,o);if(FM.cov)m.cov=FM.cov;const d=g('#kf_d');if(d)m.doneAt=d.value}
  else{const it={id:uid(),kind:FM.kind,genres:[],rt:0,cast:[],runtime:0,seasons:0,eps:0,pages:0,cov:FM.cov||null,st:FM.st,fav:FM.fav,my:0,cm:[],prog:'',ts:Date.now(),doneAt:FM.st=='done'?ymd(new Date()):'',...o};S.media.unshift(it);c.open=it.id;c.draft=''}
  FM.el.remove();FM=null;save();render();scrollTo(0,0);return toast('✓ Сохранено')}
 if(a=='set')return setDlg();
 if(a=='wx'){el.closest('.kdl').remove();return}
 if(a=='sx')return closeSet();
 if(a=='ssave'){const v=document.getElementById('ks_k').value.trim(),m=document.getElementById('ks_m');try{localStorage.setItem('pl_tmdb',v)}catch(x){}
  if(!v){m.textContent='Ключ удалён.';return}m.textContent='Проверяю…';try{await tm('/configuration');m.textContent='✓ Ключ работает. Можно искать фильмы и сериалы.';if(D)paintRes()}catch(x){m.textContent=x.message=='badkey'?'⚠ TMDB не принял ключ. Проверь, что скопировал целиком.':'Не удалось проверить (нет интернета?). Ключ сохранён.'}return}
 if(a=='sdel'){try{localStorage.removeItem('pl_tmdb')}catch(x){}document.getElementById('ks_k').value='';document.getElementById('ks_m').textContent='Ключ удалён.';if(D)paintRes();return}
 /* список */
 if(a=='add')return addDlg();
 if(a=='sc'){c.sec=p;return render()}
 if(a=='fk'){c.kind=p;return render()}
 if(a=='open'){c.open=p;c.draft='';c.ovx=0;render();return scrollTo(0,0)}
 if(a=='back'){c.open=null;return render()}
 /* страница записи */
 const m=cur();if(!m)return;
 if(a=='fav'){m.fav=!m.fav;c.pop=1;if(m.fav)gold(X,Y)}
 else if(a=='st'){if(m.st!=p){m.st=p;if(p=='done'){if(!m.doneAt)m.doneAt=ymd(new Date());gold(X,Y)}}}
 else if(a=='rate'){m.my=m.my==+p?0:+p;if(m.my>=9)gold(X,Y)}
 else if(a=='ovx')c.ovx=c.ovx?0:1;
 else if(a=='cadd'){const v=(document.getElementById('kd_c').value||'').trim();if(!v)return toast('⚠ Напиши комментарий');(m.cm=m.cm||[]).push({id:uid(),t:v,ts:Date.now()});c.draft=''}
 else if(a=='cdel'){m.cm=(m.cm||[]).filter(x=>x.id!=p)}
 else if(a=='edit')return formDlg(m);
 else if(a=='where')return whereDlg(m);
 else if(a=='del'){if(!await ask('Удалить «'+m.t+'» из коллекции?'))return;S.media=S.media.filter(x=>x.id!=m.id);c.open=null}
 save();render()},true);

document.addEventListener('input',e=>{const t=e.target,c=ui.cin;
 if(t.id=='kq'){c.q=t.value;const p=t.selectionStart;render();const i=document.getElementById('kq');if(i){i.focus();i.setSelectionRange(p,p)}}
 else if(t.id=='kd_q'&&D){D.q=t.value;dsearch()}
 else if(t.id=='kd_c')c.draft=t.value;
 else if(t.id=='kd_p'){const m=all().find(x=>x.id==c.open);if(m){m.prog=t.value;save()}}});
document.addEventListener('change',async e=>{if(e.target.id!='kf_f'||!FM)return;const f=e.target.files[0];if(!f)return;const s=document.getElementById('kf_s');
 try{const[r]=await addFiles([f]);FM.cov={k:r.k};if(s)s.textContent='✓ выбрана'}catch(x){toast('⚠ '+x.message)}e.target.value=''});

/* ---------- экран и кнопка в «Ещё» ---------- */
let last='';const _r=render;
render=function(){const t=ui.tab;document.body.classList.toggle('cine',t=='cine');
 if(t=='cine'){ui.tab='more';try{_r.apply(this,arguments)}finally{ui.tab=t}const app=document.querySelector('#app');if(app)app.innerHTML=view();hyd();ui.cin.pop=0;if(last!='cine')curtain();last=t;return}
 last=t;return _r.apply(this,arguments)};
const _mo=more;more=function(){const h=_mo.apply(this,arguments);return typeof h!='string'?h:h.replace('<h1>Ещё</h1>','<h1>Ещё</h1><div class="row" style="margin:8px 0"><button class="g" style="flex:1;border-color:#c9a45c88;color:#f1d9a0" data-a="tab:cine">🎞 Кинозал · фильмы, сериалы, книги</button></div>')};
})();
