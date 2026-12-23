/* 23 Dec 2026: the three Overview cards, numbered as a process (1 Test, 2 Assign, 3 Results). They always show one test for
   one class, and one session at a time. All cards keep the same height in every state: a label row, a title row, one band
   and one full-width action. One card is blue, the one to look at first: Assign, or Results when answers wait for scoring.
   CAP-T01 (new user) and overview-returning.js (existing user) both draw them through overview-tests.js. */
(() => {
 const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
 const I = {
  layers: '<path d="m12 3 9 4.5-9 4.5-9-4.5Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5h3.5"/>',
  award: '<circle cx="12" cy="8.5" r="5.5"/><path d="m8.5 13-1.5 8 5-2.8 5 2.8-1.5-8"/>',
  cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  trash: '<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'
 };
 const STAGES = [['first', 'First visit'], ['scheduled', 'Scheduled'], ['live', 'Session live'], ['closed', 'Session closed'], ['everyday', 'Everyday use'], ['caught', 'All caught up']];
 const LABEL = {test: [1, 'Test'], assignment: [2, 'Assign'], results: [3, 'Results']};
 const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

 /* One card. tone: blue, tint or plain (white). side is [big, small] on the right of the title. actions: one, or an icon
    button before the main one. slot is a quiet line where a card has no action yet. */
 function card({kind, tone = 'tint', status, title, line, side, body, actions = [], slot}) {
  const [step, label] = LABEL[kind], main = {blue: 'btn-inverse', tint: 'btn-tinted', plain: 'btn-secondary'}[tone];
  const surface = {blue: 'card-themed-solid', tint: 'card-themed', plain: ''}[tone];
  const badge = status ? `<span class="badge ${tone === 'plain' ? 'badge-secondary' : 'badge-theme-light'}${status.dot ? ' badge-dot' : ''} ovg-status">${esc(status.text)}</span>` : '';
  const button = a => `<button type="button" class="btn ${main} btn-lg ovg-btn${a.iconOnly ? ' btn-icon' : ''}" ${a.attr || ''}>${a.icon ? svg(I[a.icon]) : ''}${a.iconOnly ? `<span class="sr-only">${esc(a.label)}</span>` : esc(a.label)}</button>`;
  const foot = actions.length ? `<div class="ovg-actions${actions[0].iconOnly ? ' has-icon' : ''}">${actions.map(button).join('')}</div>`
   : `<p class="ovg-slot text-body-small text-muted-foreground">${slot?.icon ? svg(I[slot.icon]) : ''}${esc(slot?.text)}</p>`;
  return `<li class="card ${surface} ovg-card" data-ov-card="${kind}"><div class="card-content ovg-body"><p class="ovg-label text-body-small font-semibold"><span class="ovg-step">${step}</span>${label}${badge}</p>
   <div class="ovg-top"><div class="ovg-intro"><h3 class="text-body-base font-semibold">${esc(title)}</h3>${line ? `<p class="text-body-small text-muted-foreground">${esc(line)}</p>` : ''}</div>${side ? `<div class="ovg-side"><p class="text-heading font-semibold">${esc(side[0])}</p><p class="text-body-small">${esc(side[1])}</p></div>` : ''}</div>
   <div class="ovg-band">${body}</div>${foot}</div></li>`;
 }
 /* Two or three facts side by side, each an icon with its value. */
 const columns = list => `<ul class="ovg-cols" role="list">${list.map(([icon, text]) => `<li>${svg(I[icon])}<span class="text-body-base font-semibold">${esc(text)}</span></li>`).join('')}</ul>`;
 /* One tile per session, on its own day. A tile shows its session on the cards. days: [{day, date, state, on, attr}]. */
 const days = list => `<ul class="ovg-days" role="list">${list.map(d => { const inner = `<span class="text-body-small">${esc(d.day)}</span><span class="text-body-base font-semibold">${d.date}</span><span class="ovg-day-mark" aria-hidden="true">${d.state === 'done' ? svg(I.check) : d.state === 'live' ? '<span class="ovg-dot"></span>' : ''}</span>`;
  return `<li>${d.attr ? `<button type="button" class="ovg-day" aria-pressed="${!!d.on}" ${d.attr}>${inner}</button>` : `<span class="ovg-day">${inner}</span>`}</li>`; }).join('')}</ul>`;
 /* The only session of a test while it runs: its day, and how far it is. */
 const timeline = ({day, date, from, to, pct}) => `<div class="ovg-panel"><span class="ovg-date"><span class="text-body-small">${esc(day)}</span><span class="text-body-base font-semibold">${date}</span><span class="ovg-dot" aria-hidden="true"></span></span>
  <div class="ovg-time"><p class="text-body-base font-semibold"><span>${esc(from)}</span><span>${esc(to)}</span></p>${bar(pct, 'Time used')}</div></div>`;
 const complete = line => `<div class="ovg-panel ovg-complete"><span class="ovg-tickmark" aria-hidden="true">${svg(I.check)}</span><div><p class="text-heading font-semibold">Complete</p><p class="text-body-small">${esc(line)}</p></div></div>`;
 const bar = (pct, label) => `<span class="ovg-bar" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="inline-size:${pct}%"></span></span>`;
 /* The class average on a half circle, and under it how many learners submitted. */
 const HALF = 'M 8 98 A 92 92 0 0 1 192 98';
 const gauge = ({average, soFar, submitted, learners}) => `<div class="ovg-gauge${average == null && !submitted ? ' is-empty' : ''}"><div class="ovg-half"><svg viewBox="0 0 200 104" fill="none" aria-hidden="true"><path d="${HALF}" stroke-width="12" stroke-linecap="round"/>${average ? `<path d="${HALF}" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="${average} 200"/>` : ''}</svg>
   <div><p class="text-heading font-semibold">${average == null ? '–' : average + '%'}</p><p class="text-body-small text-muted-foreground">Average${soFar ? ' so far' : ''}</p></div></div>
  <div class="ovg-submitted"><p class="text-body-small"><span class="text-muted-foreground">Submitted</span><span><span class="text-body-base font-semibold">${submitted}</span> of ${plural(learners, 'learner')}</span></p>${bar(Math.round(100 * submitted / Math.max(1, learners)), 'Learners who submitted')}</div></div>`;
 function formStats(f) {
  const qs = f?.questions || f?.items || [], pts = qs.reduce((t, q) => t + (q.marks || 1), 0);
  return {n: qs.length, pts, min: f?.minutes || Math.max(5, Math.round(pts * 1.25)), written: qs.filter(q => /extended/i.test(q.type || '')).length};
 }
 const testFacts = f => { const s = formStats(f); return columns([['layers', plural(s.n, 'item')], ['clock', s.min + ' min'], ['award', plural(s.pts, 'point')]]); };
 window.capOverviewCards = {STAGES, card, columns, days, timeline, complete, gauge, testFacts, formStats, plural};
})();
