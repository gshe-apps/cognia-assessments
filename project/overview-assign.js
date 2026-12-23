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

 // Stage the assessment once per journey; reopening keeps what the educator already set up. A form with its own questions
 // (changed or built from Overview) is staged with those, and the library test stays as it is.
 function stage(stamp, form, roster) {
  const own = form.questions?.length ? form : null, mark = () => stamp + '|' + (own ? own.questions.map(q => q.id).join() + JSON.stringify(own.settings || '') : '') + '|' + active();
  try { if (sessionStorage.getItem(STAMP) === mark()) return true; } catch {}
  const f = libraryForm(form); if (!f) return false;
  const keep = {...f};
  if (own) Object.assign(f, {title: own.title, grade: own.grade, subject: own.subject, standard: own.standard, questions: own.questions});
  const personal = stamp.startsWith('overview:') && roster?.learners?.length;
  const settings = personal ? {...own?.settings, limit: window.capOverviewCards.formStats(own || f).min + ' minutes'} : own?.settings;
  const overviewDraft = personal ? {stamp, roster, signature: JSON.stringify([f.questions.map(q => q.id), settings])} : null;
  let saved;
  if (personal) {
   let entries = [];
   try { entries = JSON.parse(localStorage.getItem('cogniaAssessmentArchiveV1') || '[]'); } catch {}
   saved = entries.find(e => e.status === 'draft' && e.model?.overviewDraft?.stamp === stamp &&
    e.model.overviewDraft.signature === overviewDraft.signature &&
    JSON.stringify(e.model.overviewDraft.roster) === JSON.stringify(roster));
  }
  if (saved) {
   Object.assign(f, keep);
   window.capRestoreWork(saved.id, null, null, () => {});
   sessionStorage.setItem(STAMP, mark());
   return true;
  }
  const done = window.capStartLibraryForm?.(f.id, {directAssignment: true, stay: true, overviewDraft,
   assessmentSettings: settings});
  Object.assign(f, keep);
  if (!done) return false;
  try { sessionStorage.setItem(STAMP, mark()); } catch {}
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
  if (!stage(stamp, form, roster)) return false;
  if (roster?.learners?.length) presetRoster(stamp, roster);
  return true;
 };

 // review: true shows the test booklet first, 'only' stops there (the test is already assigned) and offers change {label, run}.
 // edit: an assigned test, opened on one of its sessions (id), with each learner's progress when it has started.
 window.capOverviewAssign = ({title, trigger, stamp, form, roster, onDone, review, delivery, edit, change}) => {
  if (!window.capOverviewPrepareAssign({stamp, form, roster})) { location.assign('CAP-T03-Assessments.dc.html'); return; }
  if (delivery?.sessions?.length) localStorage.setItem('cogniaDeliverySessions', JSON.stringify(delivery));
  if (edit) { try { sessionStorage.setItem('capAssignProgressV1', JSON.stringify({at: stamp, sessions: edit.progress || {}})); } catch {} }
  const setup = 'CAP-T08-AudienceDelivery.dc.html?roster=1' + (edit ? '&' + new URLSearchParams({edit: 1, session: edit.session || ''}) : '');
  let result = null;
  const d = document.createElement('dialog');
  // 21 Dec: in review mode the test booklet is the dialog itself (no card behind it); the close and Continue controls float on the backdrop.
  // 21 Dec: in review mode the test booklet is the dialog itself (no card behind it). Both modes hug their content.
  d.className = 'dialog ov-assign-dialog ' + (review ? 'is-booklet' : 'is-assign');
  d.setAttribute('aria-labelledby', 'ov-assign-title');
  const NEXT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
  d.innerHTML = `<div class="dialog-header"><h2 class="dialog-title sr-only" id="ov-assign-title">${esc(review ? 'Review your test' : title)}</h2><button type="button" class="btn btn-inverse btn-icon dialog-close" aria-label="Close">${X}</button></div>
   <iframe class="ov-assign-frame" data-cap-embed="${review ? 'booklet' : 'assign'}" title="${review ? 'Test preview' : 'Assign &amp; Schedule'}" src="${review ? 'CAP-T06-Review.dc.html?stage=details' : esc(setup)}"></iframe>
   ${review && review !== 'only' ? `<div class="dialog-footer ov-assign-review-foot"><button type="button" class="btn btn-inverse" data-ov-assign-next>Continue to assign${NEXT}</button></div>` : change ? `<div class="dialog-footer ov-assign-review-foot"><button type="button" class="btn btn-inverse" data-ov-assign-change>${esc(change.label)}</button></div>` : ''}`;
  d.querySelector('[data-ov-assign-change]')?.addEventListener('click', () => { d.close(); change.run(); });
  const frame = d.querySelector('iframe');
  // Assign & Schedule in the dialog: the class replaces the test title, no back link (the dialog closes instead), and the
  // close button sits beside Continue. The frame takes the height of its page so the dialog hugs it.
  const decorate = () => {
   const doc = frame.contentDocument; if (!doc?.body) return;
   const booklet = d.classList.contains('is-booklet');
   if (!booklet && /CAP-T08/.test(frame.contentWindow.location.pathname)) {
    const h = doc.querySelector('.ctf-heading-title h1'), back = doc.querySelector('.ctf-heading-title > a.btn');
    if (h && h.textContent !== title) h.textContent = title;
    if (back && !back.hidden) back.hidden = true;
    if (edit) doc.querySelectorAll('[data-ovj-next], a[href="CAP-T09-ConfirmAssignment.dc.html"]').forEach(b => { if (b.textContent.trim() !== 'Save changes') b.textContent = 'Save changes'; });
   }
   const acts = doc.querySelector('.ovj-head-actions, .ctf-heading > div:last-child');
   if (!booklet && acts && !acts.querySelector('[data-ov-x]')) {
    const x = doc.createElement('button'); x.type = 'button'; x.className = 'btn btn-ghost btn-icon'; x.dataset.ovX = ''; x.setAttribute('aria-label', 'Close'); x.innerHTML = X;
    x.addEventListener('click', () => d.close()); acts.append(x);
   }
   // Measure the content itself: the page and its wrappers stretch to the frame's height.
   const els = booklet ? [doc.querySelector('.book-shell')] : [...(doc.querySelector('.page')?.children || [])];
   const bottom = Math.max(0, ...els.filter(Boolean).map(e => e.getBoundingClientRect()).filter(r => r.height).map(r => r.bottom));
   if (bottom) { const px = Math.ceil(bottom + (booklet ? 0 : 24) + doc.documentElement.scrollTop) + 'px'; if (frame.style.blockSize !== px) frame.style.blockSize = px; }
  };
  let queued = 0, mo = null, ro = null;
  const soon = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; decorate(); }); };
  frame.addEventListener('load', () => {
   mo?.disconnect(); ro?.disconnect();
   const doc = frame.contentDocument; if (!doc) return;
   doc.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented && !doc.querySelector('dialog[open]')) d.close(); });
   mo = new MutationObserver(soon); mo.observe(doc.body, {childList: true, subtree: true});
   ro = new ResizeObserver(soon); ro.observe(doc.body);
   soon(); setTimeout(soon, 400); setTimeout(soon, 1200);
  });
  // 18 Dec: Review and assign. The dialog first shows the test booklet, then the same Assign & Schedule steps, in one dialog.
  d.querySelector('[data-ov-assign-next]')?.addEventListener('click', e => {
   e.currentTarget.closest('.dialog-footer').remove();
   d.classList.replace('is-booklet', 'is-assign');
   d.querySelector('#ov-assign-title').textContent = title;
   frame.setAttribute('data-cap-embed', 'assign'); frame.title = 'Assign & Schedule'; frame.style.blockSize = ''; frame.src = setup;
  });
  const onMessage = e => {
   if (e.origin !== location.origin || e.source !== frame.contentWindow || e.data?.type !== 'cap-assigned') return;
   result = e.data; d.close();
  };
  window.addEventListener('message', onMessage);
  d.addEventListener('close', () => {
   window.removeEventListener('message', onMessage); mo?.disconnect(); ro?.disconnect();
   d.remove();
   if (result) onDone?.(result);
   trigger?.focus({preventScroll: true});
  }, {once: true});
  document.body.append(d);
  d.showModal();
 };
})();
