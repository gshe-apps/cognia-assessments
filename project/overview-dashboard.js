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
  calendar.classList.add('card', 'od-cal-card');
  calendar.innerHTML = `
   <div class="od-week-toolbar od-cal-toolbar">
    <div class="od-date-controls od-cal-controls" aria-label="Calendar navigation">
     <select class="select select-md od-cal-month" aria-label="Month" data-calendar-month>${monthOptions.map(d => `<option value="${d.getFullYear()}-${d.getMonth()}">${monthName.format(d)}</option>`).join('')}</select>
     <span class="text-body-base font-semibold od-cal-range" data-week-range aria-live="polite"></span>
     ${weekButton(-1,'left','Previous month')}
     ${weekButton(1,'right','Next month')}
    </div>
    <div class="tabs-list od-cal-view" role="group" aria-label="Calendar view">
     <button type="button" class="tab" aria-pressed="false" data-calendar-view="week">Week</button>
     <button type="button" class="tab" aria-pressed="true" data-calendar-view="month">Month</button>
    </div>
   </div>
   <div class="od-week-viewport"><div class="od-week-grid" data-overview-days></div></div>`;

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
    body=`<dl class="od-event-metrics">${info('Learners assigned',item.learnerCount)}${info('Items',item.questions.length)}${info('Duration',(item.end-item.start)+' minutes')}</dl>
     <section class="card"><div class="card-content od-event-session">
      <h3 class="text-body-base font-semibold">Delivery</h3>
      <dl class="od-event-metrics">${info('Date',date)}${info('Time',timeOf(item))}</dl>
     </div></section>`;
    action=`<a class="btn btn-lg" href="${eventLink(item)}">Review test</a>`;
   }
   const dialog=document.createElement('dialog');
   dialog.className='dialog od-event-preview';
   dialog.setAttribute('aria-labelledby','od-event-title');
   dialog.innerHTML=`<div class="dialog-header">
    <h2 class="dialog-title" id="od-event-title" tabindex="-1" autofocus>${esc(draft?.title||item.title)}</h2>
    <button class="btn btn-ghost btn-icon dialog-close" type="button" aria-label="Close preview"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button>
    <p class="dialog-description">${esc(item.type)} test for ${esc(item.classLabel)}${draft?'':', '+esc(date)}</p>
   </div>
   <div class="dialog-body">
    <div class="od-event-summary"><h3 class="text-body-base font-semibold">${heading}</h3><span class="badge badge-${tone}">${draft?'Draft':statusLabels[item.status]}</span></div>
    ${body}
    <p class="text-body-small text-muted-foreground">Sample test</p>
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

  // 1 Dec: the month is a 7-day grid of day tiles. A day with an assessment is filled (lavender, or grey for a draft)
  // and opens its preview; it shows two learner photos and how many more are assigned. More than one on a day: "+N more".
  const learnerPhotos = ['learner-maria-gonzalez.png','learner-jack-alfredo.png','learner-kathrine-benedict.png'];
  const learnersOf = item => item.learnerCount || item.scores?.length || 24;
  const avatars = item => {
   const k = [...item.id].reduce((t, c) => t + c.charCodeAt(0), 0) % learnerPhotos.length;
   const pics = [learnerPhotos[k], learnerPhotos[(k + 1) % learnerPhotos.length]];
   return `<span class="od-avatars" aria-hidden="true">${pics.map(src => `<span class="avatar avatar-sm"><img src="assets/avatars/${src}" alt=""></span>`).join('')}<span class="avatar avatar-sm od-avatars-more text-body-small font-semibold">+${Math.max(0, learnersOf(item) - 2)}</span></span>`;
  };
  function monthGrid() {
   const start = new Date(first.getFullYear(), first.getMonth(), 1);
   const offset = (start.getDay() + 6) % 7;
   const startOfGrid = addDays(start, -offset);
   const end = new Date(first.getFullYear(), first.getMonth() + 1, 0);
   const rowCount = Math.ceil((offset + end.getDate()) / 7);
   const eventTile = item => `<a class="od-month-event" data-status="${item.status}" href="${esc(eventLink(item))}" data-overview-event="${esc(item.id)}" aria-haspopup="dialog"
     aria-label="${esc([item.title, timeOf(item), item.classLabel, statusLabels[item.status]].join(', '))}">
     ${icon(statusIcon[item.status])}<div class="od-month-event-details">
      <strong class="text-body-small font-semibold">${esc(item.title)}</strong>
      <span class="card-description">${esc(timeOf(item))}</span>
      <span class="card-description">${esc(item.classLabel)}</span>
     </div></a>`;
   return `<div class="od-month-grid od-mgrid" aria-label="${monthName.format(start)}">
    ${Array.from({length:7},(_,index)=>`<div class="od-month-weekday text-body-base" aria-hidden="true">${dayName.format(addDays(startOfGrid,index))}</div>`).join('')}
    ${Array.from({length:rowCount * 7},(_,index)=>{
     const date = addDays(startOfGrid,index);
     const inMonth = date.getMonth() === start.getMonth();
     const items = inMonth ? eventsOn(date) : [];
     const main = items[0];
     const isToday = +date === +today;
     const label = (inMonth && date.getDate() !== 1) ? String(date.getDate()) : shortDate.format(date);
     const dateEl = `<span class="od-mcell-date text-body-base font-semibold" ${isToday ? 'aria-current="date"' : ''}>${esc(label)}</span>`;
     return `<section class="od-mcell${inMonth ? '' : ' od-month-outside'}${main ? ' has-event' : ''}${isToday ? ' is-today' : ''}"${main ? ` data-status="${main.status}"` : ''} aria-label="${longDate.format(date)}">
      ${main ? `<a class="od-mcell-link" href="${esc(eventLink(main))}" data-overview-event="${esc(main.id)}" aria-haspopup="dialog"
        aria-label="${esc([main.title, main.classLabel, timeOf(main), statusLabels[main.status], longDate.format(date)].join(', '))}">
        <span class="od-mcell-top">${dateEl}${avatars(main)}</span>
        <span class="od-mcell-copy"><span class="text-body-base font-semibold od-mcell-title">${esc(main.title)}</span><span class="text-body-small text-muted-foreground">${esc(main.classLabel)}</span></span>
       </a>` : `<span class="od-mcell-top">${dateEl}</span>`}
      ${items.length > 1 ? `<div class="od-month-more">
       <button type="button" class="btn btn-ghost btn-xs" popovertarget="od-month-more-${index}">+${items.length - 1} more</button>
       <div class="popover od-month-popover" id="od-month-more-${index}" popover aria-label="More assessments on ${longDate.format(date)}">
        <p class="label">${dayName.format(date)} ${shortDate.format(date)}</p>
        ${items.slice(1).map(eventTile).join('')}
       </div>
      </div>` : ''}
     </section>`;
    }).join('')}
   </div>`;
  }

  function timedEvent(item) {
   const top = percentOfDay(item.start);
   const height = percentOfDay(item.end) - top;
   const time = timeOf(item);
   const status = `<span class="tooltip-wrap od-week-status${item.status==='review'?' alert-warning':''}" data-status="${item.status}">${icon(statusIcon[item.status])}
    <span class="tooltip" aria-hidden="true">${statusLabels[item.status]}</span>
   </span>`;
   if (item.end - item.start <= 30) return `<a class="od-timed-event od-timed-event-plain od-timed-event-short" data-status="${item.status}" href="${eventLink(item)}" data-overview-event="${item.id}" aria-haspopup="dialog"
     style="--od-event-start: ${top}%; --od-event-duration: ${height}%"
     aria-label="${item.title}, ${item.type}, ${item.classLabel}, ${time}, ${statusLabels[item.status]}">
    <span class="od-timed-event-copy"><strong class="card-title od-timed-event-line">${item.title}</strong>${status}</span>
    <span class="hover-card" aria-hidden="true">
     <span class="badge badge-${listTone[item.status]} od-event-hover-badge">${statusLabels[item.status]}</span>
     <strong class="card-title od-event-hover-title">${item.title}</strong>
     <span class="od-event-hover-row"><span class="card-description">Time</span><span>${time}</span></span>
     <span class="od-event-hover-row"><span class="card-description">Class</span><span>${item.classLabel}</span></span>
    </span>
   </a>`;
   return `<a class="od-timed-event od-timed-event-plain" data-status="${item.status}" href="${eventLink(item)}" data-overview-event="${item.id}" aria-haspopup="dialog"
     style="--od-event-start: ${top}%; --od-event-duration: ${height}%"
     aria-label="${item.title}, ${item.type}, ${item.classLabel}, ${time}, ${statusLabels[item.status]}">
    <span class="od-timed-event-copy"><strong class="card-title">${item.title}</strong>${status}<span class="card-description">${item.classLabel}</span></span>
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
   calendar.querySelectorAll('[data-calendar-view]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.calendarView===view)));
   const days = calendar.querySelector('[data-overview-days]');
   days.dataset.view = view;
   days.innerHTML = view==='month' ? monthGrid() : weekGrid();
  }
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
 }

 // 1 Dec: the right-hand column: Class performance (average score this term, by class, the same learners as Results)
 // and Needs scoring (the responses still to score, each opening its response, then the scoring queue).
 function side() {
  const home = document.querySelector('.od-home');
  if (!home) return;
  home.querySelector('[data-overview-priorities]')?.remove();
  home.classList.add('has-side');
  home.querySelector('#od-calendar-heading')?.classList.add('sr-only');
  const esc = text => String(text ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const chevron = '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" /></svg>';
  const perf = window.capClassPerformance?.();
  const todo = window.capScoringQueue?.responses?.() || [];
  let aside = home.querySelector('[data-overview-side]');
  if (!aside) { aside = document.createElement('aside'); aside.className = 'od-side'; aside.setAttribute('aria-label', 'Class summary'); aside.dataset.overviewSide = ''; home.append(aside); }
  aside.innerHTML = `${perf ? `<section class="card od-perf" aria-labelledby="od-perf-title"><div class="card-content od-perf-body">
    <h2 class="text-body-base font-semibold" id="od-perf-title">Class performance</h2>
    <p class="od-perf-value"><span class="text-heading font-semibold">${perf.overall}%</span><span class="text-body-small">Average score this term</span></p>
    <ul class="od-perf-list" role="list">${perf.classes.map(c => `<li class="od-perf-row">
     <span class="text-body-small">${esc(c.name)}</span><span class="text-body-small font-semibold">${c.pct}%</span>
     <span class="progress od-perf-bar" role="progressbar" aria-label="${esc(c.name)} average score" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${c.pct}" style="--value: ${c.pct}%"><span class="progress-indicator"></span></span>
    </li>`).join('')}</ul>
   </div></section>` : ''}
   <section class="card od-scoring" aria-labelledby="od-scoring-title"><div class="card-content od-scoring-body">
    <div class="od-scoring-head"><h2 class="text-body-base font-semibold" id="od-scoring-title">Needs scoring</h2>${todo.length ? `<span class="badge badge-secondary">${todo.length}</span>` : ''}</div>
    ${todo.length ? `<div class="item-group item-group-divided od-scoring-list" role="list">${todo.slice(0, 3).map(t => `<div role="listitem"><a class="item od-scoring-item" href="${esc(t.href)}">
      <span class="avatar avatar-lg" aria-hidden="true"><img src="${esc(t.photo)}" alt=""></span>
      <span class="item-content"><span class="item-title">${esc(t.name)}</span><span class="item-description">${esc(t.title)}</span></span>
      <span class="item-actions">${chevron}</span>
     </a></div>`).join('')}</div>` : '<p class="text-body-small text-muted-foreground">Nothing to score right now.</p>'}
    <a class="btn btn-lg od-scoring-cta" href="CAP-T14-ScoringQueue.dc.html">Open scoring queue</a>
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
