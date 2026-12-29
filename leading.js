/* How I lead. Edit the words here. */
const TEAM=[['8','engineers I lead'],['10+','people mentored'],['4','of them promoted'],['100+','interviews I’ve run']];
const HOW=[
['Name it before you automate it','Atlas sorted failures before it fixed any. Once we could see which ones mattered, we wrote rules for the biggest groups first.'],
['Rules act, agents suggest','Anything that changes a live system should be predictable and easy to audit. AI models earn more freedom as the evidence builds.'],
['Biggest win, least effort','About 90% of cases take 10 to 20% of the work. I ship that part first and let the rest wait its turn.'],
['People come first','The result I care about most is engineers who sleep through the night and get to work on harder problems.']];
/* 24 dots that rearrange to draw each idea: [x, y, look] */
const DOTS=(()=>{const N=[...Array(24).keys()];
 const sort=N.map(i=>i<12?[18+i%3*20,30+(i/3|0)*22+22,'a']:i<20?[90+(i-12)%2*20,52+((i-12)>>1)*22,'b']:[146,52+(i-20)*22,'c']);
 const gate=N.map(i=>i<16?[78+i%4*22,52+(i>>2)*22,'a']:[14+(i-16)%2*22,52+((i-16)>>1)*22,'o']);
 const most=N.map(i=>i<22?[14+i%5*22,30+(i/5|0)*22+(i>19?0:0),'a']:[146,i==22?96:118,'c']);
 /* a crescent: the part of a disc that a second, shifted disc leaves uncovered, plus four stars */
 const lune=[];for(let y=0;y<7;y++)for(let x=0;x<7;x++){const X=20+x*19,Y=25+y*19;if(Math.hypot(X-77,Y-82)<62&&Math.hypot(X-108,Y-66)>50)lune.push([X,Y,'b'])}
 const stars=[[104,50],[132,78],[108,92],[146,40]],moon=N.map(i=>lune[i]||[...(stars[(i-lune.length)%4]),'c']);
 return[sort,gate,most,moon]})();
const how=()=>`<div class="how"><svg class="dots" viewBox="0 0 160 164" aria-hidden="true">${DOTS[0].map((d,i)=>`<circle r="7.5" style="transition-delay:${i*9}ms"/>`).join('')}</svg><div class="ideas" role="group" aria-label="How I work">${HOW.map(h=>`<button>${h[0]}</button>`).join('')}</div><p aria-live="polite"></p></div>`;
const idea=e=>{const b=[...e.querySelectorAll('.ideas button')],c=[...e.querySelectorAll('.dots circle')],p=e.querySelector('.how p');
 const go=i=>{b.forEach((x,j)=>x.setAttribute('aria-pressed',i==j));p.textContent=HOW[i][1];c.forEach((d,j)=>{const[x,y,k]=DOTS[i][j];d.style.transform=`translate(${x}px,${y}px)`;d.setAttribute('class',k)})};
 b.forEach((x,i)=>x.onclick=()=>go(i));go(0)};
