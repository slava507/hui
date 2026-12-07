/* ===== 40: живое обновление. В APK приложение само скачивает свежие файлы с сайта GitHub Pages
   и применяет их при следующем запуске (загрузчик boot.js откатывается на встроенную версию, если новая сломана).
   На сайте обновления подтягивает сервис-воркер. ===== */
(function(){
const B=window.__boot;if(!B)return;
const BASE='https://slava507.github.io/hui/';
const U={st:'',pend:0};let busy=0,last=0;
const fmt=v=>{const d=new Date(v*1000);return d.toLocaleDateString('ru')+' '+d.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})};
const redraw=()=>{try{if(ui.tab=='more')render()}catch(e){}};
async function txt(u){const r=await B.WF(BASE+u+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error(u+' '+r.status);const t=await r.text();if(!t.trim())throw new Error(u+' пусто');return t}
async function check(manual){if(!B.NAT||busy)return;busy=1;last=Date.now();
 try{const m=JSON.parse(await txt('files.json'));
  if(!(m.v>B.v)||m.v===B.bad||U.pend>=m.v){U.st=manual?'У тебя последняя версия':'';return}
  U.st='Скачиваю обновление…';redraw();
  const js={},css={},q=m.js.slice();
  await Promise.all([0,1,2,3].map(async()=>{while(q.length){const f=q.shift(),t=await txt('js/'+f);try{new Function(t)}catch(e){if(e instanceof SyntaxError)throw e}js[f]=t}}));
  for(const c of m.css||[])css[c]=await txt(c);
  await B.put('bundle',{v:m.v,list:m.js,js,css});
  U.pend=m.v;U.st='Обновление готово — применится при следующем запуске';toast('⬇ Обновление загружено, откроется при следующем запуске')}
 catch(e){U.st=manual?'Нет связи с сайтом обновлений':''}
 finally{busy=0;redraw()}}
function card(){const ver=B.v?fmt(B.v):'—';
 if(!B.NAT)return`<div class="card" data-luw="1"><b>🔄 Версия сайта</b><div class="mu" style="margin:4px 0 8px">${ver}. Сайт обновляется сам при открытии.</div><div class="row wrap"><button class="chip" data-lu="web">Обновить сейчас</button></div></div>`;
 return`<div class="card" data-luw="1"><b>🔄 Обновления</b><div class="mu" style="margin:4px 0 8px">Версия: ${ver}${B.src=='update'?' (из обновления)':''}<br>${U.st||'Приложение проверяет обновления само'}</div><div class="row wrap"><button class="chip" data-lu="chk">Проверить</button>${U.pend?'<button class="chip on" data-lu="go">Применить сейчас</button>':''}</div></div>`}
document.addEventListener('click',async e=>{const b=e.target.closest?.('[data-lu]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();const k=b.dataset.lu;
 if(k=='chk'){toast('Проверяю…');await check(true);toast(U.st||'Готово')}
 else if(k=='go')location.reload();
 else if(k=='web'){try{const ks=await caches.keys();await Promise.all(ks.map(x=>caches.delete(x)))}catch(e){}location.reload()}},true);
const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(ui.tab=='more'){const app=document.querySelector('#app');if(app&&app.children[0]&&!app.querySelector('[data-luw="1"]'))app.children[0].insertAdjacentHTML('afterend',card())}}catch(e){}return r};
if(B.NAT){setTimeout(()=>check(),6000);setInterval(()=>{if(!document.hidden&&Date.now()-last>1800000)check()},300000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>600000)check()})}
try{if(ui.tab=='more')render()}catch(e){}
})();
