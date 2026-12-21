/* 18 Dec 2026: Review and assign, the new-user journey from Overview step 2 (designer's mock-ups).
   Review (CAP-T06 booklet) → Assign (CAP-T08 sessions and learners) → Confirm (CAP-T09, redesigned here) → Done
   (Assessment scheduled, with the learner join code). Overview starts it with capOverviewJourneyV1 and the staged
   test; each screen keeps its own rules and saving, this file only sets the journey's header and the Confirm page.
   The confirmed result goes back to Overview through capOverviewJourneyDoneV1. */
(() => {
  'use strict';
  const KEY = 'capOverviewJourneyV1', DONE = 'capOverviewJourneyDoneV1';
  const read = (k, store = localStorage) => { try { return JSON.parse(store.getItem(k) || 'null'); } catch { return null; } };
  /* 20 Dec (designer): the Assessment Builder flow uses the same Assign header and Confirm page (builder mode),
     and its Done screen, without reporting back to Overview. */
  const started = read(KEY, sessionStorage), builder = !started, journey = started || {};
  const file = location.pathname.split('/').pop();
  if (!/^CAP-T0[689]-/.test(file)) return;
  if (file.startsWith('CAP-T06') && (builder || !/[?&]journey=overview/.test(location.search))) return;
  if (builder && /[?&](preview|readonly)=/.test(location.search)) return;
  /* 21 Dec (flow QC): a scheduled assessment opened from Assign & Schedule or Overview (view=assigned&calendarEvent=id)
     shows on the same Confirm layout, filled from the class schedule, with Edit schedule in place of Assign. */
  const qp = new URLSearchParams(location.search);
  const sched = file.startsWith('CAP-T09') && qp.get('view') === 'assigned' ? (window.capClassSchedule?.sessions || []).find(x => x.id === qp.get('calendarEvent')) : null;
  if (file.startsWith('CAP-T09') && qp.get('view') === 'assigned' && !sched) return;

  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    save: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>',
    back: '<path d="m15 18-6-6 6-6"/>', check: '<path d="M20 6 9 17l-5-5"/>',
    cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    ear: '<path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0"/><path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4"/>',
    eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'
  };
  const model = () => read('cogniaAssessmentTestsV1') || {};
  const delivery = () => read('cogniaDeliverySessions') || {};
  const test = () => { const m = model(); return (m.tests || []).find(t => t.id === m.active) || (m.tests || [])[0] || {}; };
  const deliveryClass = () => { const d = delivery(); const id = d.classId || (d.classIds || [])[0] || ''; if(id==='pre') return read('capAssignRosterV1',sessionStorage)?.cls || 'selected learners'; return id ? 'Grade ' + String(id).toUpperCase() : ''; };
  const cls = sched?.cls || journey.cls || deliveryClass() || 'your learners';
  const jq = builder ? '' : '&journey=overview';
  const fmt = (v, o) => { if (!v) return ''; const d = new Date(v.length > 10 ? v : v + 'T12:00:00'); return Number.isNaN(d.getTime()) ? '' : new Intl.DateTimeFormat('en-GB', o).format(d); };
  const day = v => fmt(v, {weekday: 'short', day: 'numeric', month: 'short'});
  const at = v => v ? day(v) + ', ' + v.slice(11, 16) : 'Not set';

  function steps(n) {
    return `<ol class="ctf-steps ovj-steps" aria-label="Review and assign steps">${['Review', 'Assign', 'Confirm'].map((name, i) => { const k = i + 1;
      return `<li class="ctf-steppill${k === n ? ' is-on' : k < n ? ' is-done' : ''}"${k === n ? ' aria-current="step"' : ''}><span class="ctf-stepnum" aria-hidden="true">${k < n ? svg(I.check) : k}</span><span class="text-body-base">${name}</span>${k < n ? '<span class="sr-only">, done</span>' : ''}</li>`; }).join('<li class="ctf-stepline" aria-hidden="true"></li>')}</ol>`;
  }
  function header(n, backHref, backLabel) {
    return `<header class="ctf-heading ovj-heading"><div class="ctf-heading-title"><a class="btn btn-ghost btn-icon" href="${backHref}" aria-label="${backLabel}">${svg(I.back)}</a><h1 class="text-heading font-semibold">${esc(sched ? sched.title : test().title || model().title || 'Your test')}</h1></div>${n === 1 ? actions() : n === 2 ? actions('Continue') : n === 3 ? `<div class="ovj-head-actions"><a class="btn btn-secondary" href="STU2-Classroom.dc.html">${svg(I.eye)}Preview as a learner</a>${sched ? `<a class="btn" href="CAP-T08-AudienceDelivery.dc.html" data-ovj-edit>Edit schedule</a>` : `<button type="button" class="btn" data-ovj-assign>Assign to ${esc(cls)}</button>`}</div>` : ''}</header>`;
    // 20 Dec (designer): every Confirm page has its Assign button at the top right of the title row.
    // 20 Dec (designer): no Review / Assign / Confirm steps on any journey screen.
  }
  // 18 Dec (designer): a booklet shows no step markers; Save and Assign sit at its top right.
  function actions(label = 'Assign') {
    return `<div class="ovj-head-actions"><button type="button" class="btn btn-ghost bv2-save" data-ovj-save aria-label="Save">${svg(I.save)}<span class="bv2-save-label" aria-hidden="true">Save</span></button><button type="button" class="btn" data-ovj-next>${label}</button></div>`;
  }

  // Review and Assign: put the journey header on top of the existing screen once it has rendered.
  function decorate(n, backHref, backLabel) {
    const page = document.querySelector('main .page');
    if (!page || page.querySelector('.ovj-heading')) return !!page;
    page.classList.add('ovj-page');
    page.insertAdjacentHTML('afterbegin', header(n, backHref, backLabel));
    // 18 Dec: no floating step bar on the journey. Save (ghost) and Continue sit at the bottom right and press the bar's own buttons.
    // 21 Dec (flow QC): Save and Continue sit at the top right on every journey, as in the builder flow.
    page.addEventListener('click', e => {
      const bar = document.querySelector('.actionbar');
      if (e.target.closest('[data-ovj-save]')) { bar?.querySelector('[data-tf-draft]')?.click(); const b = e.target.closest('[data-ovj-save]'); b.lastChild.textContent = 'Saved'; b.setAttribute('aria-label', 'Saved'); return; }
      if (e.target.closest('[data-ovj-next]')) bar?.querySelector('.solid, .btn:not(.btn-ghost):not([data-tf-draft])')?.click();
    });
    return true;
  }
  // 21 Dec (flow QC): the Overview journey stays under Overview in the navigation on every step.
  const navOverview = () => { if (builder) return; document.querySelectorAll('.shell-nav a').forEach(a => { const on = /CAP-T01-/.test(a.getAttribute('href') || ''); if (a.classList.contains('on') !== on) a.classList.toggle('on', on); if (on && a.getAttribute('aria-current') !== 'page') a.setAttribute('aria-current', 'page'); else if (!on && a.hasAttribute('aria-current')) a.removeAttribute('aria-current'); }); };
  const keep = fn => { const run = () => { navOverview(); return fn(); }; let tries = 0; const t = setInterval(() => { if (run() || ++tries > 40) clearInterval(t); }, 150); new MutationObserver(() => run()).observe(document.body, {childList: true, subtree: true}); };

  if (file.startsWith('CAP-T06')) {
    document.documentElement.classList.add('ovj-review');
    keep(() => decorate(1, 'CAP-T01-Overview.dc.html', 'Back to Overview'));
    return;
  }
  if (file.startsWith('CAP-T08')) {
    document.documentElement.classList.add('ovj-assign');
    let back2 = 'CAP-T06-Review.dc.html?stage=details' + jq, back2Label = 'Back to review';
    if (builder) try { const m = JSON.parse(sessionStorage.getItem('capAssignBackV1') || 'null'); if (m && Date.now() - m.at < 36e5 && /CAP-T21/.test(m.url)) { back2 = m.url; back2Label = 'Back to test preview'; } } catch {}
    keep(() => decorate(2, back2, back2Label));
    return;
  }

  // Confirm.
  document.documentElement.classList.add('ovj-confirm');
  const code = () => { const t = test(), w = String(t.title || 'TEST').replace(/[^A-Za-z ]/g, '').split(/\s+/).find(x => x.length > 2) || 'TST';
    let h = 0; for (const c of String(t.id || t.title)) h = (h * 31 + c.charCodeAt(0)) % 900; return w.slice(0, 3).toUpperCase() + '-' + (100 + h); };

  const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  function facts() {
    if (sched) { const n = sched.items || 6, base = window.capAssessmentSetup?.settingDefaults || {};
      return {t: {title: sched.title, grade: String(sched.cls).match(/\d+/)?.[0] || '', subject: sched.subject, standard: sched.standard}, qs: Array.from({length: n}, () => ({})), pts: n,
        opens: sched.date + 'T' + hm(sched.start), due: sched.date + 'T' + hm(sched.end), mins: sched.end - sched.start, limit: Number(String(base.limit || '').split(' ')[0]) || n * 2,
        learners: sched.learners || 0, attempts: base.attempts || '1', calc: 'None', supports: sched.supports ? sched.supports + ' learners' : 'None', results: 'After scoring', order: 'Fixed'}; }
    const t = test(), m = model(), d = delivery(), s = {...(window.capAssessmentSetup?.settingDefaults || {}), ...(m.settings || {}), ...(t.settings || {})};
    const sessions = (d.sessions || []).filter(x => x.opens).sort((a, b) => a.opens.localeCompare(b.opens)), first = sessions[0] || {};
    const qs = t.questions || [], pts = qs.reduce((n, q) => n + Number(q.marks || 1), 0);
    const recips = d.allocationVersion === 1 ? [...new Set((d.sessions || []).flatMap(x => x.recipients || []))] : d.recipients || [];
    const opens = first.opens || '', due = first.due || first.closes || '';
    const mins = opens && due ? Math.round((new Date(due) - new Date(opens)) / 60000) : 0;
    const limit = Number(String(s.timeLimit || s.limit || t.details?.duration || '').split(' ')[0]) || Math.max(5, qs.length * 2);
    const yes = v => /^(allowed|shuffle|on|yes|true)$/i.test(String(v));
    return {t, qs, pts, opens, due, mins, limit, learners: recips.length || journey.learners || 0,
      attempts: (n => /^\d+$/.test(n) ? (n === '1' ? 'One attempt only' : n + ' attempts') : n)(String(s.attempts || first.attempts || 1)), calc: yes(s.calculator) ? (s.calculatorType || 'Basic') : s.calculator && !/^(none|not allowed)$/i.test(s.calculator) ? s.calculator : 'None',
      supports: [].concat(s.tools || []).join(', ') || (yes(s.readAloud) ? 'Read aloud' : 'None'),
      results: {'After submission': 'Right away', 'After submitting': 'Right away', 'After all sessions close': 'After scoring', 'Do not show': 'When I release', 'Not shown': 'When I release'}[s.results] || s.results || 'After scoring', order: yes(s.questionOrder || s.itemOrder) ? 'Shuffled' : 'Fixed'};
  }
  const window_ = mins => !mins ? 'Open window' : mins % 60 === 0 ? `${mins / 60} hour` : `${mins} min`;
  const faces = n => '<span class="asf-faces ovj-faces" aria-hidden="true">' + [0, 1, 2, 3, 4].map(i => `<span class="avatar avatar-sm asf-face"><img src="assets/avatars/learner-portraits-atlas.png" alt="" style="--portrait-column:${i};--portrait-row:${i % 2}"></span>`).join('') + (n > 5 ? `<span class="avatar avatar-sm ovj-more">+${n - 5}</span>` : '') + '</span>';

  function confirmHtml() {
    const f = facts(), t = f.t, col = (icon, title, rows, edit) => `<section class="ovj-col" aria-label="${title}"><div class="ovj-col-head"><span class="ovj-tile" aria-hidden="true">${svg(icon)}</span><h2 class="text-body-base font-semibold">${title}</h2><a class="btn btn-ghost btn-sm" href="${edit}">Edit<span class="sr-only"> ${title.toLowerCase()}</span></a></div><dl>${rows.map(([k, v]) => `<div><dt class="text-body-small text-muted-foreground">${k}</dt><dd class="text-body-base font-semibold">${esc(v)}</dd></div>`).join('')}</dl></section>`;
    const toAssign = 'CAP-T08-AudienceDelivery.dc.html', toReview = 'CAP-T06-Review.dc.html?stage=details' + jq;
    const fromOverview = /CAP-T01-/.test(document.referrer);
    return `${sched ? header(3, fromOverview ? 'CAP-T01-Overview.dc.html' : 'CAP-T03-Assessments.dc.html', fromOverview ? 'Back to Overview' : 'Back to Assign & Schedule') : header(3, toAssign, 'Back to sessions and learners')}
    <section class="card ovj-card" aria-labelledby="ovj-ready"><div class="ovj-band"><span class="ovj-rings" aria-hidden="true"></span>
      <div class="ovj-band-main"><p class="text-body-small font-semibold ovj-kicker" id="ovj-ready">${sched ? 'Scheduled' : 'Ready to assign'}</p>
        <ul class="ovj-chips" aria-label="Test details">${[t.grade ? 'Grade ' + String(t.grade).replace(/^Grade /i, '') : '', t.subject || 'Mathematics', t.standard, ''].filter(Boolean).map(c => `<li class="text-body-base">${esc(c)}</li>`).join('')}<li class="text-body-base">${f.qs.length} ${f.qs.length === 1 ? 'item' : 'items'}<span class="icf-sep">${f.pts} ${f.pts === 1 ? 'point' : 'points'}</span></li></ul>
        <div class="ovj-class">${faces(f.learners)}<div><p class="text-body-base font-semibold">${esc(cls)}</p><p class="text-body-small text-muted-foreground">${f.learners} learners<span class="icf-sep">every learner gets the whole test</span></p></div><a class="btn btn-ghost btn-sm" href="${toAssign}">Change</a></div></div>
      <div class="ovj-when"><ol class="ovj-line"><li class="is-now"><span class="ovj-dot" aria-hidden="true"></span><strong class="text-body-base font-semibold">${sched ? 'Earlier' : 'Today'}</strong><span class="text-body-small text-muted-foreground">Assigned</span></li><li><span class="ovj-dot" aria-hidden="true"></span><strong class="text-body-base font-semibold">${esc(at(f.opens))}</strong><span class="text-body-small text-muted-foreground">Opens</span></li><li><span class="ovj-dot" aria-hidden="true"></span><strong class="text-body-base font-semibold">${esc(f.due ? (day(f.due) === day(f.opens) ? day(f.due) + ', ' + f.due.slice(11, 16) : at(f.due)) : 'Not set')}</strong><span class="text-body-small text-muted-foreground">Due</span></li></ol>
        <p class="text-body-base ovj-window"><strong class="font-semibold">${esc(window_(f.mins))}</strong> window<span class="icf-sep"><strong class="font-semibold">${f.limit} min</strong> per learner</span></p></div></div>
      <div class="ovj-cols">${col(I.cal, 'Schedule', [['Opens', at(f.opens)], ['Due', f.due ? at(f.due) : 'Not set']], toAssign)}${col(I.clock, 'Timing', [['Time limit', f.limit + ' min'], ['Attempts', String(f.attempts)]], toReview)}${col(I.ear, 'Tools and supports', [['Calculator', f.calc], ['Supports', f.supports]], toReview)}${col(I.eye, 'Results', [['Learners see scores', f.results], ['Item order', f.order]], toReview)}</div>
      <p class="text-body-base ovj-note"><span class="ovj-note-icon">${svg(I.check)}</span>${sched ? 'Learners can join when the session opens. Edit schedule changes the date, time or learners.' : 'Nothing is sent until you assign. You can edit the schedule later in Assign &amp; Schedule.'}</p>
    </section>`;
  }

  function doneHtml() {
    const f = facts(), t = f.t, c = code();
    return `<section class="ovj-done" aria-labelledby="ovj-done-title"><span class="ovj-done-check" aria-hidden="true">${svg(I.check)}</span>
      <h1 class="text-heading font-semibold" id="ovj-done-title">Assessment scheduled</h1>
      <p class="text-body-base text-muted-foreground">${esc(t.title || 'Your test')}<span class="icf-sep">${esc(cls)}</span>${f.opens ? `<span class="icf-sep">${esc(at(f.opens))}</span>` : ''}</p>
      <div class="ovj-code"><div><p class="text-body-small">Learner join code</p><p class="text-heading font-semibold ovj-code-value" id="ovj-code">${c}</p><p class="text-body-small">Active during the session<span class="icf-sep">${f.learners} learners</span></p></div><button type="button" class="btn btn-ghost ovj-copy" data-ovj-copy>${svg(I.copy)}Copy code</button></div>
      <div class="ovj-done-acts"><a class="btn btn-secondary" href="CAP-T03-Assessments.dc.html">View in calendar</a><a class="btn" href="CAP-T01-Overview.dc.html">Open session${svg(I.arrow)}</a></div>
      <p class="text-body-small text-muted-foreground">Results appear on the Results page as learners submit.</p><p class="sr-only" role="status" id="ovj-status"></p></section>`;
  }

  // Confirm reuses CAP-T09's own assign action (validation and saving), then shows Done in its place.
  // The builder flow ends on the same Done screen; only the journey reports back to Overview.
  window.capOverviewJourneyDone = () => {
    const f = facts();
    if (!builder) try { sessionStorage.setItem(DONE, JSON.stringify({title: f.t.title || model().title, cls, opens: f.opens, due: f.due, limit: f.limit, learners: f.learners, items: f.qs.length, subject: f.t.subject, standard: f.t.standard})); sessionStorage.removeItem(KEY); } catch {}
    if (!document.querySelector('.ovj-host')) mount();
    const host = document.querySelector('.ovj-host'); if (!host) return false;
    host.innerHTML = doneHtml(); host.querySelector('#ovj-done-title').focus?.(); window.scrollTo(0, 0); return true;
  };
  function mount() {
    const page = document.querySelector('main .page');
    if (!page || (!sched && !document.querySelector('.af-confirm a[href="CAP-T10-Scheduled.dc.html"]'))) return false;
    if (document.querySelector('.ovj-host')) return true;
    const host = document.createElement('div'); host.className = 'ovj-host'; host.innerHTML = confirmHtml();
    page.before(host); page.hidden = true; document.querySelector('.actionbar')?.setAttribute('hidden', '');
    host.addEventListener('click', e => {
      if (e.target.closest('[data-ovj-assign]')) { const box = document.getElementById('af-reviewed'); if (box) box.checked = true; document.querySelector('.af-confirm a[href="CAP-T10-Scheduled.dc.html"]').click(); return; }
      if (e.target.closest('[data-ovj-copy]')) { navigator.clipboard?.writeText(document.getElementById('ovj-code').textContent).catch(() => {}); host.querySelector('#ovj-status').textContent = 'Join code copied'; e.target.closest('[data-ovj-copy]').lastChild.textContent = 'Copied'; }
    });
    return true;
  }
  let tries = 0; const t = setInterval(() => { navOverview(); if (mount() || ++tries > 60) clearInterval(t); }, 150);
})();
