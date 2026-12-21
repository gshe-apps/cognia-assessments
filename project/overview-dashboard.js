(() => {
 // 30 Nov: Results moved to the Results page (CAP-T13). Old links to Overview's Results tab go there.
 // 4 Dec: this script also loads on Assessments (CAP-T03) for the shared scheduled preview, so only Overview redirects.
 if (!/CAP-T03-Assessments/.test(location.pathname) && new URLSearchParams(location.search).get('view') === 'results') { location.replace('CAP-T13-Results.dc.html'); return; }
  // Lucide SVG paths, with color inherited from the Cognia icon class.
  const icons = {
   calendar: '<path d="M8 2v3" /><path d="M16 2v3" /><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" />',
   check: '<circle cx="12" cy="12" r="10" /><path d="m16 9-5.5 5.5L8 12" />',
   clock: '<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />',
   circleAlert: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
   left: '<path d="m15 18-6-6 6-6" />',
   right: '<path d="m9 18 6-6-6-6" />',
   arrowUpRight: '<path d="M7 7h10v10" /><path d="M7 17 17 7" />',
   tick: '<path d="M20 6 9 17l-5-5" />',
   chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16" /><path d="M18 17V9" /><path d="M13 17V5" /><path d="M8 17v-3" />',
   timer: '<line x1="10" x2="14" y1="2" y2="2" /><line x1="12" x2="15" y1="14" y2="11" /><circle cx="12" cy="14" r="8" />',
   layers: '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" /><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" /><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />',
   book: '<path d="M12 7v14" /><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />',
   info: '<circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" />',
   chevronDown: '<path d="m6 9 6 6 6-6" />',
   chevronUp: '<path d="m18 15-6-6-6 6" />',
   arrowRight: '<path d="M5 12h14" /><path d="m12 5 7 7-7 7" />',
   pen: '<path d="M12 20h9" /><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z" />',
   target: '<circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" />',
   users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><path d="M16 3.128a4 4 0 0 1 0 7.744" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><circle cx="9" cy="7" r="4" />',
  fileCheck: '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="m9 15 2 2 4-4" />',
  circleDashed: '<path d="M10.1 2.182a10 10 0 0 1 3.8 0" /><path d="M13.9 21.818a10 10 0 0 1-3.8 0" /><path d="M17.609 3.721a10 10 0 0 1 2.69 2.7" /><path d="M2.182 13.9a10 10 0 0 1 0-3.8" /><path d="M20.279 17.609a10 10 0 0 1-2.7 2.69" /><path d="M21.818 10.1a10 10 0 0 1 0 3.8" /><path d="M3.721 6.391a10 10 0 0 1 2.7-2.69" /><path d="M6.391 20.279a10 10 0 0 1-2.69-2.7" />',
  };
  const icon = (name, tone = '') => '<svg class="icon'+(tone ? ' icon-'+tone : '')+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';

 // 2 Dec (later): the scheduled preview, simplified: icon, title and status, three small cards (class and subject;
 // type, tests and items; standards), a date and time bar, that it is editable until the session starts, the assigned
 // learners (six, then Show N more) and one button.
 // 4 Dec: shared with the Assessments page as window.capScheduledPreview(eventLike, trigger). eventLike is a calendar
 // event, or the same shape built from a saved assessment: {id, title, classLabel, subject, type, start, end (minutes),
 // date, questions, learnerCount, testCount, standards, href}.
 const previewRoster = ['Ava Patel','Noah Kim','Zoe Martin','Aiden Brooks','Amara Singh','Ben Clarke','Chloe Martin','Daniel Kim','Emma Lewis','Finn Walker','Grace Lee','Harper Scott','Isaac Turner','Jade Morgan','Kai Robinson','Leo Adams','Maya Patel','Nina Lopez','Owen Hall','Priya Shah','Quinn Baker','Ruby Evans','Sam Carter','Tara Young'];
 const previewPhotos = {'Ava Patel':'assets/avatars/learner-maria-gonzalez.png','Noah Kim':'assets/avatars/learner-jack-alfredo.png','Zoe Martin':'assets/avatars/learner-kathrine-benedict.png'};
 const previewEsc = text => String(text ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const previewAvatar = name => `<span class="avatar" aria-hidden="true">${previewPhotos[name] ? `<img src="${previewEsc(previewPhotos[name])}" alt="">` : previewEsc(name.split(' ').map(part => part[0]).join('').slice(0, 2))}</span>`;
 // 21 Dec (person): Review test opens the test booklet (Assessment Builder preview, CAP-T21 ?test=id), not the confirm screen.
 // The scheduled test is matched to its Cognia test by title, then standard, then grade and subject.
 function bookletHref(item) {
  const list = window.cogniaAssessmentTemplates || [], words = t => String(t || '').toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 3);
  const grade = String(item.grade || (String(item.classLabel || '').match(/\d+/) || [''])[0]), std = item.standard || item.standards?.[0];
  const title = words(item.title), hit = t => title.some(w => words(t.title).includes(w));
  const t = list.find(t => t.title.toLowerCase() === String(item.title || '').toLowerCase()) || list.find(t => std && t.standard === std) || list.find(hit)
   || list.find(t => String(t.grade) === grade && (item.subject || '').toLowerCase().startsWith(String(t.subject).toLowerCase().slice(0, 4))) || list[0];
  return t ? 'CAP-T21-AssessmentLibrary.dc.html?test=' + encodeURIComponent(t.id) : 'CAP-T21-AssessmentLibrary.dc.html';
 }
 function scheduledPreview(item, trigger) {
  const data = window.capOverviewCalendar || {};
  const esc = previewEsc;
  const clock = new Intl.DateTimeFormat('en-US', {hour:'numeric', minute:'2-digit'});
  const clockDate = minute => new Date(2026, 0, 1, 0, minute);
  const day = item.date ? new Date(item.date) : data.date(item);
  const dayDate = new Intl.DateTimeFormat('en-US', {weekday:'short', month:'short', day:'numeric', year:'numeric'}).format(day);
  const time = Number.isFinite(item.end) && item.end > item.start ? clock.formatRange(clockDate(item.start), clockDate(item.end)) : clock.format(clockDate(item.start));
  const total = item.learnerCount || item.scores?.length || 24;
  const count = item.itemCount ?? item.questions?.length ?? 0;
  // 18 Dec: a session in progress (Overview's In progress tile) also shows who has submitted so far.
  const prog = item.progress, done = i => prog && i < prog.submitted;
  const order = [...Array(total).keys()].sort((a, b) => Number(done(a)) - Number(done(b)));
  const tests = item.testCount || 1;
  const subject = item.subject || data.subject;
  const href = item.href || 'CAP-T09-ConfirmAssignment.dc.html?view=assigned&calendarEvent='+encodeURIComponent(item.id);
  const assigned = Array.from({length:total}, (_, i) => previewRoster[i % previewRoster.length]);
  const sStd = [...new Set([item.standard, ...(item.standards || []), ...(item.questions || []).map(q => q.standard)].filter(Boolean))];
  const minis = [[item.classLabel, subject], [item.type, `${tests} ${tests === 1 ? 'test' : 'tests'}, ${count} ${count === 1 ? 'item' : 'items'}`], ['Standards', sStd.length ? sStd.slice(0, 3).join(', ') : 'Not tagged']];
  const dialog = document.createElement('dialog');
  dialog.className = 'dialog od-event-preview od-ep od-ep-scheduled' + (prog ? ' od-ep-live' : '');
  dialog.setAttribute('aria-labelledby', 'od-event-title');
  dialog.innerHTML = `<div class="od-ep-head">
    <span class="od-ep-mark od-ep-mark-sm" data-status="pending" aria-hidden="true">${icon('layers')}</span>
    <div class="od-ep-titles">
     <div class="od-ep-title-row"><h2 class="dialog-title" id="od-event-title" tabindex="-1" autofocus>${esc(item.title)}</h2><span class="badge ${prog ? 'badge-success' : 'badge-info'}">${prog ? 'In progress' : 'Scheduled'}</span></div>
    </div>
    <button class="btn btn-ghost btn-icon dialog-close" type="button" aria-label="Close preview"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button>
   </div>
   <div class="dialog-body od-ep-body">
    <dl class="od-ep-minis">${minis.map(([title, sub]) => `<div class="od-ep-mini"><dt class="text-body-base font-semibold">${esc(title)}</dt><dd class="text-body-base text-muted-foreground">${esc(sub)}</dd></div>`).join('')}</dl>
    <div class="od-ep-when">
     <dl class="od-ep-when-list">
      <div>${icon('calendar')}<dt class="sr-only">Date</dt><dd class="text-body-base font-semibold">${esc(dayDate)}</dd></div>
      <span class="od-ep-when-rule" aria-hidden="true"></span>
      <div>${icon('clock')}<dt class="sr-only">Time</dt><dd class="text-body-base font-semibold">${esc(time)}</dd></div>
     </dl>
     ${prog ? `<div class="progress" role="progressbar" aria-label="Learners submitted" aria-valuenow="${prog.submitted}" aria-valuemin="0" aria-valuemax="${total}" style="--value: ${Math.round(100 * prog.submitted / total)}%"><div class="progress-indicator"></div></div>
     <p class="text-body-small text-muted-foreground od-ep-when-note">${prog.submitted} of ${total} submitted, ${total - prog.submitted} not yet submitted.</p>` : '<p class="text-body-small text-muted-foreground od-ep-when-note">Editable until the session starts.</p>'}
    </div>
    <section class="od-ep-section" aria-labelledby="od-ep-learners">
     <div class="od-ep-section-title"><h3 class="text-body-base font-semibold" id="od-ep-learners">Assigned learners</h3><span class="badge badge-secondary">${total}</span></div>
     <ul class="od-ep-people" role="list" id="od-ep-people">${order.map((n, i) => [assigned[n], n]).map(([name, n], i) => `<li class="od-ep-person"${i >= 6 ? ' hidden' : ''}>${previewAvatar(name)}<span class="text-body-base od-ep-learner-name">${esc(name)}</span>${prog ? `<span class="badge ${done(n) ? 'badge-success' : 'badge-outline'}">${done(n) ? 'Submitted' : 'Not submitted'}</span>` : ''}</li>`).join('')}</ul>
     ${total > 6 ? `<button type="button" class="od-ep-more text-body-small font-semibold" aria-expanded="false" aria-controls="od-ep-people" data-show-more>Show ${total - 6} more ${icon('chevronDown')}</button>` : ''}
    </section>
   </div>
   <div class="dialog-footer"><a class="btn btn-lg" href="${esc(item.cta?.href || bookletHref(item))}">${esc(item.cta?.label || 'Review test')}</a></div>`;
  dialog.querySelector('[data-show-more]')?.addEventListener('click', event => {
   const button = event.currentTarget;
   const open = button.getAttribute('aria-expanded') !== 'true';
   dialog.querySelectorAll('.od-ep-person').forEach((li, i) => { if (i >= 6) li.hidden = !open; });
   button.setAttribute('aria-expanded', String(open));
   button.innerHTML = (open ? 'Show fewer ' : `Show ${total - 6} more `) + icon(open ? 'chevronUp' : 'chevronDown');
  });
  // The close button and the backdrop close through cognia-components.js; Escape closes natively. Focus returns to the card.
  dialog.addEventListener('close', () => { dialog.remove(); trigger?.focus({preventScroll:true}); }, {once:true});
  (trigger?.closest('.theme-assessments') || document.querySelector('.theme-assessments') || document.body).append(dialog);
  dialog.showModal();
  return dialog;
 }
 window.capScheduledPreview = scheduledPreview;
 window.capOverviewBooklet = bookletHref;

 function ready() {
  const root = document.querySelector('.od-dashboard');
  if (!root || root.dataset.overviewReady) return;
  root.dataset.overviewReady = 'true';
  window.capMountAssessmentCreateMenu(root);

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

  // 2 Dec: the calendar preview, by status. Every preview has the same frame: a tinted icon tile with the title and status,
  // four fact tiles (date, time, items, learners), a status section and the learners.
  //  Scheduled: session details (duration, type, subject) and when learners can start.
  //  Completed: a submission ring, the average score, how the class scored (learners per score band) and each item's average.
  //  Needs scoring: scoring progress, and the learners still to score first, each with a Score link.
  //  Draft: where the build is (Details, Add items, Review, Assign) and what has been added so far.
  function openPreview(item, trigger) {
   if (item.status === 'pending') { scheduledPreview(item, trigger); return; }
   const date = fullDate.format(data.date(item));
   const roster = ['Ava Patel','Noah Kim','Zoe Martin','Aiden Brooks','Amara Singh','Ben Clarke','Chloe Martin','Daniel Kim','Emma Lewis','Finn Walker','Grace Lee','Harper Scott','Isaac Turner','Jade Morgan','Kai Robinson','Leo Adams','Maya Patel','Nina Lopez','Owen Hall','Priya Shah','Quinn Baker','Ruby Evans','Sam Carter','Tara Young'];
   const photoOf = {'Ava Patel':'assets/avatars/learner-maria-gonzalez.png','Noah Kim':'assets/avatars/learner-jack-alfredo.png','Zoe Martin':'assets/avatars/learner-kathrine-benedict.png'};
   const initials = name => name.split(' ').map(part => part[0]).join('').slice(0, 2);
   const avatarOf = person => `<span class="avatar" aria-hidden="true">${person.photo || photoOf[person.name] ? `<img src="${esc(person.photo || photoOf[person.name])}" alt="">` : esc(initials(person.name))}</span>`;
   const arrow = icon('arrowRight');
   const total = learnersOf(item);
   const max = item.questions ? points(item.questions) : 0;
   const band = pct => pct >= 70 ? 'success' : pct >= 40 ? 'warning' : 'destructive';
   const metric = (ic, label, value) => `<div class="od-ep-metric"><span class="od-ep-tile" aria-hidden="true">${icon(ic)}</span><div><dt class="text-body-small text-muted-foreground">${esc(label)}</dt><dd class="text-body-base font-semibold">${esc(value)}</dd></div></div>`;
   let draft, section, sectionTitle, tone, action, markIcon, people, learnersTitle = 'Learners', learnersCount = total, viewAll = 'CAP-T11-Classes.dc.html';
   if(item.status==='check'){
    tone='success'; markIcon='chart'; sectionTitle='Results';
    const done = item.scores.length;
    people = item.scores.map(([name, marks], i) => ({name:/^Learner \d/.test(name) ? roster[i % roster.length] : name, pct:max ? Math.round(marks.reduce((a, b) => a + b, 0) / max * 100) : 0}));
    const average = Math.round(people.reduce((t, p) => t + p.pct, 0) / done);
    const submittedPct = Math.round(done / Math.max(done, total) * 100);
    const C = 2 * Math.PI * 26;
    const bands = [['0–39%', 0, 39, 'destructive'], ['40–59%', 40, 59, 'warning'], ['60–79%', 60, 79, 'success'], ['80–100%', 80, 100, 'success']]
     .map(([label, lo, hi, t]) => ({label, t, n:people.filter(p => p.pct >= lo && p.pct <= hi).length}));
    const most = Math.max(1, ...bands.map(b => b.n));
    const items = item.questions.map((q, i) => Math.round(item.scores.reduce((sum, [, sc]) => sum + sc[i], 0) / (done * q.marks) * 100));
    people.sort((a, b) => b.pct - a.pct);
    section = `<div class="od-ep-results">
      <div class="od-ep-ring-wrap">
       <svg class="od-ep-ring" viewBox="0 0 64 64" role="img" aria-label="${submittedPct}% of learners submitted"><circle cx="32" cy="32" r="26" class="od-ep-ring-track" /><circle cx="32" cy="32" r="26" class="od-ep-ring-value" stroke-dasharray="${C * submittedPct / 100} ${C}" transform="rotate(-90 32 32)" /></svg>
       <div><p class="text-heading font-semibold">${submittedPct}%</p><p class="text-body-small text-muted-foreground">${done} of ${Math.max(done, total)} submitted</p></div>
      </div>
      <dl class="od-ep-metrics">${metric('target','Average score',average+'%')}${metric('fileCheck','Points available',max)}</dl>
     </div>
     <div class="od-ep-charts">
      <figure class="od-ep-chart" aria-labelledby="od-ep-bands">
       <figcaption class="text-body-small font-semibold" id="od-ep-bands">How the class scored</figcaption>
       <div class="od-ep-bars" role="list">${bands.map(b => `<div class="od-ep-bar" role="listitem" aria-label="${b.label}: ${b.n} ${b.n === 1 ? 'learner' : 'learners'}">
        <span class="text-body-small font-semibold">${b.n}</span><span class="od-ep-bar-fill" data-tone="${b.t}" style="--h:${Math.round(b.n / most * 100)}%"></span><span class="text-body-small text-muted-foreground">${b.label}</span>
       </div>`).join('')}</div>
      </figure>
      <figure class="od-ep-chart" aria-labelledby="od-ep-items">
       <figcaption class="text-body-small font-semibold" id="od-ep-items">Average score by item</figcaption>
       ${items.map((score, i) => `<div class="od-event-score"><span class="text-body-small">Item ${i + 1}</span><div class="progress" role="progressbar" aria-label="Item ${i + 1} average score" aria-valuenow="${score}" aria-valuemin="0" aria-valuemax="100" style="--value:${score}%"><div class="progress-indicator"></div></div><strong class="text-body-small">${score}%</strong></div>`).join('')}
      </figure>
     </div>`;
    people = people.map(p => ({...p, tag:`<span class="badge badge-${band(p.pct)}">${p.pct}%</span>`}));
    viewAll = eventLink(item);
    action=`<a class="btn btn-lg" href="${eventLink(item)}">View results ${arrow}</a>`;
   } else if(item.status==='review'){
    tone='warning'; markIcon='pen'; sectionTitle='Scoring progress';
    const queue = (window.capScoringQueue?.responses?.() || []).filter(r => r.title === item.title);
    const toScore = item === scoringAssessment ? scoring.pendingCount() : (item.responsesToScore || queue.length);
    const pending = queue.length ? queue.slice(0, toScore) : roster.slice(0, toScore).map(name => ({name, href:scoringQueue}));
    const responses = Math.max(total, toScore);
    const scored = Math.max(0, responses - toScore);
    const pct = Math.round(scored / responses * 100);
    section = `<div class="od-ep-progress">
      <div class="od-ep-progress-row"><p class="text-body-base"><span class="font-semibold">${scored} of ${responses}</span> responses scored</p><span class="text-body-small font-semibold">${pct}%</span></div>
      <span class="progress od-ep-progress-bar" role="progressbar" aria-label="Responses scored" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" style="--value:${pct}%"><span class="progress-indicator"></span></span>
     </div>
     <dl class="od-ep-metrics od-ep-metrics-3">${metric('pen','Still to score',toScore)}${metric('check','Scored',scored)}${metric('users','Learners',total)}</dl>
     <p class="od-ep-note text-body-small text-muted-foreground">${icon('info')}Score the written responses below to release results to learners.</p>`;
    learnersTitle = 'Needs scoring'; learnersCount = pending.length;
    people = pending.map(p => ({name:p.name, photo:p.photo, urgent:true, tag:`<a class="btn btn-ghost btn-sm od-ep-score" href="${esc(p.href || scoringQueue)}">Score<span class="sr-only"> ${esc(p.name)}</span> ${arrow}</a>`}));
    viewAll = scoringQueue;
    action=`<a class="btn btn-lg" href="${eventLink(item)}">Start scoring ${arrow}</a>`;
   } else if(item.status==='pencil'){
    tone='secondary'; markIcon='pen'; sectionTitle='Where you are';
    const model=data.assessment(item), id='assessment-'+model.active;
    draft=readArchive().find(entry=>entry.id===id&&entry.status==='draft') || {id,title:item.title,status:'draft',step:1,model};
    const questions=draft.model.tests.flatMap(test=>test.questions||[]);
    const step=draft.step===2?3:2;
    const steps=[['Test details','Name, grade and subject'],['Add items','Choose or write questions'],['Review','Check items and settings'],['Assign','Pick classes and a date']];
    section = `<ol class="od-ep-steps" aria-label="Build progress, step ${step} of 4">${steps.map(([name, hint], i) => {
      const state = i + 1 < step ? 'done' : i + 1 === step ? 'current' : 'next';
      return `<li class="od-ep-step" data-state="${state}"${state === 'current' ? ' aria-current="step"' : ''}>
       <span class="od-ep-step-dot" aria-hidden="true">${state === 'done' ? icon('check') : i + 1}</span>
       <span class="od-ep-step-copy"><span class="text-body-small font-semibold">${name}</span><span class="text-body-small text-muted-foreground">${state === 'done' ? 'Done' : state === 'current' ? 'You are here' : hint}</span></span>
      </li>`;
     }).join('')}</ol>
     <dl class="od-ep-metrics">${metric('fileCheck','Items added',questions.length)}${metric('target','Total points',points(questions))}</dl>`;
    people = null;
    action=`<button type="button" class="btn btn-lg" data-resume-calendar-draft>Continue draft</button>`;
   }
   const itemCount = draft ? draft.model.tests.flatMap(test => test.questions || []).length : (item.questions?.length ?? '—');
   const fact = (ic, label, value) => `<div class="od-ep-fact"><span class="od-ep-tile" aria-hidden="true">${icon(ic)}</span><div><dt class="text-body-small text-muted-foreground">${esc(label)}</dt><dd class="text-body-base font-semibold">${esc(value)}</dd></div></div>`;
   const learners = people ? `<section class="od-ep-section" aria-labelledby="od-ep-learners">
     <div class="od-ep-section-head"><div class="od-ep-section-title"><h3 class="text-body-base font-semibold" id="od-ep-learners">${learnersTitle}</h3><span class="badge badge-secondary">${learnersCount}</span></div>
      <a class="text-body-small font-semibold od-ep-viewall" href="${esc(viewAll)}">View all learners ${arrow}</a></div>
     <hr class="separator">
     ${people.length ? `<ul class="od-ep-learners" role="list">${people.slice(0, 6).map(person => `<li class="od-ep-learner${person.urgent ? ' is-urgent' : ''}">
      ${avatarOf(person)}<span class="text-body-small font-semibold od-ep-learner-name">${esc(person.name)}</span>${person.tag || ''}
     </li>`).join('')}</ul>` : '<p class="text-body-small text-muted-foreground">Everyone is scored.</p>'}
    </section>` : `<section class="od-ep-section" aria-labelledby="od-ep-learners"><h3 class="text-body-base font-semibold" id="od-ep-learners">Learners</h3><hr class="separator"><p class="od-ep-note text-body-small text-muted-foreground">${icon('info')}You choose classes and learners in the Assign step.</p></section>`;
   const dialog=document.createElement('dialog');
   dialog.className='dialog od-event-preview od-ep';
   dialog.setAttribute('aria-labelledby','od-event-title');
   dialog.innerHTML=`<div class="od-ep-head">
    <span class="od-ep-mark" data-status="${item.status}" aria-hidden="true">${icon(markIcon)}</span>
    <div class="od-ep-titles">
     <div class="od-ep-title-row"><h2 class="dialog-title" id="od-event-title" tabindex="-1" autofocus>${esc(draft?.title||item.title)}</h2><span class="badge badge-${tone}">${draft?'Draft':statusLabels[item.status]}</span></div>
     <p class="text-body-base text-muted-foreground">${esc([item.type + ' test', item.classLabel, item.subject || data.subject].join(' · '))}</p>
    </div>
    <button class="btn btn-ghost btn-icon dialog-close" type="button" aria-label="Close preview"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button>
   </div>
   <div class="dialog-body od-ep-body">
    <dl class="od-ep-facts">${fact('calendar','Date',draft ? 'Not scheduled' : date)}${fact('clock','Time',draft ? '—' : timeOf(item))}${fact('fileCheck','Items',itemCount)}${fact('users','Learners',draft ? '—' : total)}</dl>
    <section class="od-ep-section" aria-labelledby="od-ep-status"><h3 class="text-body-base font-semibold" id="od-ep-status">${sectionTitle}</h3><hr class="separator">${section}</section>
    ${learners}
   </div>
   <div class="dialog-footer"><button class="btn btn-ghost btn-lg" type="button" data-dismiss-event>Close</button>${action}</div>`;
   // 4 Dec: the scheduled preview is scheduledPreview() above, shared with Assessments.
   // 2 Dec: the draft preview: icon, title and Draft badge, a grey facts bar (type, grade, subject, tests, items),
   // Assessment setup with a three-step tracker (done steps green with a tick, the next one an open ring), and when it was created.
   if (item.status === 'pencil' && draft) {
    const tests = draft.model.tests || [];
    const itemTotal = tests.flatMap(test => test.questions || []).length;
    const done = draft.step === 2 ? 2 : 1;
    const steps = ['Test details', 'Items added', 'Assign learners'];
    const created = draft.createdAt || draft.updatedAt ? new Date(draft.createdAt || draft.updatedAt) : addDays(data.date(item), -7);
    // 2 Dec: the same three small cards as the completed and needs scoring previews.
    const dStd = [...new Set([item.standard, ...tests.map(t => t.standard), ...tests.flatMap(t => (t.questions || []).map(q => q.standard))].filter(Boolean))];
    const minis = [[item.classLabel, item.subject || data.subject], [item.type, `${tests.length} ${tests.length === 1 ? 'test' : 'tests'}, ${itemTotal} ${itemTotal === 1 ? 'item' : 'items'}`], ['Standards', dStd.length ? dStd.slice(0, 3).join(', ') : 'Not tagged']];
    dialog.classList.add('od-ep-draft');
    dialog.innerHTML = `<div class="od-ep-head">
     <span class="od-ep-mark od-ep-mark-sm" data-status="draft" aria-hidden="true">${icon('layers')}</span>
     <div class="od-ep-titles"><div class="od-ep-title-row"><h2 class="dialog-title" id="od-event-title" tabindex="-1" autofocus>${esc(draft.title || item.title)}</h2><span class="badge badge-warning">Draft</span></div></div>
     <button class="btn btn-ghost btn-icon dialog-close" type="button" aria-label="Close preview"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button>
    </div>
    <div class="dialog-body od-ep-body">
     <dl class="od-ep-minis">${minis.map(([title, sub]) => `<div class="od-ep-mini"><dt class="text-body-base font-semibold">${esc(title)}</dt><dd class="text-body-base text-muted-foreground">${esc(sub)}</dd></div>`).join('')}</dl>
     <section class="od-ep-setup" aria-labelledby="od-ep-setup-title">
      <div class="od-ep-setup-head"><h3 class="text-heading font-semibold" id="od-ep-setup-title">Assessment setup</h3><p class="text-body-base text-muted-foreground">${done} of ${steps.length} steps complete</p></div>
      <ol class="od-ep-track" aria-label="Setup steps">${steps.map((name, i) => {
       const state = i < done ? 'done' : i === done ? 'current' : 'next';
       return `<li class="od-ep-track-step" data-state="${state}"${state === 'current' ? ' aria-current="step"' : ''}>
        <span class="od-ep-track-dot" aria-hidden="true">${state === 'done' ? icon('tick') : ''}</span>
        <span class="text-body-base${state === 'current' ? ' font-semibold' : ''}">${name}<span class="sr-only">${state === 'done' ? ', done' : state === 'current' ? ', next step' : ''}</span></span>
       </li>`;
      }).join('')}</ol>
     </section>
    </div>
    <div class="dialog-footer od-ep-draft-footer"><p class="text-body-base text-muted-foreground">Created ${esc(shortDate.format(created))}</p><button type="button" class="btn btn-lg" data-resume-calendar-draft>Continue draft</button></div>`;
   }
   // 2 Dec: the needs scoring and completed previews. Both open with three small cards (class and subject; type, tests and items;
   // standards), then the class average as a big green figure. Needs scoring lists the learners still to score (each opens
   // their response); Completed shows how scores spread across four bands. The button sits bottom right.
   if (item.status === 'review' || item.status === 'check') {
    const isReview = item.status === 'review';
    const queue = (window.capScoringQueue?.responses?.() || []).filter(r => r.title === item.title);
    const qEntry = (window.capScoringQueue?.tests?.() || []).find(t => t.title === item.title);
    const itemsN = item.questions?.length || qEntry?.totalItems || window.capFractionsScoring?.totalItems || 0;
    const standards = [...new Set([item.standard, ...(item.questions || []).map(q => q.standard)].filter(Boolean))];
    const stdText = standards.length ? standards.slice(0, 3).join(', ') : ({'fractions-check':'5.NF.A.1'}[item.id] || 'Not tagged');
    const subject = item.subject || data.subject;
    const cards = [[item.classLabel, subject], [item.type, `1 test, ${itemsN} ${itemsN === 1 ? 'item' : 'items'}`], ['Standards', stdText]];
    let figure, figureTitle, figureNote, body, cta;
    if (isReview) {
     const toScore = item === scoringAssessment ? scoring.pendingCount() : (item.responsesToScore || queue.length);
     const pending = queue.length ? queue.slice(0, toScore) : roster.slice(0, toScore).map(name => ({name, href:scoringQueue}));
     // Each waiting learner's scoring progress: items scored so far out of the test's items (sample spread for the prototype).
     pending.forEach((p, i) => { p.done = itemsN ? (i * 2 + 1) % itemsN : 0; });
     const scoredN = Math.max(0, total - toScore);
     const scoredPct = total ? Math.round(scoredN / total * 100) : 0;
     figure = item.averageSoFar || 78; figureTitle = 'Class average so far'; figureNote = `Based on ${scoredN} fully scored ${scoredN === 1 ? 'learner' : 'learners'} out of ${total}`;
     body = `<section class="od-ep-section" aria-labelledby="od-ep-await"><div class="od-ep-section-head"><h3 class="text-body-base font-semibold" id="od-ep-await">${pending.length} ${pending.length === 1 ? 'learner' : 'learners'} awaiting scoring</h3><span class="text-body-base text-muted-foreground" aria-hidden="true">Marking complete</span></div>
      <ul class="od-ep-await" role="list">${pending.map(p => { const pc = itemsN ? Math.round(p.done / itemsN * 100) : 0; return `<li><a class="od-ep-await-person" href="${esc(p.href || scoringQueue)}">${avatarOf(p)}<span class="text-body-base font-semibold od-ep-await-name">${esc(p.name)}</span><span class="progress od-ep-await-bar" role="progressbar" aria-label="${esc(p.name)} marking complete" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}" style="--value:${pc}%"><span class="progress-indicator"></span></span><span class="text-body-base font-semibold od-ep-await-pct">${pc}%</span></a></li>`; }).join('')}</ul></section>`;
     cta = `<a class="btn btn-lg" href="${eventLink(item)}">Open scoring queue</a>`;
    } else {
     const ps = item.scores.map(([, marks]) => max ? Math.round(marks.reduce((x, y) => x + y, 0) / max * 100) : 0);
     figure = Math.round(ps.reduce((t, v) => t + v, 0) / ps.length); figureTitle = 'Final class average'; figureNote = `${ps.length} ${ps.length === 1 ? 'learner' : 'learners'} scored`;
     // 2 Dec: green for 80% and up, orange for 70–79%, red below 70%.
     const bandsC = [['90–100%', 90, 100, 'high'], ['80–89%', 80, 89, 'high'], ['70–79%', 70, 79, 'mid'], ['Below 70%', 0, 69, 'low']].map(([label, lo, hi, tone]) => ({label, tone, n:ps.filter(v => v >= lo && v <= hi).length}));
     const top = Math.max(1, ...bandsC.map(b => b.n));
     // 2 Dec (later): a column chart: each bar is the share of learners in that score band, with a dashed 50% benchmark line.
     const shareOf = n => ps.length ? Math.round(n / ps.length * 100) : 0;
     body = `<section class="od-ep-section" aria-labelledby="od-ep-dist"><div class="od-ep-section-head"><h3 class="text-body-base font-semibold" id="od-ep-dist">Score distribution</h3><span class="text-body-small text-muted-foreground">Share of learners</span></div>
      <figure class="od-ep-cols" aria-labelledby="od-ep-dist"><span class="od-ep-cols-bench" aria-hidden="true"><span class="text-body-small text-muted-foreground">50% benchmark</span></span><ul class="od-ep-cols-list" role="list">${bandsC.map(b => `<li class="od-ep-col" aria-label="${b.label}: ${b.n} ${b.n === 1 ? 'learner' : 'learners'}, ${shareOf(b.n)}%"><span class="od-ep-col-track" aria-hidden="true"><span class="text-body-small font-semibold od-ep-col-count">${b.n}</span><span class="od-ep-col-bar" data-tone="${b.tone}" style="--h:${shareOf(b.n)}%"></span></span><span class="text-body-small text-muted-foreground" aria-hidden="true">${b.label}</span></li>`).join('')}</ul></figure></section>`;
     cta = `<a class="btn btn-lg" href="${eventLink(item)}">View results</a>`;
    }
    dialog.classList.add('od-ep-compact');
    dialog.innerHTML = `<div class="od-ep-head">
     <span class="od-ep-mark od-ep-mark-sm" data-status="${item.status}" aria-hidden="true">${icon('layers')}</span>
     <div class="od-ep-titles"><div class="od-ep-title-row"><h2 class="dialog-title" id="od-event-title" tabindex="-1" autofocus>${esc(item.title)}</h2><span class="badge badge-${isReview ? 'warning' : 'success'}">${isReview ? 'Needs scoring' : icon('tick') + 'Completed'}</span></div></div>
     <button class="btn btn-ghost btn-icon dialog-close" type="button" aria-label="Close preview"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg></button>
    </div>
    <div class="dialog-body od-ep-body">
     <dl class="od-ep-minis">${cards.map(([title, sub]) => `<div class="od-ep-mini"><dt class="text-body-base font-semibold">${esc(title)}</dt><dd class="text-body-base text-muted-foreground">${esc(sub)}</dd></div>`).join('')}</dl>
     <div class="od-ep-avg"><p class="text-body-base font-semibold">${figureTitle}</p>
      <div class="od-ep-avg-row"><span class="progress od-ep-avg-bar" role="progressbar" aria-label="${esc(figureTitle)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${figure}" style="--value:${figure}%"><span class="progress-indicator"></span></span><p class="text-heading font-semibold od-ep-figure-value">${figure}%</p></div>
      <p class="text-body-base text-muted-foreground">${esc(figureNote)}</p></div>
     ${body}
    </div>
    <div class="dialog-footer">${cta}</div>`;
   }
   dialog.addEventListener('close',()=>{dialog.remove();trigger.focus({preventScroll:true});},{once:true});
   dialog.querySelector('[data-dismiss-event]')?.addEventListener('click',()=>dialog.close());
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
  // 2 Dec: up to three photos of learners waiting to be scored, then +N for the rest.
  const waitingList = window.capScoringQueue?.responses?.() || [];
  const waiting = waitingList.length;
  const photos = [...new Set(waitingList.map(t => t.photo).filter(Boolean))].slice(0, 3);
  const scoreHref = 'CAP-T14-ScoringQueue.dc.html';
  // The average score across the assessments with new results.
  const newAverage = (() => {
   const all = unreviewed.flatMap(e => (e.scores || []).map(([, marks]) => marks.reduce((x, y) => x + y, 0) / Math.max(1, (e.questions || []).reduce((t, q) => t + (Number(q.marks) || 1), 0))));
   return all.length ? Math.round(all.reduce((x, y) => x + y, 0) / all.length * 100) : 0;
  })();
  const chevron = '<svg class="od-results-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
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
     <h2 class="text-body-base font-semibold" id="od-results-title">Results</h2>
     ${photos.length ? `<span class="od-avatars od-results-people" aria-hidden="true">${photos.map(src => `<span class="avatar avatar-lg"><img src="${esc(src)}" alt=""></span>`).join('')}${waiting > photos.length ? `<span class="avatar avatar-lg od-avatars-more text-body-small font-semibold">+${waiting - photos.length}</span>` : ''}</span>` : ''}
    </div>
    <div class="od-results-rows">
     <a class="od-results-row" data-tone="success" href="${esc(seeHref)}">
      <span class="text-heading font-semibold od-results-value">${n}</span>
      <span class="od-results-copy"><span class="text-body-base font-semibold">${n === 1 ? 'Assessment is' : 'Assessments are'} ready</span><span class="text-body-small text-muted-foreground">${n ? newAverage + '% average score' : 'All results reviewed'}</span></span>
      ${chevron}
     </a>
     <a class="od-results-row" data-tone="warning" href="${esc(scoreHref)}">
      <span class="text-heading font-semibold od-results-value">${a}</span>
      <span class="od-results-copy"><span class="text-body-base font-semibold">${a === 1 ? 'Assessment' : 'Assessments'} to score</span><span class="text-body-small text-muted-foreground">${a ? `${waiting} ${waiting === 1 ? 'student needs' : 'students need'} review` : 'Nothing waiting'}</span></span>
      ${chevron}
     </a>
    </div>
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
