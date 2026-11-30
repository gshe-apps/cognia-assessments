/* 30 Nov: educator Overview, This week's priorities (left of the calendar).
   What the teacher needs to act on, most urgent first: responses to score, results to review, assessments coming up
   this week, drafts to finish, and learners below benchmark. Each row opens the same place the rest of the prototype
   does. Groups with nothing to do are left out; with nothing at all, the panel says so. Sample data only. */
(() => {
 const esc = text => String(text ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const paths = {
  penLine: '<path d="M13 21h8" /><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />',
  circleCheck: '<circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" />',
  clock: '<circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />',
  filePen: '<path d="M12.659 22H18a2 2 0 0 0 2-2V8a2.4 2.4 0 0 0-.706-1.706l-3.588-3.588A2.4 2.4 0 0 0 14 2H6a2 2 0 0 0-2 2v9.34" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="M10.378 12.622a1 1 0 0 1 3 3.003L8.36 20.637a2 2 0 0 1-.854.506l-2.867.837a.5.5 0 0 1-.62-.62l.836-2.869a2 2 0 0 1 .506-.853z" />',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><path d="M16 3.128a4 4 0 0 1 0 7.744" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><circle cx="9" cy="7" r="4" />',
  chevron: '<path d="m9 18 6-6-6-6" />',
  partyPopper: '<path d="M5.8 11.3 2 22l10.7-3.79" /><path d="M4 3h.01" /><path d="M22 8h.01" /><path d="M15 2h.01" /><path d="M22 20h.01" /><path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10" /><path d="m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17" /><path d="m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7" /><path d="M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z" />',
 };
 const icon = (name, cls = '') => `<svg class="icon${cls ? ' ' + cls : ''}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;

 // A progress ring for scoring: success from 75%, warning from 50%, destructive below (Progress, components.md).
 const ring = (done, total) => {
  const pct = total ? Math.round(done / total * 100) : 0;
  const tone = pct >= 75 ? 'success' : pct >= 50 ? 'warning' : 'destructive';
  return `<span class="progress-ring progress-ring-${tone}" role="img" aria-label="${done} of ${total} scored" style="--value: ${pct}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle class="progress-ring-track" cx="20" cy="20" r="18" pathLength="100"/><circle class="progress-ring-indicator" cx="20" cy="20" r="18" pathLength="100"/></svg><span class="progress-ring-label" aria-hidden="true">${done}/${total}</span></span>`;
 };
 const row = ({href, title, sub, end = '', attrs = ''}) => `<div role="listitem"><a class="item od-pri-item" href="${esc(href)}" ${attrs}>
  <span class="item-content"><span class="item-title">${esc(title)}</span>${sub ? `<span class="item-description">${esc(sub)}</span>` : ''}</span>
  <span class="item-actions">${end}${icon('chevron')}</span>
 </a></div>`;
 const group = ({id, ic, title, count, rows, more, max = 2}) => `<section class="card od-pri-group" aria-labelledby="od-pri-${id}">
  <div class="card-content od-pri-card">
   <div class="od-pri-head"><span class="icon-muted">${icon(ic)}</span><h3 class="text-body-base font-semibold" id="od-pri-${id}">${esc(title)}</h3><span class="badge badge-secondary">${count}</span></div>
   <div class="item-group od-pri-list" role="list">${rows.slice(0, max).join('')}</div>
   ${rows.length > max && more ? `<a class="btn btn-ghost btn-sm od-pri-more" href="${esc(more.href)}">${esc(more.label)}${icon('chevron')}</a>` : ''}
  </div>
 </section>`;

 const minutes = m => { const h = Math.floor(m / 60), mm = m % 60, h12 = ((h + 11) % 12) + 1; return `${h12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
 const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

 function groups() {
  const cal = window.capOverviewCalendar || {};
  const list = [];

  // 1. Responses waiting for the teacher's score (written answers block the results).
  const scoring = window.capScoringQueue?.tests() || [];
  if (scoring.length) list.push({id:'score', ic:'penLine', title:'Score responses', count:scoring.reduce((t, s) => t + s.left, 0),
   rows:scoring.map(s => row({href:s.href, title:s.title, sub:`${s.classLabel}, ${s.left} to score`, end:ring(s.scored, s.total)})),
   more:{href:'CAP-T14-ScoringQueue.dc.html', label:'View all'}, max:3});

  // 2. Completed results not yet reviewed.
  const results = cal.results;
  const ready = results ? results.entries.filter(e => !results.isReviewed(e)) : [];
  if (ready.length) list.push({id:'review', ic:'circleCheck', title:'Review results', count:ready.length,
   rows:ready.map(e => row({href:results.href(e), title:e.title, sub:e.classLabel, end:'<span class="badge badge-success">Ready</span>'})),
   more:{href:'CAP-T13-Results.dc.html', label:'View all'}, max:3});

  // 3. Assessments still to run this week (from today on).
  const today = cal.today, weekStart = cal.weekStart;
  const todayIndex = today && weekStart ? Math.round((today - weekStart) / 86400000) : 0;
  const upcoming = (cal.events || []).filter(e => e.status === 'pending' && e.day >= todayIndex && e.day <= 4).sort((a, b) => a.day - b.day || a.start - b.start);
  if (upcoming.length) list.push({id:'upcoming', ic:'clock', title:'Coming up', count:upcoming.length,
   rows:upcoming.map(e => row({href:'CAP-T09-ConfirmAssignment.dc.html?view=assigned&calendarEvent=' + encodeURIComponent(e.id), title:e.title,
    sub:`${e.classLabel}, ${e.day === todayIndex ? 'today' : DAYS[e.day]} at ${minutes(e.start)}`, end:e.day === todayIndex ? '<span class="badge badge-info">Today</span>' : ''})),
   more:{href:'CAP-T03-Assessments.dc.html', label:'View all'}});

  // 4. Drafts to finish (the same drafts as Tests, Drafts).
  const drafts = window.capOverviewDrafts?.() || [];
  if (drafts.length) list.push({id:'drafts', ic:'filePen', title:'Finish drafts', count:drafts.length,
   rows:drafts.map(d => row({href:d.href, title:d.title, sub:d.context, end:'<span class="badge badge-secondary">Draft</span>',
    attrs:d.open.restoreWork ? `data-restore-work="${esc(d.open.restoreWork)}"` : `data-overview-sample-review="${esc(d.open.overviewSampleReview)}"`})),
   more:{href:'CAP-T03-Assessments.dc.html?view=drafts', label:'View all'}});

  // 5. Learners to support: below benchmark this week, the class furthest below first.
  const snap = window.capResultsSnapshot?.();
  if (snap && snap.below) list.push({id:'support', ic:'users', title:'Support learners', count:snap.below,
   rows:[row({href:'CAP-T13-Results.dc.html?tab=learners&status=below', title:`${snap.below} learners below benchmark`,
    sub:`${snap.lowestClass.name} is furthest below`, end:`<span class="badge badge-destructive">${snap.lowestClass.pct}%</span>`})]});
  return list;
 }

 function render() {
  const panel = document.querySelector('[data-overview-priorities]');
  if (!panel) return;
  const list = groups();
  const total = list.filter(g => g.id !== 'support').reduce((t, g) => t + g.count, 0);
  panel.innerHTML = `<h2 class="text-body-base font-semibold od-pri-title" id="od-priorities-title">This week’s priorities${total ? `<span class="badge badge-secondary">${total}</span>` : ''}</h2>
  ${list.length ? list.map(group).join('') : `<div class="empty-state"><span class="empty-media">${icon('partyPopper')}</span><p class="empty-title">You’re all caught up</p><p>Nothing needs your attention this week.</p></div>`}`;
 }

 const mount = () => { if (document.querySelector('[data-overview-priorities]')) render(); };
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
 const canvas = document.querySelector('x-dc');
 if (canvas) new MutationObserver(() => { const p = document.querySelector('[data-overview-priorities]'); if (p && !p.childElementCount) render(); }).observe(canvas, {childList:true, subtree:true});
 // Scores, reviews and drafts saved on another tab update the panel.
 window.addEventListener('storage', mount);
 window.addEventListener('pageshow', mount);
})();
