/* Assessment-specific demonstration records. No scores pooled across forms. */
(()=>{
const path=location.pathname.split('/').pop(), teacher=path.startsWith('CAP'),district=/^SA2/.test(path);
const forms=[
 ['Fractions on a number line','Interim','Dec 10, 2026','6.NS.C.6','Represent rational numbers on a number line',[
 ['Which point is halfway from 0 to 1?','1/2','1/4','3/4'],['Which fraction is at the same point as 3/4?','6/8','3/8','4/6'],['Which is farther right?','3/4','1/4','Same position'],['Explain why 1/4 is less than 3/4.','One quarter is left of three quarters on the line.','Three is bigger.','They are equal.']]],
 ['Comparing fractions','Formative','Nov 18, 2026','6.NS.C.7a','Interpret inequalities on a number line',[
 ['Which is greater?','2/3','1/3','Equal'],['Which is farther left?','−1/2','1/2','Equal'],['Which is closer to zero?','1/4','3/4','Equal'],['Explain why −1/2 is less than 1/2.','The negative half is left of the positive half.','One is negative.','They are equal.']]],
 ['Adding fractions','Formative','Oct 21, 2026','5.NF.A.1','Add fractions with unlike denominators',[
 ['What is ½ + ⅓?','⅚','⅖','⅙'],['What is ¼ + ½?','¾','⅓','½'],['What is ⅓ + ⅙?','½','⅔','⅙'],['Explain how to add ½ and ¼.','Rewrite half as two quarters and add one quarter.','Use quarters.','Add both denominators.']]]
];
const names='Mia Eli Zoe Noah Ava Leo Sophia Omar Ella Kai Hana Alex Grace Liam Olivia Ruby Theo Aiden Maya Caleb Isla Lucas Sam Jack'.split(' ');
const schools=['Lincoln Middle School','Oak Valley School','Riverside School'];
const params=new URLSearchParams(location.search);
let f=Number(params.get('form'))||0;if(!forms[f])f=0;
let group=teacher?Math.max(0,['Grade 6A','Grade 6B','Grade 6C'].map(v=>f===2?v.replace('6','5'):v).indexOf(params.get('class'))):-1;
let tab=/Subgroups/.test(path)?'Access':/Schools|Grades/.test(path)?'Participation':path.includes('T16')?'Questions':'Summary',q=0,student=-1,sort='name',dir=1;
const sum=a=>a.reduce((a,b)=>a+b,0),pct=(n,d)=>d?Math.round(100*n/d)+'%':'N/A';
const btn=(label,action,cls='btn-ghost')=>`<button type="button" class="btn ${cls}" data-ev="${action}">${label}</button>`;
const table=(head,rows)=>`<div class="ev-scroll"><table><thead><tr>${head.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
const select=(label,key,options,value)=>`<label class="field text-body-small">${label}<select class="select" data-filter="${key}">${options.map(([id,v])=>`<option value="${id}" ${id===value?'selected':''}>${v}</option>`).join('')}</select></label>`;
const cls=(i,k=f)=>'Grade '+(k===2?5:6)+'ABC'[i];
const status=['Fully scored','Awaiting scoring','Submitted','In progress','Not started'];
function records(k,g){
 const rows=[];
 for(let school=0;school<(district?3:1);school++)for(let c=0;c<3;c++){
 if(g!==-1&&(district?school:c)!==g)continue;
 names.slice(0,[24,22,28][c]).concat(c===2?['Ben','Lily','Sofia','Adam']:[]).forEach((name,j)=>{
 const n=j+school*3+c*2+k, id=[k,school,c,j].join('-'),cut=17+c+k%2+(school===1?-2:school===2?1:0),pending=j===cut, saved=localStorage.getItem('evScore:'+id);
 const state=j<cut?0:pending?(saved===null?1:0):j===cut+1?2:j===cut+2?3:4;
 const picks=[n%3?1:2,n%5?1:3,n%7===0?0:n%4?1:2,n%4===0?3:n%3===0?2:1];
 const points=picks.map((v,i)=>i===3?(pending?saved===null?null:Number(saved):3-v):Number(v===1));
 rows.push({name:name+' '+['Carter','Chen','Singh','Wilson','Brown','Patel'][j%6],id,c,school,state,picks,points,score:state===0?sum(points):null,time:5+n%10});
 });
 }return rows;
}
const counts=r=>[r.length,r.filter(x=>x.state<4).length,r.filter(x=>x.state<3).length,r.filter(x=>!x.state).length,pct(r.filter(x=>x.state<3).length,r.length)];
const cell=(r,i)=>r.state>=3?'Not submitted':r.state===2||r.points[i]===null?'Pending':!r.picks[i]?'Unanswered':!r.points[i]?'Incorrect':i===3&&r.points[i]===1?'Partial':'Correct';
const states=['Correct','Incorrect','Partial','Unanswered','Pending','Not submitted'];
const badge=s=>`<span class="badge badge-${['success','destructive','warning','secondary','info','secondary'][states.indexOf(s)]}">${s}</span>`;
let host;
function draw(){
const [title,type,date,std,desc,items]=forms[f],grade=f===2?5:6;
const all=records(f,group),scored=all.filter(r=>!r.state),scores=scored.map(r=>r.score).sort((a,b)=>a-b),n=scores.length;
const median=(scores[Math.floor((n-1)/2)]+scores[Math.floor(n/2)])/2;
const groups=district?schools:[0,1,2].map(i=>cls(i));
const scope=groups[group]||(district?'All schools':'All classes');
const context=[title,scope,...(scope.startsWith('Grade')?[]:['Grade '+grade]),'Mathematics',date,type,'Version A','Rubric 1','4 questions','5 points'].join(' · ');
const list=teacher?['Summary','Students','Responses','Questions','Standards','History']:['Summary','Participation','Questions','Standards','History','Access'];
const [assigned,started,submitted,done,rate]=counts(all);
const total=i=>sum(scored.map(r=>r.points[i]));
const missed=scored.filter(r=>cell(r,0)==='Incorrect');
const question=i=>btn('Q'+(i+1),'q:'+i,'btn-outline btn-sm');
const stats=(rows)=>'<div class="ev-stats">'+rows.map(([a,b])=>'<div><span class="text-body-small text-muted-foreground">'+a+'</span><strong class="text-heading font-semibold">'+b+'</strong></div>').join('')+'</div>';
let body='';

const overview=path==='CAP-T13-Results.dc.html'&&tab==='Summary';
if(overview){
 const sorted=[...scored].sort((a,b)=>a.score-b.score);
 const columns=sorted.map(r=>{
   const label=r.name+', '+r.score+' out of 5 points';
   return `<button type="button" class="btn btn-ghost ev-column" data-ev="student:${all.indexOf(r)}" aria-label="${label}">
    <svg class="graphic" aria-hidden="true" viewBox="0 0 36 160" preserveAspectRatio="none">${[5,4,3,2,1].map(v=>`<rect x="1" y="${(5-v)*32}" width="34" height="28" rx="5" fill="${v<=r.score?'url(#ev-ink)':'var(--muted)'}"/>`).join('')}</svg>
    <span class="chart-tooltip">${r.name} <strong>${r.score}/5</strong></span></button>`;
 }).join('');
 const arc=Array.from({length:n},(_,i)=>`<rect x="3" y="46" width="21" height="8" rx="3" transform="rotate(${180*i/(n-1)} 100 50)" fill="${i<missed.length?'var(--chart-3)':'var(--muted)'}"/>`).join('');
 const pending=status.slice(1).map((label,i)=>`<span>${all.filter(r=>r.state===i+1).length} ${label.toLowerCase()}</span>`).join('');
 body=`<div class="ev-overview">
 <section class="card"><div class="card-content ev-pane">
 <div class="ev-actions"><h2>Class progress</h2>${btn('View learners','tab:Students','btn-outline btn-sm')}</div>
 <div class="ev-readout"><strong class="text-heading font-semibold">${done} of ${assigned}</strong><span>learners fully scored</span></div>
 <div class="ev-columns">
 <svg width="0" height="0" aria-hidden="true"><defs><linearGradient id="ev-ink" x2="0" y2="1"><stop stop-color="var(--accent-300)"/><stop offset="1" stop-color="var(--info)"/></linearGradient></defs></svg>
 <div class="ev-axis text-body-small text-muted-foreground">${[5,4,3,2,1].map(i=>'<span>'+i+'</span>').join('')}</div>${columns}</div>
 <p class="text-body-small text-muted-foreground">Each column shows one learner’s score out of 5. Select a column to see their work.</p>
 <div class="separator"></div><div class="ev-pending text-body-small">${pending}</div>
 </div></section>
 <section class="card"><div class="card-content ev-pane">
 <h2>Worth a closer look</h2>
 <div class="ev-gauge"><svg class="graphic" viewBox="0 -52 200 110" aria-hidden="true">${arc}</svg><strong class="text-heading font-semibold">${missed.length} of ${n}</strong></div>
 <p class="ev-finding">scored learners chose <strong>${items[0][2]}</strong> on Q1.</p>
 <div class="separator"></div>
 <div><p class="font-semibold">${items[0][0]}</p><p class="text-body-small text-muted-foreground">${['Ask how they found the midpoint.','Ask how they compared the two fractions.','Ask how they found a common denominator.'][f]}</p></div>
 ${btn('Review question 1','q:0','')}</div></section></div>
 <details class="card collapsible"><summary>Score details</summary><div class="card-content ev-pane">
 <p>Only the ${n} fully scored submissions are included.</p>
 <div class="ev-pending">Average score: ${pct(sum(scores),5*n)} <span>Median: ${median} / 5</span><span>Range: ${scores[0]} to ${scores.at(-1)}</span></div>
 <div class="ev-pending">${[0,1,2,3,4,5].map(v=>{const count=scores.filter(x=>x===v).length;return `<div><strong>${v} / 5</strong><p class="text-body-small">${count} learner${count===1?"":"s"}</p></div>`}).join("")}</div></div></details>
 <details class="card collapsible"><summary>Assessment details</summary><div class="card-content ev-pending">${['Mathematics',date,type,'Version A','Rubric 1','4 items','5 points'].map(x=>'<span>'+x+'</span>').join('')}</div></details>`;
}else if(tab==='Summary'){
body=stats([['Average score',pct(sum(scores),5*n)],['Median score',median+' / 5'],['Score range',scores[0]+' to '+scores.at(-1)],['Completion',rate]])+
`<div class="ev-split"><section class="card"><h2>Raw-score distribution</h2>${Array.from({length:6},(_,v)=>{const count=scores.filter(x=>x===v).length;return `<div class="ev-bar"><span>${v} / 5</span><div class="progress" style="--value:${pct(count,n)}"><div class="progress-indicator"></div></div><b>${count}</b></div>`}).join('')}</section>
<section class="card"><h2>Response pattern</h2><p><b>${missed.length} of ${n}</b> scored students chose ${items[0][2]} on Q1.</p><p><b>Possible interpretation</b><br>${['Students may be counting intervals differently.','Students may be reversing the order of fractions.','Students may have added the denominators.'][f]} Check their reasoning before drawing conclusions.</p><p><b>Try next</b><br>${f===2?'Model equal parts with fraction strips.':'Ask students to mark both values on a number line.'}</p>${btn('Show me where','q:0','btn-outline')}</section></div>`;
}
if(tab==='Participation'||tab==='History'){
const hist=tab==='History';
body=table([hist?'Administration':district?'School':'Class','Assigned','Started','Submitted','Scored','Completion'],(hist?forms:groups).map((v,i)=>[btn(hist?v[2]+' · '+v[0]+' · '+v[1]:v,(hist?'form:':'group:')+i),...counts(hist?records(i,group):records(f,i))]));
}
if(tab==='Access')body='<p>Subgroup and individual reports are restricted. Access permissions and small-group disclosure rules must be confirmed by Cognia.</p>';
if(tab==='Standards'){
body=table(['Evidence by Standard','Points Earned','Questions','Students','Review'],(f===2?[[std,desc,[0,1,2,3]]]:[[std,desc,[0,1]],['6.NS.C.7a','Interpret comparisons on a number line',[2,3]]]).map(([code,label,ids])=>[code+' · '+label,sum(ids.map(total))+' / '+n*sum(ids.map(i=>i===3?2:1)),ids.length,n,ids.map(question).join('')]));
}
if(teacher&&['Students','Responses'].includes(tab)){
 const matrix=tab==='Responses';
 const sorted=all.map((r,i)=>({...r,i,...Object.fromEntries(items.map((_,j)=>['q'+j,cell(r,j)]))})).sort((a,b)=>a[sort]===null?1:b[sort]===null?-1:dir*String(a[sort]).localeCompare(String(b[sort]),'en',{numeric:true}));
 const order=(label,k)=>btn(label+(sort===k?(dir===1?' ↑':' ↓'):''),'sort:'+k,'btn-ghost btn-sm');
 body=(matrix?'<div class="ev-actions">'+states.map(badge).join('')+'</div>':'')+table([order('Student','name'),order('Status','state'),...(matrix?items.map((_,i)=>order('Q'+(i+1),'q'+i)):[order('Points Earned','score'),'Percent of Points Earned','Time','Unanswered','Pending'])],sorted.map(r=>[btn(r.name,'student:'+r.i,'btn-ghost btn-sm'),status[r.state],...(matrix?items.map((_,i)=>btn(badge(cell(r,i)),'work:'+r.i+':'+i,'btn-ghost btn-sm')):[r.score===null?'N/A':r.score+' / 5',r.score===null?'N/A':pct(r.score,5),r.state<3?r.time+' min':'N/A',r.state<3?r.picks.filter(v=>!v).length:'N/A',r.state===1?'Q4':r.state===2?'Submitted':''])]));
}
if(tab==='Questions'){
 const item=items[q],max=q===3?2:1;
 const count=s=>scored.filter(r=>cell(r,q)===s).length;
 body='<div class="ev-actions">'+items.map((_,i)=>i===q?btn('Q'+(i+1),'q:'+i,''):question(i)).join('')+'</div><h2>'+item[0]+'</h2><p>'+max+' possible point'+(max===1?'':'s')+' · '+(q===3?'2 for a correct explanation, 1 for partial reasoning, 0 for no credit.':'Correct answer: '+item[1])+'</p>'+
 stats([['Full credit',count('Correct')+' ('+pct(count('Correct'),n)+')'],['No credit',count('Incorrect')],['Partial',count('Partial')],['Unanswered',count('Unanswered')]])+
 table([q===3?'Written response':'Option','Responses','Share of scored students'],item.slice(1).map((v,i)=>{const num=scored.filter(r=>r.picks[q]===i+1).length;return [v,num,pct(num,n)]}));
 if(teacher){
 const groupEditor=(extend)=>{const selected=scored.filter(r=>extend?cell(r,q)==='Correct':['Partial','Incorrect'].includes(cell(r,q)));
 return selected.length?`<details class="card"><summary>${extend?'Optional enrichment':'Targeted follow-up'} · ${selected.length} students</summary><p>${extend?'Ask students to justify the answer using another representation.':'Check the reasoning behind incorrect and partial responses.'}</p><div class="ev-actions">${all.map((r,i)=>`<label><input type="checkbox" value="${i}" ${selected.includes(r)?'checked':''}> ${r.name}</label>`).join('')}</div>${btn('Create follow-up','follow:'+Number(extend),'')}<p role="alert"></p></details>`:''};
 body+=groupEditor(false)+groupEditor(true)+table(['Student','Response','Result'],all.map((r,i)=>[btn(r.name,'work:'+i+':'+q),r.state>=3?'Not submitted':item[r.picks[q]]&&r.picks[q]?item[r.picks[q]]:'Unanswered',badge(cell(r,q))]));
 }
}
if(teacher&&tab==='Work'){
 const r=all[student];
 body='<div>'+btn('Back to students','tab:Students')+'</div><h2>'+r.name+' · '+status[r.state]+'</h2>'+items.map((it,i)=>`<section class="card" id="ev-work-${i}"><h3>Q${i+1}. ${it[0]}</h3><p>${r.state>=3?'Not submitted':r.picks[i]?it[r.picks[i]]:'Unanswered'}</p><div>${badge(cell(r,i))} ${r.state<2&&r.points[i]!==null?r.points[i]+' / '+(i===3?2:1)+' points':''}</div>${i===3&&r.state===1?'<p>2 points for a correct explanation, 1 for partial reasoning, 0 for no credit.</p><div class="ev-actions">'+[0,1,2].map(v=>btn('Award '+v,'score:'+v,'btn-outline')).join('')+'</div>':''}</section>`).join('');
}
host.innerHTML=`<div class="ev-actions"><h1 class="text-heading font-semibold">${teacher?'Results':district?'District results':'School results'}</h1><span class="badge badge-secondary">Sample data</span>${teacher?'<a class="btn btn-ghost" href="CAP-T11-Classes.dc.html">My classes</a>':''}${btn('Export CSV','csv','btn-outline')}</div>
<div class="ev-actions">${select('Assessment','form',forms.map((v,i)=>[i,v[0]]),f)}${select(district?'School':'Class','group',[...(!teacher?[[-1,district?'All schools':'All classes']]:[]),...groups.map((v,i)=>[i,v])],group)}</div>
${overview?'':`<p class="text-body-small text-muted-foreground">${context}</p>
<div class="ev-actions"><b>Observed Results · ${done} of ${assigned} fully scored</b><span>${assigned-started} not started · ${started-submitted} in progress · ${all.filter(r=>r.state===2).length} submitted · ${all.filter(r=>r.state===1).length} awaiting scoring</span></div>
<p class="text-body-small">Incomplete results. Only fully scored submissions contribute to scores.</p>
`}<nav class="ev-actions" aria-label="Report views">${list.map(v=>btn(v,'tab:'+v,tab===v?'':'btn-ghost')).join('')}</nav>${body}
<p class="text-body-small text-muted-foreground">Limited evidence from four questions. Consider other classroom work before grading or placement decisions.</p>`;
host.onchange=e=>{if(e.target.dataset.filter)action(e.target.dataset.filter,+e.target.value)};
function action(k,v){
 if(k==='form'){f=+v;}
 if(k==='group')group=+v;
 tab='Summary';student=-1;q=0;draw();
}
host.onclick=e=>{
 const el=e.target.closest('[data-ev]');if(!el)return;
 const [k,v,z]=el.dataset.ev.split(':');
 if(k==='form'||k==='group')return action(k,v);
 if(k==='tab')tab=v;
 if(k==='sort'){dir=sort===v?-dir:1;sort=v}
 if(k==='q'){q=+v;tab='Questions'}
 if(k==='student'||k==='work'){student=+v;tab='Work'}
 if(k==='score'){localStorage.setItem('evScore:'+all[student].id,v)}
 if(k==='follow'){
 const block=el.closest('details'),learners=[...block.querySelectorAll('input:checked')].map(t=>all[t.value].name);
 if(!learners.length){block.querySelector('[role=alert]').textContent='Select at least one student.';return}
 const text=(+v?'Extend reasoning: ':'Check understanding: ')+title+'. '+items[q][0];
 const record={text,learners,cls:scope,grade:String(grade),subject:'Mathematics',standard:q>=2&&f!==2?'6.NS.C.7a':std,purpose:'understand',dok:q===3?3:2,sourceTitle:title,sourceId:'sample-'+f,question:items[q][0],covers:[desc,items[q][0]],createdAt:new Date().toISOString()};
 localStorage.setItem('capFollowUpV1',JSON.stringify(record));
 location.href='CAP-T04-Setup.dc.html?'+new URLSearchParams({create:'scratch',followup:'1',grade,subject:'Mathematics',title:'Follow-up: '+title,returnTo:'CAP-T13-Results.dc.html?form='+f+'&class='+encodeURIComponent(scope)+'&question='+q});return;
 }
 if(k==='csv'){
 const data=[[context],['Assigned','Started','Submitted','Scored','Completion'],counts(all),['Points Earned','Students'],...[0,1,2,3,4,5].map(i=>[i,scores.filter(s=>s===i).length]),['Question','Points Earned','Possible points'],...items.map((it,i)=>[it[0],total(i),n*(i===3?2:1)])];
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv'}));a.download='Observed-results.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);return;
 }
 draw();if(z)host.querySelector('#ev-work-'+z)?.scrollIntoView();else host.querySelector('h1')?.scrollIntoView({block:'nearest'});
};
}
function mount(){
 const main=document.querySelector('main');if(!main||main.querySelector('.ev-report'))return;
 if(params.get('tab')==='learners'&&teacher)tab='Students';
 if(params.has('history'))tab='History';
 if(params.has('question')){q=Math.max(0,Math.min(3,Number(params.get('question'))||0));tab='Questions'}
 host=document.createElement('section');host.className='ev-report';
 const empty=main.querySelector('.results-first-use');
 main.replaceChildren(host);if(empty)main.prepend(empty);
 draw();
}
window.addEventListener('load',()=>setTimeout(mount,100));
})();
