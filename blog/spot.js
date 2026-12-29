/* The rotating thought, top right of the blog. One thought softens away and the next settles in.
   It reads the thoughts from the list on the page, so new ones join by themselves. Posts from X stay in the list only. */
{const spot=$('.spot');if(spot){
const READ=7500,q=s=>spot.querySelector(s),words=q('.words'),tick=q('.tick b'),hold=q('.hold'),parts=()=>[q('h2'),q('.words p'),q('small')];
const list=$$('.roll details').filter(d=>!d.id.startsWith('x-')).map(d=>{const ps=[...d.querySelectorAll('.say>p:not(.onx)')],rx=d.querySelector('.rx');return{id:d.id,when:d.querySelector('small').textContent,t:d.querySelector('h3').textContent,q:ps.length?ps[ps.length-1].textContent:'',href:rx?.href,say:rx?.textContent}});
let at=Math.max(0,list.findIndex(x=>x.id==spot.dataset.first)),busy=false,stopped=calm,clock,over=false,seen=true;
const show=x=>{q('small').textContent=x.when;const h=q('h2');h.textContent=x.t;h.className=x.t.length>74?'long':'';q('.words p').textContent=x.q;words.href='#'+x.id;const r=q('.rx');if(x.href){r.href=x.href;r.lastChild.textContent=x.say}};
const run=()=>{clock?.cancel();if(stopped||list.length<2)return;clock=tick.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:READ,fill:'forwards'});clock.onfinish=()=>go(1);wait()};
/* it waits while someone reads it, points at it, or looks at something else */
const wait=()=>{if(!clock||clock.playState=='finished'||busy)return;over||!seen||document.hidden||stopped?clock.pause():clock.playState=='paused'&&clock.play()};
const go=(by,e)=>{if(busy)return;const next=list[at=(at+by+list.length)%list.length];spot.setAttribute('aria-live',e?'polite':'off');
 if(calm){show(next);return}
 busy=true;if(clock){clock.onfinish=null;if(clock.playState!='finished')clock.pause()}
 const out=[...parts().map((p,i)=>p.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-6px)'}],{duration:280,delay:i*35,easing:'cubic-bezier(.4,0,1,1)',fill:'both'})),tick.parentNode.animate([{opacity:1},{opacity:0}],{duration:280,fill:'both'})];
 out[2].onfinish=()=>{show(next);clock?.cancel();out.forEach(a=>a.cancel());
  const come=parts().map((p,i)=>p.animate([{opacity:0,transform:'translateY(10px)',filter:'blur(5px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:620,delay:i*80,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}));come[2].onfinish=()=>{busy=false;run()}}};
q('.prev').onclick=e=>go(-1,e);q('.next1').onclick=e=>go(1,e);
const label=()=>{hold.setAttribute('aria-label',stopped?'Play':'Pause');spot.classList.toggle('still',stopped)};hold.onclick=()=>{stopped=!stopped;label();if(busy)return;stopped?clock?.pause():clock&&clock.playState=='paused'?wait():run()};label();if(calm)hold.hidden=true;
spot.addEventListener('pointerenter',e=>{if(e.pointerType=='mouse'){over=true;wait()}});spot.addEventListener('pointerleave',()=>{over=false;wait()});
words.addEventListener('focus',()=>{if(words.matches(':focus-visible')){over=true;wait()}});words.addEventListener('blur',()=>{over=false;wait()});
document.addEventListener('visibilitychange',wait);new IntersectionObserver(([e])=>{seen=e.isIntersecting;wait()},{threshold:.35}).observe(spot);
show(list[at]);run()}}
