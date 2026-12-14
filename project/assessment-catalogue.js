document.addEventListener('DOMContentLoaded',()=>{
 if(!location.pathname.endsWith('CAP-T03-Assessments.dc.html'))return;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))||f}catch{return f}};
 const paths={help:'<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',cap:'<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',grid:'<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',check:'<path d="M20 6 9 17l-5-5"/>',folder:'<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',list:'<path d="M3 5h.01"/><path d="M3 12h.01"/><path d="M3 19h.01"/><path d="M8 5h13"/><path d="M8 12h13"/><path d="M8 19h13"/>',plus:'<path d="M12 5v14"/><path d="M5 12h14"/>',layers:'<path d="m12.83 2.18 8.6 3.91a1 1 0 0 1 0 1.82l-8.6 3.91a2 2 0 0 1-1.66 0l-8.6-3.91a1 1 0 0 1 0-1.82l8.6-3.91a2 2 0 0 1 1.66 0Z"/><path d="m2 12 9.17 4.18a2 2 0 0 0 1.66 0L22 12M2 17l9.17 4.18a2 2 0 0 0 1.66 0L22 17"/>',file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',right:'<path d="m9 18 6-6-6-6"/>',left:'<path d="m15 18-6-6 6-6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>'};
 Object.assign(paths,{eye:'<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',arrowRight:'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',arrowUpRight:'<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',sort:'<path d="M3 6h18"/><path d="M7 12h10"/><path d="M10 18h4"/>',library:'<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>',clipboardCheck:'<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',listRows:'<path d="M3 5h.01"/><path d="M3 12h.01"/><path d="M3 19h.01"/><path d="M8 5h13"/><path d="M8 12h13"/><path d="M8 19h13"/>'});
 const icon=n=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[n]||paths.file}</svg>`;
 const library=[...(window.cogniaAssessmentForms||[]),...(window.cogniaAssessmentTemplates||[])].map(f=>({id:f.id,title:f.title,grade:f.grade,subject:f.subject,standard:f.standard,topicIcon:f.topicIcon,template:(window.cogniaAssessmentTemplates||[]).includes(f),description:{fractions:'Assess learners’ understanding of adding and subtracting fractions with unlike denominators.',algebra:'Check understanding of expressions, equations and foundational algebra.',reading:'Review reading comprehension, evidence and understanding of a text.',shapes:'Explore shapes, their attributes and geometric reasoning.'}[f.id]||f.description||'Review understanding with this ready-to-use assessment.',tests:[f]}));
 const fractions=library.find(assessment=>assessment.id==='fractions');
 // 2 Dec: the three Fractions check tests come from window.cogniaFractionsTests (assessment-library-data.js), shared with the Choose from library modal so both count the same tests and items.
 if(fractions)fractions.tests=window.cogniaFractionsTests?.(fractions.tests[0])||fractions.tests;
 const params=new URLSearchParams(location.search);
 let calendarMonth=null;let libraryGrade='',librarySubject='',libraryStandard='',scheduledDate='';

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
 let active='mine',term='',status=params.get('view')==='completed'?'completed':'scheduled',selected=library[0]?.id,ownRows=[];
 const plural=(n,w)=>n+' '+w+(n===1?'':'s');
 const date=v=>{if(!v)return 'Not scheduled';const d=v instanceof Date?v:new Date(v);return Number.isNaN(d.getTime())?'Not scheduled':new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric'}).format(d)};
 function calendarModel(event){
  const form=(window.cogniaAssessmentForms||[]).find(f=>f.title===event.title);
  const items=form?.items||form?.questions||[];
  const questions=event.questions||(event.id==='fractions-check'?[...items.slice(0,3),...items.filter(q=>q.type==='Extended text').slice(0,1)]:items);
  const model=window.capOverviewCalendar.assessment({...event,questions});
  model.tests[0].subject=event.subject||form?.subject||model.tests[0].subject;
  model.tests[0].standard=event.standard||form?.standard||model.tests[0].standard;
  return model;
 }
 function assessments(){
  const rows=read('cogniaAssessmentArchiveV1',[]).filter(e=>e.model?.tests?.length).map(e=>({id:e.id,title:e.title||e.model.title,grade:e.model.tests[0].grade,tests:e.model.tests,status:e.status==='assigned'?'scheduled':e.status,entry:e,classLabel:e.classLabel||e.delivery?.className,date:e.status==='assigned'?e.delivery?.sessions?.[0]?.opens:null,session:e.status==='assigned'?e.delivery?.sessions?.[0]?.name:null,learners:e.status==='assigned'?(e.delivery?.recipients?.length||0):0}));
  const cal=window.capOverviewCalendar;
    if(cal)for(const event of cal.events.filter(e=>['check','review','pending'].includes(e.status))){
   if(rows.some(r=>r.title===event.title&&r.status!=='draft'))continue;
   rows.push({id:'calendar-'+event.id,title:event.title,grade:event.grade,tests:calendarModel(event).tests,status:event.status==='check'?'completed':'scheduled',event,classLabel:event.classLabel,date:cal.date(event),session:'Session 1',learners:event.learnerCount||event.scores?.length||6,href:event.status==='check'?cal.results.href(event):'CAP-T09-ConfirmAssignment.dc.html?view=assigned&calendarEvent='+encodeURIComponent(event.id)});
  }return rows.filter(row=>!read(removedKey,[]).includes(row.id));
 }
 const search=(id,label)=>`<div class="search search-md" role="search">${icon('search').replace('class="icon"','class="search-icon"')}<input class="input search-input" id="${id}" type="search" aria-label="${label}" placeholder="${label}" autocomplete="off"></div>`;
 const page=document.querySelector('main>.page');if(!page)return;page.className='page assessments-workspace';
 if(params.has('savedAssessment')){const row=assessments().find(row=>row.id===params.get('savedAssessment')&&['scheduled','completed'].includes(row.status));renderLibraryDetail(row?{...row,subject:row.tests[0]?.subject||'',grade:row.grade}:null,row||null);return;}
 if(params.has('assessment')){renderLibraryDetail(library.find(assessment=>assessment.id===params.get('assessment')));return;}
 page.innerHTML=`<header class="assessments-page-heading tests-page-heading"><div class="tests-heading-title"><h1 class="text-heading font-semibold">Assessments</h1><span class="badge badge-destructive assessment-wip-badge"><span class="assessment-wip-dot" aria-hidden="true"></span>In progress</span><span class="sr-only" id="assessment-total"></span></div></header>
 <section class="assessments-panel" id="assessment-panel-mine" role="region" aria-label="Assessments"><div class="assessments-panel-content"><div class="assessments-toolbar"><span class="select-wrap"><select class="select select-md" aria-label="Assessment status" id="assessment-status"><option value="scheduled">Scheduled</option><option value="completed">Completed</option></select></span></div><div class="item-group item-group-striped" id="assessment-cards"></div><div id="assessment-empty" class="empty-state" role="status" hidden><span class="empty-media">${icon('search')}</span><p class="empty-title">No assessments match</p><p>Choose another date or adjust your filters.</p><button class="btn btn-outline" data-clear>Clear filters</button></div></div></section>
 <section class="assessments-panel" id="assessment-panel-library" role="region" aria-label="Assessment library" hidden><div class="assessments-panel-content"><div class="assessment-card-grid" id="assessment-library-list"></div></div></section>`;
 const $=s=>page.querySelector(s);
 const sourceToolbar=document.createElement('div');
 sourceToolbar.className='assessments-source-toolbar';
 // 4 Dec: the filtered count left the toolbar; the total sits by the page title (#assessment-total).
 page.querySelector('.assessments-page-heading').after(sourceToolbar);
 const mineFilters=page.querySelector('.assessments-toolbar'); const statusSelect=mineFilters.querySelector('select'); statusSelect.parentElement.hidden=true; const tabs=document.createElement('div');tabs.className='tabs-list assessment-source-switcher od-cal-view';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Assessment status');tabs.innerHTML='<button class="tab" role="tab" type="button" data-status="scheduled">Scheduled</button><button class="tab" role="tab" type="button" data-status="completed">Completed</button>';sourceToolbar.append(tabs);tabs.onclick=e=>{const b=e.target.closest('[data-status]');if(!b)return;status=b.dataset.status;scheduledDate='';const u=new URL(location.href);u.searchParams.set('view',status);history.replaceState(null,'',u);drawMine();};
 sourceToolbar.append(mineFilters);
 const libraryFilters=document.createElement('div');
 libraryFilters.className='assessments-library-toolbar';
 // 4 Dec: no search on My assessments; the Status select takes its place on the right of the toolbar.
 const filterControl=document.createElement('div');filterControl.className='popover-wrap popover-end';
 const standardsOf=t=>[...new Set([t.standard,...(t.questions||t.items||[]).map(q=>q.std||q.standard)].filter(Boolean))];
 const subjectOf=t=>/english|ela|language arts/i.test(t.subject||'')?'English language arts':t.subject||'';
 const filterFields=[['subject','Subject'],['grade','Grade level'],['standard','Standard']];
 function testMatches(t,row,ignore=''){
  return (ignore==='grade'||!libraryGrade||String(t.grade||row.grade)===libraryGrade)&&(ignore==='subject'||!librarySubject||subjectOf(t)===librarySubject)&&(ignore==='standard'||!libraryStandard||standardsOf(t).includes(libraryStandard));
 }
 function matchesFilters(row){return row.tests.some(t=>testMatches(t,row));}
 filterControl.innerHTML='<div class="assessment-filter-fields" id="assessment-library-filters" aria-label="Filter assessments">'+filterFields.map(([key,label])=>'<div class="field"><label class="sr-only" for="library-filter-'+key+'">'+label+'</label><span class="select-wrap"><select class="select select-md" id="library-filter-'+key+'" data-library-filter="'+key+'"></select></span></div>').join('')+'<button class="btn btn-ghost btn-sm" type="button" data-reset-library-filters hidden>Clear filters</button></div>';
 function syncFilters(){
  const state={grade:libraryGrade,subject:librarySubject,standard:libraryStandard};
  for(const [key] of filterFields){
   const values=ownRows.flatMap(row=>row.tests.filter(t=>key==='subject'||testMatches(t,row,key)).flatMap(t=>key==='subject'?[subjectOf(t)]:key==='grade'?[String(t.grade||row.grade||'')]:standardsOf(t)));
   const options=[...new Set([...values,state[key]].filter(Boolean))].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
   const select=filterControl.querySelector('[data-library-filter="'+key+'"]');
   select.innerHTML='<option value="">All '+(key==='grade'?'grades':key==='subject'?'subjects':'standards')+'</option>'+options.map(v=>'<option value="'+esc(v)+'">'+(key==='grade'?'Grade ':'')+esc(v)+'</option>').join('');
   select.value=state[key];
  }
  filterControl.querySelector('[data-reset-library-filters]').hidden=!(libraryGrade||librarySubject||libraryStandard);
 }
  libraryFilters.append(filterControl);
 /* 30 Nov: under the title, the tabs with Create assessment on the right; below them search and filter on the left,
    then the status filter (My assessments) or the subject filter (Assessment library) on the right. */
 // 30 Nov (later): as on Tests, Create assessment sits by the title; the tabs on the left and, on the right, the status
 // filter (My assessments), search and the filter popover, which holds grade, subject and standard.
 const toolbarEnd=document.createElement('div');toolbarEnd.className='tests-toolbar-end assessments-toolbar-end';
 toolbarEnd.append(mineFilters);sourceToolbar.append(toolbarEnd);sourceToolbar.append(filterControl);
 // 14 Dec: sort order sits after the filters, behind a divider.
 let sortDir='asc';const sortControl=document.createElement('div');sortControl.className='as-sort';sortControl.innerHTML='<span class="as-sort-divider" aria-hidden="true"></span>'+icon('sort')+'<span class="select-wrap"><select class="select select-md" aria-label="Sort assessments" data-sort><option value="asc">Earliest first</option><option value="desc">Latest first</option></select></span>';sourceToolbar.append(sortControl);sortControl.querySelector('select').onchange=e=>{sortDir=e.target.value;drawMine();};
 const calendar=document.createElement("section");calendar.className="card assessment-mini-calendar";calendar.setAttribute('aria-label','Assessment calendar');
 calendar.innerHTML='<div class="assessment-calendar-content"><div class="assessment-calendar-nav"><h2 class="text-body-base font-semibold" data-month-label></h2><div class="row"><button class="btn btn-ghost btn-sm" data-date="">All dates</button><button class="btn btn-ghost btn-icon" data-month="-1" aria-label="Previous month">'+icon('left')+'</button><button class="btn btn-ghost btn-icon" data-month="1" aria-label="Next month">'+icon('right')+'</button></div></div><div class="assessment-calendar-grid" data-calendar-grid></div><div class="assessment-calendar-legend"><span><i class="assessment-date-dot is-scheduled"></i>Scheduled</span><span><i class="assessment-date-dot is-completed"></i>Completed</span></div><div class="separator as-upnext-sep" role="none"></div><div class="as-upnext" data-upnext></div></div>';
 const split=document.createElement("div");split.className="cap-assessment-split";sourceToolbar.after(split);split.append(calendar,$("#assessment-panel-mine"));
 const listingHeading=document.createElement('div');listingHeading.className='assessment-list-heading';listingHeading.innerHTML='<h2 class="text-body-base font-semibold" data-list-title></h2><span class="text-body-small text-muted-foreground" data-list-count aria-live="polite"></span>';
 $('#assessment-panel-mine .assessments-panel-content').prepend(listingHeading);
 $('#assessment-cards').className='assessment-compact-cards';
 calendar.onclick=e=>{const nav=e.target.closest('[data-month]');if(nav){calendarMonth.setMonth(calendarMonth.getMonth()+Number(nav.dataset.month));drawMine();return;}const day=e.target.closest('[data-date]');if(day){scheduledDate=day.dataset.date;const matching=ownRows.filter(r=>date(r.date)===scheduledDate&&matchesFilters(r));if(matching.length&&!matching.some(r=>r.status===status))status=matching[0].status;const u=new URL(location.href);u.searchParams.set('view',status);history.replaceState(null,'',u);drawMine();}};
  filterControl.addEventListener('change',event=>{
  const key=event.target.dataset.libraryFilter;
  if(key==='grade'){libraryGrade=event.target.value;libraryStandard='';}
  if(key==='subject'){librarySubject=event.target.value;libraryGrade=libraryStandard='';}
  if(key==='standard')libraryStandard=event.target.value;scheduledDate='';
  draw();
 });
 filterControl.querySelector('[data-reset-library-filters]').onclick=()=>{
  libraryGrade=librarySubject=libraryStandard='';scheduledDate='';
  filterControl.querySelectorAll('select').forEach(select=>{select.value='';});draw();
 };
 function setTab(){active='mine';$('#assessment-panel-mine').hidden=false;$('#assessment-panel-library').hidden=true;const u=new URL(location.href);u.searchParams.set('view',status);history.replaceState(null,'',u);draw()}
 function openAssessment(row){if(!row)return;if(row.entry&&window.capOpenSaved)return window.capOpenSaved(row.id);if(row.event)localStorage.setItem('cogniaScheduledAssessmentTests',JSON.stringify(calendarModel(row.event)));location.href=row.href||'CAP-T06-Review.dc.html'}
 function modal(title,body,trigger){const d=document.createElement('dialog');d.className='dialog assessment-preview-dialog';d.setAttribute('aria-label',title);d.innerHTML=`<div class="dialog-header"><h2 class="dialog-title">${esc(title)}</h2><button class="btn btn-ghost btn-icon dialog-close" aria-label="Close preview">${icon('close')}</button></div><div class="dialog-body">${body}</div>`;page.append(d);d.querySelector('.dialog-close').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>{d.remove();trigger?.focus()});d.showModal();return d}
 function preview(test,trigger){let index=0;const questions=test.questions||test.items||[],d=modal(test.title,'<div data-question></div>',trigger),footer=document.createElement('div');footer.className='dialog-footer';footer.innerHTML=`<button class="btn btn-outline" data-prev>${icon('left')}Previous</button><span class="text-body-small text-muted-foreground" data-position aria-live="polite"></span><button class="btn" data-next>Next${icon('right').replace('class="icon"','')}</button>`;d.append(footer);
  function drawQuestion(){const q=questions[index];d.querySelector('[data-question]').innerHTML=q?`<div class="assessment-question-heading"><h3 class="text-body-base font-semibold">${esc(q.stem)}</h3></div><div class="item-group assessment-preview-options">${(q.options||[]).map((o,i)=>`<div class="item item-outline"><span class="badge badge-secondary">${String.fromCharCode(65+i)}</span><span class="text-body-base">${esc(o)}</span></div>`).join('')||`<div class="item item-muted"><p class="text-body-small">${q.type==='Extended text'?'Learners write an extended response.':'Learners enter their answer.'}</p></div>`}</div>`:'<p>No items in this test yet.</p>';d.querySelector('[data-position]').textContent=questions.length?'Item '+(index+1)+' of '+questions.length:'No items';d.querySelector('[data-prev]').disabled=index===0;d.querySelector('[data-next]').disabled=index>=questions.length-1}
  d.querySelector('[data-prev]').onclick=()=>{index--;drawQuestion()};d.querySelector('[data-next]').onclick=()=>{index++;drawQuestion()};drawQuestion();
 }

 const statusLabel=row=>({draft:'Draft',scheduled:'Scheduled',completed:'Completed',banked:'Banked'}[row.status]||row.status);
 function draftProgress(row){
  const hasItems=row.tests.some(test=>(test.questions||test.items||[]).length);
  const savedStep=row.entry?.step;
  const step=Math.max(0,Math.min(4,savedStep!=null&&Number.isFinite(Number(savedStep))?Number(savedStep):(hasItems?1:0)));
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
 // 30 Nov (later): cards in the Tests style. A topic icon tile, the title with grade and subject under it, then the details.
 const topicIcons=window.cogniaTopicIcons||{};
 const subjectIcon=subject=>/english/i.test(subject||'')?topicIcons.book:topicIcons.calculator;
 const sourceForms=[...(window.cogniaAssessmentForms||[]),...(window.cogniaAssessmentTemplates||[])];
 const topicOf=a=>{const t=a.tests?.[0]||{},f=sourceForms.find(f=>f.id===a.id||f.id===t.libraryForm||f.id===t.id||f.title===t.title);return topicIcons[a.topicIcon||f?.topicIcon]||subjectIcon(a.subject||t.subject);};
 const cardHead=(a,title,context,badge='')=>`<div class="tests-card-head"><span class="item-media item-media-icon tests-card-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${topicOf(a)}</svg></span><div class="tests-card-title"><h2 class="text-body-base font-semibold" title="${esc(title)}">${esc(title)}</h2><p class="text-body-small text-muted-foreground">${esc(context)}</p></div>${badge}</div>`;
