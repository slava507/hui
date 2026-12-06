(function(){
const CAP=()=>window.Capacitor,PL=()=>CAP()&&CAP().Plugins,FS=()=>PL()&&PL().Filesystem,SH=()=>PL()&&PL().Share;
const native=()=>{try{return !!(CAP()&&CAP().isNativePlatform&&CAP().isNativePlatform()&&FS())}catch(e){return false}};
const b64=buf=>{const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
async function writeBlob(path,blob,dir,ch){const CH=ch||786432;if(!blob.size){await FS().writeFile({path,data:'',directory:dir,recursive:true});return}for(let o=0;o<blob.size;o+=CH){const d=b64(await blob.slice(o,o+CH).arrayBuffer());if(!o)await FS().writeFile({path,data:d,directory:dir,recursive:true});else await FS().appendFile({path,data:d,directory:dir})}let st=null;try{st=await FS().stat({path,directory:dir})}catch(e){}if(st&&st.size!=null&&Number(st.size)!==blob.size){if(!ch)return writeBlob(path,blob,dir,196608);throw new Error('файл записан не полностью ('+st.size+' из '+blob.size+' байт)')}}
const mp=k=>'media/'+String(k).replace(/[^\w.-]/g,'_');
const idbP=(k,b)=>idb.then(db=>new Promise((res,rej)=>{const r=db.transaction('f','readwrite').objectStore('f').put(b,k);r.onsuccess=()=>res();r.onerror=()=>rej(r.error)}));
const idbG=k=>idb.then(db=>new Promise((res,rej)=>{const r=db.transaction('f').objectStore('f').get(k);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
const idbD=k=>idb.then(db=>{db.transaction('f','readwrite').objectStore('f').delete(k)});
const MT={mp4:'video/mp4',m4v:'video/mp4',webm:'video/webm',mov:'video/quicktime',mkv:'video/x-matroska','3gp':'video/3gpp',jpg:'image/jpeg',png:'image/png'};
window.mediaPut=async(key,blob)=>{if(native()){try{await writeBlob(mp(key),blob,'DATA');return 'fs'}catch(e){console.warn('fs write failed',e)}}await idbP(key,blob);return 'idb'};
window.mediaUrl=async(key,name)=>{if(native()){try{await FS().stat({path:mp(key),directory:'DATA'});const u=await FS().getUri({path:mp(key),directory:'DATA'});return CAP().convertFileSrc(u.uri)}catch(e){}}
try{let r=await idbG(key);if(!r)return null;let b=r instanceof Blob?r:r&&r.blob instanceof Blob?r.blob:new Blob([r]);const ext=String(name||key).split('.').pop().toLowerCase();if(!b.type&&MT[ext])b=new Blob([b],{type:MT[ext]});return URL.createObjectURL(b)}catch(e){return null}};
window.mediaBlob=async key=>{try{const u=await window.mediaUrl(key);if(!u)return null;return await (await fetch(u)).blob()}catch(e){return null}};
window.mediaDel=async key=>{if(native()){try{await FS().deleteFile({path:mp(key),directory:'DATA'})}catch(e){}}try{await idbD(key)}catch(e){}};
window.fileOut=async(name,data,mime,mode)=>{const blob=data instanceof Blob?data:new Blob([data],{type:mime||'application/octet-stream'});
if(native()){try{if(mode=='save'){await writeBlob('Planner/'+name,blob,'DOCUMENTS');toast('Сохранено: Документы/Planner/'+name);return true}
const path='out/'+name;await writeBlob(path,blob,'CACHE');const u=await FS().getUri({path,directory:'CACHE'});await SH().share({title:name,files:[u.uri],dialogTitle:'Открыть или сохранить «'+name+'»'});return true}catch(e){const m=String(e&&e.message||e);if(/cancel|dismiss/i.test(m))return false;if(mode=='save'){toast('В «Документы» записать не вышло, открываю «Поделиться»');return window.fileOut(name,blob,mime,'share')}toast('Не удалось: '+m);return false}}
try{const f=new File([blob],name,{type:mime||blob.type});if(mode!='save'&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return true}}catch(e){if(e&&e.name=='AbortError')return false}
const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();toast('Файл скачан: '+name);return true};
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
})();
