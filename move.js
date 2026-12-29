/* always use the secure address */
if(location.protocol=='http:'&&/(^|\.)suyashsingh\.com$/.test(location.hostname))location.replace('https:'+location.href.slice(5));
/* Moving between the home page and the blog. Tiles that match on both pages are given the same name, so the browser slides one into the other.
   Browsers without this feature simply open the page. */
(()=>{const root=document.documentElement,PAIR=[['nav','menu'],['#thoughts,.feed','side'],['#platforms,.topstory','main']],
isList=u=>/^\/(blog\/)?(index\.html)?$/.test(new URL(u).pathname),seen=e=>{const r=e.getBoundingClientRect();return r.bottom>40&&r.top<innerHeight-40},
name=on=>PAIR.forEach(([q,n])=>{const e=document.querySelector(q);if(e)e.style.viewTransitionName=on&&(n=='menu'||seen(e))?n:''}),
/* after a swipe the whole page slides instead, in the direction of the swipe */
way=a=>{try{const[d,t]=(sessionStorage.way||'').split(' ');return a.navigationType!='traverse'&&Date.now()-t<3000?+d:0}catch{return 0}},
start=(vt,from,to,go)=>{const pair=!go&&isList(from)&&isList(to);root.classList.add('moving');if(go){root.classList.add('swiping');root.style.setProperty('--go',go)}root.style.setProperty('--way',new URL(to).pathname.length<new URL(from).pathname.length?-1:1);if(pair)name(true);else{const m=document.querySelector('nav');if(m)m.style.viewTransitionName='menu'}
vt.finished.catch(()=>{}).then(()=>{root.classList.remove('moving','swiping');name(false)})};
addEventListener('pageswap',e=>{const a=e.activation;if(e.viewTransition&&a&&a.entry&&a.entry.url)start(e.viewTransition,location.href,a.entry.url,way(a))});
addEventListener('pagereveal',e=>{const a=window.navigation&&navigation.activation;if(e.viewTransition&&a&&a.from&&a.from.url){root.classList.add('arrived');start(e.viewTransition,a.from.url,location.href,way(a))}})})();
