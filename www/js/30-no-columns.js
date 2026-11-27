/* Колонок больше нет: старые разворачиваются в один столбец (блоки идут друг под другом).
   Перед этим делается копия заметок в localStorage['pl_bak_cols'] — на случай, если порядок не понравится. */
(function(){
const blank=b=>b&&b.t=='t'&&!String(b.x||'').replace(/<[^>]*>|&nbsp;|\s/g,'');
let n=0;
function flat(arr,inCol){const out=[];for(const b of arr||[]){if(!b)continue;
 if(b.t=='cols'){n++;for(const c of b.ch||[])out.push(...flat(c.ch,true))}
 else{if(b.ch)b.ch=flat(b.ch,inCol);if(inCol&&blank(b))continue;out.push(b)}}
 return out}
const has=arr=>(arr||[]).some(b=>b&&(b.t=='cols'||has(b.ch)));
function mig(){
 if(S.migCols||!Array.isArray(S.notes))return;
 if(!S.notes.some(x=>has(x.blocks))){S.migCols=1;save();return}
 try{localStorage.setItem('pl_bak_cols',JSON.stringify({at:Date.now(),notes:S.notes}))}
 catch(e){toast('⚠ Нет места для копии — колонки пока не трогаю');return}
 n=0;
 for(const x of S.notes){if(!has(x.blocks))continue;x.blocks=flat(x.blocks,false);if(!x.blocks.length)x.blocks=[{t:'t',x:''}]}
 S.migCols=1;save();try{render()}catch(e){}
 toast('Колонки разъединены ('+n+'). Копия сохранена')}
window.restoreCols=()=>{try{const b=JSON.parse(localStorage.getItem('pl_bak_cols')||'null');if(!b)return toast('Копии нет');S.notes=b.notes;S.migCols=1;save();render();toast('Колонки возвращены')}catch(e){toast('Не вышло: '+e.message)}};
setTimeout(mig,0);
})();
