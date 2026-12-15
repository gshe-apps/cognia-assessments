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
 function apply() {
  const flow = document.getElementById('first-assessment-flow'); if (!flow || !window.capEvidence) return;
  let host = document.getElementById('overview-returning');
  if (!host) { host = document.createElement('section'); host.id = 'overview-returning'; host.className = 'first-overview-cards'; host.setAttribute('aria-label', 'Your overview'); flow.after(host); }
  const back = state() === 'existing';
  flow.hidden = back; host.hidden = !back;
  if (back) render(host);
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
  document.addEventListener('click', e => { const b = e.target.closest('[data-returning-class]'); if (!b) return; cls = b.dataset.returningClass; try { sessionStorage.setItem(CLASS_KEY, cls); } catch {} render(document.getElementById('overview-returning')); document.querySelector(`[data-returning-class="${cls}"]`)?.focus(); });
  apply();
 }
 if (document.readyState === 'complete') init(); else window.addEventListener('load', init);
})();
