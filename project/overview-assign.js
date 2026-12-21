/* 18 Dec 2026: assign from Overview without leaving it (Overview & Onboarding handover).
   The Assign & Schedule screens (CAP-T08 sessions and learners, then CAP-T09 review and confirm) run unchanged in an
   iframe inside a dialog: support.js drops their app shell, and CAP-T09 posts 'cap-assigned' once confirmed
   (assignment-finish.js). So there is one copy of the scheduling rules. Closing the dialog marks nothing done, and the
   session set up so far stays saved (cogniaDeliverySessions) for the next open.
   Learner names come from the shared Observed Results model (evidence-report.js). */
(() => {
 const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
 const STAMP = 'capOverviewAssignStamp', ROSTER = 'capAssignRosterV1', MODEL = 'cogniaAssessmentTestsV1';
 const norm = t => String(t ?? '').toLowerCase().replace(/\b(a|an|the)\b/g, ' ').replace(/\s+/g, ' ').trim();
 const active = () => { try { return JSON.parse(localStorage.getItem(MODEL))?.active || ''; } catch { return ''; } };

 // The class's own learners first, then others from the same school, so any class size can be filled.
 window.capOverviewRoster = (cls, n) => {
  const E = window.capEvidence; if (!E) return [];
  const own = E.adminsFor(E.MY_SCHOOL, cls)[0]?.students.map(s => s.name) || [];
  return [...new Set([...own, ...E.ADMINS.flatMap(a => a.students.map(s => s.name))])].slice(0, n);
 };

 // Same title first (articles ignored), then the same grade and subject.
 function libraryForm({title, grade, subject}) {
  const all = [...(window.cogniaAssessmentForms || []), ...(window.cogniaAssessmentTemplates || [])];
  return (title && all.find(f => norm(f.title) === norm(title)))
   || all.find(f => String(f.grade) === String(grade) && f.subject === subject)
   || all.find(f => f.subject === subject) || all[0];
 }

 // Stage the assessment once per journey; reopening keeps what the educator already set up.
 function stage(stamp, form) {
  try { if (sessionStorage.getItem(STAMP) === stamp + '|' + active()) return true; } catch {}
  const f = libraryForm(form);
  if (!f || !window.capStartLibraryForm?.(f.id, {directAssignment: true, stay: true})) return false;
  try { sessionStorage.setItem(STAMP, stamp + '|' + active()); } catch {}
  return true;
 }

 // Tied to the staged assessment, so a later journey with another assessment gets the screen's own default class.
 function presetRoster(stamp, roster, model = active()) {
  try { sessionStorage.setItem(ROSTER, JSON.stringify({cls: roster.cls, learners: roster.learners, at: stamp, model})); } catch {}
 }

 window.capOverviewPresetRoster = presetRoster;
 // 21 Dec: the Get started Suggested test card shows the test that Preview and Assign will open.
 window.capOverviewSuggested = form => libraryForm(form);
 window.capOverviewPrepareAssign = ({stamp, form, roster}) => {
  if (!stage(stamp, form)) return false;
  if (roster?.learners?.length) presetRoster(stamp, roster);
  return true;
 };

 window.capOverviewAssign = ({title, trigger, stamp, form, roster, onDone, review}) => {
  if (!window.capOverviewPrepareAssign({stamp, form, roster})) { location.assign('CAP-T03-Assessments.dc.html'); return; }
  let result = null;
  const d = document.createElement('dialog');
  // 21 Dec: in review mode the test booklet is the dialog itself (no card behind it); the close and Continue controls float on the backdrop.
  d.className = 'dialog ov-assign-dialog' + (review ? ' is-booklet' : '');
  d.setAttribute('aria-labelledby', 'ov-assign-title');
  d.innerHTML = `<div class="dialog-header"><h2 class="dialog-title${review ? ' sr-only' : ''}" id="ov-assign-title">${esc(review ? 'Review your test' : title)}</h2><button type="button" class="btn ${review ? 'btn-inverse' : 'btn-ghost'} btn-icon dialog-close" aria-label="Close">${X}</button></div>
   <iframe class="ov-assign-frame" data-cap-embed="${review ? 'booklet' : ''}" title="${review ? 'Test preview' : 'Assign &amp; Schedule'}" src="${review ? 'CAP-T06-Review.dc.html?stage=details' : 'CAP-T08-AudienceDelivery.dc.html?roster=1'}"></iframe>
   ${review ? '<div class="dialog-footer ov-assign-review-foot"><button type="button" class="btn btn-inverse" data-ov-assign-next>Continue to assign<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></button></div>' : ''}`;
  const frame = d.querySelector('iframe');
  // 18 Dec: Review and assign. The dialog first shows the test booklet, then the same Assign & Schedule steps, in one dialog.
  d.querySelector('[data-ov-assign-next]')?.addEventListener('click', e => {
   e.currentTarget.closest('.dialog-footer').remove();
   d.classList.remove('is-booklet');
   const h = d.querySelector('#ov-assign-title'), x = d.querySelector('.dialog-close');
   h.classList.remove('sr-only'); h.textContent = title; x.classList.replace('btn-inverse', 'btn-ghost');
   frame.setAttribute('data-cap-embed', ''); frame.title = 'Assign & Schedule'; frame.src = 'CAP-T08-AudienceDelivery.dc.html?roster=1';
  });
  const onMessage = e => {
   if (e.origin !== location.origin || e.source !== frame.contentWindow || e.data?.type !== 'cap-assigned') return;
   result = e.data; d.close();
  };
  window.addEventListener('message', onMessage);
  d.addEventListener('close', () => {
   window.removeEventListener('message', onMessage);
   d.remove();
   if (result) onDone?.(result);
   trigger?.focus({preventScroll: true});
  }, {once: true});
  document.body.append(d);
  d.showModal();
 };
})();
