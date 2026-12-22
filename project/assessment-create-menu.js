/* Shared Create assessment entry point and setup flow. */
(() => {
  const svg = (path) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  const setupUrl = 'CAP-T04-Setup.dc.html?create=';
  const initialSetup = {title:'Fall 2026',grade:'5',subject:'Mathematics',standard:'5.NF.A.2'};

  function continueSetup({assessmentSettings,...details}){
    const {itemPage,libraryPath,signature}=window.capAssessmentSetup;
    // 9 Dec: a test chosen on Test setup. Add items starts the new assessment with that test's items in the item builder,
    // so the teacher can add more; Use test (for one of My tests) goes straight to review. Library tests used as they are
    // keep the library route below.
    // A follow-up from Results keeps its link to the source assessment, so it always takes this route.
    const source=details.sourceTest||((details.intentMode==='add'||details.followUp)&&(window.cogniaAssessmentForms||[]).find(f=>f.id===details.libraryForm));
    if(source){
      const id='test-'+Date.now(),questions=JSON.parse(JSON.stringify(source.questions||source.items||[]));
      const grade=String(source.grade||details.grade),subject=source.subject||details.subject,page=source.page||itemPage({subject,grade});
      const test={...(details.sourceTest?JSON.parse(JSON.stringify(details.sourceTest)):{}),id,title:source.title,grade,subject,standard:source.standard||'',pathway:source.pathway||details.pathway,
        libraryForm:details.sourceTest?undefined:source.id,page,description:source.description||details.description,resource:details.resource,notes:details.notes,
        intent:details.intent||source.intent,followUp:details.followUp,state:{chosen:questions.map(q=>q.id),written:{},edits:{}},questions};
      window.capPreserveAssessment?.();
      localStorage.setItem('cogniaAssessmentTestsV1',JSON.stringify({title:details.title,active:id,tests:[test],settings:assessmentSettings,origin:'builder'}));
      localStorage.removeItem('cogniaDeliverySessions');
      sessionStorage.setItem('capCreateConfirmed:'+id,signature({...test,title:details.title}));
      location.href=details.intentMode==='use'?(details.followUp?'CAP-T08-AudienceDelivery.dc.html':'CAP-T06-Review.dc.html?stage=details'):page;
      return;
    }
    if(details.libraryForm){
      window.capStartLibraryForm(details.libraryForm,{title:details.title,assessmentSettings,description:details.description,resource:details.resource,notes:details.notes,directAssignment:details.assignLibrary});
      return;
    }
    const id='test-'+Date.now();
    const page=itemPage(details);
    const test={id,...details,title:details.testName||'New test',page,state:{chosen:[],written:{},edits:{}},questions:[],recommendationPending:document.documentElement.dataset.createTest==='1'&&details.pathway!==libraryPath};
    const model={title:details.title,active:id,tests:[test],settings:assessmentSettings,origin:'builder'};
    window.capPreserveAssessment?.();
    localStorage.setItem('cogniaAssessmentTestsV1',JSON.stringify(model));
    localStorage.removeItem('cogniaDeliverySessions');
    sessionStorage.setItem('capCreateConfirmed:'+id,signature(details));
    location.href=details.pathway===libraryPath?'CAP-T21-AssessmentLibrary.dc.html':page;
  }

  document.addEventListener('DOMContentLoaded',()=>{
    if(!location.pathname.endsWith('/CAP-T04-Setup.dc.html'))return;
    const params=new URLSearchParams(location.search);
    if(!params.has('create'))return;
    const main=document.querySelector('main');
    if(!main)return;
    let current;try{current=JSON.parse(localStorage.getItem('cogniaAssessmentTestsV1'))}catch{}
    // 22 Dec: Add test on a booklet. The page starts empty with the assessment's own settings, then adds the test to it.
    const addTo=params.get('add')==='1'?window.capAddTestContext?.():null,addBase=addTo&&(addTo.base||current);
    const resuming=params.has('resume')&&current?.tests?.length,fromItems=params.get('from')==='items',adding=Boolean(!resuming&&addBase?.tests?.length);
    const activeTest=resuming?(current.tests.find(test=>test.id===current.active)||current.tests[0]):null;
    // 9 Dec: the subject and grade chosen when the assessment was named carry into Test setup.
    const scoped={...initialSetup,...(params.get('subject')?{subject:params.get('subject')}:{}),...(params.get('grade')?{grade:params.get('grade')}:{})};
    if(scoped.subject!==initialSetup.subject||scoped.grade!==initialSetup.grade)scoped.standard='';
    // 9 Dec: Create follow-up on Results hands over the intent, learner group and source assessment.
    let followUp=null;if(params.has('followup')){try{followUp=JSON.parse(localStorage.getItem('capFollowUpV1')||'null');}catch{}}
    if(followUp)scoped.testName=params.get('title')||'Follow-up';
    const values=resuming?{...activeTest,title:current.title,testName:activeTest.title,assessmentSettings:current.settings}:adding?(({grade,subject,standard})=>({title:addBase.title,testName:'New test',grade:String(grade||'5'),subject:subject||'Mathematics',standard:standard||'',assessmentSettings:addBase.settings}))(addBase.tests.find(test=>test.id===addBase.active)||addBase.tests[0]):scoped;
    const pageIntent=()=>{const text=document.getElementById('ct-intent')?.value.trim()||'';return text?{text}:null;};
    const addTest=({title,testName,assessmentSettings,...scope})=>{
      const id='test-'+Date.now(),test={id,...scope,title:testName||'New test',intent:pageIntent(),instructions:document.getElementById('ct-instructions')?.value.trim()||'',
        page:window.capAssessmentSetup.itemPage(scope),state:{chosen:[],written:{},edits:{}},questions:[],recommendationPending:true};
      const tools=[...document.querySelectorAll('[data-ct-tool][aria-pressed="true"]')].map(b=>b.dataset.ctTool);
      if(!window.capCommitAddTest(test,{...assessmentSettings,tools}))return;
      sessionStorage.setItem('capCreateConfirmed:'+id,window.capAssessmentSetup.signature(test));
      location.assign(test.page);
    };
    const submit=details=>{
      if(adding)return addTest(details);
      if(!resuming)return continueSetup(details);
      let saved;try{saved=JSON.parse(localStorage.getItem('cogniaAssessmentTestsV1'))}catch{}
      if(!saved?.tests?.length)return;
      const test=saved.tests.find(test=>test.id===saved.active)||saved.tests[0];
      const {title,testName,assessmentSettings,...scope}=details;
      Object.assign(test,scope,{title:testName||test.title,page:window.capAssessmentSetup.itemPage(details)});
      if(fromItems){const text=document.getElementById('ct-intent')?.value.trim()||'';const prior=saved.intent||{};test.intent=text?(text===prior.text?prior:{text}):null;saved.intent=test.intent;}
      if(addTo)test.intent=pageIntent();
      saved.title=title;saved.settings={...saved.settings,...assessmentSettings};
      localStorage.setItem('cogniaAssessmentTestsV1',JSON.stringify(saved));
      sessionStorage.setItem('capCreateConfirmed:'+test.id,window.capAssessmentSetup.signature({...details,title:saved.tests.indexOf(test)>0?test.title:title}));
      location.assign(test.page);
    };
    main.className='main ws-frame cap-create-main';
    main.replaceChildren();
    const returnTo=params.get('returnTo');
    const resultsBack=returnTo&&/^CAP-T13-Results\.dc\.html(?:[?#]|$)/.test(returnTo)?returnTo:'CAP-T13-Results.dc.html'+(followUp?.cls?'?class='+encodeURIComponent(followUp.cls):'');
    const setup=window.capAssessmentSetup.create({
      host:main,initial:values,showAssessmentTitle:true,allowLibrary:true,asPage:true,showIntent:!resuming&&!adding,followUp:resuming?null:followUp,
      onSubmit:submit,
      onBack:params.has('followup')?()=>location.assign(resultsBack):undefined,
      onClose:()=>location.assign(fromItems?'CAP-T12-QuestionLibrary.dc.html?restoreSelection=1':params.get('from')==='overview'?'CAP-T01-Overview.dc.html':'CAP-T03-Assessments.dc.html')
    });
    // 30 Nov: arriving from the Create assessment modal with a title goes straight to Test details.
    const entryTitle=resuming?current.title:adding?addBase.title:params.get('title')||'';
    setup.open(values,{initialSource:params.get('create')==='library'?'library':'scratch',entryTitle,startWithDetails:resuming||Boolean(entryTitle)});
  });

  /* options.onClose(submitted) replaces the default focus return, e.g. to reopen a previous modal. */
  window.capOpenNewAssessment = (trigger, options = {}) => {
    const {create}=window.capAssessmentSetup;
    const initial=initialSetup;
    const host=trigger.closest('.theme-assessments')||document.body;
    let submitted=false;
    const setup=create({
      host,
      showAssessmentTitle:true,
      allowLibrary:true,
      initial,
      onClose(){
        setup.remove();
        if(options.onClose)return options.onClose(submitted);
        (trigger.isConnected?trigger:document.getElementById(trigger.id))?.focus();
      },
      onSubmit(details){
        submitted=true;
        continueSetup(details);
      }
    });
    setup.open(initial);
  };

  /* Use assessment library: pick a ready-made Cognia assessment in a modal (Figma 1504:5530).
     Same fixed size and theme background as the setup modal; choosing one opens Test details. */
  window.capOpenLibraryPicker = (trigger) => {
    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const forms = window.cogniaAssessmentForms || [];
    const host = trigger.closest('.theme-assessments') || document.body;
    const fileIcon = '<span class="icon-accent"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8" /><path d="M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z" /><path d="M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1" /></svg></span>'; /* 17 Nov: Lucide files, an assessment (several tests); a single test keeps file-text */
    const wrap = document.createElement('div');
    wrap.innerHTML = `<dialog class="dialog cap-setup-modal cap-library-modal" aria-labelledby="cap-library-title">
      <div class="cap-setup-heading dialog-header">
        <h2 class="dialog-title" id="cap-library-title" tabindex="-1" autofocus>Select a ready-to-use assessment</h2>
        <button class="btn btn-ghost btn-icon dialog-close" type="button" data-close-library aria-label="Close">${svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>')}</button>
      </div>
      <div class="search search-md" role="search">
        ${svg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>').replace('<svg','<svg class="search-icon"')}
        <input class="input search-input" type="search" aria-label="Search assessments" placeholder="Search assessments" autocomplete="off" data-library-search>
      </div>
      <ul class="cap-library-list" aria-label="Ready-to-use assessments">${forms.map((f) => {
        const qs = f.questions || [];
        const points = qs.reduce((n, q) => n + Number(q.marks || 0), 0);
        return `<li data-library-match="${esc([f.title,f.subject,'Grade '+f.grade,f.standard].join(' ').toLowerCase())}"><button type="button" class="cap-library-item" data-library-form="${esc(f.id)}">
          ${fileIcon}
          <span class="cap-library-copy"><strong>${esc(f.title)}</strong><span class="text-body-small text-muted-foreground">Grade ${esc(f.grade)} ${esc(f.subject)}</span><span class="text-body-small">Includes test: ${esc(f.title)}</span></span>
          <span class="cap-library-meta"><span class="badge badge-secondary">1 Test</span><span class="text-body-small text-muted-foreground">${qs.length} ${qs.length === 1 ? 'item' : 'items'}</span><span class="text-body-small text-muted-foreground">${points} ${points === 1 ? 'point' : 'points'}</span></span>
        </button></li>`;
      }).join('')}</ul>
      <p class="text-body-small text-muted-foreground" data-library-empty role="status" hidden>No assessments match. Try another search.</p>
    </dialog>`;
    const modal = wrap.firstElementChild;
    host.append(modal);
    modal.querySelector('[data-library-search]').addEventListener('input',event=>{
      const query=event.target.value.trim().toLowerCase();
      const rows=[...modal.querySelectorAll('[data-library-match]')];
      rows.forEach(row=>row.hidden=!row.dataset.libraryMatch.includes(query));
      modal.querySelector('[data-library-empty]').hidden=rows.some(row=>!row.hidden);
    });
    const close = () => { modal.close(); };
    modal.addEventListener('close', () => { modal.remove(); (trigger.isConnected ? trigger : document.getElementById(trigger.id))?.focus(); });
    modal.addEventListener('click', (event) => {
      if (event.target === modal || event.target.closest('[data-close-library]')) return close();
      const item = event.target.closest('[data-library-form]');
      if (!item) return;
      if (window.capStartLibraryForm) window.capStartLibraryForm(item.dataset.libraryForm);
      else location.href = 'CAP-T21-AssessmentLibrary.dc.html';
    });
    modal.showModal();
  };

  window.capOpenAssessmentChoices = (trigger) => {
    const modal = document.createElement('dialog');
    modal.className = 'dialog cap-create-choice';
    modal.setAttribute('aria-labelledby', 'cap-create-choice-title');
    modal.innerHTML = `
      <div class="dialog-header">
        <h2 class="dialog-title" id="cap-create-choice-title" tabindex="-1" autofocus>Create assessment</h2>
        <form method="dialog" class="dialog-close">
          <button class="btn btn-ghost btn-icon" type="submit" aria-label="Close">${svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>')}</button>
        </form>
      </div>
      <form method="dialog" class="dialog-footer cap-create-choice-actions">
        <button class="btn" type="submit" value="scratch">New assessment</button>
        <button class="btn btn-ghost" type="submit" value="library">Choose from library</button>
      </form>`;
    const host = trigger.closest('.theme-assessments') || document.body;
    host.append(modal);
    modal.addEventListener('close', () => {
      modal.remove();
      if (modal.returnValue === 'scratch') window.capOpenNewAssessment(trigger);
      else if (modal.returnValue === 'library') window.capOpenLibraryPicker(trigger);
      else trigger.focus();
    });
    modal.showModal();
  };

  /* Start creation directly; the initial name step continues to Test details. */
  window.capOpenCreateAssessment = (trigger, mode = 'scratch') => {
    const from=location.pathname.endsWith('/CAP-T01-Overview.dc.html')?'&from=overview':'';
    const setup=window.capAssessmentSetup.create({
      host:document.body,initial:initialSetup,showAssessmentTitle:true,allowLibrary:true,asPage:true,entryMode:mode,
      onName:(title,scope={})=>location.assign(setupUrl+'scratch'+from+'&title='+encodeURIComponent(title)+(scope.subject?'&subject='+encodeURIComponent(scope.subject):'')+(scope.grade?'&grade='+encodeURIComponent(scope.grade):'')),
      onSubmit:continueSetup,
      onClose:()=>{setup.remove();trigger?.isConnected&&trigger.focus();}
    });
    setup.open(initialSetup,{initialSource:mode});
  };

  window.capMountAssessmentCreateMenu = (root) => {
    const host = root.querySelector('[data-assessment-create-menu]');
    if (!host || host.firstElementChild) return;
    const overview=location.pathname.endsWith('/CAP-T01-Overview.dc.html');
    /* 21 Dec (flow QC): Assign & Schedule starts from a test. Assign assessment opens the Assessment Builder test
       library, where Preview, Assign, sessions and Confirm are the current screens (no older Create new assessment
       dialog, Test setup page or bottom progress bar). */
    if(/\/CAP-T03-/.test(location.pathname)){
      host.innerHTML='<a class="btn btn-ghost" id="create-assessment-trigger" href="CAP-T21-AssessmentLibrary.dc.html">'+svg('<path d="M12 5v14"/><path d="M5 12h14"/>')+'Assign assessment</a>';
      return;
    }
    host.innerHTML = '<button type="button" class="btn '+(overview?'btn-lg':'btn-ghost')+'" id="create-assessment-trigger">'+svg('<path d="M12 5v14"/><path d="M5 12h14"/>')+'Create assessment</button>';
    const button=host.querySelector('#create-assessment-trigger');
    button.addEventListener('click',()=>window.capOpenCreateAssessment(button,'scratch'));
    const params=new URLSearchParams(location.search);
    if(params.get('create')==='new'){
      params.delete('create');
      history.replaceState(history.state,'',location.pathname+(params.size?'?'+params.toString():'')+location.hash);
      queueMicrotask(()=>button.click());
    }
  };
})();
