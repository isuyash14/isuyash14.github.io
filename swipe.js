/* Swipe through the site in the order of the menu: Home, Blog, each platform, Career, Contact. A finger, a trackpad or the arrow keys.
   Opened tiles slide side by side. Home and Blog are separate pages, so the browser slides one page to the next (see move.js). */
{const site=typeof PAGE!='undefined',page=$('main'),WALK=['','blog',...(site?[...Object.keys({...PF,...OWN}),'career','contact']:['atlas'])];
const card=()=>site&&!!opened,root=()=>card()?veil:page,at=()=>!site?1:opened?WALK.indexOf(opened):0,beside=d=>at()<0?undefined:WALK[at()+d],on=()=>!gone&&at()>=0,isPage=n=>n===''||n=='blog'||!site;
let gone=false,other=null,side=0,dx=0,moving=null,eyes=null;
/* everything standing still again */
const drop=()=>{if(other){other.remove();other=null}side=0};
const clear=()=>{moving?.forEach(a=>{a.onfinish=null;a.cancel()});moving=null;drop();dx=0;page.style.transform='';document.documentElement.classList.remove('sliding');if(site){box.style.transform='';box.inert=false;veil.classList.remove('slide')}};if(site)endSwipe=clear;
addEventListener('pageshow',e=>{if(e.persisted){gone=false;clear()}});
/* open the next page, and tell it which way to slide */
const leave=(d,n)=>{gone=true;try{sessionStorage.way=d+' '+Date.now()}catch{}location.href=site?'blog/':'../'+(n&&'#'+n)};
addEventListener('click',()=>{try{sessionStorage.removeItem('way')}catch{}},true);
/* put the neighbor just off the screen, ready to come in */
const peek=(d,id)=>{if(side==d)return;if(other)drop();else eyes=watch;side=d;const P=PAGE[id]();other=box.cloneNode(false);other.removeAttribute('style');other.inert=true;other.dataset.id=id;fill(other,id,P);veil.classList.add('slide');place();veil.append(other);watch=null;P.run&&P.run(other)};
const place=()=>{box.style.transform=`translateX(${dx}px)`;if(other)other.style.transform=`translateX(${dx+side*veil.clientWidth}px)`};
const follow=x=>{dx=x;const d=x<0?1:-1,n=beside(d);document.documentElement.classList.add('sliding');if(card()&&n&&!isPage(n)){if(x)peek(d,n);place();return}
 /* a page on the other side, or nothing there: only this one moves, and with nothing there it barely gives */
 if(other){drop();watch=eyes}(card()?box:page).style.transform=`translateX(${n===undefined?x*.2:x}px)`};
/* let go: finish the slide, or spring back */
const land=yes=>{if(moving||gone)return;const d=dx<0?1:-1,n=beside(d),tx=v=>({transform:`translateX(${v}px)`}),o={duration:yes?460:280,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'};
 if(!other){const el=card()?box:page;if(yes&&n!==undefined){leave(d,n);return}moving=[el.animate([tx(n===undefined?dx*.2:dx),tx(0)],{...o,duration:280})];moving[0].onfinish=clear;return}
 const old=box,nu=other,W=veil.clientWidth;
 if(yes){box=nu;other=old;old.inert=true;nu.inert=false;const id=nu.dataset.id,P=PAGE[id]();here='#'+id;try{history.pushState(null,'',here)}catch{}document.title=P.t+', Suyash Singh';mark(P);under(id,P)}else watch=eyes;
 moving=[old.animate([tx(dx),tx(yes?-d*W:0)],o),nu.animate([tx(dx+d*W),tx(yes?0:d*W)],o)];moving[1].onfinish=()=>{clear();if(yes)box.querySelector('h2').focus({preventScroll:true})}};
/* one step without a finger: the arrow keys, and visitors who prefer no motion */
const step=d=>{const n=beside(d);if(n===undefined)return;if(isPage(n)){leave(d,n);return}if(calm){go('#'+n);return}clear();dx=-d*.01;peek(d,n);place();requestAnimationFrame(()=>requestAnimationFrame(()=>other&&land(true)))};
/* leave anything that already moves sideways alone */
const free=(e,touch)=>{const r=root();for(const x of e.composedPath()){if(x==r)return true;if(x.nodeType==1&&(x.matches(touch?'input,textarea,select,canvas,.globe,#places':'input,textarea,select')||x!=(site&&box)&&x.scrollWidth>x.clientWidth+4&&/auto|scroll/.test(getComputedStyle(x).overflowX)))return false}return false};
/* a finger */
let p=null;
addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'||!e.isPrimary||!on()||e.clientX<24||!free(e,1))return;if(moving)clear();p={x:e.clientX,y:e.clientY,t:e.timeStamp,go:false}});
addEventListener('pointermove',e=>{if(!p||!e.isPrimary)return;const x=e.clientX-p.x,y=e.clientY-p.y;if(!p.go){if(Math.hypot(x,y)<10)return;if(Math.abs(y)>=Math.abs(x)){p=null;return}p.go=true;p.x+=Math.sign(x)*10;try{root().setPointerCapture(e.pointerId)}catch{}}if(!calm)follow(e.clientX-p.x)});
const lift=e=>{if(!p||!e.isPrimary)return;const q=p,x=e.clientX-q.x,fast=Math.abs(x)/Math.max(1,e.timeStamp-q.t)>.4,yes=e.type=='pointerup'&&(Math.abs(x)>Math.min(130,innerWidth*.24)||fast&&Math.abs(x)>24);p=null;if(!q.go)return;if(calm){if(yes)step(x<0?1:-1)}else land(yes)};
addEventListener('pointerup',lift);addEventListener('pointercancel',lift);
/* a trackpad: one swipe moves one step, however long it coasts, even onto the next page. A pause, or speeding up again, starts a new swipe */
let sum=0,quiet,done=false,last=0,then=0,rise=0;try{if(Date.now()-(sessionStorage.way||'').split(' ')[1]<3000){done=true;last=1e4;then=1300}}catch{}
const wheel=e=>{const a=Math.abs(e.deltaX);if(at()<0||e.ctrlKey||a<=Math.abs(e.deltaY)||!free(e))return;
 /* nothing before Home: the browser's own back gesture keeps working there */
 if(!card()&&!sum&&!done&&beside(e.deltaX>0?1:-1)===undefined)return;
 e.preventDefault();if(gone)return;if(e.timeStamp-then>700){sum=0;done=false}then=e.timeStamp;clearTimeout(quiet);quiet=setTimeout(()=>{if(sum&&!done)land(false);sum=0},160);
 if(done){rise=a>last*1.15+1?rise+1:0;last=a;if(moving||rise<3)return;done=false;sum=0}last=a;rise=0;if(moving)clear();sum+=e.deltaX*(e.deltaMode?16:1);const yes=Math.abs(sum)>(card()?110:140);if(yes)done=true;
 if(calm){if(yes)step(sum>0?1:-1)}else{follow(-sum);if(yes)land(true)}};
page.addEventListener('wheel',wheel,{passive:false});if(site)veil.addEventListener('wheel',wheel,{passive:false});
/* the arrow keys */
addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d||!on()||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.composedPath()[0].matches?.('input,textarea,select,[role=tab]'))return;if(beside(d)===undefined)return;e.preventDefault();step(d)})}
