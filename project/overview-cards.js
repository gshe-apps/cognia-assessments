/* 22 Dec 2026: the three Overview cards (Test, Assignment, Results) for every stage, from the first visit to everyday use.
   The cards never retire or change place; only their contents grow. One card at a time is blue, the one to look at first:
   a live session, then answers to score, then the next test. CAP-T01 draws the class view (first, scheduled, live, closed)
   and overview-returning.js draws the all-classes view (everyday, caught) with the same card builder. */
(() => {
 const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
 const I = {
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M8 17v-3M13 17V9M18 17v-6"/>',
  cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
  pulse: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
  score: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', right: '<path d="m9 18 6-6-6-6"/>', arrow: '<path d="M5 12h14m-7-7 7 7-7 7"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  award: '<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>'
 };
 const STAGES = [['first', 'First visit'], ['scheduled', 'Scheduled'], ['live', 'Session live'], ['closed', 'Session closed'], ['everyday', 'Everyday use'], ['caught', 'All caught up']];
 const LABEL = {test: [I.book, 'Test'], assignment: [I.users, 'Assignment'], results: [I.chart, 'Results']};
 const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

 /* One card: label and status on top, content, one full-width action. tone: blue (look here first), tint or plain (white). */
 function card({kind, tone = 'tint', status, title, pair, line, body = '', action}) {
  const [icon, label] = LABEL[kind], blue = tone === 'blue';
  const surface = blue ? 'card-themed-solid' : tone === 'tint' ? 'card-themed' : '';
  const badge = status ? `<span class="badge ${blue ? 'badge-theme-light' : 'badge-secondary'}${status.dot ? ' badge-dot' : ''} ovg-status">${status.ok ? svg(I.check) : ''}${esc(status.text)}</span>` : '';
  const head = title || pair ? `<div class="ovg-intro"><h3 class="text-body-base font-semibold ovg-title${pair ? ' ovg-pair' : ''}">${pair ? pair.map(x => `<span>${esc(x)}</span>`).join('') : esc(title)}</h3>${line ? `<p class="text-body-small text-muted-foreground">${esc(line)}</p>` : ''}</div>` : '';
  const cls = `btn ${blue ? 'btn-inverse' : 'btn-tinted'} btn-lg ovg-btn`;
  const act = !action ? '' : action.href
   ? `<a class="${cls}" href="${esc(action.href)}" ${action.attr || ''}>${svg(I[action.icon])}${esc(action.label)}</a>`
   : `<button type="button" class="${cls}" ${action.attr || ''}>${svg(I[action.icon])}${esc(action.label)}</button>`;
  return `<li class="card ${surface} ovg-card" data-ov-card="${kind}"><div class="card-content ovg-body"><p class="ovg-label text-body-small font-semibold">${svg(icon)}${label}${badge}</p>${head}${body}${act}</div></li>`;
 }
 const facts = list => `<div class="ovg-facts">${list.map(([v, l]) => `<p><span class="text-heading">${esc(v)}</span><span class="text-body-small text-muted-foreground">${esc(l)}</span></p>`).join('')}</div>`;
 const bar = (pct, blue, label) => `<div class="progress ${blue ? 'progress-inverse' : 'progress-accent'}" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" style="--value: ${pct}%"><div class="progress-indicator"></div></div>`;
 const row = ({lead, icon, title, line, href, attr = ''}) => {
  const inner = `<span class="ovg-lead text-body-base font-semibold" aria-hidden="true">${icon ? svg(I[icon]) : esc(lead)}</span><span class="ovg-row-copy"><span class="text-body-small font-semibold">${lead ? `<span class="sr-only">${esc(lead)} </span>` : ''}${esc(title)}</span><span class="text-body-small text-muted-foreground">${esc(line)}</span></span>${svg(I.right)}`;
  return `<li>${href ? `<a class="ovg-item" href="${esc(href)}" ${attr}>${inner}</a>` : `<button type="button" class="ovg-item" ${attr}>${inner}</button>`}</li>`;
 };
 const rows = list => `<ul class="ovg-items" role="list">${list.map(row).join('')}</ul>`;
 const quiet = (icon, title, line) => `<div class="ovg-empty"><span class="icon-chip ovg-empty-icon">${svg(I[icon])}</span><p class="text-body-base font-semibold">${esc(title)}</p><p class="text-body-small">${esc(line)}</p></div>`;
 function formStats(f) {
  const qs = f?.questions || f?.items || [], pts = qs.reduce((t, q) => t + (q.marks || 1), 0);
  return {n: qs.length, pts, min: f?.minutes || Math.max(5, Math.round(pts * 1.25)), written: qs.filter(q => /extended/i.test(q.type || '')).length};
 }
 function testStats(f) {
  const s = formStats(f);
  return `<ul class="ovg-stats text-body-base" role="list"><li>${svg(I.file)}${plural(s.n, 'item')}</li><li>${svg(I.clock)}${s.min} min</li><li>${svg(I.award)}${plural(s.pts, 'point')}</li></ul>`;
 }
 /* What Results will hold: outlines before the first submission, then filling in. */
 const peek = submitted => `<div class="ov-start-peek ovg-peek${submitted ? ' is-filling' : ''}"${submitted ? '' : ' aria-hidden="true"'}><div class="ov-start-peek-tile"><span class="text-body-small font-semibold ov-start-peek-label">Submitted</span>${submitted ? `<span class="text-heading">${esc(submitted)}</span>` : '<span class="ov-start-peek-sub"><span class="ov-start-peek-ring"></span><span class="ov-start-peek-lines"><i></i><i></i></span></span>'}</div><div class="ov-start-peek-tile" aria-hidden="true"><span class="text-body-small font-semibold ov-start-peek-label">Points earned</span><span class="ov-start-peek-bars"><i></i><i></i><i></i><i></i><i></i><i></i></span></div></div>`;

 /* The class view. x: {stage, cls, n, form, a, next, extra, pending, waits} (see CAP-T01). */
 function classCards(x) {
  const {stage, cls, n, form, a, next, extra} = x, who = [cls, plural(n, 'learner')];
  const day = (v, o = {weekday: 'short', day: 'numeric', month: 'short'}) => v ? new Intl.DateTimeFormat('en-GB', o).format(new Date(v.slice(0, 10) + 'T12:00:00')) : '';
  const preview = {icon: 'eye', label: 'Preview test', attr: 'data-ov-preview aria-haspopup="dialog"'};
  if (stage === 'first') return [
   card({kind: 'test', status: {text: 'Suggested'}, title: form.title, line: form.description || x.summary, body: testStats(form), action: preview}),
   card({kind: 'assignment', tone: 'blue', pair: who, body: quiet('cal', 'No sessions yet', `Pick a day and time for ${cls}.`), action: {icon: 'cal', label: 'Schedule assignment', attr: 'data-ov-assign aria-haspopup="dialog"'}}),
   card({kind: 'results', tone: 'plain', title: 'See your results', line: `Once ${cls} submits, you'll see:`, body: peek()})];

  const list = x.sessions, now = Date.now(), at = v => v ? new Date(v).getTime() : 0, first = list[0], last = list[list.length - 1];
  const got = Math.round(n * 14 / 24), handed = Math.max(1, n - 2);
  const assigned = line => card({kind: 'test', status: {ok: true, text: 'Assigned'}, title: a.title, line, body: testStats(form), action: preview});
  if (stage === 'scheduled') {
   const closed = list.filter(s => at(s.due || s.opens) < now).length, up = list.find(s => at(s.opens) >= now) || first;
   const sameDay = first.due && first.opens && first.due.slice(0, 10) === first.opens.slice(0, 10);
   const range = list.length > 1 ? `${day(first.opens, first.opens.slice(0, 7) === last.opens.slice(0, 7) ? {day: 'numeric'} : {day: 'numeric', month: 'short'})} – ${day(last.opens, {day: 'numeric', month: 'short'})}` : day(first.opens);
   return [assigned(`${cls} takes this ${list.length > 1 ? 'from' : 'on'} ${day(first.opens)}.`),
    card({kind: 'assignment', tone: 'blue', status: {ok: true, text: 'Scheduled'}, pair: who,
     body: facts([[list.length, list.length === 1 ? 'session' : 'sessions'], [range, list.length > 1 ? `next opens ${day(up.opens)}, ${up.opens.slice(11, 16)}` : first.opens.slice(11, 16) + (sameDay ? ' – ' + first.due.slice(11, 16) : '')]])
      + bar(Math.round(100 * closed / list.length), true, `${closed} of ${plural(list.length, 'session')} done`),
     action: {icon: 'cal', label: 'View in calendar', attr: 'data-ov-view-scheduled'}}),
    card({kind: 'results', tone: 'plain', title: `First results on ${day(first.opens)}`, line: 'They appear here as learners submit.', body: peek()})];
  }
  if (stage === 'live') {
   const open = list.find(s => at(s.opens) <= now && (s.noLimit || at(s.due) > now)) || first, left = Math.round((at(open.due) - now) / 6e4);
   return [assigned(`${cls} is taking this now.`),
    card({kind: 'assignment', tone: 'blue', status: {dot: true, text: 'Live now'}, pair: who,
     body: facts([[`${got} of ${n}`, 'submitted'], open.noLimit || !open.due ? ['Open', 'no closing time'] : left > 120 ? [day(open.due), `closes at ${open.due.slice(11, 16)}`] : [`${Math.max(1, left)} min`, 'until it closes']])
      + bar(Math.round(100 * got / n), true, `${got} of ${n} learners submitted`),
     action: {icon: 'pulse', label: 'Watch live', attr: 'data-ov-watch aria-haspopup="dialog"'}}),
    card({kind: 'results', tone: 'plain', status: {text: 'Filling in'}, title: `${plural(got, 'learner')} submitted`, line: x.waits ? 'Written answers wait here for you to score.' : 'Every answer is scored for you.', body: peek(`${got} of ${n}`)})];
  }
  const p = x.pending, missing = n - handed;
  return [
   extra.next ? card({kind: 'test', status: {ok: true, text: 'Assigned'}, title: extra.next.title, line: `${cls} takes this on ${day(extra.next.opens)}.`, body: testStats(next), action: {...preview, attr: 'data-ov-preview-next aria-haspopup="dialog"'}})
    : card({kind: 'test', tone: p ? 'tint' : 'blue', status: {text: 'Up next'}, title: next.title, line: p ? `${cls} has not taken this yet.` : 'Nothing is waiting. Ready for the next test?', body: testStats(next), action: {...preview, attr: 'data-ov-preview-next aria-haspopup="dialog"'}}),
   card({kind: 'assignment', status: extra.follow ? {ok: true, text: 'Scheduled'} : {text: 'Closed'}, pair: who,
    body: facts([[`${handed} of ${n}`, 'submitted'], extra.follow ? [day(extra.follow.opens), `new session for ${missing}`] : [missing, 'not submitted']]) + bar(Math.round(100 * handed / n), false, `${handed} of ${n} learners submitted`),
    action: extra.follow ? {icon: 'cal', label: 'View in calendar', attr: 'data-ov-view-follow'} : {icon: 'cal', label: 'Assign new session', attr: 'data-ov-assign-missing aria-haspopup="dialog"'}}),
   card({kind: 'results', tone: p ? 'blue' : 'tint', status: p ? {text: `${p} to score`} : {ok: true, text: 'All scored'}, title: a.title,
    body: facts([[`${handed - p} of ${handed}`, 'fully scored'], ...(p ? [[p, p === 1 ? 'written answer' : 'written answers']] : [])]) + bar(Math.round(100 * (handed - p) / handed), !!p, `${handed - p} of ${handed} fully scored`),
    action: p ? {icon: 'score', label: `Score ${plural(p, 'answer')}`, href: `CAP-T15-ScoreResponse.dc.html?${new URLSearchParams({assessment: form.id, class: cls})}`} : {icon: 'arrow', label: 'Open results', attr: 'data-ov-open-results'}})];
 }
 window.capOverviewCards = {STAGES, card, rows, quiet, testStats, formStats, classCards, plural};
})();
