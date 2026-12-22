/* 17 Dec 2026: Assign & Schedule, from the designer's mock-up. A month calendar (with a Week view) for one class on the
   left; on the right, what needs scoring and the selected day's sessions. Status filters apply to the calendar.
   Sessions come from class-schedule.js; scoring counts come from the shared Observed Results model (evidence-report.js).
   Replaces the earlier multi-class week schedule (assessments-schedule.js), which this page no longer loads.
   The saved and library detail views (?savedAssessment, ?assessment) are still drawn by assessment-catalogue.js. */
(() => {
 const params = new URLSearchParams(location.search);
 document.addEventListener('DOMContentLoaded', () => {
  if (!location.pathname.endsWith('CAP-T03-Assessments.dc.html')) return;
  if (params.has('savedAssessment') || params.has('assessment')) return;
  const C = window.capClassSchedule; if (!C) return;
  setTimeout(mount, 0);

  function mount() {
   const page = document.querySelector('main>.page'); if (!page) return;
   const E = window.capEvidence;
   const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
   const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
   const I = {
    left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    score: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'
   };
   const ST = {
    scheduled: {label: 'Scheduled', badge: 'badge-theme-light', swatch: 'var(--accent-300)'},
    scoring: {label: 'Needs scoring', badge: 'badge-warning', swatch: 'var(--warning)'},
    completed: {label: 'Completed', badge: 'badge-success', swatch: 'var(--success)'}
   };
   const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
   const D = s => new Date(s + 'T12:00:00');
   const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
   const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
   const fmt = (d, o) => d.toLocaleDateString('en-US', o);
   const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
   const classes = [...new Set([...(E?.MY_CLASSES || [C.cls]), ...C.sessions.map(s => s.cls)])].sort();
   let cls = classes.includes(params.get('class')) ? params.get('class') : C.cls;
   let status = 'all', view = 'week', month = D(C.today), sel = C.focus || C.today;
   month = new Date(month.getFullYear(), month.getMonth(), 1, 12);

   /* 22 Dec: sessions assigned from the new-user Overview's Assignment card join the calendar; "View in calendar" opens
      this page on the first session's day (?date=). */
   const fromOverview = (() => {
    try {
     const r = JSON.parse(sessionStorage.getItem('capOverviewAssignmentsV2') || '{}'), mins = v => Number(v.slice(11, 13)) * 60 + Number(v.slice(14, 16));
     return Object.values(r).filter(Boolean).flatMap((a, k) => {
      const list = (a.delivery?.sessions || []).filter(x => x.opens).sort((x, y) => x.opens.localeCompare(y.opens));
      return (list.length ? list : a.opens ? [{opens: a.opens, due: a.due}] : []).map((x, i, all) => ({
       date: x.opens.slice(0, 10), id: 'overview-' + k + '-' + i, title: (a.title || 'Assessment') + (all.length > 1 ? ' · Session ' + (i + 1) : ''),
       status: 'scheduled', start: mins(x.opens), end: x.due && x.due.slice(0, 10) === x.opens.slice(0, 10) ? mins(x.due) : mins(x.opens) + (a.limit || 45),
       subject: a.subject || 'Mathematics', cls: a.cls || C.cls, tests: 1, items: a.items || 0, learners: a.learners || 24, supports: 0, standard: a.standard || ''}));
     });
    } catch { return []; }
   })();
   const all = [...C.sessions, ...fromOverview];
   const sessions = () => all;
   if (/^\d{4}-\d{2}-\d{2}$/.test(params.get('date') || '')) { sel = params.get('date'); const d = D(sel); month = new Date(d.getFullYear(), d.getMonth(), 1, 12); }
   const F = {cls: classes.includes(params.get('class')) ? params.get('class') : '', subject: '', standard: ''};
   const shown = s => (status === 'all' || s.status === status) && (!F.cls || s.cls === F.cls) && (!F.subject || s.subject === F.subject) && (!F.standard || s.standard === F.standard);
   const on = d => sessions().filter(s => s.date === d).sort((a, b) => a.start - b.start);
   function scoring(s) {
    if (!E || !s.form) return {n: 0, q: null};
    const a = E.adminsFor(E.MY_SCHOOL, s.cls).find(x => x.form.id === s.form); if (!a) return {n: 0, q: null};
    const st = E.stats(a.students, a.form), q = a.form.qs.findIndex(x => x.kind === 'written');
    return {n: st.pending, q: q >= 0 ? q + 1 : null, pct: st.submitted ? Math.round(100 * st.scored / st.submitted) : 0};
   }
   const hrefOf = s => s.status === 'scheduled' ? 'CAP-T09-ConfirmAssignment.dc.html?view=assigned&calendarEvent=' + encodeURIComponent(s.id)
    : s.status === 'scoring' ? (E ? E.resultsHref(s.cls, s.form) + '&score=1' : 'CAP-T13-Results.dc.html')
    : 'CAP-T13-Results.dc.html?' + new URLSearchParams({class: s.cls});
   const pill = s => `<button type="button" class="badge badge-dot ${ST[s.status].badge} asx-pill" data-asx-day="${s.date}" title="${esc(s.title)}"><span>${esc(s.title)}</span></button>`;

   /* 17 Dec (designer): the calendar is the earlier week and month design again, weekdays only. */
   const OLD = {scheduled: 'pending', scoring: 'review', completed: 'check'};
   const dayShort = new Intl.DateTimeFormat('en-US', {weekday: 'short'}), shortDay = new Intl.DateTimeFormat('en-US', {month: 'short', day: 'numeric'});
   const fullDate = new Intl.DateTimeFormat('en-US', {weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'});
   const nowMinute = 9 * 60 + 8; // Prototype clock for the sample day.
   const h12 = h => (h % 12 || 12) + (h < 12 ? ' AM' : ' PM');
   const faces = n => `<span class="asf-faces" aria-hidden="true"><span class="avatar avatar-sm asf-face"><img src="assets/avatars/learner-portraits-atlas.png" alt="" style="--portrait-column:0;--portrait-row:0"></span>${n > 1 ? `<span class="avatar avatar-sm card asf-count text-body-small font-semibold">+${n - 1}</span>` : ''}</span>`;
   const evBody = s => `<span class="as-event-foot"><span class="text-body-small text-muted-foreground">${esc(s.cls)}</span>${faces(s.learners)}</span>`;
   const aria = s => esc([s.title, s.cls + (s.n ? ', session ' + s.n : ''), hm(s.start) + ' – ' + hm(s.end), ST[s.status].label].join(', '));
   const monOf = d => add(d, -((d.getDay() + 6) % 7));
   function weekGrid() {
    const first = 8, last = 16, hours = Array.from({length: last - first}, (_, i) => first + i);
    const pct = m => (m - first * 60) / ((last - first) * 60) * 100;
    const dates = Array.from({length: 5}, (_, i) => add(monOf(D(sel)), i));
    const showMarker = dates.some(d => iso(d) === C.today);
    return `<div class="od-timetable as-timetable">
     <div class="od-timetable-head"><span class="as-time-label" aria-hidden="true"></span>
      ${dates.map(d => { const k = iso(d); return `<button type="button" class="${k === sel && k !== C.today ? 'card card-selected ' : ''}od-timetable-date as-date" data-asx-day="${k}" ${k === C.today ? 'aria-current="date"' : ''} aria-pressed="${k === sel}" aria-label="${esc(fullDate.format(d))}, ${plural(on(k).filter(shown).length, 'session')}"><span class="text-body-small font-semibold">${dayShort.format(d)} ${d.getDate()}</span></button>`; }).join('')}
     </div>
     <div class="od-timetable-body" style="--od-marker-position: ${pct(nowMinute)}%; --od-hour-count: ${hours.length}">
      <div class="od-timetable-hours" aria-hidden="true">${hours.map(h => `<div class="od-timetable-hour text-body-small"><span>${h12(h)}</span></div>`).join('')}</div>
      ${showMarker ? `<div class="od-timetable-marker" aria-hidden="true"><span class="text-body-small">${hm(nowMinute).replace(/^0/, '')}</span></div>` : ''}
      ${dates.map((d, i) => { const k = iso(d); return `<section class="od-timetable-day" style="grid-column: ${i + 2}" aria-label="${esc(fullDate.format(d))}" ${showMarker && k === C.today ? 'data-today' : ''}>
       <div class="od-timetable-slots" aria-hidden="true">${'<span class="od-timetable-slot"></span>'.repeat(hours.length)}</div>
       ${on(k).filter(shown).map(s => `<button type="button" class="od-timed-event od-ev-card as-event" data-status="${OLD[s.status]}" data-asx-day="${k}" style="--od-event-start: ${pct(s.start)}%; --od-event-duration: ${pct(s.end) - pct(s.start)}%" aria-label="${aria(s)}">
        <span class="text-body-small font-semibold od-ev-title"><span>${esc(s.title)}</span></span>${s.end - s.start > 30 ? evBody(s) : ''}</button>`).join('')}
      </section>`; }).join('')}
     </div>
    </div>`;
   }
   const chip = s => `<button type="button" class="od-month-event od-ev-card as-month-event" data-status="${OLD[s.status]}" data-asx-day="${s.date}" aria-label="${aria(s)}"><span class="text-body-small font-semibold od-month-event-title">${esc(s.title)}</span>${evBody(s)}</button>`;
   function monthGrid() {
    const start = month, end = new Date(month.getFullYear(), month.getMonth() + 1, 0, 12), wd = (start.getDay() + 6) % 7;
    const gridStart = add(start, wd >= 5 ? 7 - wd : -wd);
    const rows = Math.ceil((Math.round((end - gridStart) / 864e5) + 1) / 7);
    const cells = Array.from({length: rows * 5}, (_, i) => add(gridStart, Math.floor(i / 5) * 7 + i % 5));
    return `<div class="od-month-grid od-mgrid as-month">
     ${cells.slice(0, 5).map(d => `<div class="od-month-weekday text-body-small font-semibold as-weekday" aria-hidden="true">${dayShort.format(d)}</div>`).join('')}
     ${cells.map(d => {
      const k = iso(d), inMonth = d.getMonth() === start.getMonth(), items = inMonth ? on(k).filter(shown) : [];
      return `<section class="od-mcell${inMonth ? '' : ' od-month-outside'}${k === C.today ? ' is-today' : ''}" aria-label="${esc(fullDate.format(d))}${items.length ? ', ' + plural(items.length, 'session') : ''}">
       <div class="od-mcell-top"><button type="button" class="btn btn-ghost btn-sm od-mcell-date text-body-small font-semibold" data-asx-day="${k}" aria-pressed="${k === sel}" ${k === C.today ? 'aria-current="date"' : ''}>${inMonth ? d.getDate() : shortDay.format(d)}</button>${items.length > 1 ? `<div class="asf-more"><button type="button" class="btn btn-ghost btn-xs text-body-small font-semibold" aria-label="${items.length - 1} more on ${esc(fullDate.format(d))}">+${items.length - 1} more</button><div class="popover asf-pop" role="group" aria-label="More sessions on ${esc(fullDate.format(d))}">${items.slice(1).map(chip).join('')}</div></div>` : ''}</div>
       ${items.slice(0, 1).map(chip).join('')}
      </section>`;
     }).join('')}
    </div>`;
   }
   function session(s) {
    const t = ST[s.status], sc = s.status === 'scoring' ? scoring(s) : null;
    const action = s.status === 'scheduled' ? 'View session' : s.status === 'scoring' ? 'Score responses' : 'View results';
    return `<article class="item item-soft asx-session">
     <div class="asx-session-top"><span class="badge badge-dot ${t.badge}">${t.label}</span><span class="text-body-base text-muted-foreground">${hm(s.start)} – ${hm(s.end)}</span></div>
     <h3 class="text-body-base font-semibold">${esc(s.title)}</h3>
     <p class="asx-meta text-body-base text-muted-foreground"><span>${esc(s.subject)}</span><span>${esc(cls)}</span><span>${plural(s.tests, 'test')}</span><span>${plural(s.items, 'item')}</span></p>
     <div class="asx-session-foot"><p class="asx-meta text-body-base text-muted-foreground">${svg(I.users)}<span>${plural(s.learners, 'learner')}</span>${s.supports ? `<span>${s.supports} with supports</span>` : ''}${sc && sc.n ? `<span>${plural(sc.n, 'response')} to score</span>` : ''}</p>
      <a class="btn btn-outline btn-pill btn-sm" href="${esc(hrefOf(s))}">${action} ${svg(I.arrow)}</a></div>
    </article>`;
   }
   /* 17 Dec (designer): session cards stacked under each other. Status and time, title and scope, one guidance line, one action. */
   function scard(s) {
    const t = ST[s.status], when = s.date === C.today ? 'Today' : fmt(D(s.date), {weekday: 'short', month: 'short', day: 'numeric'});
    let guide = '', action = '';
    if (s.status === 'scoring') {
     const sc = scoring(s);
     guide = `<div class="asx-guide"><div class="asx-guide-row text-body-small"><span class="text-muted-foreground">Responses scored</span><span class="font-semibold">${sc.n} left to score</span></div><div class="progress progress-warning" role="progressbar" aria-label="Responses scored" aria-valuenow="${sc.pct}" aria-valuemin="0" aria-valuemax="100" style="--value: ${sc.pct}%"><div class="progress-indicator"></div></div></div>`;
     action = `Score ${plural(sc.n, 'response')}`;
    } else if (s.status === 'completed') {
     guide = `<div class="asx-guide"><div class="asx-guide-row text-body-small"><span class="text-muted-foreground">Fully scored</span><span class="font-semibold">All ${s.submitted ?? s.learners} scored</span></div><div class="progress progress-success" role="progressbar" aria-label="Fully scored" aria-valuenow="100" aria-valuemin="0" aria-valuemax="100" style="--value: 100%"><div class="progress-indicator"></div></div></div>`;
     action = 'View results';
    } else {
     guide = `<p class="asx-assigned text-body-base text-muted-foreground"><span class="asf-faces" aria-hidden="true">${[0, 1, 2, 3].slice(0, s.learners).map(i => `<span class="avatar avatar-sm asf-face"><img src="assets/avatars/learner-portraits-atlas.png" alt="" style="--portrait-column:${(i * 3) % 5};--portrait-row:${i % 2}"></span>`).join('')}${s.learners > 4 ? `<span class="avatar avatar-sm card asf-count text-body-small font-semibold">+${s.learners - 4}</span>` : ''}</span><span>${s.learners} learners assigned</span></p>`;
     action = 'Edit schedule';
    }
    return `<article class="card asx-scard"><div class="card-content asx-scard-body">
     <div class="asx-scard-top"><span class="badge badge-dot ${t.badge}">${t.label}</span><span class="asx-meta asx-when text-body-small text-muted-foreground">${svg(I.clock)}<span>${when}</span><span>${hm(s.start)}</span></span></div>
     <div><h3 class="text-body-base font-semibold"><a class="asx-scard-link" href="${esc(hrefOf(s))}"${s.status === 'scoring' ? ` data-asx-score="${esc(s.form || '')}" data-asx-cls="${esc(s.cls || '')}" aria-haspopup="dialog"` : ''} aria-label="${esc(s.title)}, ${esc(action)}">${esc(s.title)}</a></h3><p class="asx-meta text-body-base text-muted-foreground"><span>${esc(s.subject)}</span><span>${esc(s.cls)}</span><span>${plural(s.tests, 'test')}</span></p></div>
     ${guide}</div></article>`;
    // 18 Dec (designer): no buttons in the cards; the whole card opens what the status needs (score, results or schedule).
   }
   function side() {
    const need = sessions().filter(s => s.status === 'scoring' && shown(s)), day = on(sel).filter(s => s.status !== 'scoring' || !need.includes(s)).filter(shown);
    return `${need.map(scard).join('')}${day.map(scard).join('')}${need.length || day.length ? '' : `<p class="text-body-base text-muted-foreground">No sessions on ${fmt(D(sel), {weekday: 'long', month: 'long', day: 'numeric'})}.</p>`}
     <button type="button" class="btn btn-ghost btn-sm asx-add" data-asx-create>${svg(I.plus)}${day.length ? 'Schedule another session' : 'Schedule a session'}</button>`;
   }
   function draw(focus) {
    page.className = 'page assessments-workspace as-schedule asx';
    page.innerHTML = `
     <header class="asx-head"><h1 class="text-heading font-semibold">Assign &amp; Schedule</h1>
      <div class="asx-head-actions"><div data-assessment-create-menu></div></div></header>
     <div class="asx-toolbar">
     <div class="tabs-list asx-status" role="group" aria-label="Show sessions">${[['all', 'All'], ...Object.entries(ST).map(([k, v]) => [k, v.label])].map(([k, l]) => `<button type="button" class="tab" data-asx-status="${k}" aria-pressed="${k === status}">${ST[k] ? `<span class="chart-swatch" style="--swatch: ${ST[k].swatch}" aria-hidden="true"></span>` : ''}${l}</button>`).join('')}</div>
      <div class="asx-filters" role="group" aria-label="Filter sessions">${[['cls', 'Class', 'All classes', classes], ['subject', 'Subject', 'All subjects', [...new Set(C.sessions.map(x => x.subject))]], ['standard', 'Standard', 'All standards', [...new Set(C.sessions.map(x => x.standard))].sort()]].map(([k, l, all, opts]) => `<label class="sr-only" for="asx-f-${k}">${l}</label><select class="select" id="asx-f-${k}" data-asx-filter="${k}" data-native><option value="">${all}</option>${opts.map(o => `<option${F[k] === o ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`).join('')}</div>
     </div>
     <div class="asx-layout">
      <section class="as-calendar" aria-label="Assessment calendar"><div class="card-content as-calendar-content">
       <div class="as-cal-toolbar">
        <div class="as-cal-nav"><button type="button" class="btn btn-ghost btn-icon card as-navbtn" data-asx-step="-1" aria-label="Previous ${view}">${svg(I.left)}</button>
         <h2 class="text-body-small font-semibold" aria-live="polite">${view === 'week' ? shortDay.format(monOf(D(sel))) + ' – ' + shortDay.format(add(monOf(D(sel)), 4)) + ', ' + add(monOf(D(sel)), 4).getFullYear() : fmt(month, {month: 'long', year: 'numeric'})}</h2>
         <button type="button" class="btn btn-ghost btn-icon card as-navbtn" data-asx-step="1" aria-label="Next ${view}">${svg(I.right)}</button></div>
        <div class="as-cal-nav"><div class="tabs-list assessment-source-switcher od-cal-view" role="tablist" aria-label="Calendar view">${['week', 'month'].map(v => `<button type="button" class="tab" role="tab" data-asx-view="${v}" aria-selected="${v === view}">${v[0].toUpperCase() + v.slice(1)}</button>`).join('')}</div></div>
       </div>
       <div class="od-week-viewport as-cal-body">${view === 'month' ? monthGrid() : weekGrid()}</div>
      </div></section>
      <div class="asx-aside">${side()}</div>
     </div>`;
    window.capMountAssessmentCreateMenu?.(page);
    const trig = page.querySelector('#create-assessment-trigger'); if (trig) trig.className = 'btn btn-ghost';
    if (focus) page.querySelector(focus)?.focus();
   }
   // 22 Dec: a Needs scoring card opens the Overview's To score dialog (overview-returning.js), built from the same evidence model.
   page.addEventListener('click', e => {
    const a = e.target.closest('a[data-asx-score]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || !window.capScoreDialog) return;
    e.preventDefault();
    window.capScoreDialog(a, {form: a.dataset.asxScore, cls: a.dataset.asxCls});
   });
   // 21 Dec: a scheduled card opens the shared scheduled preview (overview-dashboard.js) instead of its own screen.
   page.addEventListener('click', e => {
    const a = e.target.closest('a[href*="view=assigned&calendarEvent="]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || !window.capScheduledPreview) return;
    const s = sessions().find(x => x.id === new URL(a.href).searchParams.get('calendarEvent')); if (!s) return;
    e.preventDefault();
    window.capScheduledPreview({id: s.id, title: s.title, classLabel: s.cls, subject: s.subject, type: 'Formative', start: s.start, end: s.end, date: D(s.date),
     learnerCount: s.learners, testCount: s.tests, itemCount: s.items, standard: s.standard, href: a.getAttribute('href')}, a);
   });
   page.addEventListener('click', e => {
    const t = e.target.closest('[data-asx-status],[data-asx-view],[data-asx-today],[data-asx-step],[data-asx-day],[data-asx-create]'); if (!t) return;
    if (t.dataset.asxStatus) { status = t.dataset.asxStatus; draw(`[data-asx-status="${status}"]`); return; }
    if (t.dataset.asxView) { view = t.dataset.asxView; draw(`[data-asx-view="${view}"]`); return; }
    if (t.hasAttribute('data-asx-today')) { sel = C.today; const d = D(sel); month = new Date(d.getFullYear(), d.getMonth(), 1, 12); draw('[data-asx-today]'); return; }
    if (t.dataset.asxStep) {
     const n = Number(t.dataset.asxStep);
     if (view === 'month') { month = new Date(month.getFullYear(), month.getMonth() + n, 1, 12); sel = iso(month); }
     else { sel = iso(add(D(sel), 7 * n)); const d = D(sel); month = new Date(d.getFullYear(), d.getMonth(), 1, 12); }
     draw(`[data-asx-step="${n}"]`); return;
    }
    if (t.hasAttribute('data-asx-create')) { document.getElementById('create-assessment-trigger')?.click(); return; }
    if (t.dataset.asxDay) { sel = t.dataset.asxDay; draw(`.asx-num[data-asx-day="${sel}"]`); }
   });
   page.addEventListener('change', e => { const k = e.target.dataset.asxFilter; if (k) { F[k] = e.target.value; draw('#asx-f-' + k); } });
   draw();
  }
 });
})();
