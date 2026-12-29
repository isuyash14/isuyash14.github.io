/* Swipe an opened platform and the whole tile slides to the next one. Works with a finger, a trackpad and the arrow keys. */
{const ORDER=Object.keys({...PF,...OWN}),on=()=>opened&&from=='platforms'&&ORDER.includes(opened),beside=d=>ORDER[(ORDER.indexOf(opened)+d+ORDER.length)%ORDER.length];
let other=null,side=0,dx=0,moving=null,eyes=null;
/* back to one tile, standing still */
const clear=()=>{moving?.forEach(a=>{a.onfinish=null;a.cancel()});other?.remove();other=moving=null;side=dx=0;box.style.transform='';box.inert=false;veil.classList.remove('slide')};endSwipe=clear;
const place=()=>{box.style.transform=`translateX(${dx}px)`;other.style.transform=`translateX(${dx+side*veil.clientWidth}px)`};
/* put the neighbor just off the screen, ready to come in */
const peek=d=>{if(side==d)return;if(other)other.remove();else eyes=watch;side=d;const id=beside(d),P=PAGE[id]();other=box.cloneNode(false);other.removeAttribute('style');other.inert=true;other.dataset.id=id;fill(other,id,P);veil.classList.add('slide');place();veil.append(other);watch=null;P.run&&P.run(other)};
const follow=x=>{dx=x;if(x)peek(x<0?1:-1);if(other)place()};
/* let go: finish the slide, or spring back */
const land=yes=>{if(!other||moving)return;const old=box,nu=other,W=veil.clientWidth,d=side,o={duration:yes?460:280,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'},tx=v=>({transform:`translateX(${v}px)`});
 if(yes){box=nu;other=old;old.inert=true;nu.inert=false;opened=nu.dataset.id;here='#'+opened;try{history.pushState(null,'',here)}catch{}document.title=PAGE[opened]().t+', Suyash Singh'}else watch=eyes;
 moving=[old.animate([tx(dx),tx(yes?-d*W:0)],o),nu.animate([tx(dx+d*W),tx(yes?0:d*W)],o)];moving[1].onfinish=()=>{clear();if(yes)box.querySelector('h2').focus({preventScroll:true})}};
const turn=d=>{if(calm){go('#'+beside(d));return}clear();peek(d);requestAnimationFrame(()=>requestAnimationFrame(()=>land(true)))};
/* leave anything that already moves sideways alone */
const free=e=>{for(const x of e.composedPath()){if(x==box||x==veil)return true;if(x.nodeType==1&&(x.matches('input,textarea,select')||x.scrollWidth>x.clientWidth+4&&/auto|scroll/.test(getComputedStyle(x).overflowX)))return false}return false};
/* a finger */
let p=null;
veil.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'||!e.isPrimary||!on()||e.clientX<24||!free(e))return;if(moving)clear();p={x:e.clientX,y:e.clientY,t:e.timeStamp,go:false}});
veil.addEventListener('pointermove',e=>{if(!p||!e.isPrimary)return;const x=e.clientX-p.x,y=e.clientY-p.y;if(!p.go){if(Math.hypot(x,y)<10)return;if(Math.abs(y)>=Math.abs(x)){p=null;return}p.go=true;p.x+=Math.sign(x)*10;try{veil.setPointerCapture(e.pointerId)}catch{}}if(!calm)follow(e.clientX-p.x)});
const lift=e=>{if(!p||!e.isPrimary)return;const q=p,x=e.clientX-q.x,fast=Math.abs(x)/Math.max(1,e.timeStamp-q.t)>.4,yes=e.type=='pointerup'&&(Math.abs(x)>Math.min(130,veil.clientWidth*.24)||fast&&Math.abs(x)>24);p=null;if(!q.go)return;if(calm){if(yes)go('#'+beside(x<0?1:-1))}else land(yes)};
veil.addEventListener('pointerup',lift);veil.addEventListener('pointercancel',lift);
/* a trackpad: one swipe moves one tile, however long it coasts. A pause, or speeding up again, starts a new swipe */
let sum=0,quiet,done=false,last=0,then=0,rise=0;
veil.addEventListener('wheel',e=>{const a=Math.abs(e.deltaX);if(!on()||e.ctrlKey||a<=Math.abs(e.deltaY)||!free(e))return;e.preventDefault();
 if(e.timeStamp-then>400){sum=0;done=false}then=e.timeStamp;clearTimeout(quiet);quiet=setTimeout(()=>{if(sum&&!done)land(false);sum=0},160);
 if(done){rise=a>last*1.25+3?rise+1:0;last=a;if(moving||rise<3)return;done=false;sum=0}last=a;rise=0;if(moving)clear();sum+=e.deltaX*(e.deltaMode?16:1);const yes=Math.abs(sum)>110;if(yes)done=true;
 if(calm){if(yes)go('#'+beside(sum>0?1:-1))}else{follow(-sum);if(yes)land(true)}},{passive:false});
/* the arrow keys */
addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d||!on()||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.composedPath()[0].matches?.('input,textarea,select,[role=tab]'))return;e.preventDefault();turn(d)})}
