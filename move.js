/* always use the secure address */
if(location.protocol=='http:'&&/(^|\.)suyashsingh\.com$/.test(location.hostname))location.replace('https:'+location.href.slice(5));
/* Moving between the home page and the blog. Tiles that match on both pages are given the same name, so the browser slides one into the other.
   Browsers without this feature simply open the page. */
(()=>{const root=document.documentElement,PAIR=[['nav','menu'],['#thoughts,.feed','side'],['#platforms,.topstory','main']],
isList=u=>/^\/(blog\/)?(index\.html)?$/.test(new URL(u).pathname),seen=e=>{const r=e.getBoundingClientRect();return r.bottom>40&&r.top<innerHeight-40},
name=on=>PAIR.forEach(([q,n])=>{const e=document.querySelector(q);if(e)e.style.viewTransitionName=on&&(n=='menu'||seen(e))?n:''}),
start=(vt,from,to)=>{const pair=isList(from)&&isList(to);root.classList.add('moving');root.style.setProperty('--way',new URL(to).pathname.length<new URL(from).pathname.length?-1:1);if(pair)name(true);else{const m=document.querySelector('nav');if(m)m.style.viewTransitionName='menu'}
vt.finished.catch(()=>{}).then(()=>{root.classList.remove('moving');name(false)})};
addEventListener('pageswap',e=>{const a=e.activation;if(e.viewTransition&&a&&a.entry&&a.entry.url)start(e.viewTransition,location.href,a.entry.url)});
addEventListener('pagereveal',e=>{const a=window.navigation&&navigation.activation;if(e.viewTransition&&a&&a.from&&a.from.url){root.classList.add('arrived');start(e.viewTransition,a.from.url,location.href)}})})();
