const CACHE='pl-web-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil((async()=>{try{const c=await caches.open(CACHE),m=await(await fetch('files.json',{cache:'no-store'})).json();
 await c.addAll(['./','index.html','boot.js','files.json','manifest.webmanifest','icon-192.png',...(m.css||[]),...m.js.map(f=>'js/'+f)])}catch(e){}})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);await clients.claim()})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(r,{ignoreSearch:true});
  const net=fetch(r).then(x=>{if(x&&x.ok)c.put(r,x.clone());return x}).catch(()=>null);
  return hit||await net||(r.mode==='navigate'?await c.match('index.html'):Response.error())})())});
