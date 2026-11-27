/* ===== «Живое» приложение: заметные, но дешёвые анимации (только transform/opacity). Выключаются в «экономии заряда». ===== */
(function(){
const st=document.createElement('style');st.textContent=`
/* фон: медленное северное сияние */
#aur{position:fixed;inset:-25%;z-index:-1;pointer-events:none;background:radial-gradient(38% 32% at 22% 28%,#7c6cff40,transparent 70%),radial-gradient(34% 30% at 78% 72%,#ff5e7e2e,transparent 70%),radial-gradient(30% 28% at 64% 18%,#3ad1ff24,transparent 70%);animation:aur 28s ease-in-out infinite alternate;will-change:transform}
@keyframes aur{0%{transform:translate3d(-4%,-3%,0) rotate(0) scale(1)}50%{transform:translate3d(5%,4%,0) rotate(6deg) scale(1.12)}100%{transform:translate3d(-2%,6%,0) rotate(-5deg) scale(1.05)}}
/* нажатия и появление */
.tk,.slt,.pt,.les,.card,.chip,.pl{transition:transform .18s cubic-bezier(.3,1.4,.5,1),box-shadow .25s,opacity .25s}
.slt:active,.pt:active,.tk:active{transform:scale(.982)}
.card.hero,.card[style*="linear-gradient"]{position:relative;overflow:hidden}
.card.hero::after,.card[style*="linear-gradient"]::after{content:"";position:absolute;top:0;bottom:0;left:0;width:60%;background:linear-gradient(105deg,transparent,#ffffff26,transparent);transform:translateX(-130%) skewX(-12deg);animation:hsh 7s ease-in-out infinite;pointer-events:none}
@keyframes hsh{0%,60%{transform:translateX(-130%) skewX(-12deg)}100%{transform:translateX(330%) skewX(-12deg)}}
.bar i{transform-origin:left center;animation:bgrow .9s cubic-bezier(.2,.8,.2,1) both}
@keyframes bgrow{from{transform:scaleX(0)}}
/* огонёк дышит */
.fl-live{display:inline-block;transform-origin:50% 90%;animation:flick 2.1s ease-in-out infinite}
@keyframes flick{0%,100%{transform:scale(1) rotate(-2deg)}35%{transform:scale(1.09) rotate(3deg)}65%{transform:scale(.97) rotate(-3deg)}}
/* текущая задача в трекере: пульс */
.tk.cur .dot{position:relative}.tk.cur .dot::after{content:"";position:absolute;inset:-4px;border-radius:50%;border:2px solid var(--ac);animation:ping 1.8s ease-out infinite}
@keyframes ping{0%{transform:scale(.6);opacity:.9}100%{transform:scale(2.3);opacity:0}}
/* отметка выполнения */
.ck.pop b{animation:ckp .55s cubic-bezier(.2,1.7,.4,1)}.ck.pop{position:relative}
.ck.pop::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:2px solid #22c97b;animation:ckr .6s ease-out forwards;pointer-events:none}
@keyframes ckp{0%{transform:scale(.5)}60%{transform:scale(1.3)}100%{transform:scale(1)}}
@keyframes ckr{from{transform:scale(.6);opacity:1}to{transform:scale(1.9);opacity:0}}
.tk.dn .tx{transition:opacity .35s}
/* нижнее меню: светящаяся полоска активной вкладки */
nav button{position:relative}
nav button.on::before{content:"";position:absolute;top:-7px;left:28%;right:28%;height:3px;border-radius:3px;background:var(--ac);box-shadow:0 0 14px var(--ac);animation:navin .4s cubic-bezier(.2,1.4,.4,1)}
@keyframes navin{from{transform:scaleX(0);opacity:0}}
nav button.on b{animation:navb .5s cubic-bezier(.2,1.6,.4,1)}
@keyframes navb{0%{transform:translateY(6px) scale(.8)}100%{transform:translateY(-2px) scale(1.12)}}
/* всплывашки и окна */
#toast{animation:tsi .38s cubic-bezier(.2,1.4,.4,1)}
@keyframes tsi{from{opacity:0;transform:translate(-50%,-18px) scale(.94)}to{opacity:1;transform:translate(-50%,0) scale(1)}}
.bm{animation:bmf .22s ease-out}.bm>div{animation:bmu .34s cubic-bezier(.2,.95,.3,1)}
@keyframes bmf{from{opacity:0}}@keyframes bmu{from{transform:translateY(40px);opacity:0}}
.seg button{transition:background-color .25s,color .25s,transform .18s cubic-bezier(.3,1.4,.5,1)}.seg button.on{animation:segp .35s cubic-bezier(.2,1.5,.4,1)}
@keyframes segp{from{transform:scale(.92)}}
@media(prefers-reduced-motion:reduce){#aur,.fl-live,.card.hero::after,.card[style*="linear-gradient"]::after,.slt.now::after,.pt::after,.tk.cur .dot::after{animation:none!important}}
body.eco #aur{display:none}
`;document.head.appendChild(st);
const a=document.createElement('div');a.id='aur';document.body.prepend(a);
const EASE='cubic-bezier(.2,1.1,.3,1)',eco=()=>document.body.classList.contains('eco');
let last='';
const key=()=>[ui.tab,ui.note||'',ui.sel||'',ui.td||'',ui.sj||'',ui.wk?ui.wk.mode+ui.wk.id:'',ui.plfl||'',ui.pldd||'',ui.tke?1:0,ui.plf?1:0].join('|');
function enter(){const app=document.querySelector('#app');if(!app||!app.animate||eco())return;
 const els=[...app.querySelectorAll(':scope > *, :scope > div > .card, :scope > div > .tk, .slt, .pt, .tk')].filter((e,i,s)=>s.indexOf(e)==i).slice(0,16);
 els.forEach((el,i)=>{if(el.classList.contains('slt')||el.classList.contains('pt'))return;           // у них своя анимация в CSS
  el.animate([{opacity:0,transform:'translateY(18px) scale(.975)'},{opacity:1,transform:'none'}],{duration:420,delay:i*38,easing:EASE,fill:'backwards'})})}
function flames(){document.querySelectorAll('#app .card span[style*="font-size"]').forEach(s=>{if(s.classList.contains('fl-live'))return;const t=s.textContent.trim();if(t.length<=3&&/[🔥✨🕯🌋☀🌟⭐]/u.test(t))s.classList.add('fl-live')})}
let lastTab='';
const _r=render;render=function(){const r=_r.apply(this,arguments);try{const k=key();if(k!==last){last=k;enter()}flames();
 if(ui.tab!==lastTab){lastTab=ui.tab;document.querySelectorAll('#nav button.on b').forEach(b=>{b.style.animation='none';void b.offsetWidth;b.style.animation=''})}}catch(e){}return r};
try{enter();flames()}catch(e){}
})();
