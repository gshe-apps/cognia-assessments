/* 14 Dec: Educator Overview for a returning teacher (Stephen Wright's Results and Reporting feedback).
   The same three cards as the first visit (Class focus, Assessments, Learning insights), filled from the shared
   Observed Results model (evidence-report.js, window.capEvidence), so every number matches Results.
   Each card answers "What should I do next, and why?". No class or learner is labelled by performance.
   The prototype switch at the bottom left (shared with Results) moves between New user and Existing user. */
(() => {
 const KEY = 'capResultsUserState', CLASS_KEY = 'capOverviewReturningClass';
 const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const term = s => String(s).replace(/\bQuestions\b/g, 'Items').replace(/\bQuestion\b/g, 'Item').replace(/\bquestions\b/g, 'items').replace(/\bquestion\b/g, 'item');
 const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
 const arrow = svg('<path d="M5 12h14m-7-7 7 7-7 7"/>');
 const spark = svg('<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/>');
 const state = () => { try { return sessionStorage.getItem(KEY) || 'new'; } catch { return 'new'; } };
 let cls = (() => { try { return sessionStorage.getItem(CLASS_KEY) || 'Grade 6A'; } catch { return 'Grade 6A'; } })();

 function summaryFor(E, c) {
  const list = E.adminsFor(E.MY_SCHOOL, c), withStats = list.map(a => ({a, s: E.stats(a.students, a.form)}));
  const pending = withStats.filter(x => x.s.pending), scheduled = withStats.filter(x => x.a.form.scheduled), latest = withStats.find(x => x.s.scored);
  return {list: withStats, pending, scheduled, latest};
 }
 function render(host) {
  const E = window.capEvidence; if (!E) return;
  const S = summaryFor(E, cls), L = S.latest, href = (tab, extra = {}) => E.resultsHref(cls, L.a.form.id, tab) + (Object.keys(extra).length ? '&' + new URLSearchParams(extra) : '');
  const classes = E.MY_CLASSES.map(c => {
   const x = summaryFor(E, c), p = E.stats(x.latest.a.students, x.latest.a.form);
   const sub = p.pending ? `${p.pending} written ${p.pending === 1 ? 'response' : 'responses'} to score` : `New results: ${x.latest.a.form.title}`;
   return `<button type="button" class="btn btn-ghost first-focus-subject" data-returning-class="${esc(c)}" aria-pressed="${c === cls}"><span class="first-focus-copy"><strong class="text-body-base font-semibold">${esc(c)}</strong><small class="text-body-small text-muted-foreground">${esc(sub)}</small></span></button>`;
  }).join('');
  const st = L.s, next = st.pending
   ? {why: `${st.pending} written ${st.pending === 1 ? 'response is' : 'responses are'} waiting. Until they are scored, ${st.aw} ${st.aw === 1 ? 'learner is' : 'learners are'} not included in the results.`, label: 'Score responses', href: href('', {score: 1})}
   : {why: `${st.scored} of ${st.assigned} learners are fully scored and ready to review.`, label: 'Review results', href: href('')};
  const ins = E.insights(L.a).filter(i => i.kind === 'pattern').sort((a, b) => b.students.length - a.students.length)[0] || E.insights(L.a)[0];
  const items = S.list.slice(0, 3).map(({a, s}) => {
   const line = a.form.scheduled ? `Starts ${a.form.date}, ${s.assigned} learners assigned` : s.pending ? `${s.scored} of ${s.assigned} fully scored, ${s.aw} awaiting scoring` : `${s.scored} of ${s.assigned} fully scored`;
   const link = a.form.scheduled ? 'CAP-T03-Assessments.dc.html' : E.resultsHref(cls, a.form.id) + (s.pending ? '&score=1' : '');
   return `<a class="item item-outline" href="${esc(link)}"><span class="item-content"><span class="item-title">${esc(a.form.title)}</span><span class="item-description">${esc(line)}</span></span><span class="item-actions">${a.form.scheduled ? '<span class="badge badge-outline">Scheduled</span>' : s.pending ? '<span class="badge badge-info">To score</span>' : '<span class="badge badge-secondary">Results ready</span>'}</span></a>`;
  }).join('');
  host.innerHTML = term(`
  <article class="card first-flow-card">
   <header class="first-card-head"><h2 class="text-heading font-semibold">Class focus</h2></header>
   <p class="text-body-base text-muted-foreground">Choose a class to see what needs your attention.</p>
   <div class="card-content first-card-body first-flow-body"><div class="first-focus-subjects" role="group" aria-label="Your classes">${classes}</div>
    <div class="ov-ret-next"><p class="text-body-small font-semibold">Next for ${esc(cls)}</p><p class="text-body-small text-muted-foreground">${esc(next.why)}</p></div>
    <a class="btn btn-lg ov-ret-cta" href="${esc(next.href)}">${next.label} ${arrow}</a></div>
  </article>
  <article class="card first-flow-card">
   <header class="first-card-head"><h2 class="text-heading font-semibold">Assessments</h2></header>
   <p class="text-body-base text-muted-foreground">${esc(cls)}: scoring, new results and what is coming up.</p>
   <div class="card-content first-card-body first-flow-body"><div class="item-group ov-ret-list">${items}</div>
    <a class="btn btn-outline btn-lg ov-ret-cta" href="CAP-T21-AssessmentLibrary.dc.html?${new URLSearchParams({class: cls})}">Create an assessment ${arrow}</a></div>
  </article>
  <article class="card first-flow-card">
   <header class="first-card-head"><h2 class="text-heading font-semibold">Learning insights</h2><span class="badge badge-info">${spark}AI suggestion</span></header>
   <p class="text-body-base text-muted-foreground">${esc(L.a.form.title)}, ${esc(L.a.form.date)}, ${st.scored} fully scored learners.</p>
   <div class="card-content first-card-body first-flow-body">${ins ? `
    <div class="ov-ret-part"><p class="text-body-small text-muted-foreground">Observed</p><p class="text-body-base">${esc(ins.observed)}</p></div>
    ${ins.interpretation ? `<div class="ov-ret-part"><p class="text-body-small text-muted-foreground">Possible interpretation</p><p class="text-body-small">${esc(ins.interpretation.split('. ')[0].replace(/\.?$/, '.'))}</p></div>` : ''}
    <div class="ov-ret-part"><p class="text-body-small text-muted-foreground">Suggested action</p><p class="text-body-small">${esc(ins.action)}</p></div>
    <div class="ov-ret-actions"><a class="btn btn-outline" href="${esc(href('questions', {question: ins.qi, option: ins.oi ?? ''}))}">Show me where</a><a class="btn" href="${esc(href('insights'))}">Review suggested group</a></div>` : '<p class="text-body-small text-muted-foreground">Insights appear when responses are scored.</p>'}
   </div>
  </article>`);
 }
 /* 17 Dec: returning Overview from the designer's mock-up. Three tiles (To score, This week, New results), Latest results
    with the points distribution and one observed pattern, and Up next from the class schedule (class-schedule.js).
    Shown only in the Existing user state; the New user cards stay as they are. */
 const ICON = {
  score: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
  cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M8 17v-3M13 17V9M18 17v-6"/>',
  up: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/>'
 };
 const DAY = d => new Date(d + 'T12:00:00');
 const fmt = (d, o) => DAY(d).toLocaleDateString('en-US', o);
 const iso = d => d.toISOString().slice(0, 10);
 const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
 const ADDED = 'capOverviewAddedSessionsV1';
 const added = () => { try { return JSON.parse(sessionStorage.getItem(ADDED)) || []; } catch { return []; } };
 const initials = n => n.split(' ').map(p => p[0]).join('').slice(0, 2);
 // 18 Dec: everything the tiles, Up next and the dialogs need, from the shared models (evidence-report.js, class-schedule.js).
 function model() {
  const E = window.capEvidence, C = window.capClassSchedule; if (!E || !C) return null;
  const c = C.cls, admin = E.latestWithResults(c), form = admin.form, st = E.stats(admin.students, form);
  const sessions = [...C.sessions, ...added()].sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
  const live = sessions.find(s => s.date === C.today && s.status === 'scheduled');
  const weekOut = iso(new Date(DAY(C.today).getTime() + 7 * 864e5));
  const ahead = sessions.filter(s => s.status === 'scheduled' && s.date > C.today && s.date <= weekOut);
  const missing = admin.students.filter(s => s.status === 'ns' || s.status === 'ip');
  const grade = c.match(/\d+/)[0];
  const ready = (window.capReadyToAssign?.() || []).filter(e => e.model.tests.some(t => String(t.grade) === grade && t.subject === form.subject));
  return {E, C, c, admin, form, st, live, ahead, missing, ready, grade, session: sessions.find(s => s.form === form.id)};
 }
 const asItem = s => ({id: s.id, title: s.title, classLabel: s.cls, subject: s.subject, type: 'Formative', start: s.start, end: s.end, date: DAY(s.date),
  learnerCount: s.learners, testCount: s.tests, itemCount: s.items, standard: s.standard, ...(s.href ? {href: s.href} : {})});
 function renderOvx(host) {
  const M = model(); if (!M) return;
  const {E, C, c, admin, form, st, live, ahead, missing, ready} = M;
  const pct = Math.round(100 * st.avg / form.max), peak = Math.max(1, ...st.dist);
  const ins = E.insights(admin).filter(i => i.kind === 'pattern').sort((a, b) => b.students.length - a.students.length)[0];
  const opt = ins ? form.qs[ins.qi].options[ins.oi].t : '';
  const res = (tab, extra = {}) => E.resultsHref(c, form.id, tab) + (Object.keys(extra).length ? '&' + new URLSearchParams(extra) : '');
  const mode = st.dist.indexOf(peak);
  const liveN = live ? (live.submitted || 0) : 0, liveOf = live ? live.learners : 0;
  const awaiting = Math.max(0, st.submitted - st.scored), notIn = Math.max(0, st.assigned - st.submitted);
  const followed = added().some(s => s.followUp === form.id);
  const up = svg(ICON.up), go = svg('<path d="m9 18 6-6-6-6"/>');
  const face = i => `<span class="avatar asf-face ovx-face"><img src="assets/avatars/learner-portraits-atlas.png" alt="" style="--portrait-column:${i};--portrait-row:${i % 2}"></span>`;
  const chip = (d, tone = '') => `<span class="icon-chip ovx-chip${tone ? ' ovx-chip-' + tone : ''}" aria-hidden="true">${svg(d)}</span>`;
  // 21 Dec (person, overview-results-card-v3): a small status dot is the only colour on a tile.
  const dot = tone => `<span class="ovx-dot ovx-dot-${tone}" aria-hidden="true"></span>`;
  const ring = (n, of, label) => `<span class="progress-ring ovx-ring" role="img" aria-label="${label || `${n} of ${of} learners submitted`}" style="--value:${of ? Math.round(100 * n / of) : 0}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle class="progress-ring-track" cx="20" cy="20" r="18" pathLength="100"/><circle class="progress-ring-indicator" cx="20" cy="20" r="18" pathLength="100"/></svg></span>`;
  const tile = (tone, attrs, label, value, line, side) => `<a class="card ovx-tile ovx-tone-${tone}" ${attrs}><span class="ovx-tile-copy"><span class="text-body-small font-semibold">${label}</span><strong class="text-heading font-semibold">${value}</strong><span class="ovx-meta text-body-small">${line}</span></span><span class="ovx-tile-side">${side}</span><span class="ovx-tile-go">${up}</span></a>`;
  const seg = (n, cls) => n ? `<div class="ovx-seg-part ${cls}" style="flex-grow:${n}"></div>` : '';
  const rd = ready[0];
  // Five equal points ranges for the class distribution (scored learners only).
  const step = Math.ceil((form.max + 1) / 5), bins = Array.from({length: 5}, (_, i) => { const lo = i * step, hi = Math.min(form.max, lo + step - 1); return {label: lo === hi ? String(lo) : `${lo}\u2013${hi}`, n: st.dist.slice(lo, hi + 1).reduce((x, y) => x + y, 0)}; }).filter(x => x.label);
  const binPeak = Math.max(1, ...bins.map(x => x.n)), top = bins.findIndex(x => x.n === binPeak);
  const pendQ = form.qs.map((_, qi) => qi).filter(qi => admin.students.some(x => x.resp?.[qi]?.state === 'pending')).map(qi => qi + 1);
  host.innerHTML = `
  <div class="ovx-tiles">
   ${tile('soft', `href="${esc(res('', {score: 1}))}"`, dot('warning') + 'To score', st.pending, `<span>${st.pending === 1 ? 'Response' : 'Responses'} waiting</span>`, `<span class="asf-faces ovx-faces" aria-hidden="true">${[0, 3].map(face).join('')}</span>${chip(ICON.score, 'warning')}`)}
   ${tile('soft', live ? `href="CAP-T09-ConfirmAssignment.dc.html?view=assigned&amp;calendarEvent=${esc(live.id)}" data-ovx-open="progress" aria-haspopup="dialog"` : 'href="CAP-T03-Assessments.dc.html"', 'In progress', live ? `${liveN} of ${liveOf}` : '0', `<span>${esc(live ? live.title : 'Nothing running now')}</span>`, live ? ring(liveN, liveOf) : '')}
   ${tile('soft', `href="${esc(res('', {status: 'missing'}))}" data-ovx-open="missing" aria-haspopup="dialog"`, (missing.length ? dot('destructive') : '') + 'Not submitted', missing.length, `<span>${followed ? 'New session assigned' : `${missing.length === 1 ? 'Learner' : 'Learners'} to follow up`}</span>`, chip(ICON.bell, missing.length ? 'destructive' : ''))}
   ${tile(rd ? 'dark ovx-deco' : 'soft', rd ? `href="CAP-T08-AudienceDelivery.dc.html" data-ovx-open="ready"` : 'href="CAP-T21-AssessmentLibrary.dc.html?view=mine"', (rd ? dot('success') : '') + 'Ready to assign', ready.length, rd ? `<span>Saved ${ready.length === 1 ? 'assessment' : 'assessments'}</span><span>${esc(rd.title)}</span>` : '<span>No saved assessments</span>', chip(ICON.cal))}
  </div>
  <div class="ovx-main">
   <article class="card ovx-latest">
    <div class="card-content ovx-latest-body">
     <header class="ovx-latest-head"><div class="ovx-band-copy"><p class="text-body-small text-muted-foreground">Latest results · ${fmt(form.iso, {month: 'short', day: 'numeric'})}</p><h2 class="text-heading font-semibold">${esc(form.title)}</h2>
       <p class="text-body-small text-muted-foreground">${esc(c)} · ${esc(form.subject)} · ${form.qs.length} ${form.qs.length === 1 ? 'item' : 'items'} · ${form.max} points</p></div>
      <a class="btn btn-secondary" href="${esc(res(''))}">Open results ${arrow}</a></header>
     <div class="ovx-latest-grid">
      <figure class="ovx-avg">
       <figcaption class="ovx-avg-copy"><span class="text-body-small text-muted-foreground">Class average</span><span class="ovx-avg-num"><strong class="text-heading font-semibold">${pct}%</strong> <span class="text-body-base text-muted-foreground">of points</span></span></figcaption>
       <div class="ovx-bins" role="img" aria-label="${esc(bins.map(x => `${x.n} learners earned ${x.label} points`).join(', '))}">${bins.map((x, i) => `<span class="ovx-bin${i === top ? ' is-top' : ''}"><span class="text-body-small font-semibold ovx-bin-n"${i === top ? '' : ' aria-hidden="true"'}>${i === top ? x.n : ''}</span><span class="chart-bar ovx-bin-bar" style="--h:${Math.max(6, Math.round(100 * x.n / binPeak))}"></span><span class="text-body-small text-muted-foreground">${x.label}</span></span>`).join('')}</div>
      </figure>
      <ul class="ovx-facts-list" role="list">
       <li><div class="ovx-fact-top"><span class="text-body-base font-semibold">Submitted</span><span class="text-body-base"><strong class="font-semibold">${st.submitted}</strong> <span class="text-muted-foreground">of ${st.assigned}</span></span></div>
        <div class="ovx-seg" role="img" aria-label="${st.scored} scored, ${awaiting} waiting for scoring, ${notIn} not submitted">${Array.from({length: st.assigned}, (_, i) => `<span class="ovx-seg-part ${i < st.scored ? 'is-scored' : i < st.submitted ? 'is-awaiting' : 'is-missing'}"></span>`).join('')}</div>
        <p class="text-body-small text-muted-foreground">${st.scored} scored · ${awaiting} waiting for scoring · ${notIn} not submitted</p></li>
       <li><div class="ovx-fact-top"><span class="text-body-base font-semibold ovx-fact-label">${st.pending ? dot('warning') : ''}${st.pending ? `${st.pending} ${st.pending === 1 ? 'response' : 'responses'} to score` : 'All responses scored'}</span>${awaiting ? `<span class="asf-faces ovx-faces" aria-hidden="true">${[0, 3].slice(0, Math.min(2, awaiting)).map(face).join('')}</span>` : ''}</div>
        <p class="text-body-small text-muted-foreground">${st.pending ? `Written ${st.pending === 1 ? 'answer' : 'answers'}${pendQ.length ? ` on ${pendQ.map(q => 'Q' + q).join(', ')}` : ''}. Scores update the average.` : 'Every submitted response has a score.'}</p></li>
       ${ins ? `<li><span class="text-body-base font-semibold">${ins.students.length} of ${st.scored} chose ${esc(opt)} on Q${ins.qi + 1}</span>
        <div class="ovx-fact-top"><p class="text-body-small text-muted-foreground">Worth a look before the next lesson.</p><a class="btn btn-link ovx-link" href="${esc(res('questions', {question: ins.qi, option: ins.oi}))}">Show me where ${arrow}</a></div></li>` : ''}
      </ul>
     </div>
    </div>
   </article>
   <article class="card ovx-next">
    <header class="ovx-band"><div class="ovx-band-copy"><p class="ovx-kicker text-body-small text-muted-foreground">Up next</p><h2 class="text-heading font-semibold">${ahead.length} scheduled</h2></div></header>
    <ul class="card-content ovx-days" role="list">${ahead.map((s, i) => `<li class="ovx-day"><a class="ovx-day-link" href="${esc(s.href || `CAP-T09-ConfirmAssignment.dc.html?view=assigned&calendarEvent=${s.id}`)}" data-ovx-session="${esc(s.id)}" aria-haspopup="dialog">
     <span class="ovx-date${i === 0 ? ' is-next' : ''}"><span class="text-body-small font-semibold">${fmt(s.date, {weekday: 'short'})}</span><strong class="text-heading font-semibold">${DAY(s.date).getDate()}</strong></span>
     <span class="ovx-day-copy"><span class="text-body-base font-semibold">${esc(s.title)}</span><span class="ovx-meta text-body-small text-muted-foreground"><span>${hm(s.start)}–${hm(s.end)}</span><span>${esc(s.cls)}</span></span></span>
     <span class="ovx-day-go">${go}</span></a></li>`).join('') || '<li class="text-body-small text-muted-foreground">Nothing scheduled in the next 7 days.</li>'}</ul>
   </article>
  </div>`;
 }
 // Not submitted: who has not handed in the latest assessment, and a new session for them. No reminder is offered:
 // the prototype cannot send notifications, so nothing pretends to.
 function missingDialog(trigger) {
  const M = model(); if (!M) return;
  const {E, C, c, admin, form, st, missing, session} = M;
  const closed = !session || session.date < C.today;
  const when = session ? `${fmt(session.date, {weekday: 'short', month: 'short', day: 'numeric'})}, ${hm(session.start)}–${hm(session.end)}` : form.date;
  const d = document.createElement('dialog');
  d.className = 'dialog ovx-dialog';
  d.setAttribute('aria-labelledby', 'ovx-missing-title');
  d.innerHTML = `<div class="dialog-header"><h2 class="dialog-title" id="ovx-missing-title">Not submitted</h2><button type="button" class="btn btn-ghost btn-icon dialog-close" aria-label="Close">${svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>')}</button>
    <p class="dialog-description">${esc(form.title)}, ${esc(c)}, ${esc(form.subject)}</p></div>
   <div class="dialog-body">
    <dl class="ovx-facts">
     <div><dt class="text-body-small text-muted-foreground">Session</dt><dd class="text-body-base font-semibold">${esc(when)}</dd></div>
     <div><dt class="text-body-small text-muted-foreground">Session status</dt><dd class="text-body-base font-semibold">${closed ? 'Closed' : 'Open'}</dd></div>
     <div><dt class="text-body-small text-muted-foreground">Not submitted</dt><dd class="text-body-base font-semibold">${missing.length} of ${st.assigned} learners</dd></div>
    </dl>
    <ul class="item-group" role="list">${missing.map(s => `<li class="item item-outline"><span class="item-media"><span class="avatar" aria-hidden="true">${esc(initials(s.name))}</span></span><span class="item-content"><span class="item-title">${esc(s.name)}</span></span><span class="item-actions"><span class="badge ${E.STATUS_BADGE[s.status]}">${esc(E.STATUS[s.status])}</span></span></li>`).join('')}</ul>
    <p class="text-body-small text-muted-foreground">${closed ? 'This session has closed.' : 'Reminders are not available yet.'} Assign a new session to give these learners another opportunity.</p>
   </div>
   <div class="dialog-footer"><button type="button" class="btn btn-ghost btn-lg" data-ovx-close>Close</button><button type="button" class="btn btn-lg" data-ovx-reassign>Assign new session</button></div>`;
  d.addEventListener('click', e => {
   if (e.target.closest('[data-ovx-close]')) d.close();
   if (!e.target.closest('[data-ovx-reassign]')) return;
   d.close();
   window.capOverviewAssign?.({trigger, title: 'Assign new session', stamp: 'missing:' + admin.id,
    form: {title: form.title, grade: M.grade, subject: form.subject}, roster: {cls: 'Not submitted, ' + c, learners: missing.map(s => s.name)},
    onDone: r => {
     const at = r.opens || '', mins = t => t ? +t.slice(11, 13) * 60 + +t.slice(14, 16) : 540;
     const s = {id: 'follow-up-' + Date.now(), followUp: form.id, date: at.slice(0, 10) || C.today, title: r.title, status: 'scheduled', start: mins(at), end: r.due && r.due.slice(0, 10) === at.slice(0, 10) ? mins(r.due) : mins(at) + 60,
      subject: form.subject, cls: c, tests: 1, items: form.qs.length, learners: missing.length, href: 'CAP-T03-Assessments.dc.html'};
     try { sessionStorage.setItem(ADDED, JSON.stringify([...added(), s])); } catch {}
     apply();
    }});
  });
  d.addEventListener('close', () => { d.remove(); if (!document.querySelector('dialog[open]')) trigger?.focus({preventScroll: true}); }, {once: true});
  document.body.append(d);
  d.showModal();
 }
 // In progress and Up next open the existing session details (overview-dashboard.js); Ready to assign opens Assign & Schedule.
 function onTile(e) {
  const a = e.target.closest('.ovx [data-ovx-open], .ovx [data-ovx-session]'); if (!a) return;
  const M = model(); if (!M) return;
  const kind = a.dataset.ovxOpen;
  if (kind === 'ready') {
   const rd = M.ready[0]; if (!rd || !window.capRestoreWork) return;
   e.preventDefault();
   window.capOverviewPresetRoster?.('ready:' + rd.id, {cls: M.c, learners: window.capOverviewRoster?.(M.c, M.st.assigned) || []}, rd.model.active);
   window.capRestoreWork(rd.id, null, 'CAP-T08-AudienceDelivery.dc.html?roster=1');
   return;
  }
  if (!window.capScheduledPreview && kind !== 'missing') return;
  e.preventDefault();
  if (kind === 'missing') return missingDialog(a);
  if (kind === 'progress') return window.capScheduledPreview({...asItem(M.live), progress: {submitted: M.live.submitted || 0}}, a);
  const s = M.ahead.find(x => x.id === a.dataset.ovxSession);
  if (s) window.capScheduledPreview(asItem(s), a);
 }
 function apply() {
  // 15 Dec: both states now share the Overview cards in CAP-T01 (designer reference); the inline script draws each state.
  // 17 Dec: the Existing user state shows the returning Overview (.ovx) after those cards; CSS hides them in that state.
  const flow = document.getElementById('first-assessment-flow'); if (!flow) return;
  flow.hidden = false; const host = document.getElementById('overview-returning'); if (host) host.hidden = true;
  window.capOverviewRefresh?.();
  let ovx = document.querySelector('.ovx');
  if (!ovx) { ovx = document.createElement('section'); ovx.className = 'ovx'; ovx.setAttribute('aria-label', 'Your classes this week'); flow.after(ovx); }
  renderOvx(ovx);
 }
 function init() {
  if (!document.querySelector('.results-user-switch')) {
   const sw = document.createElement('div');
   sw.className = 'tabs-list results-user-switch'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Prototype user state');
   sw.innerHTML = '<button type="button" class="tab" data-results-user="new">New user</button><button type="button" class="tab" data-results-user="existing">Existing user</button>';
   document.body.append(sw);
   const mark = () => sw.querySelectorAll('[data-results-user]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.resultsUser === state())));
   sw.addEventListener('click', e => { const b = e.target.closest('[data-results-user]'); if (!b) return; try { sessionStorage.setItem(KEY, b.dataset.resultsUser); } catch {} mark(); apply(); });
   mark();
  }
  document.addEventListener('click', onTile);
  document.addEventListener('click', e => { const b = e.target.closest('[data-returning-class]'); if (!b) return; cls = b.dataset.returningClass; try { sessionStorage.setItem(CLASS_KEY, cls); } catch {} render(document.getElementById('overview-returning')); });
  apply();
 }
 if (document.readyState === 'complete') init(); else window.addEventListener('load', init);
})();
