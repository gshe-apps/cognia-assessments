/* Assign learners, Option B: session first, then learners (Figma CAP 1815:15378).
   A prototype option compared with Option A, learners first (audience-session-assignment.js),
   through the EPI-USE option switch (prototype-options.js). Both options read and write the
   same saved sessions (cogniaDeliverySessions), so switching keeps the teacher's work.
   Option B gives every test in the assessment its own sessions (session.testId); Option A
   shows all sessions together.
   Remove this file, its script tag and its educator.css block if Option A is chosen. */
(() => {
  // Session-first assignment is now the chosen flow; no prototype selector.
  window.capReferenceAssign = sessionFirst;

  function sessionFirst(page) {
    const key = 'cogniaDeliverySessions';
    const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const classes = [
      { id: '5a', name: 'Grade 5A', students: ['Aiden Brooks', 'Amara Singh', 'Ben Clarke', 'Chloe Martin', 'Daniel Kim', 'Emma Lewis'] },
      { id: '5b', name: 'Grade 5B', students: ['Finn Adams', 'Grace Chen', 'Hannah Davis', 'Isaac Evans'] },
    ];
    // 14 Dec: in the Results follow-up flow, the follow-up's learners come first as their own class, all preselected.
    const followUp = (() => { try { return sessionStorage.getItem('capFollowUpFlowV1') === '1' ? JSON.parse(localStorage.getItem('capFollowUpV1') || 'null') : null; } catch { return null; } })();
    if (followUp?.learners?.length) classes.unshift({ id: 'fu', name: followUp.cls || 'Follow-up learners', students: followUp.learners });
    // 18 Dec: Overview opens this screen (?roster=1) with its class or learners already picked (capAssignRosterV1 {cls, learners, at}).
    let preset = null;
    try { preset = JSON.parse(sessionStorage.getItem('capAssignRosterV1') || 'null'); } catch {}
    let stored;
    try { stored = JSON.parse(localStorage.getItem(key)); } catch {}
    let activeId = '';
    try { activeId = JSON.parse(localStorage.getItem('cogniaAssessmentTestsV1'))?.active || ''; } catch {}
    if (followUp?.learners?.length || !preset?.learners?.length || preset.model !== activeId || !(new URLSearchParams(location.search).has('roster') || sessionStorage.getItem('capOverviewJourneyV1') || stored?.presetAt === preset.at)) preset = null;
    if (preset) classes.unshift({ id: 'pre', name: preset.cls, students: preset.learners });
    // Profile photos for some learners, as on the Classes screen; everyone else shows initials.
    const photos = { 'Aiden Brooks': 'learner-jack-alfredo.png', 'Chloe Martin': 'learner-maria-gonzalez.png', 'Emma Lewis': 'learner-kathrine-benedict.png' };
    const students = classes.flatMap((c) => c.students.map((name, i) => ({ id: c.id + ':' + i, name, classId: c.id, support: c.id === '5a' && [1, 4].includes(i) })));
    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Johannesburg', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

    let tests;
    try { tests = JSON.parse(localStorage.getItem('cogniaAssessmentTestsV1'))?.tests; } catch {}
    tests = tests?.length ? tests.map((t) => ({ id: t.id, title: t.title || 'Untitled test' })) : [{ id: 'test-1', title: 'Fractions check' }];

    let data = stored;
    if (followUp?.learners?.length && data?.followUpAt !== followUp.createdAt) data = null;
    if (preset && data?.presetAt !== preset.at) data = null;
    // 21 Dec (person): a new session starts with no date, start or end time; Continue asks for all three.
    if (!data || !Array.isArray(data.sessions) || !data.sessions.length || data.allocationVersion !== 1 || !data.blankSchedule) {
      const startClass = followUp?.learners?.length ? 'fu' : preset ? 'pre' : '5a', firstClass = students.filter((s) => s.classId === startClass).map((s) => s.id);
      data = {
        allocationVersion: 1, classId: startClass, classIds: [startClass], recipients: firstClass, followUpAt: followUp?.learners?.length ? followUp.createdAt : undefined, presetAt: preset?.at,
        sessions: [{ id: 'session-1', name: 'Session 1', opens: '', due: '', scheduleFields: { date: '', start: '', end: '' }, customRecipients: true, recipients: firstClass }],
        blankSchedule: true, attempts: '1', time: 'None', accommodations: false,
      };
    }
    data.studentAccommodations ??= {};
    // Sessions saved before tests had their own sessions belong to the first test. A test with no
    // session yet starts with one, for the same learners as the first test's first session.
    data.sessions.forEach((s) => { if (!tests.some((t) => t.id === s.testId)) s.testId = tests[0].id; });
    const template = data.sessions.find((s) => s.testId === tests[0].id) || data.sessions[0];
    tests.forEach((t) => {
      if (!data.sessions.some((s) => s.testId === t.id)) {
        data.sessions.push({ id: 'session-' + t.id + '-1', testId: t.id, name: 'Session 1', opens: '', due: '', scheduleFields: { date: '', start: '', end: '' }, customRecipients: true, recipients: [...template.recipients] });
      }
    });
    let remembered = {};
    try { remembered = JSON.parse(localStorage.getItem('cogniaLearnerSupports')) || {}; } catch {}

    let testId = tests[0].id;
    const activeByTest = {};
    // 22 Dec: Overview opens an assigned test on one of its sessions (?edit=1&session=), with each learner's progress beside
    // their name once the session has started (capAssignProgressV1 {at, sessions: {id: {learner: {state, text}}}}).
    const editing = new URLSearchParams(location.search).has('edit') && document.documentElement.hasAttribute('data-cap-embed');
    const wanted = new URLSearchParams(location.search).get('session');
    if (editing && data.sessions.some((s) => s.id === wanted)) activeByTest[testId] = wanted;
    let progress = {};
    if (editing && preset) { try { const p = JSON.parse(sessionStorage.getItem('capAssignProgressV1') || 'null'); if (p?.at === preset.at) progress = p.sessions || {}; } catch {} }
    const progressOf = (s, id) => progress[s.id]?.[id];
    let classId = data.classIds?.[0] || '5a';
    let search = '';
    let pickerOpen=false;
    const pickerFolders=new Set();
    const settingsOpen = new Set();
    const expandedClasses = new Set([classes[0].id]);
    const testSessions = (id = testId) => data.sessions.filter((s) => s.testId === id);
    const active = () => testSessions().find((s) => s.id === activeByTest[testId]) || testSessions()[0];
    const sessionOf = (id) => testSessions().find((s) => s.recipients.includes(id));
    const supportsFor = (id) => data.studentAccommodations[id] || [];
    const hasSupports = (s) => s.support || supportsFor(s.id).length > 0;
    const initials = (name) => name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
    const learnerCount = (n) => n + (n === 1 ? ' learner' : ' learners');
    const testTitle = (id = testId) => tests.find((t) => t.id === id).title;
    const when = (s) => s.noLimit ? 'Available at any time' : new Date(s.opens).toLocaleString('en-US', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
    // 24 Nov: stacked session cards read "Nov 24, 09:00 - 09:30".
    const range = (s) => s.noLimit ? 'Available at any time' : !s.opens || !Number.isFinite(Date.parse(s.opens)) ? 'Not scheduled yet' : `${new Date(s.opens).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${s.opens.slice(11, 16)} - ${s.due.slice(11, 16)}`;
    const ICON = {
      filter: '<path d="M4 7h16M7 12h10M10 17h4"/>',
      list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
      file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
      folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
      support: '<circle cx="12" cy="12" r="10"/><path d="M12 7v5m0 5h.01"/>',
      profile: '<circle cx="12" cy="8" r="4"/><path d="M20 21v-2a8 8 0 0 0-16 0v2"/>',
      plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
      search: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
      circleCheck: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
      x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
      copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
      trash: '<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
      moreVertical: '<circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/>',
      users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>',
      calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
      chevron: '<path d="m6 9 6 6 6-6"/>',
    };
    const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;

    // Page shell, as Option A sets it up, without the "Tests in this assessment" section:
    // the test picker above the sessions replaces it.
    page.classList.add('allocation-page', 'assign-b-page', 'assign-session-review');
    const hero = page.querySelector('.tf-hero');
    hero.classList.add('allocation-hero');
    hero.querySelector('h1').textContent = 'Assign test';
    document.title = 'Assign test';
    // 18 Dec: a test assigned from the Test library goes back there, not to the old review step.
    let fromLibrary = false; try { fromLibrary = JSON.parse(localStorage.getItem('cogniaAssessmentTestsV1') || '{}').origin === 'library'; } catch {}
    if (fromLibrary) document.addEventListener('click', (e) => { if (!e.target.closest('[data-step-back], [data-fu-step-back]')) return; e.preventDefault(); e.stopImmediatePropagation(); location.assign('CAP-T21-AssessmentLibrary.dc.html'); }, true);
    hero.querySelector('p')?.remove();
    page.querySelector('.tf-top')?.remove();
    window.capRenderAssessmentProgress?.(hero.querySelector('.tf-steps'), 3, ['href="CAP-T04-Setup.dc.html"', 'href="CAP-T05-Questions.dc.html"', 'href="CAP-T06-Review.dc.html?stage=details"']);
    page.querySelectorAll('.tf-test-disclosure, .assessment-test-list').forEach((el) => el.remove());
    const form = page.querySelector('#deliveryForm');
    form.querySelector('.reviewgrid')?.remove();
    const host = document.createElement('div');
    host.className = 'assign-b';
    form.prepend(host);
    host.innerHTML = `
      <div class="assign-b-toolbar" hidden>
        <div class="tabs-list" role="group" aria-label="Test" data-tests></div>

      </div>
      <div class="assign-b-sessions" data-sessions></div>
      <section class="assign-b-learners" aria-labelledby="assign-b-learners-title">
        <div class="assign-b-roster-heading"><h2 class="text-body-base font-semibold" id="assign-b-learners-title">Assign learners</h2><div class="assign-b-search-row">
        <div class="popover-wrap popover-end assign-b-add-picker"><div class="search" role="search">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON.search}</svg>
          <input class="input search-input" type="search" placeholder="Search learners and classes" aria-label="Search learners and classes" role="combobox" aria-haspopup="dialog" aria-expanded="false" aria-controls="assign-b-picker" data-search>
          <span class="tooltip-wrap search-clear"><button class="btn btn-ghost btn-icon btn-sm" type="button" aria-label="Clear search">${icon('x')}</button><span class="tooltip" role="tooltip">Clear search</span></span>
        </div>
        <div class="popover" id="assign-b-picker" role="dialog" aria-label="Add classes or learners" hidden><div class="command"><div class="command-list" data-picker-options></div></div></div>
        </div></div>
        </div>
        <div class="assign-b-results">
          <div class="assign-b-class-list" data-list aria-label="Classes and learners"></div>
        </div>
        <div data-fu-alert></div>
        <p class="alert alert-destructive" data-error role="alert" tabindex="-1" hidden></p>
        <p class="sr-only" role="status" aria-live="polite" data-live></p>
      </section>`;
    const learnerSection=host.querySelector('.assign-b-learners');
    const announce = (message) => { host.querySelector('[data-live]').textContent = message; };
    const needsReview = () => data.recipients.some((id) => hasSupports(students.find((s) => s.id === id)));

    function save() {
      data.sessions.forEach((s) => { s.customRecipients = true; });
      data.recipients = [...new Set(data.sessions.flatMap((s) => s.recipients))];
      data.classIds = classes.map((c) => c.id).filter((id) => data.recipients.some((r) => r.startsWith(id + ':')));
      data.classId = data.classIds[0] || '5a';
      localStorage.setItem(key, JSON.stringify(data));
    }

    function drawTests() {
      const tabs=host.querySelector('[data-tests]');
      host.querySelector('.assign-b-toolbar').hidden=tests.length<2;
      tabs.innerHTML=tests.map(t=>`<button type="button" class="tab" data-test="${esc(t.id)}" aria-pressed="${t.id===testId}">${esc(t.title)}</button>`).join('');
    }


    const scheduleDisplay=(field,value)=>value?(field==='date'?new Date(value+'T12:00').toLocaleDateString('en-GB',{day:'2-digit',month:'long',year:'numeric'}):value):(field==='date'?'Select date':'Select time');
    // End after start, same day (the session rule Continue already applies). Show validation after Continue.
    let attempted = false;
    const timeProblem=s=>{if(s.noLimit)return '';const f=s.scheduleFields||{date:s.opens.slice(0,10),start:s.opens.slice(11,16),end:s.due.slice(11,16)};if(!f.date&&!f.start&&!f.end)return 'Add a date, start time and end time.';if(!f.date)return 'Select a date.';if(!f.start||!f.end)return 'Select a start and end time.';return f.end<=f.start?'End time must be later than start time.':'';};
    const sessionSchedule=s=>s.noLimit?'Available at any time':s.scheduleFields&&!s.scheduleFields.date&&!s.scheduleFields.start&&!s.scheduleFields.end?'Not scheduled yet':scheduleDisplay('date',s.scheduleFields?.date??s.opens.slice(0,10))+', '+scheduleDisplay('start',s.scheduleFields?.start??s.opens.slice(11,16))+' – '+scheduleDisplay('end',s.scheduleFields?.end??s.due.slice(11,16));
    // The date and start time sit under each session's name, so every session can be told apart without opening it.
    const tabWhen=s=>{const d=s.scheduleFields?.date??s.opens.slice(0,10),t=s.scheduleFields?.start??s.opens.slice(11,16);return s.noLimit?'Any time':!d?'No date yet':new Date(d+'T12:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}).replace(',','')+(t?', '+t:'')};
    function drawSessions() {
      const s=active(),count=s.recipients.length,disabled=s.noLimit?'disabled':'';
      // 18 Dec: Cognia date and time pickers (date-time-picker.js) in place of the browser's own.
      const schedule=(label,field,kind,value,end=false)=>window.capPicker.field({kind,field,label,value,end,disabled:!!disabled});
      const timeError=attempted ? timeProblem(s) : '';
      learnerSection.remove();
      host.querySelector('[data-sessions]').innerHTML=`
       <div class="assign-b-session-nav"><div class="assign-b-session-tabs" role="tablist" aria-label="Sessions for ${esc(testTitle())}">${testSessions().map(o=>`<button type="button" class="card assign-b-session-tab ${o.id===s.id?'font-semibold':''}" role="tab" aria-selected="${o.id===s.id}" aria-controls="assign-b-body-${esc(s.id)}" tabindex="${o.id===s.id?0:-1}" data-activate="${esc(o.id)}"><span class="assign-b-tab-name">${esc(o.name)}</span><span class="assign-b-tab-when text-muted-foreground" data-tab-when="${esc(o.id)}">${esc(tabWhen(o))}</span></button>`).join('')}</div><button type="button" class="btn btn-ghost" data-add-session>${icon('plus')}Add session</button></div>
       <section class="card assign-b-session" data-session="${esc(s.id)}" aria-label="${esc(s.name)}, ${esc(testTitle())}">
        <div class="assign-b-session-head">
         <h2 class="assign-b-session-name"><button type="button" class="btn btn-ghost" data-edit-session-name aria-label="Edit session name: ${esc(s.name)}"><span data-head-name>${esc(s.name||'Unnamed session')}</span><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m16 3 5 5-13 13H3v-5zM14 5l5 5"/></svg></button><input class="input" data-field="name" aria-label="Session name" required maxlength="80" value="${esc(s.name)}" hidden></h2>
         <div class="assign-b-session-tools"><div class="assign-b-stack-summary" ><span class="badge badge-secondary" data-session-count>${icon('users')}${learnerCount(count)}</span><span class="text-body-small font-semibold" data-session-schedule>${icon('calendar')}${esc(sessionSchedule(s))}</span></div>
          <div class="dropdown dropdown-end"><button type="button" class="btn btn-ghost btn-icon" aria-label="Actions for ${esc(s.name)}" aria-haspopup="menu" aria-expanded="false" aria-controls="assign-b-menu-${esc(s.id)}">${icon('moreVertical')}</button><div class="menu" role="menu" id="assign-b-menu-${esc(s.id)}" hidden>

           <button type="button" class="menu-item" role="menuitem" tabindex="-1" data-duplicate="${esc(s.id)}">${icon('copy')}Duplicate</button>
           <button type="button" class="menu-item is-destructive" role="menuitem" tabindex="-1" data-remove="${esc(s.id)}" ${testSessions().length===1?'disabled aria-disabled="true" title="Keep at least one session"':''}>${icon('trash')}Remove</button>
          </div></div>

         </div>
        </div>
        <div class="assign-b-session-body" id="assign-b-body-${esc(s.id)}">
         <section class="assign-b-setup" aria-label="Session setup">
          <div class="field assign-b-schedule-group"><span class="label text-body-base font-semibold">Schedule</span>${schedule('Date','date','date',s.scheduleFields?.date??s.opens.slice(0,10))}<div class="assign-b-schedule">${schedule('Start time','start','time',s.scheduleFields?.start??s.opens.slice(11,16))}${schedule('End time','end','time',s.scheduleFields?.end??s.due.slice(11,16),true)}</div><p class="field-error" id="assign-b-time-error-${esc(s.id)}" data-time-error${timeError?'':' hidden'}>${esc(timeError)}</p></div>
          <label class="field assign-b-attempts"><span class="label text-body-base font-semibold">Attempts</span><select class="select" id="attempts" aria-label="Attempts">${['1','2','3'].map(v=>`<option value="${v}" ${data.attempts===v?'selected':''}>${v} ${v==='1'?'attempt':'attempts'}</option>`).join('')}</select></label>
          <div class="assign-b-settings-content" data-advanced ${settingsOpen.has(s.id)?'':'hidden'}><label class="allocation-check"><input class="checkbox" type="checkbox" data-anytime ${s.noLimit?'checked':''}>Available at any time</label><label class="field"><span class="label">Time limit</span><select class="select" id="deliveryTime">${['None','5 minutes','10 minutes','15 minutes','20 minutes'].map(v=>`<option ${data.time===v?'selected':''}>${v}</option>`).join('')}</select></label></div>
          <label class="field assign-b-instructions"><span class="label text-body-base font-semibold">Instructions</span><textarea class="textarea" maxlength="500" aria-label="Session instructions" rows="4" data-instructions placeholder="Add instructions for learners, for example, what to do, what to focus on, or any important details.">${esc(s.instructions||'')}</textarea></label>
         </section>
         <div data-roster-slot></div>
        </div>
       </section>`;
      host.querySelector('[data-roster-slot]').append(learnerSection);
    }

    function drawLearners() {
      const session=active();
      const list=host.querySelector('[data-list]');
      const assignedClasses=classes.filter(c=>students.some(s=>s.classId===c.id&&session.recipients.includes(s.id)));
      if(!assignedClasses.length){list.replaceChildren();return;}
      const c=assignedClasses.find(c=>c.id===classId)||assignedClasses[0];classId=c.id;
      const compactClassTabs=assignedClasses.length>=5;
      const roster=students.filter(s=>s.classId===c.id&&session.recipients.includes(s.id));
      const shown=roster.filter(s=>!search.trim()||s.name.toLowerCase().includes(search.trim().toLowerCase())||c.name.toLowerCase().includes(search.trim().toLowerCase()));
      // Learners who still have to submit come first; someone who submitted can't be removed from the session.
      const ORDER={ns:0,score:1,done:2},at=s=>ORDER[progressOf(session,s.id)?.state]??0;
      if(progress[session.id])shown.sort((a,b)=>at(a)-at(b));
      const status=s=>{const p=progressOf(session,s.id);return !p?'':p.state==='done'?`<span class="text-body-small font-semibold">${esc(p.text)}</span>`:`<span class="badge ${p.state==='ns'?'badge-warning':'badge-secondary'}">${esc(p.text)}</span>`};
      const locked=s=>['score','done'].includes(progressOf(session,s.id)?.state);
      const rows=shown.map(s=>`<li class="item item-muted assign-b-row${locked(s)?' is-locked':''}" data-row="${s.id}">
        <span class="avatar avatar-lg assign-b-portrait" aria-hidden="true"><img src="assets/avatars/learner-portraits-atlas.png" alt="" width="1983" height="793" style="--portrait-column:${students.indexOf(s)%5};--portrait-row:${Math.floor(students.indexOf(s)/5)}"></span>
        <div class="item-content"><span class="text-body-small font-semibold">${esc(s.name)}</span></div>
        ${hasSupports(s)?`<button type="button" class="badge badge-warning" data-supports="${s.id}" aria-haspopup="dialog" aria-label="Review supports for ${esc(s.name)}" title="Review supports for ${esc(s.name)}">${icon('support')}<span class="assign-b-support-label font-normal">Supports</span></button>`:''}
        ${status(s)}${locked(s)?'':`<button type="button" class="btn btn-ghost btn-icon btn-sm" data-remove-learner="${s.id}" aria-label="Remove ${esc(s.name)} from this session">${icon('trash')}</button>`}
      </li>`).join('');
      list.innerHTML=`<div class="assign-b-class-browser">
        <div class="assign-b-class-toolbar"><div class="assign-b-class-tabs" role="tablist" aria-label="Classes in this session">${assignedClasses.map(t=>`<span class="assign-b-class-tab-wrap"><button type="button" class="card assign-b-class-tab" role="tab" id="assign-b-tab-${t.id}" aria-selected="${t.id===c.id}" aria-controls="assign-b-class-panel" tabindex="${t.id===c.id?'0':'-1'}" data-class-tab="${t.id}" aria-label="${esc(t.name)}, ${learnerCount(session.recipients.filter(id=>id.startsWith(t.id+':')).length)}" title="${esc(t.name)}">${esc(compactClassTabs?t.name.replace(/^Grade\s+/i,''):t.name)}<span class="badge badge-secondary">${session.recipients.filter(id=>id.startsWith(t.id+':')).length}</span></button><button type="button" class="btn btn-ghost btn-icon btn-sm" data-remove-class="${t.id}" aria-label="Remove ${esc(t.name)} from this session">${icon('x')}</button></span>`).join('')}</div>${c.id==='fu'?'<span class="text-body-small text-muted-foreground assign-b-fu-note">Preselected from Results</span>':''}<button type="button" class="btn btn-ghost" data-clear-class aria-label="Clear all classes and learners from this session">Clear all</button></div>

        <section class="card assign-b-class" id="assign-b-class-panel" role="tabpanel" tabindex="0" aria-labelledby="assign-b-tab-${c.id}"><div class="card-content">
          ${shown.length?`<div class="scroll-area assign-b-learner-scroll" tabindex="0" role="region" aria-label="Scroll ${esc(c.name)} learners"><ul class="assign-b-list" aria-label="${esc(c.name)} learners">${rows}</ul></div>`:'<div class="empty-state assign-b-empty-roster"><p class="empty-title">No matching learners</p><p>Try another learner or class name.</p></div>'}
        </div></section>
      </div>`;
    }

    function drawPicker(){
      const term=search.trim().toLowerCase(),session=active();
      const input=host.querySelector('[data-search]'),panel=host.querySelector('#assign-b-picker');
      input.setAttribute('aria-expanded',String(pickerOpen));panel.hidden=!pickerOpen;
      if(!pickerOpen)return;
      const groups=classes.map(c=>{
        const roster=students.filter(s=>s.classId===c.id);
        const classMatch=c.name.toLowerCase().includes(term),shown=roster.filter(s=>!term||classMatch||s.name.toLowerCase().includes(term));
        if(!shown.length)return '';
        const complete=roster.every(s=>session.recipients.includes(s.id)),open=pickerFolders.has(c.id)||!!term&&!classMatch;
        return `<div class="command-group"><div class="assign-b-picker-class">
          <button type="button" class="btn btn-ghost btn-icon btn-sm" data-picker-folder="${c.id}" aria-label="${open?'Close':'Open'} ${esc(c.name)} folder" aria-expanded="${open}" aria-controls="assign-b-picker-${c.id}">${icon('chevron')}</button>
          <button type="button" class="command-item" data-picker-add-class="${c.id}" aria-label="Add entire ${esc(c.name)}" ${complete?'disabled':''}>${icon('folder')}<span>${esc(c.name)}</span><span class="assign-b-picker-action">${complete?'Added':icon('plus')}</span></button>
        </div><div class="assign-b-picker-learners" id="assign-b-picker-${c.id}" ${open?'':'hidden'}>${shown.map(s=>{
          const added=session.recipients.includes(s.id), assigned=sessionOf(s.id);
          return `<button type="button" class="command-item" data-picker-add-learner="${s.id}" aria-label="Add ${esc(s.name)}" ${added?'disabled':''}>${icon('profile')}<span>${esc(s.name)}</span><span class="assign-b-picker-action">${added?'Added':assigned?esc(assigned.name):icon('plus')}</span></button>`;
        }).join('')}</div></div>`;
      }).join('');
      host.querySelector('[data-picker-options]').innerHTML=groups||'<p class="command-empty">No classes or learners found.</p>';
    }
    function openPicker(){pickerOpen=true;drawPicker();}
    function closePicker(){pickerOpen=false;drawPicker();}
    host.querySelector('[data-search]').addEventListener('click',openPicker);
    document.addEventListener('pointerdown',event=>{if(pickerOpen&&!event.target.closest('.assign-b-add-picker'))closePicker();});

    function update() { host.querySelector("[data-error]").hidden=true; save(); drawTests(); drawSessions(); drawLearners(); drawPicker(); drawFollowUp(); }

    // 14 Dec: follow-up learners left out of every session; the page footer reads the counts from capFollowUpAssign.
    function drawFollowUp() {
      const slot = host.querySelector('[data-fu-alert]');
      if (!slot || !followUp?.learners?.length) return;
      const group = students.filter((x) => x.classId === 'fu'), missing = group.filter((x) => !testSessions().some((t) => t.recipients.includes(x.id)));
      const names = missing.map((x) => x.name), who = names.length === 1 ? names[0] : names.length === 2 ? names.join(' and ') : names.slice(0, 2).join(', ') + ' and ' + (names.length - 2) + ' more';
      slot.innerHTML = missing.length ? `<div class="alert alert-destructive assign-b-fu-alert" role="status">${icon('support')}<div class="alert-title">${missing.length === 1 ? '1 learner has' : missing.length + ' learners have'} no session</div><div class="alert-description">${esc(who)} will miss the follow-up unless assigned to a session.</div><div class="assign-b-fu-undo"><button type="button" class="btn btn-outline btn-sm" data-fu-undo>Undo removal</button></div></div>` : '';
      window.capFollowUpAssign = { assigned: group.length - missing.length, total: group.length };
      document.dispatchEvent(new CustomEvent('cap-follow-up-assign', { detail: window.capFollowUpAssign }));
    }

    // Keep the current roster intact until a transfer is explicitly confirmed.
    const moveDialog=document.createElement('dialog');
    moveDialog.className='dialog dialog-sm';
    moveDialog.setAttribute('aria-labelledby','transfer-title');
    moveDialog.innerHTML='<form method="dialog"><div class="dialog-header"><h2 class="dialog-title" id="transfer-title">Move learners?</h2><p class="dialog-description"></p></div><div class="dialog-footer"><button class="btn btn-secondary" value="cancel" autofocus>Cancel</button><button class="btn" value="move">Move</button></div></form>';
    document.body.append(moveDialog);
    function addLearners(group,id){
      const target=active();
      const incoming=group.filter(s=>!target.recipients.includes(s.id));
      const sources=testSessions().filter(s=>s!==target&&incoming.some(x=>s.recipients.includes(x.id)));
      const apply=()=>{
        incoming.forEach(s=>setLearner(s.id,true));
        classId=id;search='';host.querySelector('[data-search]').value='';
        update();host.querySelector('[data-search]').focus();
      };
      if(!sources.length)return apply();
      const moving=incoming.filter(x=>sessionOf(x.id));
      const empty=sources.filter(s=>s.recipients.every(r=>incoming.some(x=>x.id===r)));
      const who=moving.length===1?moving[0].name:moving.length+' learners';
      moveDialog.querySelector('h2').textContent='Move '+who+' to '+target.name+'?';
      moveDialog.querySelector('p').textContent='Each learner can take this test in one session. Moving them removes them from '+sources.map(s=>s.name).join(', ')+'.'+(empty.length?' This will leave '+empty.map(s=>s.name).join(', ')+' empty. Add learners there or remove the empty session before continuing.':'')+(incoming.length>moving.length?' The other '+(incoming.length-moving.length)+' learners will also be added.':'');
      closePicker();moveDialog.returnValue='';
      moveDialog.querySelector('form').onsubmit=e=>{e.preventDefault();moveDialog.close();if(e.submitter?.value==='move')apply();else host.querySelector('[data-search]').focus()};
      moveDialog.showModal();
    }

    function setLearner(id, on) {
      const session = active();
      const from = sessionOf(id);
      testSessions().forEach((s) => { s.recipients = s.recipients.filter((r) => r !== id); });
      if (on) {
        session.excludedRecipients=(session.excludedRecipients||[]).filter(r=>r!==id);
        session.recipients.push(id);
        if (!Object.hasOwn(data.studentAccommodations, id) && remembered[id]) data.studentAccommodations[id] = [...remembered[id]];
      }
      const name = students.find((s) => s.id === id).name;
      if (on && from && from.id !== session.id) announce(`${name} moved from ${from.name} to ${session.name}.`);
      else announce(on ? `${name} added to ${session.name}.` : `${name} removed from ${session.name}.`);
    }

    // A new session goes on top, and the one before it joins the folders underneath.
    // Duplicating copies the name, date, times and access settings, not the learners: a learner takes
    // a test in one session only.
    function addSession(source) {
      const last = source || testSessions().at(-1);
      const id = 'session-' + Date.now();
      const copy = source ? { ...source, name: source.name + ' copy' } : { opens: '', due: '', scheduleFields: { date: '', start: '', end: '' }, name: 'Session ' + (testSessions().length + 1) };
      data.sessions.push({ ...copy, id, testId, customRecipients: true, recipients: [] });
      activeByTest[testId] = id;
      update();
      host.querySelector('[data-edit-session-name]')?.click();
      announce(`${active().name} added to ${testTitle()}. Add classes or learners using the search field.`);
    }

    host.addEventListener('click', (event) => {
      const b = event.target.closest('button');
      if (!b) return;
      if(b.hasAttribute('data-edit-session-name')){
        b.hidden=true;const input=b.parentElement.querySelector('input');input.hidden=false;input.focus();input.select();return;
      }
      if(b.hasAttribute('data-session-access')){
        const id=active().id;settingsOpen.has(id)?settingsOpen.delete(id):settingsOpen.add(id);
        update();host.querySelector(settingsOpen.has(id)?'[data-anytime]':'.assign-b-session-tools .dropdown > button').focus();return;
      }
      if(b.hasAttribute('data-clear-class')){
        active().recipients=[];active().excludedRecipients=[];
        search='';host.querySelector('[data-search]').value='';pickerOpen=false;
        update();host.querySelector('[data-search]').focus();
        announce('All classes and learners removed from '+active().name+'.');return;
      }
      if(b.dataset.removeClass){active().recipients=active().recipients.filter(id=>!id.startsWith(b.dataset.removeClass+':'));update();host.querySelector('[data-search]').focus();return;}
      if(b.dataset.pickerFolder){event.stopPropagation();const id=b.dataset.pickerFolder;pickerFolders.has(id)?pickerFolders.delete(id):pickerFolders.add(id);drawPicker();host.querySelector('[data-picker-folder="'+id+'"]').focus();return;}
      if(b.dataset.pickerAddClass){event.stopPropagation();const id=b.dataset.pickerAddClass;addLearners(students.filter(s=>s.classId===id),id);return;}
      if(b.dataset.pickerAddLearner){event.stopPropagation();const learner=students.find(s=>s.id===b.dataset.pickerAddLearner);addLearners([learner],learner.classId);return;}
      if(b.dataset.classTab){classId=b.dataset.classTab;drawLearners();host.querySelector('[data-class-tab="'+classId+'"]').focus();return;}
      if(b.hasAttribute('data-fu-undo')){students.filter((x)=>x.classId==='fu'&&!testSessions().some((t)=>t.recipients.includes(x.id))).forEach((x)=>setLearner(x.id,true));classId='fu';update();announce('Learners added back to this session');return;}
      if(b.dataset.removeLearner){const id=b.dataset.removeLearner;if(active().recipients.includes(id))setLearner(id,false);active().excludedRecipients=[...new Set([...(active().excludedRecipients||[]),id])];update();(host.querySelector('[data-class-tab="'+classId+'"]')||host.querySelector('[data-search]')).focus();return;}
      if (b.hasAttribute('data-add-session')) { addSession(); return; }
      if (b.dataset.test) {
        testId = b.dataset.test;
        update();
        host.querySelector('[data-edit-session-name]')?.focus();
        announce(`Showing sessions for ${testTitle()}.`);
        return;
      }
      if (b.dataset.activate) {
        activeByTest[testId] = b.dataset.activate;
        update();
        host.querySelector('[data-activate="'+active().id+'"]')?.focus();
        return;
      }
      if (b.dataset.class) { classId = b.dataset.class; drawLearners(); return; }
      if (b.dataset.supports) { openSupports(students.find((s) => s.id === b.dataset.supports)); return; }
      if (b.dataset.duplicate) { addSession(data.sessions.find((s) => s.id === b.dataset.duplicate)); return; }
      if (b.dataset.remove) {
        const sessions=testSessions();
        const gone=sessions.find(s=>s.id===b.dataset.remove);
        if(!gone||sessions.length<=1)return;
        data.sessions = data.sessions.filter((s) => s !== gone);
        delete activeByTest[testId];
        update();
        host.querySelector('[data-add-session]').focus();
        announce(`${gone.name} removed. Its learners are no longer assigned for ${testTitle()}.`);
        return;
      }
      if (b.closest('.search-clear')) {
        search = host.querySelector('[data-search]').value = '';
        drawLearners();drawPicker();
        host.querySelector('[data-search]').focus();
      }
    });
    host.addEventListener('keydown',event=>{
      const input=host.querySelector('[data-search]');
      if(event.key==='Escape'&&pickerOpen){event.preventDefault();event.stopPropagation();closePicker();input.focus();return;}
      if(event.target===input&&event.key==='ArrowDown'){event.preventDefault();openPicker();host.querySelector('#assign-b-picker button:not(:disabled)')?.focus();return;}
      if(event.target.closest('#assign-b-picker')&&['ArrowDown','ArrowUp'].includes(event.key)){
        event.preventDefault();const buttons=[...host.querySelectorAll('#assign-b-picker button:not(:disabled)')].filter(b=>b.getClientRects().length),i=buttons.indexOf(event.target);buttons[(i+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length]?.focus();return;
      }
      const sessionTab=event.target.closest('[data-activate]');
      if(sessionTab&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){
        event.preventDefault();const tabs=testSessions(),index=tabs.indexOf(active());
        const next=tabs[event.key==='Home'?0:event.key==='End'?tabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length];
        activeByTest[testId]=next.id;update();host.querySelector('[data-activate="'+next.id+'"]').focus();return;
      }
      const tab=event.target.closest('[data-class-tab]');
      if(!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      event.preventDefault();
      const assigned=classes.filter(c=>students.some(s=>s.classId===c.id&&active().recipients.includes(s.id)));
      const index=assigned.findIndex(c=>c.id===classId);
      classId=assigned[event.key==='Home'?0:event.key==='End'?assigned.length-1:(index+(event.key==='ArrowRight'?1:-1)+assigned.length)%assigned.length].id;
      drawLearners();host.querySelector('[data-class-tab="'+classId+'"]').focus();
    });
    host.addEventListener('change', (event) => {
      const el = event.target;
      if (el.id === 'attempts' || el.id === 'deliveryTime') { data.attempts = host.querySelector('#attempts').value; data.time = host.querySelector('#deliveryTime').value; save(); return; }
      if (el.hasAttribute('data-anytime')) { active().noLimit = el.checked; settingsOpen.add(active().id); update(); }
    });
    host.addEventListener('input', (event) => {
      const el = event.target;
      if (el.matches('[data-search]')) {search=el.value;pickerOpen=true;drawLearners();drawPicker();return;}
      if (!el.closest('[data-session]')) return;
      const s = active();
      const card = el.closest('[data-session]');
      if (el.dataset.field === 'name') {
        s.name = el.value;
        card.querySelector('[data-head-name]').textContent = el.value || 'Unnamed session';
      } else if (el.dataset.field) {
        const date = card.querySelector('[data-field=date]').value;
        s.scheduleFields={date,start:card.querySelector('[data-field=start]').value,end:card.querySelector('[data-field=end]').value};
        s.opens = date + 'T' + s.scheduleFields.start;
        s.due = date + 'T' + card.querySelector('[data-field=end]').value;
        const display=card.querySelector('[data-schedule-value="'+el.dataset.field+'"]');
        if(display)display.textContent=scheduleDisplay(el.dataset.field,el.value);
        card.querySelector('[data-session-schedule]').innerHTML=icon('calendar')+esc(sessionSchedule(s));
        const tab=host.querySelector('[data-tab-when="'+s.id+'"]');if(tab)tab.textContent=tabWhen(s);
        const problem=attempted ? timeProblem(s) : '',err=card.querySelector('[data-time-error]'),endBtn=card.querySelector('[data-schedule-value="end"]')?.closest('.dt-trigger');
        if(err){err.textContent=problem;err.hidden=!problem;}
        if(endBtn){if(problem.startsWith('End')){endBtn.setAttribute('aria-invalid','true');endBtn.setAttribute('aria-describedby',err.id);}else{endBtn.removeAttribute('aria-invalid');endBtn.removeAttribute('aria-describedby');}}
      }
      if (el.hasAttribute('data-instructions')) s.instructions = el.value;
      save();
    });
    host.addEventListener('focusout',event=>{
      const input=event.target;if(input.dataset.field!=='name')return;
      input.hidden=true;input.parentElement.querySelector('[data-edit-session-name]').hidden=false;
    });
    host.addEventListener('keydown',event=>{
      if(event.target.dataset.field==='name'&&['Enter','Escape'].includes(event.key)){
        event.preventDefault();event.target.blur();host.querySelector('[data-edit-session-name]').focus();
      }
    });
    host.addEventListener('toggle', (event) => {
      if (event.target.matches('.assign-b-settings')) event.target.open ? settingsOpen.add(active().id) : settingsOpen.delete(active().id);
    }, true);

    // Review supports: opened from the button that shows on row hover or focus. 25 Nov: supports are an A to Z list.
    const supportOptions = ['Language support', 'Read aloud', 'Visual model', 'Step-by-step hint', 'Extension', 'Text-to-speech', 'Zoom / Magnifier', 'Extended time', 'High contrast', 'Color overlay', 'Braille (BRF)', 'Calculator'];
    const supportPaths = [
  '<path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" />',
  '<path d="M12 5v16" /><path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z" />',
  '<rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />',
  '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" /><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" /><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />',
  '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  '<path d="M12 4v16" /><path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2" /><path d="M9 20h6" />',
  '<circle cx="11" cy="11" r="8" /><line x1="21" x2="16.65" y1="21" y2="16.65" /><line x1="11" x2="11" y1="8" y2="14" /><line x1="8" x2="14" y1="11" y2="11" />',
  '<line x1="10" x2="14" y1="2" y2="2" /><line x1="12" x2="15" y1="14" y2="11" /><circle cx="12" cy="14" r="8" />',
  '<circle cx="12" cy="12" r="10" /><path d="M12 18a6 6 0 0 0 0-12v12z" />',
  '<circle cx="15" cy="9" r="7" /><circle cx="9" cy="15" r="7" />',
  '<circle cx="12" cy="5" r="1" /><circle cx="19" cy="5" r="1" /><circle cx="5" cy="5" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" /><circle cx="12" cy="19" r="1" /><circle cx="19" cy="19" r="1" /><circle cx="5" cy="19" r="1" />',
  '<rect width="16" height="20" x="4" y="2" rx="2" /><line x1="8" x2="16" y1="6" y2="6" /><line x1="16" x2="16" y1="14" y2="18" /><path d="M16 10h.01" /><path d="M12 10h.01" /><path d="M8 10h.01" /><path d="M12 14h.01" /><path d="M8 14h.01" /><path d="M12 18h.01" /><path d="M8 18h.01" />'
    ];
    const dialog = document.createElement('dialog');
    dialog.className = 'dialog cap-setup-modal allocation-support-dialog';
    dialog.setAttribute('aria-labelledby', 'assign-b-support-title');
    dialog.setAttribute('aria-describedby','assign-b-support-description');
 dialog.innerHTML = `
  <form class="cap-setup-view">
   <div class="cap-setup-heading dialog-header">
    <div class="allocation-support-heading-copy">
     <h2 class="dialog-title" id="assign-b-support-title" tabindex="-1" autofocus>Review supports</h2>
     <p class="dialog-description" id="assign-b-support-description">Select the accommodations and supports for this learner.</p>
    </div>
    <button class="btn btn-ghost btn-icon dialog-close" type="button" data-cancel aria-label="Close review supports">${icon('x')}</button>
   </div>
   <div class="cap-setup-fields">
    <p class="allocation-support-learner text-body-base font-semibold"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="5" /><path d="M20 21a8 8 0 0 0-16 0" /></svg><span data-support-student></span></p>
    <fieldset class="allocation-support-options"><legend class="sr-only">Learner supports</legend><div class="cap-setup-columns" data-support-options></div></fieldset>
   </div>
   <div class="cap-setup-buttons dialog-footer">
     <label class="check text-body-small cap-setup-optional"><input class="checkbox" type="checkbox" name="remember">Save supports for future assignments</label>
     <button class="btn btn-ghost btn-lg" type="button" data-cancel>Cancel</button>
     <button class="btn btn-lg" type="submit">Save supports</button>
    </div>
  </form>`;
    page.append(dialog);
    let supportLearner;
    function openSupports(learner) {
      supportLearner = learner;
      dialog.querySelector('[data-support-student]').textContent = learner.name;
      const chosen = supportsFor(learner.id);
  dialog.querySelector('[data-support-options]').innerHTML=[...new Set([...supportOptions,...chosen])].map(option=>
   `<label class="card allocation-support-choice"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${supportPaths[supportOptions.indexOf(option)] || '<path d="M5 12h14" /><path d="M12 5v14" />'}</svg><input class="checkbox" name="support" type="checkbox" value="${esc(option)}" ${chosen.includes(option)?'checked':''}><span class="text-body-base font-semibold">${esc(option)}</span></label>`
  ).join('');
      dialog.querySelector('[name=remember]').checked = Object.hasOwn(remembered, learner.id);
      dialog.showModal();
    }
    dialog.querySelectorAll('[data-cancel]').forEach((b) => b.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('close', () => {
      const row=host.querySelector(`[data-row="${supportLearner?.id}"]`);
      (row?.querySelector('button.badge')||row?.querySelector('[data-remove-learner]'))?.focus();
    });
    dialog.querySelector('form').addEventListener('submit', (event) => {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      data.studentAccommodations[supportLearner.id] = values.getAll('support');
      if (values.has('remember')) remembered[supportLearner.id] = [...supportsFor(supportLearner.id)];
      else delete remembered[supportLearner.id];
      localStorage.setItem('cogniaLearnerSupports', JSON.stringify(remembered));
      data.accommodations = false;
      update();
      dialog.close();
      announce('Learner supports saved for ' + supportLearner.name + '.');
    });

    // Continue: the same checks as Option A, for every test's sessions.
    page.addEventListener('click', (event) => {
      if (!event.target.closest('a[href="CAP-T09-ConfirmAssignment.dc.html"]')) return;
      let message = '';
      attempted = true;
      const empty = data.sessions.find((s) => !s.recipients.length);
      const incomplete = data.sessions.find((s) => !s.name.trim() || (!s.noLimit && (timeProblem(s) || !Number.isFinite(Date.parse(s.opens)) || !Number.isFinite(Date.parse(s.due)) || s.due <= s.opens)));
      const problem = empty || incomplete;
      if (empty) message = `Add at least one learner to ${empty.name || 'each session'} in ${testTitle(empty.testId)}, or remove that session.`;
      else if (incomplete) message = !incomplete.name.trim() ? `Give each session in ${testTitle(incomplete.testId)} a name.` : `${incomplete.name} in ${testTitle(incomplete.testId)}: ${timeProblem(incomplete) || 'Set a date, start time and end time.'}`;
      const error = host.querySelector('[data-error]');
      if (problem) {
        event.preventDefault();
        testId = problem.testId;
        activeByTest[testId] = problem.id;
        update();
        if (!empty && problem.name.trim() && timeProblem(problem)) {
          error.hidden = true;
          const inline = host.querySelector('[data-time-error]');
          inline.tabIndex = -1;
          inline.focus({preventScroll:true});
          inline.scrollIntoView({block:'nearest'});
          return;
        }
        error.textContent = message;
        error.hidden = false;
        error.focus();
        return;
      }
      error.hidden = true;
      // 24 Nov: when assigned learners have supports, a modal asks the teacher to confirm before moving on.
      if (needsReview() && !data.accommodations) {
        event.preventDefault();
        confirmNext = event.target.closest('a').getAttribute('href');
        confirmDialog.showModal();
        return;
      }
      save();
      if (editing) { event.preventDefault(); sendChanges(); }
    });
    // Editing an assigned test saves straight back to Overview: there is nothing new to confirm.
    function sendChanges() {
      const first = data.sessions.filter((s) => s.opens).sort((a, b) => a.opens.localeCompare(b.opens))[0];
      parent.postMessage({ type: 'cap-assigned', delivery: data, title: '', opens: first?.opens || '', due: first?.due || '' }, location.origin);
    }
    let confirmNext = '';
    const confirmDialog = document.createElement('dialog');
    confirmDialog.className = 'dialog assign-b-confirm';
    confirmDialog.setAttribute('role', 'alertdialog');
    confirmDialog.setAttribute('aria-labelledby', 'assign-b-confirm-title');
    confirmDialog.setAttribute('aria-describedby', 'assign-b-confirm-text');
    confirmDialog.innerHTML = `<div class="dialog-header">
        <h2 class="dialog-title" id="assign-b-confirm-title">Have you checked supports?</h2>
        <p class="dialog-description" id="assign-b-confirm-text">Some learners you assigned have supports. Check them before you continue.</p>
      </div>
      <div class="dialog-footer">
        <button class="btn btn-ghost btn-lg" type="button" data-confirm-cancel>Go back</button>
        <button class="btn btn-lg" type="button" data-confirm-ok>Yes, continue</button>
      </div>`;
    page.append(confirmDialog);
    confirmDialog.querySelectorAll('[data-confirm-cancel]').forEach((b) => b.addEventListener('click', () => confirmDialog.close()));
    confirmDialog.querySelector('[data-confirm-ok]').addEventListener('click', () => {
      data.accommodations = true;
      save();
      confirmDialog.close();
      if (editing) sendChanges(); else location.href = confirmNext;
    });

    update();
  }
})();
