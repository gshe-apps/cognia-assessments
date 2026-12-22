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

 /* One session as a block: name and learners, then its date and time. Past three, the last block stands for the rest. */
 function block(t, list, c) {
  const s = list.find(x => x.state === 'live') || list[0], many = list.length > 1, last = list.at(-1);
  const name = many ? `Sessions ${list[0].n} to ${last.n}` : /^Session \d+$/.test(s.name || '') || !s.name ? `Session ${s.n}` : s.name;
  const live = s.state === 'live', n = sum(list, 'learners'), count = live ? `${s.submitted || 0} of ${s.learners}` : n;
  const when = many ? `${list[0].date.slice(0, 7) === last.date.slice(0, 7) ? D(list[0].date).getDate() : D(list[0].date).getDate() + ' ' + part(list[0].date, {month: 'short'})} to ${D(last.date).getDate()} ${part(last.date, {month: 'short'})}` : `${s.date === c.today ? 'Today' : day(s.date)}, ${hm(s.start)}`;
  const label = `${t.title}, ${name}, ${when}, ${live ? count + ' submitted, live now' : list.every(x => x.state === 'done') ? sum(list, 'submitted') + ' of ' + n + ' submitted' : learners(n)}`;
  return `<li><button type="button" class="card ${live ? 'card-themed-solid ' : ''}ovt-session" data-ovt-session="${esc(s.id)}" data-ovt-test="${esc(t.key)}" aria-label="${esc(label)}"><span class="ovt-session-top text-body-small text-muted-foreground"><span>${esc(name)}</span><span class="ovt-count">${svg(I.users)}${count}</span></span><span class="text-body-small font-semibold">${when}</span></button></li>`;
 }
 function row(t, c) {
  const [title, line, live] = status(t, c), s = t.sessions, shown = s.length > 3 ? [[s[0]], [s[1]], s.slice(2)] : s.map(x => [x]);
  return `<li class="card ovt-row" data-state="${t.state}"><div class="ovt-name"><h3 class="text-body-base font-semibold">${esc(t.title)}</h3><p class="text-body-small text-muted-foreground">${esc(t.cls)} ${esc(t.subject)}</p></div>
   <ul class="ovt-sessions" role="list" aria-label="Sessions">${shown.map(l => block(t, l, c)).join('')}</ul>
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
  const K = window.capOverviewCards, live = t.live, n = t.sessions.length, last = t.sessions.at(-1), got = `${t.submitted} of ${t.learners}`;
  const segs = t.sessions.slice(0, 3).map((s, i) => { const rest = i === 2 && n > 3 ? t.sessions.slice(2) : [s];
   return {pct: s.state === 'done' ? 100 : s.state === 'live' ? Math.round(100 * (s.submitted || 0) / Math.max(1, s.learners)) : 0, title: rest.length > 1 ? `${rest.length} more` : s.date === c.today ? 'Today' : day(s.date), line: s.state === 'next' ? learners(sum(rest, 'learners')) : `${sum(rest, 'submitted')} of ${sum(rest, 'learners')}`}; });
  const edit = {label: 'Edit sessions', attr: `data-ovt-session="${esc((live || t.next || last).id)}" data-ovt-test="${esc(t.key)}" aria-haspopup="dialog"`};
  const where = `${n === 1 ? '1 session' : n + ' sessions'} for ${t.cls}`;
  return [
   K.card({kind: 'test', title: t.title, line: `${t.cls} ${t.subject}`, body: K.testStats(form), action: {icon: 'eye', label: 'Preview test', attr: `data-ovt-preview="${esc(t.key)}" aria-haspopup="dialog"`}}),
   K.card({kind: 'assignment', tone: 'blue', status: live ? {dot: true, text: 'Live now'} : {ok: true, text: 'Scheduled'}, title: live ? `${got} submitted` : starts(t.next, c), line: where, body: K.segments(segs),
    action: live ? [edit, {label: 'Watch live', attr: `data-ovt-watch="${esc(t.key)}" aria-haspopup="dialog"`}] : {...edit, icon: 'cal'}}),
   K.card({kind: 'results', tone: 'plain', status: live ? {text: 'Filling in'} : null, title: live ? 'Results are coming in' : `First results on ${day(t.next.date)}`,
    line: live ? last.state === 'live' ? 'Class results open when this session closes.' : `Class results open after ${day(last.date)}.` : 'They appear here as learners submit.', body: K.peek(live ? got : '')})
  ].join('');
 }

 /* A test as Assign & Schedule saves it. Learners of each session come from the saved delivery, or are dealt out in class
    order for the sample tests. */
 function delivery(t, saved) {
  const stored = s => saved?.sessions?.find(x => x.id === s.id), at = (s, m) => m == null ? '' : `${s.date}T${hm(m)}`;
  let from = 0;
  const sessions = t.sessions.map(s => {
   const ids = stored(s)?.recipients || s.recipients || Array.from({length: s.learners}, (_, i) => 'pre:' + (from + i)); from += s.learners;
   return {...stored(s), id: s.id, name: s.name || 'Session ' + s.n, instructions: s.instructions || '', opens: at(s, s.start), due: at(s, s.end), scheduleFields: {date: s.date, start: hm(s.start), end: s.end == null ? '' : hm(s.end)}, customRecipients: true, recipients: ids};
  });
  return {attempts: '1', time: 'None', accommodations: false, ...saved, allocationVersion: 1, classId: 'pre', classIds: ['pre'], recipients: sessions.flatMap(s => s.recipients), presetAt: 'assigned:' + t.key, blankSchedule: true, sessions};
 }
 /* Open the assigned test on one session. The progress beside each name is sample
    data: who submitted, what waits for scoring, and points earned. */
 function edit({test: t, session, trigger, form, saved, onSave}) {
  const roster = window.capOverviewRoster?.(t.cls, t.learners) || [], stamp = 'assigned:' + t.key, made = delivery(t, saved), stats = window.capOverviewCards.formStats(form), max = stats.pts || 10, progress = {};
  t.sessions.forEach((s, k) => {
   if (s.state === 'next') return;
   const ids = made.sessions[k].recipients, missing = Math.max(0, ids.length - (s.submitted || 0)), waiting = stats.written ? Math.min(2, ids.length - missing) : 0;
   progress[s.id] = Object.fromEntries(ids.map((id, i) => [id, i < missing ? {state: 'ns', text: 'Not submitted'} : i < missing + waiting ? {state: 'score', text: 'To score'} : {state: 'done', text: `${Math.max(1, max - (i * 5) % Math.ceil(max / 2 + 1))} of ${max} points`}]));
  });
  window.capOverviewAssign?.({trigger, delivery: made, edit: {session, progress}, title: 'Edit assignment for ' + t.cls, stamp, form: {title: form.title, grade: form.grade, subject: form.subject}, roster: {cls: t.cls, learners: roster}, onDone: r => onSave(sessionsFrom(r.delivery, t.sessions), r.delivery)});
 }
 /* Saved sessions back in this file's shape, keeping what learners already submitted. */
 function sessionsFrom(delivery, before = []) {
  const m = v => v ? +v.slice(11, 13) * 60 + +v.slice(14, 16) : 0;
  return (delivery?.sessions || []).filter(s => /^\d{4}-\d{2}-\d{2}T\d/.test(s.opens || '')).map(s => ({id: s.id, name: s.name, date: s.opens.slice(0, 10), start: m(s.opens), end: s.due && s.due.slice(0, 10) === s.opens.slice(0, 10) ? m(s.due) : null, learners: s.recipients?.length || 0, recipients: s.recipients, instructions: s.instructions, submitted: Math.min(before.find(x => x.id === s.id)?.submitted || 0, s.recipients?.length || 0)}));
 }
 /* What a click on a card, a row, a session block or a calendar entry opens. x: {tests, c, formOf, onSave, plan, results}. */
 function act(e, x) {
  const b = e.target.closest('[data-ovt-session], [data-ovt-open], [data-ovt-watch], [data-ovt-preview], [data-ovt-plan]'); if (!b) return false;
  const d = b.dataset, t = x.tests.find(y => y.key === (d.ovtTest || d.ovtOpen || d.ovtWatch || d.ovtPreview));
  if ('ovtPlan' in d) x.plan(b);
  else if (!t) return false;
  else if (d.ovtPreview || (d.ovtOpen && t.state === 'next')) {
   const f = x.formOf(t);
   window.capOverviewAssign?.({trigger: b, review: 'only', title: t.title, stamp: 'assigned:' + t.key, form: {title: f.title, grade: f.grade, subject: f.subject}});
  } else if (t.state === 'done') x.results(t);
  else if (d.ovtSession) edit({test: t, session: d.ovtSession, trigger: b, form: x.formOf(t), saved: t.delivery, onSave: (sessions, made) => x.onSave(t, sessions, made)});
  else {
   const s = t.live, f = x.formOf(t), left = s.end == null ? 0 : s.end - x.c.now;
   window.capProgressDialog?.(b, {id: t.key, title: t.title, cls: t.cls, subject: t.subject, date: s.date, start: s.start, end: s.end, left: left <= 120 ? left : 0, learners: s.learners, submitted: s.submitted || 0, tests: 1, items: (f.questions || []).length, standard: t.standard || f.standard});
  }
  return true;
 }
 /* The host redraws after a switch or a week step, and keeps focus on the control that was used. */
 document.addEventListener('click', e => {
  const v = e.target.closest('[data-ovt-view]'), w = e.target.closest('[data-ovt-week]'); if (!v && !w) return;
  if (v) { try { sessionStorage.setItem(VIEW, v.dataset.ovtView); } catch {} week = null; }
  else week = D(w.dataset.ovtWeek);
  window.dispatchEvent(new Event('capoverviewtests'));
  [...document.querySelectorAll(v ? `[data-ovt-view="${v.dataset.ovtView}"]` : `[data-ovt-step="${w.dataset.ovtStep}"]`)].find(b => b.offsetParent)?.focus({preventScroll: true});
 });
 window.capOverviewTests = {prepare: (list, c) => list.map(t => prepare(t, c)).sort(order), section, cards, act, delivery, sessionsFrom};
})();
