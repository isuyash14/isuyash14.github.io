/* Skills: the words, and the way they move. Edit the lists here. */
const SKILLS=[
['Expertise',['Data sovereignty','AI sovereignty','Data security','Isolated systems','Private clouds','Air-gapped systems']],
['Data',['Data pipelines','Streaming','Data architecture','Data modeling','Spark','PySpark','Flink','Kafka','Airflow','dbt','Hive','Presto','HDFS','Pandas','Fivetran','Alteryx']],
['Governance',['Governance','Data quality','Data lineage','Data privacy','Data classification','COPPA','GDPR','HIPAA']],
['Operations',['Reliability','Observability','CI/CD','Incident response','SLA management','Cost optimization','Distributed systems','Grafana','Prometheus']],
['Warehouses',['Snowflake','Databricks','BigQuery','ClickHouse','Redshift']],
['Databases',['Aurora','MySQL','Oracle','SQL Server','DuckDB']],
['Cloud',['AWS','Google Cloud','Kubernetes','Terraform','Docker','S3','EMR']],
['AI',['LLM apps','AI agents','Multi-agent design','MCP servers','Human in the loop','Guardrails','NLP']],
['Dashboards',['Superset','Tableau']],
['Languages',['Python','SQL','Scala','Java','C++']],
['Leadership',['Technical leadership','Leading teams','Mentoring','Hiring','Cross-team work']]];
/* the 28 on the front page; the full list is on the Skills page */
const TOP=['Data sovereignty','AI sovereignty','Data security','Isolated systems','Private clouds','Air-gapped systems','Data pipelines','Reliability','Streaming','Data architecture','Observability','Spark','Flink','Kafka','Airflow','Snowflake','Databricks','LLM apps','Python','SQL','Data modeling','Governance','Cost optimization','CI/CD','AI agents','AWS','Kubernetes','dbt'];
const EXPERT=[
['Data and AI sovereignty','Keeping data, and the AI that learns from it, inside the country and the rules it belongs to. That’s the everyday work at TikTok USDS.'],
['Data security','Knowing which data is private, limiting who can see it down to the row and column, and logging what every system does.'],
['Isolated systems','Private clouds and air-gapped systems, where nobody outside can look in. Both of my patents are about releasing and repairing software in places like that.']];
/* Words lean away from the pointer, the nearest one lifts, and its group lights up. */
const drift=el=>{const W=[...el.querySelectorAll('[data-g]')].map(e=>({e,x:0,y:0,vx:0,vy:0,s:1,ph:Math.random()*7}));let p=null,on=false,last='',near=null;
 const rest=()=>W.forEach(w=>{const o=w.e.offsetParent?.getBoundingClientRect(),r=w.e;w.cx=r.offsetLeft+r.offsetWidth/2;w.cy=r.offsetTop+r.offsetHeight/2;w.o=o});
 const light=g=>{if(g===last)return;last=g;W.forEach(w=>{w.e.classList.toggle('on',!!g&&w.e.dataset.g==g);w.e.classList.toggle('off',!!g&&w.e.dataset.g!=g)})};
 const pick=()=>{near=null;let m=95;if(p)W.forEach(w=>{const d=Math.hypot(Math.max(0,Math.abs(w.cx-p.x)-w.e.offsetWidth/2),Math.max(0,Math.abs(w.cy-p.y)-w.e.offsetHeight/2));if(d<m){m=d;near=w}});light(near?near.e.dataset.g:'')};
 const step=t=>{let busy=!!p;W.forEach(w=>{let tx=0,ty=0;if(p){const dx=w.cx-p.x,dy=w.cy-p.y,d=Math.hypot(dx,dy)||1,f=Math.max(0,1-d/190);if(w!==near){tx=dx/d*f*f*62;ty=dy/d*f*f*46}tx+=Math.sin(t/900+w.ph)*3;ty+=Math.cos(t/1100+w.ph)*3}
  w.vx=(w.vx+(tx-w.x)*.09)*.8;w.vy=(w.vy+(ty-w.y)*.09)*.8;w.x+=w.vx;w.y+=w.vy;w.s+=((w===near&&p?1.22:1)-w.s)*.16;if(Math.abs(w.x)+Math.abs(w.y)+Math.abs(w.vx)+Math.abs(w.vy)>.05||w.s>1.002)busy=true;w.e.style.transform=`translate(${w.x.toFixed(2)}px,${w.y.toFixed(2)}px) scale(${w.s.toFixed(3)})`});
  if(busy&&el.isConnected)requestAnimationFrame(step);else on=false};
 const move=e=>{const r=el.getBoundingClientRect(),z=r.width/el.offsetWidth||1;p={x:(e.clientX-r.left)/z+el.offsetLeft*0,y:(e.clientY-r.top)/z};if(!on)rest();pick();if(!calm&&!on){on=true;requestAnimationFrame(step)}};
 el.addEventListener('pointerenter',move);el.addEventListener('pointermove',move);el.addEventListener('pointerdown',move);['pointerleave','pointercancel'].forEach(n=>el.addEventListener(n,()=>{p=null;near=null;light('')}))};
const cloud=only=>{/* mix the groups so each one lights up across the tile */const q=SKILLS.map(([g,w])=>w.filter(x=>!only||only.includes(x)).map(x=>[g,x])),out=[];for(let i=0;q.some(a=>a.length);i++)q.forEach(a=>{const n=a[0]&&a[0][0]=='Data'?2:1;out.push(...a.splice(0,n))});return out.map(([g,w])=>`<li data-g="${g}">${w}</li>`).join('')};
