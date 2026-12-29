const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* name: letters gain weight near the pointer */
$('h1 span').innerHTML=[...'Suyash Singh'].map(c=>c==' '?'&nbsp;':`<b>${c}</b>`).join('');
if(!calm){const H=$$('h1 b');$('#summary').onpointermove=e=>H.forEach(b=>{const r=b.getBoundingClientRect(),d=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);b.style.fontWeight=Math.round(600+300*Math.max(0,1-d/130))});$('#summary').onpointerleave=()=>H.forEach(b=>b.style.fontWeight='')}
/* typed role */
if(!calm){const W=['Data Engineering Leader','Builder of self-healing systems','Inventor, two published patents','Writer on AI and data'];let w=0,n=W[0].length,d=-1;const tick=()=>{n+=d;$('#typed').textContent=W[w].slice(0,n);let t=d<0?28:60;if(n<=0){w=(w+1)%W.length;d=1}else if(n>=W[w].length&&d>0){d=-1;t=w?1900:4200}setTimeout(tick,t)};setTimeout(tick,4500)}
/* clock */
const clock=()=>$('#clock').innerHTML=`<b>${new Date().toLocaleTimeString('en-US',{timeZone:'America/Los_Angeles',hour:'numeric',minute:'2-digit'})}</b>San Jose`;clock();setInterval(clock,10000);
/* globe */
const AC=()=>document.body.classList.contains('lit')?'#1f5eff':'#6d9bff';
const ST=[['Indore',75.9,22.7],['Champaign',-88.2,40.1],['Los Angeles',-118.2,34.05],['San Jose',-121.9,37.3]];
fetch('land.json').then(r=>r.json()).then(L=>{const c=$('#earth'),x=c.getContext('2d'),R=Math.PI/180;let lon=-100,lat=25,to=null,drag=null,cur=3,vis=true,last=0;
 $('#stops').innerHTML=ST.map(s=>`<button>${s[0]}</button>`).join('');const B=$$('#stops button'),mark=i=>{cur=i;B.forEach((b,j)=>b.classList.toggle('on',i==j))};mark(3);
 B.forEach((b,i)=>b.onclick=()=>{mark(i);to=[ST[i][1],ST[i][2]*.7];if(calm){[lon,lat]=to;to=null;draw()}});
 const draw=()=>{const w=c.clientWidth,h=c.clientHeight,q=Math.min(devicePixelRatio,2);if(c.width!=Math.round(w*q)||c.height!=Math.round(h*q)){c.width=Math.round(w*q);c.height=Math.round(h*q)}x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,w,h);const lit=document.body.classList.contains('lit'),r=Math.min(w*.36,h*.43),cx=w*.56,cy=h*.47;
  x.fillStyle=lit?'#e9edf6':'#0d1016';x.beginPath();x.arc(cx,cy,r,0,7);x.fill();const sl=Math.sin(lat*R),cl=Math.cos(lat*R),P=(a,b)=>{const l=(a-lon)*R,sb=Math.sin(b*R),cb=Math.cos(b*R),z=sl*sb+cl*cb*Math.cos(l);return z>0?[cx+r*cb*Math.sin(l),cy-r*(cl*sb-sl*cb*Math.cos(l)),z]:null};
  x.fillStyle=lit?'#5d6b8a':'#aeb9d2';for(let i=0;i<L.length;i+=2){const p=P(L[i],L[i+1]);if(p){x.globalAlpha=.25+.75*p[2];x.beginPath();x.arc(p[0],p[1],r*.0105*(.5+.6*p[2]),0,7);x.fill()}}x.globalAlpha=1;
  /* path between stops */x.strokeStyle=AC();x.lineWidth=1.8;for(let i=0;i<3;i++){const v=s=>{const a=s[1]*R,b=s[2]*R;return[Math.cos(b)*Math.cos(a),Math.cos(b)*Math.sin(a),Math.sin(b)]},a=v(ST[i]),b=v(ST[i+1]);x.beginPath();let on=0;for(let t=0;t<=1.001;t+=.04){const m=[0,1,2].map(k=>a[k]*(1-t)+b[k]*t),g=Math.hypot(...m),p=P(Math.atan2(m[1],m[0])/R,Math.asin(m[2]/g)/R);if(p){on?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]);on=1}else on=0}x.stroke()}
  ST.forEach((s,i)=>{const p=P(s[1],s[2]);if(p){x.fillStyle=i==cur?(lit?'#111':'#fff'):AC();x.beginPath();x.arc(p[0],p[1],i==cur?5.5:3.5,0,7);x.fill()}})};
 const loop=t=>{const k=Math.min((t-last)/16.7,4);last=t;if(vis){if(to){const d=((to[0]-lon+540)%360)-180;lon+=d*.07*k;lat+=(to[1]-lat)*.07*k;if(Math.abs(d)<.3)setTimeout(()=>to=null,1800)}else if(!drag)lon+=.12*k;draw()}requestAnimationFrame(loop)};
 c.onpointerdown=e=>{drag=[e.clientX,e.clientY,lon,lat];to=null;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(drag){lon=drag[2]-(e.clientX-drag[0])*.4;lat=Math.max(-60,Math.min(70,drag[3]+(e.clientY-drag[1])*.3));if(calm)draw()}};c.onpointerup=c.onpointercancel=()=>drag=null;
 new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(c);window.redraw=draw;draw();if(calm)addEventListener('resize',draw);else requestAnimationFrame(loop)});
