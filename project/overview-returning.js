/* 14 Dec: Educator Overview for a returning teacher (Stephen Wright's Results and Reporting feedback).
   The same three cards as the first visit (Class focus, Assessments, Learning insights), filled from the shared
   Observed Results model (evidence-report.js, window.capEvidence), so every number matches Results.
   Each card answers "What should I do next, and why?". No class or learner is labelled by performance.
   The prototype switch at the bottom left (shared with Results) moves between New user and Existing user. */
(() => {
 const KEY = 'capResultsUserState', STAGE = 'capOverviewStageV1', CLASS_KEY = 'capOverviewReturningClass';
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
 function model(c = window.capClassSchedule?.cls, scoredOnly = false) {
  const E = window.capEvidence, C = window.capClassSchedule; if (!E || !C) return null;
  const done = scoredOnly && E.adminsFor(E.MY_SCHOOL, c).find(a => { const s = E.stats(a.students, a.form); return s.scored && !s.pending; });
  const admin = done || E.latestWithResults(c), form = admin.form, st = E.stats(admin.students, form);
  const sessions = [...C.sessions, ...added()].filter(s => s.cls === c).sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
  const live = sessions.find(s => s.date === C.today && s.status === 'scheduled');
  const weekOut = iso(new Date(DAY(C.today).getTime() + 7 * 864e5));
  const ahead = sessions.filter(s => s.status === 'scheduled' && s.date > C.today && s.date <= weekOut);
  const missing = admin.students.filter(s => s.status === 'ns' || s.status === 'ip');
  const grade = c.match(/\d+/)[0];
  const ready = (window.capReadyToAssign?.() || []).filter(e => e.model.tests.some(t => String(t.grade) === grade && t.subject === form.subject));
  return {E, C, c, admin, form, st, live, ahead, missing, ready, grade, session: sessions.find(s => s.form === form.id), followed: added().some(s => s.followUp === form.id && s.cls === c)};
 }
 const asItem = s => ({id: s.id, title: s.title, classLabel: s.cls, subject: s.subject, type: 'Formative', start: s.start, end: s.end, date: DAY(s.date),
  learnerCount: s.learners, testCount: s.tests, itemCount: s.items, standard: s.standard, ...(s.href ? {href: s.href} : {})});
 /* 21 Dec (person's returning-Overview mock-up): three equal act-now tiles (To score, Not submitted on navy, Live now),
    Latest results with the points distribution beside one observed response pattern on a number line, and Up next.
    Every number comes from the shared models (evidence-report.js, class-schedule.js); no learner is labelled by performance. */
 const ALL = 'All classes', FILTER = 'capOverviewClassFilterV1';
 const caught = () => { try { return sessionStorage.getItem(STAGE) === 'caught'; } catch { return false; } };
 const filter = () => { try { const v = sessionStorage.getItem(FILTER); return window.capEvidence?.MY_CLASSES.includes(v) ? v : ALL; } catch { return ALL; } };
 /* 22 Dec: everyday use keeps the three cards. To score, Not submitted and Live now are rows inside them, over every class
    or the class picked beside the heading. Blue marks the first thing to look at: live, then answers to score, then the next test. */
 function everydayCards() {
  const K = window.capOverviewCards, E = window.capEvidence, pick = filter(), all = pick === ALL, clear = caught(), home = all ? window.capClassSchedule.cls : pick;
  const models = (all ? E.MY_CLASSES : [pick]).map(c => model(c, clear));
  const live = clear ? null : models.find(m => m.live), lv = live?.live, score = clear ? [] : models.filter(m => m.st.pending), waiting = score.reduce((t, m) => t + m.st.pending, 0);
  const late = clear ? [] : models.filter(m => m.missing.length && !m.followed), out = late.reduce((t, m) => t + m.missing.length, 0);
  const ahead = models.flatMap(m => m.ahead).sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
  const when = s => `${fmt(s.date, {weekday: 'short'})} ${DAY(s.date).getDate()} ${fmt(s.date, {month: 'short'})}`;
  // Test: a test the class has not taken, or its session once it is planned.
  const f = nextForm(home), planned = added().find(s => s.form === f.id && s.cls === home), first = !lv && !waiting;
  const test = K.card({kind: 'test', tone: first && !planned ? 'blue' : 'tint', status: planned ? {ok: true, text: 'Assigned'} : {text: 'Up next'}, title: f.title,
   line: planned ? `${home} takes this on ${when(planned)}.` : first ? 'Nothing is waiting. Ready for the next test?' : `${home} has not taken this yet.`, body: K.testStats(f),
   action: {icon: 'eye', label: 'Preview test', attr: 'data-ovx-next aria-haspopup="dialog"'}});
  // Assignment: the live session and who didn't submit; the next sessions when nothing else is open.
  const list = [];
  if (lv) list.push({icon: 'pulse', title: `${lv.submitted || 0} of ${lv.learners} submitted`, line: `${lv.title}, ${lv.cls}`, attr: 'data-ovx-open="progress" aria-haspopup="dialog"'});
  if (out) list.push({lead: out, title: 'Not submitted', line: `${late[0].form.title}, ${late.length > 1 ? late.length + ' classes' : late[0].c}`, attr: `data-ovx-open="missing" data-ovx-class="${esc(late[0].c)}" aria-haspopup="dialog"`});
  ahead.slice(0, Math.max(0, 2 - list.length)).forEach(s => list.push({icon: 'cal', title: `${when(s)}, ${hm(s.start)}`, line: `${s.title}, ${s.cls}`, href: s.href || `CAP-T09-ConfirmAssignment.dc.html?view=assigned&calendarEvent=${s.id}`, attr: `data-ovx-session="${esc(s.id)}" aria-haspopup="dialog"`}));
  const assignment = K.card({kind: 'assignment', tone: lv ? 'blue' : 'tint', status: lv ? {dot: true, text: 'Live now'} : out ? {text: `${out} not submitted`} : ahead.length ? {ok: true, text: 'On track'} : null,
   body: list.length ? K.rows(list) : K.quiet('cal', 'No sessions this week', 'Assign a test to plan one.'),
   action: lv ? {icon: 'pulse', label: 'Watch live', attr: 'data-ovx-open="progress" aria-haspopup="dialog"'} : out && !all ? {icon: 'cal', label: 'Assign new session', attr: `data-ovr-reassign data-ovx-class="${esc(late[0].c)}" aria-haspopup="dialog"`} : {icon: 'cal', label: 'View in calendar', href: 'CAP-T03-Assessments.dc.html?' + new URLSearchParams({class: home, ...(ahead[0] ? {date: ahead[0].date} : {})})}});
  // Results: written answers to score first, then what is fully scored.
  const res = score.slice(0, 2).map(m => ({lead: m.st.pending, title: m.st.pending === 1 ? 'Written answer to score' : 'Written answers to score', line: `${m.form.title}, ${m.c}`, attr: `data-ovx-open="score" data-ovx-class="${esc(m.c)}" aria-haspopup="dialog"`}));
  const done = models.flatMap(m => E.adminsFor(E.MY_SCHOOL, m.c).map(a => ({a, c: m.c, s: E.stats(a.students, a.form)}))).filter(x => x.s.scored && !x.s.pending).sort((x, y) => y.a.form.iso.localeCompare(x.a.form.iso));
  done.slice(0, 2 - res.length).forEach(x => res.push({icon: 'check', title: `All ${x.s.submitted} submissions scored`, line: `${x.a.form.title}, ${x.c}`, href: E.resultsHref(x.c, x.a.form.id, '')}));
  const results = K.card({kind: 'results', tone: !lv && waiting ? 'blue' : 'tint', status: waiting ? {text: `${waiting} to score`} : {ok: true, text: 'All scored'}, body: K.rows(res),
   action: waiting ? {icon: 'score', label: score.length > 1 ? 'Start scoring' : `Score ${K.plural(waiting, 'answer')}`, attr: `data-ovx-open="score" data-ovx-class="${esc(score[0].c)}" aria-haspopup="dialog"`} : {icon: 'arrow', label: 'Open results', href: E.resultsHref(done[0].c, done[0].a.form.id, '')}});
  return `<div class="ov-start-head ovg-head"><h2 class="text-body-base font-semibold">Your classes</h2><span class="ovg-divider" aria-hidden="true"></span><label class="sr-only" for="ovr-class">Class</label><select class="select select-inline" id="ovr-class" data-ovr-class>${[ALL, ...E.MY_CLASSES].map(c => `<option${c === pick ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
   <ol class="ov-start-steps ovg-steps">${test}${assignment}${results}</ol>`;
 }
 const nextForm = c => window.capOverviewSuggested({grade: c.match(/\d+/)[0], subject: 'Mathematics'});
 function planNext(trigger) {
  const c = filter() === ALL ? window.capClassSchedule.cls : filter(), f = nextForm(c), n = window.capEvidence.latestWithResults(c).students.length, learners = window.capOverviewRoster?.(c, n) || [];
  window.capOverviewAssign?.({trigger, review: true, title: 'Assign to ' + c, stamp: 'overview-next:' + c, form: {title: f.title, grade: f.grade, subject: f.subject}, roster: {cls: c, learners}, onDone: r => addSession(r, {id: 'next-', form: f.id, cls: c, items: (f.questions || []).length, learners: n, standard: f.standard})});
 }
 function addSession(r, extra) {
  const at = r.opens || '', mins = t => t ? +t.slice(11, 13) * 60 + +t.slice(14, 16) : 540;
  const s = {subject: 'Mathematics', tests: 1, ...extra, id: extra.id + Date.now(), date: at.slice(0, 10) || window.capClassSchedule.today, title: r.title, status: 'scheduled', start: mins(at), end: r.due && r.due.slice(0, 10) === at.slice(0, 10) ? mins(r.due) : mins(at) + 60, href: 'CAP-T03-Assessments.dc.html'};
  try { sessionStorage.setItem(ADDED, JSON.stringify([...added(), s])); } catch {}
  apply();
 }
 function renderOvx(host) {
  const pick = filter(), clear = caught(), E0 = window.capEvidence; if (!E0 || !window.capOverviewCards) return;
  // With everything scored, All classes shows the latest fully scored test that has a pattern worth a look.
  const pattern = m => E0.insights(m.admin).some(i => i.kind === 'pattern');
  const M = pick !== ALL ? model(pick, clear) : clear ? (l => l.find(pattern) || l[0])(E0.MY_CLASSES.map(c => model(c, true)).sort((a, b) => b.form.iso.localeCompare(a.form.iso))) : model(); if (!M) return;
  const {E, c, admin, form, st, ahead} = M;
  const ins = E.insights(admin).filter(i => i.kind === 'pattern').sort((a, b) => b.students.length - a.students.length)[0];
  const res = (tab, extra = {}) => E.resultsHref(c, form.id, tab) + (Object.keys(extra).length ? '&' + new URLSearchParams(extra) : '');
  const meta = parts => `<span class="ovr-meta">${parts.filter(Boolean).map(p => `<span>${p}</span>`).join('')}</span>`;
  const go = label => `${label} ${arrow}`;
  const people = (names, n) => faces(names.slice(0, n)).join('');
  let look = '';
  if (ins) {
   const q = form.qs[ins.qi], scored = admin.students.filter(s => s.status === 'sc');
   const right = Number.isInteger(q.key) ? q.key : Number.isInteger(q.correct) ? q.correct : q.options.findIndex(o => !o.tag);
   const count = i => scored.filter(s => s.resp[ins.qi]?.opt === i).length;
   const answers = q.options.map((o,i)=>({i,t:esc(o.t),label:esc(o.short||o.t),n:count(i)})).sort((a,b)=>b.n-a.n);
   const chosen = answers.find(a=>a.i===ins.oi), most = chosen.n > (answers.find(a=>a!==chosen)?.n ?? 0);
   const who = ins.students.map(x => typeof x === 'string' ? x : x.name).filter(Boolean);
   look = `<section class="ovr-look">
     <div class="ovr-look-head"><span class="badge badge-warning">Worth a look</span><span class="text-body-small text-muted-foreground">${meta(['Q' + (ins.qi + 1), esc(q.prompt || q.name || '')])}</span></div>
     <div><p class="text-body-base font-semibold">${most?"Most learners picked":chosen.n+" learners picked"} ${chosen.t}${right>=0?", not the correct "+esc(q.options[right].t):""}</p>
     <p class="text-body-small text-muted-foreground">${chosen.n} of ${scored.length} chose ${chosen.t}.${chosen.t==="1/4" && q.options[right]?.t==="3/6" ? " They may be halving the fraction instead of finding an equal one." : ""}</p></div>
     <div class="ovr-answers">${answers.map(a=>`<div class="ovr-answer text-body-base font-semibold ${a.i===right?"is-right":a===chosen?"is-picked":""}"><span>${a.label}</span><div class="ovr-track"><span style="width:${100*a.n/Math.max(1,scored.length)}%">${a.n}</span></div><div>${a.i===right?'<span class="badge badge-success">Correct</span>':a===chosen&&most?'<span class="badge badge-warning">Most chosen</span>':""}</div></div>`).join("")}</div>
     <div class="ovr-foot"><span class="ovr-people text-body-small text-muted-foreground"><span class="asf-faces ovr-faces">${people(who, 4)}</span><span>${ins.students.length} learners chose ${chosen.t}</span></span>
      <a class="btn btn-ghost ovr-link" href="${esc(res('questions', {question: ins.qi, option: ins.oi}))}">${go('Show me where')}</a></div>
    </section>`;
  }
  const first3 = (pick === ALL ? E0.MY_CLASSES.flatMap(x => model(x).ahead).sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start) : ahead).slice(0, 3);
  const inDays = s => { const n = Math.round((DAY(s.date) - DAY(M.C.today)) / 864e5); return n <= 0 ? 'Today' : n === 1 ? 'Tomorrow' : `In ${n} days`; };
  host.innerHTML = `<div class="ovr">
  ${everydayCards()}
  <div class="ovr-main">
   <article class="card ovr-latest">
    <header class="ovr-band">
     <span class="icon-chip ovr-band-chip" aria-hidden="true">${svg(ICON.chart)}</span>
     <div class="ovr-band-copy"><p class="text-body-small text-muted-foreground">${`Latest results, ${esc(c)}, ${fmt(form.iso, {weekday: 'short'})} ${DAY(form.iso).getDate()} ${fmt(form.iso, {month: 'short'})}`}</p><h2 class="text-body-base font-semibold">${esc(form.title)}</h2></div>
     <span class="ovr-pill text-body-small"><strong class="font-semibold">${st.scored}</strong> of ${st.assigned} scored</span>
     <a class="btn" href="${esc(res(''))}">${go('Open results')}</a>
    </header>
    <div class="ovr-latest-body">${look || '<p class="text-body-small text-muted-foreground">No answer pattern stands out in this test.</p>'}</div>
   </article>
   <article class="card ovr-next">
    <header class="ovr-next-head"><h2 class="text-body-base font-semibold">Up next</h2><span class="text-body-small text-muted-foreground">This week</span></header>
    <ul class="ovr-days" role="list">${first3.map((s, i) => `<li><a class="ovr-day${i === 0 ? ' is-next' : ''}" href="${esc(s.href || `CAP-T09-ConfirmAssignment.dc.html?view=assigned&calendarEvent=${s.id}`)}" data-ovx-session="${esc(s.id)}" aria-haspopup="dialog">
      <span class="ovr-date"><span class="text-body-small font-semibold">${fmt(s.date, {weekday: 'short'}).toUpperCase()}</span><strong class="text-body-base font-semibold">${DAY(s.date).getDate()}</strong></span>
      <span class="ovr-day-copy"><span class="text-body-base font-semibold">${esc(s.title)}</span><span class="text-body-small text-muted-foreground">${meta([`${hm(s.start)}\u2013${hm(s.end)}`, s.followUp ? `${s.learners} learners` : esc(s.cls)])}</span></span>
      ${i === 0 ? `<span class="badge badge-outline ovr-when">${inDays(s)}</span>` : `<span class="ovr-day-go">${svg('<path d="m9 18 6-6-6-6"/>')}</span>`}</a></li>`).join('') || '<li class="text-body-small text-muted-foreground">Nothing scheduled in the next 7 days.</li>'}</ul>
    <a class="btn btn-outline" href="CAP-T03-Assessments.dc.html">Go to Assign &amp; Schedule</a>
   </article>
  </div></div>`;
 }
 /* 21 Dec (designer mock-ups, forma-redesign/overview-modals): the three Overview tile dialogs share one shell: a tinted
    hero band with faint rings (title, context line and a white summary card), a body and a quiet footer strip.
    Learner photos come from the shared portrait atlas, picked by first name so each face suits the name. */
 const GIRLS = /^(Maya|Mia|Tess|Ruby|Sophia|Isla|Hana|Ella|Lily|Amara|Ava|Zoe|Chloe|Emma|Grace|Harper|Jade|Nina|Priya|Sofia|Thandi|Tara|Lena|Lea|Sara)\b/;
 const ATLAS = {g: [1, 3, 5, 7, 8], b: [0, 2, 4, 6, 9]};
 function faces(names) {
  const used = {g: 0, b: 0};
  return names.map(n => { const k = GIRLS.test(n) ? 'g' : 'b', i = ATLAS[k][used[k]++ % 5]; return `<span class="avatar avatar-lg asf-face ovm-face" aria-hidden="true"><img src="assets/avatars/learner-portraits-atlas.png" alt="" style="--portrait-column:${i % 5};--portrait-row:${Math.floor(i / 5)}"></span>`; });
 }
 window.capOverviewFaces = faces;
 const CLOCK = '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>';
 const mdot = tone => `<span class="ovm-dot ovm-tone-${tone}" aria-hidden="true"></span>`;
 const legend = parts => `<ul class="ovm-legend text-body-small" role="list">${parts.filter(p => p[1]).map(([tone, n, label]) => `<li>${mdot(tone)}<strong class="font-semibold">${n}</strong> <span class="text-muted-foreground">${label}</span></li>`).join('')}</ul>`;
 const bar = parts => `<span class="ovm-bar" aria-hidden="true">${parts.filter(p => p[1]).map(([tone, n]) => `<span class="ovm-bar-part ovm-tone-${tone}" style="flex-grow:${n}"></span>`).join('')}</span>`;
 const mini = (pct, tone) => `<span class="ovm-mini" aria-hidden="true"><span class="ovm-mini-fill ovm-tone-${tone}" style="inline-size:${pct}%"></span></span>`;
 const person = (face, name, line, extra = '') => `<li class="ovm-person">${face}<span class="ovm-person-copy"><span class="text-body-small font-semibold">${esc(name)}</span><span class="text-body-small text-muted-foreground">${line}</span></span>${extra}</li>`;
 function shell({id, size, tone = '', icon, title, titleExtra = '', sub, card = '', top = '', body, foot}) {
  const d = document.createElement('dialog');
  d.className = `dialog ovm ovm-${size}`;
  d.setAttribute('aria-labelledby', id);
  d.innerHTML = `<header class="ovm-hero${tone ? ' ovm-hero-' + tone : ''}">
    ${top}<div class="ovm-titlerow">${icon ? `<span class="icon-chip ovm-chip" aria-hidden="true">${svg(icon)}</span>` : ''}<div class="ovm-titles"><div class="ovm-titleline"><h2 class="dialog-title" id="${id}">${title}</h2>${titleExtra}</div><p class="text-body-small ovm-sub">${sub}</p></div></div>
    ${card ? `<div class="ovm-card">${card}</div>` : ''}<button type="button" class="btn btn-ghost btn-icon dialog-close ovm-close" aria-label="Close">${svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>')}</button></header>
   <div class="ovm-body">${body}</div>
   <footer class="ovm-foot">${foot}</footer>`;
  d.addEventListener('click', e => { if (e.target.closest('[data-ovx-close]')) d.close(); });
  return d;
 }
 function show(d, trigger) {
  d.addEventListener('close', () => { d.remove(); if (!document.querySelector('dialog[open]')) trigger?.focus({preventScroll: true}); }, {once: true});
  (trigger?.closest('.theme-assessments') || document.querySelector('.theme-assessments') || document.body).append(d);
  d.showModal();
 }
 // Not submitted: who has not handed in the latest assessment, and a new session for them. No reminder is offered:
 // the prototype cannot send notifications, so nothing pretends to. How far each started learner got is sample data.
 function missingDialog(trigger, cls, choose = false) {
  const M = model(cls); if (!M) return;
  const {E, C, c, form, st, missing, session} = M;
  const closed = !session || session.date < C.today;
  const started = missing.filter(s => s.status === 'ip'), none = missing.filter(s => s.status === 'ns');
  const n = form.qs.length, got = s => Math.max(1, Math.min(n - 1, Math.round(n * (0.25 + ((s.idx * 7) % 9) / 20))));
  const seen = s => hm((session?.start ?? 600) + 20 + (s.idx * 13) % 40);
  const pics = faces(missing.map(s => s.name)), pic = s => pics[missing.indexOf(s)];
  const group = (label, list, fn) => list.length ? `<section class="ovm-group" aria-label="${label}"><h3 class="ovm-group-title text-body-small font-semibold">${label} <span class="ovm-count">${list.length}</span></h3><ul class="ovm-people" role="list">${list.map(fn).join('')}</ul></section>` : '';
  const parts = [['accent', st.submitted, 'submitted'], ['warn', started.length, 'started, not submitted'], ['grey', none.length, 'not started']];
  const who = missing.length === 1 ? 'learner' : 'learners';
  const d = shell({id: 'ovx-missing-title', size: 'md', icon: ICON.bell,
   title: `${missing.length} ${who} didn't submit`, sub: `${esc(form.title)} · ${esc(c)} · ${esc(form.subject)}`,
   card: `<div class="ovm-card-row"><span class="ovm-when">${svg(ICON.cal)}<strong class="text-body-small font-semibold">${session ? fmt(session.date, {weekday: 'short', month: 'short', day: 'numeric'}) : esc(form.date)}</strong>${session ? `<span class="text-body-small text-muted-foreground">${hm(session.start)} – ${hm(session.end)}</span>` : ''}</span><span class="badge badge-secondary ovm-badge">${mdot('grey-dark')}${closed ? 'Session closed' : 'Session open'}</span></div>${bar(parts)}${legend(parts)}`,
   body: (choose ? `<div class="tabs-list tabs-list-segmented" role="group" aria-label="Class">${E.MY_CLASSES.map(x => model(x)).filter(m => m.missing.length && !m.followed).map(m => `<button type="button" class="tab" data-ovm-class="${esc(m.c)}" aria-pressed="${m.c === c}">${esc(m.c)} <span class="ovm-count">${m.missing.length}</span></button>`).join('')}</div>` : '')
    + group('Started, not submitted', started, s => person(pic(s), s.name, `Answered ${got(s)} of ${n} · last active ${seen(s)}`, mini(Math.round(100 * got(s) / n), 'warn')))
    + group('Not started', none, s => person(pic(s), s.name, "Didn't open the test"))
    + `<p class="ovm-note text-body-small">${svg('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>')}<span class="text-muted-foreground">Missing work isn't scored as zero. ${closed ? 'This session has closed. ' : ''}A new session gives ${missing.length === 1 ? 'this learner' : `these ${missing.length} learners`} another opportunity.</span></p>`,
   foot: `<button type="button" class="btn btn-ghost btn-lg" data-ovx-close>Close</button><button type="button" class="btn btn-lg" data-ovx-reassign>Assign new session to ${missing.length} ${who}</button>`});
  d.addEventListener('click', e => {
   const other = e.target.closest('[data-ovm-class]');
   if (other) { d.close(); missingDialog(trigger, other.dataset.ovmClass, true); document.querySelector(`[data-ovm-class="${other.dataset.ovmClass}"]`)?.focus(); return; }
   if (!e.target.closest('[data-ovx-reassign]')) return;
   d.close();
   reassign(trigger, c);
  });
  show(d, trigger);
 }
 // A new session for the learners who didn't submit (from the Not submitted tile or its dialog).
 function reassign(trigger, cls) {
  const M = model(cls); if (!M) return;
  const {c, admin, form, missing} = M;
   window.capOverviewAssign?.({trigger, title: 'Assign new session', stamp: 'missing:' + admin.id,
    form: {title: form.title, grade: M.grade, subject: form.subject}, roster: {cls: 'Not submitted, ' + c, learners: missing.map(s => s.name)},
    onDone: r => addSession(r, {id: 'follow-up-', followUp: form.id, subject: form.subject, cls: c, items: form.qs.length, learners: missing.length})});
 }
 // In progress: the session running today. Submitted so far comes from the class schedule; who is working now,
 // which question they are on and who has not started are sample data (the prototype has no live feed).
 function progressDialog(trigger, session) {
  const live = session || model()?.live; if (!live) return;
  const c = live.cls, total = live.learners, sub = live.submitted || 0, left = total - sub, work = Math.ceil(left * 0.6), idle = left - work;
  const names = window.capOverviewRoster?.(c, total) || [];
  const people = Array.from({length: total}, (_, i) => ({name: names[i] || 'Learner ' + (i + 1), i, st: i < sub ? 'done' : i < sub + work ? 'work' : 'ns'}));
  const n = live.items || 6, closesIn = session ? live.left : live.end - live.start - 18, last = sub + work - 1;
  const on = p => Math.max(1, n - 1 - ((p.i - sub) % (n - 1)));
  const lists = {all: people, work: people.filter(p => p.st === 'work'), ns: people.filter(p => p.st === 'ns'), done: people.filter(p => p.st === 'done')};
  const line = p => p.st === 'done' ? 'Submitted' : p.st === 'ns' ? 'Not started' : `Question ${on(p)} of ${n}${p.i === last ? ' · idle 6 min' : ''}`;
  const meter = p => p.st === 'work' ? mini(Math.round(100 * on(p) / n), p.i === last ? 'warn' : 'soft') : p.st === 'done' ? `<span class="ovm-tick" aria-hidden="true">${svg('<path d="M20 6 9 17l-5-5"/>')}</span>` : '';
  const grid = k => { const pics = faces(lists[k].map(p => p.name)); return lists[k].map((p, j) => person(pics[j], p.name, line(p), meter(p))).join(''); };
  const tabs = [['all', 'All'], ['work', 'Working now'], ['ns', 'Not started'], ['done', 'Submitted']];
  const pct = v => Math.round(100 * v / total);
  const d = shell({id: 'ovx-progress-title', size: 'lg', icon: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
   title: esc(live.title), titleExtra: `<span class="badge badge-success ovm-badge">${mdot('live')}Live now</span>`,
   sub: `${esc(c)} · ${esc(live.subject)} · Formative · ${live.tests} ${live.tests === 1 ? 'test' : 'tests'}, ${n} items${live.standard ? ' · ' + esc(live.standard) : ''}`,
   card: `<div class="ovm-live-card"><span class="ovm-ring" role="img" aria-label="${sub} of ${total} submitted, ${work} working now" style="--a:${pct(sub)};--b:${pct(sub + work)}"><span class="ovm-ring-copy"><strong class="text-body-base font-semibold">${sub}</strong><span class="text-body-small text-muted-foreground">of ${total}</span></span></span>
     <div class="ovm-live-copy"><div class="ovm-card-row"><strong class="text-body-base font-semibold">${sub} of ${total} submitted</strong><span class="ovm-when text-body-small text-muted-foreground">${svg(CLOCK)}<span>${fmt(live.date, {weekday: 'short', month: 'short', day: 'numeric'})} · ${live.end ? `${hm(live.start)} – ${hm(live.end)}` : `opened ${hm(live.start)}`}${closesIn ? ` · <strong class="font-semibold ovm-fg">closes in ${closesIn} min</strong>` : ''}</span></span></div>
     ${legend([['accent', sub, 'submitted'], ['soft', work, 'working now'], ['grey', idle, 'not started']])}</div></div>`,
   body: `<div class="ovm-listhead"><h3 class="text-body-base font-semibold">Learners</h3><div class="tabs-list tabs-list-segmented ovm-tabs" role="group" aria-label="Show learners">${tabs.map(([k, l]) => `<button type="button" class="tab" data-ovm-tab="${k}" aria-pressed="${k === 'work'}">${l} <span class="ovm-count">${lists[k].length}</span></button>`).join('')}</div></div>
    <ul class="ovm-people ovm-people-2" role="list" data-ovm-list>${grid('work')}</ul>`,
   foot: `<span class="text-body-small text-muted-foreground ovm-foot-note">Updates live · submitted work goes to Results</span><button type="button" class="btn btn-ghost btn-lg" data-ovx-close>Close</button><a class="btn btn-lg" href="${esc(window.capOverviewBooklet?.(asItem(live)) || 'CAP-T21-AssessmentLibrary.dc.html')}">Review test</a>`});
  d.addEventListener('click', e => {
   const t = e.target.closest('[data-ovm-tab]'); if (!t) return;
   d.querySelectorAll('[data-ovm-tab]').forEach(b => b.setAttribute('aria-pressed', String(b === t)));
   d.querySelector('[data-ovm-list]').innerHTML = grid(t.dataset.ovmTab);
  });
  show(d, trigger);
 }
 // To score: what is waiting, how scoring works and what it changes, before opening Score responses.
 function scoreDialog(trigger, pick = {}) {
  const M = model(pick.form ? undefined : pick.cls); if (!M) return;
  let {E, c, admin, form, st} = M;
  // 22 Dec: Assign & Schedule's Needs scoring card opens this same dialog for its own session (same evidence model).
  if (pick.form && pick.form !== form.id) {
   const a = E.adminsFor(E.MY_SCHOOL, pick.cls || c).find(x => x.form.id === pick.form);
   if (a) { admin = a; form = a.form; st = E.stats(a.students, a.form); c = pick.cls || c; }
  }
  const pend = admin.students.filter(s => s.resp?.some(r => r.state === 'pending'));
  const qi = form.qs.findIndex((_, i) => pend.some(s => s.resp[i]?.state === 'pending')), q = form.qs[qi];
  if (!q) return;
  const levels = [...Array(q.pts + 1).keys()].reverse().join(', ').replace(/, (\d+)$/, ' or $1');
  const steps = [['Read the response', 'Names are hidden so scoring stays fair'], ['Pick the matching guide level', `${levels} points, with a suggestion to check`], ['Save and go to the next one', 'Add optional feedback for the learner']];
  const d = shell({id: 'ovx-score-title', size: 'sm', tone: 'dark', top: `<span class="asf-faces ovm-top-faces" aria-hidden="true">${faces(pend.map(s => s.name)).slice(0, 3).join('')}</span>`,
   title: `${st.pending} written ${st.pending === 1 ? 'response' : 'responses'} to score`, sub: `${esc(form.title)} · ${esc(c)} · ${fmt(form.iso, {month: 'short', day: 'numeric'})}`,
   body: `<div class="ovm-q"><ul class="ovm-pills" role="list"><li class="badge ovm-pill ovm-pill-tint">Q${qi + 1} · Written</li><li class="badge ovm-pill">${q.pts} ${q.pts === 1 ? 'point' : 'points'}</li><li class="badge ovm-pill">${esc(q.std)}</li></ul><p class="text-body-base font-semibold">${esc(q.prompt)}</p></div>
    <div class="ovm-howto"><p class="text-body-small text-muted-foreground">How it works</p>
    <ol class="ovm-steps" role="list">${steps.map(([t, l], i) => `<li><span class="ovm-step text-body-small font-semibold" aria-hidden="true">${i + 1}</span><span class="ovm-person-copy"><span class="text-body-small font-semibold">${t}</span><span class="text-body-small text-muted-foreground">${l}</span></span></li>`).join('')}</ol></div>
    <p class="ovm-note ovm-note-tint text-body-small">${svg(ICON.chart)}<span>When ${st.pending === 1 ? 'it is' : st.pending === 2 ? 'both are' : 'all are'} scored, class results include <strong class="font-semibold">${st.scored + pend.length} learners</strong> instead of ${st.scored}.</span></p>`,
   foot: `<span class="ovm-when text-body-small text-muted-foreground ovm-foot-note">${svg(CLOCK)}About ${st.pending} min</span><button type="button" class="btn btn-ghost btn-lg" data-ovx-close>Later</button><a class="btn btn-lg" href="${esc(E.resultsHref(c, form.id, '') + '&score=1')}">Start scoring ${arrow}</a>`});
  show(d, trigger);
 }
 // In progress and Up next open the existing session details (overview-dashboard.js); Ready to assign opens Assign & Schedule.
 function onTile(e) {
  const a = e.target.closest('.ovx [data-ovx-open], .ovx [data-ovx-session], .ovx [data-ovr-reassign], .ovx [data-ovx-next]'); if (!a) return;
  const M = model(); if (!M) return;
  const kind = a.dataset.ovxOpen;
  if (kind === 'ready') {
   const rd = M.ready[0]; if (!rd || !window.capRestoreWork) return;
   e.preventDefault();
   window.capOverviewPresetRoster?.('ready:' + rd.id, {cls: M.c, learners: window.capOverviewRoster?.(M.c, M.st.assigned) || []}, rd.model.active);
   window.capRestoreWork(rd.id, null, 'CAP-T08-AudienceDelivery.dc.html?roster=1');
   return;
  }
  if (a.matches('[data-ovr-reassign]')) { e.preventDefault(); return reassign(a, a.dataset.ovxClass); }
  if (a.matches('[data-ovx-next]')) { e.preventDefault(); return planNext(a); }
  if (kind === 'missing' || kind === 'score' || kind === 'progress') { e.preventDefault(); return kind === 'missing' ? missingDialog(a, a.dataset.ovxClass, filter() === ALL) : kind === 'score' ? scoreDialog(a, {cls: a.dataset.ovxClass}) : progressDialog(a); }
  if (!window.capScheduledPreview) return;
  e.preventDefault();
  const s = [...M.C.sessions, ...added()].find(x => x.id === a.dataset.ovxSession);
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
 window.capScoreDialog = scoreDialog;
 window.capProgressDialog = progressDialog;
 function init() {
  if (!document.getElementById('first-assessment-flow')) return;
  if (!document.querySelector('.results-user-switch')) {
   const sw = document.createElement('div'), K = window.capOverviewCards.STAGES;
   sw.className = 'tabs-list results-user-switch ovg-stages'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Prototype user state');
   const chev = d => svg(d === 1 ? '<path d="m9 18 6-6-6-6"/>' : '<path d="m15 18-6-6 6-6"/>');
   sw.innerHTML = `<button type="button" class="tab" data-results-user="new">New user</button><button type="button" class="tab" data-results-user="existing">Existing user</button><span class="ovg-stage"><button type="button" class="btn btn-ghost btn-icon" data-ov-stage-step="-1" aria-label="Previous stage">${chev(-1)}</button><span class="text-body-small" aria-live="polite" data-ov-stage-name></span><button type="button" class="btn btn-ghost btn-icon" data-ov-stage-step="1" aria-label="Next stage">${chev(1)}</button></span>`;
   document.body.append(sw);
   // 22 Dec: the arrows walk the cards through their six stages, so each one can be shown without waiting for a session.
   const at = () => K.findIndex(([k]) => k === (state() === 'existing' ? caught() ? 'caught' : 'everyday' : window.capOverviewStage?.get() || 'first'));
   const set = (sel, k, v) => { const x = sw.querySelector(sel); if (k === 'text') { if (x.textContent !== v) x.textContent = v; } else if (x[k] !== v) x[k] = v; };
   const mark = () => {
    sw.querySelectorAll('[data-results-user]').forEach(b => { const on = String(b.dataset.resultsUser === state()); if (b.getAttribute('aria-pressed') !== on) b.setAttribute('aria-pressed', on); });
    const i = at(); set('[data-ov-stage-name]', 'text', `${i + 1} of ${K.length}: ${K[i][1]}`); set('[data-ov-stage-step="-1"]', 'disabled', i === 0); set('[data-ov-stage-step="1"]', 'disabled', i === K.length - 1);
   };
   const go = (user, stage) => { try { sessionStorage.setItem(KEY, user); } catch {} window.capOverviewStage?.set(stage); mark(); apply(); };
   sw.addEventListener('click', e => {
    const b = e.target.closest('[data-results-user]'), step = e.target.closest('[data-ov-stage-step]');
    if (b) return go(b.dataset.resultsUser, '');
    if (step) { const i = at() + Number(step.dataset.ovStageStep); if (K[i]) go(i > 3 ? 'existing' : 'new', i === 4 ? '' : K[i][0]); }
   });
   window.addEventListener('capoverviewstage', mark);
   mark();
  }
  document.addEventListener('change', e => { if (!e.target.matches('[data-ovr-class]')) return; try { sessionStorage.setItem(FILTER, e.target.value); } catch {} apply(); document.querySelector('[data-ovr-class]')?.focus(); });
  document.addEventListener('click', onTile);
  document.addEventListener('click', e => { const b = e.target.closest('[data-returning-class]'); if (!b) return; cls = b.dataset.returningClass; try { sessionStorage.setItem(CLASS_KEY, cls); } catch {} render(document.getElementById('overview-returning')); });
  apply();
 }
 if (document.readyState === 'complete') init(); else window.addEventListener('load', init);
})();
