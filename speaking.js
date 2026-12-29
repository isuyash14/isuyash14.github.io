/* Speaking and awards. Edit the words here. The first four show on the tile. */
const WINS=[
['2nd place','Company hackathon, with Atlas','TikTok'],
['Rockstar Award','For 2024','TikTok'],
['200+','People in the data community I led','Slalom'],
['Prize','Data visualization competition, 2018','University of Illinois'],
['Spot Bonus','For 2023','TikTok']];
const TALKS=[
['Systems that repair themselves','How Atlas took 300 failures a week down to about ten, and why sorting the failures came first.'],
['Data and AI in sealed-off systems','Releasing and fixing software in places where nobody outside can look in. It’s what both my patents are about.'],
['Rules act, agents suggest','Where to let AI models act, where to keep them advising, and how they earn more freedom.']];
const wins=n=>`<ul class="wins">${WINS.slice(0,n).map(w=>`<li><b>${w[0]}</b><span>${w[1]}</span><small>${w[2]}</small></li>`).join('')}</ul>`;
const speakingPage=()=>`<h2 tabindex="-1">Speaking and awards</h2><p class="lead">I’m glad to talk to your team, at your event or on your podcast.</p><h3 class="hd">What I can talk about</h3><div class="expert">${TALKS.map(t=>sec(t[0],[t[1]])).join('')}</div><p class="cta"><a class="btn" href="#contact/speaking">Invite me to speak</a></p><h3 class="hd">Awards and communities</h3>${wins()}`;
