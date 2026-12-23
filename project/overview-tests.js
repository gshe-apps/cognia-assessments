/* 22 Dec 2026: Assigned tests, under the three Overview cards (agreed with Werner). A switcher shows the same tests as a
   list or as a week calendar. In the list a row is one test and each session is its own block; in the calendar each
   session sits on its own day. Choosing a test or a session shows it on the three cards, together with its class.
   This file also decides what the cards show (board) and what a click on them does (act).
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
  absent: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m17 8 5 5M22 8l-5 5"/>', score: '<path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', insights: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M8 17v-3M13 17V9M18 17V5"/>',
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
 const status = (t, c) => t.state === 'live' ? ['Live now', `${t.submitted} of ${t.learners} submitted`, true]
  : [t.sessions.some(s => s.state === 'done') ? `Next session ${days(c.today, t.next.date) === 0 ? 'today' : part(t.next.date, {weekday: 'short'}) + ' ' + D(t.next.date).getDate()}` : starts(t.next, c), learners(t.learners)];
 /* What a finished test still needs, one step at a time: score, then follow up on missing learners, then look at insights. */
 const nextStep = t => t.waiting ? ['score', `${t.waiting} to score`] : t.submitted < t.learners ? ['absent', `${t.learners - t.submitted} not submitted`] : ['insights', 'View insights'];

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
 const opens = (t, s, c) => `data-ovt-pick="${esc(s.id)}" data-ovt-test="${esc(t.key)}" aria-label="${esc(says(t, s, c))}"${isOn(t, s) ? ' aria-current="true"' : ''}`;
 /* One session as a block: name and learners, then its date and time. */
 const block = (t, s, c) => `<li><button type="button" class="card ${s.state === 'live' ? 'card-themed-solid ' : ''}ovt-session" ${opens(t, s, c)}><span class="ovt-session-top text-body-small text-muted-foreground"><span>${esc(nameOf(s))}</span><span class="ovt-count">${svg(I.users)}${countOf(s)}</span></span><span class="text-body-small font-semibold">${whenOf(s, c)}</span></button></li>`;
 const plus = (t, list, c) => { if (!list.length) return ''; const word = list.length === 1 ? 'session' : 'sessions';
  return `<li class="ovt-more"><button type="button" class="card ovt-session ovt-plus text-body-small" data-ovt-more="${esc(t.key)}" aria-expanded="false" aria-label="${esc(`${list.length} more ${word} of ${t.title}`)}"><span>+${list.length}</span><span class="text-muted-foreground">${word}</span></button>
  <ul class="ovt-pop" role="list" hidden>${list.map(s => block(t, s, c)).join('')}</ul></li>`; };
 function row(t, c) {
  const [shown, rest] = split(t.sessions); let end;
  if (t.state === 'done') { const [icon, step] = nextStep(t); end = `<button type="button" class="ovt-next" data-ovt-next="${esc(t.key)}" aria-label="${esc(`${step}, ${t.title}, ${t.cls}`)}"><span class="ovt-status"><span class="text-body-small text-muted-foreground">${t.average == null ? 'No average yet' : `Average ${t.average}%${t.waiting ? ' so far' : ''}`}</span><span class="ovt-step text-body-small font-semibold">${svg(I[icon])}${esc(step)}</span></span>${svg(I.right)}</button>`; }
  else { const [title, line, live] = status(t, c); end = `<button type="button" class="ovt-next" data-ovt-show="${esc(t.key)}" aria-label="${esc(`Show ${t.title}, ${t.cls}. ${title}, ${line}`)}"><span class="ovt-status"><span class="text-body-small font-semibold${live ? ' ovt-live' : ''}">${esc(title)}</span><span class="text-body-small text-muted-foreground">${esc(line)}</span></span>${svg(I.right)}</button>`; }
  return `<li class="card ovt-row" data-state="${t.state}" data-ovt-row="${esc(t.key)}"><div class="ovt-name"><h3 class="text-body-base font-semibold">${esc(t.title)}</h3><p class="text-body-small text-muted-foreground">${esc(t.cls)} ${esc(t.subject)}</p></div>
   <ul class="ovt-sessions" role="list" aria-label="Sessions">${shown.map(s => block(t, s, c)).join('')}${plus(t, rest, c)}</ul>${end}</li>`;
 }
 /* Classes with nothing planned: shown once, between what is coming and what is done. */
 const noNext = c => !c.none?.length ? '' : `<div class="card ovt-none"><div class="ovt-name"><h3 class="text-body-base font-semibold">${c.none.length === 1 ? '1 class has' : c.none.length + ' classes have'} no next test</h3><p class="text-body-small text-muted-foreground">${esc(new Intl.ListFormat('en-GB').format(c.none.map(g => g.cls.replace('Grade ', '') + ' ' + g.subject)))}</p></div><button type="button" class="btn btn-outline" data-ovt-plan>Plan a test</button></div>`;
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
  const event = (s, extra, style = '') => `<button type="button" class="od-ev-card as-event ovt-event ${extra}" ${s.state === 'live' ? 'data-live' : `data-status="${s.state === 'done' ? 'check' : 'pending'}"`} data-ovt-pick="${esc(s.id)}" data-ovt-test="${esc(s.t.key)}"${isOn(s.t, s) ? ' aria-current="true"' : ''}${style} aria-label="${esc(`${s.t.title}, ${s.t.cls} ${s.t.subject}, session ${s.n}, ${day(s.date)}, ${hm(s.start)}, ${s.state === 'live' ? 'live now, ' + count(s) + ' submitted' : s.state === 'done' ? `done, ${s.submitted || 0} of ${s.learners} submitted` : learners(s.learners)}`)}">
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

 /* What the cards show: a class, and one of its tests with one session, or a suggested test (plan). It is kept for this visit. */
 const PICK = 'capOverviewShownV1';
 const shown = () => { try { return JSON.parse(sessionStorage.getItem(PICK)) || {}; } catch { return {}; } };
 const show = v => { try { sessionStorage.setItem(PICK, JSON.stringify(v)); } catch {} };
 let on = {};
 const isOn = (t, s) => on.key === t.key && on.session === s.id;
 const sameClass = (t, g) => t.cls === g.cls && t.subject === g.subject;
 /* A test opens on its live session, then today's finished one, the next one, one to score, or its last one. */
 const startSession = (t, c) => t.live || t.sessions.findLast(s => s.state === 'done' && s.date === c.today) || t.next || t.sessions.find(s => s.waiting) || t.sessions.at(-1);
 /* The cards and the list for a class. x: {tests, c, group: {cls, subject}, learners, formOf, none, keepDone}. */
 function board(x) {
  const {tests, c, group} = x, pick = shown(), mine = tests.filter(t => sameClass(t, group));
  const chosen = mine.find(t => t.key === pick.key), t = chosen || (pick.plan ? null : mine.find(y => y.state === 'live') || mine.find(y => y.state === 'next') || (x.keepDone ? mine[0] : null));
  const s = t && ((chosen && t.sessions.find(y => y.id === pick.session)) || startSession(t, c));
  on = t ? {key: t.key, session: s.id} : {};
  return {cards: t ? assignedCards(t, s, x.formOf(t), c) : suggestedCards(group, x.learners, suggest(group, tests)), list: section(tests, {...c, none: x.none})};
 }
 const testCard = (form, where, status, actions, name) => window.capOverviewCards.card({kind: 'test', status, title: name || form.title, line: where, body: window.capOverviewCards.testFacts(form), actions});
 /* A class without a test: a suggested one, ready to change or assign. Dates of a test that was removed are still there. */
 function suggestedCards(g, n, form) {
  const K = window.capOverviewCards, where = `${g.cls} ${g.subject}`, kept = entry(g).sessions || [], attr = `="${esc(g.cls + '|' + g.subject)}" aria-haspopup="dialog"`;
  return [testCard(form, where, {text: 'Suggested test'}, [{label: 'Edit test', attr: 'data-ovt-edit-test' + attr}]),
   K.card({kind: 'assignment', tone: 'blue', status: {text: 'Not assigned yet'}, title: kept.length > 1 ? `${kept.length} sessions` : 'Whole class', line: where,
    body: kept.length ? K.days(kept.slice(0, 7).map(s => ({day: part(s.date, {weekday: 'short'}), date: D(s.date).getDate(), state: 'next'}))) : K.columns([['cal', 'No date yet'], ['users', learners(n)]]), actions: [{label: 'Assign test', attr: 'data-ovt-assign' + attr}]}),
   K.card({kind: 'results', tone: 'plain', title: 'No results yet', body: K.gauge({submitted: 0, learners: n}), slot: {text: 'Assign the test first'}})].join('');
 }
 /* An assigned test on one of its sessions. */
 function assignedCards(t, s, form, c) {
  const K = window.capOverviewCards, one = t.sessions.length === 1, where = `${t.cls} ${t.subject}`, name = one ? 'Whole class' : nameOf(s), started = t.sessions.some(y => y.state !== 'next');
  const key = `="${esc(t.key)}"`, score = s.state === 'done' && s.waiting, gap = days(c.today, s.date), wd = part(s.date, {weekday: 'short'}), date = D(s.date).getDate();
  const left = s.end == null ? null : s.end - c.now, open = s.state === 'live';
  const side = open ? left == null ? ['Open', `since ${hm(s.start)}`] : [left > 90 ? `${Math.floor(left / 60)} h ${left % 60} min left` : `${left} min left`, `closes at ${hm(s.end)}`]
   : s.state === 'next' ? [gap === 0 ? 'Today' : gap === 1 ? 'Tomorrow' : gap < 7 ? part(s.date, {weekday: 'long'}) : gap < 14 ? 'Next week' : `In ${Math.round(gap / 7)} weeks`, one ? day(s.date) : `opens at ${hm(s.start)}`]
   : one ? null : ['Done', s.end == null ? day(s.date) : `closed at ${hm(s.end)}`];
  const at = Math.max(0, Math.min(t.sessions.indexOf(s) - 3, t.sessions.length - 7));
  const body = !one ? K.days(t.sessions.slice(at, at + 7).map(y => ({day: part(y.date, {weekday: 'short'}), date: D(y.date).getDate(), state: y.state, on: y === s, attr: `data-ovt-pick="${esc(y.id)}" data-ovt-test${key} aria-label="${esc(says(t, y, c))}"`})))
   : open ? K.timeline({day: wd, date, from: hm(s.start), to: s.end == null ? '' : hm(s.end), pct: s.end == null ? 0 : Math.round(100 * (c.now - s.start) / Math.max(1, s.end - s.start))})
   : s.state === 'next' ? K.columns([['clock', s.end == null ? hm(s.start) : `${hm(s.start)} to ${hm(s.end)}`], ['users', learners(s.learners)]])
   : K.complete(s.submitted === s.learners ? `All ${learners(s.learners)} submitted` : `${s.submitted} of ${learners(s.learners)} submitted`);
  const line = !one ? `${s.date === c.today ? 'Today' : day(s.date)}, ${learners(s.learners)}` : open ? `Today, ${learners(s.learners)}` : s.state === 'next' ? where : `${day(s.date)}, ${hm(s.start)}${s.end == null ? '' : ' to ' + hm(s.end)}`;
  const view = {icon: 'eye', label: 'View test', attr: `data-ovt-view-test${key} aria-haspopup="dialog"`};
  const result = s.state === 'next' ? {slot: {icon: 'cal', text: `First results ${gap === 0 ? 'today' : gap === 1 ? 'tomorrow' : 'on ' + day(s.date)}`}}
   : open ? {status: {text: 'In progress'}, actions: [{label: 'Monitor progress', attr: `data-ovt-watch${key} aria-haspopup="dialog"`}]}
   : score ? {status: {text: `${s.waiting} to score`}, actions: [{label: 'Finish scoring', attr: `data-ovt-score${key}`}]}
   : {status: {text: 'Ready'}, actions: [{label: 'Open results', attr: `data-ovt-results${key}`}]};
  return [testCard(form, where, null, started ? [view] : [{icon: 'trash', iconOnly: true, label: 'Remove test', attr: `data-ovt-remove${key} aria-haspopup="dialog"`}, view], t.title),
   K.card({kind: 'assignment', tone: score ? 'tint' : 'blue', status: open ? {dot: true, text: 'Live now'} : {text: s.state === 'next' ? 'Scheduled' : 'Closed'}, title: name, line, side, body,
    actions: [{label: s.state === 'done' ? 'View session' : 'Edit session', attr: `data-ovt-session="${esc(s.id)}" data-ovt-test${key} aria-haspopup="dialog"`}]}),
   K.card({kind: 'results', tone: score ? 'blue' : 'plain', title: name, body: K.gauge({average: s.state === 'next' ? null : s.average, soFar: open || score, submitted: s.state === 'next' ? 0 : s.submitted, learners: s.learners}), ...result})].join('');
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
 const mean = (points, max) => points.length ? Math.round(100 * points.reduce((a, b) => a + b, 0) / points.length / max) : null;
 /* Averages for a test the Results model doesn't know, per session and so far. waiting: answers still to score. */
 function withResults(t, form, waiting = 0) {
  if (t.average !== undefined) return t;
  const max = window.capOverviewCards.formStats(form).pts || 10, progress = progressOf(t, form, delivery(t, t.delivery)), points = s => Object.values(progress[s.id] || {}).filter(p => p.points).map(p => p.points);
  let left = waiting;
  const sessions = t.sessions.map(s => { const w = s.state === 'done' ? Math.min(left, s.submitted) : 0; left -= w; return {...s, waiting: w, average: mean(points(s), max)}; });
  return {...t, sessions, live: sessions.find(s => s.state === 'live'), next: sessions.find(s => s.state === 'next'), waiting, average: mean(sessions.flatMap(points), max)};
 }

 /* The suggested test of a class: {title, removed: [titles], sessions: kept from a removed test}. */
 const PICKS = 'capOverviewSuggestedV2', library = s => s.replace('English Language Arts', 'English').replace('Natural Sciences & Technology', 'Science');
 const read = key => { try { return JSON.parse(sessionStorage.getItem(key)) || {}; } catch { return {}; } };
 const gkey = g => g.cls + '|' + g.subject, entry = g => read(PICKS)[gkey(g)] || {}, gradeOf = cls => +cls.match(/\d+/)[0];
 // Returns a function that puts the previous suggestion back.
 function setEntry(g, v) {
  const before = sessionStorage.getItem(PICKS) || '{}', write = s => { try { sessionStorage.setItem(PICKS, s); } catch {} };
  write(JSON.stringify({...read(PICKS), [gkey(g)]: {...entry(g), ...v}})); return () => write(before);
 }
 /* A test the educator changed or built for a class. It keeps its own items and settings; the library test stays as it is. */
 const OWN = 'capOverviewOwnTestsV1', own = (g, title) => read(OWN)[gkey(g) + '|' + title];
 const setOwn = (g, form) => { try { sessionStorage.setItem(OWN, JSON.stringify({...read(OWN), [gkey(g) + '|' + form.title]: form})); return true; } catch { return false; } };
 const formFor = (g, title) => own(g, title) || window.capOverviewSuggested({title, grade: gradeOf(g.cls), subject: library(g.subject)});
 /* Up to 20 library tests for a class: its own grade first, then the grades next to it. A test the educator built comes first. */
 function suggestions(g) {
  const grade = gradeOf(g.cls), subject = library(g.subject), far = f => Math.abs(f.grade - grade), seen = new Set();
  const all = [...(window.cogniaAssessmentForms || []), ...(window.cogniaAssessmentTemplates || [])].filter(f => f.subject === subject && far(f) < 3 && (f.questions || []).length && !seen.has(plain(f.title)) && seen.add(plain(f.title)));
  const first = f => f.id === 'ratio-rate-reasoning' ? 0 : 1, built = Object.entries(read(OWN)).filter(([k, f]) => k.startsWith(gkey(g) + '|') && f.built).map(([, f]) => f);
  return [...built, ...all.sort((a, b) => far(a) - far(b) || first(a) - first(b))].slice(0, 20).map(f => own(g, f.title) || f);
 }
 const plain = title => title.toLowerCase().replace(/\b(a|an|the) /g, '');
 /* The educator's own pick, or the first test the class has not had and that was not removed. */
 function suggest(g, tests = []) {
  const {title, removed = []} = entry(g); if (title) return formFor(g, title);
  const list = suggestions(g), had = tests.filter(t => sameClass(t, g)).map(t => plain(t.title));
  return list.find(f => !removed.includes(f.title) && !had.includes(plain(f.title))) || list.find(f => !removed.includes(f.title)) || list[0] || formFor(g, '');
 }

 const X = '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>';
 function dialog(trigger, cls, html) {
  const d = document.createElement('dialog'); d.className = 'dialog ' + cls; d.setAttribute('aria-labelledby', 'ovt-dialog-title'); d.innerHTML = html;
  d.addEventListener('close', () => { d.remove(); if (!document.querySelector('dialog[open]')) trigger?.focus({preventScroll: true}); }, {once: true});
  // Inside the page's theme, so a selected row gets the Overview's accent colour.
  (document.querySelector('.theme-assessments') || document.body).append(d); d.showModal(); return d;
 }
 const head = (title, line) => `<div class="dialog-header"><h2 class="dialog-title" id="ovt-dialog-title">${esc(title)}</h2><button type="button" class="btn btn-ghost btn-icon dialog-close" aria-label="Close">${svg(X)}</button><p class="dialog-description">${esc(line)}</p></div>`;
 const focusOn = selector => [...document.querySelectorAll(selector)].find(b => b.offsetParent)?.focus({preventScroll: true});
 /* Remove a test nobody has started. A new suggestion takes its place, and the dates wait for it. */
 function removeTest(trigger, t, x) {
  const d = dialog(trigger, 'dialog-sm', `${head(`Remove ${t.title}?`, `${t.cls} won't take this test. You get a new suggestion, and the ${t.sessions.length === 1 ? 'date you set is' : 'dates you set are'} kept for it.`)}
   <div class="dialog-footer"><button type="button" class="btn btn-outline btn-lg" data-ovt-keep>Keep test</button><button type="button" class="btn btn-destructive btn-lg" data-ovt-confirm>Remove test</button></div>`);
  d.addEventListener('click', e => {
   if (e.target.closest('[data-ovt-keep]')) d.close();
   if (!e.target.closest('[data-ovt-confirm]')) return;
   d.close(); const undoPick = setEntry(t, {title: '', removed: [...(entry(t).removed || []), t.title], sessions: t.sessions.map(({id, name, date, start, end, learners, recipients}) => ({id, name, date, start, end, learners, recipients}))});
   show({plan: true}); const undo = x.onRemove(t); focusOn('[data-ovt-edit-test]');
   toast(`${t.title} is removed.`, () => { undoPick(); show({key: t.key}); undo(); });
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
  window.capOverviewAssign?.({trigger, delivery: made, edit: {session, progress}, title: 'Edit assignment for ' + t.cls, stamp, form, roster: {cls: t.cls, learners: roster}, onDone: r => onSave(sessionsFrom(r.delivery, t.sessions), r.delivery)});
 }
 /* Saved sessions back in this file's shape, keeping what learners already submitted. */
 function sessionsFrom(delivery, before = []) {
  const m = v => v ? +v.slice(11, 13) * 60 + +v.slice(14, 16) : 0;
  return (delivery?.sessions || []).filter(s => /^\d{4}-\d{2}-\d{2}T\d/.test(s.opens || '')).map(s => ({id: s.id, name: s.name, date: s.opens.slice(0, 10), start: m(s.opens), end: s.due && s.due.slice(0, 10) === s.opens.slice(0, 10) ? m(s.due) : null, learners: s.recipients?.length || 0, recipients: s.recipients, instructions: s.instructions, ...(s.kept != null && {kept: s.kept}), submitted: Math.min(before.find(x => x.id === s.id)?.submitted || 0, s.recipients?.length || 0)}));
 }
 /* Assign a suggested test. done(result, form) adds it to the tests; the cards then show it. */
 function assign(trigger, g, form, roster, done) {
  const stamp = `overview:${gkey(g)}:${form.title}`, kept = entry(g).sessions, n = roster.length;
  const made = kept?.length && kept.reduce((a, s) => a + s.learners, 0) === n ? {...delivery({key: '', title: form.title, sessions: kept.map((s, i) => ({...s, n: i + 1}))}), presetAt: stamp} : undefined;
  window.capOverviewAssign?.({trigger, delivery: made, title: 'Assign to ' + g.cls, stamp, form, roster: {cls: g.cls, learners: roster}, onDone: r => { setEntry(g, {title: '', sessions: null}); show({key: done(r)}); window.dispatchEvent(new Event('capoverviewtests')); }});
 }
 /* A new session for the learners who didn't submit. done(sessions) saves them after the ones that already ran. */
 function assignMissing(trigger, t, form, done) {
  const names = (window.capOverviewRoster?.(t.cls, t.learners) || []).slice(t.submitted - t.learners);
  window.capOverviewAssign?.({trigger, title: 'Assign new session', stamp: 'missing:' + t.key, form, roster: {cls: 'Not submitted, ' + t.cls, learners: names},
   onDone: r => { const old = delivery(t, t.delivery), n = old.sessions.length; done({...old, sessions: [...old.sessions, ...r.delivery.sessions.map((s, i) => ({...s, id: 'session-' + (n + i + 1), name: 'Session ' + (n + i + 1)}))]}); }});
 }
 /* The test booklet: choose and change a suggested test, or look at an assigned one. */
 function openBooklet(trigger, g, x, t) {
  const current = t ? x.formOf(t) : suggest(g, x.tests);
  window.capTestBooklet?.({trigger, cls: g.cls, subject: library(g.subject), current: current.title, tests: t ? [current] : suggestions(g), readOnly: !!t, pool: pool(g), formFor: title => formFor(g, title),
   onPick: title => { setEntry(g, {title}); x.refresh(); }, onEdit: form => { if (!setOwn(g, form)) return false; setEntry(g, {title: form.title}); x.refresh(); return true; }});
 }
 /* Items to add: every item of the library tests for this class. */
 const pool = g => { const seen = new Set(); return suggestions(g).flatMap(f => (f.questions || []).map(q => ({...q, standard: q.standard || f.standard, grade: f.grade}))).filter(q => !seen.has(q.stem) && seen.add(q.stem)); };
 /* What a click on a card, a row, a session or a calendar entry does. x: {tests, c, none, learnersOf(group), formOf, select(group),
    refresh, onSave(test, sessions, delivery), onRemove(test) returning undo, onAssign(group, form, result) returning the new key,
    results(test, tab), score(button, test)}. */
 function act(e, x) {
  const m = e.target.closest('[data-ovt-more]'); if (m) { toggleMore(m); return true; }
  const b = e.target.closest('button'), d = b?.dataset || {}, test = k => x.tests.find(y => y.key === k), group = v => { const [cls, subject] = v.split('|'); return {cls, subject}; };
  const go = (t, session, focus) => { show({key: t.key, session}); x.select(t); if (focus) focusOn(focus); toCards(); };
  const q = v => CSS.escape(v);
  if (!b) { const row = e.target.closest('[data-ovt-row]'), t = row && test(row.dataset.ovtRow); if (!t) return false; go(t); return true; }
  if (d.ovtPick) { const t = test(d.ovtTest), where = b.closest('.ovg-days') ? '.ovg-days ' : b.closest('.ovt-pop') ? '' : '.ovt '; go(t, d.ovtPick, b.closest('.ovt-pop') ? `[data-ovt-more="${q(t.key)}"]` : `${where}[data-ovt-pick="${q(d.ovtPick)}"][data-ovt-test="${q(t.key)}"]`); }
  else if (d.ovtShow) go(test(d.ovtShow), undefined, `[data-ovt-show="${q(d.ovtShow)}"]`);
  else if ('ovtPlan' in d) { show({plan: true}); x.select(x.none[0]); focusOn('[data-ovt-edit-test]'); toCards(); }
  else if (d.ovtEditTest) openBooklet(b, group(d.ovtEditTest), x);
  else if (d.ovtViewTest) openBooklet(b, test(d.ovtViewTest), x, test(d.ovtViewTest));
  else if (d.ovtRemove) removeTest(b, test(d.ovtRemove), x);
  else if (d.ovtAssign) { const g = group(d.ovtAssign), form = suggest(g, x.tests), n = x.learnersOf(g), names = window.capOverviewRoster?.(g.cls, n) || []; assign(b, g, form, names, r => x.onAssign(g, form, r, names.length)); }
  else if (d.ovtSession) { const t = test(d.ovtTest); edit({test: t, session: d.ovtSession, trigger: b, form: x.formOf(t), saved: t.delivery, onSave: (sessions, made) => x.onSave(t, sessions, made)}); }
  else if (d.ovtScore) x.score(b, test(d.ovtScore));
  else if (d.ovtResults) x.results(test(d.ovtResults), '');
  else if (d.ovtNext) { const t = test(d.ovtNext), [step] = nextStep(t); if (step === 'score') x.score(b, t); else if (step === 'insights') x.results(t, 'insights'); else assignMissing(b, t, x.formOf(t), made => x.onSave(t, sessionsFrom(made, t.sessions), made)); }
  else if (d.ovtWatch) {
   const t = test(d.ovtWatch), s = t.live, f = x.formOf(t), left = s.end == null ? 0 : s.end - x.c.now;
   window.capProgressDialog?.(b, {id: t.key, title: t.title, cls: t.cls, subject: t.subject, date: s.date, start: s.start, end: s.end, left: left <= 120 ? left : 0, learners: s.learners, submitted: s.submitted || 0, tests: 1, items: (f.questions || []).length, standard: t.standard || f.standard});
  } else return false;
  return true;
 }
 /* The cards may be above the window after a choice far down the list. */
 function toCards() { const h = [...document.querySelectorAll('.ovg-head')].find(y => y.offsetParent); if (h && h.getBoundingClientRect().top < 0) h.scrollIntoView({block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); }
 /* The plus button lists a test's other sessions: on hover with a mouse, and on click or tap, which keeps the list open. */
 let more = null, pinned = false, leaving = 0;
 function showMore(wrap) {
  clearTimeout(leaving); if (wrap === more) return;
  const set = (w, on) => { w.querySelector('.ovt-pop').hidden = !on; w.querySelector('[data-ovt-more]').setAttribute('aria-expanded', on); };
  if (more) set(more, false); if (wrap) set(wrap, true); more = wrap; pinned = false;
 }
 function toggleMore(button) { const wrap = button.closest('.ovt-more'); if (wrap === more && pinned) return showMore(null); showMore(wrap); pinned = true; }
 document.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return; const wrap = e.target.closest('.ovt-more');
  if (wrap) { if (!more || !pinned || wrap === more) showMore(wrap); } else if (more && !pinned) { clearTimeout(leaving); leaving = setTimeout(() => showMore(null), 200); }
 });
 document.addEventListener('click', e => { if (more && (!e.target.closest('.ovt-more') || e.target.closest('.ovt-pop .ovt-session'))) showMore(null); });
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
 /* A test built in Assessment Builder for a class comes back as that class's test, ready to assign. */
 const BUILT = 'capOverviewBuiltV1';
 function takeBuilt() {
  let b = null; try { b = JSON.parse(sessionStorage.getItem(BUILT)); sessionStorage.removeItem(BUILT); } catch {}
  if (!b?.form) return null;
  const g = {cls: b.cls, subject: b.subject}; setOwn(g, {...b.form, built: true}); setEntry(g, {title: b.form.title}); show({plan: true});
  setTimeout(() => toast('Test saved. It is ready to assign.'), 400); return g;
 }
 window.capOverviewTests = {prepare: (list, c) => list.map(t => prepare(t, c)).sort(order), withResults, board, act, delivery, sessionsFrom, formFor, clearShown: () => show({}), takeBuilt};
})();