/* platforms */
addEventListener('pointermove',e=>watch&&watch(e));addEventListener('pointerdown',e=>watch&&watch(e));
let curP=0;const PID=['atlas','pluto','slam','watcher','eccho','kyd','provenant','watchtower'];
/* my own two use the small version of their page animation */
for(const k in OWN){const p=OWN[k];PLAT.push([p.t,p.t,p.short,[p.nums[0],p.nums[1]].map(n=>[n[0],n[2]||n[1]]),0,0,e=>e.innerHTML=`<${k}-anim mini></${k}-anim>`])}
const show=(i,f)=>{curP=i;const p=PLAT[i];watch=null;$('#panel').innerHTML=`<div class="toy" style=""></div><div class="info"><div><h3>${p[1]}</h3><p>${p[2]} <a href="#${PID[i]}">${OWN[PID[i]]||PF[PID[i]].anim?'Watch it work':'Read more'}</a></p></div><ul>${p[3].map(m=>`<li><b>${m[0]}</b>${m[1]}</li>`).join('')}</ul></div>`;p[6]($('#panel .toy'));$$('#tabs button').forEach((b,j)=>{b.setAttribute('aria-selected',i==j);b.tabIndex=i==j?0:-1;if(i==j&&b.offsetParent)$('#tabs').scrollTo({left:b.offsetLeft-40,behavior:'instant'});if(f&&i==j)b.focus({preventScroll:true})})};
$('#tabs').innerHTML=PLAT.map(p=>`<button role="tab">${p[0]}</button>`).join('');$$('#tabs button').forEach((b,i)=>{b.onclick=()=>show(i);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d)show((i+d+PLAT.length)%PLAT.length,1)}});show(0);
/* thoughts: edit thoughts.js for the short ones, posts.json for essays */
const pin=i=>{const p=PINS[i];$$('#seg button').forEach((b,j)=>b.setAttribute('aria-pressed',i==j));$('#pin').innerHTML=`<small>Pinned</small><h3>${p.t}</h3>${p.list.map((x,j)=>`<details name="pin"><summary><i>${j+1}</i><span>${x[0].replace(/\.$/,'')}</span></summary><p>${x[1][0].toUpperCase()+x[1].slice(1)}</p></details>`).join('')}`;$('.reel').scrollTop=0};
$('#seg').innerHTML=PINS.map(x=>`<button>${x.tab}</button>`).join('');$$('#seg button').forEach((b,j)=>b.onclick=()=>pin(j));pin(0);
$('#feed').innerHTML=NOTES.map(n=>`<details name="feed"><summary><small>${n[1].replace(' 2026','')}</small><span>${n[2]}</span></summary>${n[3].map(x=>`<p>${x}</p>`).join('')}</details>`).join('');
fetch('posts.json').then(r=>r.json()).then(P=>{window.POSTS=P;if(opened=='thoughts')paint(...where())}).catch(()=>{});
/* projects */
const PJ=PROJ.map(p=>[p[1],p[4],p[5],p[0]]);
let pi=0,auto;const pj=i=>{pi=(i+PJ.length)%PJ.length;const e=$('#pj'),p=PJ[pi];e.className='';void e.offsetWidth;e.className='sw';e.innerHTML=`<strong>${p[0]}</strong><h3>${p[1]}</h3><p>${p[2]} <a href="#projects/${p[3]}">Read more</a></p>`;$('#dots').innerHTML=PJ.map((_,j)=>`<i class="${j==pi?'on':''}"></i>`).join('')};pj(0);
if(!calm)auto=setInterval(()=>{if(!$('#projects').matches(':hover,:focus-within'))pj(pi+1)},5000);$('#prev').onclick=()=>{clearInterval(auto);pj(pi-1)};$('#next').onclick=()=>{clearInterval(auto);pj(pi+1)};
/* how I lead */
$('#leadership').insertAdjacentHTML('beforeend',`${how()}<ul class="facts">${TEAM.map(x=>`<li><b>${x[0]}</b>${x[1]}</li>`).join('')}</ul>`);idea($('#leadership'));
/* coaching */
if($('#coaching')){$('#coaching').insertAdjacentHTML('beforeend',`<p class="sub">Stuck on your next step? I’ll help you get there.</p>${ladder()}<ul class="help">${HELP.map(h=>`<li>${h[0]}</li>`).join('')}</ul><a class="btn" href="${ASK}">Ask for a session</a>`);climb($('#coaching'))}
/* skills */
$('#cloud').innerHTML=cloud(TOP);drift($('#cloud'));
/* patents, portfolio */
$('#certs').innerHTML=PT.map((c,i)=>`<a class="cert" href="#patents/${c.id}"><div><h3>${c.t}</h3><p>${c.full}</p></div>${seal('s'+i)}</a>`).join('');
$('#jobs').innerHTML=JOB.map(j=>`<a href="#career/${j[0]}"><h3>${j[1]}</h3><span><em>${j[2]}, ${j[3]}</em><em>${j[4]}</em></span></a>`).join('');
$('#soc').innerHTML=social();
const wave=()=>$('#guy').innerHTML=`<svg viewBox="-125 -345 330 345"><g>${guy('wave')}</g></svg>`;wave();$('#contact').addEventListener('pointerenter',wave);
/* a clicked tile grows into a card over the page; its address is #name or #name/part */
const home=$('main'),veil=$('#page'),box=$('#card'),S=[['','Home'],['platforms','Platforms'],['leadership','Leadership'],['projects','Projects'],['patents','Patents'],['thoughts','Thoughts'],['career','Career'],['contact','Contact'],['skills','Skills'],...($('#coaching')?[['coaching','Coaching']]:[])];
$('#links').innerHTML=S.map(([i,n])=>`<a href="#${i}">${n}</a>`).join('');
$$('main>.t').forEach(t=>{const n=t.id;t.insertAdjacentHTML('beforeend',`<a class="open" href="#${n}" aria-label="Open ${t.querySelector('h2')?t.querySelector('h2').textContent:n=='places'?'places I’ve lived':'about me'}"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9.5 2.5h4v4M13.5 2.5l-5 5M6.5 13.5h-4v-4M2.5 13.5l5-5"/></svg></a>`);
 t.addEventListener('click',e=>{/* the path is fixed when the click starts, so it still counts if a toy redraws itself */if(!e.composedPath().some(x=>x.matches&&x.matches('a,button,input,canvas,.toy,details,.climb'))&&!String(getSelection()))go('#'+n)})});
