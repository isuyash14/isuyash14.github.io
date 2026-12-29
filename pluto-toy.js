/* The small Pluto animation: two roads, the same three gates, the same speed-up.
   10 minutes plays in 2.4 seconds, so 5 days (720 times longer) would take 28 min 48 s. */
const GATES=[['Review',27],['Approve',50],['Release',73]],RUN=2400,HAND=720*RUN/1000;
const lorry=`<svg viewBox="0 0 64 44"><path class="body" d="M2 4h36v27H2z"/><path class="cab" d="M41 12h11l10 11v8H41z"/><path class="win" d="M45 16h5.5l5 6H45z"/>${[15,50].map(x=>`<g class="wheel" style="transform-origin:${x}px 34px"><circle cx="${x}" cy="34" r="7.5"/><path d="M${x} 29v10M${x-5} 34h10"/></g>`).join('')}</svg>`;
const road=(name,k)=>`<div class="rd ${k}"><p><b>${name}</b><span></span></p><div class="track">${GATES.map(g=>`<div class="gate" style="left:${g[1]}%"><small>${g[0]}</small><i></i><u></u></div>`).join('')}<div class="live"><small>Live</small><i></i></div></div></div>`;
const plutoToy=t=>{
 t.innerHTML=`<div class="roads">${road('By hand','slow')}${road('Pluto','fast')}<div class="ship"><button class="btn">Ship it</button><p class="hint">Same speed-up on both roads</p></div></div>`;
 const Q=s=>t.querySelector(s),fast=Q('.fast .track'),slow=Q('.slow .track'),F=Q('.fast p span'),S=Q('.slow p span'),gates=[...fast.querySelectorAll('.gate')],live=Q('.fast .live');let n=0,t0=0;
 F.textContent='10 minutes';S.textContent='5 days';
 const truck=e=>{e.insertAdjacentHTML('beforeend',`<div class="tk">${lorry}</div>`);return e.lastElementChild};
 const done=()=>{n++;F.textContent=n>1?`${n} changes live`:'Live in 10 minutes';live.classList.remove('hit');void live.offsetWidth;live.classList.add('hit')};
 const left=()=>{if(!S.isConnected)return;const s=Math.max(0,Math.round(HAND-(performance.now()-t0)/1000));S.textContent=s?`Waiting for review, ${s/60|0}:${String(s%60).padStart(2,'0')} to go`:'Live, 5 days later';if(s)setTimeout(left,1000)};
 const ship=()=>{
  if(calm){gates.forEach(g=>g.classList.add('ok'));S.textContent='Still waiting for review';done();return}
  if(!t0){t0=performance.now();const h=truck(slow);h.classList.add('idle');h.animate([{left:'2%'},{left:'26%'}],{duration:900,easing:'ease-out',fill:'forwards'});slow.querySelector('.gate').classList.add('wait');left()}
  const k=truck(fast),stop=[2,...GATES.map(g=>g[1]-1),97],at=[0,.15,.25,.4,.5,.65,.75,1],pos=[stop[0],stop[1],stop[1],stop[2],stop[2],stop[3],stop[3],stop[4]];
  k.animate(pos.map((p,i)=>({left:p+'%',offset:at[i],easing:'ease-in-out',opacity:i==7?0:1})),{duration:RUN,fill:'forwards'}).finished.then(()=>{k.remove();if(F.isConnected)done()}).catch(()=>{});
  gates.forEach((g,i)=>{const a=at[1+i*2]*RUN,b=at[2+i*2]*RUN;setTimeout(()=>{g.classList.add('wait');if(!n)F.textContent=['Checking the code','Approving it','Releasing it'][i]},a);setTimeout(()=>{g.classList.remove('wait');g.classList.add('ok');clearTimeout(g.t);g.t=setTimeout(()=>g.classList.remove('ok'),620)},b-60)})};
 Q('.btn').onclick=()=>{Q('.btn').textContent='Ship another';ship()};
 /* it plays once by itself when you open it */
 if(!calm)setTimeout(()=>{if(F.isConnected&&!t0)ship()},500)};
