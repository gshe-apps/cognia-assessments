/* 14 Dec: Create test, from the designer's mock-up. When Test setup shows "Create your own test" (and when Tests →
   Create test opens it with own=1), the page becomes "Create test": a 3-step stepper, a Test details card (name,
   grade, subject, standard, what to assess, learning objective, item preferences) and a Test settings card (timing
   and attempts, learner tools, order and results), with Cancel and "Find matching items" underneath.
   The existing setup fields are moved into the new cards, so validation and submit are unchanged. The new setting
   controls mirror the existing ones (data-page-setting), which the setup still reads when it continues. */
(function () {
  if (!/CAP-T04-Setup/.test(location.pathname)) return;
  const params = new URLSearchParams(location.search), fromTests = params.get('own') === '1';
  const DRAFT = 'capCreateTestDraftV1';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    sliders: svg('<path d="M4 7h5m4 0h7M4 17h9m4 0h3"/><circle cx="11" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>'),
    target: svg('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>'),
    list: svg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
    layers: svg('<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>'),
    chevron: svg('<path d="m6 9 6 6 6-6"/>'),
    clock: svg('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
    calc: svg('<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M8 6h8M16 14v4M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01"/>'),
    shuffle: svg('<path d="m18 14 4 4-4 4m0-20 4 4-4 4M2 18h2.5c6 0 9-12 15-12H22M2 6h2.5C10.5 6 13.5 18 19.5 18H22"/>'),
    back: svg('<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>'),
    arrow: svg('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'),
    reset: svg('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'),
    check: svg('<path d="M20 6 9 17l-5-5"/>'),
  };
  const tile = icon => `<span class="item-media icon-accent ct-icon">${icon}</span>`;
  const select = (id, label, options, value, extra = '') => `<div class="field"><label class="label" for="${id}">${label}</label><span class="select-wrap"><select class="select" id="${id}" ${extra}>${options.map(([v, t]) => `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></span></div>`;
  let draft = {};
  try { draft = JSON.parse(localStorage.getItem(DRAFT) || '{}') || {}; } catch {}
  const prefs = { count: draft.prefs?.count || '6', types: draft.prefs?.types || ['Multiple choice', 'Short answer'], dok: draft.prefs?.dok || ['1', '2'] };
  // Learning objectives for the sample standards; other standards get two general ones.
  const OBJECTIVES = {
    '4.NF.A.1': ['Recognise and generate equivalent fractions', 'Explain why two fractions are equivalent using a model'],
    '4.NF.A.2': ['Compare two fractions with different numerators and denominators', 'Compare fractions using a number line and explain their reasoning'],
    '4.NF.B.3': ['Add and subtract fractions with like denominators', 'Decompose a fraction into a sum of fractions'],
    '5.NF.A.1': ['Add and subtract fractions with unlike denominators', 'Use equivalent fractions to find a common denominator'],
    '5.NF.A.2': ['Solve word problems that add and subtract fractions', 'Check whether an answer to a fraction word problem is reasonable'],
    '5.NF.B.4': ['Multiply a fraction by a whole number or a fraction', 'Model fraction multiplication with an area model'],
    '5.NF.B.6': ['Solve real-world problems that multiply fractions', 'Explain the size of a product compared with its factors'],
  };
  const TYPES = ['Multiple choice', 'Short answer', 'Extended response'];
  const prefLine = () => [prefs.count + ' items', ...prefs.types, prefs.dok.length ? 'DOK ' + prefs.dok.join(' and ') : ''].filter(Boolean);

  // The existing setting controls the setup reads on continue.
  const orig = key => document.getElementById('cap-page-' + key);
  const origValue = key => { const c = orig(key); if (!c) return ''; return c.matches('[role="switch"]') ? (c.getAttribute('aria-checked') === 'true' ? c.dataset.on : c.dataset.off) : c.value; };
  const setOrig = (key, value) => {
    const c = orig(key); if (!c) return;
    if (c.matches('[role="switch"]')) { if ((c.getAttribute('aria-checked') === 'true') !== (value === c.dataset.on)) c.click(); return; }
    if (c.value !== value) { c.value = value; c.dispatchEvent(new Event('change', { bubbles: true })); }
  };

  function build(details) {
    details.classList.add('ct-layout');
    const name = document.querySelector('[data-test-name-field]'), grade = document.getElementById('uc-grade')?.closest('.field'), subject = document.getElementById('uc-subject')?.closest('.field'), standard = document.getElementById('cap-standard-select')?.closest('.field');
    const s = window.capAssessmentSetup?.settingDefaults || {};
    const cards = document.createElement('div');
    cards.className = 'ct-cards';
    cards.innerHTML = `
      <section class="card ct-card" aria-labelledby="ct-details-title"><div class="card-content ct-body">
        <div class="ct-card-head">${tile(I.sliders)}<h2 class="text-body-base font-semibold" id="ct-details-title">Test details</h2></div>
        <div class="ct-fields" data-ct-fields></div>
        <div class="separator" role="none"></div>
        <div class="field ct-assess"><label class="label ct-assess-label" for="ct-intent">${tile(I.target)}<span class="text-body-base font-semibold">What would you like to assess?</span></label>
          <textarea class="textarea" id="ct-intent" rows="3" placeholder="For example: Can learners compare fractions using a number line and explain their reasoning?">${esc(draft.intent || '')}</textarea></div>
        <div class="ct-objective"><button type="button" class="btn btn-ghost btn-sm" data-ct-objective aria-haspopup="menu" aria-expanded="false" aria-controls="ct-objective-menu">${I.list}Choose a learning objective</button><div class="menu ct-objective-menu" id="ct-objective-menu" role="menu" hidden></div></div>
        <div class="ct-prefs">
          <button type="button" class="ct-prefs-toggle" data-ct-prefs aria-expanded="false" aria-controls="ct-prefs-panel">${tile(I.layers)}<span class="ct-prefs-text"><span class="text-body-base font-semibold">Item preferences</span><span class="text-body-small text-muted-foreground ct-prefs-line" data-ct-prefs-line></span></span><span class="ct-chevron">${I.chevron}</span></button>
          <div class="ct-prefs-panel" id="ct-prefs-panel" hidden>
            ${select('ct-count', 'Number of items', ['4', '6', '8', '10', '12'].map(n => [n, n + ' items']), prefs.count)}
            <div class="field" role="group" aria-labelledby="ct-types-label"><p class="label" id="ct-types-label">Item types</p><div class="tabs-list ct-toggles">${TYPES.map(t => `<button type="button" class="tab" data-ct-type="${esc(t)}" aria-pressed="${prefs.types.includes(t)}">${esc(t)}</button>`).join('')}</div></div>
            <div class="field" role="group" aria-labelledby="ct-dok-label"><p class="label" id="ct-dok-label">Depth of knowledge</p><div class="tabs-list ct-toggles">${['1', '2', '3'].map(d => `<button type="button" class="tab" data-ct-dok="${d}" aria-pressed="${prefs.dok.includes(d)}">DOK ${d}</button>`).join('')}</div></div>
          </div>
        </div>
      </div></section>
      <section class="card ct-card" aria-labelledby="ct-settings-title"><div class="card-content ct-body">
        <div class="ct-card-head">${tile(I.sliders)}<div class="ct-card-title"><h2 class="text-body-base font-semibold" id="ct-settings-title">Test settings</h2><p class="text-body-small text-muted-foreground">Confirm these defaults when assigning the assessment.</p></div><button type="button" class="btn btn-ghost btn-sm" data-ct-reset>${I.reset}Reset</button></div>
        <div class="separator" role="none"></div>
        <div class="ct-section"><h3 class="ct-section-head text-body-base font-semibold">${I.clock}Timing and attempts</h3>
          <div class="ct-pair">${select('ct-attempts', 'Attempts', [['One attempt only', '1 attempt'], ['2 attempts', '2 attempts'], ['3 attempts', '3 attempts']], '', 'data-ct-set="attempts"')}${select('ct-limit', 'Time limit', [['None', 'No time limit'], ['5 minutes', '5 minutes'], ['10 minutes', '10 minutes'], ['15 minutes', '15 minutes'], ['20 minutes', '20 minutes']], '', 'data-ct-set="limit"')}</div></div>
        <div class="separator" role="none"></div>
        <div class="ct-section"><h3 class="ct-section-head text-body-base font-semibold">${I.calc}Learner tools</h3>
          <div class="ct-row"><span class="text-body-small font-semibold" id="ct-calc-label">Calculator</span><span class="select-wrap ct-row-select"><label class="sr-only" for="ct-calc-type">Calculator type</label><select class="select" id="ct-calc-type" data-ct-set="calculatorType"><option>Basic</option><option>Scientific</option><option>Graphing</option></select></span><button type="button" class="switch" role="switch" aria-checked="false" aria-labelledby="ct-calc-label" data-ct-switch="calculator" data-on="Allowed" data-off="Not allowed"></button></div>
          <div class="ct-row"><span class="text-body-small font-semibold" id="ct-notes-label">Notes</span><button type="button" class="switch" role="switch" aria-checked="false" aria-labelledby="ct-notes-label" data-ct-switch="notes" data-on="Allowed" data-off="Not allowed"></button></div></div>
        <div class="separator" role="none"></div>
        <div class="ct-section"><h3 class="ct-section-head text-body-base font-semibold">${I.shuffle}Order and results</h3>
          <div class="ct-pair">${select('ct-item-order', 'Item order', [['As created', 'As created'], ['Shuffle', 'Shuffle']], '', 'data-ct-set="questionOrder"')}${select('ct-answer-order', 'Answer order', [['As created', 'As created'], ['Shuffle', 'Shuffle']], '', 'data-ct-set="optionOrder"')}</div>
          ${select('ct-results', 'Show results', [['After submission', 'After submission'], ['After all sessions close', 'After all sessions close'], ['Do not show', 'Do not show']], '', 'data-ct-set="results"')}</div>
      </div></section>
      <div class="ct-foot"><button type="button" class="btn btn-ghost btn-lg" data-ct-cancel>Cancel</button><button type="button" class="btn btn-lg" data-ct-next>Find matching items${I.arrow}</button></div>
      <p class="sr-only" role="status" aria-live="polite" data-ct-live></p>`;
    details.append(cards);
    const fields = cards.querySelector('[data-ct-fields]'), pair = document.createElement('div');
    pair.className = 'ct-pair';
    pair.append(...[grade, subject].filter(Boolean));
    fields.append(...[name, pair, standard].filter(Boolean));
    if (standard && !standard.querySelector('[data-ct-skill]')) standard.insertAdjacentHTML('beforeend', '<p class="text-body-small text-muted-foreground" data-ct-skill></p>');
    if (name) { const label = name.querySelector('label'); if (label) label.firstChild.textContent = 'Test name '; }
    if (standard) { const label = standard.querySelector('label'); if (label) label.textContent = 'Standard'; }

    const live = cards.querySelector('[data-ct-live]');
    const syncFromOrig = () => {
      cards.querySelectorAll('[data-ct-set]').forEach(c => { const v = origValue(c.dataset.ctSet); if (v && c.value !== v) c.value = v; });
      cards.querySelectorAll('[data-ct-switch]').forEach(c => c.setAttribute('aria-checked', String(origValue(c.dataset.ctSwitch) === c.dataset.on)));
      const calcOn = cards.querySelector('[data-ct-switch="calculator"]').getAttribute('aria-checked') === 'true';
      cards.querySelector('#ct-calc-type').disabled = !calcOn;
    };
    const syncSkill = () => {
      const el = cards.querySelector('[data-ct-skill]'), sel = document.getElementById('cap-standard-select');
      if (!el || !sel) return;
      const code = sel.value || '', g = parseInt(code, 10), chosen = parseInt(document.querySelector('#uc-grade [aria-checked="true"], #uc-grade input:checked')?.value || document.getElementById('uc-grade-value')?.textContent.replace(/\D/g, '') || '', 10);
      el.textContent = !code ? '' : !chosen || g === chosen ? 'On-grade skill' : g < chosen ? 'Prior grade skill' : 'Above grade skill';
      el.hidden = !el.textContent;
    };
    const drawPrefs = () => { cards.querySelector('[data-ct-prefs-line]').innerHTML = prefLine().map(esc).map(t => `<span>${t}</span>`).join('<span class="separator separator-vertical" role="none"></span>'); };
    syncFromOrig(); syncSkill(); drawPrefs();
    document.getElementById('cap-standard-select')?.addEventListener('change', syncSkill);
    document.getElementById('uc-grade')?.addEventListener('change', () => setTimeout(syncSkill));

    cards.addEventListener('change', e => {
      const c = e.target;
      if (c.dataset.ctSet) setOrig(c.dataset.ctSet, c.value);
      if (c.id === 'ct-count') { prefs.count = c.value; drawPrefs(); }
    });
    cards.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.ctSwitch) { const on = b.getAttribute('aria-checked') !== 'true'; setOrig(b.dataset.ctSwitch, on ? b.dataset.on : b.dataset.off); syncFromOrig(); return; }
      if (b.dataset.ctType || b.dataset.ctDok) {
        const list = b.dataset.ctType ? prefs.types : prefs.dok, value = b.dataset.ctType || b.dataset.ctDok, on = b.getAttribute('aria-pressed') !== 'true';
        if (!on && list.length === 1) return; // keep at least one
        on ? list.push(value) : list.splice(list.indexOf(value), 1);
        if (b.dataset.ctDok) list.sort();
        else list.sort((x, y) => TYPES.indexOf(x) - TYPES.indexOf(y));
        b.setAttribute('aria-pressed', String(on)); drawPrefs(); return;
      }
      if (b.hasAttribute('data-ct-prefs')) { const open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(open)); cards.querySelector('#ct-prefs-panel').hidden = !open; return; }
      if (b.hasAttribute('data-ct-reset')) {
        Object.entries(s).forEach(([k, v]) => setOrig(k, v)); syncFromOrig(); live.textContent = 'Test settings reset to the defaults'; return;
      }
      if (b.hasAttribute('data-ct-objective')) {
        const menu = cards.querySelector('#ct-objective-menu'), open = menu.hidden;
        if (open) {
          const sel = document.getElementById('cap-standard-select'), code = sel?.value || '', topic = ((sel?.selectedOptions[0]?.textContent || '').split(' - ')[1] || 'this standard').toLowerCase();
          const objectives = OBJECTIVES[code] || [`Show understanding of ${topic}`, `Apply ${topic} to a new problem and explain their reasoning`];
          menu.innerHTML = objectives.map(o => `<button type="button" class="menu-item" role="menuitem" data-ct-pick="${esc('Can learners ' + o[0].toLowerCase() + o.slice(1) + '?')}">${esc(o)}</button>`).join('');
        }
        menu.hidden = !open; b.setAttribute('aria-expanded', String(open));
        if (open) menu.querySelector('button')?.focus();
        return;
      }
      if (b.dataset.ctPick) { const t = cards.querySelector('#ct-intent'); t.value = b.dataset.ctPick; cards.querySelector('#ct-objective-menu').hidden = true; cards.querySelector('[data-ct-objective]').setAttribute('aria-expanded', 'false'); t.focus(); return; }
      if (b.hasAttribute('data-ct-cancel')) { leave(); return; }
      if (b.hasAttribute('data-ct-next')) {
        saveDraft();
        document.querySelector('[data-entry-progress] [type="submit"]')?.click();
      }
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { const m = cards.querySelector('#ct-objective-menu'); if (!m.hidden) { m.hidden = true; cards.querySelector('[data-ct-objective]').setAttribute('aria-expanded', 'false'); cards.querySelector('[data-ct-objective]').focus(); } } });
  }

  function saveDraft() {
    const intent = document.getElementById('ct-intent')?.value.trim() || '';
    try { localStorage.setItem(DRAFT, JSON.stringify({ name: document.getElementById('cap-test-name')?.value.trim() || '', intent, prefs, savedAt: Date.now() })); } catch {}
  }
  function leave() {
    if (fromTests) { location.assign('CAP-T21-AssessmentLibrary.dc.html'); return; }
    document.querySelector('[data-create-own]')?.click();
  }

  function heading(on) {
    const h1 = document.getElementById('cap-setup-page-title'), head = h1?.closest('.cap-setup-page-heading');
    if (!head) return;
    let bar = head.querySelector('.ct-head-extra');
    if (!on) { bar?.remove(); head.classList.remove('ct-head'); return; }
    if (h1.textContent !== 'Create test') h1.textContent = 'Create test';
    head.classList.add('ct-head');
    if (bar) return;
    head.insertAdjacentHTML('beforeend', `<div class="ct-head-extra"><ol class="ct-steps" aria-label="Create test steps">
      <li aria-current="step"><span class="ct-step-num">1</span><span class="text-body-small font-semibold">Test setup</span></li>
      <li><span class="ct-step-num">2</span><span class="text-body-small text-muted-foreground">Choose items</span></li>
      <li><span class="ct-step-num">3</span><span class="text-body-small text-muted-foreground">Review</span></li></ol>
      <button type="button" class="btn btn-outline" data-ct-save>Save draft</button></div>`);
    head.querySelector('[data-ct-save]').addEventListener('click', e => {
      saveDraft();
      const b = e.currentTarget; b.innerHTML = I.check + 'Draft saved';
      const live = document.querySelector('[data-ct-live]'); if (live) live.textContent = 'Draft saved';
      setTimeout(() => { b.textContent = 'Save draft'; }, 2000);
    });
  }

  let opened = false;
  function patch() {
    const details = document.querySelector('[data-entry-details]');
    if (!details) return;
    if (fromTests && !opened) { const own = document.querySelector('[data-create-own]'); if (own && own.getAttribute('aria-expanded') !== 'true' && document.querySelector('[data-entry-tests]') && !document.querySelector('[data-entry-tests]').hidden) { opened = true; own.click(); } }
    const on = !details.hidden && Boolean(document.querySelector('[data-entry-tests]'));
    if ((document.documentElement.dataset.createTest === '1') !== on) { if (on) document.documentElement.dataset.createTest = '1'; else delete document.documentElement.dataset.createTest; }
    if (on && !details.classList.contains('ct-layout')) build(details);
    heading(on);
    if (on && fromTests) { const back = document.querySelector('[data-entry-back]'); if (back && !back.dataset.ctBack) { back.dataset.ctBack = '1'; back.addEventListener('click', e => { if (document.documentElement.dataset.createTest) { e.stopImmediatePropagation(); leave(); } }, true); } }
  }
  const start = () => { patch(); new MutationObserver(patch).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
