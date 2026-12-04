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
 const classLabel=delivery=>(delivery.classIds?.length?delivery.classIds:[delivery.classId]).map(id=>id==='5b'?'Grade 5B':'Grade 5A').join(', ');
 const className=event?.classLabel||classLabel(d);
 const svg=(path)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>',icons={file:svg('<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" />'),users:svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><path d="M16 3.128a4 4 0 0 1 0 7.744" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><circle cx="9" cy="7" r="4" />'),calendar:svg('<path d="M8 2v3" /><path d="M16 2v3" /><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" />'),clock:svg('<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />'),check:svg('<path d="M20 6 9 17l-5-5" />'),circle:svg('<circle cx="12" cy="12" r="10" /><path d="m16 9-5.5 5.5L8 12" />'),pen:svg('<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" /><path d="m15 5 4 4" />'),bookmark:svg('<path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" />'),mail:svg('<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /><rect x="2" y="4" width="20" height="16" rx="2" />'),chart:svg('<path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" />')};
 const dates=value=>{if(!value)return 'Not set';const date=new Date(value.slice(0,10)+'T12:00:00');return Number.isNaN(date.getTime())?'Not set':new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'}).format(date)};
 const questionRows=()=>qs.map((q,i)=>`<div class="af-question-row"><span>${i+1}</span><p>${esc(q.stem)}</p><span class="af-question-type badge badge-secondary">${esc(q.displayType||({'Text entry':'Short answer','Extended text':'Extended response'}[q.type]||q.type))}</span><span class="badge badge-secondary">${q.marks||1} ${(q.marks||1)===1?'point':'points'}</span></div>`).join('')||'<p class="af-muted">No questions have been added.</p>';
 const studentName=id=>{const names={'5a':['Aiden Brooks','Amara Singh','Ben Clarke','Chloe Martin','Daniel Kim','Emma Lewis'],'5b':['Finn Adams','Grace Chen','Hannah Davis','Isaac Evans']};const [c,i]=String(id).split(':');return names[c]?.[i]||id};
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
 let selectedConfirmTest=0;
 const render=()=>{
  page.classList.add('confirm-summary');
  document.title='Confirm assessment';
  const layers=svg('<path d="m12 3 10 5-10 5L2 8Z"/><path d="m2 12 10 5 10-5M2 16l10 5 10-5"/>');
  const trophy=svg('<path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0zM7 5H4v3a4 4 0 0 0 4 4M17 5h3v3a4 4 0 0 1-4 4"/>');
  const backIcon=svg('<path d="m12 19-7-7 7-7M5 12h14"/>');
  const hero=page.querySelector('.tf-hero');
  if(hero&&!hero.querySelector('.confirm-back,.af-title-row')){
   hero.insertAdjacentHTML('afterbegin','<a class="btn btn-ghost btn-icon confirm-back" href="CAP-T08-AudienceDelivery.dc.html" aria-label="Back to learners and sessions">'+backIcon+'</a>');
   const title=hero.querySelector('h1');
  }
  if(hero){hero.className='confirm-heading';hero.querySelector('h1')?.classList.add('text-heading','font-semibold');hero.querySelector('p')?.remove();}
  const allRecipients=[...new Set(sessions.flatMap(s=>d.allocationVersion===1?s.recipients||[]:d.recipients||[]))];
  const metric=(icon,n,label)=>'<div class="card card-ghost confirm-metric-card"><div class="card-content confirm-metric"><span class="item-media item-media-icon confirm-metric-icon">'+icon+'</span><div><strong class="text-heading font-semibold">'+n+'</strong><span class="text-body-base">'+label+'</span></div></div></div>';
  const target=svg('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>');
  const graduation=svg('<path d="m2 10 10-5 10 5-10 5zM6 12v5c3 3 9 3 12 0v-5M22 10v6"/>');
  const listIcon=svg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>');
  const context=test=>'<div class="confirm-context text-body-small"><span>'+esc(/^Grade /i.test(test.grade||'')?test.grade:'Grade '+(test.grade||'Not set'))+'</span><span>'+esc(test.subject||'Subject not set')+'</span></div>';
  const testPager=tests.length>1?'<nav class="confirm-test-pager" aria-label="Included test navigation"><button type="button" class="btn btn-ghost btn-icon btn-sm" data-confirm-prev aria-label="Previous test" disabled>'+svg('<path d="m15 18-6-6 6-6"/>')+'</button><span class="text-body-small" data-confirm-position aria-live="polite">1 of '+tests.length+'</span><button type="button" class="btn btn-ghost btn-icon btn-sm" data-confirm-next aria-label="Next test">'+svg('<path d="m9 18 6-6-6-6"/>')+'</button></nav>':'';
  const testCards=tests.map((test,i)=>{
   const items=test.questions||[],ready=items.length>0;
   const fact=(icon,label,value)=>'<div class="confirm-detail-fact"><span class="item-media item-media-icon">'+icon+'</span>'+'<span class="font-semibold">'+label+'</span><span>'+esc(value)+'</span></div>';
   return '<article class="card confirm-test-detail" role="region" id="confirm-test-detail-'+i+'" aria-labelledby="confirm-test-title-'+i+'"'+(i!==selectedConfirmTest?' hidden':'')+'><div class="card-content"><div class="confirm-detail-heading"><h3 class="text-body-base font-semibold" id="confirm-test-title-'+i+'">'+esc(test.title||'Untitled test')+'</h3>'+(ready?'':'<span class="badge badge-info">Add items</span>')+'<button type="button" class="btn btn-ghost btn-icon confirm-test-eye" data-confirm-preview="'+i+'" aria-label="Preview '+esc(test.title||'test')+'" aria-haspopup="dialog">'+svg('<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>')+'</button></div>'+context(test)+'<div class="separator confirm-test-divider" role="separator"></div>'+(test.description||test.details?.description?'<p class="confirm-detail-description text-body-base">'+esc(test.description||test.details.description)+'</p>':'')+'<div class="confirm-detail-facts text-body-base">'+fact(listIcon,'Items',count(items.length,'item'))+fact(layers,'Total points',count(pointsOf(test),'point'))+fact(target,'Standards',test.standard||'Not set')+fact(graduation,'Pathway',test.pathway||test.details?.pathway||'College and career readiness')+'</div></div></article>';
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
  grid.innerHTML=backPages+'<div class="card card-themed confirm-folder-tab" aria-hidden="true"></div><section class="card confirm-sheet" aria-label="Assessment summary"><div class="card-content"><header class="confirm-overview"><div class="confirm-identity"><div><h2 class="text-subheading" data-confirm-title>'+esc(m.title||'Your assessment')+'</h2></div></div><div class="confirm-metrics">'+metric(layers,tests.length,tests.length===1?'Test':'Tests')+'<div class="separator separator-vertical confirm-stat-divider" role="separator" aria-orientation="vertical"></div>'+metric(icons.calendar,sessions.length,sessions.length===1?'Session':'Sessions')+'<div class="separator separator-vertical confirm-stat-divider" role="separator" aria-orientation="vertical"></div>'+metric(icons.users,allRecipients.length,'Learners')+'</div></header><div class="separator confirm-overview-divider" role="separator"></div><div class="confirm-columns"><section class="confirm-test-section" aria-labelledby="confirm-tests-heading"><header class="confirm-panel-heading"><h2 id="confirm-tests-heading" class="text-body-base font-semibold">Included tests</h2>'+testPager+'</header>'+(testCards||'<p>No tests have been added.</p>')+'</section><section class="confirm-session-section" aria-labelledby="confirm-sessions-heading"><header class="confirm-panel-heading"><div><h2 id="confirm-sessions-heading" class="text-body-base font-semibold">Assigned sessions</h2></div></header><div class="confirm-list" tabindex="0" role="region" aria-label="Assigned sessions list">'+(sessionCards||'<p>No sessions have been added.</p>')+'</div></section></div><div data-af-error></div></div></section>';
  const selectTest=index=>{
   selectedConfirmTest=Math.max(0,Math.min(tests.length-1,index));
   grid.querySelectorAll('.confirm-test-detail').forEach((panel,i)=>panel.hidden=i!==selectedConfirmTest);
   const position=grid.querySelector('[data-confirm-position]');if(position)position.textContent=(selectedConfirmTest+1)+' of '+tests.length;
   const previous=grid.querySelector('[data-confirm-prev]'),next=grid.querySelector('[data-confirm-next]');
   if(previous)previous.disabled=selectedConfirmTest===0;if(next)next.disabled=selectedConfirmTest===tests.length-1;
  };
  grid.querySelector('[data-confirm-prev]')?.addEventListener('click',()=>selectTest(selectedConfirmTest-1));
  grid.querySelector('[data-confirm-next]')?.addEventListener('click',()=>selectTest(selectedConfirmTest+1));
  grid.querySelectorAll('[data-confirm-preview]').forEach(button=>button.addEventListener('click',()=>{
   const test=tests[Number(button.dataset.confirmPreview)];
   const dialog=document.createElement('dialog');dialog.className='dialog confirm-review-dialog';dialog.setAttribute('aria-labelledby','confirm-review-title');
   dialog.innerHTML='<div class="dialog-header"><h2 class="dialog-title" id="confirm-review-title">'+esc(test.title||'Test review')+'</h2><button type="button" class="btn btn-ghost btn-icon dialog-close" aria-label="Close test review">'+svg('<path d="M18 6 6 18M6 6l12 12"/>')+'</button></div><div class="dialog-body confirm-review-body"><iframe class="confirm-review-frame" title="'+esc(test.title||'Test')+' booklet review" aria-busy="true"></iframe></div>';
   const frame=dialog.querySelector('iframe'),cleanup=new AbortController();
   frame.addEventListener('load',()=>{
    frame.removeAttribute('aria-busy');
    frame.contentDocument?.addEventListener('keydown',event=>{if(event.key==='Escape'&&!frame.contentDocument.querySelector('dialog[open]')){event.preventDefault();dialog.close();}},{signal:cleanup.signal});
   },{once:true});
   frame.src='CAP-T06-Review.dc.html?stage=details&previewTest='+encodeURIComponent(test.id);
   dialog.querySelector('.dialog-close').onclick=()=>dialog.close();
   dialog.addEventListener('close',()=>{cleanup.abort();dialog.remove();button.focus({preventScroll:true});},{once:true});
   document.body.append(dialog);dialog.showModal();
  }));
  if(error)grid.querySelector('[data-af-error]').append(error);
 };

 render();
 if(event){
  const backLink=page.querySelector('.af-title-row a');
  if(backLink){backLink.href='CAP-T01-Overview.dc.html';backLink.setAttribute('aria-label','Back to Overview');}
  return;
 }
 const bar=page.querySelector('.actionbar'),back=bar.querySelector('a:not(.solid)'),cta=bar.querySelector('a.solid');back.textContent='Back';back.href='CAP-T08-AudienceDelivery.dc.html';cta.innerHTML='Assign assessment '+svg('<path d="M5 12h14m-6-7 7 7-7 7"/>');page.querySelectorAll(':scope>.assessment-test-list,:scope>.tf-test-disclosure').forEach(e=>e.hidden=true);
 }

 function renderSuccess(container, modal){
 const delivery=read('cogniaDeliverySessions',d),sessions=delivery.sessions||[],students=delivery.recipients?.length||0,className=classLabel(delivery);
 Object.assign(icons,{layers:svg('<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" /><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" /><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />'),plus:svg('<path d="M5 12h14" /><path d="M12 5v14" />'),home:svg('<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" /><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />'),arrow:svg('<path d="M5 12h14" /><path d="m12 5 7 7-7 7" />')});
 const title=m.title||t.title||'Your assessment',subjects=[...new Set(tests.map(test=>test.subject).filter(Boolean))],grades=[...new Set(tests.map(test=>test.grade).filter(Boolean))];
 const savedDuration=tests.reduce((sum,test)=>{const minutes=Number(String(test.details?.duration||'').split(' ')[0]);return sum+(Number.isFinite(minutes)?minutes:0)},0),estimatedMinutes=savedDuration||qs.length*2;
 const firstSession=[...sessions].filter(s=>!s.noLimit&&s.opens).sort((a,b)=>a.opens.localeCompare(b.opens))[0],today=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Johannesburg',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()),availability=sessions.length&&sessions.every(s=>s.noLimit)?'Available anytime':firstSession?(firstSession.opens.slice(0,10)===today?'Available today':'Available '+dates(firstSession.opens)):'Session not set';
 const metric=(ic,label,value)=>'<div class="as-metric"><span class="as-metric-icon">'+icons[ic]+'</span><span><small>'+label+'</small><strong>'+esc(value)+'</strong></span></div>';
 const heading=modal?'<span class="as-ready-check">'+icons.check+'</span><h2 id="as-ready-title">Your assessment is ready</h2>':'<h1>Your assessment is ready</h1>';
 container.innerHTML='<header class="as-hero">'+heading+'<p id="as-ready-description">'+esc(title)+' has been assigned to '+esc(className)+'.</p></header><section class="as-overview" aria-labelledby="as-assessment-title"><svg class="as-card-wave" viewBox="0 0 900 240" preserveAspectRatio="none" aria-hidden="true"><path d="M400 0C600 210 720 180 900 20V0Z"/><path d="M580 0C760 150 800 240 900 190V0Z"/></svg><div class="as-overview-content"><div class="as-overview-heading"><span>Assessment overview</span><button type="button" data-view-assessment>View assessment</button></div><h2 id="as-assessment-title">'+esc(title)+'</h2><div class="as-metrics">'+metric('layers','Subject',subjects.length>1?'Mixed subjects':subjects[0]||'Not set')+metric('users','Grade level',grades.length>1?'Multiple grades':'Grade '+(grades[0]||'5'))+metric('file','Items',qs.length)+metric('clock','Estimated time',estimatedMinutes?estimatedMinutes+' min':'Not set')+'</div><div class="as-delivery"><div>'+icons.users+'<strong>'+students+' '+(students===1?'student':'students')+'</strong></div><div>'+icons.calendar+'<strong>'+esc(availability)+'</strong></div></div></div></section><nav class="as-next-actions" aria-label="Next steps"><a href="CAP-T13-Results.dc.html">'+icons.chart+'<span>View results</span>'+icons.arrow+'</a><a href="CAP-T04-Setup.dc.html">'+icons.plus+'<span>Create another</span>'+icons.arrow+'</a><a href="CAP-T01-Overview.dc.html">'+icons.home+'<span>Go to home</span>'+icons.arrow+'</a></nav>';

 if(modal){container.querySelector('.as-card-wave').remove();container.querySelector('[data-view-assessment]').remove();container.querySelector('.as-overview-heading span').textContent='Assessment';return;}
 container.querySelector('[data-view-assessment]').onclick=()=>{const dialog=document.createElement('dialog');dialog.className='af-assigned-dialog dialog';dialog.innerHTML=`<div class="dialog-header"><h2 class="dialog-title">${esc(m.title||'Assigned assessment')}</h2><button type="button" class="btn btn-ghost btn-icon dialog-close" aria-label="Close assessment details"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button><p class="dialog-description">Assigned to ${students} students in ${className}, across ${sessions.length} sessions</p></div><div class="dialog-body"><h3>Included questions</h3>${questionRows()}<h3>Audience and sessions</h3>${audience()}</div><div class="dialog-footer"><a class="af-primary btn btn-lg" href="CAP-T13-Results.dc.html">View progress and results <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg></a></div>`;document.body.append(dialog);dialog.querySelector('.dialog-close').onclick=()=>dialog.remove();dialog.oncancel=()=>dialog.remove();dialog.showModal()};
 }

 if(success){
  page.classList.add('af-success');
  renderSuccess(page,false);
  return;
 }

 function openSuccess(){
  if(document.querySelector('.as-created-dialog'))return;
  const dialog=document.createElement('dialog');
  /* Figma CAP 1480:11324: compact "Assessment created" alert with two equal actions.
     It fades and lifts in, the check circle pops and the tick draws itself (educator.css). */
  dialog.className='as-created-dialog dialog dialog-success dialog-sm';
  dialog.setAttribute('aria-labelledby','as-created-title');
  dialog.setAttribute('aria-describedby','as-created-description');
  const delivery=read('cogniaDeliverySessions',d);
  /* 13 Nov: the plugin's success dialog: centred check, title, description and two equal actions, no close X. */
  dialog.innerHTML='<span class="dialog-success-icon as-created-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M20 6 9 17l-5-5"/></svg></span>'
   +'<h2 class="dialog-title" id="as-created-title">Assessment created</h2>'
   +'<p class="dialog-description" id="as-created-description">'+esc(m.title||t.title||'Your assessment')+' has been created for '+esc(classLabel(delivery))+'</p>'
   +'<div class="dialog-footer"><button type="button" class="btn btn-outline btn-lg" data-create-another>Create another</button><a class="btn btn-lg" href="CAP-T03-Assessments.dc.html">Go to assessments</a></div>';
  dialog.addEventListener('close',()=>dialog.remove());
  /* Create another: stay on this page and swap the success alert for the setup modal.
     Cancelling setup brings the success alert back. */
  dialog.querySelector('[data-create-another]').onclick=()=>{
   if(!window.capOpenNewAssessment)return void(location.href='CAP-T03-Assessments.dc.html');
   const swap=()=>{dialog.close();dialog.remove();window.capOpenNewAssessment(page.querySelector('.tf-bottom .solid')||page,{onClose:submitted=>{if(!submitted)openSuccess()}})};
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return swap();
   dialog.classList.add('is-closing');setTimeout(swap,200);
  };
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
