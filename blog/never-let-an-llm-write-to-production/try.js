/* the figure: send a suggested change through the four checks */
const CASES=[
{code:'rerun  daily_orders\nfor    2026-12-27',stop:5,end:['In production','It’s on the list, the dry run matched, and yesterday’s copy is kept. Nothing in the table’s shape changes, so nobody has to review it.']},
{code:'<span class="minus">- amount  INT</span>\n<span class="plus">+ amount  DECIMAL(12,2)</span>',ask:3,stop:5,wait:['Waiting for a person','The first three checks passed. This one changes the table, so someone reads the two lines first.'],end:['In production','A person read the diff and approved it. The old version is kept in case they were wrong.']},
{code:'<span class="minus">DELETE FROM orders\nWHERE  amount IS NULL</span>',stop:0,end:['Stopped at the first check','Deleting isn’t on the list, so it never touched a table. The model can still explain why it wanted to.']}];
const F=$('#try'),L=[...F.querySelectorAll('.road li')],say=F.querySelector('.out div');let run=0;
const tell=(t,b='')=>say.innerHTML=`<strong>${t[0]}</strong><p>${t[1]}</p>${b}`,rest=ms=>new Promise(r=>setTimeout(r,calm?0:ms));
async function send(i,from=0){const me=++run,c=CASES[i];
 if(!from){F.querySelectorAll('[data-c]').forEach((b,j)=>b.setAttribute('aria-pressed',i==j));F.querySelector('pre').innerHTML=c.code;L.forEach(l=>l.className='');tell(['Checking','One check at a time.'])}
 for(let k=from;k<5;k++){L[k].className='now';await rest(620);if(me!=run)return;
  if(k===c.stop){L[k].className='no';return tell(c.end)}
  if(k===c.ask&&!from){tell(c.wait,'<button class="btn">Approve the change</button>');say.querySelector('.btn').onclick=()=>send(i,k);return}
  L[k].className='ok'}
 tell(c.end)}
F.querySelectorAll('[data-c]').forEach((b,i)=>b.onclick=()=>send(i));
/* play the first one when the figure scrolls into view */
F.querySelector('pre').innerHTML=CASES[0].code;tell(['Ready','Pick a change above.']);
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();if(!run)send(0)}},{threshold:.5}).observe(F);
