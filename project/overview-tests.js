/* 22 Dec 2026: Assigned tests, under the three Overview cards (agreed with Werner). A switcher shows the same tests as a
   list or as a week calendar. In the list a row is one test and each session is its own block; in the calendar each
   session sits on its own day. Choosing a session opens the existing Assign & Schedule screen on that session.
   Both user states use it: CAP-T01 passes the tests a new user assigned, overview-returning.js the sample schedule.
   A test: {key, title, cls, subject, learners, sessions: [{id, name, date, start, end, learners, submitted}], result, href}.
   Times are minutes after midnight; ctx: {today, now, none, plan}. */
(() => {
 const VIEW = 'capOverviewTestsViewV1';
 const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
 const I = {
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>'
 };
 const D = d => new Date(d + 'T12:00:00'), iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
 const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
 const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
 const part = (d, o) => D(d).toLocaleDateString('en-GB', o);
 const day = d => `${part(d, {weekday: 'short'})} ${D(d).getDate()} ${part(d, {month: 'short'})}`;
 const learners = n => `${n} ${n === 1 ? 'learner' : 'learners'}`;
 const days = (a, b) => Math.round((D(b) - D(a)) / 864e5);
 const sum = (l, k) => l.reduce((t, s) => t + (s[k] || 0), 0);

 const stateOf = (s, c) => s.date > c.today || (s.date === c.today && s.start > c.now) ? 'next' : s.date === c.today && (s.end == null || s.end > c.now) ? 'live' : 'done';
 /* Adds each session's number and state, and the state of the whole test, soonest session first. */
 function prepare(t, c) {
  const sessions = [...t.sessions].sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start).map((s, i) => ({...s, n: i + 1, state: stateOf(s, c)}));
  const live = sessions.find(s => s.state === 'live'), next = sessions.find(s => s.state === 'next');
  return {...t, sessions, live, next, state: live ? 'live' : next ? 'next' : 'done', submitted: sum(sessions, 'submitted')};
 }
 const rank = {live: 0, next: 1, done: 2};
 const order = (a, b) => rank[a.state] - rank[b.state] || (a.state === 'done'
  ? b.sessions.at(-1).date.localeCompare(a.sessions.at(-1).date)
  : (a.live || a.next).date.localeCompare((b.live || b.next).date) || (a.live || a.next).start - (b.live || b.next).start);
 function starts(s, c) {
  const n = days(c.today, s.date);
  return n === 0 ? `Starts at ${hm(s.start)}` : n === 1 ? 'Starts tomorrow' : n < 7 ? `Starts ${part(s.date, {weekday: 'long'})}` : n < 14 ? 'Starts next week' : `Starts in ${Math.round(n / 7)} weeks`;
 }
 const status = (t, c) => t.state === 'live' ? ['Live now', learners(t.learners), true]
  : t.state === 'next' ? [t.sessions.some(s => s.state === 'done') ? `Next session ${days(c.today, t.next.date) === 0 ? 'today' : part(t.next.date, {weekday: 'short'}) + ' ' + D(t.next.date).getDate()}` : starts(t.next, c), learners(t.learners)]
  : t.result || [`${t.submitted} of ${t.learners} submitted`, 'Results are coming in'];

 /* A row shows three sessions, from the live or next one on; a plus button lists the others. */
 const SHOWN = 3;
 function split(sessions) {
  const now = Math.max(0, sessions.findIndex(s => s.state !== 'done')), from = Math.max(0, Math.min(now, sessions.length - SHOWN));
  return [sessions.slice(from, from + SHOWN), [...sessions.slice(0, from), ...sessions.slice(from + SHOWN)]];
 }
 const nameOf = s => /^Session \d+$/.test(s.name || '') || !s.name ? `Session ${s.n}` : s.name;
 const whenOf = (s, c) => `${s.date === c.today ? 'Today' : day(s.date)}, ${hm(s.start)}`;
 const countOf = s => s.state === 'next' ? s.learners : `${s.submitted || 0} of ${s.learners}`;
 const says = (t, s, c) => `${t.title}, ${nameOf(s)}, ${whenOf(s, c)}, ${s.state === 'next' ? learners(s.learners) : countOf(s) + ' submitted' + (s.state === 'live' ? ', live now' : '')}`;
 const opens = (t, s, c) => `data-ovt-session="${esc(s.id)}" data-ovt-test="${esc(t.key)}" aria-label="${esc(says(t, s, c))}"`;
 /* One session as a block: name and learners, then its date and time. */
 const block = (t, s, c) => `<li><button type="button" class="card ${s.state === 'live' ? 'card-themed-solid ' : ''}ovt-session" ${opens(t, s, c)}><span class="ovt-session-top text-body-small text-muted-foreground"><span>${esc(nameOf(s))}</span><span class="ovt-count">${svg(I.users)}${countOf(s)}</span></span><span class="text-body-small font-semibold">${whenOf(s, c)}</span></button></li>`;
 const plus = (t, list, c) => !list.length ? '' : `<li class="ovt-more"><button type="button" class="card ovt-session ovt-plus text-body-small font-semibold" data-ovt-more aria-expanded="false" aria-label="${esc(`${list.length} more ${list.length === 1 ? 'session' : 'sessions'} of ${t.title}`)}">+${list.length}</button>
  <ul class="menu" role="list" hidden>${list.map(s => `<li><button type="button" class="menu-item" ${opens(t, s, c)}><span class="ovt-more-name">${esc(nameOf(s))}</span><span class="text-muted-foreground">${whenOf(s, c)}</span><span class="ovt-count text-muted-foreground">${svg(I.users)}${countOf(s)}</span></button></li>`).join('')}</ul></li>`;
 function row(t, c) {
  const [title, line, live] = status(t, c), [shown, rest] = split(t.sessions);
  return `<li class="card ovt-row" data-state="${t.state}"><div class="ovt-name"><h3 class="text-body-base font-semibold">${esc(t.title)}</h3><p class="text-body-small text-muted-foreground">${esc(t.cls)} ${esc(t.subject)}</p></div>
   <ul class="ovt-sessions" role="list" aria-label="Sessions">${shown.map(s => block(t, s, c)).join('')}${plus(t, rest, c)}</ul>
   <div class="ovt-status"><p class="text-body-small font-semibold${live ? ' ovt-live' : ''}">${esc(title)}</p><p class="text-body-small text-muted-foreground">${esc(line)}</p></div>
   <button type="button" class="btn btn-ghost btn-icon ovt-open" data-ovt-open="${esc(t.key)}" aria-label="${esc(t.state === 'done' ? 'Open results for' : t.state === 'live' ? 'Watch' : 'Review')} ${esc(t.title)}, ${esc(t.cls)}">${svg(I.right)}</button></li>`;
 }
 /* Classes with nothing planned: shown once, between what is coming and what is done. */
 const noNext = c => !c.none?.length ? '' : `<div class="card ovt-none"><div class="ovt-name"><h3 class="text-body-base font-semibold">${c.none.length === 1 ? '1 class has' : c.none.length + ' classes have'} no next test</h3><p class="text-body-small text-muted-foreground">${esc(new Intl.ListFormat('en-GB').format(c.none.map(g => g.cls.replace('Grade ', '') + ' ' + g.subject)))}</p></div><button type="button" class="btn btn-outline" data-ovt-plan aria-haspopup="dialog">Plan a test</button></div>`;
 function listView(tests, c) {
  const open = tests.filter(t => t.state !== 'done'), done = tests.filter(t => t.state === 'done'), gap = noNext(c);
  return `<ul class="ovt-list" role="list">${open.map(t => row(t, c)).join('')}${gap ? `<li>${gap}</li>` : ''}${done.map(t => row(t, c)).join('')}</ul>`;
 }

 /* The calendar is the Assign & Schedule week view, with the hours that have sessions. Phones get the same days as a list. */
 let week = null;
 const monday = d => add(D(d), -((D(d).getDay() + 6) % 7));
 const weekStart = (tests, c) => week || monday(tests.some(t => t.state !== 'done' && t.sessions.some(s => iso(monday(s.date)) === iso(monday(c.today)))) || !tests.length ? c.today : (tests.find(t => t.next)?.next || tests[0].sessions[0]).date);
 function calendarView(tests, c) {
  const from = weekStart(tests, c), all = tests.flatMap(t => t.sessions.map(s => ({...s, t})));
  const wide = [5, 6].some(i => all.some(s => s.date === iso(add(from, i)))), dates = Array.from({length: wide ? 7 : 5}, (_, i) => iso(add(from, i)));
  const on = d => all.filter(s => s.date === d).sort((a, b) => a.start - b.start), here = dates.flatMap(on);
  const first = Math.min(9, ...here.map(s => Math.floor(s.start / 60))), last = Math.max(14, ...here.map(s => Math.ceil((s.end || s.start + 45) / 60))), span = (last - first) * 60;
  const pct = m => (m - first * 60) / span * 100, hours = Array.from({length: last - first}, (_, i) => first + i);
  const cls = s => `${s.t.cls.replace('Grade ', '')} ${s.t.subject.replace('Mathematics', 'Math')}${s.t.sessions.length > 1 ? ', session ' + s.n : ''}`;
  const count = s => s.state === 'live' ? `${s.submitted || 0} of ${s.learners}` : s.learners;
  const event = (s, extra, style = '') => `<button type="button" class="od-ev-card as-event ovt-event ${extra}" ${s.state === 'live' ? 'data-live' : `data-status="${s.state === 'done' ? 'check' : 'pending'}"`} data-ovt-session="${esc(s.id)}" data-ovt-test="${esc(s.t.key)}"${style} aria-label="${esc(`${s.t.title}, ${s.t.cls} ${s.t.subject}, session ${s.n}, ${day(s.date)}, ${hm(s.start)}, ${s.state === 'live' ? 'live now, ' + count(s) + ' submitted' : s.state === 'done' ? `done, ${s.submitted || 0} of ${s.learners} submitted` : learners(s.learners)}`)}">
    <span class="text-body-small font-semibold od-ev-title"><span>${esc(s.t.title)}</span></span><span class="ovt-event-foot text-body-small text-muted-foreground"><span>${extra ? '' : hm(s.start) + ', '}${esc(cls(s))}</span><span class="ovt-count">${svg(I.users)}${count(s)}</span></span></button>`;
  const head = d => `${part(d, {weekday: 'short'})} ${D(d).getDate()}`;
  return `<div class="ovt-calendar"><div class="ovt-week"><div class="od-timetable as-timetable" style="--ovt-days: ${dates.length}">
    <div class="od-timetable-head"><span aria-hidden="true"></span>${dates.map(d => `<span class="od-timetable-date"${d === c.today ? ' aria-current="date"' : ''}>${head(d)}</span>`).join('')}</div>
    <div class="od-timetable-body" style="--od-hour-count: ${hours.length}"><div class="od-timetable-hours" aria-hidden="true">${hours.map(h => `<div class="od-timetable-hour text-body-small"><span>${hm(h * 60)}</span></div>`).join('')}</div>
     ${dates.map((d, i) => `<section class="od-timetable-day" style="grid-column: ${i + 2}" aria-label="${day(d)}"><div class="od-timetable-slots" aria-hidden="true">${'<span class="od-timetable-slot"></span>'.repeat(hours.length)}</div>${on(d).map(s => event(s, 'od-timed-event', ` style="--od-event-start: ${pct(s.start)}%; --od-event-duration: ${100 / hours.length}%"`)).join('')}</section>`).join('')}</div></div></div>
   <ol class="ovt-agenda" role="list">${dates.map(d => `<li><p class="text-body-small font-semibold">${d === c.today ? 'Today, ' : ''}${day(d)}</p>${on(d).map(s => event(s, '')).join('') || '<p class="text-body-small text-muted-foreground">No tests</p>'}</li>`).join('')}</ol>
   <ul class="ovt-key text-body-small text-muted-foreground" role="list"><li><span class="chart-swatch" style="--swatch: var(--accent-300)" aria-hidden="true"></span>Live now</li><li><span class="chart-swatch" style="--swatch: var(--accent-100)" aria-hidden="true"></span>Scheduled</li><li><span class="chart-swatch" style="--swatch: var(--success-light)" aria-hidden="true"></span>Done</li></ul>${noNext(c)}</div>`;
 }
 const view = () => { try { return sessionStorage.getItem(VIEW) === 'calendar' ? 'calendar' : 'list'; } catch { return 'list'; } };
 function section(tests, c) {
  if (!tests.length && !c.none?.length) return '';
  const v = view(), from = weekStart(tests, c), to = add(from, 4), sameMonth = from.getMonth() === to.getMonth();
  const range = `${from.getDate()}${sameMonth ? '' : ' ' + from.toLocaleDateString('en-GB', {month: 'long'})} to ${to.getDate()} ${to.toLocaleDateString('en-GB', {month: 'long'})}`;
  return `<section class="ovt" aria-labelledby="ovt-title"><div class="ovt-head"><h2 class="text-body-base font-semibold" id="ovt-title">Assigned tests</h2>
   ${v === 'calendar' ? `<span class="ovg-divider" aria-hidden="true"></span><div class="ovt-weeknav"><button type="button" class="btn btn-ghost btn-icon card as-navbtn" data-ovt-week="${iso(add(from, -7))}" data-ovt-step="-1" aria-label="Previous week">${svg(I.left)}</button><span class="text-body-small font-semibold" aria-live="polite">${range}</span><button type="button" class="btn btn-ghost btn-icon card as-navbtn" data-ovt-week="${iso(add(from, 7))}" data-ovt-step="1" aria-label="Next week">${svg(I.right)}</button></div>` : ''}
   <div class="tabs-list tabs-list-segmented ovt-switch" role="group" aria-label="Show assigned tests as">${[['list', 'List'], ['calendar', 'Calendar']].map(([k, l]) => `<button type="button" class="tab" data-ovt-view="${k}" aria-pressed="${k === v}">${svg(k === 'list' ? I.list : I.cal)}${l}</button>`).join('')}</div></div>
   ${v === 'calendar' ? calendarView(tests, c) : listView(tests, c)}</section>`;
 }

 /* The three cards for one assigned test: the live one, or the class picked beside the heading. */
 function cards(t, form, c) {
  const K = window.capOverviewCards, live = t.live, n = t.sessions.length, last = t.sessions.at(-1), got = `${t.submitted} of ${t.learners}`, far = soFar(t, form);
  // Past three sessions a bar is too narrow for learner counts, so it only names the day; the list underneath has the rest.
  const FIT = 7, fit = l => l.length > FIT ? [...l.slice(0, FIT - 1).map(s => [s]), l.slice(FIT - 1)] : l.map(s => [s]);
  const segs = fit(t.sessions).map(([s, ...more]) => ({pct: s.state === 'done' ? 100 : s.state === 'live' ? Math.round(100 * (s.submitted || 0) / Math.max(1, s.learners)) : 0,
   ...(more.length ? {title: '+' + (more.length + 1), line: 'more'} : n > 3 ? {title: part(s.date, {weekday: 'short'}), line: D(s.date).getDate()}
    : {title: s.date === c.today ? 'Today' : day(s.date), line: s.state === 'next' ? learners(s.learners) : `${s.submitted} of ${s.learners}`})}));
  const edit = {label: 'Edit sessions', attr: `data-ovt-session="${esc((live || t.next || last).id)}" data-ovt-test="${esc(t.key)}" aria-haspopup="dialog"`};
  const where = `${n === 1 ? '1 session' : n + ' sessions'} for ${t.cls}`;
  return [
   K.card({kind: 'test', title: t.title, line: `${t.cls} ${t.subject}`, body: K.testStats(form), action: K.testActions('Cancel test', `data-ovt-cancel-test="${esc(t.key)}" aria-haspopup="dialog"`, `data-ovt-preview="${esc(t.key)}"`)}),
   K.card({kind: 'assignment', tone: 'blue', status: live ? {dot: true, text: 'Live now'} : {ok: true, text: 'Scheduled'}, title: live ? `${got} submitted` : starts(t.next, c), line: where, body: K.segments(segs),
    action: live ? [edit, {label: 'Watch live', attr: `data-ovt-watch="${esc(t.key)}" aria-haspopup="dialog"`}] : {...edit, icon: 'cal'}}),
   K.card({kind: 'results', tone: 'plain', status: live || far ? {text: 'Filling in'} : null, title: far ? `Average ${far.average}% so far` : live ? 'Results are coming in' : `First results on ${day(t.next.date)}`,
    line: far ? `Based on ${far.scored} of ${learners(t.learners)}` : live ? 'The average shows once this session closes.' : 'They appear here as learners submit.', body: K.byStandard(far?.standards)})
  ].join('');
 }

 /* A test as Assign & Schedule saves it. Learners of each session come from the saved delivery, or are dealt out in class
    order for the sample tests. */
 const stampOf = t => `assigned:${t.key}:${t.title}`;
 function delivery(t, saved) {
  const stored = s => saved?.sessions?.find(x => x.id === s.id), at = (s, m) => m == null ? '' : `${s.date}T${hm(m)}`;
  let from = 0;
  const sessions = t.sessions.map(s => {
   const ids = stored(s)?.recipients || s.recipients || Array.from({length: s.learners}, (_, i) => 'pre:' + (from + i)); from += s.learners;
   return {...stored(s), ...(s.kept != null && {kept: s.kept}), id: s.id, name: s.name || 'Session ' + s.n, instructions: s.instructions || '', opens: at(s, s.start), due: at(s, s.end), scheduleFields: {date: s.date, start: hm(s.start), end: s.end == null ? '' : hm(s.end)}, customRecipients: true, recipients: ids};
  });
  return {attempts: '1', time: 'None', accommodations: false, ...saved, allocationVersion: 1, classId: 'pre', classIds: ['pre'], recipients: sessions.flatMap(s => s.recipients), presetAt: stampOf(t), blankSchedule: true, sessions};
 }
 /* Sample progress for the sessions that have started: who submitted, what waits for scoring, points earned. */
 function progressOf(t, form, made) {
  const stats = window.capOverviewCards.formStats(form), max = stats.pts || 10, progress = {};
  t.sessions.forEach((s, k) => {
   if (s.state === 'next') return;
   const ids = made.sessions[k].recipients, missing = Math.max(0, ids.length - (s.submitted || 0)), waiting = stats.written ? Math.min(2, Math.floor((ids.length - missing) / 4)) : 0;
   progress[s.id] = Object.fromEntries(ids.map((id, i) => {
    const points = Math.max(1, max - (i + 3 * k) * 2 % Math.ceil(max / 2 + 1));
    return [id, i < missing ? {state: 'ns', text: 'Not submitted'} : i < missing + waiting ? {state: 'score', text: 'To score'} : {state: 'done', points, text: `${points} of ${max} points`}];
   }));
  });
  return progress;
 }
 /* Standards of the sample tests that several of their questions measure, in code order. */
 const STANDARDS = {'ratio-rate-reasoning': [['6.RP.A.1', 'Ratios'], ['6.RP.A.2', 'Unit rates'], ['6.RP.A.3', 'Rate problems']], 'fractions-number-line': [['4.NF.A.1', 'Equivalent'], ['5.NF.A.1', 'Number line'], ['5.NF.A.2', 'Comparing']],
  'math-readiness-check': [['5.NF.A.1', 'Fractions'], ['6.NS.B.3', 'Decimals'], ['6.RP.A.1', 'Ratios']], 'unit-rates-check': [['6.RP.A.2', 'Unit rates'], ['6.RP.A.3', 'Rate problems']], 'percent-ratio-problems': [['7.RP.A.2', 'Proportions'], ['7.RP.A.3', 'Percent']],
  'two-step-equations-context': [['7.EE.B.3', 'Real problems'], ['7.EE.B.4', 'Equations']], 'solving-equations-practice': [['6.EE.B.5', 'Solutions'], ['6.EE.B.7', 'Equations']], 'science-heat-energy': [['MS-PS3-3', 'Heat transfer'], ['MS-PS3-4', 'Temperature']]};
 /* A sample test in the shape the Results card shows. waiting: learners whose answers still have to be scored. */
 function summary(t, form, waiting) {
  const max = window.capOverviewCards.formStats(form).pts || 10, points = Object.values(progressOf(t, form, delivery(t, t.delivery))).flatMap(s => Object.values(s)).filter(p => p.points).map(p => p.points);
  const average = Math.round(100 * points.reduce((a, b) => a + b, 0) / points.length / max), list = STANDARDS[form.id] || [], spread = list.length === 3 ? [10, -12, 2] : [8, -8];
  return {submitted: t.submitted, learners: t.learners, scored: waiting == null ? points.length : t.submitted - waiting, average, standards: list.map(([code, name], i) => ({code, name, pct: Math.min(100, average + spread[i])}))};
 }
 /* Halfway through the sessions: the average so far and how many learners it counts, from the first session that closed. */
 const soFar = (t, form) => { const r = t.sessions.some(s => s.state === 'done' && s.submitted) && summary(t, form); return r?.scored ? r : null; };

 /* The test suggested for a class: the educator's own pick, or the first library test for its grade and subject. */
 const PICKS = 'capOverviewSuggestedV1', library = s => s.replace('English Language Arts', 'English').replace('Natural Sciences & Technology', 'Science');
 const picks = () => { try { return JSON.parse(sessionStorage.getItem(PICKS)) || {}; } catch { return {}; } };
 const gradeOf = cls => cls.match(/\d+/)[0];
 const choices = t => [...(window.cogniaAssessmentForms || []), ...(window.cogniaAssessmentTemplates || [])].filter(f => String(f.grade) === gradeOf(t.cls) && f.subject === library(t.subject));
 const others = t => choices(t).filter(f => f.title !== t.title).slice(0, 5);
 /* Keep what the educator picked for a class, a title or {removed: title}. Returns a function that puts it back. */
 function setPick(g, v) {
  const before = sessionStorage.getItem(PICKS) || '{}', write = s => { try { sessionStorage.setItem(PICKS, s); } catch {} };
  write(JSON.stringify({...picks(), [g.cls + '|' + g.subject]: v})); return () => write(before);
 }
 const removed = g => picks()[g.cls + '|' + g.subject]?.removed || '', picked = g => typeof picks()[g.cls + '|' + g.subject] === 'string';
 /* Tests to pick from after a removal: not the removed one, and none the class already has. */
 const plain = title => title.toLowerCase().replace(/\b(a|an|the) /g, '');
 const options = (g, tests = []) => choices(g).filter(f => f.title !== removed(g) && !tests.some(t => t.cls === g.cls && plain(t.title) === plain(f.title))).slice(0, 3);
 /* after: a test the class already took, so the next one is another test. */
 const suggest = (g, after) => {
  const own = picks()[g.cls + '|' + g.subject]; if (own?.removed) return null;
  const list = after ? others(after) : choices(g), long = list.find(f => f.id === 'ratio-rate-reasoning') || list.find(f => (f.questions || []).length > 3);
  if (!own || own === after?.title) { if (long || (after && list.length)) return long || list[0]; }
  return window.capOverviewSuggested?.({title: own, grade: gradeOf(g.cls), subject: library(g.subject)});
 };

 const X = '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>';
 function dialog(trigger, cls, html) {
  const d = document.createElement('dialog'); d.className = 'dialog ' + cls; d.setAttribute('aria-labelledby', 'ovt-dialog-title'); d.innerHTML = html;
  d.addEventListener('close', () => { d.remove(); if (!document.querySelector('dialog[open]')) trigger?.focus({preventScroll: true}); }, {once: true});
  // Inside the page's theme, so a selected row gets the Overview's accent colour.
  (document.querySelector('.theme-assessments') || document.body).append(d); d.showModal(); return d;
 }
 const head = (title, line) => `<div class="dialog-header"><h2 class="dialog-title" id="ovt-dialog-title">${esc(title)}</h2><button type="button" class="btn btn-ghost btn-icon dialog-close" aria-label="Close">${svg(X)}</button><p class="dialog-description">${esc(line)}</p></div>`;
 const focusOn = selector => [...document.querySelectorAll(selector)].find(b => b.offsetParent)?.focus({preventScroll: true});
 /* Remove a suggested test: the Test card then lists other tests, and the Assignment card waits for the pick. */
 function removeSuggestion(t, x) {
  const undo = setPick(t, {removed: t.title}); x.refresh(); focusOn('[data-ovt-pick]');
  toast(`${t.title} is removed.`, () => { undo(); x.refresh(); });
 }
 /* Another test in the same sessions, opened from the preview of an assigned test. */
 function changeTest(trigger, t, x) {
  const list = others(t), K = window.capOverviewCards;
  const d = dialog(trigger, 'ovt-change', `${head('Change test', list.length ? `Pick another test for ${t.cls} ${t.subject}. The sessions and learners stay the same.` : `The Item Library has no other ${t.cls} ${t.subject} test yet.`)}
   ${list.length ? `<div class="dialog-body"><ul class="dialog-list" aria-label="Tests for ${esc(t.cls)} ${esc(t.subject)}">${list.map((f, i) => { const s = K.formStats(f); return `<li><label class="dialog-list-item"><span class="ovt-name"><span class="text-body-base font-semibold">${esc(f.title)}</span><span class="text-body-small text-muted-foreground">${K.plural(s.n, 'item')}, ${s.min} min, ${K.plural(s.pts, 'point')}</span></span><input class="radio" type="radio" name="ovt-test" value="${i}"></label></li>`; }).join('')}</ul></div>` : ''}
   <div class="dialog-footer"><button type="button" class="btn btn-ghost btn-lg ovt-foot-start" data-ovt-cancel>Cancel this test</button>${list.length ? '<button type="button" class="btn btn-lg" data-ovt-use disabled>Use this test</button>' : '<a class="btn btn-ghost btn-lg" href="CAP-T21-AssessmentLibrary.dc.html">Browse Item Library</a>'}</div>`);
  d.addEventListener('change', () => { d.querySelector('[data-ovt-use]').disabled = false; });
  d.addEventListener('click', e => {
   if (e.target.closest('[data-ovt-cancel]')) { d.close(); return cancelTest(trigger, t, x); }
   if (!e.target.closest('[data-ovt-use]')) return;
   const f = list[d.querySelector('input:checked').value]; d.close();
   toast(`${f.title} replaces ${t.title}.`, x.onChange(t, {title: f.title, items: (f.questions || []).length, standard: f.standard || ''}));
  });
 }
 /* Cancel a test: sessions that still have to happen fall away. Work that learners submitted is kept. */
 function cancelTest(trigger, t, x) {
  const kept = t.sessions.filter(s => s.state !== 'next').map(s => ({...s, end: s.state === 'live' ? Math.max(s.start, x.c.now) : s.end, kept: s.submitted || 0})), left = t.learners - t.submitted;
  const d = dialog(trigger, 'dialog-sm', `${head(`Cancel ${t.title}?`, kept.length ? `${learners(left)} in ${t.cls} can't submit any more. The ${t.submitted} submitted ${t.submitted === 1 ? 'test stays' : 'tests stay'} in Results.` : `${t.cls} won't take this test, and ${t.sessions.length === 1 ? 'its session comes' : `its ${t.sessions.length} sessions come`} off the calendar.`)}
   <div class="dialog-footer"><button type="button" class="btn btn-outline btn-lg" data-ovt-keep>Keep test</button><button type="button" class="btn btn-destructive btn-lg" data-ovt-confirm>Cancel test</button></div>`);
  d.addEventListener('click', e => {
   if (e.target.closest('[data-ovt-keep]')) d.close();
   if (e.target.closest('[data-ovt-confirm]')) { d.close(); const unpick = setPick(t, {removed: t.title}), undo = x.onChange(t, kept.length ? {sessions: kept} : null); toast(`${t.title} is cancelled for ${t.cls}.`, () => { unpick(); undo(); }); }
  });
 }
 /* A short confirmation, with Undo when something changed. */
 function toast(message, undo) {
  let region = document.querySelector('.ovt-toasts');
  if (!region) { region = document.createElement('div'); region.className = 'toast-region ovt-toasts'; region.setAttribute('role', 'status'); document.body.append(region); }
  const el = document.createElement('div'); el.className = 'toast toast-success';
  el.innerHTML = `${svg('<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>')}<span class="toast-message">${esc(message)}</span>${undo ? '<button type="button" class="btn btn-ghost btn-sm">Undo</button>' : ''}`;
  const timer = setTimeout(() => el.remove(), 10000);
  el.querySelector('button')?.addEventListener('click', () => { clearTimeout(timer); el.remove(); undo(); });
  region.replaceChildren(el);
 }
 /* Open the assigned test on one session, with the learners' progress. */
 function edit({test: t, session, trigger, form, saved, onSave}) {
  const roster = window.capOverviewRoster?.(t.cls, t.learners) || [], stamp = stampOf(t), made = delivery(t, saved), progress = progressOf(t, form, made);
  window.capOverviewAssign?.({trigger, delivery: made, edit: {session, progress}, title: 'Edit assignment for ' + t.cls, stamp, form: {title: form.title, grade: form.grade, subject: form.subject}, roster: {cls: t.cls, learners: roster}, onDone: r => onSave(sessionsFrom(r.delivery, t.sessions), r.delivery)});
 }
 /* Saved sessions back in this file's shape, keeping what learners already submitted. */
 function sessionsFrom(delivery, before = []) {
  const m = v => v ? +v.slice(11, 13) * 60 + +v.slice(14, 16) : 0;
  return (delivery?.sessions || []).filter(s => /^\d{4}-\d{2}-\d{2}T\d/.test(s.opens || '')).map(s => ({id: s.id, name: s.name, date: s.opens.slice(0, 10), start: m(s.opens), end: s.due && s.due.slice(0, 10) === s.opens.slice(0, 10) ? m(s.due) : null, learners: s.recipients?.length || 0, recipients: s.recipients, instructions: s.instructions, ...(s.kept != null && {kept: s.kept}), submitted: Math.min(before.find(x => x.id === s.id)?.submitted || 0, s.recipients?.length || 0)}));
 }
 /* What a click on a card, a row, a session block or a calendar entry opens. x: {tests, c, formOf, onSave, plan, results,
    onChange(test, change) with change null to remove the test; it returns a function that undoes it, refresh}. */
 function act(e, x) {
  const m = e.target.closest('[data-ovt-more]'); if (m) { toggleMore(m); return true; }
  const b = e.target.closest('[data-ovt-session], [data-ovt-open], [data-ovt-watch], [data-ovt-preview], [data-ovt-plan], [data-ovt-cancel-test], [data-ovt-suggest], [data-ovt-pick]'); if (!b) return false;
  const d = b.dataset, t = x.tests.find(y => y.key === (d.ovtTest || d.ovtOpen || d.ovtWatch || d.ovtPreview || d.ovtCancelTest));
  if ('ovtPlan' in d) x.plan(b);
  else if (d.ovtSuggest) { const [cls, subject] = d.ovtSuggest.split('|'); removeSuggestion({cls, subject, title: b.closest('.ovg-card').querySelector('h3').textContent}, x); }
  else if (d.ovtPick) { const [cls, subject, title] = d.ovtPick.split('|'); setPick({cls, subject}, title); x.refresh(); focusOn('[data-ov-card="test"] .ovg-actions .btn:last-child'); }
  else if (!t) return false;
  else if (d.ovtCancelTest) cancelTest(b, t, x);
  else if (d.ovtPreview || (d.ovtOpen && t.state === 'next')) {
   const f = x.formOf(t);
   window.capOverviewAssign?.({trigger: b, review: 'only', title: t.title, stamp: stampOf(t), form: {title: f.title, grade: f.grade, subject: f.subject}, change: t.state === 'done' ? null : {label: t.live ? 'Cancel test' : 'Change test', run: () => t.live ? cancelTest(b, t, x) : changeTest(b, t, x)}});
  } else if (t.state === 'done') x.results(t);
  else if (d.ovtSession) edit({test: t, session: d.ovtSession, trigger: b.closest('.ovt-more')?.querySelector('[data-ovt-more]') || b, form: x.formOf(t), saved: t.delivery, onSave: (sessions, made) => x.onSave(t, sessions, made)});
  else {
   const s = t.live, f = x.formOf(t), left = s.end == null ? 0 : s.end - x.c.now;
   window.capProgressDialog?.(b, {id: t.key, title: t.title, cls: t.cls, subject: t.subject, date: s.date, start: s.start, end: s.end, left: left <= 120 ? left : 0, learners: s.learners, submitted: s.submitted || 0, tests: 1, items: (f.questions || []).length, standard: t.standard || f.standard});
  }
  return true;
 }
 /* The plus button lists a test's other sessions: on hover with a mouse, and on click or tap, which keeps the list open. */
 let more = null, pinned = false, leaving = 0;
 function showMore(wrap) {
  clearTimeout(leaving); if (wrap === more) return;
  const set = (w, on) => { w.querySelector('.menu').hidden = !on; w.querySelector('[data-ovt-more]').setAttribute('aria-expanded', on); };
  if (more) set(more, false); if (wrap) set(wrap, true); more = wrap; pinned = false;
 }
 function toggleMore(button) { const wrap = button.closest('.ovt-more'); if (wrap === more && pinned) return showMore(null); showMore(wrap); pinned = true; }
 document.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return; const wrap = e.target.closest('.ovt-more');
  if (wrap) { if (!more || !pinned || wrap === more) showMore(wrap); } else if (more && !pinned) { clearTimeout(leaving); leaving = setTimeout(() => showMore(null), 200); }
 });
 document.addEventListener('click', e => { if (more && (!e.target.closest('.ovt-more') || e.target.closest('.ovt-more .menu-item'))) showMore(null); });
 document.addEventListener('focusin', e => { if (more && !more.contains(e.target)) showMore(null); });
 document.addEventListener('keydown', e => { if (e.key !== 'Escape' || !more) return; const b = more.querySelector('[data-ovt-more]'); showMore(null); b.focus(); });
 /* The host redraws after a switch or a week step, and keeps focus on the control that was used. */
 document.addEventListener('click', e => {
  const v = e.target.closest('[data-ovt-view]'), w = e.target.closest('[data-ovt-week]'); if (!v && !w) return;
  if (v) { try { sessionStorage.setItem(VIEW, v.dataset.ovtView); } catch {} week = null; }
  else week = D(w.dataset.ovtWeek);
  window.dispatchEvent(new Event('capoverviewtests'));
  focusOn(v ? `[data-ovt-view="${v.dataset.ovtView}"]` : `[data-ovt-step="${w.dataset.ovtStep}"]`);
 });
 window.capOverviewTests = {prepare: (list, c) => list.map(t => prepare(t, c)).sort(order), section, cards, act, delivery, sessionsFrom, suggest, picked, removed, options, summary};
})();
