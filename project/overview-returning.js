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
 const initials = n => n.split(' ').map(p => p[0]).join('').slice(0, 2);
 // The latest results for a class, for the scoring dialog (also opened from Assign & Schedule).
 function model(c = window.capClassSchedule?.cls || 'Grade 6A') {
  const E = window.capEvidence; if (!E) return null;
  const admin = E.latestWithResults(c), form = admin.form, st = E.stats(admin.students, form);
  return {E, c, admin, form, st};
 }
 const asItem = s => ({id: s.id, title: s.title, classLabel: s.cls, subject: s.subject, type: 'Formative', start: s.start, end: s.end, date: DAY(s.date),
  learnerCount: s.learners, testCount: s.tests, itemCount: s.items, standard: s.standard, ...(s.href ? {href: s.href} : {})});
 /* 22 Dec (agreed with Werner): the three cards show one test, the one to look at now, and every assigned test sits
    underneath as a list or a calendar (overview-tests.js). Tests come from class-schedule.js; a finished test's result
    comes from the Observed Results model, at class level only: scoring and answers live on Results. */
 const ALL = 'All classes', FILTER = 'capOverviewClassFilterV1';
 const groups = () => window.capClassSchedule.groups, nameOf = g => `${g.cls} ${g.subject}`;
 const caught = () => { try { return sessionStorage.getItem(STAGE) === 'caught'; } catch { return false; } };
 const filter = () => { try { const v = sessionStorage.getItem(FILTER); return groups().some(g => nameOf(g) === v) ? v : ALL; } catch { return ALL; } };
 const clock = () => { const C = window.capClassSchedule; return {today: C.today, now: caught() ? 17 * 60 : C.now}; };
 const TOPIC = {'4.NF.A.1': 'equivalent fractions', '5.NF.A.1': 'placing fractions', '5.NF.A.2': 'comparing fractions', '5.NF.B.3': 'fractions as division', '6.RP.A.1': 'ratio language', '6.NS.C.7a': 'ordering numbers'};
 const SHORT = {'4.NF.A.1': 'Equivalent', '5.NF.A.1': 'Number line', '5.NF.A.2': 'Comparing', '5.NF.B.3': 'Division', '6.RP.A.1': 'Ratios', '6.NS.C.7a': 'Ordering'};
 /* Who submitted in each session, and what the class result says, for a test the Results model knows. */
 function scoredTest(t) {
  const E = window.capEvidence, list = E.adminsFor(E.MY_SCHOOL, t.cls);
  let a = list.find(x => x.form.id === t.form), st = E.stats(a.students, a.form), sessions = t.sessions, title = t.title;
  if (caught() && st.pending) { a = list.find(x => { const y = E.stats(x.students, x.form); return y.scored && !y.pending; }); st = E.stats(a.students, a.form); title = a.form.title; sessions = [{...t.sessions[0], date: a.form.iso, learners: a.students.length}]; }
  let from = 0;
  sessions = sessions.map(s => { const rows = a.students.slice(from, from += s.learners); return {...s, submitted: rows.filter(x => x.status === 'sc' || x.status === 'aw').length}; });
  // Topics with one question say too little about a class, so they never count as the most missed one.
  const average = Math.round(100 * st.avg / a.form.max);
  const all = E.standardStats(a.students, a.form).sort((x, y) => x.earned / x.possible - y.earned / y.possible), topics = all.filter(x => x.questions > 1), low = topics[0] || all[0], topic = low.earned / low.possible >= .9 ? '' : TOPIC[low.code];
  return {...t, title, sessions, href: E.resultsHref(t.cls, a.form.id, ''), form: a.form.id,
   summary: st.pending ? null : {average, standards: topics.slice(0, 3).sort((x, y) => x.code.localeCompare(y.code)).map(x => ({code: x.code, name: SHORT[x.code], pct: Math.round(100 * x.earned / x.possible)})), submitted: st.submitted, learners: st.assigned, scored: st.scored},
   result: st.pending ? [`${st.scored} of ${st.submitted} scored`, 'Class results are filling in'] : [`Average ${average}%`, topic ? `Most missed: ${topic}` : 'Nothing stands out']};
 }
 function tests() {
  const c = clock(), done = s => s.date < c.today || (s.date === c.today && s.end <= c.now);
  return window.capOverviewTests.prepare(window.capClassSchedule.tests().map(t => t.form ? scoredTest(t) : caught() ? {...t, sessions: t.sessions.map(s => done(s) ? {...s, submitted: s.learners} : s)} : {...t, key: t.id}).map(t => ({...t, key: t.id})), c);
 }
 const formOf = t => t.title ? window.capOverviewSuggested({title: t.title, grade: t.cls.match(/\d+/)[0], subject: t.subject}) : window.capOverviewTests.suggest(t);
 const size = g => window.capClassSchedule.tests().find(t => t.cls === g.cls)?.learners || 24;
 const without = list => groups().filter(g => !list.some(t => t.cls === g.cls && t.subject === g.subject && t.state !== 'done'));
 function renderOvx(host) {
  const K = window.capOverviewCards, O = window.capOverviewTests; if (!window.capEvidence || !K || !O) return;
  const c = clock(), pick = filter(), all = tests(), mine = pick === ALL ? all : all.filter(t => nameOf(t) === pick), none = without(all).filter(g => pick === ALL || nameOf(g) === pick);
  const focus = mine.find(t => t.state === 'live') || (pick === ALL ? null : mine.find(t => t.state === 'next')), g = none.find(O.removed) || none[0] || groups()[0], latest = mine.find(t => t.summary);
  const cards = focus ? O.cards(focus, formOf(focus), c) : K.classCards({stage: 'first', next: true, cls: g.cls, subject: g.subject, n: size(g), form: formOf(g), picked: O.picked(g), options: O.options(g, all), latest: latest && K.resultsCard(latest, latest.summary, {last: true, attr: `data-ovt-open="${latest.key}"`}), attrs: {assign: 'data-ovx-plan="assign"', preview: 'data-ovx-plan="preview"'}}).join('');
  const active = all.filter(t => t.state !== 'done').length;
  host.innerHTML = `<div class="ovr"><div class="ov-start-head ovg-head"><h2 class="text-body-base font-semibold">Your classes</h2><span class="ovg-divider" aria-hidden="true"></span>${window.capClassPicker.button(groups().find(g => nameOf(g) === pick) || {cls: ALL, subject: ''}, active ? active + ' active' : '')}</div>
   <ol class="ov-start-steps ovg-steps">${cards}</ol>${O.section(mine, {...c, none: focus || pick === ALL ? none : []})}</div>`;
 }
 /* Plan a test for a class without one: the booklet first, then its sessions. It joins the shared schedule. */
 function planNext(trigger, review = true) {
  const O = window.capOverviewTests, pick = filter(), all = tests(), none = without(all).filter(x => pick === ALL || nameOf(x) === pick), g = none.find(O.removed) || none[0] || groups()[0];
  const f = formOf(g) || O.options(g, all)[0] || window.capOverviewSuggested({grade: g.cls.match(/\d+/)[0], subject: g.subject}), learners = window.capOverviewRoster?.(g.cls, size(g)) || [], id = 'added-' + Date.now();
  window.capOverviewAssign?.({trigger, review, title: 'Assign to ' + g.cls, stamp: 'overview-next:' + nameOf(g), form: {title: f.title, grade: f.grade, subject: f.subject}, roster: {cls: g.cls, learners},
   onDone: r => { window.capClassSchedule.saveTest(id, {added: true, id, title: f.title, ...g, learners: learners.length, items: (f.questions || []).length, standard: f.standard || '', sessions: window.capOverviewTests.sessionsFrom(r.delivery)}); apply(); }});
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
 // In progress: the session running today. Submitted so far comes from the class schedule; who is working now,
 // which question they are on and who has not started are sample data (the prototype has no live feed).
 function progressDialog(trigger, live) {
  const c = live.cls, total = live.learners, sub = live.submitted || 0, left = total - sub, work = Math.ceil(left * 0.6), idle = left - work;
  const names = window.capOverviewRoster?.(c, total) || [];
  const people = Array.from({length: total}, (_, i) => ({name: names[i] || 'Learner ' + (i + 1), i, st: i < sub ? 'done' : i < sub + work ? 'work' : 'ns'}));
  const n = live.items || 6, closesIn = live.left, last = sub + work - 1;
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
 function onClick(e) {
  if (!e.target.closest('.ovx')) return;
  const pick = e.target.closest('[data-class-pick]'), plan = e.target.closest('[data-ovx-plan]');
  if (pick) {
   const all = groups().map(g => ({...g, grade: Number(g.cls.match(/\d+/)[0]), n: size(g)})), now = filter();
   return window.capClassPicker.toggle({classes: all, all: {cls: ALL, subject: '', n: [...new Map(all.map(g => [g.cls, g.n])).values()].reduce((a, b) => a + b, 0)}, current: all.find(g => nameOf(g) === now) || {cls: ALL, subject: ''},
    onUse: g => { try { sessionStorage.setItem(FILTER, g.subject ? nameOf(g) : ALL); } catch {} apply(); document.querySelector('.ovx [data-class-pick]')?.focus(); }}, pick);
  }
  if (plan) return planNext(plan, plan.dataset.ovxPlan === 'preview');
  window.capOverviewTests.act(e, {tests: tests(), c: clock(), formOf, plan: planNext, results: t => location.assign(t.href || window.capEvidence.resultsHref(t.cls, '', '')), refresh: apply, onSave: (t, sessions) => { window.capClassSchedule.saveTest(t.key, {sessions}); apply(); },
   onChange: (t, change) => { const undo = window.capClassSchedule.saveTest(t.key, change || {removed: true}); apply(); return () => { undo(); apply(); }; }});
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
  window.addEventListener('capoverviewtests', apply);
  document.addEventListener('click', onClick);
  document.addEventListener('click', e => { const b = e.target.closest('[data-returning-class]'); if (!b) return; cls = b.dataset.returningClass; try { sessionStorage.setItem(CLASS_KEY, cls); } catch {} render(document.getElementById('overview-returning')); });
  apply();
 }
 if (document.readyState === 'complete') init(); else window.addEventListener('load', init);
})();
