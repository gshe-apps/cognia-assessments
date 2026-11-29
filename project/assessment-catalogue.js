document.addEventListener('DOMContentLoaded',()=>{
 if(!location.pathname.endsWith('CAP-T03-Assessments.dc.html'))return;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))||f}catch{return f}};
 const paths={layers:'<path d="m12.83 2.18 8.6 3.91a1 1 0 0 1 0 1.82l-8.6 3.91a2 2 0 0 1-1.66 0l-8.6-3.91a1 1 0 0 1 0-1.82l8.6-3.91a2 2 0 0 1 1.66 0Z"/><path d="m2 12 9.17 4.18a2 2 0 0 0 1.66 0L22 12M2 17l9.17 4.18a2 2 0 0 0 1.66 0L22 17"/>',file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',right:'<path d="m9 18 6-6-6-6"/>',left:'<path d="m15 18-6-6 6-6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>'};
 const icon=n=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[n]||paths.file}</svg>`;
 const library=(window.cogniaAssessmentForms||[]).map(f=>({id:f.id,title:f.title,grade:f.grade,subject:f.subject,description:{fractions:'Assess learners’ understanding of adding and subtracting fractions with unlike denominators.',algebra:'Check understanding of expressions, equations and foundational algebra.',reading:'Review reading comprehension, evidence and understanding of a text.',shapes:'Explore shapes, their attributes and geometric reasoning.'}[f.id]||'Review understanding with this ready-to-use assessment.',tests:[f]}));
 const fractions=library.find(assessment=>assessment.id==='fractions');
 if(fractions){
  const source=fractions.tests[0],questions=source.questions||source.items||[];
  if(questions.length>=3){
   const titles=['Fractions: Practice','Fractions: Quick check','Fractions: Application'];
   fractions.tests=titles.map((title,index)=>({...source,title,questions:questions.filter((_,position)=>position%3===index)}));
  }
 }
 const params=new URLSearchParams(location.search);
 let libraryGrade='',librarySubject='',libraryStandard='';

 const removedKey='cogniaRemovedCatalogueAssessments';
 paths.bookmark='<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>';
 paths.circleDashed="<path d=\"M10.1 2.182a10 10 0 0 1 3.8 0\" /><path d=\"M13.9 21.818a10 10 0 0 1-3.8 0\" /><path d=\"M17.609 3.721a10 10 0 0 1 2.69 2.7\" /><path d=\"M2.182 13.9a10 10 0 0 1 0-3.8\" /><path d=\"M20.279 17.609a10 10 0 0 1-2.7 2.69\" /><path d=\"M21.818 10.1a10 10 0 0 1 0 3.8\" /><path d=\"M3.721 6.391a10 10 0 0 1 2.7-2.69\" /><path d=\"M6.391 20.279a10 10 0 0 1-2.69-2.7\" />";
 paths.clock="<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M12 6v6l4 2\" />";
 paths.check="<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m16 9-5.5 5.5L8 12\" />";
 paths.star='<path d="m12 3 2.8 5.7 6.3.9-4.55 4.44 1.07 6.26L12 17.35l-5.62 2.95 1.07-6.26L2.9 9.6l6.3-.9L12 3Z"/>';
 paths.back='<path d="m12 19-7-7 7-7M19 12H5"/>';
 paths.list='<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>';
 paths.arrow='<path d="M5 12h14m-7-7 7 7-7 7"/>';
 paths.expand='<path d="M15 3h6v6m0-6-7 7M9 21H3v-6m0 6 7-7"/>';
 let active=['mine','drafts','completed','banked','ready'].includes(params.get('view'))||params.has('associated')?'mine':'library',term='',status=params.get('view')==='drafts'?'draft':params.get('view')==='completed'?'completed':params.get('view')==='banked'?'banked':'all',selected=library[0]?.id,ownRows=[];
 const plural=(n,w)=>n+' '+w+(n===1?'':'s');
 const date=v=>{if(!v)return 'Not scheduled';const d=v instanceof Date?v:new Date(v);return Number.isNaN(d.getTime())?'Not scheduled':new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric'}).format(d)};
 function calendarModel(event){
  const form=(window.cogniaAssessmentForms||[]).find(f=>f.title===event.title);
  const items=form?.items||form?.questions||[];
  const questions=event.questions||(event.id==='fractions-check'?[...items.slice(0,3),...items.filter(q=>q.type==='Extended text').slice(0,1)]:items);
  return window.capOverviewCalendar.assessment({...event,questions});
 }
 function assessments(){
  const rows=read('cogniaAssessmentArchiveV1',[]).filter(e=>e.model?.tests?.length).map(e=>({id:e.id,title:e.title||e.model.title,grade:e.model.tests[0].grade,tests:e.model.tests,status:e.status==='assigned'?'scheduled':e.status,entry:e,classLabel:e.classLabel||e.delivery?.className,date:e.status==='assigned'?e.delivery?.sessions?.[0]?.opens:null,session:e.status==='assigned'?e.delivery?.sessions?.[0]?.name:null,learners:e.status==='assigned'?(e.delivery?.recipients?.length||0):0}));
  const cal=window.capOverviewCalendar;
  if(cal)for(const event of cal.events.filter(e=>['check','review','pending'].includes(e.status)).slice(0,6)){
   if(rows.some(r=>r.title===event.title&&r.status!=='draft'))continue;
   rows.push({id:'calendar-'+event.id,title:event.title,grade:event.grade,tests:calendarModel(event).tests,status:event.status==='check'?'completed':'scheduled',event,classLabel:event.classLabel,date:cal.date(event),session:'Session 1',learners:event.learnerCount||event.scores?.length||6,href:event.status==='check'?cal.results.href(event):'CAP-T09-ConfirmAssignment.dc.html?view=assigned&calendarEvent='+encodeURIComponent(event.id)});
  }return rows.filter(row=>!read(removedKey,[]).includes(row.id));
 }
 const search=(id,label)=>`<div class="search search-md" role="search">${icon('search').replace('class="icon"','class="search-icon"')}<input class="input search-input" id="${id}" type="search" aria-label="${label}" placeholder="${label}" autocomplete="off"></div>`;
 const page=document.querySelector('main>.page');if(!page)return;page.className='page assessments-workspace';
 if(params.has('savedAssessment')){const row=assessments().find(row=>row.id===params.get('savedAssessment'));renderLibraryDetail(row?{...row,subject:row.tests[0]?.subject||'',grade:row.grade}:null,row||null);return;}
 if(params.has('assessment')){renderLibraryDetail(library.find(assessment=>assessment.id===params.get('assessment')));return;}
 page.innerHTML=`<header class="assessments-page-heading"><div><h1 class="text-heading font-semibold">Assessments</h1><p class="text-body-base text-muted-foreground">Find your recent assessments or build new ones from our library.</p></div><div data-assessment-create-menu></div></header><div class="tabs-list" role="tablist" aria-label="Assessment source"><button class="tab" id="assessment-tab-library" role="tab" aria-controls="assessment-panel-library" data-source="library">${icon('layers').replace('class="icon"','')}Assessment library</button><button class="tab" id="assessment-tab-mine" role="tab" aria-controls="assessment-panel-mine" data-source="mine">${icon('bookmark').replace('class="icon"','')}My assessments</button></div>
 <section class="assessments-panel" id="assessment-panel-mine" role="tabpanel" aria-labelledby="assessment-tab-mine"><div class="assessments-panel-content"><div class="assessments-toolbar"><span class="select-wrap"><select class="select select-md" aria-label="Assessment status" id="assessment-status"><option value="all">All statuses</option><option value="draft">Draft</option><option value="scheduled">Scheduled</option><option value="completed">Completed</option><option value="banked">Banked</option></select></span></div><div class="assessment-card-grid" id="assessment-cards"></div><div id="assessment-empty" class="empty-state" role="status" hidden><span class="empty-media">${icon('search')}</span><p class="empty-title">No assessments match</p><p>Choose another status to see your assessments.</p><button class="btn btn-outline" data-clear>Clear filters</button></div></div></section>
 <section class="assessments-panel" id="assessment-panel-library" role="tabpanel" aria-labelledby="assessment-tab-library" hidden><div class="assessments-panel-content"><div class="assessments-library-search">${search('assessment-library-search','Search library')}</div><div class="assessment-card-grid" id="assessment-library-list"></div></div></section>`;
 window.capMountAssessmentCreateMenu(page);const $=s=>page.querySelector(s);
 const sourceToolbar=document.createElement('div');
 sourceToolbar.className='assessments-source-toolbar';
 const sourceTabs=page.querySelector('[role="tablist"]');
 sourceTabs.classList.add('assessment-source-switcher');
 sourceTabs.before(sourceToolbar);
 const mineFilters=page.querySelector('.assessments-toolbar');
 sourceToolbar.append(sourceTabs,mineFilters);
 const libraryFilters=document.createElement('div');
 libraryFilters.className='assessments-library-toolbar';
 const librarySearch=page.querySelector('.assessments-library-search');
 libraryFilters.append(librarySearch);
 const filterControl=document.createElement('div');filterControl.className='popover-wrap popover-end';
 const filterFields=[['grade','Grade level',assessment=>assessment.grade],['subject','Subject',assessment=>assessment.subject],['standard','Standard',assessment=>assessment.tests.map(test=>test.standard).filter(Boolean)]];
 filterControl.innerHTML=`<button class="btn btn-ghost btn-icon" type="button" aria-label="Filter assessment library" aria-haspopup="dialog" aria-expanded="false" aria-controls="assessment-library-filters"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg><span class="sr-only" data-active-filter-count></span></button><div class="popover assessment-library-filters" id="assessment-library-filters" role="dialog" aria-label="Filter assessment library" hidden>
 ${filterFields.map(([key,label,value])=>`<div class="field"><label class="label" for="library-filter-${key}">${label}</label><select class="select select-sm" id="library-filter-${key}" data-library-filter="${key}"><option value="">All ${key==='grade'?'grades':key==='subject'?'subjects':'standards'}</option>${[...new Set(library.flatMap(value))].sort().map(option=>`<option value="${esc(option)}">${key==='grade'?'Grade ':''}${esc(option)}</option>`).join('')}</select></div>`).join('')}
 <button class="btn btn-ghost btn-sm" type="button" data-reset-library-filters>Clear filters</button></div>`;
 libraryFilters.append(filterControl);sourceToolbar.append(libraryFilters);
 filterControl.addEventListener('change',event=>{
  const key=event.target.dataset.libraryFilter;
  if(key==='grade')libraryGrade=event.target.value;
  if(key==='subject')librarySubject=event.target.value;
  if(key==='standard')libraryStandard=event.target.value;
  drawLibrary();
 });
 filterControl.querySelector('[data-reset-library-filters]').onclick=()=>{
  libraryGrade=librarySubject=libraryStandard='';
  filterControl.querySelectorAll('select').forEach(select=>{select.value='';});drawLibrary();
 };
 function setTab(value){active=value;term='';$('#assessment-library-search').value='';page.querySelectorAll('[data-source]').forEach(b=>{const on=b.dataset.source===active;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1});$('#assessment-panel-mine').hidden=active!=='mine';$('#assessment-panel-library').hidden=active!=='library';const u=new URL(location.href);if(active==='library')u.searchParams.set('view','library');else if(!['drafts','completed','banked','ready'].includes(u.searchParams.get('view')))u.searchParams.set('view','mine');history.replaceState(null,'',u);draw()}
 function openAssessment(row){if(!row)return;if(row.entry&&window.capOpenSaved)return window.capOpenSaved(row.id);if(row.event)localStorage.setItem('cogniaScheduledAssessmentTests',JSON.stringify(calendarModel(row.event)));location.href=row.href||'CAP-T06-Review.dc.html'}
 function modal(title,body,trigger){const d=document.createElement('dialog');d.className='dialog assessment-preview-dialog';d.setAttribute('aria-label',title);d.innerHTML=`<div class="dialog-header"><h2 class="dialog-title">${esc(title)}</h2><button class="btn btn-ghost btn-icon dialog-close" aria-label="Close preview">${icon('close')}</button></div><div class="dialog-body">${body}</div>`;page.append(d);d.querySelector('.dialog-close').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>{d.remove();trigger?.focus()});d.showModal();return d}
 function preview(test,trigger){let index=0;const questions=test.questions||test.items||[],d=modal(test.title,'<div data-question></div>',trigger),footer=document.createElement('div');footer.className='dialog-footer';footer.innerHTML=`<button class="btn btn-outline" data-prev>${icon('left')}Previous</button><span class="text-body-small text-muted-foreground" data-position aria-live="polite"></span><button class="btn" data-next>Next${icon('right').replace('class="icon"','')}</button>`;d.append(footer);
  function drawQuestion(){const q=questions[index];d.querySelector('[data-question]').innerHTML=q?`<div class="assessment-question-heading"><h3 class="text-body-base font-semibold">${esc(q.stem)}</h3></div><div class="item-group assessment-preview-options">${(q.options||[]).map((o,i)=>`<div class="item item-outline"><span class="badge badge-secondary">${String.fromCharCode(65+i)}</span><span class="text-body-base">${esc(o)}</span></div>`).join('')||`<div class="item item-muted"><p class="text-body-small">${q.type==='Extended text'?'Learners write an extended response.':'Learners enter their answer.'}</p></div>`}</div>`:'<p>No items in this test yet.</p>';d.querySelector('[data-position]').textContent=questions.length?'Item '+(index+1)+' of '+questions.length:'No items';d.querySelector('[data-prev]').disabled=index===0;d.querySelector('[data-next]').disabled=index>=questions.length-1}
  d.querySelector('[data-prev]').onclick=()=>{index--;drawQuestion()};d.querySelector('[data-next]').onclick=()=>{index++;drawQuestion()};drawQuestion();
 }

 const statusLabel=row=>({draft:'Draft',scheduled:'Scheduled',completed:'Completed',banked:'Banked'}[row.status]||row.status);
 function draftProgress(row){
  const hasItems=row.tests.some(test=>(test.questions||test.items||[]).length);
  const step=Math.max(0,Math.min(4,Number(row.entry?.step) || (hasItems?1:0)));
  return {step,percent:step*20,label:['Test setup','Add items','Review assessment','Assign to learners','Confirm assignment'][step],tone:step<2?'destructive':step<3?'warning':'success'};
 }
 function performanceMarkup(row){
  const event=row.event||(window.capOverviewCalendar?.events||[]).find(event=>row.tests.some(test=>test.id==='calendar-'+event.id));
  const questions=event?.questions||[];
  const maximum=questions.reduce((sum,item)=>sum+Number(item.marks??item.points??1),0);
  const scores=(event?.scores||[]).map(([,marks])=>marks).filter(marks=>Array.isArray(marks)&&marks.length===questions.length&&marks.every(mark=>typeof mark==='number'&&Number.isFinite(mark)));
  if(!scores.length||!Number.isFinite(maximum)||maximum<=0)return '<span class="text-body-small text-muted-foreground assessment-performance">Performance pending</span>';
  const total=scores.reduce((sum,marks)=>sum+marks.reduce((points,mark)=>points+mark,0),0);
  const average=Math.round(total/(scores.length*maximum)*100);
  const tone=average>=70?'success':average>=50?'warning':'destructive';
  return `<span class="text-body-small font-semibold text-${tone}-value assessment-performance" aria-label="Class average: ${average}%" title="Class average across ${plural(scores.length,'scored submission')}">${average}% average</span>`;
 }
 function progressMarkup(row){
  const progress=draftProgress(row);
  const current=progress.step+1;
  return `<div class="assessment-card-progress"><div class="assessment-progress-segments" role="progressbar" aria-label="Assessment setup progress" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${current}" aria-valuetext="Step ${current} of 5: ${progress.label}">${Array.from({length:5},(_,index)=>`<div class="progress" aria-hidden="true" style="--value:${index<current?100:0}%;background-color:var(--secondary)"><div class="progress-indicator" style="background-color:var(--accent-400)"></div></div>`).join('')}</div><div class="progress-label assessment-progress-caption"><span class="font-semibold">${current} / 5</span><span class="separator separator-vertical" role="separator" aria-orientation="vertical"></span><span class="text-body-small">${progress.label}</span></div></div>`;
 }
 function drawMine(){
  ownRows=assessments();
  const rows=ownRows.filter(row=>(status==='all'||row.status===status)&&(row.title+' '+row.tests.map(test=>test.title).join(' ')+' '+row.classLabel).toLowerCase().includes(term));
  $('#assessment-empty').hidden=!!rows.length;$('#assessment-status').value=status;
  $('#assessment-cards').innerHTML=rows.map(row=>{
   const tone={draft:'warning',scheduled:'info',completed:'success'}[row.status]||'secondary';
   return `<a class="card-link card-link-raised card-stack assessment-card-stack" href="CAP-T03-Assessments.dc.html?view=mine&amp;savedAssessment=${encodeURIComponent(row.id)}" data-assessment-card="${esc(row.id)}" aria-label="View ${esc(row.title)}, ${statusLabel(row)}"><span class="card assessment-card-back" aria-hidden="true" style="background-color:var(--secondary)"><span class="card-content"></span></span><article class="card assessment-summary-card"><div class="card-content assessment-card-body">
    <div class="assessment-card-name"><div class="assessment-card-title-row"><h2 class="text-body-base font-semibold" title="${esc(row.title)}">${esc(row.title)}</h2><span class="badge badge-${tone}">${statusLabel(row)}</span></div><p class="text-body-small text-muted-foreground assessment-card-context"><span>${esc(row.classLabel||'Grade '+row.grade)}</span><span>${esc(row.tests[0]?.subject||'')}</span></p></div>
    ${row.status==='draft'?progressMarkup(row):`<div class="assessment-card-details"><hr class="separator">${row.status==='completed'?`<div class="assessment-card-completed assessment-table-fact"><span class="assessment-completed-icon" style="color:var(--success)">${icon('check')}</span><span class="text-body-small">${plural(row.tests.length,'test')}</span><span class="separator separator-vertical" role="separator" aria-orientation="vertical"></span>${performanceMarkup(row)}</div>`:`<div class="assessment-card-schedule"><p class="text-body-small assessment-table-fact">${icon('calendar')}<span>${esc(date(row.date))}</span></p><span class="separator separator-vertical" role="separator" aria-orientation="vertical"></span><p class="text-body-small font-semibold assessment-table-fact">${icon('users')}${row.learners?plural(row.learners,'learner'):'Not assigned'}</p></div>`}</div>`}
   </div></article></a>`;
  }).join('');
 }
 function confirmDelete(row,details){
  const dialog=document.createElement('dialog');dialog.className='dialog dialog-sm';dialog.setAttribute('role','alertdialog');dialog.setAttribute('aria-labelledby','delete-assessment-title');dialog.setAttribute('aria-describedby','delete-assessment-description');
  dialog.innerHTML=`<div class="dialog-header"><h2 class="dialog-title" id="delete-assessment-title">Delete assessment?</h2></div><p class="dialog-description" id="delete-assessment-description">Delete “${esc(row.title)}” and its saved setup? This cannot be undone.</p><p role="alert" hidden>Couldn’t delete this assessment. Try again.</p><div class="dialog-footer"><button class="btn btn-ghost btn-lg" data-cancel-delete>Cancel</button><button class="btn btn-destructive btn-lg" data-confirm-delete>Delete assessment</button></div>`;
  page.append(dialog);dialog.querySelector('[data-cancel-delete]').onclick=()=>dialog.close();
  dialog.onclose=()=>{dialog.remove();if(details.open)(details.querySelector('[aria-label="Assessment actions"]')||details.querySelector('[data-delete]')).focus()};
  dialog.querySelector('[data-confirm-delete]').onclick=()=>{
   try{localStorage.setItem(removedKey,JSON.stringify([...new Set([...read(removedKey,[]),row.id])]));localStorage.setItem('cogniaAssessmentArchiveV1',JSON.stringify(read('cogniaAssessmentArchiveV1',[]).filter(entry=>entry.id!==row.id)));}
   catch{dialog.querySelector('[role="alert"]').hidden=false;return;}
   dialog.close();if(params.has('savedAssessment')){location.assign('CAP-T03-Assessments.dc.html?view=mine');return;}details.close();drawMine();$('#assessment-status').focus();
  };
  dialog.showModal();dialog.querySelector('[data-cancel-delete]').focus();
 }
 function showDraftAssessment(row,trigger){
  const tests=row.tests||[],questions=test=>test.questions||test.items||[];
  const points=test=>questions(test).reduce((sum,item)=>sum+Number(item.marks??item.points??1),0);
  const standards=[...new Set(tests.flatMap(test=>Array.isArray(test.standards)?test.standards:[test.standard]).filter(Boolean))];
  const subject=[...new Set(tests.map(test=>test.subject).filter(Boolean))].join(', ');
  const grades=[...new Set(tests.map(test=>test.grade).filter(Boolean))].map(grade=>'Grade '+grade).join(', ');
  const stage=draftProgress(row).step,stages=['Create','Review','Assign'],activeStage=stage<2?0:stage===2?1:2;
  let testIndex=0,itemIndex=0;
  const dialog=document.createElement('dialog');dialog.className='dialog draft-assessment-dialog';dialog.setAttribute('aria-labelledby','draft-preview-title');
  dialog.innerHTML=`<header class="draft-preview-header">
   <span class="item-media item-media-icon draft-preview-icon">${icon('layers')}</span>
   <div class="draft-preview-heading"><h2 class="dialog-title" id="draft-preview-title">${esc(row.title)}</h2><p class="text-body-small text-muted-foreground draft-preview-context"><span>${esc(subject)}</span><span>${esc(grades)}</span>${tests[0]?.assessmentType?'<span>'+esc(tests[0].assessmentType)+'</span>':''}</p></div>
   <span class="badge badge-warning">Draft</span>
   <div class="dropdown dropdown-end"><button class="btn btn-ghost btn-icon" type="button" aria-label="Assessment actions" aria-haspopup="menu" aria-expanded="false">${icon('more')}</button><div class="menu" role="menu" hidden><button class="menu-item menu-item-destructive" type="button" role="menuitem" data-delete>Delete assessment</button></div></div>
   <button class="btn btn-ghost btn-icon" type="button" aria-label="Close preview" data-close-draft>${icon('close')}</button>
   <p class="text-body-small text-muted-foreground draft-preview-totals"><span class="assessment-table-fact">${icon('file')}${plural(tests.length,'test')}</span><span class="assessment-table-fact">${icon('layers')}${plural(tests.reduce((sum,test)=>sum+questions(test).length,0),'item')}</span><span class="assessment-table-fact">${icon('star')}${plural(tests.reduce((sum,test)=>sum+points(test),0),'point')}</span></p>
  </header><hr class="separator">
  <div class="dialog-body draft-preview-body">
   <aside class="draft-preview-sidebar" aria-label="Included tests and standards">
    <div class="draft-preview-section-title"><h3 class="text-body-base font-semibold">Included tests</h3><span class="badge badge-secondary">${tests.length}</span></div>
    <div class="dialog-list" role="group" aria-label="Included tests">${tests.map((test,index)=>`<button class="btn btn-ghost item" type="button" data-draft-test="${index}" aria-pressed="${index===0}" aria-selected="${index===0}"><span class="item-content"><span class="text-body-base font-semibold">${esc(test.title)}</span><span class="item-description draft-test-totals"><span>${plural(questions(test).length,'item')}</span><span>${plural(points(test),'point')}</span></span></span>${icon('right')}</button>`).join('')}</div>

   </aside>
   <hr class="separator separator-vertical draft-preview-divider">
   <section class="draft-preview-item" aria-label="Test preview">
    <div class="draft-preview-topline"><div data-draft-metadata></div><div class="draft-preview-page-actions"><button class="btn btn-outline btn-icon" type="button" data-draft-prev aria-label="Previous item">${icon('left')}</button><span class="badge badge-secondary" data-draft-position aria-live="polite"></span><button class="btn btn-outline btn-icon" type="button" data-draft-next aria-label="Next item">${icon('right')}</button></div></div>
    <div data-draft-question></div>
   </section>
  </div><hr class="separator">
  <footer class="dialog-footer draft-preview-footer"><ol class="draft-preview-stages" aria-label="Assessment stage">${stages.map((label,index)=>`<li class="${index===activeStage?'badge badge-secondary':'text-body-small text-muted-foreground'}" ${index===activeStage?'aria-current="step"':''}>${label}</li>`).join('')}</ol><button class="btn btn-lg" type="button" data-resume>Continue assessment ${icon('arrow').replace('class="icon"','')}</button></footer>`;
  page.append(dialog);
  function draw(){
   const test=tests[testIndex],items=test?questions(test):[],item=items[itemIndex];
   const standard=item?.standard||item?.standardCode||test?.standard;
   dialog.querySelector('[data-draft-metadata]').innerHTML=`<h3 class="sr-only">${esc(test?.title||'New test')}</h3><div class="text-body-small text-muted-foreground draft-test-totals">${item?'<span class="assessment-table-fact">'+icon('star')+plural(Number(item.marks??item.points??1),'point')+'</span>':'<span>No items yet</span>'}${standard?'<span class="badge badge-secondary">'+esc(standard)+'</span>':''}</div>`;
   dialog.querySelector('[data-draft-question]').innerHTML=`${item?`<h4 class="text-heading font-semibold draft-preview-stem">${esc(item.stem||item.question||'Untitled item')}</h4><div class="item-group draft-preview-options">${item.options?.length?item.options.map((option,index)=>`<label class="item item-outline"><input class="radio" type="radio" name="draft-preview-answer" aria-label="Option ${String.fromCharCode(65+index)}"><span class="text-body-base font-semibold">${String.fromCharCode(65+index)}</span><span class="text-body-base">${esc(typeof option==='string'?option:option.text??option.label??option.value??'')}</span></label>`).join(''):'<div class="item item-muted"><p class="text-body-small">'+(item.type==='Extended text'?'Learners write an extended response.':'Learners enter their answer.')+'</p></div>'}</div>`:'<div class="empty-state"><p class="empty-title">Ready for your first item</p><p class="text-body-small text-muted-foreground">Continue assessment to add items to this test.</p></div>'}`;
   dialog.querySelector('[data-draft-position]').textContent=items.length?(itemIndex+1)+' / '+items.length:'0 / 0';
   dialog.querySelector('[data-draft-prev]').disabled=itemIndex===0;
   dialog.querySelector('[data-draft-next]').disabled=itemIndex>=items.length-1;
   dialog.querySelectorAll('[data-draft-test]').forEach(button=>{const selected=Number(button.dataset.draftTest)===testIndex;button.setAttribute('aria-selected',String(selected));button.setAttribute('aria-pressed',String(selected));});
  }
  dialog.querySelectorAll('[data-draft-test]').forEach(button=>button.onclick=()=>{testIndex=Number(button.dataset.draftTest);itemIndex=0;draw();});
  dialog.querySelector('[data-draft-prev]').onclick=()=>{if(itemIndex>0){itemIndex--;draw();}};
  dialog.querySelector('[data-draft-next]').onclick=()=>{if(itemIndex<questions(tests[testIndex]).length-1){itemIndex++;draw();}};
  dialog.querySelector('[data-close-draft]').onclick=()=>dialog.close();
  dialog.querySelector('[data-delete]').onclick=()=>confirmDelete(row,dialog);
  dialog.querySelector('[data-resume]').onclick=()=>{
   if(window.capRestoreWork&&(stage===0||stage>=3)){
    const target=stage===0?'CAP-T04-Setup.dc.html':stage===3?'CAP-T08-AudienceDelivery.dc.html':'CAP-T09-ConfirmAssignment.dc.html';
    window.capRestoreWork(row.id,null,target);return;
   }
   openAssessment(row);
  };
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{dialog.remove();trigger?.focus();});
  draw();dialog.showModal();dialog.querySelector('[data-close-draft]').focus();animateAssessmentPreview(dialog,trigger);
 }
 function showAssessment(row,trigger){
  if(row.status==='draft')return showDraftAssessment(row,trigger);
  const body=`<span class="badge badge-${row.status==='scheduled'?'info':'secondary'}">${statusLabel(row)}</span><p class="text-body-small text-muted-foreground">${esc(row.classLabel||'Grade '+row.grade)}</p>
   ${row.status==='draft'?progressMarkup(row):`<dl class="assessment-modal-facts"><div><dt>Date</dt><dd>${esc(date(row.date))}</dd></div><div><dt>Session</dt><dd>${esc(row.session||'Not scheduled')}</dd></div><div><dt>Learners</dt><dd>${row.learners||'Not assigned'}</dd></div></dl>`}
   <section class="assessment-modal-tests"><h3 class="text-body-base font-semibold">Included tests</h3><div class="dialog-list">${row.tests.map((test,i)=>`<button class="item" type="button" data-inspect-test="${i}"><span class="item-media item-media-icon">${icon('file')}</span><span class="item-content"><span class="text-body-small font-semibold">${esc(test.title)}</span><span class="item-description">${plural((test.questions||test.items||[]).length,'item')}</span></span>${icon('right')}</button>`).join('')}</div></section>`;
  const dialog=modal(row.title,body,trigger),footer=document.createElement('div');footer.className='dialog-footer';
  footer.innerHTML=`<button class="btn btn-ghost is-destructive btn-lg" data-delete>Delete</button><button class="btn btn-lg" data-resume>${row.status==='draft'?'Continue draft':row.status==='completed'?'View results':'Edit assessment'}</button>`;dialog.append(footer);
  dialog.querySelectorAll('[data-inspect-test]').forEach(button=>button.onclick=()=>preview(row.tests[Number(button.dataset.inspectTest)],button));
  footer.querySelector('[data-delete]').onclick=()=>confirmDelete(row,dialog);
  footer.querySelector('[data-resume]').onclick=()=>{
   if(row.status==='draft'&&draftProgress(row).step===0&&window.capRestoreWork){window.capRestoreWork(row.id,null,'CAP-T04-Setup.dc.html');return;}
   if(row.status==='draft'&&row.entry?.step>=3&&window.capRestoreWork){window.capRestoreWork(row.id,null,row.entry.step===3?'CAP-T08-AudienceDelivery.dc.html':'CAP-T09-ConfirmAssignment.dc.html');return;}
   if(row.status==='scheduled'){
    if(row.entry){if(row.entry.delivery)localStorage.setItem('cogniaDeliverySessions',JSON.stringify(row.entry.delivery));window.capRestoreWork(row.id,null,'CAP-T08-AudienceDelivery.dc.html');return;}
    localStorage.setItem('cogniaAssessmentTestsV1',JSON.stringify(calendarModel(row.event)));
    location.href='CAP-T09-ConfirmAssignment.dc.html?view=assigned&calendarEvent='+encodeURIComponent(row.event.id);return;
   }
   openAssessment(row);
  };
  animateAssessmentPreview(dialog,trigger);
 }
 function animateAssessmentPreview(dialog,trigger){
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const source=trigger.getBoundingClientRect(),target=dialog.getBoundingClientRect();
   dialog.animate([{transform:`translate(${source.x+source.width/2-target.x-target.width/2}px, ${source.y+source.height/2-target.y-target.height/2}px) scale(.9)`,opacity:0},{transform:'translate(0,0) scale(1)',opacity:1}],{duration:200,easing:'ease-out'});
  }
 }
 function drawLibrary(){
  const count=[libraryGrade,librarySubject,libraryStandard].filter(Boolean).length;
  filterControl.querySelector('[data-active-filter-count]').textContent=count?count+' filters active':'';
  filterControl.querySelector('[aria-haspopup]').setAttribute('aria-label',count?'Filter assessment library, '+count+' active':'Filter assessment library');
  const matches=library.filter(assessment=>(!libraryGrade||assessment.grade===libraryGrade)&&(!librarySubject||assessment.subject===librarySubject)&&(!libraryStandard||assessment.tests.some(test=>test.standard===libraryStandard))&&(assessment.title+' '+assessment.subject+' Grade '+assessment.grade+' '+assessment.tests.map(test=>test.standard).join(' ')).toLowerCase().includes(term));
  $('#assessment-library-list').innerHTML=matches.length?matches.map(assessment=>`<a class="card-link card-link-raised card-stack assessment-card-stack" href="CAP-T03-Assessments.dc.html?view=library&amp;assessment=${encodeURIComponent(assessment.id)}" data-library-card="${esc(assessment.id)}" aria-label="Preview ${esc(assessment.title)}">${window.capAssessmentSetup.libraryCardMarkup(assessment)}</a>`).join(''):'<div class="empty-state" role="status"><p class="empty-title">No assessments match</p><p>Try another search.</p></div>';
 }
 function renderLibraryDetail(assessment,personal=null){
  page.classList.add('assessment-detail-page');
  const personalPage=params.has('savedAssessment');
  const backHref='CAP-T03-Assessments.dc.html?view='+(personalPage?'mine':'library');
  const personalStatus={draft:'Draft',scheduled:'Scheduled',completed:'Completed',banked:'Banked'}[personal?.status];
  const statusTone={draft:'warning',scheduled:'info',completed:'success'}[personal?.status]||'secondary';
  const actionLabel=personal?.status==='draft'?'Continue assessment':personal?.status==='scheduled'?'Edit assessment':personal?.status==='completed'?'View results':'Use assessment';
  const back=`<a class="btn btn-ghost assessment-detail-back" href="${backHref}">${icon('back').replace('class="icon"','')}Back to assessments</a>`;
  if(!assessment){page.innerHTML=back+'<div class="empty-state"><h1 class="text-heading font-semibold">Assessment not found</h1><p class="text-body-small text-muted-foreground">Return to the library to choose an assessment.</p></div>';return;}
  document.title=assessment.title+(personalPage?' · My assessments':' · Assessment library');
  const tests=assessment.tests||[],items=test=>test.questions||test.items||[],points=test=>items(test).reduce((sum,item)=>sum+Number(item.marks??item.points??1),0);
  let testIndex=0,itemIndex=0;
  page.innerHTML=`<header class="assessment-detail-header">
   <div class="assessment-detail-heading"><div class="assessment-detail-title"><a class="btn btn-ghost btn-icon" href="${backHref}" aria-label="Back to assessments" title="Back to assessments">${icon('back').replace('class="icon"','')}</a><h1 class="text-heading font-semibold">${esc(assessment.title)}</h1><span class="badge badge-${statusTone}">${personalStatus||'Ready to use'}</span></div><div class="assessment-detail-meta-row"><p class="text-body-base text-muted-foreground assessment-detail-context"><span>${esc(assessment.subject)}</span><span>Grade ${esc(assessment.grade)}</span>${tests[0]?.assessmentType?'<span>'+esc(tests[0].assessmentType)+'</span>':''}</p></div>
   </div>
   <div class="assessment-detail-actions">${personal?`<div class="dropdown dropdown-end"><button class="btn btn-ghost btn-icon" type="button" aria-label="Assessment actions" aria-haspopup="menu" aria-expanded="false">${icon('more').replace('class="icon"','')}</button><div class="menu" role="menu" hidden><button class="menu-item menu-item-destructive" role="menuitem" type="button" data-delete-detail>Delete assessment</button></div></div>`:''}<button class="btn btn-lg" type="button" data-use-detail>${actionLabel} ${icon('arrow').replace('class="icon"','')}</button></div>
  </header>
  <div class="assessment-detail-layout">
   <section class="card assessment-detail-test-card" aria-labelledby="assessment-detail-tests"><div class="card-content assessment-detail-test-content"><div class="assessment-detail-section-heading"><h2 class="text-body-base font-semibold" id="assessment-detail-tests">Included tests</h2></div><div class="item-group" role="group" aria-label="Included tests">${tests.map((test,index)=>`<button class="btn btn-ghost item assessment-detail-test" type="button" data-detail-test="${index}" aria-pressed="${index===0}">${icon('layers').replace('class="icon"','')}<span class="item-content"><span class="text-body-base font-semibold">${esc(test.title)}</span><span class="item-description assessment-detail-context"><span>${plural(items(test).length,'item')}</span><span>${plural(points(test),'point')}</span></span></span>${icon('right').replace('class="icon"','')}</button>`).join('')}</div></div></section>
   <section class="card assessment-detail-question-card" aria-label="Test and item preview"><div class="card-content assessment-detail-question-content">
    <header class="assessment-detail-question-header"><div class="assessment-detail-preview-title">${icon('layers').replace('class="icon"','')}<h2 class="text-body-base font-semibold" data-detail-test-title></h2></div><span class="text-body-base assessment-table-fact">${icon('list')}<span aria-live="polite" data-detail-position></span></span></header>
    <section class="card assessment-detail-item-card" style="background-color:var(--background)" aria-label="Item preview"><div class="card-content assessment-detail-item-content"><header class="assessment-detail-item-heading"><h3 class="text-body-base font-semibold assessment-detail-stem" data-detail-stem></h3><div class="text-body-small assessment-detail-question-meta" data-detail-metadata></div></header><div data-detail-question></div></div></section>
    <div class="assessment-detail-question-footer"><div class="assessment-detail-question-navigation"><button class="btn btn-ghost" type="button" aria-label="Previous item" data-detail-prev>${icon('left').replace('class="icon"','')}Previous item</button><nav class="assessment-detail-dots" aria-label="Choose preview item" data-detail-dots></nav><button class="btn btn-ghost" type="button" aria-label="Next item" data-detail-next>Next item${icon('right').replace('class="icon"','')}</button></div></div>
   </div></section>
  </div>`;
  function drawItem(){
   const test=tests[testIndex],questions=test?items(test):[],question=questions[itemIndex],standard=question?.standard||question?.standardCode||test?.standard;
   const correctOptions=Array.isArray(question?.correct)?question.correct:Number.isInteger(question?.correct)?[question.correct]:[];
   page.querySelector('[data-detail-test-title]').textContent=test?.title||'New test';
   page.querySelector('[data-detail-metadata]').innerHTML=`${question?'<span class="badge badge-secondary">'+plural(Number(question.marks??question.points??1),'point')+'</span>':''}${question&&standard?'<span class="separator separator-vertical" aria-hidden="true"></span>':''}${standard?'<span class="badge badge-warning">'+esc(standard)+'</span>':''}`;
   page.querySelector('[data-detail-question]').innerHTML=question?`<div class="item-group assessment-detail-options">${question.options?.length?question.options.map((option,index)=>`<label class="item" style="background-color:var(${correctOptions.includes(index)?'--success-light':'--card'})"><input class="${/multi-select/i.test(question.type)?'checkbox':'radio'}" type="${/multi-select/i.test(question.type)?'checkbox':'radio'}" name="assessment-detail-answer"><span class="text-body-base font-semibold">${String.fromCharCode(65+index)}</span><span class="text-body-base">${esc(typeof option==='string'?option:option.text??option.label??option.value??'')}</span>${correctOptions.includes(index)?'<span class="text-body-small font-semibold text-success-value assessment-detail-correct">'+icon('check').replace('class="icon"','class="icon icon-success"')+'Correct answer</span>':''}</label>`).join(''):'<div class="item item-muted"><p class="text-body-small">'+(question.type==='Extended text'?'Learners write an extended response.':'Learners enter their answer.')+'</p></div>'}</div>`:'<div class="empty-state"><p class="empty-title">No items in this test yet</p></div>';
   page.querySelector('[data-detail-stem]').textContent=question?(question.stem||question.question||'Untitled item'):'';
   page.querySelector('[data-detail-position]').textContent=questions.length?'Item '+(itemIndex+1)+' of '+questions.length:'No items';
   page.querySelector('[data-detail-dots]').innerHTML=questions.map((_,index)=>`<button class="btn btn-ghost btn-icon" type="button" data-detail-dot="${index}" aria-label="Go to item ${index+1}" ${index===itemIndex?'aria-current="page"':''}><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="color:var(${index===itemIndex?'--primary':'--accent-100'})"><circle cx="12" cy="12" r="8"/></svg></button>`).join('');
   page.querySelectorAll('[data-detail-dot]').forEach(button=>button.onclick=()=>{itemIndex=Number(button.dataset.detailDot);drawItem();});
   page.querySelector('.assessment-detail-question-footer').hidden=questions.length<=1;
   page.querySelector('[data-detail-prev]').disabled=itemIndex===0;
   page.querySelector('[data-detail-next]').disabled=itemIndex>=questions.length-1;
   page.querySelectorAll('[data-detail-test]').forEach(button=>{const selected=Number(button.dataset.detailTest)===testIndex;button.classList.toggle('card-selected',selected);button.setAttribute('aria-pressed',String(selected));button.style.backgroundColor=selected?'var(--accent-400)':'';button.style.color=selected?'var(--primary-foreground)':'';button.classList.toggle('on-dark',selected);button.querySelector('.item-description').style.color=selected?'inherit':'';});
  }
  page.querySelectorAll('[data-detail-test]').forEach(button=>button.onclick=()=>{testIndex=Number(button.dataset.detailTest);itemIndex=0;drawItem();});
  page.querySelector('[data-detail-prev]').onclick=()=>{if(itemIndex>0){itemIndex--;drawItem();}};
  page.querySelector('[data-detail-next]').onclick=()=>{if(itemIndex<items(tests[testIndex]).length-1){itemIndex++;drawItem();}};
  page.querySelector('[data-use-detail]').onclick=()=>{
   if(!personal){window.capStartLibraryForm(assessment.id,{title:assessment.title,tests:assessment.tests});return;}
   if(personal.status==='draft'){
    const step=draftProgress(personal).step;
    if(window.capRestoreWork&&(step===0||step>=3)){window.capRestoreWork(personal.id,null,step===0?'CAP-T04-Setup.dc.html':step===3?'CAP-T08-AudienceDelivery.dc.html':'CAP-T09-ConfirmAssignment.dc.html');return;}
   }
   if(personal.status==='scheduled'){
    if(personal.entry){if(personal.entry.delivery)localStorage.setItem('cogniaDeliverySessions',JSON.stringify(personal.entry.delivery));window.capRestoreWork(personal.id,null,'CAP-T08-AudienceDelivery.dc.html');return;}
    localStorage.setItem('cogniaAssessmentTestsV1',JSON.stringify(calendarModel(personal.event)));location.href='CAP-T09-ConfirmAssignment.dc.html?view=assigned&calendarEvent='+encodeURIComponent(personal.event.id);return;
   }
   openAssessment(personal);
  };
  page.querySelector('[data-delete-detail]')?.addEventListener('click',()=>confirmDelete(personal,page));
  drawItem();
 }
 function draw(){mineFilters.hidden=active!=='mine';libraryFilters.hidden=active!=='library';if(active!=='library'){filterControl.querySelector('.popover').hidden=true;filterControl.querySelector('[aria-haspopup]').setAttribute('aria-expanded','false');}active==='mine'?drawMine():drawLibrary()}
 page.querySelectorAll('[data-source]').forEach(b=>{b.onclick=()=>setTab(b.dataset.source);b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();setTab(e.key==='Home'?'library':e.key==='End'?'mine':active==='mine'?'library':'mine');page.querySelector('[data-source="'+active+'"]').focus()}});
 $('#assessment-library-search').oninput=e=>{term=e.target.value.trim().toLowerCase();drawLibrary()};$('#assessment-status').onchange=e=>{status=e.target.value;drawMine()};
 page.addEventListener('click',e=>{const libraryCard=e.target.closest('[data-library-card]');if(libraryCard){e.preventDefault();location.assign(libraryCard.href);return;}const card=e.target.closest('[data-assessment-card]');if(card){e.preventDefault();location.assign(card.href);return;}const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-clear')){term='';status='all';drawMine()}if(b.dataset.open)openAssessment(ownRows.find(r=>r.id===b.dataset.open));if(b.dataset.tests){const r=ownRows.find(r=>r.id===b.dataset.tests),d=modal(r.title,`<p class="text-body-small text-muted-foreground">${plural(r.tests.length,'test')} in this assessment</p><div class="item-group">${r.tests.map((t,i)=>`<button class="item item-outline al-test" data-included="${i}"><span class="item-media item-media-icon">${icon('file')}</span><span class="item-content"><span class="text-body-base font-semibold">${esc(t.title)}</span><span class="item-description">${plural((t.questions||[]).length,'item')}</span></span><span class="item-actions">${icon('right')}</span></button>`).join('')}</div>`,b);d.querySelectorAll('[data-included]').forEach(button=>button.onclick=()=>preview(r.tests[Number(button.dataset.included)],button))}if(b.dataset.librarySelect){selected=b.dataset.librarySelect;drawLibrary()}if(b.hasAttribute('data-preview-test'))preview(library.find(a=>a.id===selected).tests[Number(b.dataset.previewTest)],b);if(b.dataset.useAssessment)window.capStartLibraryForm(b.dataset.useAssessment)});
 const backAnimations=new WeakMap();
 function highlightBack(card,highlight){
  const front=card.querySelector('.assessment-summary-card');if(front)front.style.boxShadow=highlight?'var(--shadow-lg)':'';
  const back=card.querySelector('.assessment-card-back');if(!back)return;
  const previous=getComputedStyle(back).backgroundColor;
  backAnimations.get(back)?.cancel();
  back.style.backgroundColor=highlight?'var(--accent-400)':'var(--secondary)';
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)backAnimations.set(back,back.animate([{backgroundColor:previous},{backgroundColor:getComputedStyle(back).backgroundColor}],{duration:200}));
 }
 for(const type of ['pointerover','pointerout','focusin','focusout'])page.addEventListener(type,event=>{
  const card=event.target.closest('[data-assessment-card],[data-library-card]');if(!card||card.contains(event.relatedTarget))return;
  const entering=type==='pointerover'||type==='focusin';
  highlightBack(card,entering||(type==='pointerout'?card.matches(':focus-visible'):card.matches(':hover')));
 });
 setTab(active);
});
