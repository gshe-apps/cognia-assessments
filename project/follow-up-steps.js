/* 14 Dec: Results follow-up flow, steps 2 and 3, from the designer's mock-ups.
   Step 2, "Select a Test" (CAP-T04-Setup with followup=1&plan=done): the shared intent-match test cards from the Tests
   page; a card opens the shared test booklet; a sticky footer shows the selected test and continues to sessions.
   Step 3, "Schedule sessions" (CAP-T08-AudienceDelivery, reached from step 2): the follow-up learners come preselected
   (assign-session-first.js), and a sticky footer shows how many of them have a session.
   The flow is marked in sessionStorage (capFollowUpFlowV1) so step 3 knows it belongs to a follow-up. */
(function () {
  const FLAG = 'capFollowUpFlowV1', params = new URLSearchParams(location.search);
  const onSetup = /CAP-T04-Setup/.test(location.pathname), onAssign = /CAP-T08-AudienceDelivery/.test(location.pathname);
  if (onSetup) { try { if (params.get('followup') === '1') sessionStorage.setItem(FLAG, '1'); else sessionStorage.removeItem(FLAG); } catch {} }
  let flow = false;
  try { flow = sessionStorage.getItem(FLAG) === '1'; } catch {}
  const step = onSetup && params.get('followup') === '1' && params.get('plan') === 'done' ? 'tests' : onAssign && flow ? 'sessions' : '';
  if (!step) return;
  let record = {};
  try { record = JSON.parse(localStorage.getItem('capFollowUpV1') || '{}') || {}; } catch {}
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = paths => `<svg class="fu-step-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const left = svg('<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>'), right = svg('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>');
  const learners = Array.isArray(record.learners) ? record.learners.length : 0;
  const topic = String(record.sourceTitle || '').trim() || 'Fractions on a number line';
  const subject = /english|ela/i.test(record.subject || params.get('subject') || '') ? 'English language arts' : 'Mathematics';
  const grade = String(record.grade || params.get('grade') || '6');
  const subline = parts => `<p class="fu-subline text-body-small text-muted-foreground">${parts.filter(Boolean).map(p => `<span>${esc(p)}</span>`).join('<span class="separator separator-vertical" role="none"></span>')}</p>`;
  document.documentElement.dataset.followUpStep = step;
  // The shared flow dock is replaced by this step footer.
  const hideDock = () => document.querySelectorAll('.tf-bottom').forEach(dock => { if (!dock.hidden) dock.hidden = true; });

  const footer = document.createElement('div');
  footer.className = 'fu-steps-footer';
  footer.innerHTML = `<div class="fu-steps-inner"><button type="button" class="btn btn-ghost btn-lg" data-fu-step-back>${left}Back</button><span class="separator separator-vertical" role="none"></span><span class="text-body-base font-semibold" data-fu-step-status role="status" aria-live="polite"></span><button type="button" class="btn btn-lg fu-steps-next" data-fu-step-next>${step === 'tests' ? 'Continue to Sessions' : 'Review &amp; confirm'}${right}</button></div>`;
  const status = footer.querySelector('[data-fu-step-status]');

  if (step === 'tests') {
    const KEY = 'capFollowUpTestV1';
    let selected = '';
    try { selected = sessionStorage.getItem(KEY) || ''; } catch {}
    let sort = 'match';
    const cards = () => [...document.querySelectorAll('[data-tests-grid] > li')];
    const idOf = li => li.querySelector('[data-eval-test]')?.dataset.evalTest || '';
    const pct = li => parseInt(li.querySelector('.cap-test-match-head strong')?.textContent, 10) || 0;
    const titleOf = li => li.querySelector('h3')?.textContent.trim() || '';
    const patch = () => {
      const h1 = document.getElementById('cap-setup-page-title');
      if (h1 && h1.textContent !== 'Select a Test') h1.textContent = 'Select a Test';
      const heading = h1?.closest('.cap-setup-page-heading');
      if (heading && !heading.querySelector('.fu-subline')) heading.querySelector('.tf-step-heading')?.insertAdjacentHTML('afterend', subline([topic, 'Grade ' + grade, subject, learners ? learners + ' learners' : '']));
      const panel = document.getElementById('cap-tests-panel'), count = document.querySelector('[data-tests-count]');
      if (panel && !document.querySelector('.fu-match-row')) panel.insertAdjacentHTML('beforebegin', `<div class="fu-match-row"><p class="text-body-base font-semibold" data-fu-match-count></p><div class="field fu-sort"><label class="sr-only" for="fu-sort">Sort tests</label><span class="select-wrap"><select class="select" id="fu-sort"><option value="match">Best match</option><option value="title">Title A–Z</option></select></span></div></div>`);
      const label = document.querySelector('[data-fu-match-count]'), text = (count?.textContent || '').replace(/\btests?\b/, m => m[0].toUpperCase() + m.slice(1));
      if (label && label.textContent !== text) label.textContent = text;
      const list = cards();
      if (!list.length) return;
      const grid = list[0].parentElement, order = [...list].sort((a, b) => sort === 'title' ? titleOf(a).localeCompare(titleOf(b)) : pct(b) - pct(a));
      if (!list.some(li => idOf(li) === selected)) selected = idOf(order[0]);
      if (order.some((li, i) => list[i] !== li)) grid.append(...order);
      list.forEach(li => li.querySelector('article')?.classList.toggle('card-selected', idOf(li) === selected));
      const text2 = selected ? '1 Test selected' : 'No test selected';
      if (status.textContent !== text2) status.textContent = text2;
    };
    const choose = id => { selected = id; try { sessionStorage.setItem(KEY, id); } catch {} patch(); };
    document.addEventListener('click', event => {
      const article = event.target.closest('[data-tests-grid] article');
      if (article) {
        const button = article.querySelector('[data-eval-test]');
        choose(button?.dataset.evalTest || selected);
        if (button && !event.target.closest('button, a')) button.click();
      }
    });
    document.addEventListener('change', event => { if (event.target.id === 'fu-sort') { sort = event.target.value; patch(); } });
    footer.querySelector('[data-fu-step-back]').addEventListener('click', () => { const back = new URLSearchParams(location.search); back.delete('plan'); location.assign('CAP-T04-Setup.dc.html?' + back.toString()); });
    footer.querySelector('[data-fu-step-next]').addEventListener('click', () => {
      // Continue uses the selected test exactly as the booklet's Use test does.
      document.querySelector(`[data-eval-test="${CSS.escape(selected)}"]`)?.click();
      requestAnimationFrame(() => document.querySelector('[data-follow-use]')?.click());
    });
    const start = () => { document.body.append(footer); patch(); hideDock(); new MutationObserver(() => { patch(); hideDock(); }).observe(document.body, { childList: true, subtree: true }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
    return;
  }

  // Step 3: Schedule sessions.
  const counts = detail => { const text = detail ? `${detail.assigned} of ${detail.total} learners assigned` : ''; if (status.textContent !== text) status.textContent = text; };
  const patch = () => {
    const h1 = document.querySelector('.allocation-hero .tf-step-heading h1');
    if (h1 && h1.textContent !== 'Schedule sessions') h1.textContent = 'Schedule sessions';
    const hero = h1?.closest('.tf-step-heading');
    const tests = document.querySelectorAll('[data-tests] [data-test]').length || 1;
    if (hero && !hero.parentElement.querySelector('.fu-subline')) hero.insertAdjacentHTML('afterend', subline([document.querySelector('[data-tests] [data-test]')?.textContent.trim() || topic, record.cls || 'Grade ' + grade, tests + (tests === 1 ? ' Test' : ' Tests'), learners ? learners + ' recommended learners (from Results)' : '']));
    counts(window.capFollowUpAssign);
  };
  document.addEventListener('cap-follow-up-assign', event => counts(event.detail));
  footer.querySelector('[data-fu-step-back]').addEventListener('click', () => document.querySelector('[data-step-back]')?.click());
  footer.querySelector('[data-fu-step-next]').addEventListener('click', () => [...document.querySelectorAll('.tf-bottom a, .tf-bottom button')].find(b => b.textContent.trim() === 'Continue')?.click());
  const start = () => { document.body.append(footer); patch(); hideDock(); new MutationObserver(() => { patch(); hideDock(); }).observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
