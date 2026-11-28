/* Колонок больше нет. Любые старые колонки (в заметках и вообще где угодно в данных) разворачиваются в один столбец.
   Копия делается только для затронутых мест (маленькая) — в localStorage, а если не вышло — в файловое хранилище. */
(function(){
const blank=b=>b&&b.t=='t'&&!String(b.x||'').replace(/<[^>]*>|&nbsp;|\s/g,'');
const hasCols=a=>Array.isArray(a)&&a.some(b=>b&&typeof b=='object'&&(b.t=='cols'||hasCols(b.ch)));
let cnt=0;
function flat(arr,inCol){const out=[];for(const b of arr||[]){if(!b||typeof b!='object')continue;
 if(b.t=='cols'){cnt++;for(const c of b.ch||[])out.push(...flat(c.ch,true))}
 else{if(Array.isArray(b.ch))b.ch=flat(b.ch,inCol);if(inCol&&blank(b))continue;out.push(b)}}
 return out}
function walk(o,fn,path,d){if(!o||typeof o!='object'||d>14)return;for(const k of Object.keys(o)){const v=o[k];
 if(Array.isArray(v)&&hasCols(v))fn(o,k,[...path,k]);else if(v&&typeof v=='object')walk(v,fn,[...path,k],d+1)}}
function put(path,val){let o=S;for(let i=0;i<path.length-1;i++){o=o[path[i]];if(!o)return}o[path[path.length-1]]=val}
async function backup(aff){const json=JSON.stringify({at:Date.now(),aff});
 try{localStorage.setItem('pl_bak_cols2',json);return'ls'}catch(e){}
 try{if(window.mediaPut){await window.mediaPut('bak_cols',new Blob([json]));return'media'}}catch(e){}
 return''}
async function mig(whole,loud){
 const aff=[];walk(whole?S:{notes:S.notes},(o,k,p)=>aff.push({p:whole?p:p.slice(),d:JSON.parse(JSON.stringify(o[k]))}),[],0);
 if(!aff.length){if(loud)toast('Колонок нет — всё уже одним столбцом');return 0}
 const how=await backup(aff);cnt=0;
 for(const a of aff){const arr=a.p.reduce((o,k)=>o&&o[k],whole?S:{notes:S.notes});if(!arr)continue;let r=flat(arr,false);if(!r.length)r=[{t:'t',x:'',c:0,l:0}];
  if(whole)put(a.p,r);else{const n=a.p.slice(0,-1).reduce((o,k)=>o[k],{notes:S.notes});n[a.p[a.p.length-1]]=r}}
 save();try{render()}catch(e){}
 toast(how?'Колонки разъединены ('+cnt+'). Копия сохранена':'Колонки разъединены ('+cnt+'), но копию сделать не удалось');return cnt}
window.splitCols=loud=>mig(true,loud);
window.restoreCols=async()=>{try{let j=localStorage.getItem('pl_bak_cols2');if(!j&&window.mediaBlob){const b=await window.mediaBlob('bak_cols');if(b)j=await b.text()}
 if(!j)return toast('Копии нет');const b=JSON.parse(j);for(const a of b.aff)put(a.p,a.d);save();render();toast('Колонки возвращены')}catch(e){toast('Не вышло: '+e.message)}};
setTimeout(()=>mig(true,false),0);
/* на всякий случай: при каждом открытии заметки проверяем, нет ли в ней колонок */
const _r=render;let busy=0;render=function(){const r=_r.apply(this,arguments);try{if(!busy&&ui.tab=='notes'&&ui.note){const n=S.notes.find(x=>x.id==ui.note);if(n&&hasCols(n.blocks)){busy=1;mig(false,false).finally(()=>busy=0)}}}catch(e){}return r};
})();
