/* Contact: book a call or send a message. Edit the words here; the inbox and calendar are in settings.js. */
const TOPICS={role:'A role',problem:'A data problem',coaching:'Coaching',speaking:'Speaking',other:'Something else'};
const ASKS={coaching:'Where I am now:\n\nWhere I want to be:\n\nWhat’s in the way:\n',speaking:'The event:\n\nThe audience:\n\nThe date and place:\n'};
const INBOX=/^[0-9a-f-]{36}$/i.test(SETTINGS.inbox)?SETTINGS.inbox:'',CALENDAR=/^https:\/\//.test(SETTINGS.calendar)?SETTINGS.calendar:'';
const contactPage=()=>`<div class="askpage"><div><h2 tabindex="-1">Say hello</h2><p class="lead">I’m happy to talk about data platforms, putting AI to work safely, or a role you think I’d like.</p>
<div class="seg" role="group" aria-label="How to reach me"><button type="button" data-mode="call">Book a call</button><button type="button" data-mode="message">Send a message</button></div>
<div id="pick" hidden><h3>30 minutes on Google Meet</h3><p>Weekday evenings or weekend afternoons, Pacific time. The calendar shows what’s free in your own time zone.</p><a class="btn" href="${CALENDAR}" target="_blank" rel="noopener">Pick a time</a><p class="fine">Opens Calendly in a new tab. None of these work? <button class="link" type="button" id="none">Send a message</button> instead.</p></div>
<form id="note"><div class="two"><p><label for="nm">Your name</label><input id="nm" autocomplete="name" required maxlength="100"></p><p><label for="em">Your email</label><input id="em" type="email" autocomplete="email" required maxlength="200"></p></div>
<p><label for="tp">What’s it about?</label><select id="tp">${Object.entries(TOPICS).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></p>
<div class="two when2"><p><label for="t1">A time that suits you</label><input id="t1" type="datetime-local"></p><p><label for="t2">Another, just in case</label><input id="t2" type="datetime-local"></p></div>
<p><label for="msg">Message</label><textarea id="msg" rows="5" required maxlength="4000"></textarea></p><input id="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
<button class="btn" id="send"></button><p class="fine" id="how"></p></form><div id="after" role="status" tabindex="-1" hidden></div></div>
<div class="reach"><div class="portrait" aria-hidden="true"><svg viewBox="-125 -345 330 345"><g>${guy('wave')}</g></svg></div><p class="addr"><a href="mailto:${MAIL}">${MAIL}</a><button data-copy>Copy</button></p>${social()}</div></div>`;
const contactRun=e=>{const q=s=>e.querySelector(s),form=q('#note'),after=q('#after'),zone=Intl.DateTimeFormat().resolvedOptions().timeZone||'',part=where()[1];let call=false,filled='';
 const mode=on=>{call=on;after.hidden=true;form.hidden=on&&!!CALENDAR;q('#pick').hidden=!(on&&CALENDAR);e.querySelectorAll('.seg button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.mode=='call')==on));q('.when2').hidden=!on;q('#t1').required=on;q('#t1').disabled=q('#t2').disabled=!on;
  q('#send').textContent=INBOX?(on?'Ask for this time':'Send'):'Continue';
  q('#how').innerHTML=(on?`Times are in your time zone${zone?`, ${zone.replace(/_/g,' ')}`:''}. I’ll write back to confirm. `:'')+(INBOX?'This goes to my inbox through Web3Forms.':'Next, choose how to send it: Gmail, Outlook or your email app.')};
 const topic=k=>{q('#tp').value=k;const m=q('#msg');if(!m.value||m.value==filled){filled=ASKS[k]||'';m.value=filled;m.rows=filled?8:5}};
 const now=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16);q('#t1').min=q('#t2').min=now;
 e.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>mode(b.dataset.mode=='call'));q('#tp').onchange=v=>topic(v.target.value);
 q('#none').onclick=()=>mode(false);mode(part=='call'||(part=='coaching'&&!CALENDAR));topic(TOPICS[part]?part:'role');
 const say=t=>{const d=new Date(t);return isNaN(d)?'':d.toLocaleString('en-US',{weekday:'long',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'})};
 const back=()=>{after.hidden=true;form.hidden=false};
 /* no inbox set up, or it didn't answer: nothing typed is lost, the visitor picks how to send it */
 const choose=(subject,body,failed)=>{const s=encodeURIComponent(subject),b=encodeURIComponent(body),to=encodeURIComponent(MAIL);form.hidden=true;after.hidden=false;
  after.innerHTML=`<h3>${failed?'That didn’t go through':'Choose how to send it'}</h3><p>${failed?'Your message is safe. Send it one of these ways instead.':'Your message is written. It opens ready to go, and you press send.'}</p><p class="ways"><a class="btn" target="_blank" rel="noopener" href="https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${s}&body=${b}">Gmail</a><a class="btn" target="_blank" rel="noopener" href="https://outlook.live.com/mail/0/deeplink/compose?to=${to}&subject=${s}&body=${b}">Outlook</a><a class="btn" href="mailto:${MAIL}?subject=${s}&body=${b}">Email app</a><button class="btn alt" type="button" id="cp">Copy the text</button></p><p class="fine">My address is ${MAIL}. <button class="link" type="button" id="bk">Change the message</button></p>`;
  after.querySelector('#bk').onclick=back;after.querySelector('#cp').onclick=async v=>{try{await navigator.clipboard.writeText(body);v.target.textContent='Copied'}catch{v.target.textContent='Copying isn’t allowed here'}};after.focus({preventScroll:true})};
 form.onsubmit=async v=>{v.preventDefault();const g=id=>q('#'+id).value.trim(),name=g('nm'),email=g('em'),about=TOPICS[g('tp')],subject=`${call?'Call':'Message'} from ${name}: ${about}`;
  const times=call?[g('t1'),g('t2')].filter(Boolean).map(say).filter(Boolean):[],body=[`Hi Suyash,`,g('msg'),times.length?`Times that suit me (${zone||'my time zone'}):\n${times.join('\n')}`:'',`${name}\n${email}`].filter(Boolean).join('\n\n');
  if(!INBOX)return choose(subject,body);const b=q('#send'),label=b.textContent;b.disabled=true;b.textContent='Sending';let ok=false;
  try{const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:INBOX,subject,name,email,message:body,botcheck:!!q('#hp').value}),signal:AbortSignal.timeout(15000)});ok=r.ok&&(await r.json()).success===true}catch{}
  b.disabled=false;b.textContent=label;if(!ok)return choose(subject,body,true);
  form.hidden=true;after.hidden=false;after.innerHTML=`<h3>${call?'Thanks, I’ll confirm the time':'Thanks, I’ve got it'}</h3><p>I’ll write back to <b></b>.</p>`;after.querySelector('b').textContent=email;form.reset();after.focus({preventScroll:true})}};
