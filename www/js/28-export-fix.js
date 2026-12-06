/* ===== Экспорт JSON: все фото/файлы вместе с данными; импорт без потерь ===== */
(function(){
const NAMES=['fid','k','bgk','img','key'],PFX=/^(vid|dp):[\w.-]+$/;
function collect(){const ks=new Set,walk=(o,d)=>{if(o==null||d>60)return;if(Array.isArray(o)){o.forEach(x=>walk(x,d+1));return}if(typeof o!='object')return;
 if(o.t=='vid'&&o.id)ks.add('vid:'+o.id);
 for(const[k,v]of Object.entries(o)){if(k=='_files')continue;if(typeof v=='string'){if(PFX.test(v)||(NAMES.includes(k)&&v&&v.length<80&&!/\s/.test(v)))ks.add(v)}else walk(v,d+1)}};walk(S,0);return[...ks]}
async function getB(k){let b=null;try{b=await fget(k)}catch(e){}if(b&&!(b instanceof Blob))b=b.blob instanceof Blob?b.blob:null;if(!b&&window.mediaBlob)b=await window.mediaBlob(k);return b}
window.exportAll=async function(){toast('Собираю экспорт…');try{const ks=collect(),parts=[],MAXV=25*1024*1024;let n=0,skip=0,first=true;
 parts.push(JSON.stringify(S).slice(0,-1)+',"_files":{');
 for(const k of ks){const b=await getB(k);if(!b||!b.size)continue;if(k.startsWith('vid:')&&b.size>MAXV){skip++;continue}
  const u=await new Promise((res,rej)=>{const f=new FileReader;f.onload=()=>res(f.result);f.onerror=()=>rej(f.error);f.readAsDataURL(b)});
  parts.push((first?'':',')+JSON.stringify(k)+':'+JSON.stringify(u));first=false;n++}
 parts.push('}}');
 const ok=await window.fileOut('planner-'+ymd(new Date())+'.json',new Blob(parts,{type:'application/json'}),'application/json','share');
 if(ok===false)return;toast('✓ Экспорт: файлов '+n+(skip?', больших видео пропущено '+skip:''))}catch(e){toast('⚠ Экспорт не вышел: '+(e.message||e))}};
function parseBk(t){try{return{j:JSON.parse(t)}}catch(e){const i=t.indexOf(',"_files":{');if(i<1)throw e;const j=JSON.parse(t.slice(0,i)+'}'),fl={},re=/"([^"\\]{1,120})":"(data:[^"]*)"/g;re.lastIndex=i;let m;while((m=re.exec(t)))fl[m[1]]=m[2];j._files=fl;return{j,cut:true}}}
window.importAll=async function(f){const{j,cut}=parseBk(await f.text()),fl=j._files||{};delete j._files;let n=0,bad=0;
 for(const[k,v]of Object.entries(fl)){try{const b=d2b(v);if(PFX.test(k)&&window.mediaPut)await window.mediaPut(k,b);else await fput(k,b);n++}catch(e){bad++}}
 Object.assign(S,j);save();render();toast(cut?'⚠ Файл был оборван: данные восстановлены, файлов '+n:'✓ Импортировано, файлов: '+n+(bad?', не вышло '+bad:''))};
})();
