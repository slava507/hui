/* ===== Плавные анимации: только opacity/transform, выключаются в «экономии заряда» ===== */
(function(){
const css=document.createElement('style');css.textContent=`
button,.chip,.app,.card[data-a],.card[data-pl],nav button{transition:transform .16s cubic-bezier(.3,1.4,.5,1),background-color .2s,color .2s,opacity .2s}
button:active,.chip:active,.app:active,.card[data-a]:active,.card[data-pl]:active{transform:scale(.96)}
nav button b{display:block;transition:transform .25s cubic-bezier(.3,1.5,.5,1)}nav button.on b{transform:translateY(-2px) scale(1.12)}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}`;document.head.appendChild(css);
let last='';const EASE='cubic-bezier(.2,.8,.2,1)';
const key=()=>ui.tab+'|'+(ui.note||'')+'|'+(ui.wk?ui.wk.mode+ui.wk.id:'')+'|'+(ui.plf?1:0);
function enter(){const app=document.querySelector('#app');if(!app||!app.animate||document.body.classList.contains('eco')||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 app.animate([{opacity:.0},{opacity:1}],{duration:180,easing:'ease-out'});
 [...app.querySelectorAll(':scope > .card, :scope > .row, :scope > .seg, :scope > div > .card')].slice(0,9).forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:320,delay:i*28,easing:EASE,fill:'backwards'}))}
const _r=render;render=function(){const r=_r.apply(this,arguments);try{const k=key();if(k!==last){last=k;enter()}}catch(e){}return r};
})();
