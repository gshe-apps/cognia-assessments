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
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/>'
 };
 const DAY = d => new Date(d + 'T12:00:00');
 const fmt = (d, o) => DAY(d).toLocaleDateString('en-US', o);
 const iso = d => d.toISOString().slice(0, 10);
 const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
 function renderOvx(host) {
  const E = window.capEvidence, C = window.capClassSchedule; if (!E || !C) return;
  const c = C.cls, admin = E.latestWithResults(c), form = admin.form, st = E.stats(admin.students, form);
  const pendQ = form.qs.findIndex(q => q.kind === 'written');
  const today = DAY(C.today), wd = (today.getDay() + 6) % 7;
  const weekEnd = iso(new Date(today.getTime() + (6 - wd) * 864e5)), weekStart = iso(new Date(today.getTime() - wd * 864e5));
  const week = C.sessions.filter(s => s.status === 'scheduled' && s.date >= weekStart && s.date <= weekEnd && s.date >= C.today);
  const next = week[0];
  const pct = Math.round(100 * st.avg / form.max), peak = Math.max(1, ...st.dist);
  const ins = E.insights(admin).filter(i => i.kind === 'pattern').sort((a, b) => b.students.length - a.students.length)[0];
  const opt = ins ? form.qs[ins.qi].options[ins.oi].t : '';
  const res = (tab, extra = {}) => E.resultsHref(c, form.id, tab) + (Object.keys(extra).length ? '&' + new URLSearchParams(extra) : '');
  const days = [0, 1, 2].map(n => iso(new Date(today.getTime() + n * 864e5)));
  const rows = days.flatMap(d => { const list = C.sessions.filter(s => s.date === d); return list.length ? list.map(s => ({d, s})) : [{d}]; });
  const mode = st.dist.indexOf(peak), days5 = Array.from({length: 5}, (_, i) => iso(new Date(today.getTime() + (i - wd) * 864e5)));
  const upcoming = C.sessions.filter(s => s.status === 'scheduled' && s.date >= C.today).slice(0, 3);
  const nextLabel = next ? (next.date === C.today ? 'today' : fmt(next.date, {weekday: 'short', month: 'short', day: 'numeric'})) : '';
  const live = C.sessions.find(s => s.date === C.today && s.status === 'scheduled'), liveN = live ? (live.submitted || 0) : 0, liveOf = live ? live.learners : 0;
  const ahead = C.sessions.filter(s => s.status === 'scheduled' && s.date > C.today && s.date <= iso(new Date(today.getTime() + 7 * 864e5))).slice(0, 3);
  const missing = Math.max(0, st.assigned - st.submitted), awaiting = Math.max(0, st.submitted - st.scored);
  const up = svg(ICON.up), bell = svg('<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>');
  const face = i => `<span class="avatar asf-face ovx-face"><img src="assets/avatars/learner-portraits-atlas.png" alt="" style="--portrait-column:${i};--portrait-row:${i % 2}"></span>`;
  const ring = p => `<svg class="ovx-ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" pathLength="100" class="ovx-ring-track"/><circle cx="24" cy="24" r="19" pathLength="100" class="ovx-ring-fill" style="stroke-dasharray:${p} 100"/></svg>`;
  const tile = (tone, href, label, value, line, side) => `<a class="card ovx-tile ovx-tone-${tone}" href="${esc(href)}"><span class="ovx-tile-copy"><span class="text-body-small font-semibold">${label}</span><strong class="text-heading font-semibold">${value}</strong><span class="ovx-meta text-body-small">${line}</span></span><span class="ovx-tile-side">${side}</span><span class="ovx-tile-go">${up}</span></a>`;
  const seg = (n, cls) => n ? `<div class="ovx-seg-part ${cls}" style="flex-grow:${n}"></div>` : '';
  host.innerHTML = `
  <div class="ovx-tiles">
   ${tile(4, res('', {score: 1}), 'To score', st.pending, '<span>responses waiting</span>', `<span class="asf-faces ovx-faces" aria-hidden="true">${[0, 3].map(face).join('')}</span>`)}
   ${tile(3, 'CAP-T03-Assessments.dc.html', 'In progress', live ? `${liveN} of ${liveOf}` : '0', `<span>${esc(live ? live.title : 'Nothing running now')}</span>`, live ? ring(Math.round(100 * liveN / liveOf)) : '')}
   ${tile(2, res('', {status: 'missing'}), 'Not submitted', missing, `<span>${missing === 1 ? 'learner' : 'learners'} to follow up</span>`, `<span class="icon-chip ovx-chip" aria-hidden="true">${bell}</span>`)}
   ${tile(1, 'CAP-T21-AssessmentLibrary.dc.html?view=mine', 'Ready to assign', 1, '<span>saved test</span><span>Fractions check</span>', `<span class="icon-chip ovx-chip" aria-hidden="true">${svg(ICON.cal)}</span>`)}
  </div>
  <div class="ovx-main">
   <article class="card ovx-latest">
    <header class="ovx-band ovx-tone-4"><div class="ovx-band-copy"><p class="ovx-meta ovx-kicker text-body-small"><span>Latest results</span><span>${fmt(form.iso, {month: 'short', day: 'numeric'})}</span></p>
      <h2 class="text-heading font-semibold">${esc(form.title)}</h2><p class="ovx-meta text-body-small"><span>${esc(c)}</span><span>${esc(form.subject)}</span><span>${esc(admin.version || 'Version A')}</span></p></div>
     <a class="btn btn-inverse" href="${esc(res(''))}">Open results ${arrow}</a></header>
    <div class="card-content ovx-latest-body">
     <div class="ovx-latest-copy">
      <dl class="ovx-stats">
       <div><dd><strong class="text-heading font-semibold">${pct}%</strong></dd><dt class="text-body-small text-muted-foreground">of points earned</dt></div>
       <div><dd><strong class="text-heading font-semibold">${(st.avg).toFixed(1)}</strong> <span class="text-body-small text-muted-foreground">of ${form.max}</span></dd><dt class="text-body-small text-muted-foreground">average score</dt></div>
       <div><dd><strong class="text-heading font-semibold">${st.scored}</strong> <span class="text-body-small text-muted-foreground">of ${st.assigned}</span></dd><dt class="text-body-small text-muted-foreground">fully scored</dt></div>
      </dl>
      <div class="ovx-completion"><div class="ovx-guide-row text-body-small"><span class="font-semibold">Completion</span><span class="text-muted-foreground">${st.assigned} assigned</span></div>
       <div class="ovx-seg" role="img" aria-label="${st.scored} fully scored, ${awaiting} awaiting scoring, ${missing} not submitted">${seg(st.scored, 'is-scored')}${seg(awaiting, 'is-awaiting')}${seg(missing, 'is-missing')}</div>
       <ul class="ovx-legend text-body-small text-muted-foreground" role="list"><li><span class="chart-swatch" style="--swatch: var(--accent-300)" aria-hidden="true"></span><strong class="font-semibold">${st.scored}</strong> fully scored</li><li><span class="chart-swatch" style="--swatch: var(--accent-200)" aria-hidden="true"></span><strong class="font-semibold">${awaiting}</strong> awaiting scoring</li><li><span class="chart-swatch" style="--swatch: var(--secondary)" aria-hidden="true"></span><strong class="font-semibold">${missing}</strong> not submitted</li></ul></div>
     </div>
     <figure class="ovx-dist"><figcaption class="text-body-small text-muted-foreground">Learners by points earned (scored only)</figcaption>
      <div class="ovx-bars" role="img" aria-label="${esc(st.dist.map((n, v) => `${n} learners earned ${v} points`).join(', '))}">${st.dist.map((n, v) => `<span class="ovx-bar-col">${v === mode ? `<span class="ovx-bar-n text-body-small font-semibold" aria-hidden="true">${n}</span>` : ''}<span class="chart-bar ${v === mode ? 'chart-bar-current' : 'chart-bar-soft'} ovx-bar" style="--h:${Math.max(3, Math.round(100 * n / peak))}"></span></span>`).join('')}</div>
      <div class="ovx-axis text-body-small text-muted-foreground" aria-hidden="true">${st.dist.map((_, v) => `<span>${v}</span>`).join('')}</div></figure>
    </div>
    ${ins ? `<div class="ovx-insight"><span class="icon-chip ovx-chip" aria-hidden="true">${svg(ICON.bulb)}</span><p class="text-body-small"><strong class="font-semibold">${ins.students.length} of ${st.scored} learners selected ${esc(opt)} on Q${ins.qi + 1}.</strong> <span class="text-muted-foreground">Consider reviewing their responses.</span></p>
     <a class="btn btn-link ovx-link" href="${esc(res('questions', {question: ins.qi, option: ins.oi}))}">Show me where ${arrow}</a></div>` : ''}
   </article>
   <article class="card ovx-next">
    <header class="ovx-band ovx-tone-1"><div class="ovx-band-copy"><p class="ovx-kicker text-body-small">Up next</p><h2 class="text-heading font-semibold">${ahead.length} scheduled</h2><p class="text-body-small text-muted-foreground">Next 7 days</p></div></header>
    <ul class="card-content ovx-days">${ahead.map((s, i) => `<li class="ovx-day">
     <span class="ovx-date${i === 0 ? ' is-next' : ''}"><span class="text-body-small font-semibold">${fmt(s.date, {weekday: 'short'})}</span><strong class="text-heading font-semibold">${DAY(s.date).getDate()}</strong></span>
     <span class="ovx-day-copy"><span class="text-body-base font-semibold">${esc(s.title)}</span><span class="ovx-meta text-body-small text-muted-foreground"><span>${hm(s.start)} – ${hm(s.end)}</span><span>${esc(s.cls)}</span></span></span>
     <a class="btn btn-outline btn-icon btn-sm btn-pill" href="CAP-T09-ConfirmAssignment.dc.html?view=assigned&amp;calendarEvent=${esc(s.id)}" aria-label="Open ${esc(s.title)}">${up}</a></li>`).join('')}</ul>
    <div class="card-content ovx-next-foot"><a class="btn btn-link ovx-link" href="CAP-T03-Assessments.dc.html">View in Assign &amp; Schedule ${arrow}</a></div>
   </article>
  </div>`;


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
  document.addEventListener('click', e => { const b = e.target.closest('[data-returning-class]'); if (!b) return; cls = b.dataset.returningClass; try { sessionStorage.setItem(CLASS_KEY, cls); } catch {} render(document.getElementById('overview-returning')); });
  apply();
 }
 if (document.readyState === 'complete') init(); else window.addEventListener('load', init);
})();