let from=null,opened=null,here=location.hash;
const where=()=>{let[id,sub]=decodeURIComponent(here.slice(1)).split('/');if(id=='platforms')id=PID[curP];if(id=='resume'||id=='ask')id='contact';if(id=='portfolio')id='career';return[id,sub]};
const paint=(id,sub)=>{const P=PAGE[id]&&PAGE[id]();watch=null;$$('#links a').forEach(a=>{const k=a.hash.slice(1);k==(P?P.tile:'')?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 if(from)document.getElementById(from).style.visibility='';
 if(!P){$('#links').scrollLeft=0;veil.hidden=true;box.innerHTML='';home.inert=false;document.body.classList.remove('deep');document.title='Suyash Singh, Data Engineering Leader';if(PLAT[curP])PLAT[curP][6]($('#panel .toy'));if(from)document.getElementById(from).querySelector('.open').focus({preventScroll:true});opened=from=null;return}
 opened=id;from=P.tile;const t=document.getElementById(from),r=t.getBoundingClientRect();if(r.bottom<80||r.top>innerHeight-140)t.scrollIntoView({block:'center',behavior:'instant'});t.style.visibility='hidden';
 box.innerHTML=`<button class="shut" aria-label="Close"><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg></button><div class="wrap">${P.html}</div>`;box.className=PF[id]?'wide':'';box.setAttribute('aria-label',P.t);veil.hidden=false;home.inert=true;document.body.classList.add('deep');document.title=P.t+', Suyash Singh';box.scrollTop=0;P.run&&P.run(box);
 const part=sub&&document.getElementById('p-'+sub);if(part&&'open' in part)part.open=true;if(part)part.scrollIntoView({behavior:'instant'});box.querySelector('h2').focus({preventScroll:true});const now=$('#links a[aria-current]');if(now)$('#links').scrollTo({left:now.offsetLeft-$('#links').offsetLeft-24,behavior:calm?'auto':'smooth'})};
/* the tile and the card share one name, so the browser grows one into the other and shrinks it back */
const route=()=>{const[id,sub]=where(),next=((PAGE[id]&&PAGE[id]())||{}).tile,was=!opened,t=document.getElementById(was?next:from);if(calm||!document.startViewTransition||!t||!was==!!next){paint(id,sub);return}
 (was?t:box).style.viewTransitionName='tile';
 const v=document.startViewTransition(()=>{paint(id,sub);t.style.viewTransitionName=was?'':'tile';box.style.viewTransitionName=was?'tile':''});v.ready.catch(()=>{});v.finished.catch(()=>{}).then(()=>{t.style.viewTransitionName=box.style.viewTransitionName=''})};
const go=h=>{h=h=='#'?'':h;if(h==here)return;here=h;try{history.pushState(null,'',h||location.pathname+location.search)}catch{}route()},shut=()=>opened&&go('#');
history.scrollRestoration='manual';const back=()=>{if(location.hash!=here){here=location.hash;route()}};addEventListener('popstate',back);addEventListener('hashchange',back);addEventListener('keydown',e=>{if(e.key=='Escape')shut()});
addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();go(a.getAttribute('href'))}else if(e.target.closest('.shut'))shut()});
let down=null;veil.addEventListener('pointerdown',e=>down=e.target);veil.addEventListener('click',e=>{if(e.target==veil&&down==veil)shut()});
addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(!b)return;try{await navigator.clipboard.writeText(MAIL);b.textContent='Copied'}catch{b.textContent='Select it to copy'}setTimeout(()=>b.textContent='Copy',2000)});
$('#lamp').onclick=()=>{const on=document.body.classList.toggle('lit');$('#lamp').setAttribute('aria-pressed',on);window.redraw&&redraw()};

if(location.hash.length>1)route();else paint('');
