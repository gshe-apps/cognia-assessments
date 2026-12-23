/* 18 Dec: Create item, from the designer's second set of mock-ups. Two steps, then Item saved.
   Step 1 Set up your item: two cards. What should this item check (intent, grade, subject, standard matched to
   the intent) and How will learners answer (response type, points, scoring, DOK, calculator, shuffle, read aloud).
   Step 2 Write the question: the setup band, then the question card (question, answer options with
   misconceptions, learner supports) and Live item analysis (ten checks, To improve with fixes, Passed) with the save buttons.
   Item saved: add the item to a draft assessment (same-standard drafts first) or start a new one.
   item-bank-switcher.js mounts it on CAP-T12 ?view=create and passes the editor, save and assessment hooks.
   Only the content inside <main> changes; the header and footer stay as they are. */
(function () {
  'use strict';
  const KEY = 'capItemFlowDraftV1';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const svg = (p, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    back: '<path d="m15 18-6-6 6-6"/>', arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>', check: '<path d="M20 6 9 17l-5-5"/>', plus: '<path d="M5 12h14"/><path d="M12 5v14"/>', minus: '<path d="M5 12h14"/>',
    doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 13H8"/><path d="M16 17H8"/><path d="M16 9H8"/>'
  };
  const TYPES = [['mc', 'Multiple choice', 'One answer'], ['ms', 'Multiple select', 'Several answers'], ['short', 'Short answer', 'Word or number'],
    ['fraction', 'Fraction input', 'Enters a fraction'], ['drag', 'Drag and drop', 'Number line, diagram'], ['written', 'Written response', 'You score it']];
  const LABEL = Object.fromEntries(TYPES.map(t => [t[0], t[1]]));
  const SUBJECTS = [['Maths', 'Mathematics'], ['ELA', 'English language arts']];
  const OPTS = [['shuffle', 'Shuffle options'], ['read', 'Read aloud'], ['calc', 'Calculator']];
  const meta = parts => parts.filter(Boolean).map(p => `<span>${p}</span>`).join('');
  const shortText = (t, n) => { const w = String(t).trim().split(/\s+/); return w.length > n ? w.slice(0, n).join(' ') + '…' : String(t).trim(); };
  const pts = n => `${n} ${n === 1 ? 'point' : 'points'}`;
  const STOP = new Set(['can', 'learners', 'learner', 'with', 'that', 'this', 'what', 'they', 'them', 'their', 'from', 'into', 'when', 'have', 'does', 'show', 'check', 'whether', 'understand', 'real', 'life']);

  function mount(main, hooks) {
    const all = hooks.standards || [];
    const forGrade = (g, s) => all.filter(([c]) => s === 'ELA' ? new RegExp('^[A-Z]+[.]' + g + '[.]').test(c) : c.startsWith(g + '.'));
    const matchStd = (intent, g, s) => {
      const words = String(intent).toLowerCase().split(/\W+/).filter(w => w.length > 3 && !STOP.has(w));
      let best = '', score = 0;
      for (const [c, d] of forGrade(g, s)) {
        const n = words.filter(w => d.toLowerCase().includes(w.replace(/s$/, ''))).length + (/word problem/i.test(intent) && /word problem/i.test(d) ? 2 : 0);
        if (n > score) { score = n; best = c; }
      }
      return best;
    };
    // 22 Dec: Adapt & save opens these same steps on Write the question, filled in with the item being adapted.
    const adapt = hooks.adapt;
    let S = null; if (!adapt) try { S = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch {}
    if (!S || S.v !== 3) S = {v: 3, step: 'setup', intent: '', grade: '5', subject: 'Maths', std: '', stdAuto: true, type: 'mc', points: 1, rule: 'all', dok: '2', opts: {shuffle: true, read: true, calc: true}, calcType: 'basic', target: 0, saved: null};
    if (adapt) Object.assign(S, {step: 'write', grade: String(adapt.grade || '5'), subject: /ela|english/i.test(adapt.subject || '') ? 'ELA' : 'Maths', std: adapt.std || '', stdAuto: false, points: Number(/worth (\d+) point/.exec(adapt.req || '')?.[1] || 1), dok: /knowledge (\d)/.exec(adapt.req || '')?.[1] || '2',
      q: {stem: adapt.stem, opts: (adapt.opts || []).map((t, i) => ({t, mis: adapt.mis?.[i] || ''})), correct: adapt.correct?.[0] ?? null, sup: {read: true, hint: false, words: false}, dismissed: [], open: null, tab: 'improve', editMis: null, manage: false, err: ''}});
    const persist = () => { try { if (!adapt) sessionStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
    const clear = () => { try { sessionStorage.removeItem(KEY); } catch {} };
    const subjectName = v => (SUBJECTS.find(s => s[0] === v) || SUBJECTS[0])[1];
    /* item-author-page keeps the older Item Bank scripts out of this page. */
    const root = document.createElement('div');
    root.className = 'page item-author-page icf-page';
    main.replaceChildren(root);
    document.title = 'Teacher · Create item';

    /* Page heading: the back arrow (the same ghost icon button as the other pages), the title and the two steps. */
    const heading = (title, n, actions = '') => `<header class="icf-heading"><div class="icf-heading-title"><button type="button" class="btn btn-ghost btn-icon" data-icf="back" aria-label="${n === 2 && !adapt ? 'Back to set up' : hooks.forTest ? 'Back to your test' : 'Back to items'}">${svg(I.back)}</button><h1 class="text-heading font-semibold" id="icf-title" tabindex="-1">${title}</h1></div>${actions ? `<div class="ovj-head-actions">${actions}</div>` : ''}</header>`;
    // 20 Dec (designer): no Set up / Write the question steps on the item pages.
    // 21 Dec (flow QC): the primary action sits at the top right next to the title, as on the test and assign screens.
    const setupPills = extra => `<span class="icf-setuppill text-body-base font-semibold">${LABEL[S.type]}</span><span class="icf-setuppill text-body-base icf-meta">${meta([`Grade ${S.grade}`, subjectName(S.subject)])}</span>${S.std ? `<span class="icf-setuppill text-body-base">${esc(S.std)}</span>` : ''}<span class="icf-setuppill text-body-base icf-meta">${meta([`DOK ${S.dok}`, pts(S.points)])}</span>${extra || ''}`;

    /* Set up your item (third mock-ups): two cards of equal height, then the library link and Write the question. */
    const CALC = [['none', 'None', 'No calculator'], ['basic', 'Basic', 'Four functions'], ['scientific', 'Scientific', 'Powers, roots, fractions'], ['graphing', 'Graphing', 'Plot and trace']];
    const cardHead = (icon, title, sub, id) => `<div class="icf-cardhead"><span class="icf-chip" aria-hidden="true">${svg(icon)}</span><h2 class="card-title" id="${id}">${title}</h2></div>`;
    let drawn = false;
    function setupView() {
      const stds = forGrade(S.grade, S.subject);
      if (S.std && !stds.some(s => s[0] === S.std)) S.std = '';
      if (!S.calcType) S.calcType = S.opts.calc ? 'basic' : 'none';
      const matched = S.stdAuto && S.std && S.intent.trim(), stdName = (stds.find(s => s[0] === S.std) || [])[1], calc = CALC.find(c => c[0] === S.calcType) || CALC[0];
      const left = `<section class="card icf-card" aria-labelledby="icf-check-title"><div class="card-content icf-cardbody">
          ${cardHead('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>', 'What should this item check?', 'We use this to match a standard and check your question', 'icf-check-title')}
          <div class="field icf-grow"><label class="label" for="icf-intent">Intent</label><div class="icf-countwrap"><textarea class="textarea icf-intent" id="icf-intent" maxlength="200" aria-describedby="icf-intent-count" placeholder="For example: Can learners add two fractions with unlike denominators in a real-life word problem?">${esc(S.intent)}</textarea><span class="text-body-small text-muted-foreground icf-count" id="icf-intent-count">${S.intent.length} / 200</span></div></div>
          <div class="icf-pair"><div class="field"><label class="label" for="icf-grade">Grade</label><select class="select" id="icf-grade" data-icf-set="grade">${['4', '5', '6', '7', '8'].map(g => `<option value="${g}"${S.grade === g ? ' selected' : ''}>Grade ${g}</option>`).join('')}</select></div>
            <div class="field"><label class="label" for="icf-subject">Subject</label><select class="select" id="icf-subject" data-icf-set="subject">${SUBJECTS.map(([v, n]) => `<option value="${v}"${S.subject === v ? ' selected' : ''}>${n}</option>`).join('')}</select></div></div>
          <div class="field"><label class="label" for="icf-std">Standard <span class="icf-optional">(optional)</span></label><div class="icf-stdwrap"><span class="icf-stdface" aria-hidden="true">${S.std ? `<span class="text-body-base font-semibold">${esc(S.std)}</span><span class="text-body-base text-muted-foreground">${esc(shortText(stdName || '', 7))}</span>` : `<span class="text-body-base text-muted-foreground">${stds.length ? 'Choose a standard' : 'No standards for this grade yet'}</span>`}</span>
            <select class="select icf-sel-over" id="icf-std" data-icf-set="std"><option value="">${stds.length ? 'Choose a standard' : 'No standards for this grade yet'}</option>${stds.map(([c, d]) => `<option value="${esc(c)}"${S.std === c ? ' selected' : ''}>${esc(c)} ${esc(shortText(d, 9))}</option>`).join('')}</select></div>
            ${matched ? '<p class="icf-match text-body-small text-muted-foreground"><i aria-hidden="true"></i>Matches your intent</p>' : ''}</div>
        </div></section>`;
      const right = `<section class="card icf-card" aria-labelledby="icf-type-title"><div class="card-content icf-cardbody">
          ${cardHead('<rect width="18" height="18" x="3" y="3" rx="2"/><path d="m9 12 2 2 4-4"/>', 'How will learners answer?', 'Pick a response type, then set scoring', 'icf-type-title')}
          <div class="icf-types" role="radiogroup" aria-labelledby="icf-type-title">${TYPES.map(([k, n]) => `<label class="icf-type${S.type === k ? ' is-on' : ''}"><input class="radio" type="radio" name="icf-type" value="${k}" data-icf-type${S.type === k ? ' checked' : ''}><span class="icf-type-copy text-body-small font-semibold">${n}</span></label>`).join('')}</div>
          <div class="icf-grid2">
            <div class="field"><span class="label" id="icf-points-label">Points</span><div class="icf-stepper" role="group" aria-labelledby="icf-points-label"><button type="button" class="btn btn-ghost btn-icon btn-sm" data-icf="points-down" aria-label="Fewer points"${S.points <= 1 ? ' disabled' : ''}>${svg(I.minus)}</button><output class="text-body-base font-semibold" aria-live="polite">${S.points}</output><button type="button" class="btn btn-ghost btn-icon btn-sm" data-icf="points-up" aria-label="More points"${S.points >= 10 ? ' disabled' : ''}>${svg(I.plus)}</button></div></div>
            <div class="field"><span class="label" id="icf-rule-label">Scoring</span><div class="tabs-list tabs-list-segmented icf-rule" role="group" aria-labelledby="icf-rule-label"><button type="button" class="tab" data-icf-rule="all" aria-pressed="${S.rule === 'all'}">All or nothing</button><button type="button" class="tab" data-icf-rule="partial" aria-pressed="${S.rule === 'partial'}">Partial credit</button></div></div>
            <div class="field"><label class="label" for="icf-dok">DOK</label><select class="select" id="icf-dok" data-icf-set="dok">${['1', '2', '3', '4'].map(n => `<option value="${n}"${S.dok === n ? ' selected' : ''}>DOK ${n}</option>`).join('')}</select></div>
            <div class="field icf-calc"><span class="label" id="icf-calc-label">Calculator</span><button type="button" class="select icf-calcbtn" id="icf-calc" data-icf="calc" aria-haspopup="listbox" aria-expanded="false" aria-controls="icf-calc-list" aria-labelledby="icf-calc-label icf-calc"><span class="text-body-base font-semibold">${calc[1]}</span><span class="text-body-small text-muted-foreground">${calc[2]}</span></button>
              <ul class="menu icf-calclist" id="icf-calc-list" role="listbox" aria-labelledby="icf-calc-label" tabindex="-1" hidden>${CALC.map(([k, n, d]) => `<li class="menu-item icf-calcopt" role="option" id="icf-calc-${k}" data-icf-calc="${k}" aria-selected="${k === S.calcType}"><span class="text-body-base font-semibold">${n}</span><span class="text-body-small text-muted-foreground">${d}</span>${k === S.calcType ? svg(I.check, 'icf-calccheck') : ''}</li>`).join('')}</ul></div>
          </div>
          <div class="icf-toggles">${[['shuffle', 'Shuffle options'], ['read', 'Read aloud']].map(([k, n]) => `<div class="icf-toggle"><span class="text-body-base" id="icf-opt-${k}">${n}</span><button type="button" class="switch" role="switch" aria-checked="${!!S.opts[k]}" aria-labelledby="icf-opt-${k}" data-icf-opt="${k}"></button></div>`).join('')}</div>
        </div></section>`;
      return heading('Set up your item', 1, `<button type="button" class="btn btn-lg" data-icf="write">Write the question${svg(I.arrow)}</button>`) + `<div class="icf-split">${left}${right}</div>
        ${hooks.forTest ? '' : `<div class="icf-foot"><a class="btn btn-link icf-quiet" href="${esc(hooks.libraryUrl)}">Copy an item from the Item Library instead</a></div>`}`;
    }

    function savedView() {
      const x = S.saved;
      const targets = (hooks.targets ? hooks.targets() : []).map((t, i) => ({...t, i, same: !!x.std && t.standard === x.std})).sort((a, b) => b.same - a.same).slice(0, 3);
      const rows = [...targets.map(t => ({i: t.i, icon: I.doc, name: t.title, same: t.same, sub: meta(['Draft', t.grade ? `Grade ${esc(t.grade)}` : '', `${t.count} ${t.count === 1 ? 'item' : 'items'}`])})), {i: 'new', icon: I.plus, name: 'New assessment', sub: 'Opens Assessment Builder with this item'}];
      if (S.target === null || !rows.some(r => String(r.i) === String(S.target))) S.target = rows[0].i;
      const pick = rows.find(r => String(r.i) === String(S.target));
      const band = `<section class="icf-savedband" aria-labelledby="icf-saved-title"><span class="icf-done" aria-hidden="true">${svg(I.check)}</span><div class="icf-savedcopy"><h2 class="text-body-base font-semibold" id="icf-saved-title">${esc(x.title)} is in My Items</h2><div class="icf-setuppills">${setupPills(x.checks ? `<span class="icf-setuppill text-body-base">${esc(x.checks)}</span>` : '')}</div></div></section>`;
      const body = `<div class="icf-sechead"><h2 class="text-body-base font-semibold" id="icf-use-title">Next, put it to use</h2><p class="text-body-base text-muted-foreground">Add it to a draft assessment, or start a new one with this item</p></div>
        <div class="icf-targets" role="radiogroup" aria-labelledby="icf-use-title">${rows.map(r => `<label class="icf-target${String(r.i) === String(S.target) ? ' is-on' : ''}"><span class="icf-row-icon" aria-hidden="true">${svg(r.icon)}</span><span class="icf-row-copy"><span class="text-body-base font-semibold">${esc(r.name)}</span><span class="text-body-base text-muted-foreground icf-meta">${r.sub}</span></span>${r.same ? '<span class="icf-match text-body-base text-muted-foreground"><i aria-hidden="true"></i>Same standard</span>' : ''}<input class="radio" type="radio" name="icf-target" value="${r.i}" data-icf-target${String(r.i) === String(S.target) ? ' checked' : ''}></label>`).join('')}</div>`;
      return `<header class="icf-heading"><div class="icf-heading-title"><button type="button" class="btn btn-ghost btn-icon" data-icf="library" aria-label="Back to items">${svg(I.back)}</button><h1 class="text-heading font-semibold" id="icf-title" tabindex="-1">Item saved</h1></div></header>
        ${band}<section class="card icf-card" aria-labelledby="icf-use-title"><div class="icf-body is-padded">${body}</div>
        <div class="icf-foot"><div class="icf-links"><button type="button" class="btn btn-link icf-quiet" data-icf="another">Create another item</button><a class="btn btn-link icf-quiet" href="${esc(hooks.mineUrl(x.id))}">Back to Item Library</a></div><button type="button" class="btn btn-lg btn-pill" data-icf="use">${pick.i === 'new' ? 'Start a new assessment' : `Add to ${esc(pick.name)}`}${svg(I.arrow)}</button></div></section>`;
    }

    function draw(focusSel) {
      const y = scrollY;
      root.innerHTML = `<div class="icf-inner">${S.step === 'saved' ? savedView() : S.step === 'write' ? writeView() : setupView()}</div>`;
      persist();
      if (focusSel === false) { scrollTo(0, y); return; }
      const el = focusSel && root.querySelector(focusSel);
      if (el) { el.focus({preventScroll: true}); scrollTo(0, y); } else { scrollTo(0, 0); if (drawn) root.querySelector('#icf-title')?.focus({preventScroll: true}); }
      drawn = true;
    }

    /* Step 2 Write the question (third mock-ups): the setup band, the question card and Live item analysis. */
    const W = {
      doc: I.doc, refresh: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
      shuffle: '<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/>',
      list: '<path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/><path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/>',
      layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
      chart: '<path d="M7 17v-5"/><path d="M12 17V7"/><path d="M17 17v-8"/>', box: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="m9 12 2 2 4-4"/>',
      pencil: '<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/>',
      down: '<path d="m6 9 6 6 6-6"/>', alert: '<path d="M12 7v6"/><path d="M12 17h.01"/>',
      spark: '<path d="M9.94 15.5a2 2 0 0 0-1.44-1.44l-6.13-1.58a.5.5 0 0 1 0-.96L8.5 9.94a2 2 0 0 0 1.44-1.44l1.58-6.13a.5.5 0 0 1 .96 0l1.58 6.13a2 2 0 0 0 1.44 1.44l6.13 1.58a.5.5 0 0 1 0 .96l-6.13 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.13a.5.5 0 0 1-.96 0z"/>'
    };
    const SAMPLE = {stem: 'Maya walked 1/2 of a mile to school in the morning and then walked another 1/3 of a mile to the library after school. How far did Maya walk altogether?',
      fix: 'Maya walked 1/2 mile to school. Then she walked 1/3 mile to the library. How far did she walk in all?',
      opts: [['5/6 mile', ''], ['2/5 mile', 'Added numerators and denominators'], ['2/6 mile', ''], ['1/6 mile', 'Subtracted instead of adding']]};
    const SUPPORTS = [['read', 'Read aloud'], ['hint', 'Hint'], ['words', 'Key words explained']];
    const L = i => String.fromCharCode(65 + i);
    const wordsOf = t => String(t).match(/[A-Za-z0-9/']+/g) || [];
    const syll = w => { w = w.toLowerCase().replace(/[^a-z]/g, ''); if (!w) return 1; if (w.length <= 3) return 1; w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, ''); return (w.match(/[aeiouy]{1,2}/g) || [1]).length; };
    const gradeLevel = t => { const w = wordsOf(t); if (!w.length) return 0; const s = Math.max(1, (String(t).match(/[.!?]+/g) || []).length); const sy = w.reduce((n, x) => n + syll(x), 0); return Math.max(0, Math.round((0.39 * w.length / s + 11.8 * sy / w.length - 15.59) * 10) / 10); };
    const frac = s => { const m = String(s).match(/(\d+)\s*\/\s*(\d+)/); return m ? [+m[1], +m[2]] : null; };
    const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a) || 1;
    const red = (n, d) => { const g = gcd(n, d); return `${n / g}/${d / g}`; };
    const same = (x, y) => x && y && x[0] * y[1] === x[1] * y[0];
    const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], DEN = {2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['quarter', 'quarters'], 5: ['fifth', 'fifths'], 6: ['sixth', 'sixths'], 8: ['eighth', 'eighths'], 10: ['tenth', 'tenths'], 12: ['twelfth', 'twelfths']};
    const say = ([n, d]) => DEN[d] && NUM[n] ? `${NUM[n]} ${DEN[d][n === 1 ? 0 : 1]}` : `${n} over ${d}`;
    const rewrite = t => { if (t.trim() === SAMPLE.stem) return SAMPLE.fix; const r = t.replace(/,?\s+and then\s+/gi, '. Then ').replace(/,\s+and\s+/g, '. ').replace(/\baltogether\b/gi, 'in all').replace(/\.\s+([a-z])/g, (m, c) => '. ' + c.toUpperCase()); return r !== t ? r : ''; };
    const newQ = () => ({stem: '', opts: [0, 1, 2, 3].map(() => ({t: '', mis: ''})), correct: null, sup: {read: !!S.opts.read, hint: false, words: false}, dismissed: [], open: null, tab: 'improve', editMis: null, manage: false, err: ''});

    /* Ten checks, run as the teacher types. The first four are the To improve examples in the mock-up. */
    function analyse() {
      const q = S.q, stem = q.stem.trim(), w = wordsOf(stem).length, g = gradeLevel(stem), target = +S.grade;
      const filled = q.opts.map((o, i) => [o.t.trim(), i]).filter(([t]) => t), wrong = filled.filter(([, i]) => i !== q.correct);
      const fr = (stem.match(/\d+\s*\/\s*\d+/g) || []).map(frac), adding = fr.length === 2 && /altogether|in all|total|how far|how much|sum|together|combined/i.test(stem);
      let errors = [], answer = null, unit = '';
      if (adding) {
        const [[a, b], [c, d]] = fr; answer = [a * d + c * b, b * d];
        errors = [[[a + c, b + d], 'Added numerators and denominators'], [[Math.abs(a * d - c * b), b * d], 'Subtracted instead of adding'], [[a * c, b * d], 'Multiplied instead of adding'], [[a + c, Math.max(b, d)], 'Added numerators, kept one denominator']];
        unit = ((q.opts[q.correct] || q.opts[0]).t.match(/\d+\s*\/\s*\d+(.*)$/) || ['', ''])[1];
      }
      const mistake = t => { const v = frac(t); return v ? (errors.find(([e]) => same(e, v)) || [])[1] || '' : ''; };
      const stds = forGrade(S.grade, S.subject), desc = (stds.find(s => s[0] === S.std) || [])[1] || '';
      const overlap = desc && (fr.length && /fraction/i.test(desc)) || desc && wordsOf(stem.toLowerCase()).some(x => x.length > 3 && !STOP.has(x) && desc.toLowerCase().includes(x.replace(/s$/, '')));
      const fix = rewrite(stem), out = [];
      out.push(g <= target + 0.5 ? {k: 'read', ok: true, title: `Reading level fits Grade ${S.grade}`, reason: `About Grade ${g}`}
        : {k: 'read', title: `Reading level is above Grade ${S.grade}`, detail: `About Grade ${g}. Dense wording can measure reading instead of math. Try shorter sentences.`, suggest: fix, fix: fix ? 'stem' : ''});
      out.push(w <= 25 ? {k: 'long', ok: true, title: 'Question is a good length', reason: `${w} words`}
        : {k: 'long', title: `Question is long (${w} words)`, detail: 'Aim for 25 words or fewer, so learners spend their time on the math.', suggest: fix, fix: fix ? 'stem' : ''});
      if (adding) {
        const odd = wrong.find(([t]) => !mistake(t)), have = q.opts.map(o => frac(o.t)), next = errors.find(([e]) => e[0] && !have.some(h => same(h, e)) && !same(e, answer));
        out.push(!odd ? {k: 'likely', ok: true, title: 'Wrong answers are likely errors', reason: 'Each one matches a common mistake'}
          : {k: 'likely', title: `Option ${L(odd[1])} is not a likely error`, detail: `${odd[0]} doesn't match a common mistake, so few learners will choose it.${next ? ` Try ${red(...next[0])}: ${next[1].toLowerCase()}.` : ''}`, fix: next ? 'option' : '', at: odd[1], value: next ? red(...next[0]) + unit : '', label: next ? next[1] : ''});
      } else {
        const dup = wrong.find(([t], n) => wrong.findIndex(([u]) => u.toLowerCase() === t.toLowerCase()) !== n);
        out.push(!dup ? {k: 'likely', ok: true, title: 'Wrong answers are all different', reason: 'No two options repeat'} : {k: 'likely', title: `Option ${L(dup[1])} repeats another option`, detail: 'Each wrong answer should test a different mistake.'});
      }
      const bare = wrong.filter(([, i]) => !q.opts[i].mis.trim());
      out.push(!bare.length ? {k: 'mis', ok: true, title: 'Every wrong answer has a misconception', reason: 'Results can explain each choice'}
        : {k: 'mis', title: `${bare.length} of ${wrong.length} wrong answers ${bare.length === 1 ? 'has' : 'have'} no misconception`, detail: 'Name the mistake behind each wrong answer, so Results can show why learners chose it.', fix: 'mis', at: bare[0][1], label: 'Add misconception'});
      out.push(!S.std ? {k: 'std', title: 'No standard chosen', detail: 'Choose a standard in Set up, so this item reports against it.', fix: 'setup', label: 'Edit setup'}
        : overlap || matchStd(stem, S.grade, S.subject) === S.std ? {k: 'std', ok: true, title: 'Matches the standard', reason: `${shortText(desc, 5).replace(/[.…]+$/, '')}, ${S.std}`}
        : {k: 'std', title: "Question doesn't clearly match the standard", detail: `${S.std} is about ${shortText(desc, 10).replace(/[.…]+$/, '').toLowerCase()}.`});
      const key = q.opts[q.correct];
      out.push(key && key.t.trim() ? {k: 'one', ok: true, title: 'One correct answer', reason: `Only ${L(q.correct)} is marked correct`} : {k: 'one', title: 'No correct answer marked', detail: 'Mark the correct answer with the circle at the end of its row.'});
      if (answer && key && frac(key.t)) out.push(same(answer, frac(key.t)) ? {k: 'key', ok: true, title: 'Answer is correct', reason: `${fr[0].join('/')} + ${fr[1].join('/')} = ${red(...answer)}`}
        : {k: 'key', title: 'Answer key may be wrong', detail: `${fr[0].join('/')} + ${fr[1].join('/')} = ${red(...answer)}, but ${L(q.correct)} is marked correct.`});
      else out.push(key && key.t.trim() ? {k: 'key', ok: true, title: 'Answer key is set', reason: `${L(q.correct)}: ${shortText(key.t, 6)}`} : {k: 'key', title: 'Answer key is missing', detail: 'Write the correct answer and mark it.'});
      const lens = filled.map(([t]) => t.length), long = filled.find(([t]) => t.length > 2 * Math.min(...lens) + 8);
      out.push(!long ? {k: 'len', ok: true, title: 'Options are similar length', reason: 'No option stands out'} : {k: 'len', title: 'One option stands out', detail: `Option ${L(long[1])} is much longer than the others. Learners often pick the longest answer.`});
      out.push(/\b(piece of cake|ballpark|touchdown|home run|inning|quarterback|thanksgiving|super bowl)\b/i.test(stem) ? {k: 'fair', title: 'Uses an idiom or cultural reference', detail: 'Some learners may need background they don\'t have. Use plain, everyday words.'}
        : {k: 'fair', ok: true, title: 'Fair and accessible', reason: 'No idioms or references that need background'});
      out.push({k: 'aloud', ok: true, title: q.sup.read ? 'Read aloud ready' : 'Read aloud is off', reason: !q.sup.read ? 'Turn it on in Learner supports' : fr.length ? `Fractions are read as ${fr.slice(0, 2).map(f => `"${say(f)}"`).join(', ')}` : 'Every word can be read aloud'});
      return out.map(c => q.dismissed.includes(c.k) && !c.ok ? {...c, ok: true, reason: 'Dismissed'} : c).map(c => ({...c, mistake}));
    }

    function analysisInner() {
      const q = S.q, list = q.stem.trim() ? analyse() : [], bad = list.filter(c => !c.ok), good = list.filter(c => c.ok), n = good.length;
      const head = `<div class="icf-anhead"><span class="icf-chip" aria-hidden="true">${svg(W.chart)}</span><h2 class="card-title" id="icf-an-title">Live item analysis</h2><span class="icf-score" aria-live="polite"><span class="text-body-base font-semibold">${n}</span><span class="text-body-base text-muted-foreground">/10 checks</span></span></div>
        <div class="icf-bar" role="img" aria-label="${n} of 10 checks passed">${Array.from({length: 10}, (_, i) => `<i${i < n ? ' class="is-on"' : ''}></i>`).join('')}</div>`;
      if (!list.length) return head + `<div class="icf-anempty"><span class="icf-chip icf-chip-lg" aria-hidden="true">${svg(W.doc)}</span><p class="text-body-base text-muted-foreground">Start writing the question to check reading level, alignment and answer quality.</p></div>`;
      const tab = q.tab === 'passed' || !bad.length ? 'passed' : 'improve';
      const open = bad.some(c => c.k === q.open) ? q.open : q.open === '' ? '' : (bad[0] || {}).k;
      const tabs = `<div class="tabs-list tabs-list-segmented icf-antabs" role="group" aria-label="Check results"><button type="button" class="tab" data-icf-tab="improve" aria-pressed="${tab === 'improve'}"${bad.length ? '' : ' disabled'}>To improve<span class="badge${tab === 'improve' ? '' : ' badge-secondary'}">${bad.length}</span></button><button type="button" class="tab" data-icf-tab="passed" aria-pressed="${tab === 'passed'}">Passed<span class="badge${tab === 'passed' ? '' : ' badge-secondary'}">${good.length}</span></button></div>`;
      const body = tab === 'improve' ? `<ul class="icf-issues">${bad.map(c => { const on = c.k === open; return `<li class="icf-issue${on ? ' is-open' : ''}"><button type="button" class="icf-issuebtn" data-icf-issue="${c.k}" aria-expanded="${on}" aria-controls="icf-issue-${c.k}"><span class="icf-status is-warn" aria-hidden="true">${svg(W.alert)}</span><span class="text-body-small font-semibold">${esc(c.title)}</span>${svg(W.down, 'icf-issuechev')}</button>
          ${on ? `<div class="icf-issuebody" id="icf-issue-${c.k}"><p class="text-body-small text-muted-foreground">${esc(c.detail)}</p>${c.suggest ? `<div class="icf-suggest"><span class="text-body-small font-semibold text-muted-foreground">Suggested</span><p class="text-body-small">${esc(c.suggest)}</p></div>` : ''}
          <div class="icf-issueacts">${c.fix ? `<button type="button" class="btn btn-sm" data-icf-fix="${c.k}">${c.fix === 'stem' || c.fix === 'option' ? svg(W.spark) + 'Apply fix' : esc(c.label)}</button>` : ''}<button type="button" class="btn btn-ghost btn-sm" data-icf-dismiss="${c.k}">Dismiss</button></div></div>` : ''}</li>`; }).join('')}</ul>`
        : `<ul class="icf-passed">${good.map(c => `<li class="icf-pass"><span class="icf-status is-ok" aria-hidden="true">${svg(I.check)}</span><span class="icf-passcopy"><span class="text-body-small font-semibold">${esc(c.title)}</span><span class="text-body-small text-muted-foreground">${esc(c.reason)}</span></span></li>`).join('')}</ul>`;
      return head + tabs + body;
    }
    const updateAnalysis = () => { const el = root.querySelector('#icf-an'); if (el) el.innerHTML = analysisInner(); };

    function writeView() {
      if (!S.q) S.q = newQ();
      const q = S.q, checks = q.stem.trim() ? analyse() : [], mistake = (checks[0] || {}).mistake || (() => '');
      const note = S.type === 'mc' ? '' : `<p class="text-body-small text-muted-foreground icf-typenote">${LABEL[S.type]} items aren't in this prototype's editor yet, so this one is written as multiple choice.</p>`;
      const row = (o, i) => { const on = q.correct === i;
        const mis = on ? '<span class="badge badge-success">Correct answer</span>' : q.editMis === i ? `<input class="input icf-misinput" data-icf-misx="${i}" value="${esc(o.mis)}" placeholder="${esc(mistake(o.t) || 'What mistake leads here?')}" aria-label="Misconception for option ${L(i)}">`
          : o.mis ? `<button type="button" class="icf-mispill text-body-base" data-icf-mis="${i}" aria-label="Edit misconception for option ${L(i)}: ${esc(o.mis)}">${esc(o.mis)}</button>` : `<button type="button" class="btn btn-ghost btn-sm icf-misadd" data-icf-mis="${i}" aria-label="Add a misconception for option ${L(i)}">${svg(I.plus)}Misconception</button>`;
        return `<div class="icf-optrow${on ? ' is-correct' : ''}"><span class="icf-letter text-body-base font-semibold" aria-hidden="true">${L(i)}</span><input class="icf-optinput text-body-base" data-icf-optx="${i}" value="${esc(o.t)}" placeholder="Option ${L(i)}" aria-label="Option ${L(i)}">${mis}<input class="radio icf-correct" type="radio" name="icf-correct" value="${i}" aria-label="Option ${L(i)} is the correct answer"${on ? ' checked' : ''}></div>`; };
      const sups = SUPPORTS.filter(([k]) => q.sup[k]);
      const left = `<section class="card icf-card icf-qcard" aria-label="Question"><div class="card-content icf-qbody">
          <div class="icf-sechead2"><span class="icf-chip" aria-hidden="true">${svg(W.doc)}</span><h2 class="card-title" id="icf-stem-label">Question</h2><button type="button" class="btn btn-ghost btn-sm icf-headlink" data-icf="sample">${svg(W.refresh)}Load sample</button></div>
          <textarea class="textarea icf-stem text-body-base" id="icf-stem" rows="4" aria-labelledby="icf-stem-label" placeholder="Write the question learners will answer">${esc(q.stem)}</textarea>${note}
          <hr class="icf-rule2">
          <div class="icf-sechead2"><span class="icf-chip" aria-hidden="true">${svg(W.list)}</span><h2 class="card-title" id="icf-opts-title">Answer options</h2><button type="button" class="btn btn-ghost btn-sm icf-headlink" data-icf="shuffle">${svg(W.shuffle)}Shuffle</button></div>
          <p class="text-body-base text-muted-foreground icf-hint">Write each option, then mark the correct answer.</p>
          <div class="icf-optlist" role="radiogroup" aria-labelledby="icf-opts-title">${q.opts.map(row).join('')}</div>
          ${q.opts.length < 6 ? `<button type="button" class="btn btn-ghost btn-sm icf-addopt" data-icf="add-opt">${svg(I.plus)}Add option</button>` : ''}
          <hr class="icf-rule2">
          <div class="icf-sechead2"><span class="icf-chip" aria-hidden="true">${svg(W.layers)}</span><h2 class="card-title" id="icf-sup-title">Learner supports</h2>${sups.map(([, n]) => `<span class="badge badge-secondary icf-supchip">${n}</span>`).join('')}<button type="button" class="btn btn-ghost btn-sm icf-headlink" data-icf="manage" aria-expanded="${q.manage}" aria-controls="icf-sup-list">Manage</button></div>
          ${q.manage ? `<div class="icf-toggles icf-suplist" id="icf-sup-list">${SUPPORTS.map(([k, n]) => `<div class="icf-toggle"><span class="text-body-base" id="icf-sup-${k}">${n}</span><button type="button" class="switch" role="switch" aria-checked="${!!q.sup[k]}" aria-labelledby="icf-sup-${k}" data-icf-sup="${k}"></button></div>`).join('')}</div>` : ''}
        </div></section>`;
      const right = `<section class="card icf-card icf-ancard" aria-labelledby="icf-an-title"><div class="card-content icf-an" id="icf-an">${analysisInner()}</div>
        <div class="icf-anfoot">${q.err ? `<p class="text-body-small icf-saveerr" role="alert">${esc(q.err)}</p>` : ''}<p class="text-body-small text-muted-foreground icf-savenote">Saves to My Items in the Item Library</p></div></section>`;
      return heading(adapt ? 'Adapt item' : 'Write the question', 2, hooks.forTest ? `<button type="button" class="btn btn-lg" data-icf="save-item">Save and add to test</button>` : `<button type="button" class="btn btn-secondary btn-lg" data-icf="save-assess">Add to assessment</button><button type="button" class="btn btn-lg" data-icf="save-item">Save item</button>`) + `<div class="icf-wq">${left}${right}</div>`;
    }

    function saveItem(dest) {
      const q = S.q, filled = q.opts.map((o, i) => ({...o, t: o.t.trim(), i})).filter(o => o.t);
      const err = !q.stem.trim() ? ['Write the question first.', '#icf-stem'] : filled.length < 2 ? ['Write at least two answer options.', '[data-icf-optx]'] : !filled.some(o => o.i === q.correct) ? ['Mark the correct answer.', '.icf-correct'] : null;
      if (err) { q.err = err[0]; draw(err[1]); return; }
      const correct = filled.findIndex(o => o.i === q.correct), now = new Date(), checks = analyse(), passed = checks.filter(c => c.ok).length;
      const item = {type: 'Multiple choice', stem: q.stem.trim(), options: filled.map(o => o.t), correct, mis: filled.map(o => o.mis.trim()), standard: S.std, dok: S.dok, points: String(S.points), marks: S.points, scoring: S.rule, calculator: S.calcType,
        supports: {read: {on: !!q.sup.read}, hint: {on: !!q.sup.hint}, language: {on: !!q.sup.words}}, id: 'own-item-' + Date.now(), ...(adapt ? {sourceItemId: adapt.id} : {}), bankId: 'mine-items', authorIntent: S.intent.trim(), grade: S.grade, subject: S.subject, std: S.std, opts: filled.map(o => o.t), rate: 0, status: 'Draft',
        edited: new Intl.DateTimeFormat('en-US', {timeZone: 'Africa/Johannesburg', month: 'numeric', day: 'numeric', year: '2-digit'}).format(now), req: `Standard ${S.std || 'not set'}, depth of knowledge ${S.dok}, worth ${pts(S.points)}.`, why: '', rationale: '', assoc: []};
      item.correct = [correct];
      try { const stored = JSON.parse(localStorage.getItem('cogniaAuthoredBankItemsV1') || '[]'); localStorage.setItem('cogniaAuthoredBankItemsV1', JSON.stringify([...stored, item])); }
      catch { q.err = 'Couldn’t save the item. Please try again.'; draw('[data-icf="save-item"]'); return; }
      if (dest === 'library') { clear(); location.assign(hooks.mineUrl(item.id)); return; }
      S.step = 'saved'; S.saved = {id: item.id, title: shortText(item.stem, 7), std: S.std, checks: `${passed} of 10 checks passed`}; S.savedRaw = item; S.target = null; S.q = null; draw();
    }

    function openCalc() { const b = root.querySelector('#icf-calc'), list = root.querySelector('#icf-calc-list'); list.hidden = false; b.setAttribute('aria-expanded', 'true'); const on = list.querySelector('[aria-selected="true"]') || list.firstElementChild; list.setAttribute('aria-activedescendant', on.id); on.classList.add('is-active'); list.focus(); }
    function closeCalc(refocus = true) { const b = root.querySelector('#icf-calc'), list = root.querySelector('#icf-calc-list'); if (!list || list.hidden) return; list.hidden = true; b.setAttribute('aria-expanded', 'false'); if (refocus) b.focus(); }
    function pickCalc(k) { S.calcType = k; S.opts.calc = k !== 'none'; draw('#icf-calc'); }
    root.addEventListener('keydown', e => {
      const list = e.target.closest?.('#icf-calc-list'); if (!list) return;
      const opts = [...list.children], cur = list.querySelector('.is-active') || opts[0], i = opts.indexOf(cur);
      const go = j => { cur.classList.remove('is-active'); const n = opts[(j + opts.length) % opts.length]; n.classList.add('is-active'); list.setAttribute('aria-activedescendant', n.id); };
      if (e.key === 'ArrowDown') { e.preventDefault(); go(i + 1); } else if (e.key === 'ArrowUp') { e.preventDefault(); go(i - 1); }
      else if (e.key === 'Home') { e.preventDefault(); go(0); } else if (e.key === 'End') { e.preventDefault(); go(opts.length - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickCalc(cur.dataset.icfCalc); }
      else if (e.key === 'Escape' || e.key === 'Tab') { if (e.key === 'Escape') e.preventDefault(); closeCalc(e.key === 'Escape'); }
    });
    document.addEventListener('click', e => { if (!e.target.closest?.('.icf-calc')) closeCalc(false); });
    root.addEventListener('click', e => {
      const t = e.target.closest('button, [data-icf-type], [data-icf-target], [data-icf-calc]');
      if (!t || !root.contains(t)) return;
      const d = t.dataset;
      if (t.matches('[data-icf-type]')) { S.type = t.value; draw(`[data-icf-type][value="${S.type}"]`); return; }
      if (t.matches('[data-icf-target]')) { S.target = t.value === 'new' ? 'new' : +t.value; draw(`[data-icf-target][value="${S.target}"]`); return; }
      if (d.icfRule) { S.rule = d.icfRule; draw(`[data-icf-rule="${S.rule}"]`); return; }
      if (t.matches('[data-icf-calc]')) { pickCalc(t.dataset.icfCalc); return; }
      if (d.icfTab) { S.q.tab = d.icfTab; draw(`[data-icf-tab="${d.icfTab}"]`); return; }
      if (d.icfIssue) { S.q.open = S.q.open === d.icfIssue || (S.q.open == null && t.getAttribute('aria-expanded') === 'true') ? '' : d.icfIssue; draw(`[data-icf-issue="${d.icfIssue}"]`); return; }
      if (d.icfDismiss) { S.q.dismissed.push(d.icfDismiss); S.q.open = null; draw('#icf-an-title'); return; }
      if (d.icfFix) { const c = analyse().find(x => x.k === d.icfFix); if (!c) return; if (c.fix === 'stem') S.q.stem = c.suggest; else if (c.fix === 'option') S.q.opts[c.at] = {t: c.value, mis: c.label}; else if (c.fix === 'mis') { S.q.editMis = c.at; draw(`[data-icf-misx="${c.at}"]`); return; } else if (c.fix === 'setup') { S.step = 'setup'; draw('#icf-std'); return; } S.q.open = null; draw('#icf-an-title'); return; }
      if (d.icfMis) { S.q.editMis = +d.icfMis; draw(`[data-icf-misx="${d.icfMis}"]`); return; }
      if (d.icfSup) { S.q.sup[d.icfSup] = !S.q.sup[d.icfSup]; draw(`[data-icf-sup="${d.icfSup}"]`); return; }
      if (d.icfOpt) { S.opts[d.icfOpt] = !S.opts[d.icfOpt]; draw(`[data-icf-opt="${d.icfOpt}"]`); return; }
      switch (d.icf) {
        case 'back': if (S.step === 'write' && !adapt) { S.step = 'setup'; draw(); return; } clear(); location.assign(hooks.libraryUrl); return;
        case 'edit-setup': S.step = 'setup'; draw(); return;
        case 'sample': S.q = {...S.q, stem: SAMPLE.stem, opts: SAMPLE.opts.map(([t, mis]) => ({t, mis})), correct: 0, dismissed: [], open: null, tab: 'improve', editMis: null, err: ''}; draw('[data-icf="sample"]'); return;
        case 'shuffle': { const o = S.q.opts.map((x, i) => [x, i]); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } S.q.correct = S.q.correct == null ? null : o.findIndex(([, i]) => i === S.q.correct); S.q.opts = o.map(([x]) => x); S.q.editMis = null; draw('[data-icf="shuffle"]'); return; }
        case 'add-opt': S.q.opts.push({t: '', mis: ''}); draw(`[data-icf-optx="${S.q.opts.length - 1}"]`); return;
        case 'manage': S.q.manage = !S.q.manage; draw('[data-icf="manage"]'); return;
        case 'save-assess': saveItem('assessment'); return;
        case 'save-item': saveItem('library'); return;
        case 'library': { const id = S.saved && S.saved.id; clear(); location.assign(id ? hooks.mineUrl(id) : hooks.libraryUrl); return; }
        case 'points-down': S.points = Math.max(1, S.points - 1); draw(S.points > 1 ? '[data-icf="points-down"]' : '[data-icf="points-up"]'); return;
        case 'points-up': S.points = Math.min(10, S.points + 1); draw(S.points < 10 ? '[data-icf="points-up"]' : '[data-icf="points-down"]'); return;
        case 'calc': { const list = root.querySelector('#icf-calc-list'); list.hidden ? openCalc() : closeCalc(); return; }
        case 'write': S.step = 'write'; draw(); return;
        case 'use': { const item = S.savedRaw; clear(); if (S.target === 'new') hooks.newAssessment(item); else { hooks.addTo(item, S.target); location.assign(hooks.mineUrl(item.id)); } return; }
        case 'another': S = {...S, step: 'setup', intent: '', std: '', stdAuto: true, saved: null, savedRaw: null, target: 0}; draw('#icf-intent'); return;
      }
    });
    /* Suggest a standard from the intent once the person pauses typing. */
    let timer = 0;
    root.addEventListener('input', e => {
      const dt = e.target.dataset;
      if (e.target.id === 'icf-stem') { S.q.stem = e.target.value; S.q.err = ''; persist(); updateAnalysis(); return; }
      if (dt.icfOptx) { S.q.opts[+dt.icfOptx].t = e.target.value; persist(); updateAnalysis(); return; }
      if (dt.icfMisx) { S.q.opts[+dt.icfMisx].mis = e.target.value; persist(); return; }
      if (e.target.id !== 'icf-intent') return;
      S.intent = e.target.value; persist();
      const count = root.querySelector('#icf-intent-count'); if (count) count.textContent = S.intent.length + ' / 200';
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!S.stdAuto && S.std) return;
        const code = matchStd(S.intent, S.grade, S.subject);
        if (code === S.std) return;
        S.std = code; S.stdAuto = true;
        const el0 = root.querySelector('#icf-intent'), pos = el0 ? el0.selectionStart : null;
        draw('#icf-intent');
        if (pos != null) root.querySelector('#icf-intent')?.setSelectionRange(pos, pos);
      }, 500);
    });
    /* A misconception closes on Enter, Escape or leaving the field. */
    root.addEventListener('keydown', e => { const x = e.target.dataset?.icfMisx; if (x == null || (e.key !== 'Enter' && e.key !== 'Escape')) return; e.preventDefault(); S.q.editMis = null; draw(`[data-icf-mis="${x}"]`); });
    root.addEventListener('focusout', e => { const x = e.target.dataset?.icfMisx; if (x == null) return; setTimeout(() => { if (S.q && S.q.editMis === +x && !root.contains(document.activeElement?.closest('[data-icf-misx]'))) { S.q.editMis = null; draw(false); } }, 120); });
    root.addEventListener('change', e => {
      if (e.target.matches('.icf-correct')) { S.q.correct = +e.target.value; S.q.err = ''; draw(`.icf-correct[value="${S.q.correct}"]`); return; }
      const k = e.target.dataset.icfSet; if (!k) return;
      S[k] = e.target.value;
      if (k === 'std') S.stdAuto = false;
      if (k === 'grade' || k === 'subject') { S.std = matchStd(S.intent, S.grade, S.subject); S.stdAuto = true; }
      draw('#' + e.target.id);
    });

    draw();
  }

  window.capItemFlow = {mount};
})();
