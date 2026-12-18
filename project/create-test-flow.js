/* 18 Dec: Create test, from the designer's second set of mock-ups (create-test-v2-1-setup, create-test-v2-2-items).
   Assessment Builder → Create test opens CAP-T04-Setup with own=1. This takes over the content inside <main>
   (the header and footer stay as they are) with two steps:
   1 Test setup: what to assess (with suggestions), test details (name, grade, subject,
     a standard matched to the intent), defaults for assigning and learner tools, and a Your test card that counts
     the matching items by source.
   2 Choose items: the intent, Item Library search with filter chips, item cards in two columns (Add / Added),
     and a Your test panel with totals, a reorderable list, evidence for the standard and Continue to review.
   Continue to review writes the test to cogniaAssessmentTestsV1 and opens Review, as the older setup did.
   The older Create test layout (create-test-page.js) stands down while this flow is on. */
(function () {
  'use strict';
  const params = new URLSearchParams(location.search);
  if (!/CAP-T04-Setup/.test(location.pathname) || params.get('own') !== '1' || params.get('from') === 'items') return;
  document.documentElement.dataset.ctFlow = '1';

  const KEY = 'capCreateTestFlowV1';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    clock: '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
    calc: '<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><path d="M16 14v4M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M8 18h.01M12 18h.01"/>',
    shuffle: '<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.97a4 4 0 0 0 3.3-1.7l5.46-8.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.97a4 4 0 0 1 3.3 1.7l5.46 8.6a4 4 0 0 0 3.3 1.7H22"/>',
    back: '<path d="m15 18-6-6 6-6"/>', folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>', arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', check: '<path d="M20 6 9 17l-5-5"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>', x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', chev: '<path d="m6 9 6 6 6-6"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    details: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    sliders: '<path d="M4 7h5m4 0h7M4 17h9m4 0h3"/><circle cx="11" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>', search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
    mc: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/>', ms: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="m9 12 2 2 4-4"/>',
    short: '<path d="M4 7h16M4 12h10M4 17h7"/>', fraction: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
    written: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'
  };
  const TYPE = {mc: ['Multiple choice', 'auto-scored', 3], ms: ['Multiple select', 'auto-scored', 3], short: ['Short answer', 'you score it', 4], fraction: ['Fraction input', 'auto-scored', 3], written: ['Written response', 'you score it', 6]};
  const LEGACY_TYPE = {mc: 'Multiple choice', ms: 'Multiple select', short: 'Short answer', fraction: 'Fraction input', written: 'Extended text'};

  /* Standards: code → grade, subject, short name (the suggested test name) and description. */
  const STD = {
    '4.NF.A.1': ['4', 'Mathematics', 'Equivalent fractions', 'Explain why fractions are equivalent using visual models'],
    '4.NF.A.2': ['4', 'Mathematics', 'Comparing fractions', 'Compare two fractions with different numerators and denominators'],
    '4.NF.B.3': ['4', 'Mathematics', 'Adding fractions', 'Add and subtract fractions with like denominators'],
    '5.NF.A.1': ['5', 'Mathematics', 'Fractions with unlike denominators', 'Add and subtract fractions with unlike denominators using equivalent fractions'],
    '5.NF.A.2': ['5', 'Mathematics', 'Fraction word problems', 'Solve word problems that add and subtract fractions with unlike denominators'],
    '5.NF.B.4': ['5', 'Mathematics', 'Multiplying fractions', 'Multiply a fraction or whole number by a fraction'],
    '5.NF.B.6': ['5', 'Mathematics', 'Fraction multiplication problems', 'Solve real world problems that multiply fractions and mixed numbers'],
    '5.MD.C.5': ['5', 'Mathematics', 'Volume of prisms', 'Find the volume of rectangular prisms by multiplying and adding'],
    '6.EE.A.2': ['6', 'Mathematics', 'Writing expressions', 'Write, read and evaluate expressions in which letters stand for numbers'],
    '6.NS.A.1': ['6', 'Mathematics', 'Dividing fractions', 'Solve word problems that divide fractions by fractions'],
    '6.NS.C.6': ['6', 'Mathematics', 'Number lines and coordinates', 'Place rational numbers on a number line and coordinate plane'],
    '6.RP.A.3': ['6', 'Mathematics', 'Ratio and rate problems', 'Use ratio and rate reasoning to solve real world problems'],
    'RL.5.1': ['5', 'English', 'Quoting from a text', 'Quote accurately from a text when explaining what it says'],
    'RI.5.2': ['5', 'English', 'Main ideas', 'Find two or more main ideas of a text and explain how details support them'],
    'RL.6.2': ['6', 'English', 'Theme', 'Find the theme of a text and how it is conveyed through details']
  };
  const TRY = {
    '4': ['Compare fractions with different denominators', 'Explain equivalent fractions'],
    '5': ['Compare fractions on a number line', 'Explain equivalent fractions'],
    '6': ['Divide fractions in a word problem', 'Solve ratio and rate problems']
  };

  /* Sample items for the prototype. Other standards draw on the Assessment Library's sample questions and My Items. */
  const it = (id, std, type, pts, dok, src, stem, options, correct) => ({id, std, type, pts, dok, src, stem, options: options || [], correct: correct ?? null});
  const SAMPLE = [
    it('ct-fwp-1', '5.NF.A.2', 'mc', 1, 2, 'Cognia', 'Maya ran 3/4 mile and walked 2/3 mile. How far did she go in total?', ['5/7 mile', '1 5/12 miles', '5/12 mile', '1 1/2 miles'], 1),
    it('ct-fwp-2', '5.NF.A.2', 'short', 2, 2, 'Cognia', 'A recipe needs 3/4 cup of milk. Sam has 1/3 cup. How much more milk does Sam need? Show your work.'),
    it('ct-fwp-3', '5.NF.A.2', 'fraction', 1, 1, 'Cognia', 'Lena painted 2/5 of a fence on Monday and 1/3 on Tuesday. What fraction has she painted?'),
    it('ct-fwp-4', '5.NF.A.2', 'mc', 1, 2, 'My Items', 'Maya mixes 2/3 cup of almonds with 1/4 cup of raisins. How much trail mix does she have?', ['3/7 cup', '3/12 cup', '11/12 cup', '8/12 cup'], 2),
    it('ct-fwp-5', '5.NF.A.2', 'short', 2, 3, 'Cognia', 'Theo had 5/6 of a pizza and ate 1/4 of the whole pizza. How much is left? Explain.'),
    it('ct-fwp-6', '5.NF.A.2', 'mc', 1, 1, 'Partner', 'A ribbon is 7/8 m long. Ana cuts off 1/2 m. How long is the ribbon now?', ['3/8 m', '6/6 m', '1/4 m', '5/8 m'], 0),
    it('ct-fwp-7', '5.NF.A.2', 'ms', 1, 2, 'Partner', 'Which two amounts add up to more than 1 whole? Choose two.', ['1/2 and 1/3', '3/4 and 1/2', '2/3 and 1/2', '1/4 and 1/5'], 1),
    it('ct-fwp-8', '5.NF.A.2', 'written', 3, 3, 'Cognia', 'Jo says 1/2 + 1/3 = 2/5. Is Jo right? Use a model to explain your thinking.'),
    it('ct-fwp-9', '5.NF.A.2', 'fraction', 1, 2, 'Partner', 'A jug holds 9/10 litre of juice. Kim pours out 2/5 litre. How much juice is left?'),
    it('ct-fwp-10', '5.NF.A.2', 'mc', 1, 2, 'My Items', 'Ben walked 1 1/2 km on Saturday and 3/4 km on Sunday. How much farther did he walk on Saturday?', ['3/4 km', '1 km', '2 1/4 km', '1/2 km'], 0),
    it('ct-fwp-11', '5.NF.A.2', 'short', 1, 2, 'Cognia', 'Ava has 2 1/3 metres of rope and uses 5/6 metre. How much rope does she have left?'),
    it('ct-fwp-12', '5.NF.A.2', 'mc', 1, 1, 'Cognia', 'Which expression shows the total of 1/4 kg of apples and 2/3 kg of pears?', ['1/4 + 2/3', '2/3 − 1/4', '1/4 × 2/3', '3/7'], 0),
    it('ct-fwp-13', '5.NF.A.2', 'mc', 1, 2, 'Partner', 'A class spends 1/3 of an hour reading and 1/2 hour on maths. How long is that altogether?', ['2/5 hour', '5/6 hour', '1 hour', '1/6 hour'], 1),
    it('ct-fwp-14', '5.NF.A.2', 'fraction', 1, 2, 'Cognia', 'Raj drank 3/8 of a bottle of water before lunch and 1/4 after lunch. What fraction did he drink?')
  ];
  const authored = () => { try { return JSON.parse(localStorage.getItem('cogniaAuthoredBankItemsV1') || '[]') || []; } catch { return []; } };
  const typeKey = t => /select/i.test(t) ? 'ms' : /fraction/i.test(t) ? 'fraction' : /short|text entry/i.test(t) ? 'short' : /extended|written/i.test(t) ? 'written' : 'mc';
  function pool() {
    const items = [...SAMPLE];
    (window.cogniaAssessmentForms || []).forEach(f => (f.questions || []).forEach(q => {
      if (!f.standard || items.some(x => x.id === 'lib-' + q.id)) return;
      items.push(it('lib-' + q.id, f.standard, typeKey(q.type), Number(q.marks || 1), f.dok || 2, 'Cognia', q.stem, q.options, q.correct));
    }));
    authored().forEach(a => {
      const std = a.std || a.standard; if (!std || !a.stem) return;
      items.push(it('mine-' + a.id, std, typeKey(a.type || ''), Number(a.points || a.marks || 1), Number(a.dok || 2), 'My Items', a.stem, a.options, a.correct));
    });
    return items;
  }

  const STOP = new Set(['can', 'learners', 'learner', 'with', 'that', 'this', 'what', 'they', 'them', 'their', 'from', 'into', 'when', 'have', 'does', 'show', 'check', 'whether', 'understand', 'real', 'life', 'solve', 'using']);
  const words = t => String(t).toLowerCase().split(/\W+/).filter(w => w.length > 3 && !STOP.has(w)).map(w => w.replace(/s$/, ''));
  const stdsFor = (g, s) => Object.entries(STD).filter(([, d]) => d[0] === g && d[1] === s);
  function matchStd(intent, g, s) {
    const w = words(intent); let best = '', score = 0;
    for (const [c, d] of stdsFor(g, s)) {
      const text = (d[2] + ' ' + d[3]).toLowerCase();
      const n = w.filter(x => text.includes(x)).length + (/word problem/i.test(intent) && /word problem/i.test(text) ? 2 : 0);
      if (n > score) { score = n; best = c; }
    }
    return best;
  }

  let S = null; try { S = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch {}
  /* 18 Dec: required fields start empty unless the journey brought them (Overview or the entry dialog pass title, grade, subject). */
  const GRADES = ['4', '5', '6'], SUBJECTS = ['Mathematics', 'English'];
  const from = (v, list) => (list.includes(v) ? v : '');
  if (!S || S.v !== 1) S = {v: 1, step: 'setup', intent: '', name: (params.get('title') || '').trim(), nameEdited: !!(params.get('title') || '').trim(), editingName: false, grade: from(params.get('grade'), GRADES), subject: from(params.get('subject'), SUBJECTS), std: '', stdAuto: true,
    attempts: '1', limit: '20 min', order: 'As built', answers: 'Shuffled', results: 'After submitting', calc: 'Basic', tools: {notes: false, ruler: false, protractor: false, highlighter: false},
    picked: [], q: '', chips: {grade: true, subject: true, std: true}, fType: '', fDok: '', srcs: [], view: 'library'};
  const persist = () => { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
  const nameFor = () => (S.std && STD[S.std] ? STD[S.std][2] : '');
  const testName = () => (S.nameEdited && S.name.trim()) ? S.name.trim() : nameFor();
  // Inline errors for the required fields; shown on Find matching items, cleared as each one gets a value.
  const REQUIRED = {name: ['ctf-name', 'Enter a test name.', () => !!testName()], grade: ['ctf-grade', 'Select a grade.', () => !!S.grade], subject: ['ctf-subject', 'Select a subject.', () => !!S.subject]};
  const errs = new Set();
  const star = '<span class="field-error" aria-hidden="true"> *</span>';
  const errAttrs = k => errs.has(k) ? ` aria-invalid="true" aria-describedby="${REQUIRED[k][0]}-error"` : '';
  const errMsg = k => `<p class="field-error" id="${REQUIRED[k][0]}-error"${errs.has(k) ? '' : ' hidden'}>${REQUIRED[k][1]}</p>`;
  const meta = parts => parts.filter(Boolean).map(p => `<span>${p}</span>`).join('');
  const short = (t, n) => { const w = String(t).trim().split(/\s+/); return w.length > n ? w.slice(0, n).join(' ') + '…' : String(t).trim(); };
  const pts = n => `${n} ${n === 1 ? 'pt' : 'pts'}`;

  const heading = (title, n) => `<header class="ctf-heading"><div class="ctf-heading-title"><button type="button" class="btn btn-ghost btn-icon" data-ctf="back" aria-label="${n === 2 ? 'Back to test setup' : 'Back to Assessment Builder'}">${svg(I.back)}</button><h1 class="text-heading font-semibold" id="ctf-title" tabindex="-1">${title}</h1></div>
    <ol class="ctf-steps" aria-label="Create test steps">${['Test setup', 'Choose items', 'Review'].map((name, i) => { const k = i + 1; return `<li class="ctf-steppill${k === n ? ' is-on' : k < n ? ' is-done' : ''}"${k === n ? ' aria-current="step"' : ''}><span class="ctf-stepnum" aria-hidden="true">${k < n ? svg(I.check) : k}</span><span class="text-body-base">${name}</span>${k < n ? '<span class="sr-only">, done</span>' : ''}</li>`; }).join('<li class="ctf-stepline" aria-hidden="true"></li>')}</ol></header>`;
  const chip = icon => `<span class="ctf-chip" aria-hidden="true">${svg(icon)}</span>`;
  const ring = '<span class="ctf-rings" aria-hidden="true"></span>';

  /* 18 Dec (third mock-ups): labels sit above filled fields; every field is a native select or input. */
  const field = (id, label, options, value, key, wide = '', placeholder = '') => `<div class="field ctf-fld${wide}"><label class="label" for="${id}">${label}${REQUIRED[key] ? star : ''}</label><select class="select" id="${id}" data-ctf-set="${key}"${REQUIRED[key] ? ' aria-required="true"' + errAttrs(key) : ''}>${placeholder ? `<option value="" disabled${value ? '' : ' selected'}>${placeholder}</option>` : ''}${options.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(t)}</option>`; }).join('')}</select>${REQUIRED[key] ? errMsg(key) : ''}</div>`;
  const group = (icon, title, body, id) => `<section class="ctf-group" aria-labelledby="${id}"><h3 class="ctf-grouphead text-body-small font-semibold" id="${id}">${svg(icon)}${title}</h3><div class="ctf-pair">${body}</div></section>`;
  const cardHead = (icon, title, id, extra = '') => `<div class="ctf-cardhead">${chip(icon)}<h2 class="card-title" id="${id}">${title}</h2>${extra}</div>`;
  const DEFAULTS = {attempts: '1', limit: '20 min', order: 'As built', answers: 'Shuffled', results: 'After submitting', calc: 'Basic'};
  const LIMITS = [['None', 'No time limit'], ['10 min', '10 minutes'], ['15 min', '15 minutes'], ['20 min', '20 minutes'], ['30 min', '30 minutes'], ['45 min', '45 minutes']];

  function setupView() {
    const stds = stdsFor(S.grade, S.subject), d = STD[S.std], stdHint = !S.grade || !S.subject ? 'Select grade and subject first' : stds.length ? 'Select standard' : 'No standards yet';
    const details = `<section class="card ctf-card" aria-labelledby="ctf-details-title"><div class="card-content ctf-cardbody">
        ${cardHead(I.details, 'Test details', 'ctf-details-title')}
        <div class="field ctf-fld"><label class="label" for="ctf-name">Test name${star}</label><input class="input" id="ctf-name" value="${esc(testName())}" placeholder="Enter test name" maxlength="80" autocomplete="off" aria-required="true"${errAttrs('name')}>${errMsg('name')}</div>
        <div class="ctf-pair">${field('ctf-grade', 'Grade', GRADES.map(g => [g, 'Grade ' + g]), S.grade, 'grade', '', 'Select grade')}${field('ctf-subject', 'Subject', SUBJECTS, S.subject, 'subject', '', 'Select subject')}</div>
        <div class="field ctf-fld"><label class="label" for="ctf-std">Standard</label><div class="ctf-stdwrap"><span class="ctf-stdface" aria-hidden="true">${d ? `<span class="badge badge-theme-light">${esc(S.std)}</span><span class="text-body-base">${esc(d[2])}</span>` : `<span class="text-body-base text-muted-foreground">${stdHint}</span>`}</span>
          <select class="select ctf-sel-over" id="ctf-std" data-ctf-set="std"><option value="">${stdHint}</option>${stds.map(([c, s]) => `<option value="${c}"${c === S.std ? ' selected' : ''}>${c} ${esc(s[2])}</option>`).join('')}</select></div>
          ${d ? `<p class="ctf-ongrade text-body-small"><i aria-hidden="true"></i>On-grade skill for Grade ${esc(S.grade)}</p>` : ''}</div>
        <div class="ctf-assess"><div class="ctf-assesshead"><label class="label" for="ctf-intent">${svg(I.target)}What would you like to assess?</label><span class="text-body-small text-muted-foreground" id="ctf-intent-hint">Helps us find matching items</span></div>
          <textarea class="textarea ctf-intent" id="ctf-intent" rows="3" aria-describedby="ctf-intent-hint" placeholder="For example: Can learners solve word problems that add and subtract fractions with unlike denominators?">${esc(S.intent)}</textarea></div>
      </div></section>`;
    const settings = `<section class="card ctf-card" aria-labelledby="ctf-settings-title"><div class="card-content ctf-cardbody">
        ${cardHead(I.sliders, 'Test settings', 'ctf-settings-title', `<button type="button" class="btn btn-ghost btn-sm ctf-reset" data-ctf="reset">${svg('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>')}Reset<span class="sr-only"> test settings</span></button>`)}
        ${group(I.clock || I.target, 'Timing and attempts', field('ctf-attempts', 'Attempts', [['1', '1 attempt'], ['2', '2 attempts'], ['3', '3 attempts']], S.attempts, 'attempts') + field('ctf-limit', 'Time limit', LIMITS, S.limit, 'limit'), 'ctf-g1')}
        ${group(I.calc || I.list, 'Learner tools', field('ctf-calc', 'Calculator', ['None', 'Basic', 'Scientific', 'Graphing'], S.calc, 'calc') + field('ctf-notes', 'Notes', [['no', 'Not allowed'], ['yes', 'Allowed']], S.tools.notes ? 'yes' : 'no', 'notes'), 'ctf-g2')}
        ${group(I.shuffle || I.list, 'Order and results', field('ctf-order', 'Item order', [['As built', 'As created'], ['Shuffled', 'Shuffled']], S.order, 'order') + field('ctf-answers', 'Answer order', [['As built', 'As created'], ['Shuffled', 'Shuffled']], S.answers, 'answers') + field('ctf-results', 'Show results', [['After submitting', 'After submission'], ['After scoring', 'After scoring'], ['Not shown', 'Not shown']], S.results, 'results', ' ctf-wide'), 'ctf-g3')}
      </div></section>`;
    return heading('Create test', 1) + `<div class="ctf-grid ctf-grid-setup">${details}${settings}</div>
      <div class="ctf-actions"><button type="button" class="btn btn-ghost btn-icon" data-ctf="save" aria-label="Save draft" title="Save draft">${svg('<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>')}</button><button type="button" class="btn" data-ctf="find">Find matching items${svg(I.arrow)}</button></div>`;
  }

  /* Filters (add-items mock-ups): one list of values per category. Chips show every chosen value; the folder button opens
     the Filter items panel, which edits a draft and applies it with Show N items. */
  const BANKS = [['Cognia', 'Cognia banks'], ['Partner', 'Content specialist banks'], ['My Items', 'My banks']];
  const CATS = [['bank', 'Item bank'], ['grade', 'Grade'], ['subject', 'Subject'], ['dok', 'DOK'], ['std', 'Standards'], ['type', 'Type']];
  const initF = () => ({bank: [], grade: [S.grade], subject: [S.subject], dok: [], std: S.std ? [S.std] : [], type: []});
  const label = (k, v) => k === 'bank' ? BANKS.find(b => b[0] === v)?.[1] || v : k === 'grade' ? 'Grade ' + v : k === 'dok' ? 'DOK ' + v : k === 'type' ? TYPE[v]?.[0] || v : v;
  const options = k => k === 'bank' ? BANKS.map(b => b[0]) : k === 'grade' ? ['4', '5', '6'] : k === 'subject' ? ['Mathematics', 'English'] : k === 'dok' ? ['1', '2', '3']
    : k === 'type' ? Object.keys(TYPE) : [...new Set(pool().map(x => x.std))].filter(c => STD[c]).sort();
  const valueOf = (x, k) => k === 'bank' ? x.src : k === 'grade' ? STD[x.std]?.[0] : k === 'subject' ? STD[x.std]?.[1] : k === 'dok' ? String(x.dok) : k === 'std' ? x.std : x.type;
  const passes = (x, F, skip) => CATS.every(([k]) => k === skip || !F[k]?.length || F[k].includes(valueOf(x, k)));
  const filtersOf = () => (S.F ||= initF());

  function filtered(F = filtersOf()) {
    const words0 = words(S.intent), q = S.q.trim().toLowerCase();
    return pool().filter(x => !S.picked.includes(x.id) && passes(x, F) && (!q || x.stem.toLowerCase().includes(q)))
      .map(x => ({x, score: (x.std === S.std ? 10 : 0) + words0.filter(w => x.stem.toLowerCase().includes(w)).length}))
      .sort((a, b) => b.score - a.score).map(r => r.x);
  }

  function filterPanel() {
    const D = S.draft, cat = S.cat || 'bank', all = pool(), n = filtered(D).length;
    const opts = options(cat).map(v => ({v, count: all.filter(x => valueOf(x, cat) === v && passes(x, D, cat)).length}));
    return `<div class="ctf-pop" role="dialog" aria-modal="false" aria-labelledby="ctf-pop-title" id="ctf-pop">
      <div class="ctf-pophead">${chip(I.folder)}<h2 class="card-title" id="ctf-pop-title">Filter items</h2><span class="text-body-base text-muted-foreground">${all.length} items</span></div>
      <div class="ctf-popbody"><div class="ctf-cats" role="group" aria-label="Filter by">${CATS.map(([k, l]) => `<button type="button" class="ctf-cat text-body-base" data-ctf-cat="${k}" aria-pressed="${k === cat}">${l}${D[k].length ? `<span class="badge badge-secondary">${D[k].length}<span class="sr-only"> chosen</span></span>` : ''}</button>`).join('')}</div>
        <fieldset class="ctf-opts"><legend class="sr-only">${CATS.find(c => c[0] === cat)[1]}</legend>${opts.map(({v, count}) => { const on = D[cat].includes(v), id = 'ctf-o-' + cat + '-' + String(v).replace(/\W/g, ''); return `<label class="ctf-opt${on ? ' is-on' : ''}" for="${id}">${cat === 'bank' ? chip(I.folder) : ''}<span class="ctf-opt-copy"><span class="text-body-base font-semibold">${esc(label(cat, v))}</span><span class="text-body-small text-muted-foreground">${count} ${count === 1 ? 'item' : 'items'}</span></span><input type="checkbox" class="checkbox" id="${id}" data-ctf-opt="${esc(v)}"${on ? ' checked' : ''}></label>`; }).join('')}</fieldset></div>
      <div class="ctf-popfoot"><button type="button" class="btn btn-ghost" data-ctf="pop-clear">Clear</button><span class="ctf-popfoot-end"><button type="button" class="btn btn-outline" data-ctf="pop-cancel">Cancel</button><button type="button" class="btn" data-ctf="pop-apply">Show ${n} ${n === 1 ? 'item' : 'items'}</button></span></div></div>`;
  }

  function itemsView() {
    const all = pool(), F = filtersOf(), items = filtered(), picked = S.picked.map(id => all.find(x => x.id === id)).filter(Boolean);
    const totalPts = picked.reduce((n, x) => n + x.pts, 0), mins = picked.reduce((n, x) => n + TYPE[x.type][2], 0);
    const chips = CATS.flatMap(([k]) => F[k].map(v => [k, v])), any = chips.length > 0;
    const card = x => `<li class="ctf-res"><div class="ctf-res-copy"><span class="text-body-small text-muted-foreground ctf-meta">${meta([TYPE[x.type][0], x.pts === 1 ? '1 point' : x.pts + ' points', x.std, 'DOK ' + x.dok, x.src])}</span><p class="text-body-base font-semibold" id="ctf-i-${x.id}">${esc(x.stem)}</p></div>
      <button type="button" class="btn btn-outline btn-sm" data-ctf-pick="${x.id}" aria-describedby="ctf-i-${x.id}">${svg(I.plus)}Add</button></li>`;
    const results = items.length ? `<section class="ctf-resultsbox" aria-label="${items.length} matching ${items.length === 1 ? 'item' : 'items'}"><ul class="ctf-results">${items.map(card).join('')}</ul></section>`
      : `<section class="card ctf-card"><div class="card-content ctf-empty"><span class="ctf-chip ctf-chip-lg" aria-hidden="true">${svg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="m8.5 8.5 5 5"/><path d="m13.5 8.5-5 5"/>')}</span>
        <h2 class="card-title">${picked.length && any ? 'No more items match' : 'No items match'}</h2><p class="text-body-base text-muted-foreground">Try another search, or change the filters.</p>
        <div class="ctf-empty-actions">${any || S.q ? '<button type="button" class="btn btn-outline" data-ctf="clear-filters">Clear filters</button>' : ''}<button type="button" class="btn btn-outline" data-ctf="create-item">Create manually</button></div></div></section>`;
    const left = `<div class="ctf-col">
        <div class="ctf-searchrow"><div class="search ctf-search">${svg(I.search).replace('<svg', '<svg class="search-icon"')}<label class="sr-only" for="ctf-q">Search items</label><input class="search-input" type="search" id="ctf-q" placeholder="Search items" value="${esc(S.q)}" autocomplete="off"></div>
          <button type="button" class="btn btn-icon ctf-banks${S.pop ? '' : ' btn-ghost'}${any && !S.pop ? ' is-filtered' : ''}" data-ctf="pop" aria-expanded="${!!S.pop}" aria-controls="ctf-pop" aria-label="Filter items${any ? ', ' + chips.length + ' chosen' : ''}">${svg(I.folder)}</button></div>
        ${S.pop ? filterPanel() : ''}
        ${any ? `<div class="ctf-filters"><div class="chip-list" role="list" aria-label="Filters">${chips.map(([k, v]) => `<span class="chip" role="listitem">${esc(label(k, v))}<button class="chip-remove" type="button" data-ctf-unf="${k}" data-value="${esc(v)}" aria-label="Remove ${esc(label(k, v))} filter">${svg(I.x)}</button></span>`).join('')}</div>
          <button type="button" class="btn btn-ghost btn-sm" data-ctf="clear-filters">Clear all<span class="sr-only"> filters</span></button></div>` : ''}
        ${results}</div>`;
    const right = `<section class="card ctf-card ctf-yourtest${picked.length ? '' : ' is-empty'}" aria-labelledby="ctf-your-title"><div class="card-content ctf-cardbody">
        <div class="ctf-yourhead">${svg(I.details)}<h2 class="card-title" id="ctf-your-title">Your test</h2><span class="badge badge-theme-light">${picked.length} ${picked.length === 1 ? 'item' : 'items'}</span>${picked.length ? '<button type="button" class="btn btn-ghost btn-sm" data-ctf="clear-test">Clear all<span class="sr-only"> items from your test</span></button>' : ''}</div>
        ${picked.length ? `<ol class="ctf-picked" aria-label="Items in this test">${picked.map((x, i) => `<li class="ctf-pick" draggable="true" data-ctf-row="${x.id}"><span class="ctf-grip" aria-hidden="true">${svg(I.grip)}</span><span class="ctf-num text-body-small font-semibold" aria-hidden="true">${i + 1}</span>
          <span class="ctf-pick-copy"><span class="text-body-small text-muted-foreground ctf-meta">${meta([TYPE[x.type][0], x.pts === 1 ? '1 point' : x.pts + ' points'])}</span><span class="text-body-base font-semibold">${esc(x.stem)}</span></span>
          <span class="ctf-pick-actions"><button type="button" class="btn btn-ghost btn-icon btn-sm ctf-move" data-ctf-move="-1" data-id="${x.id}" aria-label="Move up"${i === 0 ? ' disabled' : ''}>${svg('<path d="m18 15-6-6-6 6"/>')}</button><button type="button" class="btn btn-ghost btn-icon btn-sm ctf-move" data-ctf-move="1" data-id="${x.id}" aria-label="Move down"${i === picked.length - 1 ? ' disabled' : ''}>${svg(I.chev)}</button><button type="button" class="btn btn-ghost btn-icon btn-sm" data-ctf-pick="${x.id}" aria-label="Remove ${esc(short(x.stem, 6))}">${svg(I.x)}</button></span></li>`).join('')}</ol>
          <p class="ctf-totals text-body-base ctf-meta"><span class="font-semibold">${picked.length} ${picked.length === 1 ? 'item' : 'items'}</span><span class="text-muted-foreground">${totalPts} ${totalPts === 1 ? 'point' : 'points'}</span><span class="text-muted-foreground">~${mins} min</span></p>`
          : `<div class="ctf-build"><div class="ctf-stack" aria-hidden="true">${[0, 1, 2].map(() => '<span class="ctf-ghostcard"><span class="ctf-ghostlines"><i></i><i></i></span><span class="ctf-ghostplus">' + svg(I.plus) + '</span></span>').join('')}</div>
            <h3 class="text-heading font-semibold">Build your test</h3><p class="text-body-base text-muted-foreground">Add items from the bank to get started. They appear here in the order learners see them.</p></div>`}
      </div></section>`;
    const pct = 2 / 3, C = 2 * Math.PI * 20;
    const dock = `<div class="ctf-dock" role="region" aria-label="Test summary"><span class="ctf-progress" role="img" aria-label="Step 2 of 3"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" class="ctf-progress-track"/><circle cx="24" cy="24" r="20" class="ctf-progress-bar" stroke-dasharray="${(C * pct).toFixed(1)} ${C.toFixed(1)}"/></svg><span class="text-body-small font-semibold">2/3</span></span>
      <span class="ctf-dock-name"><span class="text-body-small text-muted-foreground">Add items</span><span class="ctf-dock-title"><span class="text-body-base font-semibold">${esc(testName())}</span><button type="button" class="btn btn-ghost btn-icon btn-sm" data-ctf="rename" aria-label="Rename test">${svg('<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/>')}</button></span></span>
      <span class="text-body-base text-muted-foreground ctf-meta ctf-dock-count"><span>${picked.length} ${picked.length === 1 ? 'item' : 'items'}</span><span>${totalPts} ${totalPts === 1 ? 'point' : 'points'}</span></span>
      <button type="button" class="btn btn-outline btn-icon" data-ctf="save" aria-label="Save draft" title="Save draft">${svg('<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>')}</button>
      <button type="button" class="btn" data-ctf="review"${picked.length ? '' : ' disabled'}>Continue${svg(I.arrow)}</button></div>`;
    return heading('Add your items', 2) + `<div class="tabs-list tabs-list-segmented ctf-source" role="group" aria-label="How to add items"><button type="button" class="tab" aria-pressed="true">Use item banks</button><button type="button" class="tab" aria-pressed="false" data-ctf="create-item">Create manually</button></div>
      <div class="ctf-grid ctf-grid-items">${left}${right}</div>${dock}`;
  }

  let root, live;
  function draw(focusSel) {
    const y = scrollY;
    root.innerHTML = `<div class="ctf-inner">${S.step === 'items' ? itemsView() : setupView()}</div><p class="sr-only" role="status" aria-live="polite" data-ctf-live></p>`;
    live = root.querySelector('[data-ctf-live]');
    persist();
    const el = focusSel && root.querySelector(focusSel);
    if (el) { el.focus({preventScroll: true}); scrollTo(0, y); } else if (focusSel === undefined) { scrollTo(0, 0); root.querySelector('#ctf-title')?.focus({preventScroll: true}); } else scrollTo(0, y);
  }
  const say = t => { if (live) { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 30); } };
  const closeMenus = () => root.querySelectorAll('.ctf-menu').forEach(m => { m.hidden = true; root.querySelector(`[aria-controls="${m.id}"]`)?.setAttribute('aria-expanded', 'false'); });
  const toggleMenu = (btn, fill) => { const m = root.querySelector('#' + btn.getAttribute('aria-controls')), open = m.hidden; closeMenus(); if (open) { fill?.(m); m.hidden = false; btn.setAttribute('aria-expanded', 'true'); m.querySelector('button')?.focus(); } };

  function toReview() {
    const all = pool(), picked = S.picked.map(id => all.find(x => x.id === id)).filter(Boolean);
    if (!picked.length) return;
    const id = 'test-' + Date.now(), title = testName();
    const questions = picked.map(x => ({id: x.id, tier: 'basic', type: LEGACY_TYPE[x.type], stem: x.stem, options: x.options, correct: x.correct, marks: x.pts, standard: x.std, dok: x.dok, source: x.src}));
    const settings = {attempts: S.attempts, timeLimit: S.limit, itemOrder: S.order, answerOrder: S.answers, results: S.results, calculator: S.calc, tools: Object.keys(S.tools).filter(k => S.tools[k])};
    const model = {title, active: id, origin: 'builder', intent: {text: S.intent.trim()}, tests: [{id, title, grade: S.grade, subject: S.subject === 'English' ? 'English' : 'Mathematics', standard: S.std, page: 'CAP-T05-Questions.dc.html', intent: S.intent.trim(), settings, state: {chosen: questions.map(q => q.id), written: {}, edits: {}}, questions}]};
    try { localStorage.setItem('cogniaAssessmentTestsV1', JSON.stringify(model)); localStorage.removeItem('cogniaDeliverySessions'); sessionStorage.removeItem(KEY); } catch {}
    location.assign('CAP-T06-Review.dc.html?stage=details');
  }

  function bind() {
    root.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t || !root.contains(t)) { if (!e.target.closest('.ctf-menu')) closeMenus(); return; }
      const d = t.dataset;
      if (!t.closest('.ctf-menu') && !d.ctfMenu) closeMenus();
      if (d.ctfTry) { S.intent = 'Can learners ' + d.ctfTry.charAt(0).toLowerCase() + d.ctfTry.slice(1) + '?'; rematch(); draw('#ctf-intent'); return; }
      if (d.ctfCalc) { S.calc = d.ctfCalc; draw(`[data-ctf-calc="${S.calc}"]`); return; }
      if (d.ctfTool) { S.tools[d.ctfTool] = !S.tools[d.ctfTool]; draw(`[data-ctf-tool="${d.ctfTool}"]`); return; }
      if (d.ctfPick) { const on = S.picked.includes(d.ctfPick); S.picked = on ? S.picked.filter(x => x !== d.ctfPick) : [...S.picked, d.ctfPick]; draw(t.closest('.ctf-picked') ? '.ctf-picked [data-ctf-pick], [data-ctf="review"]' : '.ctf-results [data-ctf-pick], #ctf-q'); say(on ? 'Removed from your test' : `Added. ${S.picked.length} ${S.picked.length === 1 ? 'item' : 'items'} in your test`); return; }
      if (d.ctfMove) { const i = S.picked.indexOf(d.id), j = i + Number(d.ctfMove); if (j < 0 || j >= S.picked.length) return; [S.picked[i], S.picked[j]] = [S.picked[j], S.picked[i]]; draw(`[data-ctf-move="${d.ctfMove}"][data-id="${d.id}"]:not([disabled])`); say(`Moved to position ${j + 1}`); return; }
      if (d.ctfUnf) { const F = filtersOf(); F[d.ctfUnf] = F[d.ctfUnf].filter(v => v !== d.value); draw('#ctf-q'); say('Filter removed'); return; }
      if (d.ctfCat) { S.cat = d.ctfCat; draw(`[data-ctf-cat="${d.ctfCat}"]`); return; }
      if (d.ctfUnfilter) { S[d.ctfUnfilter] = ''; draw('#ctf-q'); say('Filter removed'); return; }
      if (d.ctfFilter) { S[d.ctfFilter] = d.value; draw('#ctf-q'); say('Filter added'); return; }
      if (d.ctfMenu) { toggleMenu(t); return; }
      switch (d.ctf) {
        case 'back': if (S.step === 'items') { S.step = 'setup'; draw(); } else { sessionStorage.removeItem(KEY); location.assign('CAP-T21-AssessmentLibrary.dc.html'); } return;
        case 'name-edit': S.editingName = true; draw('#ctf-name'); root.querySelector('#ctf-name')?.select(); return;
        case 'name-done': commitName(); draw('[data-ctf="name-edit"]'); return;
        case 'reset': Object.assign(S, DEFAULTS); S.tools.notes = false; draw('[data-ctf="reset"]'); say('Test settings reset'); return;
        case 'clear-filters': S.F = {bank: [], grade: [], subject: [], dok: [], std: [], type: []}; S.q = ''; draw('#ctf-q'); say('Filters cleared'); return;
        case 'pop': if (S.pop) { S.pop = false; draw('[data-ctf="pop"]'); } else { S.pop = true; S.draft = JSON.parse(JSON.stringify(filtersOf())); S.cat = S.cat || 'bank'; draw('.ctf-cat[aria-pressed="true"]'); } return;
        case 'pop-cancel': S.pop = false; draw('[data-ctf="pop"]'); return;
        case 'pop-clear': S.draft = {bank: [], grade: [], subject: [], dok: [], std: [], type: []}; draw('[data-ctf="pop-apply"]'); return;
        case 'pop-apply': S.F = S.draft; S.pop = false; draw('[data-ctf="pop"]'); say(filtered().length + ' items shown'); return;
        case 'rename': S.step = 'setup'; draw('#ctf-name'); return;
        case 'clear-test': S.picked = []; draw('#ctf-q'); say('All items removed from your test'); return;
        case 'find': {
          commitName();
          Object.keys(REQUIRED).forEach(k => (REQUIRED[k][2]() ? errs.delete(k) : errs.add(k)));
          if (errs.size) { const first = Object.keys(REQUIRED).find(k => errs.has(k)); draw('#' + REQUIRED[first][0]); say(`${errs.size} ${errs.size === 1 ? 'field needs' : 'fields need'} attention`); return; }
          S.step = 'items'; S.F = initF(); S.pop = false; draw(); return;
        }
        case 'save': commitName(); persist(); say('Draft saved'); if (t.classList.contains('btn-icon')) { t.setAttribute('aria-pressed', 'true'); t.title = 'Draft saved'; } else { t.textContent = 'Draft saved'; setTimeout(() => { if (t.isConnected) t.textContent = 'Save draft'; }, 2000); } return;
        case 'create-item': persist(); location.assign('CAP-T12-QuestionLibrary.dc.html?view=create&from=mine'); return;
        case 'review': toReview(); return;
      }
    });
    function commitName() { const n = root.querySelector('#ctf-name'); if (n) { const v = n.value.trim(); S.nameEdited = !!v && v !== nameFor(); S.name = v; } S.editingName = false; }
    function rematch() { if (!S.stdAuto && S.std) return; const c = matchStd(S.intent, S.grade, S.subject); if (c) { S.std = c; S.stdAuto = true; } }
    let timer = 0;
    root.addEventListener('input', e => {
      if (e.target.id === 'ctf-q') { S.q = e.target.value; clearTimeout(timer); timer = setTimeout(() => { const pos = e.target.selectionStart; draw('#ctf-q'); root.querySelector('#ctf-q')?.setSelectionRange(pos, pos); }, 250); return; }
      if (e.target.id === 'ctf-name') { const v = e.target.value.trim(); S.name = v; S.nameEdited = !!v && v !== nameFor(); persist();
        if (errs.has('name') && v) { errs.delete('name'); e.target.removeAttribute('aria-invalid'); e.target.removeAttribute('aria-describedby'); root.querySelector('#ctf-name-error').hidden = true; } return; }
      if (e.target.id !== 'ctf-intent') return;
      S.intent = e.target.value; persist();
      clearTimeout(timer);
      timer = setTimeout(() => { const before = S.std; rematch(); if (S.std === before) return; const pos = root.querySelector('#ctf-intent')?.selectionStart; draw('#ctf-intent'); if (pos != null) root.querySelector('#ctf-intent')?.setSelectionRange(pos, pos); say(`Standard set to ${S.std}`); }, 500);
    });
    root.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.id === 'ctf-name') { e.preventDefault(); commitName(); draw('[data-ctf="name-edit"]'); }
      if (e.key === 'Escape' && S.pop) { S.pop = false; draw('[data-ctf="pop"]'); return; }
      if (e.key === 'Escape') { const open = root.querySelector('.ctf-menu:not([hidden])'); if (open) { const b = root.querySelector(`[aria-controls="${open.id}"]`); closeMenus(); b?.focus(); } }
    });
    root.addEventListener('change', e => {
      if (e.target.dataset.ctfOpt != null) { const c = S.cat || 'bank', v = e.target.dataset.ctfOpt, list = S.draft[c]; S.draft[c] = e.target.checked ? [...list, v] : list.filter(x => x !== v); draw('#' + e.target.id); return; }
      const k = e.target.dataset.ctfSet; if (!k) return;
      if (k === 'notes') { S.tools.notes = e.target.value === 'yes'; persist(); return; }
      S[k] = e.target.value;
      if (S[k]) errs.delete(k);
      if (k === 'std') S.stdAuto = false;
      if (k === 'grade' || k === 'subject') { S.std = matchStd(S.intent, S.grade, S.subject); S.stdAuto = true; }
      draw('#' + e.target.id);
    });
    /* Drag to reorder the test's items; the arrow buttons do the same from the keyboard. */
    let dragId = null;
    root.addEventListener('dragstart', e => { const r = e.target.closest('[data-ctf-row]'); if (!r) return; dragId = r.dataset.ctfRow; r.classList.add('is-dragging'); e.dataTransfer.effectAllowed = 'move'; });
    root.addEventListener('dragover', e => { if (dragId && e.target.closest('[data-ctf-row]')) e.preventDefault(); });
    root.addEventListener('drop', e => {
      const r = e.target.closest('[data-ctf-row]'); if (!dragId || !r) return; e.preventDefault();
      const to = S.picked.indexOf(r.dataset.ctfRow), list = S.picked.filter(x => x !== dragId); list.splice(to, 0, dragId); S.picked = list; dragId = null; draw(false); say(`Moved to position ${to + 1}`);
    });
    root.addEventListener('dragend', () => { dragId = null; root.querySelectorAll('.is-dragging').forEach(r => r.classList.remove('is-dragging')); });
  }

  /* The page template can re-render <main>, so the flow re-attaches itself and keeps the older setup hidden. */
  function attach() {
    const main = document.querySelector('main'); if (!main) return;
    if (root.parentNode !== main) main.append(root);
    [...main.children].forEach(c => { if (c !== root && c.tagName !== 'DIALOG' && !c.hidden) c.hidden = true; });
  }
  function mount() {
    root = document.createElement('div');
    root.className = 'ctf-page';
    document.title = 'Educator · Create test';
    if (!S.std) S.std = matchStd(S.intent, S.grade, S.subject);
    bind();
    draw(false);
    attach();
    new MutationObserver(() => { if (document.querySelector('main') && (root.parentNode !== document.querySelector('main') || [...document.querySelector('main').children].some(c => c !== root && c.tagName !== 'DIALOG' && !c.hidden))) attach(); }).observe(document.body, {childList: true, subtree: true});
    root.querySelector('#ctf-title')?.focus({preventScroll: true});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
