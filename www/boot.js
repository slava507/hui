/* ===== Загрузчик. Грузит js из files.json по порядку. В APK, если скачано более свежее обновление
   (IndexedDB 'plboot'), берёт файлы из него; при сбое старта откатывается на встроенную версию.
   Этот файл сам обновлением не меняется — держи его маленьким и стабильным. ===== */
(function(){
var W=window,D=document,LS=W.localStorage;
var NAT=!!(W.Capacitor&&W.Capacitor.isNativePlatform&&W.Capacitor.isNativePlatform());
var WF=function(){return(W.CapacitorWebFetch||W.fetch).apply(W,arguments)};
function db(){return new Promise(function(res,rej){var r=indexedDB.open('plboot',1);r.onupgradeneeded=function(){r.result.createObjectStore('o')};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)}})}
function op(mode,f){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction('o',mode),q=f(t.objectStore('o'));t.oncomplete=function(){res(q&&q.result)};t.onerror=function(){rej(t.error)}})})}
var B=W.__boot={NAT:NAT,WF:WF,v:0,src:'bundle',bad:+(LS.getItem('plboot_bad')||0),
 get:function(k){return op('readonly',function(s){return s.get(k)})},
 put:function(k,v){return op('readwrite',function(s){return s.put(v,k)})},
 del:function(k){return op('readwrite',function(s){return s.delete(k)})}};
var errs=[];W.addEventListener('error',function(e){errs.push(e&&e.message||'error')});
function fail(m){D.body.insertAdjacentHTML('afterbegin','<div style="padding:24px;font:16px system-ui;color:#c00">'+m+'</div>')}
function loadOne(url){return new Promise(function(res,rej){var s=D.createElement('script');s.async=false;s.src=url;s.onload=function(){res()};s.onerror=function(){rej(new Error(url))};D.body.appendChild(s)})}
async function main(){
 var man;try{man=await(await WF('files.json',{cache:'no-store'})).json()}catch(e){return fail('Не удалось запустить приложение: нет files.json')}
 B.v=man.v;var list=man.js,ov=null,blobs=[];
 if(NAT){
  try{ov=await B.get('bundle')}catch(e){}
  var n=+(LS.getItem('plboot_try')||0);
  if(ov&&ov.v>man.v&&ov.v!==B.bad&&ov.list&&ov.js){
   if(n>=2){try{await B.del('bundle')}catch(e){}LS.setItem('plboot_bad',String(ov.v));B.bad=ov.v;LS.removeItem('plboot_try');ov=null}
   else{LS.setItem('plboot_try',String(n+1));B.v=ov.v;B.src='update';list=ov.list;
    var cs=ov.css&&ov.css['css/base.css'];if(cs){var st=D.createElement('style');st.textContent=cs;D.head.appendChild(st)}}
  }else{if(ov){try{await B.del('bundle')}catch(e){}}ov=null;LS.removeItem('plboot_try')}
 }
 var err=null;
 for(var i=0;i<list.length;i++){
  var name=list[i],url='js/'+name;
  if(ov){var t=ov.js[name];if(t==null){err='нет файла '+name;break}url=URL.createObjectURL(new Blob([t],{type:'text/javascript'}));blobs.push(url)}
  try{await loadOne(url)}catch(e){err=String(e.message||e);if(ov)break}
 }
 await new Promise(function(r){setTimeout(r,1200)});
 if(ov&&(err||errs.length)){
  try{await B.del('bundle')}catch(e){}
  LS.setItem('plboot_bad',String(ov.v));LS.removeItem('plboot_try');return W.location.reload()}
 LS.removeItem('plboot_try');blobs.forEach(function(u){URL.revokeObjectURL(u)});
 B.ready=1;
 if(!NAT&&'serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(function(){});
}
main();
})();
