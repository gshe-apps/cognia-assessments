(() => {
 // 30 Nov: Results moved to the Results page (CAP-T13). Old links to Overview's Results tab go there.
 if (new URLSearchParams(location.search).get('view') === 'results') { location.replace('CAP-T13-Results.dc.html'); return; }
 function ready() {
  const root = document.querySelector('.od-dashboard');
  if (!root || root.dataset.overviewReady) return;
  root.dataset.overviewReady = 'true';
  window.capMountAssessmentCreateMenu(root);

  // Lucide SVG paths, with color inherited from the Cognia icon class.
  const icons = {
   calendar: '<path d="M8 2v3" /><path d="M16 2v3" /><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" />',
   check: '<circle cx="12" cy="12" r="10" /><path d="m16 9-5.5 5.5L8 12" />',
   clock: '<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />',
   circleAlert: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
   left: '<path d="m15 18-6-6 6-6" />',
   right: '<path d="m9 18 6-6-6-6" />',
   arrowUpRight: '<path d="M7 7h10v10" /><path d="M7 17 17 7" />',
   users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><path d="M16 3.128a4 4 0 0 1 0 7.744" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><circle cx="9" cy="7" r="4" />',
  fileCheck: '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="m9 15 2 2 4-4" />',
  circleDashed: '<path d="M10.1 2.182a10 10 0 0 1 3.8 0" /><path d="M13.9 21.818a10 10 0 0 1-3.8 0" /><path d="M17.609 3.721a10 10 0 0 1 2.69 2.7" /><path d="M2.182 13.9a10 10 0 0 1 0-3.8" /><path d="M20.279 17.609a10 10 0 0 1-2.7 2.69" /><path d="M21.818 10.1a10 10 0 0 1 0 3.8" /><path d="M3.721 6.391a10 10 0 0 1 2.7-2.69" /><path d="M6.391 20.279a10 10 0 0 1-2.69-2.7" />',
  };
  const icon = (name, tone = '') => '<svg class="icon'+(tone ? ' icon-'+tone : '')+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
  const weekButton = (step, direction, label) => `<span class="tooltip-wrap">
   <button type="button" class="btn btn-ghost btn-icon" data-week-step="${step}" aria-label="${label}">${icon(direction)}</button>
   <span class="tooltip" role="tooltip" aria-hidden="true">${label}</span>
  </span>`;
  const data = window.capOverviewCalendar;
  const {today, weekStart, addDays} = data;
  const dayName = new Intl.DateTimeFormat('en-US', {weekday:'short'});
  const shortDate = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric'});
  const fullDate = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric', year:'numeric'});
  const monthName = new Intl.DateTimeFormat('en-US', {month:'long', year:'numeric'});
  const longDate = new Intl.DateTimeFormat('en-US', {weekday:'long', month:'long', day:'numeric', year:'numeric'});
  let view = 'month';
  let first = new Date(today.getFullYear(), today.getMonth(), 1);

  const workdays = 5;
  const eventsOn = date => data.events.filter(item=>+data.date(item)===+date).sort((a,b)=>a.start-b.start);
  const scoringQueue = 'CAP-T14-ScoringQueue.dc.html';
  const scoring = window.capFractionsScoring;
  const scoringAssessment = data.events.find(item => item.id === 'fractions-check');
  const eventLink = item => {
   if (item.status==='review') return scoringQueue;
   if (item.status==='pencil') return 'CAP-T03-Assessments.dc.html?view=drafts';
   if (item.status==='check') return data.results.href(item);
   return 'CAP-T09-ConfirmAssignment.dc.html?view=assigned&calendarEvent='+item.id;
  };
  const statusLabels = {
   check: 'Completed',
   review: 'Needs review',
   pending: 'Scheduled',
   pencil: 'Still in draft'
  };
  const statusIcon = {check:'check',review:'circleAlert',pending:'clock',pencil:'circleDashed'};
  const listTone = {check:'success',review:'warning',pending:'theme-light',pencil:'secondary'};
  const hero = root.querySelector('.od-hero');
  const title = hero.querySelector('h1');
  // 1 Dec: the page is titled Overview, with the calendar on the left and Class performance and Needs scoring on the right.
  title.textContent = 'Overview';
  const heading = document.createElement('div');
  title.before(heading);
  heading.append(title);

  const calendar = root.querySelector('.od-calendar');
  calendar.removeAttribute('aria-labelledby');
  calendar.setAttribute('aria-label', 'Assessment calendar');

  // 1 Dec: a month picker with previous and next buttons on the left, and the Week / Month switch on the right.
  const monthOptions = Array.from({length:12}, (_, i) => new Date(2026, 7 + i, 1));
  // 1 Dec (later): no card around the calendar; the days are white tiles on the page.
  calendar.classList.add('od-cal-card');
  calendar.innerHTML = `
   <div class="od-week-toolbar od-cal-toolbar">
    <div class="od-date-controls od-cal-controls" aria-label="Calendar navigation">
     ${weekButton(-1,'left','Previous month')}
     <select class="select select-md od-cal-month" aria-label="Month" data-calendar-month>${monthOptions.map(d => `<option value="${d.getFullYear()}-${d.getMonth()}">${monthName.format(d)}</option>`).join('')}</select>
     <span class="text-body-base font-semibold od-cal-range" data-week-range aria-live="polite"></span>
     ${weekButton(1,'right','Next month')}
    </div>
    <div class="od-cal-actions">
     <div class="tabs-list assessment-source-switcher od-cal-view" role="tablist" aria-label="Calendar view">
      <button type="button" class="tab" role="tab" id="od-cal-tab-week" aria-controls="od-cal-panel" aria-selected="false" tabindex="-1" data-calendar-view="week">Week</button>
      <button type="button" class="tab" role="tab" id="od-cal-tab-month" aria-controls="od-cal-panel" aria-selected="true" data-calendar-view="month">Month</button>
     </div>
     <span class="tooltip-wrap">
      <button type="button" class="btn btn-ghost btn-icon od-side-toggle" aria-controls="od-side" aria-expanded="true" aria-label="Hide side panel" data-side-toggle></button>
      <span class="tooltip" role="tooltip" aria-hidden="true">Hide side panel</span>
     </span>
    </div>
   </div>
   <div class="od-week-viewport" role="tabpanel" id="od-cal-panel" aria-labelledby="od-cal-tab-month"><div class="od-week-grid" data-overview-days></div></div>`;

  const esc = text => String(text ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const firstHour = 8;
  const endHour = 16;
  const percentOfDay = minute => (minute - firstHour * 60) / ((endHour - firstHour) * 60) * 100;
  const clock = new Intl.DateTimeFormat('en-US', {hour:'numeric', minute:'2-digit'});
  const hourLabel = new Intl.DateTimeFormat('en-US', {hour:'numeric'});
  const clockDate = minute => new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, minute);
  const timeOf = item => clock.formatRange(clockDate(item.start),clockDate(item.end));
  const info = (label,value) => `<div><dt class="text-body-small text-muted-foreground">${esc(label)}</dt><dd class="text-body-base font-semibold">${esc(value)}</dd></div>`;
  const points = items => items.reduce((total,item)=>total+(Number(item.marks)||1),0);
  const archiveKey = 'cogniaAssessmentArchiveV1';
  const readArchive = () => {
   try { return JSON.parse(localStorage.getItem(archiveKey) || '[]') || []; }
   catch { return []; }
  };

  function openPreview(item, trigger) {
   const date = fullDate.format(data.date(item));
   let draft, body, heading, tone, action;
   if(item.status==='check'){
    heading='Results at a glance'; tone='success';
    const total = item.scores.length;
    const max = points(item.questions);
    const average = Math.round(item.scores.reduce((sum,[,scores])=>sum+scores.reduce((a,b)=>a+b,0),0)/total/max*100);
    body = `<dl class="od-event-metrics">${info('Learners submitted',total+' of '+total)}${info('Average score',average+'%')}${info('Points available',max)}</dl>
     <section class="od-event-performance" aria-labelledby="od-event-chart">
      <h3 class="text-body-base font-semibold" id="od-event-chart">Average score by item</h3>
      ${item.questions.map((q,i)=>{
       const score = Math.round(item.scores.reduce((sum,[,scores])=>sum+scores[i],0)/(total*q.marks)*100);
       return `<div class="od-event-score"><span>Item ${i+1}</span><div class="progress" role="progressbar" aria-label="Item ${i+1} average score" aria-valuenow="${score}" style="--value:${score}%"><div class="progress-indicator"></div></div><strong>${score}%</strong></div>`;
      }).join('')}
     </section>`;
    action=`<a class="btn btn-lg" href="${eventLink(item)}">View results</a>`;
   } else if(item.status==='review'){
    heading='Scoring queue'; tone='warning';
    body=`<dl class="od-event-metrics">${info('Written responses to score',item === scoringAssessment ? scoring.pendingCount() : item.responsesToScore)}${info('Learners assigned',item.learnerCount)}</dl>`;
    action=`<a class="btn btn-lg" href="${eventLink(item)}">Open scoring queue</a>`;
   } else if(item.status==='pencil'){
    heading='Draft progress'; tone='secondary';
    const model=data.assessment(item), id='assessment-'+model.active;
    draft=readArchive().find(entry=>entry.id===id&&entry.status==='draft') || {id,title:item.title,status:'draft',step:1,model};
    const questions=draft.model.tests.flatMap(test=>test.questions||[]);
    const step=draft.step===2?2:1;
    body=`<section class="od-event-draft card"><div class="card-content">
     <p class="text-body-small text-muted-foreground">Step ${step} of 4</p>
     <h3 class="text-body-base font-semibold">${step===2?'Review':'Add your items'}</h3>
     <p class="text-body-small text-muted-foreground">${step===2?'Review the items, instructions and settings.':'Add or edit questions before reviewing the test.'}</p>
     <div class="progress" role="progressbar" aria-label="Current builder step" aria-valuemin="0" aria-valuemax="4" aria-valuenow="${step}" style="--value:${step*25}%"><div class="progress-indicator"></div></div>
    </div></section><dl class="od-event-metrics">${info('Items added',questions.length)}${info('Total points',points(questions))}</dl>`;
    action='<button type="button" class="btn btn-lg" data-resume-calendar-draft>Continue draft</button>';
   } else {
    heading='Session details'; tone='info';
    body=`<dl class="od-event-metrics">${info('Duration',(item.end-item.start)+' minutes')}${info('Assessment type',item.type)}${info('Subject',item.subject||data.subject)}</dl>
     <p class="text-body-small text-muted-foreground">Learners can start at ${esc(clock.format(clockDate(item.start)))} on ${esc(date)}. You can still edit the test until then.</p>`;
    action=`<a class="btn btn-lg" href="${eventLink(item)}">Review test</a>`;
   }
   // 1 Dec: a richer preview: a tinted header in the card's colour, fact tiles, the status section and the learners.
   const tile = (ic, label, value) => `<div class="od-ep-fact"><span class="od-ep-fact-icon" aria-hidden="true">${icon(ic)}</span><div><dt class="text-body-small text-muted-foreground">${esc(label)}</dt><dd class="text-body-base font-semibold">${esc(value)}</dd></div></div>`;
   const itemCount = draft ? draft.model.tests.flatMap(test => test.questions || []).length : (item.questions?.length ?? '—');
   const roster = ['Ava Patel','Noah Kim','Zoe Martin','Aiden Brooks','Amara Singh','Ben Clarke','Chloe Martin','Daniel Kim','Emma Lewis','Finn Walker','Grace Lee','Harper Scott','Isaac Turner','Jade Morgan','Kai Robinson','Leo Adams','Maya Patel','Nina Lopez','Owen Hall','Priya Shah','Quinn Baker','Ruby Evans','Sam Carter','Tara Young'];
   const photoOf = {'Ava Patel':'learner-maria-gonzalez.png','Noah Kim':'learner-jack-alfredo.png','Zoe Martin':'learner-kathrine-benedict.png'};
   const total = learnersOf(item);
   const max = item.questions ? points(item.questions) : 0;
   const people = (item.scores ? item.scores.map(([name, marks], i) => ({name:/^Learner \d/.test(name) ? roster[i % roster.length] : name, pct:max ? Math.round(marks.reduce((a, b) => a + b, 0) / max * 100) : null}))
    : Array.from({length:total}, (_, i) => ({name:roster[i % roster.length], pct:null})));
   const initials = name => name.split(' ').map(part => part[0]).join('').slice(0, 2);
   const learnerTag = (person, i) => person.pct != null
    ? `<span class="badge badge-${person.pct >= 70 ? 'success' : person.pct >= 40 ? 'warning' : 'destructive'}">${person.pct}%</span>`
    : item.status === 'review' && i < (item === scoringAssessment ? scoring.pendingCount() : item.responsesToScore || 0) ? '<span class="badge badge-warning">To score</span>'
    : item.status === 'pencil' ? '' : '<span class="badge badge-secondary">Assigned</span>';
   const shown = people.slice(0, 6);
   const learners = `<section class="od-ep-section" aria-labelledby="od-ep-learners">
     <div class="od-ep-section-head"><h3 class="text-body-base font-semibold" id="od-ep-learners">Learners</h3><span class="badge badge-secondary">${total}</span></div>
     <ul class="od-ep-learners" role="list">${shown.map((person, i) => `<li class="od-ep-learner">
      <span class="avatar" aria-hidden="true">${photoOf[person.name] ? `<img src="assets/avatars/${photoOf[person.name]}" alt="">` : esc(initials(person.name))}</span>
      <span class="text-body-small font-semibold od-ep-learner-name">${esc(person.name)}</span>${learnerTag(person, i)}
     </li>`).join('')}</ul>
     ${total > shown.length ? `<p class="text-body-small text-muted-foreground">and ${total - shown.length} more learners</p>` : ''}
    </section>`;
   const dialog=document.createElement('dialog');
   dialog.className='dialog od-event-preview od-ep';
   dialog.setAttribute('aria-labelledby','od-event-title');
   dialog.innerHTML=`<div class="od-ep-hero" data-status="${item.status}">
    <div class="od-ep-hero-top"><span class="badge badge-${tone}">${draft?'Draft':statusLabels[item.status]}</span>
     <button class="btn btn-ghost btn-icon dialog-close" type="button" aria-label="Close preview"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button></div>
    <h2 class="dialog-title" id="od-event-title" tabindex="-1" autofocus>${esc(draft?.title||item.title)}</h2>
    <p class="text-body-small od-ep-sub">${esc([item.type + ' test', item.classLabel, item.subject || data.subject].join(' · '))}</p>
   </div>
   <div class="dialog-body od-ep-body">
    <dl class="od-ep-facts">${tile('calendar','Date',draft ? 'Not scheduled' : date)}${tile('clock','Time',draft ? '—' : timeOf(item))}${tile('fileCheck','Items',itemCount)}${tile('users','Learners',total)}</dl>
    <section class="od-ep-section" aria-labelledby="od-ep-status"><h3 class="text-body-base font-semibold" id="od-ep-status">${heading}</h3>${body}</section>
    ${learners}
   </div>
   <div class="dialog-footer"><button class="btn btn-ghost btn-lg" type="button" data-dismiss-event>Close</button>${action}</div>`;
   dialog.addEventListener('close',()=>{dialog.remove();trigger.focus({preventScroll:true});},{once:true});
   dialog.querySelector('[data-dismiss-event]').onclick=()=>dialog.close();
   if(draft)dialog.querySelector('[data-resume-calendar-draft]').onclick=()=>{
    const entries=readArchive();
    if(!entries.some(entry=>entry.id===draft.id&&entry.status==='draft')){
     localStorage.setItem(archiveKey,JSON.stringify([...entries,{...draft,sample:true,updatedAt:new Date().toISOString()}]));
    }
    window.capOpenSaved(draft.id);
   };
   root.closest('.theme-assessments').append(dialog);
   dialog.showModal();
  }

  // 1 Dec (later): school days only (Monday to Friday). Each assessment is a small card: lavender, or grey for a draft,
  // with its title, class and two learner photos with how many more are assigned. A month day shows one card,
  // with "+N more" beside the date when there are more; the week view uses the same cards in its time slots. Each card opens its preview.
  const learnerPhotos = ['learner-maria-gonzalez.png','learner-jack-alfredo.png','learner-kathrine-benedict.png'];
  const learnersOf = item => item.learnerCount || item.scores?.length || 24;
  const avatars = item => {
   const k = [...item.id].reduce((t, c) => t + c.charCodeAt(0), 0) % learnerPhotos.length;
   const pics = [learnerPhotos[k], learnerPhotos[(k + 1) % learnerPhotos.length]];
   return `<span class="od-avatars" aria-hidden="true">${pics.map(src => `<span class="avatar avatar-sm"><img src="assets/avatars/${src}" alt=""></span>`).join('')}<span class="avatar avatar-sm od-avatars-more text-body-small font-semibold">+${Math.max(0, learnersOf(item) - 2)}</span></span>`;
  };
  const evCard = (item, extra = '') => `<a class="od-ev-card" data-status="${item.status}" href="${esc(eventLink(item))}" data-overview-event="${esc(item.id)}" aria-haspopup="dialog"
    aria-label="${esc([item.title, item.classLabel, timeOf(item), statusLabels[item.status]].join(', '))}">
    <span class="text-body-small font-semibold od-ev-title">${esc(item.title)}</span>
    <span class="od-ev-meta"><span class="text-body-small text-muted-foreground">${esc(item.classLabel)}</span>${avatars(item)}</span>${extra}
   </a>`;
  function monthGrid() {
   const start = new Date(first.getFullYear(), first.getMonth(), 1);
   const end = new Date(first.getFullYear(), first.getMonth() + 1, 0);
   // The first Monday on or before the 1st, unless the 1st is a weekend: then the Monday after.
   const day = (start.getDay() + 6) % 7;
   const startOfGrid = addDays(start, day >= 5 ? 7 - day : -day);
   const rowCount = Math.ceil((Math.round((end - startOfGrid) / 864e5) + 1) / 7);
   const cells = Array.from({length:rowCount * 5}, (_, index) => addDays(startOfGrid, Math.floor(index / 5) * 7 + index % 5));
   return `<div class="od-month-grid od-mgrid" aria-label="${monthName.format(start)}">
    ${cells.slice(0, 5).map(date => `<div class="od-month-weekday text-body-small" aria-hidden="true">${dayName.format(date)}</div>`).join('')}
    ${cells.map((date, index) => {
     const inMonth = date.getMonth() === start.getMonth();
     const items = inMonth ? eventsOn(date) : [];
     const visible = 1;
     const isToday = +date === +today;
     const label = (inMonth && date.getDate() !== 1) ? String(date.getDate()) : shortDate.format(date);
     return `<section class="od-mcell${inMonth ? '' : ' od-month-outside'}${isToday ? ' is-today' : ''}" aria-label="${longDate.format(date)}${items.length ? `, ${items.length} ${items.length === 1 ? 'assessment' : 'assessments'}` : ''}">
      <div class="od-mcell-top"><span class="od-mcell-date text-body-small font-semibold" ${isToday ? 'aria-current="date"' : ''}>${esc(label)}</span>
      ${items.length > visible ? `<div class="od-month-more">
       <button type="button" class="btn btn-ghost btn-xs" popovertarget="od-month-more-${index}" aria-label="+${items.length - visible} more ${items.length - visible === 1 ? 'assessment' : 'assessments'} on ${longDate.format(date)}">+${items.length - visible} more</button>
       <div class="popover od-month-popover" id="od-month-more-${index}" popover role="group" aria-label="More assessments on ${longDate.format(date)}">
        ${items.slice(visible).map(item => evCard(item)).join('')}
       </div>
      </div>` : ''}</div>
      ${items.slice(0, visible).map(item => evCard(item)).join('')}
     </section>`;
    }).join('')}
   </div>`;
  }

  function timedEvent(item) {
   const top = percentOfDay(item.start);
   const height = percentOfDay(item.end) - top;
   const short = item.end - item.start <= 30;
   return `<a class="od-timed-event od-ev-card${short ? ' is-short' : ''}" data-status="${item.status}" href="${esc(eventLink(item))}" data-overview-event="${esc(item.id)}" aria-haspopup="dialog"
     style="--od-event-start: ${top}%; --od-event-duration: ${height}%"
     aria-label="${esc([item.title, item.classLabel, timeOf(item), statusLabels[item.status]].join(', '))}" title="${esc(item.title + ', ' + item.classLabel + ', ' + timeOf(item))}">
    <span class="text-body-small font-semibold od-ev-title">${esc(item.title)}</span>
    ${short ? '' : `<span class="od-ev-meta"><span class="text-body-small text-muted-foreground">${esc(item.classLabel)}</span>${avatars(item)}</span>`}
   </a>`;
  }

  function weekGrid() {
   const dates = Array.from({length:workdays}, (_, index) => addDays(first, index));
   const hours = Array.from({length:endHour - firstHour}, (_, index) => firstHour + index);
   const slots = '<span class="od-timetable-slot"></span>'.repeat(hours.length);
   const now = new Date();
   const minute = now.getHours()*60 + now.getMinutes();
   const showMarker = dates.some(date => +date===+today) && minute>=firstHour*60 && minute<endHour*60;
   const markerLabel = `${now.getHours()}:${String(now.getMinutes()).padStart(2,'0')}`;
   return `<div class="od-timetable">
    <div class="od-timetable-head">
     <div aria-hidden="true"></div>
     ${dates.map(date => `<h3 class="od-timetable-date" ${+date===+today?'aria-current="date"':''}>
      ${dayName.format(date)} ${date.getDate()}
     </h3>`).join('')}
    </div>
    <div class="od-timetable-body" style="--od-marker-position: ${percentOfDay(minute)}%; --od-hour-count: ${hours.length}">
     <div class="od-timetable-hours" aria-hidden="true">
      ${hours.map(hour => `<div class="od-timetable-hour"><span>${hourLabel.format(clockDate(hour * 60))}</span></div>`).join('')}
     </div>
     ${showMarker?`<div class="od-timetable-marker" aria-hidden="true"><span>${markerLabel}</span></div>`:''}
     ${dates.map((date, index) => `<section class="od-timetable-day" style="grid-column: ${index + 2}" aria-label="${dayName.format(date)}, ${fullDate.format(date)}"
        ${showMarker && +date===+today?'data-today':''}>
      <div class="od-timetable-slots" aria-hidden="true">${slots}</div>
      ${eventsOn(date).map(timedEvent).join('')}
     </section>`).join('')}
    </div>
   </div>`;
  }

  function draw() {
   const last = addDays(first,4);
   const month = calendar.querySelector('[data-calendar-month]');
   const range = calendar.querySelector('[data-week-range]');
   month.value = `${first.getFullYear()}-${first.getMonth()}`;
   month.hidden = view !== 'month';
   range.hidden = view === 'month';
   range.textContent = view === 'month' ? '' : shortDate.format(first)+' – '+fullDate.format(last);
   calendar.querySelectorAll('[data-week-step]').forEach(button=>{
    const label = (Number(button.dataset.weekStep)<0?'Previous ':'Next ')+view;
    button.setAttribute('aria-label',label);
    button.nextElementSibling.textContent = label;
   });
   calendar.querySelectorAll('[data-calendar-view]').forEach(button => {
    const on = button.dataset.calendarView === view;
    button.setAttribute('aria-selected', String(on));
    button.tabIndex = on ? 0 : -1;
   });
   calendar.querySelector('[role="tabpanel"]').setAttribute('aria-labelledby', 'od-cal-tab-' + view);
   const days = calendar.querySelector('[data-overview-days]');
   days.dataset.view = view;
   days.innerHTML = view==='month' ? monthGrid() : weekGrid();
  }
  calendar.addEventListener('keydown', event => {
   const tab = event.target.closest('[data-calendar-view]');
   if (!tab || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
   event.preventDefault();
   const next = calendar.querySelector(`[data-calendar-view="${tab.dataset.calendarView === 'week' ? 'month' : 'week'}"]`);
   next.focus();
   next.click();
  });
  calendar.addEventListener('change', event => {
   const pick = event.target.closest('[data-calendar-month]');
   if (!pick) return;
   const [y, m] = pick.value.split('-').map(Number);
   first = new Date(y, m, 1);
   draw();
  });

  calendar.addEventListener('click', event => {
   const trigger=event.target.closest('[data-overview-event]');
   if(trigger){
    event.preventDefault();
    const overflow = trigger.closest('.od-month-popover');
    const focusReturn = overflow?.previousElementSibling || trigger;
    overflow?.hidePopover();
    openPreview(data.events.find(item=>item.id===trigger.dataset.overviewEvent),focusReturn);
    return;
   }
   if (event.target.closest('[data-side-toggle]')) { toggleSide(); return; }
   const step = event.target.closest('[data-week-step]');
   const toggle = event.target.closest('[data-calendar-view]');
   if (step) {
    const direction = Number(step.dataset.weekStep);
    first = view==='month' ? new Date(first.getFullYear(),first.getMonth()+direction,1) : addDays(first,7*direction);
   } else if (toggle && toggle.dataset.calendarView!==view) {
    const nextView = toggle.dataset.calendarView;
    if (nextView==='week' && first.getDay()!==1) {
     first = monthName.format(first)===monthName.format(today) ? weekStart : addDays(first,(8-first.getDay())%7);
    }
    if (nextView==='month') first = new Date(first.getFullYear(), first.getMonth(), 1);
    view = nextView;
   } else if (event.target.closest('[data-calendar-today]')) first = view==='month' ? today : weekStart;
   else return;
   draw();
  });
  draw();
  side();
  // 1 Dec: Overview opens on Month with the side panel closed.
  setSide(true);
 }

 // 1 Dec (later): the button beside Week / Month hides and shows the right-hand panel; the calendar widens smoothly.
 const panelIcon = open => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M15 3v18" />${open ? '<path d="m8 9 3 3-3 3" />' : '<path d="m10 15-3-3 3-3" />'}</svg>`;
 function setSide(collapsed) {
  const home = document.querySelector('.od-home');
  const button = document.querySelector('[data-side-toggle]');
  const aside = document.getElementById('od-side');
  if (!home || !button || !aside) return;
  home.classList.toggle('is-side-collapsed', collapsed);
  aside.inert = collapsed;
  const label = collapsed ? 'Show side panel' : 'Hide side panel';
  button.setAttribute('aria-expanded', String(!collapsed));
  button.setAttribute('aria-label', label);
  button.nextElementSibling.textContent = label;
  button.innerHTML = panelIcon(!collapsed);
 }
 const toggleSide = () => setSide(!document.querySelector('.od-home')?.classList.contains('is-side-collapsed'));

 // 1 Dec: the right-hand column: Class performance (average score this term, by class, the same learners as Results).
 // 2 Dec (final): the Results card: an icon tile, Results and up to three waiting learners' photos (no names),
 // the count of new (unreviewed) results as a link to Results, the assessments still to score, and scoring progress
 // (responses scored out of all to score). It has no buttons: the title link opens Results.
 function side() {
  const home = document.querySelector('.od-home');
  if (!home) return;
  home.querySelector('[data-overview-priorities]')?.remove();
  home.classList.add('has-side');
  home.querySelector('#od-calendar-heading')?.classList.add('sr-only');
  const esc = text => String(text ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const perf = window.capClassPerformance?.();
  const results = window.capOverviewCalendar?.results;
  const unreviewed = (results?.entries || []).filter(e => !results.isReviewed?.(e));
  const n = unreviewed.length;
  const allTests = window.capScoringQueue?.tests?.() || [];
  const tests = allTests.filter(t => t.left > 0);
  const a = tests.length;
  // Scoring progress across the queue: responses scored out of all responses that need a score.
  const totalToScore = allTests.reduce((sum, t) => sum + (Number(t.total) || 0), 0);
  const scored = allTests.reduce((sum, t) => sum + (Number(t.scored) || 0), 0);
  const pct = totalToScore ? Math.round(scored / totalToScore * 100) : null;
  const plural = (count, one, many) => count + ' ' + (count === 1 ? one : many);
  const resultsLine = n > 0 ? plural(n, 'new result is in', 'new results are in') : 'No new results';
  const scoreLine = a > 0 ? plural(a, 'assessment is', 'assessments are') + ' ready for your review.' : 'Nothing is waiting for your review.';
  // Up to three learners whose responses are waiting, as a decorative photo stack (no names).
  const photos = [...new Set((window.capScoringQueue?.responses?.() || []).map(t => t.photo).filter(Boolean))].slice(0, 3);
  const seeHref = n === 1 && results.href ? results.href(unreviewed[0]) : 'CAP-T13-Results.dc.html';
  // The product's icon tile (item-media-icon: a grey rounded square behind a 24px icon) before each card title.
  const tileIcon = path => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  let aside = home.querySelector('[data-overview-side]');
  if (!aside) { aside = document.createElement('aside'); aside.className = 'od-side'; aside.id = 'od-side'; aside.setAttribute('aria-label', 'Class summary'); aside.dataset.overviewSide = ''; home.append(aside); }
  aside.innerHTML = `${perf ? `<section class="card od-perf" aria-labelledby="od-perf-title"><div class="card-content od-perf-body">
    <div class="od-card-head"><span class="item-media item-media-icon">${tileIcon('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>')}</span>
     <h2 class="text-body-base font-semibold" id="od-perf-title">Class performance</h2></div>
    <div class="od-perf-value">
     <p class="od-perf-figure"><span class="text-heading font-semibold">${perf.overall}%</span>${Number.isFinite(perf.trend) && perf.trend !== 0 ? `<span class="badge badge-success od-perf-trend"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6 20 18H4z" fill="currentColor"/></svg>${perf.trend > 0 ? '+' : ''}${perf.trend}%<span class="sr-only"> since last term</span></span>` : ''}</p>
     <p class="text-body-base">Average score this term</p>
    </div>
    <hr class="separator od-perf-rule">
    <ul class="od-perf-list" role="list">${perf.classes.slice().sort((a, b) => a.pct - b.pct).slice(0, 3).sort((a, b) => a.name.localeCompare(b.name)).map(c => `<li class="od-perf-row">
     <span class="badge od-perf-class">${esc(c.name)}</span>
     <span class="progress od-perf-bar${c.pct < 40 ? ' is-low' : c.pct >= 70 ? ' is-high' : ''}" role="progressbar" aria-label="${esc(c.name)} average score" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${c.pct}" style="--value: ${c.pct}%"><span class="progress-indicator"></span></span>
     <span class="text-body-base font-semibold">${c.pct}%</span>
    </li>`).join('')}</ul>
   </div></section>` : ''}
   <section class="card od-results" aria-labelledby="od-results-title"><div class="card-content od-results-body">
    <div class="od-card-head">
     <span class="item-media item-media-icon">${tileIcon('<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>')}</span>
     <span class="text-body-base font-semibold">Results</span>
     ${a > 0 && photos.length ? `<span class="od-avatars od-results-people" aria-hidden="true">${photos.map(src => `<span class="avatar avatar-lg"><img src="${esc(src)}" alt=""></span>`).join('')}</span>` : ''}
    </div>
    <div class="od-results-text">
     <h2 class="text-heading font-semibold" id="od-results-title"><a class="od-results-link" href="${esc(seeHref)}">${esc(resultsLine)}</a></h2>
     <p class="text-body-small text-muted-foreground">${esc(scoreLine)}</p>
    </div>
    ${pct === null ? '' : `<div class="od-results-progress">
     <span class="progress" role="progressbar" aria-label="Scoring complete" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" style="--value: ${pct}%"><span class="progress-indicator"></span></span>
     <span class="text-body-small text-muted-foreground"><span class="font-semibold text-foreground">${pct}%</span> complete</span>
    </div>`}
   </div></section>`;
 }
 function mount(){
  ready();
  const canvas=document.querySelector('x-dc');
  if(canvas) new MutationObserver(ready).observe(canvas,{childList:true});
 }
 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount);
 else mount();
})();
