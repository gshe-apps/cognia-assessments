/* Shared confirmation summary: the creation page and scheduled-assessment modal use identical components. */
window.capRenderAssessmentSummary=(grid,{model:m,delivery:d,studentName,icons,esc,svg,count,pointsOf,selectedTest=0,onSelect})=>{
 const tests=m.tests||[],sessions=d.sessions||[];let selectedConfirmTest=selectedTest;
 const layers=svg('<path d="m12 3 10 5-10 5L2 8Z"/><path d="m2 12 10 5 10-5M2 16l10 5 10-5"/>');
  const allRecipients=[...new Set(sessions.flatMap(s=>d.allocationVersion===1?s.recipients||[]:d.recipients||[]))];
  const metric=(icon,n,label)=>'<div class="card card-ghost confirm-metric-card"><div class="card-content confirm-metric"><span class="item-media item-media-icon confirm-metric-icon">'+icon+'</span><div><strong class="text-heading font-semibold">'+n+'</strong><span class="text-body-base">'+label+'</span></div></div></div>';
  const target=svg('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>');
  const graduation=svg('<path d="m2 10 10-5 10 5-10 5zM6 12v5c3 3 9 3 12 0v-5M22 10v6"/>');
  const listIcon=svg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>');
  const context=test=>'<div class="confirm-context text-body-base"><span>'+esc(/^Grade /i.test(test.grade||'')?test.grade:'Grade '+(test.grade||'Not set'))+'</span><span>'+esc(test.subject||'Subject not set')+'</span></div>';
  const testPager=tests.length>1?'<nav class="confirm-test-pager" aria-label="Included test navigation"><button type="button" class="btn btn-ghost btn-icon btn-sm" data-confirm-prev aria-label="Previous test" disabled>'+svg('<path d="m15 18-6-6 6-6"/>')+'</button><span class="text-body-small" data-confirm-position aria-live="polite">1 of '+tests.length+'</span><button type="button" class="btn btn-ghost btn-icon btn-sm" data-confirm-next aria-label="Next test">'+svg('<path d="m9 18 6-6-6-6"/>')+'</button></nav>':'';
  const testCards=tests.map((test,i)=>{
   const items=test.questions||[],ready=items.length>0;
   const fact=(icon,label,value)=>'<div class="confirm-detail-fact"><span class="item-media item-media-icon">'+icon+'</span>'+'<span class="font-semibold">'+label+'</span><span>'+esc(value)+'</span></div>';
   return '<article class="card confirm-test-detail" role="region" id="confirm-test-detail-'+i+'" aria-labelledby="confirm-test-title-'+i+'"'+(i!==selectedConfirmTest?' hidden':'')+'><div class="card-content"><div class="confirm-detail-heading"><h3 class="text-body-base font-semibold" id="confirm-test-title-'+i+'">'+esc(test.title||'Untitled test')+'</h3>'+(ready?'':'<span class="badge badge-info">Add items</span>')+'</div>'+context(test)+'<div class="separator confirm-test-divider" role="separator"></div>'+(test.description||test.details?.description?'<p class="confirm-detail-description text-body-base">'+esc(test.description||test.details.description)+'</p>':'')+'<div class="confirm-detail-facts text-body-base">'+fact(listIcon,'Items',count(items.length,'item'))+fact(layers,'Total points',count(pointsOf(test),'point'))+fact(target,'Standards',test.standard||'Not set')+fact(graduation,'Pathway',test.pathway||test.details?.pathway||'College and career readiness')+'</div></div></article>';
  }).join('');
  const sessionCards=sessions.map((session,i)=>{
   const ids=d.allocationVersion===1?session.recipients||[]:d.recipients||[];
   const date=session.opens?new Date(session.opens.slice(0,10)+'T12:00:00'):null;
   const valid=date&&!Number.isNaN(date.getTime());
   const datePart=options=>valid?new Intl.DateTimeFormat('en-GB',options).format(date):'—';
   const rosterIds=['5a:0','5a:1','5a:2','5a:3','5a:4','5a:5','5b:0','5b:1','5b:2','5b:3'];
   const avatars=ids.slice(0,3).map(id=>{
    const index=rosterIds.indexOf(String(id)),name=studentName(id);
    if(index<0)return '<span class="avatar" title="'+esc(name)+'">'+esc(String(name).split(' ').map(w=>w[0]).slice(0,2).join(''))+'</span>';
    return '<span class="avatar confirm-portrait" title="'+esc(name)+'"><img src="assets/avatars/learner-portraits-atlas.png" alt="'+esc(name)+'" width="1983" height="793" style="--portrait-column:'+(index%5)+';--portrait-row:'+Math.floor(index/5)+'"></span>';
   }).join('')+(ids.length>3?'<span class="avatar">+'+(ids.length-3)+'</span>':'');
   return '<article class="card confirm-session-card"><div class="card-content confirm-session"><div class="card confirm-date"><div class="card-content"><span class="text-body-small">'+(session.noLimit?'Any':datePart({weekday:'short'}).toUpperCase())+'</span><strong class="text-heading font-semibold">'+(session.noLimit?'time':datePart({day:'2-digit'}))+'</strong><span class="text-body-small">'+(session.noLimit?'':datePart({month:'short'}).toUpperCase())+'</span></div></div><div class="confirm-session-copy"><h3 class="text-body-base font-semibold">'+esc(session.name||'Session '+(i+1))+'</h3><div class="confirm-session-facts"><span class="confirm-time text-body-base">'+icons.clock+esc(session.noLimit?'Any time':(session.opens?.slice(11,16)||'Not set')+' – '+(session.due?.slice(11,16)||'Not set'))+'</span><span class="confirm-learner-count text-body-base">'+icons.users+count(ids.length,'learner')+'</span></div></div><div class="confirm-audience"><div class="confirm-avatars" aria-label="'+esc(ids.map(studentName).join(', '))+'">'+avatars+'</div></div></div></article>';
  }).join('');
  grid.className='confirm-folder';
  const backPages=tests.map((_,i)=>'<div class="card confirm-folder-paper" aria-hidden="true" style="--confirm-page-depth:'+(i+1)+'"></div>').join('');
  grid.innerHTML=backPages+'<div class="card card-themed confirm-folder-tab" aria-hidden="true"></div><section class="card confirm-sheet" aria-label="Assessment summary"><div class="card-content"><header class="confirm-overview"><div class="confirm-identity"><div><h2 class="text-body-base font-semibold" data-confirm-title>'+esc(m.title||'Your assessment')+'</h2></div></div><div class="confirm-metrics">'+metric(layers,tests.length,tests.length===1?'Test':'Tests')+'<div class="separator separator-vertical confirm-stat-divider" role="separator" aria-orientation="vertical"></div>'+metric(icons.calendar,sessions.length,sessions.length===1?'Session':'Sessions')+'<div class="separator separator-vertical confirm-stat-divider" role="separator" aria-orientation="vertical"></div>'+metric(icons.users,allRecipients.length,'Learners')+'</div></header><div class="separator confirm-overview-divider" role="separator"></div><div class="confirm-columns"><section class="confirm-test-section" aria-labelledby="confirm-tests-heading"><header class="confirm-panel-heading"><h2 id="confirm-tests-heading" class="text-body-base font-semibold">Included tests</h2>'+testPager+'</header>'+(testCards||'<p>No tests have been added.</p>')+'</section><section class="confirm-session-section" aria-labelledby="confirm-sessions-heading"><header class="confirm-panel-heading"><div><h2 id="confirm-sessions-heading" class="text-body-base font-semibold">Assigned sessions</h2></div></header><div class="confirm-list" tabindex="0" role="region" aria-label="Assigned sessions list">'+(sessionCards||'<p>No sessions have been added.</p>')+'</div></section></div><div data-af-error></div></div></section>';
  const selectTest=index=>{
   selectedConfirmTest=Math.max(0,Math.min(tests.length-1,index));onSelect?.(selectedConfirmTest);
   grid.querySelectorAll('.confirm-test-detail').forEach((panel,i)=>panel.hidden=i!==selectedConfirmTest);
   const position=grid.querySelector('[data-confirm-position]');if(position)position.textContent=(selectedConfirmTest+1)+' of '+tests.length;
   const previous=grid.querySelector('[data-confirm-prev]'),next=grid.querySelector('[data-confirm-next]');
   if(previous)previous.disabled=selectedConfirmTest===0;if(next)next.disabled=selectedConfirmTest===tests.length-1;
  };
  grid.querySelector('[data-confirm-prev]')?.addEventListener('click',()=>selectTest(selectedConfirmTest-1));
  grid.querySelector('[data-confirm-next]')?.addEventListener('click',()=>selectTest(selectedConfirmTest+1));

 return grid;
};
/* Final assignment screens, confined to the local prototype draft. */
document.addEventListener('DOMContentLoaded',()=>{
 const file=location.pathname.split('/').pop(),confirm=file==='CAP-T09-ConfirmAssignment.dc.html',success=file==='CAP-T10-Scheduled.dc.html';if(!confirm&&!success)return;
 const read=(key,f={})=>{try{return JSON.parse(localStorage.getItem(key))||f}catch{return f}},esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const calendar=window.capOverviewCalendar, event=confirm&&calendar?.event?.status==='pending'?calendar.event:null;
 const draft=read('cogniaAssessmentTestsV1',{tests:[]}),m=event?calendar.assessment(event):success?read('cogniaScheduledAssessmentTests',draft):draft;
 let d=read('cogniaDeliverySessions',{recipients:[],sessions:[]});
 if(event){
  const day=calendar.date(event), date=[day.getFullYear(),day.getMonth()+1,day.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
  const time=minutes=>String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
  const recipients=Array.from({length:event.learnerCount},(_,i)=>String(i+1));
  d={recipients,sessions:[{name:'Session 1',opens:date+'T'+time(event.start),due:date+'T'+time(event.end)}]};
 }
 const tests=m.tests||[],t=tests.find(t=>t.id===m.active)||tests[0]||{},qs=tests.flatMap(t=>t.questions||[]),marks=qs.reduce((n,q)=>n+Number(q.marks||1),0),sessions=d.sessions||[],students=d.recipients?.length||0,settings=m.settings||{};
 const record=read('capFollowUpV1',null),followMeta=tests.find(test=>test.followUp)?.followUp,followUp=followMeta?{...(record?.sourceId===followMeta.sourceId?record:{}),...followMeta}:d.followUpAt&&d.followUpAt===record?.createdAt?record:null;
 let preset=null;try{preset=JSON.parse(sessionStorage.getItem('capAssignRosterV1')||'null')}catch{}
 if(!d.presetAt||preset?.at!==d.presetAt||preset.model!==m.active)preset=null;
 const classLabel=delivery=>(delivery.classIds?.length?delivery.classIds:[delivery.classId]).map(id=>id==='fu'?followUp?.cls||'Follow-up learners':id==='pre'?preset?.cls||'Selected learners':id==='5b'?'Grade 5B':'Grade 5A').join(', ');
 const className=event?.classLabel||classLabel(d);
 const svg=(path)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>',icons={file:svg('<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" />'),users:svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><path d="M16 3.128a4 4 0 0 1 0 7.744" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><circle cx="9" cy="7" r="4" />'),calendar:svg('<path d="M8 2v3" /><path d="M16 2v3" /><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" />'),clock:svg('<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />'),check:svg('<path d="M20 6 9 17l-5-5" />'),circle:svg('<circle cx="12" cy="12" r="10" /><path d="m16 9-5.5 5.5L8 12" />'),pen:svg('<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /><path d="m15 5 4 4" />'),bookmark:svg('<path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" />'),mail:svg('<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /><rect x="2" y="4" width="20" height="16" rx="2" />'),chart:svg('<path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" />')};
 const dates=value=>{if(!value)return 'Not set';const date=new Date(value.slice(0,10)+'T12:00:00');return Number.isNaN(date.getTime())?'Not set':new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'}).format(date)};
 const questionRows=()=>qs.map((q,i)=>`<div class="af-question-row"><span>${i+1}</span><p>${esc(q.stem)}</p><span class="af-question-type badge badge-secondary">${esc(q.displayType||({'Text entry':'Short answer','Extended text':'Extended response'}[q.type]||q.type))}</span><span class="badge badge-secondary">${q.marks||1} ${(q.marks||1)===1?'point':'points'}</span></div>`).join('')||'<p class="af-muted">No questions have been added.</p>';
 const studentName=id=>{const names={'5a':['Aiden Brooks','Amara Singh','Ben Clarke','Chloe Martin','Daniel Kim','Emma Lewis'],'5b':['Finn Adams','Grace Chen','Hannah Davis','Isaac Evans'],fu:followUp?.learners||[],pre:preset?.learners||[]};const [c,i]=String(id).split(':');const learner=names[c]?.[i];return typeof learner==='string'?learner:learner?.name||id};
 const audience=()=>`<div class="af-audience-grid"><div>${icons.users}<span><small>Class</small><b>${className}</b></span></div><div>${icons.users}<span><small>Students</small><b>${students} students</b></span></div>${sessions.map((s,i)=>`<div>${icons.calendar}<span><small>${sessions.length===1?'Session':'Session '+(i+1)}</small><b>${s.noLimit?'Any time':dates(s.opens)}</b></span></div><div>${icons.clock}<span><small>${sessions.length===1?'Time':'Time '+(i+1)}</small><b>${s.noLimit?'No time limit':esc(s.opens?.slice(11,16))+'–'+esc(s.due?.slice(11,16))}</b></span></div>${d.allocationVersion===1?`<div><span><small>Assigned to ${esc(s.name)}</small><b>${(s.recipients||[]).length} students</b><span>${(s.recipients||[]).map(id=>esc(studentName(id))).join(', ')}</span></span></div>`:''}`).join('')}</div>`;
 const studentCount=count=>count+' student'+(count===1?'':'s');
 const page=document.querySelector('main>.page');if(!page)return;page.classList.add('af-page');document.body.classList.add('af-body');
 if(confirm){page.classList.add('af-confirm');const hero=page.querySelector('.tf-hero');if(hero){hero.querySelector('h1').textContent='Confirm assessment';hero.querySelector('p')?.remove();const progress=page.querySelector('.tf-steps');if(progress){window.capRenderAssessmentProgress(progress,4,[
  'href="CAP-T04-Setup.dc.html"','href="CAP-T05-Questions.dc.html"',
  'href="CAP-T06-Review.dc.html?stage=details"','href="CAP-T08-AudienceDelivery.dc.html"'
 ]);hero.append(progress)}page.querySelector('.tf-top')?.remove();}
 /* 13 Nov: an assessment opened from the Tests table is already assigned, so this is a read-only view:
    no floating bar, and a back chevron beside the title returns to Tests. */
 if(confirm&&new URLSearchParams(location.search).get('view')==='assigned'){document.body.classList.add('af-assigned-view');const title=page.querySelector('.tf-hero h1');if(title&&!page.querySelector('.af-title-row')){const row=document.createElement('div');row.className='af-title-row';row.innerHTML='<a class="btn btn-ghost btn-icon" href="CAP-T03-Assessments.dc.html" aria-label="Back to tests"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></a>';title.before(row);row.append(title)}}
 const grid=page.querySelector('.reviewgrid'),error=page.querySelector('#confirmError');
 const count=(n,word)=>n+' '+word+(n===1?'':'s');
 const pointsOf=test=>(test.questions||[]).reduce((n,q)=>n+Number(q.marks||1),0);
 const isDraft=!event&&new URLSearchParams(location.search).get('view')!=='assigned';
 const renderReview=()=>{
  page.classList.add('rc-page');grid.className='rc-summary card';
  const edit=(label,href)=>`<a class="btn btn-ghost btn-icon rc-icon-action" href="${href}" aria-label="${label}" title="${label}">${icons.pen}</a>`;
  const idsFor=s=>d.allocationVersion===1?s.recipients||[]:d.recipients||[];
  const recipients=[...new Set(sessions.flatMap(idsFor))];
  const classOf=id=>({fu:followUp?.cls||'Follow-up learners',pre:preset?.cls||'Selected learners','5a':'Grade 5A','5b':'Grade 5B'}[String(id).split(':')[0]]||'Learners');
  const grade=String(t.grade||'').replace(/^Grade\s+/i,'');
  const warn=svg('<path d="M10.3 3.9 2.1 18a2 2 0 0 0 1.7 3h16.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 4h.01"/>');
  const eye=svg('<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>');
  const hourglass=svg('<path d="M6 2h12M6 22h12M6 2v4c0 3 3 4 6 6-3 2-6 3-6 6v4M18 2v4c0 3-3 4-6 6 3 2 6 3 6 6v4"/>');
  const layers=svg('<path d="m12 3 10 5-10 5L2 8Z"/><path d="m2 12 10 5 10-5M2 16l10 5 10-5"/>');
  const arrowLeft=svg('<path d="m12 19-7-7 7-7M19 12H5"/>');
  const engine=window.capItemIntent;
  const coverage=test=>{
   const items=test.questions||[],meta=test.followUp||followUp;
   if(meta && /number line|6\.NS\.C\.6/i.test([test.title,meta.text,meta.standard].join(' '))){
    const areas=Array.isArray(meta.covers)?meta.covers:['Locate fractions on a number line','Use equivalent fractions to identify positions','Compare fraction positions'];
    return areas.map(area=>{const pattern=/equivalent/i.test(area)?/equivalent|denominator|same point|rewrite/i:/compare|explain/i.test(area)?/compare|same point|further|order|which fraction|greater|less|larger|explain/i:/number line|mark|point|land|along|position|place/i;const n=items.filter(q=>pattern.test(q.stem||'')).length;return {area,status:n>=2?'covered':n?'limited':'none'};});
   }
   if(engine&&test.intent?.goal)return engine.evaluateTest({...test.intent,grade:test.grade,subject:test.subject},test).rows||[];
   return [];
  };
  const testCards=tests.map(test=>{
   const items=test.questions||[],rows=coverage(test),alignment=rows.length?Math.round(rows.reduce((sum,r)=>sum+(r.status==='covered'?1:r.status==='limited'?.5:0),0)/rows.length*100):null;
   const duration=parseFloat(test.details?.duration||test.duration)||Math.max(1,Math.round(items.length*.75));
   const levels=[...new Set(items.map(q=>Number(q.dok)||engine?.qDok(q)||1))].sort();
   return `<article class="rc-panel"><h3 class="text-body-base font-semibold">${esc(test.title||'Untitled test')}</h3><p class="rc-meta">${count(items.length,'item')}, ~${duration} min</p><div class="rc-alignment ${alignment===100?'rc-complete':''}"><strong>${alignment===null?'Not evaluated':alignment+'%'}</strong><span>Focus alignment</span></div><div class="progress rc-progress" role="progressbar" aria-label="Focus alignment" aria-valuemin="0" aria-valuemax="100" ${alignment===null?'aria-valuetext="Not evaluated"':`aria-valuenow="${alignment}"`}><div class="progress-indicator" style="width:${alignment||0}%"></div></div><h4 class="text-body-base font-semibold">Intent coverage</h4><ul class="rc-coverage">${rows.length?rows.map(r=>`<li class="rc-${r.status}">${r.status==='covered'?icons.circle:warn}<span>${esc(r.area)}</span>${r.status==='covered'?'':`<small>${r.status==='limited'?'Limited':'Not covered'}</small>`}</li>`).join(''):'<li class="rc-meta">No assessment intent was recorded.</li>'}</ul><div class="rc-dok"><strong>${levels.length?'DOK '+levels.join(', '):'DOK not set'}</strong>${levels.length===1&&levels[0]===1?`<span class="rc-warning">${warn} DOK 1 only, reasoning not assessed</span>`:levels.length?'<span class="rc-meta">'+(levels.includes(3)?'Includes reasoning':'Depth of knowledge')+'</span>':''}</div></article>`;
  }).join('');
  const timeLabel=v=>{const date=new Date(v);return v&&!Number.isNaN(date.getTime())?date.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):'Not set'};
  const portrait=(id,index)=>{const i=String(id).startsWith('5b:')?6+Number(String(id).split(':')[1]):Number(String(id).split(':')[1]);const n=Number.isFinite(i)?i%10:index%10;return `<span class="avatar confirm-portrait" title="${esc(studentName(id))}"><img src="assets/avatars/learner-portraits-atlas.png" alt="${esc(studentName(id))}" style="--portrait-column:${n%5};--portrait-row:${Math.floor(n/5)}"></span>`};
  const sessionCards=sessions.map((s,i)=>{
   const ids=idsFor(s),date=new Date(s.opens||''),valid=!Number.isNaN(date.getTime()),part=options=>valid?date.toLocaleDateString('en-US',options):'Not set',minutes=Math.round((new Date(s.due)-date)/60000),classes=[...new Set(ids.map(classOf))];
   const sessionTime=s.noLimit?'Any time':`${timeLabel(s.opens)} – ${timeLabel(s.due)}`;
   return `<article class="rc-panel rc-session"><h3 class="text-body-base font-semibold">${esc(s.name||'Session '+(i+1))}</h3><div class="rc-session-top"><div class="rc-date"><span>${s.noLimit?'ANY':part({month:'short'}).toUpperCase()}</span><strong>${s.noLimit?'time':part({day:'numeric'})}</strong><small>${s.noLimit?'':part({weekday:'short'})}</small></div><div class="rc-session-facts"><div>${icons.clock}<span>${esc(sessionTime)}</span></div><div>${hourglass}<span>${s.noLimit?'No time limit':minutes>0?minutes+'-minute session':'Duration not set'}</span></div><div>${layers}<span>${count(Number(s.attempts||d.attempts||1),'attempt')}</span></div></div></div><div class="rc-learner-section"><h4 class="text-body-base font-semibold">Assigned learners</h4><p class="rc-class">${icons.users}${esc(classes.join(', '))}${classes.length?', ':''}${count(ids.length,'learner')}</p><div class="rc-learner-row"><div class="rc-avatars">${ids.slice(0,5).map(portrait).join('')}${ids.length>5?`<span class="avatar rc-avatar-extra">+${ids.length-5}</span>`:''}</div><button type="button" class="btn btn-ghost btn-icon rc-icon-action" data-rc-learners="${i}" aria-label="View learners" title="View learners">${eye}</button></div></div><div class="rc-instructions"><h4 class="text-body-base font-semibold">Instructions</h4><p class="rc-meta">${esc(s.instructions||d.instructions||'No additional instructions')}</p></div></article>`;
  }).join('');
  const recommended=followUp?.learners?.length||0,selectedRecommended=recipients.filter(id=>String(id).startsWith('fu:')).length;
  const complete=recommended?selectedRecommended>=recommended:recipients.length>0;
  grid.innerHTML=`<header class="rc-header"><div>${followUp?'<span class="badge badge-info rc-follow-badge">Follow-up Assessment</span>':''}<h2 class="text-heading font-semibold">${esc(m.title||t.title||'Your assessment')}</h2><p class="rc-meta">${[grade?'Grade '+grade:'',t.subject].filter(Boolean).map(esc).join(', ')}</p></div><div class="rc-header-actions"></div></header><div class="rc-columns"><section><div class="rc-section-heading"><h2 class="text-body-base font-semibold">Included Tests</h2>${edit('Edit Tests','CAP-T06-Review.dc.html?stage=details')}</div><div class="rc-panels">${testCards||'<p>No tests have been added.</p>'}</div></section><section><div class="rc-section-heading"><h2 class="text-body-base font-semibold">Sessions &amp; learners</h2>${edit('Edit sessions','CAP-T08-AudienceDelivery.dc.html')}</div><div class="rc-panels">${sessionCards||'<p>No sessions have been added.</p>'}</div></section></div>${complete?'' : `<div class="rc-alert rc-alert-warning">${warn}<span>${recommended?selectedRecommended+' of '+recommended+' recommended learners are assigned.':'No learners have been assigned.'}</span></div>`}<div data-af-error></div>`;
  grid.querySelectorAll('[data-rc-learners]').forEach(button=>button.onclick=()=>{const s=sessions[Number(button.dataset.rcLearners)],ids=idsFor(s);const dialog=document.createElement('dialog');dialog.className='dialog rc-learner-dialog';dialog.innerHTML=`<div class="dialog-header"><h2 class="dialog-title">Assigned learners</h2><button class="btn btn-ghost btn-icon dialog-close" type="button" aria-label="Close">${svg('<path d="m18 6-12 12M6 6l12 12"/>')}</button><p class="dialog-description">${esc(s.name||'Session')}, ${count(ids.length,'learner')}</p></div><div class="dialog-body">${ids.map((id,i)=>`<div class="rc-dialog-learner">${portrait(id,i)}<div><strong>${esc(studentName(id))}</strong><p class="rc-meta">${esc(classOf(id))}</p></div></div>`).join('')||'<p>No learners assigned.</p>'}</div>`;document.body.append(dialog);dialog.querySelector('.dialog-close').onclick=()=>dialog.close();dialog.addEventListener('close',()=>dialog.remove());dialog.showModal()});
  const bar=page.querySelector('.actionbar');if(bar&&!bar.querySelector('.rc-footer-count')){const back=bar.querySelector('a:not(.solid)');back?.insertAdjacentHTML('afterend',`<span class="rc-footer-count">${count(tests.length,'test')}, ${count(sessions.length,'session')}, ${count(recipients.length,'learner')}</span>`);}
 };
 let selectedConfirmTest=0;
 const render=()=>{
  page.classList.add('confirm-summary');
  document.title=isDraft?'Review & confirm':'Confirm assessment';
  const layers=svg('<path d="m12 3 10 5-10 5L2 8Z"/><path d="m2 12 10 5 10-5M2 16l10 5 10-5"/>');
  const trophy=svg('<path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0zM7 5H4v3a4 4 0 0 0 4 4M17 5h3v3a4 4 0 0 1-4 4"/>');
  const hero=page.querySelector('.tf-hero');
  if(hero){
   const title=hero.querySelector('h1'),row=hero.querySelector('.af-title-row');
   hero.querySelectorAll('.confirm-back,.af-title-row a').forEach(button=>button.remove());
   if(row&&title){row.before(title);row.remove();}
   hero.className='confirm-heading';title?.classList.add('text-heading','font-semibold');hero.querySelector('p')?.remove();if(isDraft&&title){title.textContent='Review & confirm';hero.querySelector('.confirm-work-in-progress')?.remove();}else if(title&&!hero.querySelector('.confirm-work-in-progress'))title.insertAdjacentHTML('afterend','<span class="badge badge-destructive confirm-work-in-progress">In progress</span>');
  }
  if(isDraft)renderReview();else window.capRenderAssessmentSummary(grid,{model:m,delivery:d,studentName,icons,esc,svg,count,pointsOf,selectedTest:selectedConfirmTest,onSelect:index=>selectedConfirmTest=index});
  if(error)grid.querySelector('[data-af-error]').append(error);
 };

 render();
 if(event){
  const backLink=page.querySelector('.af-title-row a');
  if(backLink){backLink.href='CAP-T01-Overview.dc.html';backLink.setAttribute('aria-label','Back to Overview');}
  return;
 }
 const bar=page.querySelector('.actionbar'),back=bar.querySelector('a:not(.solid)'),cta=bar.querySelector('a.solid');back.href='CAP-T08-AudienceDelivery.dc.html';if(isDraft){back.hidden=false;back.className='btn btn-ghost btn-icon rc-icon-action rc-title-back';back.removeAttribute('data-tf-back');back.setAttribute('aria-label','Back to sessions and learners');back.title='Back';back.innerHTML=svg('<path d="m12 19-7-7 7-7M19 12H5"/>');const title=page.querySelector('.confirm-heading h1');if(title){title.parentElement.classList.add('rc-title-row');title.before(back);}cta.textContent='Assign assessment';cta.classList.add('rc-assign-cta');page.querySelector('.rc-header-actions')?.append(cta);}else{back.textContent='Back';cta.innerHTML='Assign assessment '+svg('<path d="M5 12h14m-6-7 7 7-7 7"/>');}page.querySelectorAll(':scope>.assessment-test-list,:scope>.tf-test-disclosure').forEach(e=>e.hidden=true);
 }

 function renderSuccess(container, modal){
 const delivery=read('cogniaDeliverySessions',d),sessions=delivery.sessions||[],students=delivery.recipients?.length||0,className=classLabel(delivery);
 Object.assign(icons,{layers:svg('<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" /><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" /><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />'),plus:svg('<path d="M5 12h14" /><path d="M12 5v14" />'),home:svg('<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />'),arrow:svg('<path d="M5 12h14" /><path d="m12 5 7 7-7 7" />')});
 const title=m.title||t.title||'Your assessment',subjects=[...new Set(tests.map(test=>test.subject).filter(Boolean))],grades=[...new Set(tests.map(test=>test.grade).filter(Boolean))];
 const savedDuration=tests.reduce((sum,test)=>{const minutes=Number(String(test.details?.duration||'').split(' ')[0]);return sum+(Number.isFinite(minutes)?minutes:0)},0),estimatedMinutes=savedDuration||qs.length*2;
 const firstSession=[...sessions].filter(s=>!s.noLimit&&s.opens).sort((a,b)=>a.opens.localeCompare(b.opens))[0],today=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Johannesburg',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),availability=sessions.length&&sessions.every(s=>s.noLimit)?'Available anytime':firstSession?(firstSession.opens.slice(0,10)===today?'Available today':'Available '+dates(firstSession.opens)):'Session not set';
 const metric=(ic,label,value)=>'<div class="as-metric"><span class="as-metric-icon">'+icons[ic]+'</span><span><small>'+label+'</small><strong>'+esc(value)+'</strong></span></div>';
 const heading=modal?'<span class="as-ready-check">'+icons.check+'</span><h2 id="as-ready-title">Your assessment is ready</h2>':'<h1>Your assessment is ready</h1>';
 container.innerHTML='<header class="as-hero">'+heading+'<p id="as-ready-description">'+esc(title)+' has been assigned to '+esc(className)+'.</p></header><section class="as-overview" aria-labelledby="as-assessment-title"><svg class="as-card-wave" viewBox="0 0 900 240" preserveAspectRatio="none" aria-hidden="true"><path d="M400 0C600 210 720 180 900 20V0Z"/><path d="M580 0C760 150 800 240 900 190V0Z"/></svg><div class="as-overview-content"><div class="as-overview-heading"><span>Assessment overview</span><button type="button" class="btn btn-ghost btn-sm" data-view-assessment>View assessment</button></div><h2 id="as-assessment-title">'+esc(title)+'</h2><div class="as-metrics">'+metric('layers','Subject',subjects.length>1?'Mixed subjects':subjects[0]||'Not set')+metric('users','Grade level',grades.length>1?'Multiple grades':'Grade '+(grades[0]||'5'))+metric('file','Items',qs.length)+metric('clock','Estimated time',estimatedMinutes?estimatedMinutes+' min':'Not set')+'</div><div class="as-delivery"><div>'+icons.users+'<strong>'+students+' '+(students===1?'student':'students')+'</strong></div><div>'+icons.calendar+'<strong>'+esc(availability)+'</strong></div></div></div></section><nav class="as-next-actions" aria-label="Next steps"><a href="CAP-T13-Results.dc.html">'+icons.chart+'<span>View results</span>'+icons.arrow+'</a><a href="CAP-T04-Setup.dc.html">'+icons.plus+'<span>Create another</span>'+icons.arrow+'</a><a href="CAP-T01-Overview.dc.html">'+icons.home+'<span>Go to home</span>'+icons.arrow+'</a></nav>';

 if(modal){container.querySelector('.as-card-wave').remove();container.querySelector('[data-view-assessment]').remove();container.querySelector('.as-overview-heading span').textContent='Assessment';return;}
 container.querySelector('[data-view-assessment]').onclick=()=>{const dialog=document.createElement('dialog');dialog.className='af-assigned-dialog dialog';dialog.innerHTML=`<div class="dialog-header"><h2 class="dialog-title">${esc(m.title||'Assigned assessment')}</h2><button type="button" class="btn btn-ghost btn-icon dialog-close" aria-label="Close assessment details"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button><p class="dialog-description">Assigned to ${students} students in ${className}, across ${sessions.length} sessions</p></div><div class="dialog-body"><h3>Included questions</h3>${questionRows()}<h3>Audience and sessions</h3>${audience()}</div><div class="dialog-footer"><a class="af-primary btn btn-lg" href="CAP-T13-Results.dc.html">View progress and results <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a></div>`;document.body.append(dialog);dialog.querySelector('.dialog-close').onclick=()=>dialog.remove();dialog.oncancel=()=>dialog.remove();dialog.showModal()};
 }

 if(success){
  page.classList.add('af-success');
  renderSuccess(page,false);
  return;
 }

 function openSuccess(){
  // 18 Dec: the Overview Review and assign journey shows its own Done state (overview-journey.js).
  if(!document.documentElement.hasAttribute('data-cap-embed') && window.capOverviewJourneyDone?.())return;
  // Inside an Overview dialog: Overview closes the dialog and moves its own progress on.
  if(document.documentElement.hasAttribute('data-cap-embed')){const delivery=read('cogniaDeliverySessions',d),first=[...(delivery.sessions||[])].filter(s=>s.opens).sort((a,b)=>a.opens.localeCompare(b.opens))[0];parent.postMessage({type:'cap-assigned',delivery,title:m.title||t.title||'Your assessment',cls:classLabel(delivery),opens:first?.opens||'',due:first?.due||''},location.origin);return;}
  if(document.querySelector('.as-created-dialog'))return;
  const dialog=document.createElement('dialog');
  dialog.className='as-created-dialog dialog dialog-success dialog-sm';
  dialog.setAttribute('aria-labelledby','as-created-title');
  dialog.setAttribute('aria-describedby','as-created-description');
  const delivery=read('cogniaDeliverySessions',d);
  dialog.innerHTML='<span class="dialog-success-icon as-created-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M20 6 9 17l-5-5"/></svg></span>'
   +'<h2 class="dialog-title" id="as-created-title">Assessment assigned</h2>'
   +'<p class="dialog-description" id="as-created-description">'+esc(m.title||t.title||'Your assessment')+' has been assigned to '+esc(classLabel(delivery))+'.</p>'
   +'<div class="dialog-footer"><a class="btn btn-outline btn-lg" data-create-another href="CAP-T03-Assessments.dc.html?create=new">'+svg('<path d="M12 5v14M5 12h14"/>')+'Create another</a><a class="btn btn-lg" href="CAP-T01-Overview.dc.html">Done</a></div>';
  dialog.addEventListener('click',event=>{if(event.target===dialog)location.assign('CAP-T01-Overview.dc.html');});
  dialog.addEventListener('cancel',event=>{event.preventDefault();location.assign('CAP-T01-Overview.dc.html');});
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  page.closest('.cap-root').append(dialog);
  dialog.showModal();
 }

 // Run after the recipient validator and the assignment persistence listeners.
 window.addEventListener('click',event=>{
  const confirmLink=event.target.closest('.af-confirm a[href="CAP-T10-Scheduled.dc.html"]');
  if(!confirmLink||event.defaultPrevented)return;
  event.preventDefault();
  const reviewBox=document.getElementById('af-reviewed');
  if(reviewBox&&!reviewBox.checked){reviewBox.setCustomValidity('Confirm you have reviewed the items, answer keys and any AI-generated content.');reviewBox.reportValidity();return;}
  history.replaceState({...history.state,capConfirmedAssessment:t.id},'');
  openSuccess();
 });
 if(t.id&&history.state?.capConfirmedAssessment===t.id)openSuccess();
});
