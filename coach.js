/* Coaching. Edit the words here. */
const mail=(s,b)=>`mailto:suyashsingh1494@gmail.com?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(b)}`;
const RUNGS=[
['Junior','Waiting to be told exactly what to do.','Pick one table you use a lot. Write down where every column comes from.'],
['Mid-level','Finishing the task without asking who it’s for.','Before your next task, write one line on who uses the result and what they’ll decide with it.'],
['Senior','Being the person who fixes everything.','List what broke this month. Automate the one that came back most.'],
['Staff','Holding on to work the team could own.','Hand over one thing only you know how to do, with a page of notes.']];
const HELP=[
['Growing from senior to staff','Choosing problems that matter to the company, and getting people behind them.'],
['Solving data problems','Talking a problem through out loud: what the data can tell you, what could go wrong, and what to do first.'],
['Moving into AI work','Most AI problems are data problems. You’re closer than you think.']];
const ASK=mail('Data coaching','Hi Suyash,\n\nWhere I am now:\n\nWhere I want to be:\n\nWhat’s in the way:\n\n');
const ladder=()=>`<div class="climb"><div class="stairs" role="group" aria-label="Your level now"><div class="hop" aria-hidden="true"><svg viewBox="-125 -345 330 345"><g>${guy('flag')}</g></svg></div>${RUNGS.map((r,i)=>`<button style="--i:${i}"><span>${r[0]}</span></button>`).join('')}</div><div class="tip" aria-live="polite"></div></div>`;
const climb=(e,at=2)=>{const b=[...e.querySelectorAll('.stairs button')],hop=e.querySelector('.hop'),tip=e.querySelector('.tip');
 const go=(i,first)=>{b.forEach((x,j)=>x.setAttribute('aria-pressed',i==j));hop.style.setProperty('--i',i);tip.innerHTML=`<small>What usually holds people back</small><h3>${RUNGS[i][1]}</h3><small>Try this week</small><p>${RUNGS[i][2]}</p>`;
  if(!first&&!calm){hop.firstElementChild.animate([{transform:'none'},{transform:'translateY(-34px) rotate(-5deg)',offset:.45},{transform:'none'}],{duration:460,easing:'cubic-bezier(.3,.7,.3,1)'});tip.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:260})}};
 b.forEach((x,i)=>x.onclick=()=>go(i));go(at,1)};
