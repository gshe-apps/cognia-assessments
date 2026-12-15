/* 14 Dec: Results first-use state. A prototype switcher at the bottom left of the Results page moves between
   "New user" (a teacher who has not scored an assessment yet: an empty state with a sample of what results show)
   and "Existing user" (the Results screen with stats, unchanged). The choice is kept for the session. */
(function () {
  const KEY = 'capResultsUserState';
  const svg = (cls, paths) => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const arrow = svg('rf-icon', '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>');
  const book = svg('rf-icon', '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>');
  const clipboard = svg('rf-clip-icon', '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>');
  const checkCircle = '<svg class="rf-check-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="m8 12 3 3 5-6" fill="none" stroke="var(--card)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const card = (tone, art, title, text) => `<article class="card rf-card"><div class="rf-art rf-art-${tone}" aria-hidden="true">${art}</div><div class="card-content rf-copy"><h4 class="rf-card-title font-semibold">${title}</h4><p class="text-body-base text-muted-foreground">${text}</p></div></article>`;
  const skill = (name, pct) => `<div class="rf-skill"><div class="rf-skill-label"><span>${name}</span><strong>${pct}%</strong></div><span class="rf-skill-track"><span class="rf-skill-bar rf-skill-${pct}"></span></span></div>`;
  const faces = [1, 2, 3, 4, 5, 6].map(n => `<img src="assets/overview-first-use/portrait${n}.png" alt="">`).join('');
  const markup = `<section class="results-first-use" aria-labelledby="rf-title">
    <header class="rf-hero">
     <h2 class="rf-lead font-semibold" id="rf-title">Class results will appear here after your first assessment is scored.</h2>
     <div class="rf-actions"><a class="btn btn-lg" href="CAP-T21-AssessmentLibrary.dc.html">Find a test ${arrow}</a><button type="button" class="btn btn-ghost btn-lg" data-rf-guide aria-haspopup="dialog">${book}How results work</button></div>
    </header>
    <div class="rf-sample" id="rf-sample" tabindex="-1">
     <div class="rf-cards">
      ${card('blue', `<div class="rf-stack"><div class="rf-float rf-test"><div class="rf-test-head">${clipboard}<div><p class="font-semibold">Grade 6 math check-in</p><p class="rf-test-meta text-body-small text-muted-foreground"><span>12 items</span><span>20 min</span></p></div></div><div class="rf-test-foot text-body-small">${checkCircle}Assigned to 24 learners</div></div></div>`,
        'Assess the class', 'Choose a short test, assign it and score the responses.')}
      ${card('purple', `<div class="rf-float rf-skills"><p class="text-body-small font-semibold">Example: item 4 responses</p>${skill('Option B, correct', 75)}${skill('Option A, 2/5', 25)}</div>`,
        'Look at the evidence', 'See which answers learners chose, for example six who selected the same incorrect option.')}
      ${card('green', `<div class="rf-float rf-group"><div class="rf-faces">${faces}</div><p class="font-semibold">6 learners</p><p class="text-body-small text-muted-foreground">Comparing fractions</p></div>`,
        'Decide what to do next', 'Review the suggested group and activity, then create a follow-up if it fits.')}
      <span class="rf-step rf-step-1" aria-hidden="true">${arrow}</span><span class="rf-step rf-step-2" aria-hidden="true">${arrow}</span>
     </div>
    </div>
   </section>`;

  function init() {
    const main = document.querySelector('main');
    if (document.querySelector('.results-user-switch')) return;
    const holder = document.createElement('div');
    holder.innerHTML = markup;
    const section = holder.firstElementChild;
    // The empty state replaces the class data under the Grade selector; the results hub re-renders, so keep it placed.
    const place = () => {
      // 14 Dec: under the Results title and the Assessment and Class selectors (evidence report); the older hub as a fallback.
      const selectors = document.querySelector(".ev-report > .ev-actions:nth-of-type(2)");
      if (selectors) { if (selectors.nextElementSibling !== section) selectors.after(section); return; }
      const chart = document.querySelector(".rh-reference-chart"), head = chart && chart.querySelector(":scope > .rh-reference-class-heading");
      if (head && head.nextElementSibling !== section) head.after(section);
    };
    place();
    new MutationObserver(place).observe(document.body, { childList: true, subtree: true });
    const sw = document.createElement('div');
    sw.className = 'tabs-list results-user-switch';
    sw.setAttribute('role', 'group');
    sw.setAttribute('aria-label', 'Prototype user state');
    sw.innerHTML = '<button type="button" class="tab" data-results-user="new">New user</button><button type="button" class="tab" data-results-user="existing">Existing user</button>';
    document.body.append(sw);
    const set = state => {
      document.documentElement.dataset.resultsUser = state;
      sw.querySelectorAll('[data-results-user]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.resultsUser === state)));
      try { sessionStorage.setItem(KEY, state); } catch {}
    };
    let start = 'existing';
    try { start = sessionStorage.getItem(KEY) || start; } catch {}
    const param = new URLSearchParams(location.search).get('user');
    if (param === 'new' || param === 'existing') start = param;
    set(start);
    sw.addEventListener('click', e => { const b = e.target.closest('[data-results-user]'); if (b) set(b.dataset.resultsUser); });
    // "How results work" opens the Overview's Professional learning sheet (same markup, loaded from the Overview page)
    // on its "Using evidence" tab, and behaves as it does there.
    let sheet = null, trigger = null;
    const loadSheet = async () => {
      if (sheet) return sheet;
      const html = await (await fetch('CAP-T01-Overview.dc.html')).text();
      const found = new DOMParser().parseFromString(html, 'text/html').getElementById('professional-learning');
      if (!found) return null;
      sheet = document.importNode(found, true);
      document.body.append(sheet);
      const tabs = [...sheet.querySelectorAll('[role=tab]')];
      const select = tab => tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; sheet.querySelector('#' + t.getAttribute('aria-controls')).hidden = !on; });
      sheet.selectTab = i => select(tabs[i]);
      sheet.addEventListener('click', e => {
        if (e.target.closest('[data-learning-close]') || e.target === sheet) { sheet.close(); return; }
        const tour = e.target.closest('[data-learning-tour]');
        if (tour) { const steps = sheet.querySelector('#learning-tour-steps'); steps.hidden = !steps.hidden; tour.setAttribute('aria-expanded', String(!steps.hidden)); }
        const tab = e.target.closest('[role=tab]'); if (tab) select(tab);
      });
      sheet.addEventListener('keydown', e => {
        const i = tabs.indexOf(e.target);
        if (i < 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        e.preventDefault();
        const next = tabs[e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        select(next); next.focus();
      });
      sheet.addEventListener('close', () => trigger?.focus());
      return sheet;
    };
    section.addEventListener('click', async e => {
      const opener = e.target.closest('[data-rf-guide]');
      if (!opener) return;
      e.preventDefault(); trigger = opener;
      const s = await loadSheet();
      if (s) { s.selectTab(2); s.showModal(); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
