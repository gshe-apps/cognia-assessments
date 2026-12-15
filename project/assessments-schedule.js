/* 15 Dec 2026: Assessments, week schedule. A 2:1 layout: the calendar (Week or Month) on the left and the selected
   day's sessions on the right. Status, class, subject and standard filters apply to both.
   Sessions come from the shared sample calendar (overview-calendar-data.js) and from assessments the educator assigned.
   Completed cards summarise observed results only: submitted, average and median points, and the raw-score
   distribution. No proficiency, mastery, growth or ranking. The saved and library detail views (?savedAssessment,
   ?assessment) are still drawn by assessment-catalogue.js. */
(() => {
 // Read before assessment-catalogue.js rewrites ?view= on DOMContentLoaded.
 const params = new URLSearchParams(location.search);
 document.addEventListener('DOMContentLoaded', () => {
 if (!location.pathname.endsWith('CAP-T03-Assessments.dc.html')) return;
 if (params.has('savedAssessment') || params.has('assessment')) return;
 const cal = window.capOverviewCalendar;
 if (!cal) return;
 setTimeout(mount, 0);

 function mount() {
  const page = document.querySelector('main>.page');
  if (!page) return;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const read = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) || f; } catch { return f; } };
  const P = {
   clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
   check:'<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
   score:'<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
   users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
   arrow:'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
   left:'<path d="m15 18-6-6 6-6"/>', right:'<path d="m9 18 6-6-6-6"/>',
   expand:'<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
   collapse:'<path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3"/>',
   calendar:'<path d="M8 2v4M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>'
  };
  const icon = n => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const span = s => hm(s.start) + ' – ' + hm(s.end);
  const STATUS = {
   pending:{label:'Scheduled', badge:'badge-theme-light', swatch:'var(--accent-400)', icon:'clock'},
   review:{label:'Needs scoring', badge:'badge-warning', swatch:'var(--warning)', icon:'score'},
   check:{label:'Completed', badge:'badge-success', swatch:'var(--success)', icon:'check'}
  };
  const forms = window.cogniaAssessmentForms || [];
  const subjectOf = e => {
   const s = e.subject || forms.find(f => f.title === e.title)?.subject || cal.subject;
   return /english|ela|language arts/i.test(s) ? 'English language arts' : s;
  };
  const standardsOf = e => [...new Set([e.standard, ...(e.questions || []).map(q => q.std || q.standard)].filter(Boolean))];
  const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

  // Sessions: the sample calendar (no drafts), then the educator's own assigned assessments.
  const sessions = cal.events.filter(e => STATUS[e.status]).map(e => {
   const sub = subjectOf(e);
   const s = {id:e.id, title:e.title, status:e.status, date:cal.date(e), start:e.start, end:e.end, classLabel:e.classLabel,
    subject:sub, standards:standardsOf(e), tests:1, learners:e.learnerCount || e.scores?.length || 0, event:e};
   if (e.status === 'check') s.href = cal.results.href(e);
   else if (e.status === 'review') s.href = 'CAP-T14-ScoringQueue.dc.html';
   else s.href = 'CAP-T09-ConfirmAssignment.dc.html?view=assigned&calendarEvent=' + encodeURIComponent(e.id);
   return s;
  });
  for (const entry of read('cogniaAssessmentArchiveV1', [])) {
   if (entry?.status !== 'assigned' || !entry.model?.tests?.length) continue;
   const opens = new Date(entry.delivery?.sessions?.[0]?.opens);
   if (Number.isNaN(opens.getTime())) continue;
   const t0 = entry.model.tests[0];
   const start = Math.min(Math.max(opens.getHours() * 60 + opens.getMinutes(), 8 * 60), 15 * 60);
   sessions.push({id:entry.id, title:entry.title || entry.model.title, status:'pending', date:new Date(opens.getFullYear(), opens.getMonth(), opens.getDate()),
    start, end:start + 45, classLabel:entry.classLabel || entry.delivery?.className || 'Your class',
    subject:/english|ela|language arts/i.test(t0.subject || '') ? 'English language arts' : (t0.subject || cal.subject),
    standards:[...new Set(entry.model.tests.flatMap(t => [t.standard, ...(t.questions || t.items || []).map(q => q.std || q.standard)]).filter(Boolean))],
    tests:entry.model.tests.length, learners:entry.delivery?.recipients?.length || 0,
    href:'CAP-T03-Assessments.dc.html?savedAssessment=' + encodeURIComponent(entry.id)});
  }

  // Observed results for a completed session: points per learner, average, median and the raw-score distribution.
  function results(s) {
   const e = s.event;
   if (!e?.scores?.length) return null;
   const possible = (e.questions || []).reduce((t, q) => t + (Number(q.marks) || 1), 0);
   const totals = e.scores.map(([, marks]) => marks.reduce((a, b) => a + b, 0)).sort((a, b) => a - b);
   const n = totals.length, mid = Math.floor(n / 2);
   const median = n % 2 ? totals[mid] : (totals[mid - 1] + totals[mid]) / 2;
   const avg = totals.reduce((a, b) => a + b, 0) / n;
   const dist = Array.from({length:possible + 1}, (_, p) => totals.filter(t => t === p).length);
   return {possible, n, avg, median, dist, assigned:Math.max(s.learners, n)};
  }
  function scoring(s) {
   const q = window.capScoringQueue?.tests?.().find(t => t.title === s.title);
   if (q) return {scored:q.scored, total:q.total, left:q.left};
   const total = s.event?.learnerCount || s.learners;
   const left = s.event?.responsesToScore ?? 0;
   return {scored:total - left, total, left};
  }
  const fmt = v => Number.isInteger(v) ? String(v) : v.toFixed(1);

  // State
  const today = cal.today;
  const nowMinute = 10 * 60 + 15; // Prototype clock for the sample day.
  const viewParam = params.get('view');
  let status = viewParam === 'completed' ? 'check' : viewParam === 'scoring' ? 'review' : viewParam === 'scheduled' ? 'pending' : 'all';
  let view = 'week', expanded = false, focusId = '';
  let weekStart = cal.weekStart, month = new Date(today.getFullYear(), today.getMonth(), 1), selected = today;
  const filters = {cls:'', subject:'', standard:''};
  const uniq = list => [...new Set(list)].sort((a, b) => a.localeCompare(b, undefined, {numeric:true}));
  const classes = uniq(sessions.map(s => s.classLabel)), subjects = uniq(sessions.map(s => s.subject)), standards = uniq(sessions.flatMap(s => s.standards));
  const visible = () => sessions.filter(s => (status === 'all' || s.status === status) && (!filters.cls || s.classLabel === filters.cls)
   && (!filters.subject || s.subject === filters.subject) && (!filters.standard || s.standards.includes(filters.standard)));
  const on = (list, d) => list.filter(s => sameDay(s.date, d)).sort((a, b) => a.start - b.start);
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const monthName = new Intl.DateTimeFormat('en-US', {month:'long', year:'numeric'});
  const dayShort = new Intl.DateTimeFormat('en-US', {weekday:'short'});
  const dayLong = new Intl.DateTimeFormat('en-US', {weekday:'long', month:'short', day:'numeric'});
  const fullDate = new Intl.DateTimeFormat('en-US', {weekday:'long', month:'long', day:'numeric', year:'numeric'});

  const select = (key, label, all, options) => `<span class="select-wrap"><select class="select" data-filter="${key}" aria-label="${label}"><option value="">${all}</option>${options.map(o => `<option>${esc(o)}</option>`).join('')}</select></span>`;
  const u = new URL(location.href); if (u.searchParams.has('view')) { u.searchParams.delete('view'); history.replaceState(history.state, '', u); }
  page.className = 'page assessments-workspace as-schedule';
  page.innerHTML = `
   <header class="assessments-page-heading">
    <h1 class="text-heading font-semibold">Assessments</h1>
    <div data-assessment-create-menu></div>
   </header>
   <div class="as-toolbar">
    <div class="tabs-list" role="group" aria-label="Status">
     ${[['all','All statuses'],['pending'],['review'],['check']].map(([k, l]) => `<button type="button" class="tab" data-status="${k}" aria-pressed="false">${STATUS[k] ? `<span class="chart-swatch" style="--swatch: ${STATUS[k].swatch}" aria-hidden="true"></span>${STATUS[k].label}` : l}</button>`).join('')}
    </div>
    <div class="as-filters" role="group" aria-label="Filter assessments">
     ${select('cls', 'Class', 'All classes', classes)}${select('subject', 'Subject', 'All subjects', subjects)}${select('standard', 'Standard', 'All standards', standards)}
    </div>
   </div>
   <div class="as-layout">
    <section class="as-calendar card card-ghost" aria-label="Assessment calendar">
     <div class="card-content as-calendar-content">
      <div class="as-cal-toolbar">
       <div class="as-cal-nav">
        <h2 class="text-heading font-semibold" data-cal-title aria-live="polite"></h2>
        <button type="button" class="btn btn-ghost btn-icon" data-step="-1" aria-label="Previous week">${icon('left')}</button>
        <button type="button" class="btn btn-ghost btn-icon" data-step="1" aria-label="Next week">${icon('right')}</button>
        <button type="button" class="btn btn-outline" data-today>Today</button>
       </div>
       <div class="as-cal-nav">
        <div class="tabs-list tabs-list-secondary" role="group" aria-label="Calendar view">
         <button type="button" class="tab" data-view="week" aria-pressed="true">Week</button>
         <button type="button" class="tab" data-view="month" aria-pressed="false">Month</button>
        </div>
        <button type="button" class="btn btn-ghost btn-icon" data-expand aria-pressed="false" aria-label="Expand calendar"></button>
       </div>
      </div>
      <div class="od-week-viewport as-cal-body" data-cal-body></div>
     </div>
    </section>
    <section class="as-day" aria-labelledby="as-day-title" data-day-panel>
     <div class="as-day-head"><h2 class="text-heading font-semibold" id="as-day-title"></h2><span class="text-body-small text-muted-foreground" data-day-count></span></div>
     <div class="as-day-list" data-day-list></div>
    </section>
   </div>
   <div class="as-footnote text-body-small text-muted-foreground"><span>Illustrative schedule</span><span>Local time, 24-hour clock</span></div>`;
  const $ = s => page.querySelector(s);

  // Create assessment keeps the shared create flow; on this page it is the primary action.
  window.capMountAssessmentCreateMenu?.(page);
  const create = page.querySelector('#create-assessment-trigger');
  if (create) create.className = 'btn btn-lg';

  function weekGrid(list) {
   const first = 8, last = 16, hours = Array.from({length:last - first}, (_, i) => first + i);
   const pct = m => (m - first * 60) / ((last - first) * 60) * 100;
   const dates = Array.from({length:5}, (_, i) => addDays(weekStart, i));
   const showMarker = dates.some(d => sameDay(d, today));
   return `<div class="od-timetable as-timetable">
    <div class="od-timetable-head"><span class="text-body-small text-muted-foreground as-time-label">Time</span>
     ${dates.map(d => `<button type="button" class="btn btn-ghost od-timetable-date as-date" data-day="${+d}" ${sameDay(d, today) ? 'aria-current="date"' : ''} aria-pressed="${sameDay(d, selected)}" aria-label="${esc(fullDate.format(d))}, ${plural(on(list, d).length, 'session')}">${dayShort.format(d)} ${d.getDate()}</button>`).join('')}
    </div>
    <div class="od-timetable-body" style="--od-marker-position: ${pct(nowMinute)}%; --od-hour-count: ${hours.length}">
     <div class="od-timetable-hours" aria-hidden="true">${hours.map(h => `<div class="od-timetable-hour text-body-small"><span>${hm(h * 60)}</span></div>`).join('')}</div>
     ${showMarker ? `<div class="od-timetable-marker" aria-hidden="true"><span class="text-body-small">${hm(nowMinute)}</span></div>` : ''}
     ${dates.map((d, i) => `<section class="od-timetable-day" style="grid-column: ${i + 2}" aria-label="${esc(fullDate.format(d))}" ${showMarker && sameDay(d, today) ? 'data-today' : ''}>
      <div class="od-timetable-slots" aria-hidden="true">${'<span class="od-timetable-slot"></span>'.repeat(hours.length)}</div>
      ${on(list, d).map(s => `<button type="button" class="od-timed-event od-ev-card as-event" data-status="${s.status}" data-session="${esc(s.id)}" style="--od-event-start: ${pct(s.start)}%; --od-event-duration: ${pct(s.end) - pct(s.start)}%" aria-label="${esc([s.title, s.classLabel, span(s), STATUS[s.status].label].join(', '))}">
       <span class="text-body-small font-semibold od-ev-title">${esc(s.title)}</span>
       <span class="text-body-small as-event-time">${icon(STATUS[s.status].icon)}${span(s)}</span>
      </button>`).join('')}
     </section>`).join('')}
    </div>
   </div>`;
  }

  function monthGrid(list) {
   const start = new Date(month.getFullYear(), month.getMonth(), 1), end = new Date(month.getFullYear(), month.getMonth() + 1, 0);
   const wd = (start.getDay() + 6) % 7;
   const gridStart = addDays(start, wd >= 5 ? 7 - wd : -wd);
   const rows = Math.ceil((Math.round((end - gridStart) / 864e5) + 1) / 7);
   const cells = Array.from({length:rows * 5}, (_, i) => addDays(gridStart, Math.floor(i / 5) * 7 + i % 5));
   return `<div class="od-month-grid od-mgrid as-month">
    ${cells.slice(0, 5).map(d => `<div class="od-month-weekday text-body-small" aria-hidden="true">${dayShort.format(d)}</div>`).join('')}
    ${cells.map(d => {
     const inMonth = d.getMonth() === start.getMonth(), items = inMonth ? on(list, d) : [];
     return `<section class="od-mcell${inMonth ? '' : ' od-month-outside'}${sameDay(d, today) ? ' is-today' : ''}" aria-label="${esc(fullDate.format(d))}${items.length ? ', ' + plural(items.length, 'session') : ''}">
      <div class="od-mcell-top"><button type="button" class="btn btn-ghost btn-sm od-mcell-date" data-day="${+d}" aria-pressed="${sameDay(d, selected)}" ${sameDay(d, today) ? 'aria-current="date"' : ''}>${d.getDate()}</button></div>
      ${items.map(s => `<button type="button" class="od-month-event as-month-event" data-status="${s.status}" data-session="${esc(s.id)}" aria-label="${esc([s.title, s.classLabel, span(s), STATUS[s.status].label].join(', '))}">${icon(STATUS[s.status].icon)}<span class="text-body-small od-month-event-title">${esc(s.title)}</span></button>`).join('')}
     </section>`;
    }).join('')}
   </div>`;
  }

  function card(s) {
   const st = STATUS[s.status];
   const meta = `<p class="as-meta text-body-small text-muted-foreground"><span>${esc(s.subject)}</span><span>${esc(s.classLabel)}</span><span>${plural(s.tests, 'test')}</span></p>`;
   let body = '', action = '';
   if (s.status === 'review') {
    const sc = scoring(s), pct = sc.total ? Math.round(sc.scored / sc.total * 100) : 0;
    body = `<div class="as-detail">
     <div class="progress-label text-body-small"><span>Scoring progress</span><span class="font-semibold">${sc.scored} of ${sc.total} learners fully scored</span></div>
     <div class="progress" style="--value: ${pct}%" role="progressbar" aria-label="Scoring progress" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><div class="progress-indicator"></div></div>
     <dl class="as-facts"><div><dt class="text-body-small text-muted-foreground">Submitted</dt><dd class="text-body-base font-semibold">${sc.total} of ${s.learners || sc.total}</dd></div>
      <div><dt class="text-body-small text-muted-foreground">To score</dt><dd class="text-body-base font-semibold">${plural(sc.left, 'response')}</dd></div>
      <div><dt class="text-body-small text-muted-foreground">Results</dt><dd class="text-body-base font-semibold">After scoring</dd></div></dl>
    </div>`;
    action = `<a class="btn" href="${esc(s.href)}">Score responses${icon('arrow')}</a>`;
   } else if (s.status === 'check') {
    const r = results(s);
    if (r) {
     const peak = Math.max(...r.dist, 1);
     body = `<div class="as-detail">
      <dl class="as-facts"><div><dt class="text-body-small text-muted-foreground">Submitted</dt><dd class="text-body-base font-semibold">${r.n} of ${r.assigned}</dd></div>
       <div><dt class="text-body-small text-muted-foreground">Average</dt><dd class="text-body-base font-semibold">${fmt(r.avg)} of ${r.possible} points</dd></div>
       <div><dt class="text-body-small text-muted-foreground">Median</dt><dd class="text-body-base font-semibold">${fmt(r.median)} points</dd></div></dl>
      <div class="as-dist" role="group" aria-label="Points earned, number of learners">
       <p class="text-body-small text-muted-foreground">Points earned</p>
       ${r.dist.map((c, p) => `<div class="as-dist-row text-body-small"><span>${plural(p, 'point')}</span><div class="progress" style="--value: ${Math.round(c / peak * 100)}%" aria-hidden="true"><div class="progress-indicator"></div></div><span>${plural(c, 'learner')}</span></div>`).reverse().join('')}
      </div>
     </div>`;
    }
    action = `<a class="btn btn-ghost" href="${esc(s.href)}">Review results${icon('arrow')}</a>`;
   } else {
    action = `<a class="btn btn-ghost" href="${esc(s.href)}">View session${icon('arrow')}</a>`;
   }
   return `<article class="card${focusId === s.id ? ' card-selected' : ''} as-card" data-card="${esc(s.id)}" tabindex="-1" aria-labelledby="as-card-${esc(s.id)}">
    <div class="card-content as-card-content">
     <div class="as-card-top"><span class="as-time text-body-base font-semibold">${icon('clock')}${span(s)}</span><span class="badge ${st.badge}">${st.label}</span></div>
     <div class="as-card-title"><h3 class="text-heading font-semibold" id="as-card-${esc(s.id)}">${esc(s.title)}</h3>${meta}</div>
     ${body}
     <div class="as-card-foot"><span class="as-learners text-body-small text-muted-foreground">${icon('users')}${plural(s.learners, 'learner')}</span>${action}</div>
    </div>
   </article>`;
  }

  function draw() {
   const list = visible();
   page.querySelectorAll('[data-status]').forEach(b => b.matches('.tab') && b.setAttribute('aria-pressed', String(b.dataset.status === status)));
   page.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
   $('[data-cal-title]').textContent = monthName.format(view === 'week' ? addDays(weekStart, 2) : month);
   page.querySelectorAll('[data-step]').forEach(b => b.setAttribute('aria-label', (b.dataset.step < 0 ? 'Previous ' : 'Next ') + view));
   const ex = $('[data-expand]');
   ex.innerHTML = icon(expanded ? 'collapse' : 'expand');
   ex.setAttribute('aria-pressed', String(expanded));
   ex.setAttribute('aria-label', expanded ? 'Show the day panel' : 'Expand calendar');
   $('.as-layout').dataset.expanded = String(expanded);
   $('[data-day-panel]').hidden = expanded;
   $('[data-cal-body]').innerHTML = view === 'week' ? weekGrid(list) : monthGrid(list);
   const day = on(list, selected);
   $('#as-day-title').textContent = dayLong.format(selected);
   $('[data-day-count]').textContent = plural(day.length, 'session');
   $('[data-day-list]').innerHTML = day.length ? day.map(card).join('') : `<div class="empty-state" role="status"><span class="empty-media">${icon('calendar')}</span><p class="text-body-base font-semibold">No sessions on this day</p><p class="text-body-small text-muted-foreground">Pick another day, or change the filters.</p></div>`;
  }

  page.addEventListener('click', e => {
   const t = e.target.closest('button');
   if (!t || !page.contains(t)) return;
   if (t.dataset.status && t.matches('.tab')) status = t.dataset.status;
   else if (t.dataset.view) { view = t.dataset.view; if (view === 'month') month = new Date(selected.getFullYear(), selected.getMonth(), 1); else weekStart = addDays(selected, -((selected.getDay() + 6) % 7)); }
   else if (t.dataset.step) { const n = Number(t.dataset.step); if (view === 'week') weekStart = addDays(weekStart, 7 * n); else month = new Date(month.getFullYear(), month.getMonth() + n, 1); }
   else if (t.hasAttribute('data-today')) { selected = today; weekStart = cal.weekStart; month = new Date(today.getFullYear(), today.getMonth(), 1); }
   else if (t.hasAttribute('data-expand')) expanded = !expanded;
   else if (t.dataset.day) { selected = new Date(Number(t.dataset.day)); focusId = ''; }
   else if (t.dataset.session) {
    const s = sessions.find(x => x.id === t.dataset.session);
    selected = s.date; focusId = s.id; expanded = false;
    draw();
    const c = page.querySelector(`[data-card="${CSS.escape(s.id)}"]`);
    c?.scrollIntoView({block:'nearest', behavior:'smooth'});
    c?.focus({preventScroll:true});
    return;
   } else return;
   draw();
  });
  page.addEventListener('change', e => {
   const f = e.target.closest('[data-filter]');
   if (!f) return;
   filters[f.dataset.filter] = f.value;
   focusId = '';
   draw();
  });
  draw();
 }
 });
})();
