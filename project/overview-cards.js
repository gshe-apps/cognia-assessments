/* 22 Dec 2026: the three Overview cards (Test, Assignment, Results) for every stage, from the first visit to everyday use.
   The cards never retire or change place; only their contents grow. One card at a time is blue, the one to look at first:
   a live session, then new results, then the next test. CAP-T01 (new user) and overview-returning.js (existing user) use the
   same builder; cards for a live or scheduled test are in overview-tests.js, with the list underneath. */
(() => {
 const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
 const I = {
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M8 17v-3M13 17V9M18 17v-6"/>',
  cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', arrow: '<path d="M5 12h14m-7-7 7 7-7 7"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
  trash: '<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  award: '<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>'
 };
 const STAGES = [['first', 'First visit'], ['scheduled', 'Scheduled'], ['live', 'Session live'], ['closed', 'Session closed'], ['everyday', 'Everyday use'], ['caught', 'All caught up']];
 const LABEL = {test: [I.book, 'Test'], assignment: [I.users, 'Assignment'], results: [I.chart, 'Results']};
 const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

 /* One card: label and status on top, content, one full-width action. tone: blue (look here first), tint or plain (white).
    join: this card continues the one before it, the Assignment of that very test. The two touch, with an arrow between. */
 function card({kind, tone = 'tint', status, title, pair, line, note, body = '', action, join}) {
  const [icon, label] = LABEL[kind], blue = tone === 'blue';
  const surface = blue ? 'card-themed-solid' : tone === 'tint' ? 'card-themed' : '';
  const badge = status ? `<span class="badge ${blue ? 'badge-theme-light' : 'badge-secondary'}${status.dot ? ' badge-dot' : ''} ovg-status">${status.ok ? svg(I.check) : ''}${esc(status.text)}</span>` : '';
  const head = title || pair ? `<div class="ovg-intro"><h3 class="text-body-base font-semibold ovg-title${pair ? ' ovg-pair' : ''}">${pair ? pair.map(x => `<span>${esc(x)}</span>`).join('') : esc(title)}</h3>${[line, note].filter(Boolean).map(l => `<p class="text-body-small text-muted-foreground">${esc(l)}</p>`).join('')}</div>` : '';
  // Two actions share the row; on the blue card the last one is the main one. An iconOnly action is a small square.
  const button = (a, main) => { const cls = `btn ${blue && main ? 'btn-inverse' : 'btn-tinted'} btn-lg ovg-btn${a.iconOnly ? ' btn-icon' : ''}`, inner = `${a.icon ? svg(I[a.icon]) : ''}${a.iconOnly ? `<span class="sr-only">${esc(a.label)}</span>` : esc(a.label)}`;
   return a.href ? `<a class="${cls}" href="${esc(a.href)}" ${a.attr || ''}>${inner}</a>` : `<button type="button" class="${cls}" ${a.attr || ''}>${inner}</button>`; };
  const act = !action ? '' : Array.isArray(action) ? `<div class="ovg-actions${action[0].iconOnly ? ' has-icon' : ''}">${action.map((a, i) => button(a, i === action.length - 1)).join('')}</div>` : button(action, true);
  return `<li class="card ${surface} ovg-card${join ? ' ovg-joined' : ''}" data-ov-card="${kind}">${join ? `<span class="ovg-join" aria-hidden="true">${svg(I.arrow)}</span>` : ''}<div class="card-content ovg-body"><p class="ovg-label text-body-small font-semibold">${svg(icon)}${label}${badge}</p>${head}${body}${act}</div></li>`;
 }
 const facts = list => `<div class="ovg-facts">${list.map(([v, l]) => `<p><span class="text-heading">${esc(v)}</span><span class="text-body-small text-muted-foreground">${esc(l)}</span></p>`).join('')}</div>`;
 const bar = (pct, blue, label) => `<div class="progress ${blue ? 'progress-inverse' : 'progress-accent'}" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" style="--value: ${pct}%"><div class="progress-indicator"></div></div>`;
 /* One bar per session, with its day and learners underneath. */
 const segments = list => `<ul class="ovg-segments" role="list">${list.map(s => `<li><span class="ovg-segment" aria-hidden="true"><span style="inline-size:${s.pct}%"></span></span><span class="text-body-small font-semibold">${esc(s.title)}</span><span class="text-body-small">${esc(s.line)}</span></li>`).join('')}</ul>`;
 const quiet = (icon, title, line) => `<div class="ovg-empty"><span class="icon-chip ovg-empty-icon">${svg(I[icon])}</span><p class="text-body-base font-semibold">${esc(title)}</p><p class="text-body-small">${esc(line)}</p></div>`;
 function formStats(f) {
  const qs = f?.questions || f?.items || [], pts = qs.reduce((t, q) => t + (q.marks || 1), 0);
  return {n: qs.length, pts, min: f?.minutes || Math.max(5, Math.round(pts * 1.25)), written: qs.filter(q => /extended/i.test(q.type || '')).length};
 }
 function testStats(f) {
  const s = formStats(f);
  return `<ul class="ovg-stats text-body-base" role="list"><li>${svg(I.file)}${plural(s.n, 'item')}</li><li>${svg(I.clock)}${s.min} min</li><li>${svg(I.award)}${plural(s.pts, 'point')}</li></ul>`;
 }
 /* What Results will hold: outlines before the first submission, then filling in, then how many learners earned how many
    points (bins, fewest points first). */
 const peek = (submitted, bins) => `<div class="ov-start-peek ovg-peek${submitted ? ' is-filling' : ''}"${submitted ? '' : ' aria-hidden="true"'}><div class="ov-start-peek-tile"><span class="text-body-small font-semibold ov-start-peek-label">Submitted</span>${submitted ? `<span class="text-heading">${esc(submitted)}</span>` : '<span class="ov-start-peek-sub"><span class="ov-start-peek-ring"></span><span class="ov-start-peek-lines"><i></i><i></i></span></span>'}</div><div class="ov-start-peek-tile"${bins ? '' : ' aria-hidden="true"'}><span class="text-body-small font-semibold ov-start-peek-label">Points earned</span><span class="ov-start-peek-bars"${bins ? ` role="img" aria-label="Learners from fewest to most points: ${bins.join(', ')}"` : ''}>${bins ? bins.map(v => `<i style="block-size:${Math.max(6, Math.round(100 * v / Math.max(...bins)))}%"></i>`).join('') : '<i></i>'.repeat(6)}</span></div></div>`;
 /* Results of a finished test: r is {average, missed, submitted, learners, scored, bins}. The same card and tiles as before
    the first submission, now with the class's own numbers. */
 const resultsCard = (t, r, {tone = 'plain', attr}) => { const ready = r.scored === r.submitted;
  return card({kind: 'results', tone, status: ready ? {ok: true, text: 'Ready'} : {text: 'Filling in'}, title: `Average ${r.average}%${ready ? '' : ' so far'}`, line: `${t.title}, ${t.cls}`, note: ready ? r.missed : `Based on ${r.scored} of ${r.submitted} submitted tests.`,
   body: peek(`${r.submitted} of ${r.learners}`, r.bins), action: {icon: 'arrow', label: ready ? 'Open results' : 'Finish scoring', attr}}); };
 /* The Test card's two actions: a trash icon to drop the test, and Preview. */
 const testActions = (label, dropAttr, previewAttr) => [{icon: 'trash', iconOnly: true, label, attr: dropAttr}, {icon: 'eye', label: 'Preview test', attr: previewAttr + ' aria-haspopup="dialog"'}];
 /* The Test card after its test was removed: other library tests to pick from. */
 const pickCard = x => card({kind: 'test', title: `Pick a test for ${x.cls} ${x.subject}`,
  body: x.options?.length ? `<ul class="ovg-picks" role="list">${x.options.map(f => `<li><button type="button" class="btn btn-inverse ovg-pick" data-ovt-pick="${esc([x.cls, x.subject, f.title].join('|'))}"><span>${esc(f.title)}</span><span class="text-body-small text-muted-foreground">${plural(formStats(f).n, 'item')}</span></button></li>`).join('')}</ul>`
   : quiet('book', 'No other tests yet', `The Item Library has no other test for ${x.cls} ${x.subject}.`),
  action: {label: 'Browse Item Library', href: 'CAP-T21-AssessmentLibrary.dc.html'}});
 const drop = (cls, subject) => `data-ovt-suggest="${esc(cls + '|' + subject)}"`;

 /* The cards when no session is running. first: plan a test for a class. closed: its last session ended. */
 function classCards(x) {
  const {stage, cls, n, form} = x, who = [cls, plural(n, 'learner')], attrs = {preview: 'data-ov-preview', assign: 'data-ov-assign', ...x.attrs};
  if (stage === 'first') return [
   !form ? pickCard(x) : card({kind: 'test', status: x.picked ? null : {text: 'Suggested'}, title: form.title, line: x.next ? `For ${cls} ${x.subject}` : form.description || x.summary, body: testStats(form), action: testActions('Remove test', drop(cls, x.subject), attrs.preview)}),
   !form ? card({kind: 'assignment', join: true, pair: who, body: quiet('cal', 'Nothing to schedule yet', 'Pick a test first, then set its days and times.')})
    : card({kind: 'assignment', tone: 'blue', join: true, pair: who, body: quiet('cal', 'No sessions yet', `Pick days and times for ${form.title}.`), action: {icon: 'cal', label: 'Schedule this test', attr: attrs.assign + ' aria-haspopup="dialog"'}}),
   x.latest || card({kind: 'results', tone: 'plain', title: 'See your results', line: `Once ${cls} submits, you'll see:`, body: peek()})];
  const {next, submitted} = x, missing = n - submitted;
  return [
   !next ? pickCard(x) : card({kind: 'test', status: {text: 'Up next'}, title: next.title, line: `For ${cls} ${x.subject}`, body: testStats(next), action: testActions('Remove test', drop(cls, x.subject), 'data-ov-preview-next')}),
   card({kind: 'assignment', status: {text: 'Closed'}, title: x.title, line: `${cls} ${x.subject}`,
    body: facts([[`${submitted} of ${n}`, 'submitted'], ...(missing ? [[missing, 'not submitted']] : [])]) + bar(Math.round(100 * submitted / n), false, `${submitted} of ${n} learners submitted`),
    action: missing ? {icon: 'cal', label: 'Assign new session', attr: 'data-ov-assign-missing aria-haspopup="dialog"'} : null}),
   x.latest];
 }
 window.capOverviewCards = {STAGES, card, quiet, segments, peek, resultsCard, testActions, testStats, formStats, classCards, plural};
})();
