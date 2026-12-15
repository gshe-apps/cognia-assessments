/* Shared assessment setup dialog for entry screens and the item builder. */
(() => {
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const make=h=>{const w=document.createElement('div');w.innerHTML=h;return w.firstElementChild};
 const college='College and career readiness';
 const libraryPath='Ready-to-use classroom assessments';
 const statePath='Alabama state standards';
 const statePathLabel='State standards';
 const futureStatePath=statePathLabel+' (future release)';
 const itemPage=({subject,grade})=>subject==='English'?'CAP-T05-Reading.dc.html':grade==='8'?'CAP-T05-Algebra.dc.html':'CAP-T05-Questions.dc.html';
 const signature=({title,grade,subject,standard,pathway})=>JSON.stringify({title,grade,subject,standard:standard||'',pathway:pathway||college});
 /* Assessment settings (attempts, results, order, tools, time limit) live in this modal, above Optional settings. */
 const settingDefaults={attempts:'One attempt only',results:'After submission',questionOrder:'As created',optionOrder:'As created',calculator:'Not allowed',calculatorType:'Basic',notes:'Not allowed',limit:'5 minutes'};
 const settingGroups={
  attempts:['Attempts',[['One attempt only','1'],['2 attempts','2'],['3 attempts','3']]],
  questionOrder:['Item order',[['As created','As created'],['Shuffle','Shuffle']]],
  optionOrder:['Answer option order',[['As created','As created'],['Shuffle','Shuffle']]],
  calculator:['Calculator allowed?',[['Allowed','Yes'],['Not allowed','No']]],
  calculatorType:['Which calculator?',[['Basic','Basic'],['Scientific','Scientific'],['Graphing','Graphing']]],
  notes:['Notes allowed?',[['Allowed','Yes'],['Not allowed','No']]],
  limit:['Time limit',[['None','No limit'],['5 minutes','5 min'],['10 minutes','10 min'],['15 minutes','15 min'],['20 minutes','20 min']]]
 };
 const resultOptions=['After submission','After all sessions close','Do not show'];
 // Lucide topic icons (lucide-static 1.84), keyed by the library's topicIcon.
 const TOPIC_ICONS=window.cogniaTopicIcons||{};
 // 1 Dec: the library cards here are the same as on the Assessments screen (assessment-catalogue.js libraryCard):
 // a topic icon tile with the title and grade and subject, the description, then tests, items and the standard.
 function libraryCardMarkup(assessment){
  const svg=paths=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const file=svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>');
  const rows=svg('<path d="M3 5h.01"/><path d="M3 12h.01"/><path d="M3 19h.01"/><path d="M8 5h13"/><path d="M8 12h13"/><path d="M8 19h13"/>');
  const tests=assessment.tests||[assessment],count=assessment.testCount??tests.length;
  const itemCount=tests.reduce((total,test)=>total+(test.questions||test.items||[]).length,0);
  const plural=(n,word)=>n+' '+word+(n===1?'':'s');
  /* 2 Dec: no generated description on the cards; subject, grade and standard are the identifiers (client, 1 Dec). */
  const topic=assessment.topicIcon||tests[0]?.topicIcon;
  const topicPaths=TOPIC_ICONS[topic]||TOPIC_ICONS[/english/i.test(assessment.subject||'')?'book':'calculator'];
  const standard=assessment.standard||tests[0]?.standard;
  /* 2 Dec design: the topic tile and the standard badge share a tint per topic, from existing tokens and badge variants only. */
  const tone={fractions:'success',algebra:'accent','ratio-proportion':'accent',reading:'info',measurement:'info',shapes:'warning','data-graphics':'success','word-problems':'warning'}[assessment.id]||'info';
  const badgeVariant={success:'badge-success',info:'badge-info',warning:'badge-warning',accent:'badge-theme-light'}[tone];
  return `<article class="card tests-card assessment-summary-card"><div class="card-content tests-card-body"><div class="tests-card-head"><div class="tests-card-title"><h2 class="text-body-base font-semibold" title="${esc(assessment.title)}">${esc(assessment.title)}</h2><p class="text-body-small text-muted-foreground tests-card-meta"><span>Grade ${esc(assessment.grade)}</span><span>${esc(assessment.subject)}</span></p></div></div><div class="tests-card-footer"><span class="assessment-card-facts"><span class="text-body-small font-semibold assessment-table-fact">${file}${plural(count,'test')}</span><span class="text-body-small font-semibold assessment-table-fact">${rows}${plural(itemCount,'item')}</span></span>${standard?`<span class="badge ${badgeVariant}" title="Standard">${esc(standard)}</span>`:''}</div></div></article>`;
 }
 function create({host, initial, onSubmit, onClose, onDelete, heading, submitLabel, showSettings=true, showAssessmentTitle=false, allowLibrary=false, asPage=false, onName, onBack, showLibraryChoice=true, entryMode, showIntent=false, followUp=null}) {
  const entryModal=asPage&&Boolean(onName);
  /* 2 Dec: opened from the Create assessment menu, the pop-up is fixed to one path (no toggle): 'scratch' (Create new assessment) or 'library' (Choose from library). */
  const fixedSource=entryModal&&(entryMode==='scratch'||entryMode==='library')?entryMode:'';
  /* Assessment title shows when the first test of a new assessment is created and whenever a test is edited. */
  const forms=window.cogniaAssessmentForms||[];
  const libraryForms=asPage?[...forms,...(window.cogniaAssessmentTemplates||[])]:forms;
  const sampleStandards=[
   ['4.NF.A.1','Equivalent fractions','4'],
   ['4.NF.B.3','Add and subtract like fractions','4'],
   ['5.NF.A.1','Add and subtract unlike fractions','5'],
   ['5.NF.A.2','Fraction word problems','5'],
   ['5.NF.B.4','Multiply fractions','5'],
   ['5.NF.B.6','Fraction multiplication word problems','5']
  ].map(([code,title,grade])=>({code,title,grade,subject:'Mathematics'}));
  const standards=[...sampleStandards,...forms
   .filter(f=>f.standard&&!sampleStandards.some(s=>s.code===f.standard))
   .map(f=>({code:f.standard,title:f.standardLabel||f.title||f.standard,grade:f.grade,subject:f.subject}))];
  const grades=[...new Set([...standards.map(s=>s.grade),initial.grade])].sort((a,b)=>Number(a)-Number(b));
  const artwork=(name)=>`<span class="cap-guide-art" style="--guide-art:url('assets/assessment-guide/${name}.svg')" aria-hidden="true"></span>`;
  const icon=(paths)=>`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const layersIcon=icon('<path d="m12.83 2.18 8.6 3.91a1 1 0 0 1 0 1.82l-8.6 3.91a2 2 0 0 1-1.66 0l-8.6-3.91a1 1 0 0 1 0-1.82l8.6-3.91a2 2 0 0 1 1.66 0Z"/><path d="m2 12 9.17 4.18a2 2 0 0 0 1.66 0L22 12M2 17l9.17 4.18a2 2 0 0 0 1.66 0L22 17"/>');
  const librarySubjectIcons={
   Mathematics:icon('<rect width="16" height="20" x="4" y="2" rx="2" /><line x1="8" x2="16" y1="6" y2="6" /><line x1="16" x2="16" y1="14" y2="18" /><path d="M16 10h.01" /><path d="M12 10h.01" /><path d="M8 10h.01" /><path d="M12 14h.01" /><path d="M8 14h.01" /><path d="M12 18h.01" /><path d="M8 18h.01" />'),
   English:icon('<path d="M12 5v16" /><path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z" />'),
  };
  const choice=key=>{const [label,options]=settingGroups[key];return `<div class="field" role="group" aria-labelledby="cap-set-${key}"><p class="label" id="cap-set-${key}">${label}</p><div class="button-group button-group-segmented">${options.map(([value,text])=>`<button type="button" class="btn btn-ghost btn-sm" data-set="${key}" data-value="${esc(value)}" aria-pressed="false">${esc(text)}</button>`).join('')}</div></div>`};
  const closeButton=()=>`<button class="btn btn-ghost btn-icon dialog-close" type="button" data-close-setup aria-label="Close setup"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button>`;
  const tag=asPage&&!entryModal?'div':'dialog';
  const modal=make(`<${tag} class="${asPage?entryModal?'dialog cap-setup-page cap-create-entry-dialog':'cap-setup-page':'dialog cap-setup-modal'}" aria-labelledby="cap-setup-title">
   <section class="cap-setup-view" data-setup-view="form">
    <div class="cap-setup-heading dialog-header">
     <div class="cap-setup-title-row">
      <h2 class="dialog-title" id="cap-setup-title" tabindex="-1" autofocus>${esc(heading||'Create a new assessment')}</h2>
     </div>
     <div class="cap-setup-header-actions">
      <button class="btn btn-ghost btn-icon" type="button" data-setup-help aria-label="How assessment setup works" title="How assessment setup works" aria-expanded="false" aria-controls="cap-setup-help">
       ${icon('<path d="M12 7v14"/><path d="M3 18V5a1 1 0 0 1 1-1h3a5 5 0 0 1 5 5 5 5 0 0 1 5-5h3a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-4a4 4 0 0 0-4 2 4 4 0 0 0-4-2H4a1 1 0 0 1-1-1Z"/>')}
      </button>
      ${closeButton()}
     </div>
    </div>
    <aside class="item item-muted" id="cap-setup-help" aria-label="How assessment setup works" hidden>
     <p class="text-body-small">An assessment can include one or more tests. You can add another test during review, before assigning the assessment.</p>
    </aside>
    <form class="cap-setup-fields" id="uc-assessment-details" aria-label="Test details" novalidate>
     <div class="field cap-assessment-title" data-assessment-title-field ${showAssessmentTitle?'':'hidden'}>
      <label class="label" for="uc-title">Assessment title <span class="field-error" aria-hidden="true">*</span></label>
      <input class="input" id="uc-title" maxlength="90" required aria-describedby="cap-title-error">
      <p class="field-error" id="cap-title-error" hidden>Enter an assessment title.</p>
     </div>
     ${allowLibrary?`<div class="tabs-list cap-setup-source-tabs" role="tablist" aria-label="How to create your assessment">
      <button type="button" class="tab" role="tab" id="cap-source-scratch" aria-controls="cap-source-scratch-panel" aria-selected="true" data-setup-source="scratch">Create from scratch</button>
      <button type="button" class="tab" role="tab" id="cap-source-library" aria-controls="cap-source-library-panel" aria-selected="false" tabindex="-1" data-setup-source="library">Pick from library</button>
     </div>`:''}
     <section class="cap-test-details-card" id="cap-source-scratch-panel" ${allowLibrary?'role="tabpanel" aria-labelledby="cap-source-scratch"':'aria-labelledby="cap-test-details-title"'}>
      <h3 id="cap-test-details-title" class="label">Test details</h3>
      <div class="cap-setup-columns">
       <div class="field" data-test-name-field>
        <label class="label" for="cap-test-name">Name <span class="field-error" aria-hidden="true">*</span></label>
        <input class="input" id="cap-test-name" maxlength="90" required aria-describedby="cap-test-name-error">
        <p class="field-error" id="cap-test-name-error" hidden>Enter a test name.</p>
       </div>
       <div class="field"><span class="label" id="uc-subject-label">Subject <span class="field-error" aria-hidden="true">*</span></span><div class="multiselect" id="uc-subject" data-placeholder="Select an option"><button type="button" class="select multiselect-trigger" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="uc-subject-label uc-subject-value" aria-describedby="uc-subject-error"><span class="multiselect-value" id="uc-subject-value"></span></button><div class="menu select-menu multiselect-list" role="group" aria-labelledby="uc-subject-label" data-options hidden></div></div><p class="field-error" id="uc-subject-error" hidden>Choose at least one subject.</p></div>
      </div>
      <div class="cap-setup-columns">
       <div class="field"><span class="label" id="uc-grade-label">Grade level <span class="field-error" aria-hidden="true">*</span></span><div class="multiselect" id="uc-grade" data-placeholder="Select an option"><button type="button" class="select multiselect-trigger" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="uc-grade-label uc-grade-value" aria-describedby="uc-grade-error"><span class="multiselect-value" id="uc-grade-value"></span></button><div class="menu select-menu multiselect-list" role="group" aria-labelledby="uc-grade-label" data-options hidden></div></div><p class="field-error" id="uc-grade-error" hidden>Choose at least one grade level.</p></div>
       <div class="field">
        <label class="label" for="uc-pathway">Pathway</label>
        <span class="select-wrap"><select class="select" id="uc-pathway"><option>${college}</option><option>${libraryPath}</option><option value="${statePath}" disabled>${futureStatePath}</option></select></span>
       </div>
      </div>
      <div class="field">
       <div class="cap-setup-label-row"><label class="label" for="cap-standard-select">Standard</label><button class="cap-setup-link" type="button" data-about-standard aria-label="About this standard" title="About this standard" hidden>${icon('<circle cx="12" cy="12" r="10"/><path d="M12 11v5m0-8h.01"/>')}</button></div>
       <span class="select-wrap"><select class="select" id="cap-standard-select"></select></span>
      </div>
      <div class="field" data-setup-bank-field><span class="label" id="cap-setup-bank-label">Bank</span><div class="multiselect" id="cap-setup-bank" data-placeholder="All banks"><button type="button" class="select multiselect-trigger" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="cap-setup-bank-label cap-setup-bank-value"><span class="multiselect-value" id="cap-setup-bank-value"></span></button><div class="menu select-menu multiselect-list" role="group" aria-labelledby="cap-setup-bank-label" data-options hidden></div></div></div>
     </section>
     ${allowLibrary?`<section class="cap-setup-library" id="cap-source-library-panel" role="tabpanel" aria-labelledby="cap-source-library" hidden>
      <div class="field"><label class="sr-only" for="cap-setup-library-search">Search tests</label><input type="search" class="input" id="cap-setup-library-search" placeholder="Search tests"></div>
      <div class="cap-setup-library-list" role="radiogroup" aria-label="Ready-to-use tests">
       ${forms.map(f=>`<label class="item card cap-setup-library-choice" aria-current="false" data-library-search="${esc([f.title,f.subject,'Grade '+f.grade].join(' ').toLowerCase())}"><span class="item-media icon-accent">${librarySubjectIcons[f.subject]||librarySubjectIcons.Mathematics}</span><span class="item-content"><span class="text-body-base font-semibold">${esc(f.title)}</span><span class="item-description">Grade ${esc(f.grade)} ${esc(f.subject)}, ${(f.questions||[]).length} items</span></span><span class="item-actions"><input class="radio" type="radio" name="cap-library-test" value="${esc(f.id)}"></span></label>`).join('')}
      </div>
      <p class="text-body-small text-muted-foreground" data-library-no-results role="status" hidden>No tests match. Try another search.</p>
      <p class="field-error" data-library-error role="alert" hidden>Select a test from the library.</p>
     </section>`:''}
     <details class="cap-settings-disclosure">
      <summary class="item"><span class="item-content text-body-base font-semibold">Quick settings</span>
       <span class="btn btn-ghost btn-icon btn-sm" aria-hidden="true">${icon('<path d="M5 12h14"/><path class="cap-settings-plus" d="M12 5v14"/>')}</span></summary>
      <div class="cap-settings-content">
       <div class="card cap-settings-panels" ${showSettings?'':'hidden'}>
        <section class="cap-setup-settings" aria-labelledby="cap-setup-settings-title">
         <h4 class="card-title" id="cap-setup-settings-title">Assessment setup</h4>
          ${choice('attempts')}
          <fieldset class="field cap-setup-radios"><legend class="label">Show results to learners</legend>${resultOptions.map(v=>`<label class="check"><input type="radio" class="radio" name="cap-results" value="${esc(v)}"> ${esc(v)}</label>`).join('')}</fieldset>
          ${choice('limit')}
        </section>
        <section class="cap-setup-settings cap-additional-settings" aria-labelledby="cap-other-settings-title">
         <h4 class="card-title" id="cap-other-settings-title">Additional settings</h4>
         ${choice('questionOrder')}
         ${choice('optionOrder')}
         ${choice('calculator')}
         <div data-calc-type hidden>${choice('calculatorType')}</div>
         ${choice('notes')}
        </section>
       </div>
       <div class="cap-setup-optional-fields">
        <div class="field"><label class="label" for="cap-description">Description</label><textarea class="textarea" id="cap-description" rows="3" placeholder="Type here"></textarea></div>
        <div class="field"><label class="label" for="cap-resource">Resource link</label><input class="input" id="cap-resource" type="url" placeholder="https://…"></div>
        <div class="field"><label class="label" for="cap-notes">Additional notes</label><textarea class="textarea" id="cap-notes" rows="3" placeholder="Type here"></textarea></div>
       </div>
      </div>
     </details>
    </form>
    <div class="cap-setup-buttons dialog-footer">
     ${onDelete?'<button class="btn btn-outline btn-lg is-destructive cap-setup-delete" type="button" data-delete-setup>Delete test</button>':''}
     ${entryModal?'':'<button class="btn btn-ghost btn-lg" type="button" data-close-setup>Cancel</button>'}
     <p class="field-error cap-setup-cta-error" data-cta-error role="alert" hidden>Select an assessment first.</p>
     <button class="btn btn-lg" type="submit" form="uc-assessment-details" data-submit-setup>${esc(submitLabel||'Continue')}</button>
    </div>
   </section>
   <section class="cap-setup-view" data-setup-view="standard" hidden>
    <div class="cap-setup-heading dialog-header">
     <div class="cap-setup-title-row">
      <button class="btn btn-ghost btn-icon btn-sm" type="button" data-back-setup aria-label="Back to setup">${icon('<path d="m15 18-6-6 6-6"/>')}</button>
      <h2 class="dialog-title" id="cap-standard-title" tabindex="-1"></h2>
     </div>
     ${closeButton()}
    </div>
    <div class="cap-standard-panel"><div class="cap-standard-preview"></div></div>
   </section>
  </${tag}>`);
  if(asPage){
   const form=modal.querySelector('form');
   const titleField=form.querySelector('[data-assessment-title-field]');
   const documentIcon=icon('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>');
   const assessment=make(`<section class="cap-entry-name" aria-labelledby="${entryModal?'cap-setup-page-title':'cap-assessment-details-title'}" data-entry-title>
    <div class="cap-entry-name-heading">
     ${entryModal?'':`<span class="icon-accent cap-entry-name-icon" aria-hidden="true">${documentIcon}</span>`}
     <h2 class="text-subheading font-semibold" id="cap-assessment-details-title">Name your assessment</h2>
    </div>
   </section>`);
   titleField.classList.remove('cap-assessment-title');
   titleField.querySelector('label').className='sr-only';
   titleField.querySelector('input').placeholder=entryModal?'Assessment title':'Enter an assessment title';
   if(entryModal){
    /* 2 Dec design: the title input has a pencil at its start (shared input-group) and a hint while the title is too short to continue. */
    assessment.querySelector('.cap-entry-name-heading').remove();
    const titleInput=titleField.querySelector('input');
    const group=make(`<div class="input-group"><span class="input-group-addon" aria-hidden="true">${icon('<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>')}</span></div>`);
    titleInput.replaceWith(group);
    group.append(titleInput);
    /* No hint: Next is always enabled and a title under 4 characters shows this error (shared field-error) instead. */
    titleField.querySelector('#cap-title-error').textContent='Enter at least 4 characters to continue.';
   }
   assessment.append(titleField);
   /* 9 Dec: a new assessment also names its subject and grade up front; Test setup starts from them. */
   if(entryModal){
    const entrySubjects=[...new Set(standards.map(s=>s.subject))].sort();
    const scopeSelect=(key,label,values,format)=>`<div class="field"><label class="label" for="cap-entry-scope-${key}">${label} <span class="field-error" aria-hidden="true">*</span></label><span class="select-wrap"><select class="select" id="cap-entry-scope-${key}" required aria-describedby="cap-entry-scope-${key}-error"><option value="">Choose ${label.toLowerCase()}</option>${values.map(v=>`<option value="${esc(v)}">${esc(format(v))}</option>`).join('')}</select></span><p class="field-error" id="cap-entry-scope-${key}-error" hidden>Choose a ${label.toLowerCase()}.</p></div>`;
    assessment.append(make(`<div class="cap-setup-columns cap-entry-scope">${scopeSelect('subject','Subject',entrySubjects,v=>v)}${scopeSelect('grade','Grade',grades,v=>'Grade '+v)}</div>`));
   }
   if(!entryModal)assessment.append(make(`<button class="btn btn-lg" type="submit">Next: Test details ${icon('<path d="M5 12h14m-7-7 7 7-7 7"/>')}</button>`));
   const test=make('<section class="card cap-setup-details" aria-labelledby="cap-test-details-title"><div class="card-content cap-setup-page-group"></div></section>');
   const scratch=form.querySelector('#cap-source-scratch-panel');
   const sourceSwitcher=form.querySelector('.cap-setup-source-tabs');
   const libraryPanel=form.querySelector('#cap-source-library-panel');
   const subjectIcon=librarySubjectIcons.English;
   const gradeIcon=icon('<path d="M4 19h16M7 15v-3m5 3V8m5 7V4"/>');
   /* 2 Dec design: one funnel button opens the shared popover that holds Grade, Subject and Standards (same pattern as the Assessments screen). */
   const filterSelect=(key,label,all,values,format=value=>value)=>`<div class="field"><label class="label" for="cap-entry-${key}">${label}</label><select class="select select-sm" id="cap-entry-${key}" data-library-filter="${key}"><option value="">${all}</option>${values.map(value=>`<option value="${esc(value)}">${esc(format(value))}</option>`).join('')}</select></div>`;
   const funnelIcon=icon('<path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"/>');
   const libraryStandards=[...new Set(libraryForms.map(form=>form.standard||form.tests?.[0]?.standard).filter(Boolean))].sort();
   const librarySubjects=[...new Set(libraryForms.map(form=>form.subject))].sort();
   const libraryGrades=[...new Set(libraryForms.map(form=>String(form.grade)))].sort((a,b)=>Number(a)-Number(b));
   const libraryTools=make(`<div class="cap-entry-library-tools">
    <div class="search search-lg" role="search">
     ${icon('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>').replace('<svg','<svg class="search-icon"')}
     <input class="input search-input" type="search" id="cap-setup-library-search" placeholder="Search assessments" aria-label="Search assessments" autocomplete="off">
    </div>
    <div class="popover-wrap popover-end"><button class="btn btn-outline btn-icon btn-lg" type="button" data-entry-filter aria-label="Filter assessments" aria-haspopup="dialog" aria-expanded="false" aria-controls="cap-entry-filters">${funnelIcon}</button><div class="popover assessment-library-filters" id="cap-entry-filters" role="dialog" aria-label="Filter assessments" hidden>${filterSelect('grade','Grade','All grades',libraryGrades,value=>'Grade '+value)}
    ${filterSelect('subject','Subject','All subjects',librarySubjects)}
    ${filterSelect('standard','Standards','All standards',libraryStandards)}<button class="btn btn-ghost btn-sm" type="button" data-clear-entry-filters>Clear filters</button></div></div>
   </div>`);
   libraryPanel.querySelector('.field').replaceWith(libraryTools);
   const libraryCards=libraryPanel.querySelector('[role="radiogroup"]');
   libraryCards.setAttribute('aria-label','Ready-to-use assessments');
   const topics={
    fractions:{symbol:icon('<path d="M5 8h6M8 5v6m5 5h6m-6 4h6"/>'),description:'Check understanding of adding and subtracting fractions.'},
    algebra:{symbol:icon('<path d="M5 7h2c2 0 3 10 5 10h2M5 17h2c2 0 3-10 5-10h2M16 10h6m-6 4h6"/>'),description:'Practise expressions and simple equations.'},
    reading:{symbol:subjectIcon,description:'Check comprehension and use of evidence from a text.'},
    shapes:{symbol:icon('<path d="M3 17 10 4l7 13Z"/><circle cx="17" cy="16" r="5"/>'),description:'Identify shapes, angles and their properties.'},
    measurement:{symbol:gradeIcon},
    'data-graphics':{symbol:icon('<path d="M9 3h6M10 3v7L5.2 18.7A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.3-2.3L14 10V3M8 15h8"/>')},
    'ratio-proportion':{symbol:icon('<path d="m19 5-14 14"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>')},
    'word-problems':{symbol:librarySubjectIcons.Mathematics}
   };
   libraryCards.innerHTML=libraryForms.map(form=>{
    const topic=topics[form.id];
    const description=form.description||topic?.description;
    const metadata=`${form.subject}, Grade ${form.grade}`;
    const searchText=[form.title,metadata,form.standard].join(' ').toLowerCase();
    /* 2 Dec: same tests as the Assessments cards (QA-401), so the test and item counts match. */
    const tests=form.tests||(form.id==='fractions'?window.cogniaFractionsTests?.(form):null)||[form],testCount=tests.length;
    return `<label class="card-link card-link-raised card-stack assessment-card-stack cap-setup-library-choice" data-library-search="${esc(searchText)}" data-subject="${esc(form.subject)}" data-grade="${esc(form.grade)}" data-standard="${esc(form.standard||form.tests?.[0]?.standard||'')}">
     <span class="card assessment-card-back" aria-hidden="true"><span class="card-content"></span></span>
     ${libraryCardMarkup({...form,tests,testCount})}
     <input class="radio" type="radio" name="cap-library-test" value="${esc(form.id)}" aria-label="${esc(form.title)}">
    </label>`;
   }).join('');
   libraryPanel.querySelector('[data-library-no-results]').textContent='No assessments match. Try another search.';
   libraryPanel.querySelector('[data-library-error]').textContent='Select an assessment from the library.';
   scratch.querySelector('h3').remove();
   const settingsIcon=icon('<path d="M4 7h5m4 0h7M4 17h9m4 0h3"/><circle cx="11" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>');
   const iconTile=(symbol,tone='neutral')=>`<span class="item-media icon-accent cap-test-setup-icon" data-tone="${tone}">${symbol}</span>`;
   const sectionHeading=(id,label,description,symbol)=>`<div class="cap-test-setup-heading">${iconTile(symbol)}<div><h2 class="text-subheading font-semibold" id="${id}">${label}</h2><p class="text-body-small text-muted-foreground">${description}</p></div></div>`;
   const testHeading=make('<h2 class="text-body-base font-semibold" id="cap-test-details-title">Details</h2>');
   const testFields=make('<div class="cap-setup-page-group"></div>');
   const nameField=scratch.querySelector('[data-test-name-field]');
   const subjectField=scratch.querySelector('#uc-subject').closest('.field');
   const gradeField=scratch.querySelector('#uc-grade').closest('.field');
   const pathwayField=scratch.querySelector('#uc-pathway').closest('.field');
   const standardField=scratch.querySelector('#cap-standard-select').closest('.field');
   nameField.querySelector('label').firstChild.textContent='Test name ';
   nameField.querySelector('input').placeholder='Enter a test name';
   standardField.querySelector('label').textContent='Standards or focus area';
   const bankField=scratch.querySelector('[data-setup-bank-field]');
   const gradeSubjectFields=make('<div class="cap-setup-columns"></div>');gradeSubjectFields.append(gradeField,subjectField);
   const bankPathwayFields=make('<div class="cap-setup-columns"></div>');bankPathwayFields.append(bankField,pathwayField);
   const descriptionInput=form.querySelector('#cap-description');
   const descriptionField=descriptionInput.closest('.field');
   descriptionField.querySelector('label').insertAdjacentHTML('beforeend',' <span class="text-muted-foreground">(optional)</span>');
   descriptionInput.placeholder='Add a short description of the unit, topic or purpose.';
   descriptionInput.maxLength=500;
   const descriptionCount=make('<small class="cap-description-count text-body-small text-muted-foreground" aria-hidden="true">0 / 500</small>');
   descriptionInput.after(descriptionCount);
   descriptionInput.addEventListener('input',()=>descriptionCount.textContent=`${descriptionInput.value.length} / 500`);
   const descriptionDisclosure=make('<details class="cap-setup-description"><summary class="btn btn-ghost btn-sm">'+icon('<path d="M12 5v14M5 12h14"/>')+'Add a description</summary><div class="cap-setup-description-body"></div></details>');
   descriptionDisclosure.lastElementChild.append(descriptionField);
   testFields.append(nameField,gradeSubjectFields,standardField,bankPathwayFields,descriptionDisclosure);
   test.firstElementChild.append(testHeading,testFields);
   scratch.replaceChildren();
   scratch.className='cap-setup-page-group';
   const settings=make(`<section class="card" aria-labelledby="cap-page-settings-title"><div class="card-content cap-setup-page-group"><h2 class="text-body-base font-semibold" id="cap-page-settings-title">Learner settings</h2></div></section>`);
   const settingSelect=(key,options)=>`<select class="select" id="cap-page-${key}" data-page-setting="${key}">${options.map(([value,text])=>`<option value="${esc(value)}">${esc(text)}</option>`).join('')}</select>`;
   const settingTile=(key,label,options,symbol,tone)=>`<div class="item item-muted cap-page-setting-tile">
    ${iconTile(symbol,tone)}
    <div class="item-content"><label class="label" for="cap-page-${key}">${label}</label><span class="item-description" data-setting-value aria-hidden="true"></span></div>
    ${icon('<path d="m6 9 6 6 6-6"/>')}
    ${settingSelect(key,options)}
   </div>`;
   const settingSwitch=(key,label,on,off,symbol)=>`<div class="cap-page-setting"><label class="label" for="cap-page-${key}">${iconTile(symbol)}${label}</label><button class="switch" id="cap-page-${key}" type="button" role="switch" aria-checked="false" data-page-setting="${key}" data-on="${on}" data-off="${off}"></button></div>`;
   settings.firstElementChild.insertAdjacentHTML('beforeend',`
    <div class="item-group cap-page-settings-list">
     <div class="cap-page-settings-grid">
      ${settingTile('attempts','Attempts',[['One attempt only','1 attempt'],['2 attempts','2 attempts'],['3 attempts','3 attempts']],icon('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),'info')}
      ${settingTile('calculator','Calculator',[['Not allowed','Not allowed'],['Allowed','Allowed']],librarySubjectIcons.Mathematics,'accent')}
      ${settingTile('limit','Timer',settingGroups.limit[1].map(([value,label])=>[value,value==='None'?'No time limit':label]),icon('<path d="M5 22h14M5 2h14M17 22v-4.17a2 2 0 0 0-.59-1.42L12 12l-4.41 4.41A2 2 0 0 0 7 17.83V22M7 2v4.17a2 2 0 0 0 .59 1.42L12 12l4.41-4.41A2 2 0 0 0 17 6.17V2"/>'),'success')}
      ${settingTile('results','Display scores',resultOptions.map(result=>[result,result]),gradeIcon,'info')}
     </div>
     <div class="cap-page-setting" data-calc-type hidden><label class="label" for="cap-page-calculatorType">Calculator type</label><span class="select-wrap">${settingSelect('calculatorType',settingGroups.calculatorType[1])}</span></div>
     <div class="item-group">
      ${settingSwitch('questionOrder','Randomize items','Shuffle','As created',icon('<path d="m18 14 4 4-4 4m0-20 4 4-4 4M2 18h2.5c6 0 9-12 15-12H22M2 6h2.5C10.5 6 13.5 18 19.5 18H22"/>'))}
      ${settingSwitch('optionOrder','Shuffle answer options','Shuffle','As created',layersIcon)}
      ${settingSwitch('notes','Notes allowed','Allowed','Not allowed',icon('<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M16 3l5 5M10 14l1-4 8-8 3 3-8 8-4 1Z"/>'))}
     </div>
    </div>
   `);
   const optional=make('<details class="cap-page-optional"><summary class="btn btn-ghost btn-sm">'+icon('<path d="m9 18 6-6-6-6"/>')+'More settings</summary></details>');
   const optionalFields=form.querySelector('.cap-setup-optional-fields');

   optional.append(optionalFields);
   settings.querySelector('.cap-page-settings-list').append(optional);
   const details=make('<div class="cap-setup-page-columns" data-entry-details hidden></div>');
   details.append(test,settings);
   const steps=make(`<ol class="cap-entry-steps" aria-label="Assessment creation steps">
    <li><span class="icon-accent cap-entry-step-setup">${layersIcon}</span><div><strong class="text-body-base font-semibold">Set up the test</strong><span class="text-body-small text-muted-foreground">Choose the subject, grade and standards</span></div></li>
    <li><span class="icon-accent cap-entry-step-items">${icon('<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M8 12h8m-4-4v8"/>')}</span><div><strong class="text-body-base font-semibold">Add items</strong><span class="text-body-small text-muted-foreground">Build your test from the item bank</span></div></li>
    <li><span class="icon-accent cap-entry-step-assign">${icon('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>')}</span><div><strong class="text-body-base font-semibold">Assign</strong><span class="text-body-small text-muted-foreground">Select classes and get results</span></div></li>
   </ol>`);
   /* 9 Dec: Test setup leads with the educator's intent, then the Test library and My tests, laid out as on Tests.
      Recommended tests show how much of the intent they cover, and opening one shows its coverage. Create your own test
      reveals Details and Learner settings: their subject, grade and standard are the metadata the intent matches a saved
      test on later. */
   const intentSection=showIntent&&window.capItemIntent?make(`<section class="card cap-setup-intent" aria-labelledby="cap-intent-title" data-entry-intent hidden><div class="card-content cap-setup-intent-body">
    <div class="cap-setup-intent-head"><h2 class="text-body-base font-semibold" id="cap-intent-title">What do you want to measure?</h2></div>
    <div class="cap-setup-intent-row"><label class="sr-only" for="cap-intent-text">Your assessment intent</label><input class="input" id="cap-intent-text" type="text" autocomplete="off" placeholder="For example: I want to measure whether my learners can add fractions with unlike denominators" aria-describedby="cap-intent-error"><button class="btn" type="button" data-intent-find>Find tests ${icon('<path d="M5 12h14m-7-7 7 7-7 7"/>')}</button></div>
    <p class="field-error" id="cap-intent-error" hidden>Describe what you want to measure.</p>
    <div class="cap-setup-intent-results" data-intent-read aria-live="polite"></div>
   </div></section>`):null;
   const testsSection=intentSection?make(`<section class="tests-preview-library cap-setup-tests tests-discovery-page" aria-labelledby="cap-tests-title" data-entry-tests hidden>
    <div class="cap-setup-tests-head"><h2 class="text-body-base font-semibold" id="cap-tests-title">Choose a test</h2><button class="btn btn-outline" type="button" data-create-own aria-controls="cap-setup-own" aria-expanded="false">${icon('<path d="M12 5v14"/><path d="M5 12h14"/>')}Create your own test</button></div>
    <div class="al-source-toolbar"><div class="tabs-list assessment-source-switcher" role="tablist" aria-label="Test source"><button class="tab" role="tab" type="button" id="cap-tests-library-tab" data-tests-source="library" aria-selected="true" aria-controls="cap-tests-panel">${icon('<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>')}Test library</button><button class="tab" role="tab" type="button" id="cap-tests-mine-tab" data-tests-source="mine" aria-selected="false" tabindex="-1" aria-controls="cap-tests-panel">${icon('<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>')}My tests</button></div></div>
    <div class="tests-found sr-only"><p class="text-body-base font-semibold" data-tests-count role="status" aria-live="polite"></p></div>
    <div class="tests-intent-layout" id="cap-tests-panel" role="tabpanel" aria-labelledby="cap-tests-library-tab"><ul class="cap-test-tiles" data-tests-grid aria-label="Tests"></ul><div data-tests-eval></div></div>
   </section>`):null;
   if(testsSection){details.id='cap-setup-own';testsSection.querySelector('.al-source-toolbar').append(testsSection.querySelector('[data-create-own]'));}
   scratch.append(...[assessment,intentSection,testsSection,details].filter(Boolean));
   form.replaceChildren(...(fixedSource?[]:[sourceSwitcher]),scratch,libraryPanel);
   const helpDialog=make(`<dialog class="dialog cap-setup-help-dialog" id="cap-setup-help" aria-labelledby="cap-setup-help-title" aria-describedby="cap-setup-help-description">
    <div class="dialog-header">
     <h2 class="dialog-title" id="cap-setup-help-title">How assessment setup works</h2>
     ${closeButton().replace('data-close-setup','data-close-help').replace('Close setup','Close guide')}
     <p class="dialog-description" id="cap-setup-help-description">An assessment can include one or more tests. Start with your own test or choose a ready-made assessment from the library.</p>
    </div>
    <div class="dialog-body"></div>
    <div class="dialog-footer"><button class="btn btn-lg" type="button" data-close-help>Got it</button></div>
   </dialog>`);
   helpDialog.querySelector('.dialog-body').append(steps);
   modal.querySelector('#cap-setup-help').replaceWith(helpDialog);
   if(!entryModal)form.after(make(`<div class="tf-bottom card card-themed" role="region" aria-label="Assessment progress and actions" data-entry-progress hidden>
    ${window.capAssessmentProgressRing(1)}
    <div class="tf-bottom-copy"><p class="tf-bottom-step text-body-small">Test setup</p><div class="tf-bottom-title"><span class="text-body-base font-semibold" data-tf-summary-title></span></div></div>
    <div class="tf-original-actions">
     <button class="btn btn-ghost btn-lg" type="button" data-entry-back>${icon('<path d="m12 19-7-7 7-7M19 12H5"/>')}Back</button>
     <button class="btn btn-lg" type="submit" form="uc-assessment-details">Continue: Add items ${icon('<path d="M5 12h14m-7-7 7 7-7 7"/>')}</button>
    </div>
   </div>`));
   const pageHeading=make('<header class="cap-setup-page-heading"><div><h1 class="text-heading font-semibold" id="cap-setup-page-title" tabindex="-1">Create assessment</h1><p class="text-body-small text-muted-foreground">Start a new assessment or choose a ready-made one from the library.</p></div></header>');
   if(entryModal){
    /* 2 Dec design: a layers icon tile (Assessments accent) leads the title; Choose from library adds a vertical separator, Create new centres it all. */
    const lead=make(`<div class="cap-entry-heading-lead"><span class="item-media item-media-icon cap-entry-icon" aria-hidden="true">${layersIcon}</span></div>`);
    lead.append(pageHeading.firstElementChild);
    pageHeading.prepend(lead);
    // 2 Dec: How assessment setup works sits in the pop-up's top right corner, left of Close (it left the Test setup page).
    const tools=make('<div class="cap-entry-tools"></div>');
    tools.append(modal.querySelector('[data-setup-help]'),make(closeButton()));
    pageHeading.append(tools);
    pageHeading.classList.add('dialog-header','cap-entry-heading');
   }
   else modal.querySelector('[data-setup-help]')?.remove();
   if(!entryModal){const title=pageHeading.querySelector('h1'),row=make('<div class="tf-step-heading"></div>');title.before(row);const back=modal.querySelector('[data-entry-back]');back.className='btn btn-ghost btn-icon';back.setAttribute('aria-label','Back to previous step');back.innerHTML=icon('<path d="m12 19-7-7 7-7M19 12H5"/>');row.append(back,title);}
   modal.querySelector('.cap-setup-heading').replaceWith(pageHeading);
   modal.setAttribute('aria-labelledby','cap-setup-page-title');
   modal.querySelector('[data-setup-view="standard"] [data-close-setup]').remove();
   if(fixedSource){
    for(const panel of [scratch,libraryPanel]){panel.removeAttribute('role');panel.setAttribute('aria-labelledby','cap-setup-page-title');panel.classList.add('cap-entry-panel');}
   }else{
   modal.querySelector('#cap-source-scratch').innerHTML=`${documentIcon}New assessment`;
   // 1 Dec: the same toggle as the Assessments screen (shared tabs, white selected tab on grey), Assessment library first.
   const libraryTab=modal.querySelector('#cap-source-library');
   libraryTab.innerHTML=`${icon('<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>')}Assessment library`;
   libraryTab.parentElement.prepend(libraryTab);
   libraryTab.parentElement.classList.add('assessment-source-switcher');
   }
  }
  // 1 Dec: the pop-up opens on document.body, outside the page's themed root, so it takes the Assessments theme itself
  // (its cards and toggle then use the same accent as the Assessments screen).
  if(entryModal)modal.classList.add('theme-assessments');
  if(entryModal&&(fixedSource?fixedSource==='scratch':!showLibraryChoice))modal.classList.add('cap-create-entry-name-only');
  host.append(modal);
  if(entryModal){
   const scrollPanels=[...modal.querySelectorAll('[role="tabpanel"],.cap-entry-panel')];
   let usingKeyboard=false;
   // 2 Dec: a panel's scrollbar shows only while the pointer is over that panel (or keyboard focus is inside it).
   const updateScrollbars=()=>{
    scrollPanels.forEach(panel=>{const reveal=panel.matches(':hover')||(usingKeyboard&&panel.matches(':focus-within'));panel.style.scrollbarColor=reveal?'var(--border) transparent':'transparent transparent';});
   };
   scrollPanels.forEach(panel=>{for(const event of ['pointerenter','pointerleave'])panel.addEventListener(event,updateScrollbars);});
   scrollPanels.forEach(panel=>{panel.classList.add('scroll-area');panel.style.scrollbarGutter='stable';});
   modal.addEventListener('keydown',()=>{usingKeyboard=true;updateScrollbars();});
   modal.addEventListener('pointerdown',()=>{usingKeyboard=false;updateScrollbars();});
   for(const event of ['pointerenter','pointerleave','focusin'])modal.addEventListener(event,updateScrollbars);
   modal.addEventListener('focusout',()=>requestAnimationFrame(updateScrollbars));
   updateScrollbars();
  }
  const find=(selector)=>modal.querySelector(selector);
  const panel=find('form'), title=find('#uc-title'), subjectBox=find('#uc-subject'), gradeBox=find('#uc-grade'), pathway=find('#uc-pathway');
  /* Grade level and Subject are multi-selects (23 Nov): several grades and subjects per test. The first of each is
     still saved as grade and subject, for the screens that show one; the full lists are grades and subjects. */
  const ticked=box=>[...box.querySelectorAll('[data-options] input:checked')].map(input=>input.value);
  const syncOptionTicks=box=>box.querySelectorAll('[data-options] label').forEach(row=>{const checked=row.querySelector('input').checked;row.setAttribute('aria-selected',String(checked));row.querySelector('.menu-item-check').toggleAttribute('hidden',!checked);});
  const setOptions=(box,options,chosen)=>{box.querySelector('[data-options]').innerHTML=options.map(([value,text])=>`<label class="menu-item cap-setup-option" role="option" aria-selected="${chosen.includes(value)}"><input class="sr-only" type="checkbox" value="${esc(value)}" ${chosen.includes(value)?'checked':''}>${esc(text)}<svg class="menu-item-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${chosen.includes(value)?'':'hidden'}><path d="M20 6 9 17l-5-5"/></svg></label>`).join('');};
  [gradeBox,subjectBox,find('#cap-setup-bank')].forEach(box=>box.addEventListener('change',()=>queueMicrotask(()=>syncOptionTicks(box))));
  setOptions(gradeBox,grades.map(g=>[g,'Grade '+g]),[]);
  const bankBox=find('#cap-setup-bank');
  const banks=window.capBankPicker?.builderCollections||[];
  const bankOptions=[['all','All banks'],['cognia','Cognia'],['mine','My banks'],['specialist','Content specialist']];
  bankBox.addEventListener('change',event=>{
   const chosen=event.target;
   if(chosen.value==='all'&&chosen.checked)bankBox.querySelectorAll('input:not([value="all"])').forEach(input=>input.checked=false);
   else if(chosen.value!=='all')bankBox.querySelector('input[value="all"]').checked=false;
   if(!ticked(bankBox).length)bankBox.querySelector('input[value="all"]').checked=true;
  });
  const description=find('#cap-description'), resource=find('#cap-resource'), notes=find('#cap-notes');
  const testName=find('#cap-test-name'), testNameField=find('[data-test-name-field]');
  const settingsDisclosure=find('.cap-settings-disclosure');
  const pageSettings=[...modal.querySelectorAll('[data-page-setting]')];
  const syncSettingValue=control=>{
   const value=control.parentElement.querySelector('[data-setting-value]');
   if(value)value.textContent=control.selectedOptions[0]?.textContent||'';
  };
  pageSettings.filter(control=>control.matches('select')).forEach(control=>{
   control.addEventListener('change',()=>syncSettingValue(control));
  });
  let source='scratch';
  let showTestDetails=false;
  let ownOpen=false,savedIntent=null,drawTests=null;
  // The link a follow-up keeps to its source assessment, so Results can later compare before and after.
  const followMeta=()=>followUp&&{sourceId:followUp.sourceId,sourceTitle:followUp.sourceTitle,sourcePct:followUp.sourcePct,cls:followUp.cls,learners:followUp.learners,cause:followUp.cause,standard:followUp.standard,covers:followUp.covers,text:followUp.text};
  const sourceTabs=[...modal.querySelectorAll('[data-setup-source]')];
  const submitButton=find('[data-submit-setup]');
  function renderEntryStage(){
   if(!asPage)return;
   find('[data-entry-title]').hidden=showTestDetails;
   const testsCard=find('[data-entry-tests]'),intentCard=find('[data-entry-intent]');
   find('[data-entry-details]').hidden=!showTestDetails||Boolean(testsCard&&!ownOpen);
   for(const card of [intentCard,testsCard])if(card)card.hidden=!showTestDetails;
   if(testsCard){
    find('[data-create-own]').setAttribute('aria-expanded',String(ownOpen));
    const barSubmit=find('[data-entry-progress] [type="submit"]');
    if(barSubmit)barSubmit.innerHTML=(ownOpen?'Continue: Add items ':'Create your own test ')+icon('<path d="M5 12h14m-7-7 7 7-7 7"/>');
   }
   // 1 Dec: from the Assessments screen (already on the library) the pop-up only names a new assessment.
   if(!fixedSource)find('.cap-setup-source-tabs').hidden=showTestDetails||!showLibraryChoice;
   const scratch=find('#cap-source-scratch-panel');
   if(!fixedSource){
    scratch.setAttribute('aria-labelledby',showTestDetails?'cap-setup-page-title':'cap-source-scratch');
    if(showTestDetails)scratch.removeAttribute('role');
    else scratch.setAttribute('role','tabpanel');
   }
   find('.cap-setup-page-heading h1').textContent=showTestDetails?'Test setup':fixedSource==='library'?'Choose from library':fixedSource==='scratch'?'Create new assessment':'Create assessment';
   find('.cap-setup-page-heading p').hidden=showTestDetails;
   find('.cap-setup-page-heading p').textContent=showTestDetails
    ?(find('[data-entry-tests]')?'Describe what you want to measure, then choose a test or create your own.':'Add the test details and choose settings for how learners take the test.')
    :fixedSource==='library'?'Choose a ready-made assessment to use.':fixedSource==='scratch'?'Name your assessment and choose its subject and grade.':showLibraryChoice?'Start a new assessment or choose a ready-made one from the library.':'Name your assessment and choose its subject and grade.';
   const progress=find('[data-entry-progress]');
   if(progress)progress.hidden=!showTestDetails;
   if(showTestDetails&&progress){progress.querySelector('[data-tf-summary-title]').textContent=title.value.trim();window.capMountProgressTitle?.(progress,{onSave:value=>{title.value=value;title.dispatchEvent(new Event('input',{bubbles:true}))}});}
   modal.classList.toggle('tf-page',showTestDetails);
   const actions=find('.cap-setup-buttons');
   actions.hidden=!entryModal&&source==='scratch';
   actions.classList.toggle('cap-entry-library-actions',source==='library');
   // 1 Dec: in the pop-up, Next: Test details only turns on once the new assessment has a title of at least 4 characters.
   /* The error clears once the title reaches 4 characters. */
   if(entryModal&&title.value.trim().length>=4){title.removeAttribute('aria-invalid');find('#cap-title-error').hidden=true;}
   // 2 Dec: Use assessment stays active; pressing it with nothing chosen shows a red note beside it.
   submitButton.disabled=false;
   const ctaError=find('[data-cta-error]');if(ctaError&&(source!=='library'||find('[name="cap-library-test"]:checked')))ctaError.hidden=true;
  }
  if(asPage&&!entryModal&&window.ResizeObserver){
   const progress=find('[data-entry-progress]');
   new ResizeObserver(()=>modal.style.setProperty('--tf-bar-height',progress.offsetHeight+'px')).observe(progress);
  }
  if(asPage&&!entryModal)find('[data-entry-back]').onclick=()=>{
   if(onBack)return onBack(title.value.trim());
   showTestDetails=false;
   renderEntryStage();
   title.focus();
  };
  function setSource(value){
   source=value;
   sourceTabs.forEach(tab=>{const active=tab.dataset.setupSource===source;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;});
   find('#cap-source-scratch-panel').hidden=source!=='scratch';
   find('#cap-source-library-panel').hidden=source!=='library';
   if(settingsDisclosure)settingsDisclosure.hidden=source==='library';
   const submitText=source==='library'?(asPage?'Use assessment':'Use this test'):entryModal?'Next: Test details':submitLabel||'Continue';
   /* 2 Dec design: the entry pop-up's main button ends with an arrow. */
   if(entryModal)submitButton.innerHTML=esc(submitText)+icon('<path d="M5 12h14m-7-7 7 7-7 7"/>');
   else submitButton.textContent=submitText;
   renderEntryStage();
  }
  sourceTabs.forEach(tab=>{
   tab.onclick=()=>setSource(tab.dataset.setupSource);
   tab.onkeydown=event=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();
    const next=event.key==='Home'?sourceTabs[0]:event.key==='End'?sourceTabs[1]:sourceTabs.find(candidate=>candidate!==tab);
    next.click();next.focus();
   };
  });
  if(entryModal)title.addEventListener('input',renderEntryStage);
  modal.querySelectorAll('.cap-entry-scope select').forEach(select=>select.addEventListener('change',()=>{if(select.value){select.removeAttribute('aria-invalid');find('#'+select.id+'-error').hidden=true;}}));
  const librarySearch=find('#cap-setup-library-search');
  function filterLibrary(){
   const query=librarySearch.value.trim().toLowerCase();
   const subjectFilter=find('[data-library-filter="subject"]')?.value;
   const gradeFilter=find('[data-library-filter="grade"]')?.value;
   const standardFilter=find('[data-library-filter="standard"]')?.value;
   const rows=[...modal.querySelectorAll('[data-library-search]')];
   for(const row of rows){
    row.hidden=!row.dataset.librarySearch.includes(query)
     || Boolean(subjectFilter&&subjectFilter!==row.dataset.subject)
     || Boolean(gradeFilter&&gradeFilter!==row.dataset.grade)
     || Boolean(standardFilter&&standardFilter!==row.dataset.standard);
    if(asPage&&row.hidden){row.querySelector('input').checked=false;row.removeAttribute('aria-current');}
   }
   find('[data-library-no-results]').hidden=rows.some(row=>!row.hidden);
   /* The funnel button turns solid and names the number of active filters. */
   const filterButton=find('[data-entry-filter]'),activeFilters=[subjectFilter,gradeFilter,standardFilter].filter(Boolean).length;
   if(filterButton){filterButton.setAttribute('aria-label',activeFilters?`Filter assessments, ${activeFilters} active`:'Filter assessments');filterButton.classList.toggle('btn-outline',!activeFilters);}
   renderEntryStage();
  }
  find('[data-clear-entry-filters]')?.addEventListener('click',()=>{modal.querySelectorAll('[data-library-filter]').forEach(select=>{select.value='';});filterLibrary();});
  /* The shared popover focuses its first button (Clear filters); the filters themselves come first. */
  find('[data-entry-filter]')?.addEventListener('click',()=>setTimeout(()=>{if(!find('#cap-entry-filters').hidden)find('#cap-entry-grade').focus();}));
  // 1 Dec: hover and the picked card are styled like the Assessments screen cards (educator.css), not here.
  librarySearch?.addEventListener('input',filterLibrary);
  modal.querySelectorAll('[data-library-filter]').forEach(filter=>filter.addEventListener('change',filterLibrary));
  modal.querySelectorAll('[name="cap-library-test"]').forEach(input=>input.onchange=()=>{
   modal.querySelectorAll('.cap-setup-library-choice').forEach(row=>{const on=row.querySelector('input').checked;row.setAttribute('aria-current',String(on));});
   find('[data-library-error]').hidden=true;
   renderEntryStage();
  });
  const helpButton=find('[data-setup-help]'), help=find('#cap-setup-help');
  function showHelp(expanded){
   if(asPage){
    if(expanded&&!help.open)help.showModal();
    return;
   }
   help.hidden=!expanded;
   helpButton.setAttribute('aria-expanded',String(expanded));
  }
  if(asPage&&helpButton){
   helpButton.removeAttribute('aria-expanded');
   helpButton.setAttribute('aria-haspopup','dialog');
   helpButton.onclick=()=>showHelp(true);
   help.querySelectorAll('[data-close-help]').forEach(button=>button.onclick=()=>help.close());
   help.addEventListener('click',event=>{
    if(event.target!==help)return;
    const {left,right,top,bottom}=help.getBoundingClientRect();
    if(event.clientX<left||event.clientX>right||event.clientY<top||event.clientY>bottom)help.close();
   });
   help.addEventListener('close',()=>helpButton.focus());
  }else if(!asPage&&helpButton)helpButton.onclick=()=>showHelp(help.hidden);
  const standardSelect=find('#cap-standard-select'), aboutStandard=find('[data-about-standard]');
  const formView=find('[data-setup-view="form"]'), standardView=find('[data-setup-view="standard"]');
  const preview=find('.cap-standard-preview'), standardTitle=find('#cap-standard-title');
  let standard='', alabamaContract=true, savedDuration='';
  const label=s=>s.code+' - '+s.title;
  const selectedStandard=()=>standards.find(s=>s.code===standard&&ticked(subjectBox).includes(s.subject));
  /* Subjects offered are those of the ticked grades (every subject when no grade is ticked); ticked subjects
     that are still offered stay ticked. */
  function updateSubjects(preferred=ticked(subjectBox)){
   const chosenGrades=ticked(gradeBox);
   const subjects=[...new Set(standards.filter(s=>!chosenGrades.length||chosenGrades.includes(s.grade)).map(s=>s.subject))];
   preferred.forEach(name=>{if(name&&!subjects.includes(name))subjects.push(name)});
   if(!subjects.length)subjects.push('Mathematics');
   setOptions(subjectBox,subjects.map(name=>[name,name]),preferred.filter(name=>subjects.includes(name)));
  }
  function renderPreview(){
   const selected=selectedStandard();
   aboutStandard.hidden=!selected;
   if(!selected)return;
   standardTitle.textContent=label(selected);
   const fraction=selected.code==='5.NF.A.2';
   const p=text=>`<p class="text-body-small">${text}</p>`;
   preview.innerHTML=fraction?`
    ${alabamaContract?'<span class="badge badge-theme-light">Alabama AL.5.11</span>':''}
    <div class="cap-standard-body text-body-small">
     ${p('Solve word problems involving addition and subtraction of fractions referring to the same whole, including unlike denominators. Use benchmark fractions to estimate and check reasonableness.')}
     <div><h4 class="text-body-small font-semibold">Learning components</h4>
      <ul><li>Represent a word problem with an equation</li><li>Solve fraction word problems with unlike denominators</li><li>Use benchmark fractions to check reasonableness</li></ul></div>
     <div><h4 class="text-body-small font-semibold">Progression</h4>
      <ul><li>Builds on 4.NF.B.3 and 5.NF.A.1</li><li>Leads to 5.NF.B.6, fraction multiplication word problems</li></ul></div>
    </div>`:p(`Grade ${esc(selected.grade)} ${esc(selected.title)}`);
  }
  function renderStandards(){
   const chosenGrades=ticked(gradeBox),chosenSubjects=ticked(subjectBox);
   const available=standards.filter(s=>chosenSubjects.includes(s.subject)&&chosenGrades.includes(s.grade));
   standardSelect.replaceChildren(new Option(asPage?'Select a standard or focus area':'Select a standard',''),...available.map(s=>new Option(label(s),s.code)));
   standardSelect.value=standard;
  }
  function showView(name){
   formView.hidden=name!=='form';standardView.hidden=name!=='standard';
   modal.setAttribute('aria-labelledby',name==='form'?(asPage?'cap-setup-page-title':'cap-setup-title'):'cap-standard-title');
   (name==='form'?aboutStandard:standardTitle).focus();
  }
  const scope=()=>{
   const grades=ticked(gradeBox),subjects=ticked(subjectBox);
   return {title:title.value.trim(),grade:grades[0]||'',subject:subjects[0]||'',grades,subjects,standard,pathway:pathway.value,banks:ticked(bankBox).includes('all')?[]:banks.filter(bank=>ticked(bankBox).includes(bank.group)).map(bank=>bank.id)};
  };
  function open(settings,{expandSettings=false,initialSource='scratch',entryTitle='',startWithDetails=false}={}){
   showTestDetails=startWithDetails;
   setOptions(bankBox,bankOptions,settings.banks?.length?[...new Set(settings.banks.map(id=>banks.find(bank=>bank.id===id)?.group).filter(Boolean))]:['all']);
   showHelp(false);
   if(settingsDisclosure)settingsDisclosure.open=expandSettings;
   title.value=asPage?entryTitle:settings.title;
   if(allowLibrary)setSource(initialSource);
   const openGrades=(settings.grades?.length?settings.grades:[settings.grade]).filter(Boolean).map(String);
   setOptions(gradeBox,[...new Set([...grades,...openGrades])].sort((a,b)=>Number(a)-Number(b)).map(g=>[g,'Grade '+g]),openGrades);
   updateSubjects((settings.subjects?.length?settings.subjects:[settings.subject]).filter(Boolean));
   alabamaContract=settings.alabamaContract??true;
   const stateOption=pathway.options[2];
   const hasSavedStatePath=alabamaContract&&settings.pathway===statePath;
   stateOption.disabled=!hasSavedStatePath;
   stateOption.textContent=hasSavedStatePath?statePathLabel:futureStatePath;
   pathway.value=settings.pathway||college;if(!pathway.value||pathway.selectedOptions[0]?.disabled)pathway.value=college;
   savedDuration=settings.duration||'';
   description.value=settings.description??'';resource.value=settings.resource??'';notes.value=settings.notes??'';
   if(asPage){description.dispatchEvent(new Event('input'));const disclosure=description.closest('.cap-setup-description');if(disclosure)disclosure.open=Boolean(description.value.trim());}
   testName.value=settings.testName??'New test';
   const chosen={...settingDefaults,...(settings.assessmentSettings||{})};
   modal.querySelectorAll('[data-set]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===chosen[b.dataset.set])));
   modal.querySelectorAll('[name="cap-results"]').forEach(r=>r.checked=r.value===chosen.results);
   pageSettings.forEach(control=>{
    const value=chosen[control.dataset.pageSetting];
    if(control.matches('[role="switch"]'))control.setAttribute('aria-checked',String(value===control.dataset.on));
    else{
     control.value=value;
     syncSettingValue(control);
    }
   });
   syncCalc();
   standard=settings.standard||'';renderStandards();renderPreview();drawTests?.();
   for(const [input,error] of [[testName,'#cap-test-name-error'],[title,'#cap-title-error'],[gradeBox.firstElementChild,'#uc-grade-error'],[subjectBox.firstElementChild,'#uc-subject-error']]){
    input.removeAttribute('aria-invalid');find(error).hidden=true;
   }
   formView.hidden=false;standardView.hidden=true;modal.setAttribute('aria-labelledby',asPage?'cap-setup-page-title':'cap-setup-title');
   /* The entry pop-up opens with focus on its first field for Create new (the title). Choose from library (2 Dec) starts on
      its heading instead, so the search is not selected until the teacher picks it. */
   if(entryModal&&fixedSource)(fixedSource==='library'?find('#cap-setup-page-title'):title).setAttribute('autofocus','');
   if((!asPage||entryModal)&&!modal.open)modal.showModal();
   /* Opened from a Settings view: Quick settings start expanded and scrolled into view. */
   if(expandSettings)requestAnimationFrame(()=>settingsDisclosure.scrollIntoView({block:'start',behavior:'smooth'}));
  }
  modal.querySelectorAll('[data-close-setup]').forEach(button=>button.onclick=()=>asPage&&!entryModal?onClose?.():modal.close());
  modal.querySelectorAll('[data-back-setup]').forEach(button=>button.onclick=()=>showView('form'));
  aboutStandard.onclick=()=>showView('standard');
  /* A calculator choice (Basic, Scientific, Graphing) only shows when Calculator allowed is Yes. */
  const syncCalc=()=>{
   const calculatorAllowed=asPage
    ?find('[data-page-setting="calculator"]').value==='Allowed'
    :find('[data-set="calculator"][data-value="Allowed"]').matches('[aria-pressed="true"]');
   find('[data-calc-type]').hidden=!calculatorAllowed;
  };
  if(asPage)find('[data-page-setting="calculator"]').addEventListener('change',syncCalc);
  modal.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{modal.querySelectorAll(`[data-set="${b.dataset.set}"]`).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));syncCalc()});
  pageSettings.filter(control=>control.matches('[role="switch"]')).forEach(control=>{
   control.onclick=()=>{
    control.setAttribute('aria-checked',String(!control.matches('[aria-checked="true"]')));
    syncCalc();
   };
  });
  const readSettings=()=>{
   if(asPage){
    const settings={...settingDefaults};
    for(const control of pageSettings){
     const key=control.dataset.pageSetting;
     const value=control.matches('[role="switch"]')
      ?(control.matches('[aria-checked="true"]')?control.dataset.on:control.dataset.off)
      :control.value;
     settings[key]=value||settings[key];
    }
    return settings;
   }
   const out={results:find('[name="cap-results"]:checked')?.value||settingDefaults.results};
   modal.querySelectorAll('[data-set][aria-pressed="true"]').forEach(b=>out[b.dataset.set]=b.dataset.value);
   return {...settingDefaults,...out};
  };
  modal.onclose=()=>onClose?.();
  /* Delete test (20 Nov): a small confirmation on top of the setup modal; confirming closes both. */
  modal.querySelector('[data-delete-setup]')?.addEventListener('click',()=>{
   const name=(modal.querySelector('#cap-test-name')?.value||initial.testName||'this test').trim();
   const confirm=make(`<dialog class="dialog dialog-sm cap-delete-confirm" aria-labelledby="cap-delete-title" aria-describedby="cap-delete-text">
    <div class="dialog-header"><h2 class="dialog-title" id="cap-delete-title">Delete this test?</h2>${closeButton().replace('data-close-setup','data-close-delete').replace('Close setup','Close')}</div>
    <p class="dialog-description" id="cap-delete-text">${esc(name)} and its items will be removed from this assessment. This can't be undone.</p>
    <div class="dialog-footer"><button class="btn btn-ghost btn-lg" type="button" data-close-delete>Cancel</button><button class="btn btn-destructive btn-lg" type="button" data-confirm-delete>Delete test</button></div>
   </dialog>`);
   modal.append(confirm);confirm.querySelectorAll('[data-close-delete]').forEach(b=>b.onclick=()=>confirm.close());
   confirm.onclose=()=>confirm.remove();
   confirm.querySelector('[data-confirm-delete]').onclick=()=>{confirm.close();onDelete();modal.close()};
   confirm.showModal();confirm.querySelector('[data-close-delete].btn-ghost').focus();
  });
  standardSelect.onchange=()=>{standard=standardSelect.value;renderPreview()};
  function changeScope(){
   const chosenGrades=ticked(gradeBox),chosenSubjects=ticked(subjectBox);
   if(!standards.some(s=>s.code===standard&&chosenGrades.includes(s.grade)&&chosenSubjects.includes(s.subject)))standard='';
   renderStandards();renderPreview();
  }
  const clearError=(box,error)=>{if(ticked(box).length){box.firstElementChild.removeAttribute('aria-invalid');find(error).hidden=true}};
  gradeBox.addEventListener('change',()=>{updateSubjects();changeScope();clearError(gradeBox,'#uc-grade-error')});
  subjectBox.addEventListener('change',()=>{changeScope();clearError(subjectBox,'#uc-subject-error')});
  function openOwn(open=true){
   ownOpen=open;renderEntryStage();
   if(!open)return find('[data-create-own]').focus();
   requestAnimationFrame(()=>{const heading=find('#cap-test-details-title');heading.setAttribute('tabindex','-1');heading.scrollIntoView({block:'start',behavior:'smooth'});heading.focus({preventScroll:true});});
  }
  panel.onsubmit=event=>{
   event.preventDefault();
   if(asPage&&!entryModal&&showTestDetails&&source==='scratch'&&find('[data-entry-tests]')&&!ownOpen)return openOwn();
   const next=scope();
   if(asPage&&source==='scratch'&&!showTestDetails){
    const titleValid=entryModal?next.title.length>=4:Boolean(next.title);
    title.setAttribute('aria-invalid',String(!titleValid));find('#cap-title-error').hidden=titleValid;
    let firstInvalid=titleValid?null:title;
    if(entryModal){
     const scopeValues={};
     for(const key of ['subject','grade']){
      const select=find('#cap-entry-scope-'+key),valid=Boolean(select.value);
      select.setAttribute('aria-invalid',String(!valid));find('#cap-entry-scope-'+key+'-error').hidden=valid;
      if(!valid&&!firstInvalid)firstInvalid=select;
      scopeValues[key]=select.value;
     }
     if(firstInvalid){firstInvalid.focus();return;}
     onName(next.title,scopeValues);return;
    }
    if(firstInvalid){title.focus();return;}
    showTestDetails=true;
    renderEntryStage();
    find('#cap-setup-page-title').focus();
    return;
   }
   if(allowLibrary&&source==='library'){
    if(!asPage&&!next.title){title.setAttribute('aria-invalid','true');find('#cap-title-error').hidden=false;title.focus();return;}
    const chosen=find('[name="cap-library-test"]:checked');
    if(!chosen){const note=find('[data-cta-error]');if(note)note.hidden=false;else find('[data-library-error]').hidden=false;return;}
    const libraryTitle=asPage?libraryForms.find(form=>form.id===chosen.value)?.title:next.title;
    onSubmit({...next,title:libraryTitle,libraryForm:chosen.value,assignLibrary:asPage});
    if(!asPage)modal.close();
    return;
   }
   let invalid;
   for(const [input,error,valid] of [[testName,'#cap-test-name-error',testNameField.hidden||Boolean(testName.value.trim())],[title,'#cap-title-error',Boolean(next.title)],[gradeBox.firstElementChild,'#uc-grade-error',next.grades.length>0],[subjectBox.firstElementChild,'#uc-subject-error',next.subjects.length>0]]){
    input.setAttribute('aria-invalid',String(!valid));find(error).hidden=valid;
    if(!valid&&!invalid)invalid=input;
   }
   if(invalid){invalid.focus();return}
   onSubmit({...next,duration:savedDuration,description:description.value.trim(),resource:resource.value.trim(),notes:notes.value.trim(),...(testNameField.hidden?{}:{testName:testName.value.trim()}),...(showSettings?{assessmentSettings:readSettings()}:{}),...(showIntent?{intent:(document.getElementById('ct-intent')?((document.getElementById('ct-intent').value.trim())?{text:document.getElementById('ct-intent').value.trim()}:null):savedIntent)}:{}),...(followUp?{followUp:followMeta()}:{}),alabamaContract});
   if(!asPage)modal.close();
  };
  const intentCard=find('[data-entry-intent]'),testsCard=find('[data-entry-tests]');
  if(intentCard&&testsCard){
   const engine=window.capItemIntent,intentInput=find('#cap-intent-text'),readOut=find('[data-intent-read]');
   const grid=find('[data-tests-grid]'),evalHost=find('[data-tests-eval]'),countEl=find('[data-tests-count]'),layout=find('#cap-tests-panel');
   let testSource='library',currentIntent=null,evalId=null,followUpRan=false;
   // A follow-up from Results: say where it came from, aim at the difficulty the cause needs, and leave out seen items.
   const seen=new Set(followUp?.seenItems||[]);
   const unseen=test=>!(test.questions||[]).some(q=>seen.has(q.id));
   if(followUp){
    // 14 Dec: describe the group by the observed responses that formed it, never by a benchmark or an average.
    const count=(followUp.learners||[]).length;
    const who=followUp.observed?followUp.observed+' '+count+(count===1?' learner':' learners')+' selected for this follow-up':(followUp.groupLabel||count+(count===1?' learner':' learners'))+' selected from results';
    intentCard.querySelector('.cap-setup-intent-head').after(make(`<div class="alert alert-info" role="note">${icon('<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="m19 9-5 5-4-4-3 3"/>')}<div class="alert-title">Follow-up to ${esc(followUp.sourceTitle)}, ${esc(followUp.cls)}</div><div class="alert-description">${esc(who)}. ${followUp.interpretation?'Possible interpretation: '+esc(followUp.interpretation):followUp.why?esc(followUp.why):''} ${esc(followUp.aim||'')} Items ${followUp.learners.length===1?'this learner has':'these learners have'} already seen are left out.</div></div>`));
    intentInput.value=followUp.text;
   }
   const library=()=>(window.cogniaAssessmentForms||[]).filter(form=>(form.questions||[]).length);
   // My tests: the tests in the teacher's saved assessments. Their subject, grade and standard are what the intent matches.
   const mine=()=>{let entries=[];try{entries=JSON.parse(localStorage.getItem('cogniaAssessmentArchiveV1')||'[]');}catch{}
    return entries.filter(entry=>entry?.model?.tests?.length).flatMap(entry=>entry.model.tests.map((test,index)=>({...test,id:'mine-'+entry.id+'-'+index,mine:true,sourceTest:test,questions:test.questions||test.items||[]}))).filter(test=>test.questions.length);};
   const all=()=>[...library(),...mine()];
   const statusText={covered:'Covered',limited:'Limited evidence',none:'Not covered'};
   const statusIcon={covered:'<svg class="ib-status-icon text-success-value" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
    limited:'<svg class="ib-status-icon text-warning-value" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 1 0 20z" fill="currentColor"/></svg>',
    none:'<svg class="ib-status-icon text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8 12h8"/></svg>'};
   const alertIcon=icon('<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>');
   const okIcon=icon('<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>');
   const closeIcon=icon('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>');
   const folder=icon('<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>');
   // Coverage: each focus area of the intent counts fully when two or more items cover it, half when only one does.
   const coveragePercent=ev=>ev.rows.length?Math.round(ev.rows.reduce((n,r)=>n+(r.status==='covered'?1:r.status==='limited'?.5:0),0)/ev.rows.length*100):0;
   const ring=value=>`<span class="progress-ring ${value>=75?'progress-ring-success':value>=50?'progress-ring-warning':'progress-ring-destructive'}" role="img" aria-label="${value}% of your intent covered" style="--value: ${value}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle class="progress-ring-track" cx="20" cy="20" r="18" pathLength="100"/><circle class="progress-ring-indicator" cx="20" cy="20" r="18" pathLength="100"/></svg><span class="progress-ring-label" aria-hidden="true">${value}%</span></span>`;
   const fitText=ev=>({strong:'Covers every focus area',usable:'Covers every focus area, some lightly',partial:'Covers '+ev.covered.length+' of '+ev.rows.length+' focus areas'})[ev.fit]||'Not a match for this intent';
   const evaluate=test=>currentIntent?.goal?engine.evaluateTest(currentIntent,test):null;
   function tile(test,ev){return window.capTestsIntent.tile({...test,banked:!!test.mine,readOnly:!test.mine,lifecycle:test.lifecycle||'Ready'},{ev,forcePreview:true});}
   function evaluation(test){
    const ev=evaluate(test),qs=test.questions,marks=qs.reduce((n,q)=>n+Number(q.marks||1),0);
    const tone=ev&&{strong:'alert-success',usable:'alert-success'}[ev.fit]||'alert-warning';
    const body=ev?`<div class="alert ${tone}">${ev.fit==='strong'||ev.fit==='usable'?okIcon:alertIcon}<div class="alert-title">${esc(ev.verdict[0])}</div><div class="alert-description">${esc(ev.verdict[1])}</div></div>
      ${ev.fit!=='none'?`<div class="ib-summary-copy"><h3 class="text-body-small font-semibold">What it measures</h3><p class="text-body-small">${esc(ev.measures)}</p></div><div class="ib-summary-copy"><h3 class="text-body-small font-semibold">Why it’s relevant</h3><p class="text-body-small">${esc(ev.why)}</p></div>`:''}
      ${ev.fit!=='none'?engine.coverageHtml(engine.profile(currentIntent,test,followUp?{standard:followUp.standard,dok:followUp.dok}:{}),esc,statusIcon):''}
      ${ev.gap?`<div class="ib-summary-copy"><h3 class="text-body-small font-semibold">What it may miss</h3><p class="text-body-small">${esc(ev.gap)}</p></div>`:''}`
     :`<p class="text-body-small text-muted-foreground">Describe what you want to measure above to see how well this test covers it.</p>${test.description?`<p class="text-body-small">${esc(test.description)}</p>`:''}`;
    return `<section class="card tests-eval" id="cap-tests-eval" aria-labelledby="cap-eval-title"><div class="card-content ib-intent-content">
     <div class="ib-summary-head"><div class="ib-summary-copy"><p class="text-body-small text-muted-foreground">${test.mine?'My test':'Test library'}</p><h2 class="text-body-base font-semibold" id="cap-eval-title">${esc(test.title)}</h2></div><button type="button" class="btn btn-ghost btn-icon" data-eval-close aria-label="Close test preview">${closeIcon}</button></div>
     ${body}
     <dl class="ib-preview-details"><div><dt class="text-body-small text-muted-foreground">Grade and subject</dt><dd class="text-body-small">Grade ${esc(test.grade)} ${esc(test.subject)}</dd></div><div><dt class="text-body-small text-muted-foreground">Items and points</dt><dd class="text-body-small">${qs.length} items, ${marks} points</dd></div><div><dt class="text-body-small text-muted-foreground">Standard</dt><dd class="text-body-small">${esc(test.standard||'Not recorded')} ${esc(engine.stdTitles[test.standard]||'')}</dd></div></dl>
     ${ev?'<p class="text-body-small text-muted-foreground">Coverage is matched from each item’s wording and format and the test’s standard. It shows what the test asks about, not how well it measures it.</p>':''}
     <div class="ib-preview-actions"><button type="button" class="btn btn-outline" data-intent-add="${esc(test.id)}">Add items</button><button type="button" class="btn" data-intent-use="${esc(test.id)}">Use test</button></div>
    </div></section>`;
   }
   function draw(){
    const scopeGrade=ticked(gradeBox)[0]||'',scopeSubject=ticked(subjectBox)[0]||'';
    let tests=testSource==='mine'?mine():library(),shown,label;
    if(currentIntent?.goal){
     const ranked=engine.rankTests(currentIntent,tests);
     // Follow-up: tests with items the learners have seen are left out; the right difficulty ranks first among close matches.
     const dokGap=ev=>followUp&&ev.test.dok?Math.abs(Number(ev.test.dok)-followUp.dok):0;
     const matches=ranked.matches.filter(ev=>!followUp||unseen(ev.test)).sort((a,b)=>(b.score-dokGap(b)*6)-(a.score-dokGap(a)*6));
     const ids=new Set(matches.map(ev=>ev.test.id));
     ranked.matches=matches;
     shown=matches.map(ev=>[ev.test,ev]);
     if(testSource==='mine')shown.push(...tests.filter(test=>!ids.has(test.id)).map(test=>[test,null]));
     label=ranked.matches.length+(ranked.matches.length===1?' test matches your intent':' tests match your intent');
    }else{
     // Without an intent, tests for the assessment's grade and subject come first.
     const near=test=>(String(test.grade)===scopeGrade?2:0)+(test.subject===scopeSubject?1:0);
     shown=tests.filter(test=>!followUp||unseen(test)).map((test,n)=>[test,null,n]).sort((a,b)=>near(b[0])-near(a[0])||a[2]-b[2]);
     label=tests.length+(tests.length===1?' test':' tests');
    }
    countEl.textContent=label;
    grid.innerHTML=shown.length?shown.map(([test,ev])=>tile(test,ev)).join(''):`<li class="tests-card-empty"><div class="empty-state" role="status"><span class="empty-media">${folder}</span><p class="empty-title">${testSource==='mine'&&!tests.length?'No saved tests yet':'No test fits your intent yet'}</p><p>${testSource==='mine'&&!tests.length?'Tests you create and save appear here.':'Create your own test, then add items from the item bank.'}</p><button type="button" class="btn btn-outline" data-create-own>Create your own test</button></div></li>`;
    const open=evalId&&all().find(test=>test.id===evalId);
    evalHost.innerHTML=open?evaluation(open):'';
    layout.classList.toggle('is-evaluating',Boolean(open));
   }
   function readIntent(text){
    // The assessment's subject and grade fill in what the typed intent leaves out.
    const pool=all().map(engine.testAsItem),read=engine.interpret(text,pool);
    const subject=ticked(subjectBox)[0]||'',grade=ticked(gradeBox)[0]||'';
    return {...read,...(followUp?{purpose:followUp.purpose}:{}),subject:read.subject||(/english/i.test(subject)?'ELA':subject?'Maths':''),grade:read.grade||(!read.goal||pool.some(it=>engine.goalOf(it)===read.goal&&it.grade===grade)?grade:'')};
   }
   function findTests(){
    const text=intentInput.value.trim();
    if(!text){intentInput.setAttribute('aria-invalid','true');find('#cap-intent-error').hidden=false;intentInput.focus();return;}
    intentInput.removeAttribute('aria-invalid');find('#cap-intent-error').hidden=true;
    applyIntent(readIntent(text));
   }
   // 9 Dec: when the topic or grade is missing, a suggested full intent replaces the warning; Use this applies it.
   let suggestion=null;
   function applyIntent(next){
    const text=next.text;
    currentIntent=next;evalId=null;
    savedIntent=currentIntent.goal?{text,goal:currentIntent.goal,purpose:currentIntent.purpose,objective:engine.objective(currentIntent)}:{text};
    try{localStorage.setItem('cogniaAssessmentIntentV1',JSON.stringify({...currentIntent,objective:engine.objective(currentIntent),context:engine.context(currentIntent)}));}catch{}
    suggestion=followUp||currentIntent.goal&&currentIntent.grade?null:engine.suggest(currentIntent,all().map(engine.testAsItem));
    readOut.innerHTML=suggestion?engine.suggestHtml(suggestion,esc):currentIntent.goal&&text!==engine.objective(currentIntent)&&!followUp?`<p class="text-body-small text-muted-foreground">Read as: ${esc(engine.objective(currentIntent))}</p>`:'';
    draw();
   }
   const chooseTest=(id,mode)=>{
    const test=all().find(candidate=>candidate.id===id);if(!test)return;
    const next=scope();
    onSubmit({...next,...(test.mine?{sourceTest:test.sourceTest}:{libraryForm:test.id}),intentMode:mode,intent:savedIntent,...(followUp?{followUp:followMeta()}:{}),assessmentSettings:readSettings(),description:description.value.trim(),resource:resource.value.trim(),notes:notes.value.trim()});
   };
   function openBooklet(test){
    const host=make('<section class="al-library tests-detail-page tf-page library-booklet cap-setup-booklet"><header class="tf-hero tests-detail-header"><h1 class="text-heading font-semibold tests-detail-title"></h1><div class="tests-detail-actions"><button type="button" class="btn btn-outline" data-follow-add>Add items</button><button type="button" class="btn" data-follow-use>Use test</button></div></header><div class="reviewgrid" hidden><aside><section><textarea id="instructions"></textarea><input id="timeLimit"><label><input id="reviewed" type="checkbox"></label></section></aside></div></section>');
    const selected=structuredClone(test.sourceTest||test);selected.id=test.id;selected.questions=structuredClone(test.questions);
    const previewModel={title:test.title,active:selected.id,tests:[selected],settings:{...(selected.assessmentSettings||{})}};
    modal.append(host);modal.classList.add('cap-setup-booklet-open');
    window.capReferenceDetails(host,{model:()=>previewModel,active:m=>m.tests[0],save:()=>{},esc,node:make,libraryPreview:true});
    const back=host.querySelector('.tf-hero a');back.href='#';back.addEventListener('click',event=>{event.preventDefault();host.remove();modal.classList.remove('cap-setup-booklet-open');grid.querySelector('[data-eval-test="'+CSS.escape(test.id)+'"]')?.focus();});
    host.querySelector('[data-follow-add]').onclick=()=>chooseTest(test.id,'add');
    host.querySelector('[data-follow-use]').onclick=()=>chooseTest(test.id,'use');
    host.querySelector('h1').tabIndex=-1;host.querySelector('h1').focus();
   }
   const setTestSource=value=>{
    testSource=value;evalId=null;
    testsCard.querySelectorAll('[data-tests-source]').forEach(tab=>{const on=tab.dataset.testsSource===value;tab.setAttribute('aria-selected',String(on));tab.tabIndex=on?0:-1;});
    layout.setAttribute('aria-labelledby',value==='mine'?'cap-tests-mine-tab':'cap-tests-library-tab');
    draw();
   };
   intentInput.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();findTests();}});
   intentInput.addEventListener('input',()=>{if(intentInput.value.trim()){intentInput.removeAttribute('aria-invalid');find('#cap-intent-error').hidden=true;}});
   find('[data-intent-find]').addEventListener('click',findTests);
   readOut.addEventListener('click',event=>{
    if(event.target.closest('[data-use-suggestion]')&&suggestion){intentInput.value=suggestion.sentence;applyIntent({...suggestion.intent,text:suggestion.sentence});intentInput.focus();}
    else if(event.target.closest('[data-dismiss-suggestion]')){suggestion=null;readOut.innerHTML='';intentInput.focus();}
   });
   testsCard.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&evalId){const id=evalId;evalId=null;draw();grid.querySelector(`[data-eval-test="${CSS.escape(id)}"]`)?.focus();return;}
    const tab=event.target.closest('[data-tests-source]');if(!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
    event.preventDefault();const next=tab.dataset.testsSource==='library'?'mine':'library';setTestSource(event.key==='Home'?'library':event.key==='End'?'mine':next);testsCard.querySelector('[aria-selected="true"][data-tests-source]').focus();
   });
   testsCard.addEventListener('click',event=>{
    const button=event.target.closest('button');if(!button)return;
    if(button.dataset.testsSource)return setTestSource(button.dataset.testsSource);
    if(button.hasAttribute('data-create-own'))return openOwn(!(ownOpen&&button.closest('.al-source-toolbar')));
    if(button.dataset.evalTest){const test=all().find(t=>t.id===button.dataset.evalTest);if(test)openBooklet(test);return;}
    if(button.hasAttribute('data-eval-close')){const id=evalId;evalId=null;draw();return grid.querySelector(`[data-eval-test="${CSS.escape(id)}"]`)?.focus();}
    if(button.dataset.intentUse)return chooseTest(button.dataset.intentUse,'use');
    if(button.dataset.intentAdd)return chooseTest(button.dataset.intentAdd,'add');
   });
   [gradeBox,subjectBox].forEach(box=>box.addEventListener('change',()=>{if(!currentIntent)draw();}));
   // A follow-up runs its intent as soon as Test setup opens (after open() has set the grade and subject).
   drawTests=()=>{if(followUp&&!followUpRan){followUpRan=true;findTests();}else draw();};draw();
  }
  return {open, remove:()=>modal.remove()};

 }
 window.capAssessmentSetup={create,itemPage,libraryPath,signature,settingDefaults,libraryCardMarkup};
})();
