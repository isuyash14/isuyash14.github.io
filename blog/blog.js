const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* light or dark, remembered between blog pages */
const lit=on=>{document.body.classList.toggle('lit',on);$('#lamp').setAttribute('aria-pressed',on)};
let saved;try{saved=localStorage.lit}catch{}lit(saved==='1');
$('#lamp').onclick=()=>{const on=!document.body.classList.contains('lit');lit(on);try{localStorage.lit=on?'1':'0'}catch{}};
/* topic buttons on the list page */
$$('.pick [data-topic]').forEach(b=>b.onclick=()=>{const t=b.dataset.topic;$$('.pick [data-topic]').forEach(x=>x.setAttribute('aria-pressed',x==b));$$('[data-in]').forEach(e=>e.hidden=t!='All'&&!e.dataset.in.split(' ').includes(t));$('.none').hidden=!!$('.col>[data-in]:not([hidden])');const T=$('.roll');T.scrollTop=0;T.hidden=!T.querySelector('details:not([hidden])')});
/* a link such as /blog/#evals opens that short take */
const open=()=>{const d=location.hash.length>1&&document.getElementById(decodeURIComponent(location.hash.slice(1)));if(d&&d.tagName=='DETAILS'){d.open=true;d.scrollIntoView({block:'center',behavior:'instant'})}};open();addEventListener('hashchange',open);
/* reading progress on articles */
const bar=$('#bar');if(bar){const f=()=>{const p=$('.prose:last-of-type')||$('article'),r=$('article').getBoundingClientRect(),n=(innerHeight-r.top)/r.height;bar.style.transform=`scaleX(${Math.max(0,Math.min(1,scrollY<8?0:n))})`};addEventListener('scroll',f,{passive:true});addEventListener('resize',f);f()}
