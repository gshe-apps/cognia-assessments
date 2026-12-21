/* 14 Dec: Create test, from the designer's mock-up. When Test setup shows "Create your own test" (and when Tests →
   Create test opens it with own=1), the page becomes "Create test": a 3-step stepper, a Test details card (name,
   grade, subject, standard, what to assess, learning objective) and a Test settings card (timing
   and attempts, learner tools, order and results), with Cancel and "Find matching items" underneath.
   The existing setup fields are moved into the new cards, so validation and submit are unchanged. The new setting
   controls mirror the existing ones (data-page-setting), which the setup still reads when it continues. */
(function () {
  if (!/CAP-T04-Setup/.test(location.pathname) || document.documentElement.dataset.ctFlow) return;
  const params = new URLSearchParams(location.search), fromTests = params.get('own') === '1', fromItems = params.get('from') === 'items';
  const DRAFT = 'capCreateTestDraftV1';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    details: svg('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>'),
    sliders: svg('<path d="M4 7h5m4 0h7M4 17h9m4 0h3"/><circle cx="11" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>'),
    target: svg('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>'),
    list: svg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
    clock: svg('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
    calc: svg('<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M8 6h8M16 14v4M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01"/>'),
    shuffle: svg('<path d="m18 14 4 4-4 4m0-20 4 4-4 4M2 18h2.5c6 0 9-12 15-12H22M2 6h2.5C10.5 6 13.5 18 19.5 18H22"/>'),
    back: svg('<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>'),
    arrow: svg('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'),
    reset: svg('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>'),
    check: svg('<path d="M20 6 9 17l-5-5"/>'),
    book: svg('<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>'),
    gear: svg('<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'),
    chevLeft: svg('<path d="m15 18-6-6 6-6"/>'),
    bookmark: svg('<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>'),
  };
  const tile = icon => `<span class="item-media item-media-icon ct-icon">${icon}</span>`;
  // 20 Dec (designer mock-up): the items the test was made from, for the subtitle and the standards.
  const testModel = () => { try { return JSON.parse(localStorage.getItem('cogniaAssessmentTestsV1') || '{}') || {}; } catch { return {}; } };
  const fromItemsList = () => { const m = testModel(); const t = (m.tests || []).find(x => x.id === m.active) || (m.tests || [])[0]; return t?.questions || []; };
  const itemPts = q => Number(q.marks || String(q.req || '').match(/worth (\d+) points?/)?.[1] || 1);
  const itemMins = q => /short|written|extended|essay|text/i.test(q.type || '') ? 4 : 2;
  const seg = (name, label, opts, value) => `<div class="field"><span class="label" id="ct-${name}-label">${label}</span><div class="tabs-list ct-seg" role="group" aria-labelledby="ct-${name}-label" data-ct-seg="${name}">${opts.map(o => `<button type="button" class="tab" aria-pressed="${o === value}" data-value="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`;
  const TOOLS = ['Read aloud', 'Ruler', 'Fraction bars', 'Highlighter'];
  const SCORES = {'Right away': 'After submission', 'After scoring': 'After all sessions close', 'When I release': 'Do not show'};
  const select = (id, label, options, value, extra = '') => `<div class="field"><label class="label" for="${id}">${label}</label><span class="select-wrap"><select class="select" id="${id}" ${extra}>${options.map(([v, t]) => `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></span></div>`;
  let draft = {};
  try { draft = JSON.parse(localStorage.getItem(DRAFT) || '{}') || {}; } catch {}
  if (fromItems) { try { const model = JSON.parse(localStorage.getItem('cogniaAssessmentTestsV1') || '{}'); let picked = ''; try { picked = JSON.parse(localStorage.getItem('cogniaAssessmentIntentV1') || 'null')?.text || ''; } catch {} draft = {intent: model.intent?.text || picked, tools: draft.tools, instructions: draft.instructions}; } catch { draft = {}; } }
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
        <div class="ct-card-head">${tile(I.book)}<div class="ct-card-title"><h2 class="text-body-base font-semibold" id="ct-details-title">Test details</h2><p class="text-body-base text-muted-foreground">What learners will see on the cover</p></div></div>
        <div class="ct-fields" data-ct-fields></div>
      </div></section>
      <section class="card ct-card" aria-labelledby="ct-settings-title"><div class="card-content ct-body">
        <div class="ct-card-head">${tile(I.gear)}<div class="ct-card-title"><h2 class="text-body-base font-semibold" id="ct-settings-title">Test settings</h2><p class="text-body-base text-muted-foreground">Defaults. You can change them for each class when you assign.</p></div></div>
        <div class="ct-pair">${select('ct-limit', 'Time limit', [['None', 'No time limit'], ['5 minutes', '5 minutes'], ['10 minutes', '10 minutes'], ['15 minutes', '15 minutes'], ['20 minutes', '20 minutes']], '', 'data-ct-set="limit"')}${select('ct-attempts', 'Attempts', [['One attempt only', '1'], ['2 attempts', '2'], ['3 attempts', '3']], '', 'data-ct-set="attempts"')}</div>
        ${seg('calc', 'Calculator', ['None', 'Basic', 'Scientific', 'Graphing'], 'None')}
        <div class="field"><span class="label" id="ct-tools-label">Learner tools</span><div class="ct-tools" role="group" aria-labelledby="ct-tools-label">${TOOLS.map(t => { const on = (draft.tools || ['Read aloud']).includes(t); return `<button type="button" class="btn ${on ? '' : 'btn-secondary '}btn-pill ct-tool" aria-pressed="${on}" data-ct-tool="${esc(t)}">${on ? I.check : ''}${esc(t)}</button>`; }).join('')}</div></div>
        <div class="separator" role="none"></div>
        <div class="ct-row"><span class="ct-row-copy"><span class="text-body-base font-semibold" id="ct-qorder-label">Shuffle question order</span><span class="text-body-base text-muted-foreground" id="ct-qorder-sub" data-ct-sub="questionOrder">Same order for everyone</span></span><button type="button" class="switch" role="switch" aria-checked="false" aria-labelledby="ct-qorder-label" aria-describedby="ct-qorder-sub" data-ct-switch="questionOrder" data-on="Shuffle" data-off="As created"></button></div>
        <div class="ct-row"><span class="ct-row-copy"><span class="text-body-base font-semibold" id="ct-aorder-label">Shuffle answer options</span><span class="text-body-base text-muted-foreground" id="ct-aorder-sub">For multiple choice items</span></span><button type="button" class="switch" role="switch" aria-checked="false" aria-labelledby="ct-aorder-label" aria-describedby="ct-aorder-sub" data-ct-switch="optionOrder" data-on="Shuffle" data-off="As created"></button></div>
        ${seg('scores', 'Learners see their scores', Object.keys(SCORES), 'Right away')}
      </div></section>
      <p class="sr-only" role="status" aria-live="polite" data-ct-live></p>`;
    details.append(cards);
    const fields = cards.querySelector('[data-ct-fields]'), pair = document.createElement('div');
    pair.className = 'ct-pair';
    pair.append(...[grade, subject].filter(Boolean));
    // 20 Dec (designer mock-up): name, what to check, grade and subject, standards, instructions.
    const check = document.createElement('div'); check.className = 'field';
    check.innerHTML = `<label class="label" for="ct-intent">What should this test check?</label><textarea class="textarea" id="ct-intent" rows="2" placeholder="For example: Can learners compare fractions using a number line and explain their reasoning?">${esc(draft.intent || '')}</textarea>${fromItems ? '' : `<div class="ct-objective"><button type="button" class="btn btn-ghost btn-sm" data-ct-objective aria-haspopup="menu" aria-expanded="false" aria-controls="ct-objective-menu">${I.list}Choose a learning objective</button><div class="menu ct-objective-menu" id="ct-objective-menu" role="menu" hidden></div></div>`}`;
    const stds = [...new Set(fromItemsList().map(q => q.std || q.standard).filter(Boolean))];
    const pills = document.createElement('div'); pills.className = 'field';
    pills.innerHTML = `<span class="label" id="ct-stds-label">Standards<span class="text-muted-foreground ct-label-note">from your items</span></span><ul class="ct-stds" aria-labelledby="ct-stds-label">${stds.map(c => `<li class="badge badge-secondary ct-std">${esc(c)}</li>`).join('')}</ul>`;
    const how = document.createElement('div'); how.className = 'field';
    how.innerHTML = `<label class="label" for="ct-instructions">Instructions for learners<span class="text-muted-foreground ct-label-note">optional</span></label><input class="input" id="ct-instructions" placeholder="For example: Show your thinking. Simplify your answers." value="${esc(draft.instructions || '')}">`;
    const useItems = fromItems && stds.length;
    if (useItems && standard) standard.hidden = true;
    fields.append(...[name, check, pair, useItems ? pills : null, standard, how].filter(Boolean));
    fields.querySelectorAll('.label .field-error, label .field-error').forEach(e => e.remove());
    const gl = grade?.querySelector('.label, label'); if (gl && /Grade level/.test(gl.firstChild?.textContent || '')) gl.firstChild.textContent = 'Grade';
    if (standard && !standard.querySelector('[data-ct-skill]')) standard.insertAdjacentHTML('beforeend', '<p class="text-body-small text-muted-foreground" data-ct-skill></p>');
    if (name) { const label = name.querySelector('label'); if (label) label.firstChild.textContent = 'Test name'; }
    if (standard) { const label = standard.querySelector('label'); if (label) label.textContent = 'Standard'; }

    const live = cards.querySelector('[data-ct-live]');
    const syncFromOrig = () => {
      cards.querySelectorAll('[data-ct-set]').forEach(c => { const v = origValue(c.dataset.ctSet); if (v && c.value !== v) c.value = v; });
      cards.querySelectorAll('[data-ct-switch]').forEach(c => c.setAttribute('aria-checked', String(origValue(c.dataset.ctSwitch) === c.dataset.on)));
      const calc = origValue('calculator') === 'Allowed' ? (origValue('calculatorType') || 'Basic') : 'None';
      const shown = Object.keys(SCORES).find(k => SCORES[k] === origValue('results')) || 'Right away';
      [['calc', calc], ['scores', shown]].forEach(([n, v]) => cards.querySelectorAll(`[data-ct-seg="${n}"] .tab`).forEach(t => t.setAttribute('aria-pressed', String(t.dataset.value === v))));
    };
    const syncSkill = () => {
      const el = cards.querySelector('[data-ct-skill]'), sel = document.getElementById('cap-standard-select');
      if (!el || !sel) return;
      const code = sel.value || '', g = parseInt(code, 10), chosen = parseInt(document.querySelector('#uc-grade [aria-checked="true"], #uc-grade input:checked')?.value || document.getElementById('uc-grade-value')?.textContent.replace(/\D/g, '') || '', 10);
      el.textContent = !code ? '' : !chosen || g === chosen ? 'On-grade skill' : g < chosen ? 'Prior grade skill' : 'Above grade skill';
      el.hidden = !el.textContent;
    };
    syncFromOrig(); syncSkill();
    document.getElementById('cap-standard-select')?.addEventListener('change', syncSkill);
    document.getElementById('uc-grade')?.addEventListener('change', () => setTimeout(syncSkill));

    cards.addEventListener('change', e => {
      const c = e.target;
      if (c.dataset.ctSet) setOrig(c.dataset.ctSet, c.value);
    });
    cards.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const segBox = b.closest('[data-ct-seg]');
      if (segBox) { const v = b.dataset.value; if (segBox.dataset.ctSeg === 'calc') { setOrig('calculator', v === 'None' ? 'Not allowed' : 'Allowed'); if (v !== 'None') setOrig('calculatorType', v); } else setOrig('results', SCORES[v]); syncFromOrig(); return; }
      if (b.dataset.ctTool) { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('btn-secondary', !on); b.innerHTML = (on ? I.check : '') + esc(b.dataset.ctTool); saveDraft(); return; }
      if (b.dataset.ctSwitch) { const on = b.getAttribute('aria-checked') !== 'true'; setOrig(b.dataset.ctSwitch, on ? b.dataset.on : b.dataset.off); syncFromOrig(); return; }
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
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { const m = cards.querySelector('#ct-objective-menu'); if (m && !m.hidden) { m.hidden = true; cards.querySelector('[data-ct-objective]').setAttribute('aria-expanded', 'false'); cards.querySelector('[data-ct-objective]').focus(); } } });
  }

  function saveDraft() {
    const intent = document.getElementById('ct-intent')?.value.trim() || '';
    try { localStorage.setItem(DRAFT, JSON.stringify({ name: document.getElementById('cap-test-name')?.value.trim() || '', intent, instructions: document.getElementById('ct-instructions')?.value.trim() || '', tools: [...document.querySelectorAll('[data-ct-tool][aria-pressed="true"]')].map(b => b.dataset.ctTool), savedAt: Date.now() })); } catch {}
  }
  function leave() {
    if (fromItems) { let source='library'; try { source=JSON.parse(sessionStorage.getItem('capItemBuildSelectionV1')||'{}').source||'library'; } catch {} location.assign('CAP-T12-QuestionLibrary.dc.html?restoreSelection=1'+(source==='mine'?'&view=mine':'')); return; }
    if (fromTests) { location.assign('CAP-T21-AssessmentLibrary.dc.html'); return; }
    document.querySelector('[data-create-own]')?.click();
  }

  function heading(on) {
    const h1 = document.getElementById('cap-setup-page-title'), head = h1?.closest('.cap-setup-page-heading');
    if (!head) return;
    // 21 Dec (flow QC): a test started from chosen items stays under Item Library in the navigation.
    if (fromItems) document.querySelectorAll('.shell-nav a').forEach(a => { const on = /CAP-T12-/.test(a.getAttribute('href') || ''); if (a.classList.contains('on') !== on) a.classList.toggle('on', on); if (on && a.getAttribute('aria-current') !== 'page') a.setAttribute('aria-current', 'page'); else if (!on && a.hasAttribute('aria-current')) a.removeAttribute('aria-current'); });
    let bar = head.querySelector('.ct-head-extra');
    if (!on) { bar?.remove(); head.classList.remove('ct-head'); return; }
    if (h1.textContent !== 'Create your test') h1.textContent = 'Create your test';
    const back = head.querySelector('[data-entry-back]'); if (back && !back.classList.contains('ct-back')) { back.classList.add('ct-back', 'btn-pill'); back.innerHTML = I.chevLeft; }
    if (fromItems && !head.querySelector('.ct-sub')) { const list = fromItemsList(); if (list.length) { const n = list.length, p = list.reduce((a, q) => a + itemPts(q), 0), mins = list.reduce((a, q) => a + itemMins(q), 0); h1.insertAdjacentHTML('afterend', `<p class="text-body-base text-muted-foreground ct-sub">${n} ${n === 1 ? 'item' : 'items'} from Item Library<span class="cap-tcard-sep">${p} ${p === 1 ? 'point' : 'points'}</span><span class="cap-tcard-sep">~${mins} min</span></p>`); } }
    head.classList.add('ct-head');
    if (bar) return;
    /* 20 Dec (designer): no steps and no Cancel. The top right has an icon Save and one primary action: "Find matching
       items", or "Review" when the test already has its items and an intent, which opens the test booklet. */
    // 20 Dec (designer mock-up): a labelled "Save draft" and "Review your test".
    head.insertAdjacentHTML('beforeend', `<div class="ct-head-extra ct-head-actions"><button type="button" class="btn btn-secondary btn-lg" data-ct-save>${I.bookmark}<span>Save draft</span></button><button type="button" class="btn btn-lg" data-ct-go></button></div>`);
    const go = head.querySelector('[data-ct-go]');
    const hasItems = () => { if (!fromItems) return false; try { return (JSON.parse(localStorage.getItem('cogniaAssessmentTestsV1') || '{}').tests || []).some(t => (t.questions || []).length); } catch { return false; } };
    const ready = () => hasItems() && Boolean(document.getElementById('ct-intent')?.value.trim());
    const label = () => { const r = ready(); if (go.dataset.mode === String(r)) return; go.dataset.mode = String(r); go.innerHTML = r ? 'Review your test' : 'Find matching items' + I.arrow; };
    label();
    document.addEventListener('input', e => { if (e.target.id === 'ct-intent') label(); });
    go.addEventListener('click', () => {
      saveDraft();
      if (!ready()) { if (fromItems) try { sessionStorage.setItem('capFromItemsFlowV1', '1'); } catch {} document.querySelector('[data-entry-progress] [type="submit"]')?.click(); return; }
      try {
        const key = 'cogniaAssessmentTestsV1', m = JSON.parse(localStorage.getItem(key) || '{}'), name = document.getElementById('cap-test-name')?.value.trim();
        m.intent = { ...(m.intent || {}), text: document.getElementById('ct-intent').value.trim() };
        const t = (m.tests || []).find(x => x.id === m.active) || m.tests[0];
        if (name && t) t.title = name;
        const how = document.getElementById('ct-instructions')?.value.trim(); if (t) t.instructions = how || '';
        // The test settings travel with the test, so Confirm shows what was chosen here.
        const picked = {}; document.querySelectorAll('[data-page-setting]').forEach(c => { const v = c.matches('[role="switch"]') ? (c.getAttribute('aria-checked') === 'true' ? c.dataset.on : c.dataset.off) : c.value; if (v) picked[c.dataset.pageSetting] = v; });
        m.settings = { ...(window.capAssessmentSetup?.settingDefaults || {}), ...(m.settings || {}), ...picked, tools: [...document.querySelectorAll('[data-ct-tool][aria-pressed="true"]')].map(b => b.dataset.ctTool) };
        localStorage.setItem(key, JSON.stringify(m));
      } catch {}
      location.assign('CAP-T06-Review.dc.html?stage=details' + (fromItems ? '&from=items&back=setup' : ''));
    });
    head.querySelector('[data-ct-save]').addEventListener('click', e => {
      saveDraft();
      const b = e.currentTarget; b.lastChild.textContent = 'Saved';
      const live = document.querySelector('[data-ct-live]'); if (live) live.textContent = 'Draft saved';
      setTimeout(() => { b.lastChild.textContent = 'Save draft'; }, 2000);
    });
  }

  let opened = false;
  function patch() {
    const details = document.querySelector('[data-entry-details]');
    if (!details) return;
    if (fromTests && !opened) { const own = document.querySelector('[data-create-own]'); if (own && own.getAttribute('aria-expanded') !== 'true' && document.querySelector('[data-entry-tests]') && !document.querySelector('[data-entry-tests]').hidden) { opened = true; own.click(); } }
    const on = !details.hidden && (fromItems || Boolean(document.querySelector('[data-entry-tests]')));
    if ((document.documentElement.dataset.createTest === '1') !== on) { if (on) document.documentElement.dataset.createTest = '1'; else delete document.documentElement.dataset.createTest; }
    if (on && !details.classList.contains('ct-layout')) build(details);
    heading(on);
    if (on && fromTests) { const back = document.querySelector('[data-entry-back]'); if (back && !back.dataset.ctBack) { back.dataset.ctBack = '1'; back.addEventListener('click', e => { if (document.documentElement.dataset.createTest) { e.stopImmediatePropagation(); leave(); } }, true); } }
  }
  const start = () => { patch(); new MutationObserver(patch).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
