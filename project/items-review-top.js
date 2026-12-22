/* 20 Dec (designer): Item Library → Create test → Find matching items. On "Add your items" there are no steps and
   no bar at the bottom. The top right has an icon Save and "Review your test", which opens the test booklet. Only for tests started from chosen items (from=items). */
(function () {
  'use strict';
  const url = new URL(location.href);
  const active = () => { try { const m = JSON.parse(localStorage.getItem('cogniaAssessmentTestsV1')); return m.tests.find(t => t.id === m.active) || m.tests[0]; } catch { return null; } };
  const itemsPage = () => active()?.page || 'CAP-T05-Questions.dc.html';
  // 22 Dec: a test added from a booklet goes back to its own Create your test page.
  const setupPage = () => 'CAP-T04-Setup.dc.html?create=scratch&resume=1' + (active() && window.capAddTestContext?.()?.testId === active().id ? '&add=1' : '&own=1&from=items');
  /* 20 Dec (designer QC): the booklet opened from this flow goes back to the step it came from, not the old item steps. */
  // Coming back from Assign drops the URL's from=items, so the booklet remembers it for this tab (for an hour).
  const BK = 'capItemsBookletBackV1';
  if (/CAP-T06-Review/.test(location.pathname)) {
    try { sessionStorage.removeItem('capAssignBackV1'); } catch {}
    try { if (url.searchParams.get('from') === 'items') sessionStorage.setItem(BK, JSON.stringify({back: url.searchParams.get('back') || 'setup', at: Date.now()}));
      else if (url.searchParams.get('stage') === 'details' && !url.searchParams.get('journey')) { const m = JSON.parse(sessionStorage.getItem(BK) || 'null'); if (m && Date.now() - m.at < 36e5) { url.searchParams.set('from', 'items'); url.searchParams.set('back', m.back); } } } catch {}
  }
  if (/CAP-T06-Review/.test(location.pathname) && url.searchParams.get('from') === 'items') {
    const to = url.searchParams.get('back') === 'items' ? itemsPage() + '?from=items' : 'CAP-T04-Setup.dc.html?create=scratch&resume=1&own=1&from=items';
    document.addEventListener('click', e => { if (e.target.closest('[data-step-back]')) { e.preventDefault(); e.stopImmediatePropagation(); location.assign(to); } }, true);
    return;
  }
  if (!/CAP-T05-(Questions|Reading)/.test(location.pathname)) return;
  try { if (sessionStorage.getItem('capFromItemsFlowV1')) { sessionStorage.removeItem('capFromItemsFlowV1'); url.searchParams.set('from', 'items'); history.replaceState(history.state, '', url); } } catch {}
  if (url.searchParams.get('from') !== 'items') return;
  document.documentElement.dataset.fromItems = '1';
  const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  function patch() {
    const hero = document.querySelector('.tf-create .tf-hero');
    if (!hero) return;
    const steps = hero.querySelector('.tf-steps'); if (steps && !steps.hidden) steps.hidden = true;
    if (hero.querySelector('.irt-actions')) return;
    hero.insertAdjacentHTML('beforeend', `<div class="irt-actions"><button type="button" class="btn btn-ghost btn-icon" data-irt-save aria-label="Save">${svg('<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>')}</button><button type="button" class="btn" data-irt-review>Review your test</button></div>`);
    hero.querySelector('[data-irt-save]').addEventListener('click', e => { window.capUpdateAssessmentScope?.({}, ''); window.capSaveToMyTests?.(e.currentTarget); });
    hero.querySelector('[data-irt-review]').addEventListener('click', () => location.assign('CAP-T06-Review.dc.html?stage=details&from=items&back=items'));
  }
  /* 20 Dec (designer QC): back returns to Create your test, not the old Test setup. */
  document.addEventListener('click', e => { if (e.target.closest('[data-step-back]')) { e.preventDefault(); e.stopImmediatePropagation(); location.assign(setupPage()); } }, true);
  const start = () => { patch(); new MutationObserver(patch).observe(document.body, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