// 2 Dec: My assessments cards have no topic icon tile.
 const cardHeadPlain=(title,context)=>`<div class="tests-card-head"><div class="tests-card-title"><h2 class="text-body-base font-semibold" title="${esc(title)}">${esc(title)}</h2><p class="text-body-small text-muted-foreground">${esc(context)}</p></div></div>`;
 const backCard='<span class="card assessment-card-back" aria-hidden="true"><span class="card-content"></span></span>';
 function libraryCard(a){
  // 2 Dec: the same card component as Create assessment > Choose from library (title, grade and subject, tests, items, standard).
  const shared=window.capAssessmentSetup?.libraryCardMarkup;
  if(shared)return backCard+shared({...a,tests:a.tests||[a],testCount:(a.tests||[a]).length});
  const tests=a.tests||[],items=tests.reduce((t,test)=>t+(test.questions||test.items||[]).length,0),standard=a.standard||tests[0]?.standard;
  const description=a.description||tests[0]?.description||'';
  return `${backCard}<article class="card tests-card assessment-summary-card"><div class="card-content tests-card-body">${cardHead(a,a.title,'Grade '+a.grade+' '+a.subject)}${description?`<p class="text-body-base text-muted-foreground tests-card-description">${esc(description)}</p>`:''}<div class="tests-card-footer"><span class="assessment-card-facts"><span class="text-body-small font-semibold assessment-table-fact">${icon('file')}${plural(tests.length,'test')}</span><span class="text-body-small font-semibold assessment-table-fact">${icon('listRows')}${plural(items,'item')}</span></span>${standard?`<span class="badge badge-secondary" title="Standard">${esc(standard)}</span>`:''}</div></div></article>`;
 }
 function progressMarkup(row){
  const progress=draftProgress(row);
  const current=progress.step+1;
  return `<div class="assessment-card-progress"><div class="assessment-progress-segments" role="progressbar" aria-label="Assessment setup progress" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${current}" aria-valuetext="Step ${current} of 5: ${progress.label}">${Array.from({length:5},(_,index)=>`<div class="progress" aria-hidden="true" style="--value:${index<current?100:0}%"><div class="progress-indicator"></div></div>`).join('')}</div><div class="progress-label assessment-progress-caption"><span class="font-semibold">${current} / 5</span><span class="separator separator-vertical" role="separator" aria-orientation="vertical"></span><span class="text-body-small">${progress.label}</span></div></div>`;
 }
 function timeRange(row){const hm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');if(row.event&&Number.isFinite(row.event.start))return hm(row.event.start)+(Number.isFinite(row.event.end)?' – '+hm(row.event.end):'');const d=row.date&&new Date(row.date);return d&&!Number.isNaN(d.getTime())&&/T\d/.test(String(row.date))?hm(d.getHours()*60+d.getMinutes()):'';}
 function drawMine(){
  ownRows=assessments().filter(row=>['scheduled','completed'].includes(row.status));
  syncFilters();
  const filtered=ownRows.filter(matchesFilters), dated=filtered.filter(r=>r.date&&!Number.isNaN(new Date(r.date).getTime()));
  if(!calendarMonth){const first=dated.find(r=>r.status==='scheduled')||dated[0];const d=first?new Date(first.date):new Date();calendarMonth=new Date(d.getFullYear(),d.getMonth(),1);}
  const year=calendarMonth.getFullYear(),month=calendarMonth.getMonth(),offset=(new Date(year,month,1).getDay()+6)%7,last=new Date(year,month+1,0).getDate();
  calendar.querySelector('[data-month-label]').textContent=calendarMonth.toLocaleDateString('en-GB',{month:'long',year:'numeric'});
  calendar.querySelector('[data-date=""]').setAttribute('aria-pressed',String(!scheduledDate));
  calendar.querySelector('[data-calendar-grid]').innerHTML=['Mo','Tu','We','Th','Fr','Sa','Su'].map((d,i)=>'<span class="assessment-calendar-weekday'+(i>4?' is-weekend':'')+'">'+d+'</span>').join('')+Array.from({length:offset},()=>'<span aria-hidden="true"></span>').join('')+Array.from({length:last},(_,i)=>{
   const d=new Date(year,month,i+1),label=date(d),events=dated.filter(r=>date(r.date)===label),selectedDay=scheduledDate===label;
   const dayState=events.some(r=>r.status==='scheduled')?' is-scheduled':events.some(r=>r.status==='completed')?' is-completed':'',weekend=(offset+i)%7>4?' is-weekend':'';
   return '<button class="btn btn-ghost assessment-calendar-day'+dayState+weekend+'" type="button" data-date="'+esc(label)+'" aria-pressed="'+selectedDay+'" aria-label="'+esc(label+', '+events.length+' assessments')+'"><span>'+(i+1)+'</span><span class="assessment-date-indicators" aria-hidden="true">'+(events.some(r=>r.status==='scheduled')?'<i class="assessment-date-dot is-scheduled"></i>':'')+(events.some(r=>r.status==='completed')?'<i class="assessment-date-dot is-completed"></i>':'')+'</span></button>';
  }).join('');
  const rows=filtered.filter(row=>(!scheduledDate||date(row.date)===scheduledDate)&&row.status===status).sort((a,b)=>(sortDir==='asc'?1:-1)*(new Date(a.date)-new Date(b.date)));
  // 14 Dec: Up next, the earliest scheduled assessment in the current filters.
  const next=filtered.filter(r=>r.status==='scheduled'&&r.date).sort((a,b)=>new Date(a.date)-new Date(b.date))[0];
  calendar.querySelector('[data-upnext]').innerHTML=next?'<div class="as-upnext-head"><h3 class="text-body-small font-semibold">Up next</h3><span class="text-body-small text-muted-foreground">'+esc(new Date(next.date).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}))+'</span></div><a class="as-upnext-row" href="CAP-T03-Assessments.dc.html?view=mine&amp;savedAssessment='+encodeURIComponent(next.id)+'" data-assessment-card="'+esc(next.id)+'"><span class="as-upnext-copy"><span class="text-body-small font-semibold">'+esc(next.title)+'</span><span class="text-body-small text-muted-foreground"><span>'+esc(timeRange(next))+'</span><span>'+esc(next.classLabel||'Grade '+next.grade)+'</span></span></span>'+icon('right')+'</a>':'';
  listingHeading.hidden=!scheduledDate;
  $('#assessment-total').textContent=plural(ownRows.length,'total assessment');
  $('#assessment-empty').hidden=!!rows.length;$('#assessment-status').value=status;
  tabs.querySelectorAll('button').forEach(b=>{b.setAttribute('aria-selected',String(b.dataset.status===status));b.innerHTML=(b.dataset.status==='scheduled'?'Scheduled':'Completed')+' <span class="badge badge-secondary as-tab-count">'+filtered.filter(r=>r.status===b.dataset.status).length+'</span>';});
  $('[data-list-title]').textContent=scheduledDate||(status==='scheduled'?'Scheduled assessments':'Completed assessments');
  $('[data-list-count]').textContent=plural(rows.length,'assessment');
  $('#assessment-cards').innerHTML=rows.map(row=>{
   const tone=row.status==='completed'?'success':'info',subjects=[...new Set(row.tests.map(subjectOf).filter(Boolean))],standards=[...new Set(row.tests.flatMap(standardsOf))];
   const d=row.date?new Date(row.date):null,ela=subjects.some(v=>/english/i.test(v)),shown=Math.min(6,row.learners||0),faces='<span class="as-faces" aria-hidden="true">'+Array.from({length:shown},(_,i)=>'<span class="as-portrait"><img src="assets/overview-first-use/portrait'+(i+1)+'.png" alt=""></span>').join('')+(row.learners?'<span class="as-more">'+row.learners+'</span>':'')+'</span>';
   // 14 Dec: date tile, subject and title, time and test count, then class and learners (designer's mock-up).
   return '<a class="card card-link assessment-compact-card as-card" href="CAP-T03-Assessments.dc.html?view=mine&amp;savedAssessment='+encodeURIComponent(row.id)+'" data-assessment-card="'+esc(row.id)+'" aria-label="View '+esc(row.title)+', '+statusLabel(row)+(row.learners?', '+plural(row.learners,'learner'):'')+'">'+
   '<div class="as-card-top"><span class="as-date-tile'+(row.status==='completed'?' is-completed':ela?' is-ela':'')+'" aria-hidden="true"><span>'+(d?esc(d.toLocaleDateString('en-US',{month:'short'}).toUpperCase()):'')+'</span><strong>'+(d?String(d.getDate()).padStart(2,'0'):'')+'</strong></span>'+
   '<span class="as-card-heading"><span class="text-body-small text-muted-foreground">'+esc(subjects.join(', ')||'Assessment')+'</span><h3 class="text-body-base font-semibold">'+esc(row.title)+'</h3></span><span class="as-arrow" aria-hidden="true">'+icon('eye')+'</span></div>'+
   '<div class="as-card-meta text-body-small">'+(timeRange(row)?'<span>'+icon('clock')+esc(timeRange(row))+'</span><span class="as-divider" aria-hidden="true"></span>':'')+'<span>'+icon('layers')+plural(row.tests.length,'test')+'</span>'+(row.status==='completed'?'<span class="badge badge-success">Completed</span>':'')+'</div>'+
   '<div class="separator" role="none"></div><div class="as-card-foot text-body-small"><span>'+icon('cap')+esc(row.classLabel||'Grade '+row.grade)+'</span>'+(row.learners?'<span class="as-learners">'+faces+'</span>':'')+'</div></a>';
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
 function resumeDraft(row){
  const step=draftProgress(row).step,test=row.tests.find(test=>test.id===row.entry?.model?.active)||row.tests[0];
  const target=['CAP-T04-Setup.dc.html',test?.page||'CAP-T05-Questions.dc.html','CAP-T06-Review.dc.html?stage=details','CAP-T08-AudienceDelivery.dc.html','CAP-T09-ConfirmAssignment.dc.html'][step];
  if(window.capOpenSaved&&row.entry){window.capOpenSaved(row.id,()=>{if(row.entry.delivery)localStorage.setItem('cogniaDeliverySessions',JSON.stringify(row.entry.delivery));location.assign(target);});return;}
  openAssessment(row);
 }
 function resultEvent(row){return row.event||(window.capOverviewCalendar?.events||[]).find(event=>row.tests.some(test=>test.id==='calendar-'+event.id));}
 // 4 Dec: Scheduled cards open Overview's scheduled preview (window.capScheduledPreview, overview-dashboard.js).
 // A row that matches a calendar event passes that event; a saved assignment is mapped into the same shape.
 function scheduledEvent(row){
  const event=resultEvent(row);
  if(event)return {...event,status:'pending'};
  const tests=row.tests||[],session=row.entry?.delivery?.sessions?.[0]||{};
  const at=v=>{const d=v?new Date(v):null;return d&&!Number.isNaN(d.getTime())?d:null;},minutes=d=>d.getHours()*60+d.getMinutes();
  const opens=at(session.opens||row.date),due=at(session.due),sameDay=opens&&due&&opens.toDateString()===due.toDateString();
  return {id:row.id,title:row.title,classLabel:row.classLabel||'Grade '+row.grade,subject:tests[0]?.subject,type:tests[0]?.assessmentType||'Formative',date:opens||window.capOverviewCalendar?.today||new Date(),start:opens?minutes(opens):540,end:sameDay?minutes(due):NaN,questions:tests.flatMap(test=>test.questions||test.items||[]),testCount:tests.length,standards:tests.map(test=>test.standard),learnerCount:row.learners||undefined,href:'CAP-T03-Assessments.dc.html?view=mine&savedAssessment='+encodeURIComponent(row.id)};
 }
 function showAssessment(row,trigger){
  if(!row)return;
  if(row.status==='completed'){location.assign('CAP-T13-Results.dc.html?'+new URLSearchParams({user:'existing',class:row.classLabel||'Grade '+row.grade}).toString());return;}if(row.status==='draft'){resumeDraft(row);return;}
  if(row.status==='scheduled'){if(window.capScheduledPreview)window.capScheduledPreview(scheduledEvent(row),trigger);else openAssessment(row);return;}
  const completed=row.status==='completed',delivery=row.entry?.delivery||{},event=resultEvent(row),tests=row.tests||[];
  const sessions=delivery.sessions?.length?delivery.sessions:row.event?[{name:row.session||'Session 1',opens:calendarDate(row.event)+'T'+time(row.event.start),due:calendarDate(row.event)+'T'+time(row.event.end),count:row.learners}]:[];
  function calendarDate(event){const day=window.capOverviewCalendar.date(event);return [day.getFullYear(),String(day.getMonth()+1).padStart(2,'0'),String(day.getDate()).padStart(2,'0')].join('-');}
  function time(minutes){return Number.isFinite(minutes)?String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0'):'';}
  const recipientIds=[...new Set(sessions.flatMap(session=>delivery.allocationVersion===1?session.recipients||[]:delivery.recipients||[]))];
  const learnerCount=recipientIds.length||row.learners||0;
  const metric=(name,value,label)=>'<div class="card card-ghost confirm-metric-card"><div class="card-content confirm-metric"><span class="item-media item-media-icon confirm-metric-icon">'+icon(name)+'</span><div><strong class="text-heading font-semibold">'+esc(value)+'</strong><span class="text-body-base">'+esc(label)+'</span></div></div></div>';
  const divider='<span class="separator separator-vertical confirm-stat-divider" role="separator" aria-orientation="vertical"></span>';
  const maximum=(event?.questions||[]).reduce((sum,q)=>sum+Number(q.marks??q.points??1),0);
  const scores=(event?.scores||[]).map(([name,marks])=>{const graded=maximum>0&&Array.isArray(marks)&&marks.length===event.questions.length&&marks.every(mark=>typeof mark==='number'&&Number.isFinite(mark));const total=graded?marks.reduce((sum,n)=>sum+n,0):null;return {name,total,percent:graded?Math.round(total/maximum*100):null};});
  const graded=scores.filter(score=>score.percent!==null),average=graded.length?Math.round(graded.reduce((sum,score)=>sum+score.total,0)/(graded.length*maximum)*100):null;
  const tone=percent=>percent>=70?'success':percent>=50?'warning':'destructive';
  const results=graded.length?'<div class="assessment-results-metrics">'+metric('star',average+'%','Class average')+metric('users',graded.length,'Graded learners')+metric('check',Math.max(...graded.map(score=>score.percent))+'%','Highest score')+'</div><div class="table-wrap"><table class="table"><caption class="sr-only">Learner results</caption><thead><tr><th scope="col">Learner</th><th scope="col">Score</th><th scope="col">Result</th></tr></thead><tbody>'+scores.map(score=>'<tr><td>'+esc(score.name)+'</td><td>'+(score.total===null?'Not graded':score.total+' / '+maximum)+'</td><td>'+(score.percent===null?'Not graded':'<span class="text-'+tone(score.percent)+'-value font-semibold">'+score.percent+'%</span>')+'</td></tr>').join('')+'</tbody></table></div>':'<div class="empty-state"><h3 class="empty-title">Results are not available yet</h3><p>Scored learner responses will appear here when they are available.</p></div>';
  const body=completed?'<div class="assessment-status-overview"><span class="badge badge-success">Completed</span><div class="confirm-metrics">'+metric('layers',tests.length,tests.length===1?'Test':'Tests')+divider+metric('calendar',sessions.length,sessions.length===1?'Session':'Sessions')+divider+metric('users',learnerCount||scores.length,'Learners')+'</div></div><div class="separator" role="separator"></div><section aria-labelledby="assessment-results-heading"><h3 id="assessment-results-heading" class="text-body-base font-semibold">Assessment results</h3>'+results+'</section>':'';
  const dialog=modal(row.title,body,trigger);dialog.classList.add('assessment-status-dialog','confirm-summary');
  const footer=document.createElement('div');footer.className='dialog-footer';footer.innerHTML='<button class="btn btn-ghost btn-lg" data-close-summary>Close</button>'+(completed&&row.href?'<a class="btn btn-lg" href="'+esc(row.href)+'">View full results'+icon('arrow')+'</a>':'');dialog.append(footer);
  footer.querySelector('[data-close-summary]').onclick=()=>dialog.close();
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
  $('#assessment-library-list').innerHTML=matches.length?matches.map(assessment=>`<a class="card-link card-link-raised card-stack assessment-card-stack" href="CAP-T03-Assessments.dc.html?view=library&amp;assessment=${encodeURIComponent(assessment.id)}" data-library-card="${esc(assessment.id)}" aria-label="Preview ${esc(assessment.title)}">${libraryCard(assessment)}</a>`).join(''):'<div class="empty-state" role="status"><p class="empty-title">No assessments match</p><p>Try another search.</p></div>';
 }
 // 30 Nov: counts for the list view.
 const testItems=test=>test.questions||test.items||[];
 const minutesOf=(items,explicit)=>Number(explicit)>0?Number(explicit):items*2;
 function libraryFacts(a){const tests=a.tests||[];const items=tests.reduce((t,test)=>t+testItems(test).length,0);return {tests:tests.length,items,minutes:minutesOf(items,a.estimatedMinutes??tests[0]?.estimatedMinutes)};}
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
  // 30 Nov (later): an assessment's page is laid out like a test's page. Back arrow, "Assessment" above the title and
  // the main action on the right; a line about the assessment; its tests as tabs, and the chosen test shown exactly as
  // on Tests (highlights, facts and the item card stack).
  const source=[...(window.cogniaAssessmentForms||[]),...(window.cogniaAssessmentTemplates||[])].find(f=>f.id===assessment.id)||{};
  page.className='page assessments-workspace assessment-page tests-detail-page';
  page.innerHTML=`<header class="tests-detail-header assessment-page-header">
   <a class="btn btn-ghost btn-icon tests-detail-back" href="${backHref}" aria-label="Back to assessments">${icon('back').replace('class="icon"','')}</a>
   <div class="assessment-page-titles"><div class="assessment-page-title-row"><h1 class="text-heading font-semibold">${esc(assessment.title)}</h1>${personal?`<span class="badge badge-${statusTone}">${personalStatus}</span>`:''}</div></div>
   <div class="tests-detail-actions">${personal?`<div class="dropdown dropdown-end"><button class="btn btn-ghost btn-icon" type="button" aria-label="Assessment actions" aria-haspopup="menu" aria-expanded="false">${icon('more').replace('class="icon"','')}</button><div class="menu" role="menu" hidden><button class="menu-item menu-item-destructive" role="menuitem" type="button" data-delete-detail>Delete assessment</button></div></div>`:''}<button class="btn" type="button" data-use-detail>${actionLabel}</button></div>
  </header>
  <section class="assessment-page-tests" aria-labelledby="assessment-tests-label">
   <p class="sr-only" id="assessment-tests-label">Tests included</p>
   <div class="tabs-list assessment-source-switcher assessment-page-tabs" role="tablist" aria-labelledby="assessment-tests-label">${tests.map((test,index)=>`<button class="tab" type="button" role="tab" id="assessment-test-tab-${index}" aria-controls="assessment-test-panel" aria-selected="${index===0}" tabindex="${index===0?0:-1}" data-assessment-tab="${index}">${icon('file').replace('class="icon"','')}${esc(test.title)}</button>`).join('')}</div>
  </section>
  <section class="assessment-page-test" id="assessment-test-panel" role="tabpanel" aria-labelledby="assessment-test-tab-0"></section>`;
  const panel=page.querySelector('#assessment-test-panel'),tabs=[...page.querySelectorAll('[data-assessment-tab]')];
  function showTest(index){
   tabs.forEach((tab,k)=>{const on=k===index;tab.setAttribute('aria-selected',String(on));tab.tabIndex=on?0:-1;});
   panel.setAttribute('aria-labelledby','assessment-test-tab-'+index);
   const test=tests[index];if(!test){panel.innerHTML='<div class="empty-state"><p class="empty-title">No tests in this assessment yet</p></div>';return;}
   panel.innerHTML='';
   panel.append(window.capRenderTestBody({...test,questions:items(test)},{layout:'about',id:assessment.id,grade:test.grade||assessment.grade,subject:test.subject||assessment.subject,standard:test.standard||assessment.standard,dok:test.dok||source.dok}));
  }
  tabs.forEach((tab,index)=>{tab.onclick=()=>showTest(index);tab.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(index+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[next].focus();showTest(next);};});
  page.querySelector('[data-use-detail]').onclick=()=>{
   if(!personal){window.capStartLibraryForm(assessment.id,{title:assessment.title,tests:assessment.tests,directAssignment:Boolean(assessment.template)});return;}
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
  showTest(0);
 }
 function draw(){mineFilters.hidden=active!=='mine';active==='mine'?drawMine():drawLibrary()}
 const searchInput=$('#assessment-library-search');if(searchInput)searchInput.oninput=e=>{term=e.target.value.trim().toLowerCase();draw()};$('#assessment-status').onchange=e=>{status=e.target.value;drawMine()};
 page.addEventListener('click',e=>{const libraryCard=e.target.closest('[data-library-card]');if(libraryCard){e.preventDefault();location.assign(libraryCard.href);return;}const card=e.target.closest('[data-assessment-card]');if(card){if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();showAssessment(ownRows.find(row=>row.id===card.dataset.assessmentCard),card);return;}const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-clear')){term='';libraryGrade=librarySubject=libraryStandard='';scheduledDate='';if(searchInput)searchInput.value='';filterControl.querySelectorAll('select').forEach(select=>select.value='');draw()}if(b.dataset.open)openAssessment(ownRows.find(r=>r.id===b.dataset.open));if(b.dataset.tests){const r=ownRows.find(r=>r.id===b.dataset.tests),d=modal(r.title,`<p class="text-body-small text-muted-foreground">${plural(r.tests.length,'test')} in this assessment</p><div class="item-group">${r.tests.map((t,i)=>`<button class="item item-outline al-test" data-included="${i}"><span class="item-media item-media-icon">${icon('file')}</span><span class="item-content"><span class="text-body-base font-semibold">${esc(t.title)}</span><span class="item-description">${plural((t.questions||[]).length,'item')}</span></span><span class="item-actions">${icon('right')}</span></button>`).join('')}</div>`,b);d.querySelectorAll('[data-included]').forEach(button=>button.onclick=()=>preview(r.tests[Number(button.dataset.included)],button))}if(b.dataset.librarySelect){selected=b.dataset.librarySelect;drawLibrary()}if(b.hasAttribute('data-preview-test'))preview(library.find(a=>a.id===selected).tests[Number(b.dataset.previewTest)],b);if(b.dataset.useAssessment)window.capStartLibraryForm(b.dataset.useAssessment)});
 const backAnimations=new WeakMap();
 function highlightBack(card,highlight){
  
  const back=card.querySelector('.assessment-card-back');if(!back)return;
  const previous=getComputedStyle(back).backgroundColor;
  backAnimations.get(back)?.cancel();
  back.style.backgroundColor=highlight?'color-mix(in srgb, var(--accent-400) 45%, var(--card))':'';
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)backAnimations.set(back,back.animate([{backgroundColor:previous},{backgroundColor:getComputedStyle(back).backgroundColor}],{duration:200}));
 }
 for(const type of ['pointerover','pointerout','focusin','focusout'])page.addEventListener(type,event=>{
  const card=event.target.closest('[data-assessment-card],[data-library-card]');if(!card||card.contains(event.relatedTarget))return;
  const entering=type==='pointerover'||type==='focusin';
  highlightBack(card,entering||(type==='pointerout'?card.matches(':focus-visible'):card.matches(':hover')));
 });
 setTab(active);
});
