const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* light or dark, remembered between blog pages */
const lit=on=>{document.body.classList.toggle('lit',on);$('#lamp').setAttribute('aria-pressed',on)};
let saved;try{saved=localStorage.lit}catch{}lit(saved==='1');
$('#lamp').onclick=()=>{const on=!document.body.classList.contains('lit');lit(on);try{localStorage.lit=on?'1':'0'}catch{}};
/* a link such as /blog/#evals opens that short take */
const open=()=>{const d=location.hash.length>1&&document.getElementById(decodeURIComponent(location.hash.slice(1)));if(d&&d.tagName=='DETAILS'){d.open=true;d.scrollIntoView({block:'center',behavior:'instant'})}};open();addEventListener('hashchange',open);
/* reading progress on articles */
const bar=$('#bar');if(bar){const f=()=>{const p=$('.prose:last-of-type')||$('article'),r=$('article').getBoundingClientRect(),n=(innerHeight-r.top)/r.height;bar.style.transform=`scaleX(${Math.max(0,Math.min(1,scrollY<8?0:n))})`};addEventListener('scroll',f,{passive:true});addEventListener('resize',f);f()}
/* the row of older articles: arrows show only when there is more to see */
const row=$('.others');if(row){const[P,N]=['.newer','.older'].map($),sync=()=>{P.hidden=row.scrollLeft<8;N.hidden=row.scrollLeft>row.scrollWidth-row.clientWidth-8},by=d=>row.scrollBy({left:d*(row.clientWidth+12),behavior:calm?'auto':'smooth'});P.onclick=()=>by(-1);N.onclick=()=>by(1);row.addEventListener('scroll',sync,{passive:true});addEventListener('resize',sync);sync()}
/* the picture you click grows into the article's own picture */
$$('.topstory,.piece').forEach(c=>c.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&!a.target){const i=c.querySelector('img');if(i)i.style.viewTransitionName='cover'}}));
addEventListener('pageshow',e=>{if(e.persisted)$$('.topstory img,.piece img').forEach(i=>i.style.viewTransitionName='')});

